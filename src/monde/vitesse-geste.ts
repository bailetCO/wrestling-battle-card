// La sensation de vitesse d'un geste rapide du Tapis Libre (Corentin, 23/12/2026 : essai n° 3 de la page « Vidéo Vision IA pour WBC ») :
// geste normal, traînée ou étirement, à comparer sur une prise. Affichage seulement, éteint par défaut (src/page/anim-option.ts : la
// scène reçoit l'effet choisi, ou rien). Les nombres : src/moteur/vitesse-geste.ts ; les chiffres : REGLES.combat3d.tapisLibre.vitesseGeste.
// - La traînée : le flou d'une photo prise pendant le mouvement. Quelques copies transparentes du corps, dessinées en une seule fois
//   entre sa pose et celle d'il y a un instant, par la carte graphique : chaque point de la peau file là où IL était, à sa propre
//   vitesse. Une main rapide laisse une traînée, le pied posé aucune ; les couleurs et la lumière sont celles du corps.
// - L'étirement : la carte graphique allonge un peu le corps dans le sens de son mouvement ; ni la tête ni les appuis ne se déforment.
// Fluidité sur téléphone : ni image en plus de tout l'écran, ni objet créé à chaque image ; en garde et en marche, rien n'est calculé ni
// dessiné. « Réduire les animations » : rien du tout.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { auRepos, enGesteRapide, forceEtirement, oublierSuivi, poseAvant, suiviNeuf, suivre, type EffetVitesse, type SuiviVitesse } from '../moteur/vitesse-geste';
import type { EtatTapis, Qui } from '../moteur/tapis-libre';
import type { Lutteur3D } from './lutteurs3d';

export type { EffetVitesse };
export interface VitesseGeste {
  /** Une fois les deux corps posés, avant de dessiner l'image. */ image(e: EtatTapis, dt: number): void;
  /** Un nouveau combat. */ recommencer(): void;
}
const V = REGLES.combat3d.tapisLibre.vitesseGeste, TR = V.trainee, ET = V.etirement;
/** Un effet accroché à un corps. */
interface Effet { /** Le corps vient de bouger : `dt` secondes ont passé. */ image(s: SuiviVitesse, dt: number): void; /** Plus rien à montrer, et le passé ne compte plus. */ repos(): void }
interface Corps { peau: THREE.SkinnedMesh; os: THREE.Object3D[]; places: Float64Array; suivi: SuiviVitesse; effet: Effet }

/** Ajoute des lignes au programme d'une matière de Three.js, juste après les morceaux nommés. */
function ajouter(source: string, ajouts: Record<string, string>): string {
  for (const [morceau, lignes] of Object.entries(ajouts)) source = source.replace(`#include <${morceau}>`, `#include <${morceau}>\n${lignes}`);
  return source;
}

// ---------- La traînée ----------
// `osAvant` : les os du corps il y a un instant (même rangement que `boneTexture` de Three.js) ; `echelle` : du trajet d'un point à sa
// vitesse en m/s. Le point part de sa place de maintenant (`transformed`) vers celle d'alors ; la copie `gl_InstanceID` s'arrête en chemin.
const TRAINEE_AVANT = /* glsl */`
uniform highp sampler2D osAvant; uniform float force; uniform float echelle; varying float vTrainee;
mat4 osDavant(const in float i) {
  int large = textureSize(osAvant, 0).x, j = int(i) * 4, x = j % large, y = j / large;
  return mat4(texelFetch(osAvant, ivec2(x, y), 0), texelFetch(osAvant, ivec2(x + 1, y), 0), texelFetch(osAvant, ivec2(x + 2, y), 0), texelFetch(osAvant, ivec2(x + 3, y), 0));
}`;
const TRAINEE_POINT = /* glsl */`
vTrainee = 0.0;
if (force > 0.0) {
  vec4 alors = osDavant(skinIndex.x) * skinVertex * skinWeight.x + osDavant(skinIndex.y) * skinVertex * skinWeight.y + osDavant(skinIndex.z) * skinVertex * skinWeight.z + osDavant(skinIndex.w) * skinVertex * skinWeight.w;
  vec3 recul = (bindMatrixInverse * alors).xyz - transformed;
  float vite = smoothstep(SEUIL, PLEIN, length(mat3(modelMatrix) * recul) * echelle);
  float dos = smoothstep(DOS_A, DOS_B, dot(normalize(objectNormal), recul) / max(1e-6, length(recul)));
  float rang = float(gl_InstanceID) / ECHOS;
  transformed += recul * (rang + dos / ECHOS);
  vTrainee = force * vite * (1.0 - rang) * (1.0 - dos);
}`;
// La profondeur seule recule : la traînée reste à sa place à l'écran, mais passe derrière le corps.
const TRAINEE_FOND = /* glsl */`
{ vec4 fond = projectionMatrix * (mvPosition - vec4(0.0, 0.0, DERRIERE, 0.0)); gl_Position.z = fond.z / fond.w * gl_Position.w; }`;

function creerTrainee(peau: THREE.SkinnedMesh, m: number): Effet {
  const sq = peau.skeleton, long = sq.bones.length * 16, large = Math.max(4, Math.ceil(Math.sqrt(sq.bones.length * 4) / 4) * 4);
  const donnees = new Float32Array(large * large * 4), avant = new THREE.DataTexture(donnees, large, large, THREE.RGBAFormat, THREE.FloatType);
  const u = { osAvant: { value: avant }, force: { value: 0 }, echelle: { value: 1 / (m * TR.poseS) } };
  const mat = new THREE.MeshLambertMaterial({ map: (peau.material as THREE.MeshStandardMaterial).map, transparent: true, depthWrite: false, opacity: TR.opacite });
  mat.defines = { ECHOS: TR.echos.toFixed(1), SEUIL: V.seuilMS.toFixed(3), PLEIN: V.pleinMS.toFixed(3), DOS_A: TR.dos[0].toFixed(3), DOS_B: TR.dos[1].toFixed(3), DERRIERE: (TR.derriereM * m).toFixed(4) };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = ajouter(s.vertexShader, { common: TRAINEE_AVANT, skinning_vertex: TRAINEE_POINT, project_vertex: TRAINEE_FOND });
    s.fragmentShader = ajouter(s.fragmentShader, { common: 'varying float vTrainee;', map_fragment: 'diffuseColor.a *= vTrainee; if (diffuseColor.a < 0.004) discard;' });
  };
  // Rangée aussi dans la matière : `viderScene` jette les images qu'il y trouve.
  Object.assign(mat, { osAvant: avant });
  // Les mêmes points que le corps (rien n'est copié), dessinés `echos` fois en un seul appel.
  const forme = new THREE.InstancedBufferGeometry(); forme.index = peau.geometry.index; forme.instanceCount = TR.echos;
  for (const [nom, a] of Object.entries(peau.geometry.attributes)) forme.setAttribute(nom, a);
  const copies = new THREE.SkinnedMesh(forme, mat);
  copies.position.copy(peau.position); copies.quaternion.copy(peau.quaternion); copies.scale.copy(peau.scale);
  copies.bind(sq, peau.bindMatrix); copies.frustumCulled = false; copies.renderOrder = 1; peau.parent!.add(copies);
  // Les poses gardées, de la plus récente à la plus ancienne, et leur âge.
  const poses = Array.from({ length: TR.images }, () => new Float32Array(long)), ages = new Float64Array(TR.images), r = { jeune: 0, vieille: 0, k: 0 };
  let n = 0, chauffe = 2; // montrée (transparente) aux deux premières images : son programme est prêt avant le premier geste
  return {
    image(s, dt) {
      if (dt > 0) {
        sq.update();
        const p = poses.pop()!; poses.unshift(p); for (let i = 0; i < long; i++) p[i] = sq.boneMatrices[i];
        ages.copyWithin(1, 0); for (let i = 1; i < TR.images; i++) ages[i] += dt; ages[0] = 0; n = Math.min(TR.images, n + 1);
        poseAvant(ages, n, r);
        const a = poses[r.jeune], b = poses[r.vieille], k = r.k;
        for (let i = 0; i < long; i++) donnees[i] = a[i] + (b[i] - a[i]) * k;
        avant.needsUpdate = true;
      }
      u.force.value = s.force; copies.visible = s.force > 0;
    },
    repos() { n = 0; u.force.value = 0; copies.visible = chauffe > 0; if (chauffe > 0) chauffe--; },
  };
}

// ---------- L'étirement ----------
// Tout est dans le repère du tapis : `sens` (sa longueur : la force), `bassin`, `tete` (les centres) et l'os de la tête.
const ETIREMENT_AVANT = /* glsl */`
uniform vec3 sens; uniform vec3 bassin; uniform vec3 tete; uniform float osTete;
vec3 etirer(const in vec3 p, const in vec3 u, const in float k) {
  vec3 d = p - bassin, dedans = u * dot(d, u);
  return (dedans - (d - dedans) * AFFINE) * k * smoothstep(PIEDS_A, PIEDS_B, p.y);
}`;
const ETIREMENT_POINT = /* glsl */`
{
  float k = length(sens);
  if (k > 0.001) {
    vec3 u = sens / k, p = (modelMatrix * vec4(transformed, 1.0)).xyz;
    vec4 estTete = vec4(equal(skinIndex, vec4(osTete)));
    vec3 pousse = mix(etirer(p, u, k * MAX), etirer(tete, u, k * MAX), dot(estTete, skinWeight));
    transformed += inverse(mat3(modelMatrix)) * pousse;
  }
}`;

function creerEtirement(peau: THREE.SkinnedMesh, m: number): Effet {
  const sq = peau.skeleton, rang = (nom: string) => sq.bones.findIndex((b) => b.name === nom), B = sq.bones[rang('Hips')], H = sq.bones[rang('Head')];
  const u = { sens: { value: new THREE.Vector3() }, bassin: { value: new THREE.Vector3() }, tete: { value: new THREE.Vector3() }, osTete: { value: rang('Head') } };
  const mat = peau.material as THREE.MeshStandardMaterial;
  mat.defines = { ...mat.defines, MAX: ET.max.toFixed(4), AFFINE: ET.affine.toFixed(3), PIEDS_A: (ET.piedsM[0] * m).toFixed(4), PIEDS_B: (ET.piedsM[1] * m).toFixed(4) };
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = ajouter(s.vertexShader, { common: ETIREMENT_AVANT, skinning_vertex: ETIREMENT_POINT }); };
  mat.needsUpdate = true;
  return {
    image(s) {
      if (forceEtirement(s) < 1e-3) { u.sens.value.setScalar(0); return; }
      u.sens.value.set(s.etire[0], s.etire[1], s.etire[2]); u.bassin.value.setFromMatrixPosition(B.matrixWorld); u.tete.value.setFromMatrixPosition(H.matrixWorld);
    },
    repos() { u.sens.value.setScalar(0); },
  };
}

/** L'effet choisi sur les deux lutteurs (`m` : la longueur d'un mètre du tapis dans la scène) ; rien sans effet, ou avec « réduire les
 *  animations ». */
export function creerVitesseGeste(_scene: THREE.Scene, lutteurs: readonly Lutteur3D[], m: number, effet: EffetVitesse | undefined): VitesseGeste | null {
  if (!effet || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  // `undefined` : le modèle se charge encore ; `null` : il n'a pas de squelette (la silhouette, un mannequin), il reste normal.
  const corps: (Corps | null | undefined)[] = [undefined, undefined];
  const preparer = (L: Lutteur3D): Corps | null => {
    let peau: THREE.SkinnedMesh | null = null;
    L.g.traverse((x) => { if ((x as THREE.SkinnedMesh).isSkinnedMesh) peau ??= x as THREE.SkinnedMesh; });
    const P = peau as THREE.SkinnedMesh | null, os = P ? V.points.map((nom) => P.skeleton.bones.find((b) => b.name === nom)) : [];
    if (!P || os.some((b) => !b)) return null;
    return { peau: P, os: os as THREE.Object3D[], places: new Float64Array(os.length * 3), suivi: suiviNeuf(os.length), effet: effet === 'trainee' ? creerTrainee(P, m) : creerEtirement(P, m) };
  };
  const une = (j: Qui, e: EtatTapis, dt: number) => {
    const L = lutteurs[j]; if (!L.pantin) return;
    if (corps[j] === undefined) corps[j] = preparer(L);
    const c = corps[j]; if (!c) return;
    const actif = enGesteRapide(e, j);
    if (auRepos(c.suivi, actif)) { if (c.suivi.vu) oublierSuivi(c.suivi); c.effet.repos(); return; }
    L.g.updateMatrixWorld(true);
    for (let i = 0; i < c.os.length; i++) { const o = c.os[i].matrixWorld.elements; c.places[i * 3] = o[12] / m; c.places[i * 3 + 1] = o[13] / m; c.places[i * 3 + 2] = o[14] / m; }
    if (!suivre(c.suivi, c.places, dt, actif)) c.effet.repos();
    c.effet.image(c.suivi, dt);
  };
  return {
    image(e, dt) { une(0, e, dt); une(1, e, dt); },
    recommencer() { for (const c of corps) if (c) { oublierSuivi(c.suivi); c.effet.repos(); } },
  };
}
