// Ce que partagent les scènes de combat 3D (la maquette des prises : scene-clip.ts ; le duel sur la plage : scene-duel.ts) :
// le moteur d'affichage, les prises téléchargées, un lutteur à squelette, la poussière. Affichage seulement.
import * as THREE from 'three';
import { estSolo, imageClip, dureeClip, doigts, type Version } from '../moteur/clip-a-deux';
import { avanceesAction, type PoseAction, type PosePantin } from '../moteur/action-monde';
import { cacheClips, corpsFichier, dureeFichier, imageFichier, type BilanPrises, type FichierClip } from '../moteur/clip-fichier';
import { REGLES } from '../moteur/config';
import { poussiereDu } from '../moteur/impact';
import { decouperModele, modeleNation } from '../moteur/tenues-nation';
import { chargerModeleNomme, HAUTEUR_PERSONNAGE, NOMS_MODELES, pantinDe, poserPantin, type Pantin } from './modeles';
import { doigtsDe, fermerMain, type Doigts } from './doigts';

const F = REGLES.combat3d.fichiers, T = HAUTEUR_PERSONNAGE;
/** Les prises déjà téléchargées (une seule fois chacune, pour tout le jeu). */
const prises = cacheClips((action) => fetch(`${import.meta.env.BASE_URL}${F.dossier}${action}.json`).then((r) => {
  if (!r.ok) throw new Error(`prise ${action} : ${r.status}`);
  return r.json() as Promise<FichierClip>;
}));
/** Télécharge une prise à l'avance (sans attendre de la jouer). Un échec n'empêche rien : elle sera calculée. */
export const prechargerPrise = (action: string): Promise<boolean> => prises.obtenir(action).then(() => true, () => false);
/** Son fichier est-il là ? (Sinon, chaque image serait calculée pendant le combat : trop lent pour une scène facultative.) */
export const enFichier = (action: string): boolean => !!prises.deja(action);
export const dureeDe = (action: string, version: Version): number => { const f = prises.deja(action); return f ? dureeFichier(f, version) : dureeClip(action, version); };
/** Les calculs de secours (la pose calculée en direct, faute de fichier) : en attendant un téléchargement, après un échec,
 *  et leur temps total en ms (lot F2.1b, diagnostic de l'administrateur). Chronométrés seulement dans cette branche :
 *  aucun coût quand la prise est lue dans son fichier. Compteurs CUMULÉS depuis le chargement de la 3D (communs à tous
 *  ses écrans) : la page n'en garde que la différence pendant les images qu'elle mesure. */
const secours = { attente: 0, apresEchec: 0, ms: 0 };
export const imageDe = (action: string, version: Version, t: number): PoseAction | null => {
  const f = prises.deja(action);
  if (f) return imageFichier(f, version, t);
  const t0 = performance.now(), p = imageClip(action, version, t, F.ecartDepart);
  secours.ms += performance.now() - t0;
  if (prises.echoue(action)) secours.apresEchec++; else secours.attente++;
  return p;
};
/** Le bilan des prises et des calculs de secours, lu par la page à travers la scène (lot F2.1b). */
export const mesuresPrises = (): { prises: BilanPrises; secours: { attente: number; apresEchec: number; ms: number } } => ({ prises: prises.bilan(), secours: { ...secours } });

let rendu: THREE.WebGLRenderer | null = null;
/** Le moteur d'affichage partagé (créé une fois : l'iPhone n'aime pas qu'on en crée plusieurs). */
export function rendeur(): THREE.WebGLRenderer {
  if (!rendu) {
    rendu = new THREE.WebGLRenderer({ antialias: true });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    rendu.shadowMap.enabled = true;
    rendu.shadowMap.type = THREE.PCFSoftShadowMap;
    rendu.domElement.className = 'clip-toile';
  }
  return rendu;
}

const trouver = (nom: string) => { const { base, nation } = decouperModele(nom); return NOMS_MODELES.includes(base) ? modeleNation(base, nation) : null; };
/** Un lutteur : son groupe, une silhouette en attendant le modèle, puis le modèle à squelette et ses doigts. */
export interface Lutteur3D { g: THREE.Group; pantin: Pantin | null; doigts: Doigts; charge: Promise<void> }
export function creerLutteur(scene: THREE.Object3D, nom: string, couleur: number, fini: () => boolean): Lutteur3D {
  const g = new THREE.Group();
  const secours = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, T - 0.52, 4, 12), new THREE.MeshStandardMaterial({ color: couleur }));
  secours.position.y = T / 2; secours.castShadow = true; g.add(secours); scene.add(g);
  const L: Lutteur3D = { g, pantin: null, doigts: { Gauche: [], Droit: [] }, charge: Promise.resolve() }, n = trouver(nom);
  if (n) L.charge = chargerModeleNomme(n).then((m) => {
    if (fini()) return;
    const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
    if (h > 0.01) m.scale.multiplyScalar(T / h);
    m.position.y = -new THREE.Box3().setFromObject(m).min.y;
    m.traverse((x) => { if ((x as THREE.Mesh).isMesh) { x.castShadow = true; x.frustumCulled = false; } });
    g.remove(secours); secours.geometry.dispose(); secours.material.dispose(); g.add(m); L.pantin = pantinDe(m); L.doigts = doigtsDe(m);
  }, () => { /* la silhouette reste */ });
  return L;
}

/** Où et comment se tient un lutteur, en mètres : `doigts` : [main fermée, index tendu], gauche puis droite. */
export interface Posture { pos: THREE.Vector3; quat: THREE.Quaternion; pieces: Record<string, number>; doigts: [number, number][] }
const AXE_Y = new THREE.Vector3(0, 1, 0), AXE_X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion();
const BASSIN = REGLES.combat3d.clips.gabarit.pivots.bassin * T;
/** Un instant d'un clip : les deux postures (l'attaquant d'abord), le milieu des deux bassins (`x`, `z`), et s'il est seul. Le départ
 *  des deux est centré sur l'origine ; l'attaquant regarde +z. */
export interface Instant3D { seul: boolean; postures: [Posture, Posture]; x: number; z: number }
export function instantDe(action: string, version: Version, tClip: number): Instant3D | null {
  const pose = imageDe(action, version, Math.min(tClip, dureeDe(action, version)));
  if (!pose) return null;
  const seul = estSolo(action), av = avanceesAction(pose, F.ecartDepart), centre = seul ? 0 : (F.ecartDepart / 2) * T, mains = doigts(action, version, tClip);
  const posture = (p: PosePantin, z: number, angle: number, m: { Gauche: number; Droit: number }): Posture => ({
    pos: new THREE.Vector3((p.cote ?? 0) * T, p.haut * T, z - centre),
    quat: new THREE.Quaternion().setFromAxisAngle(AXE_Y, angle + (p.tourne ?? 0)).multiply(q.setFromAxisAngle(AXE_X, p.penche)).multiply(q.setFromAxisAngle(AXE_Y, p.roule ?? 0)),
    pieces: p.pieces, doigts: (['Gauche', 'Droit'] as const).map((c) => [p.pieces['poing' + c] ?? m[c], p.pieces['pointe' + c] ?? 0]),
  });
  const A = posture(pose.attaquant, av.attaquant * T, 0, mains.attaquant), D = posture(pose.defenseur, (F.ecartDepart - av.defenseur) * T, Math.PI, mains.defenseur);
  // Le milieu des deux bassins (pas des pieds : un corps couché a ses pieds loin de lui).
  const a = bassinDe(A), d = bassinDe(D);
  return { seul, postures: [A, D], x: seul ? a.x : (a.x + d.x) / 2, z: seul ? a.z : (a.z + d.z) / 2 };
}
/** Le bassin d'une posture (mètres). */
export const bassinDe = (p: Posture): THREE.Vector3 => new THREE.Vector3(0, BASSIN, 0).applyQuaternion(p.quat).add(p.pos);
const lu: PosePantin = { haut: 0, penche: 0, tourne: 0, cote: 0, roule: 0, pieces: {} }, versAxe = new THREE.Vector3();
/** La posture du corps `k` d'une garde (0 : l'attaquant du clip, 1 : l'autre) à la seconde `t`, son bassin posé en (`x`, `z`) mètres de
 *  la scène, tourné vers `cap`, rangée dans `p` : la même que celle d'`instantDe` replacée par la scène, sans créer d'objet (WBC-ANIM).
 *  Faux (`p` ne compte pas) si le fichier de la garde n'est pas là : la scène prend alors le chemin ordinaire. */
export function gardeDans(action: string, version: Version, t: number, k: 0 | 1, x: number, z: number, cap: number, p: Posture): boolean {
  const f = prises.deja(action);
  if (!f || estSolo(action)) return false;
  for (const n in p.pieces) p.pieces[n] = 0;
  lu.pieces = p.pieces;
  if (!corpsFichier(f, version, Math.min(t, dureeFichier(f, version)), k === 0 ? 'a' : 'd', lu) || p.pieces.poingGauche === undefined) return false;
  // Le demi-tour du second corps du clip et celui de la scène (cap − π) s'annulent : il regarde vers `cap`, comme le premier.
  p.quat.setFromAxisAngle(AXE_Y, cap + (lu.tourne ?? 0)).multiply(q.setFromAxisAngle(AXE_X, lu.penche)).multiply(q.setFromAxisAngle(AXE_Y, lu.roule ?? 0));
  // Le bassin (à BASSIN au-dessus de l'origine du corps) est à l'aplomb de sa place : l'origine recule d'autant.
  versAxe.set(0, BASSIN, 0).applyQuaternion(p.quat);
  p.pos.set(x - versAxe.x, lu.haut * T, z - versAxe.z);
  p.doigts[0][0] = p.pieces.poingGauche; p.doigts[0][1] = p.pieces.pointeGauche ?? 0; p.doigts[1][0] = p.pieces.poingDroit ?? 0; p.doigts[1][1] = p.pieces.pointeDroit ?? 0;
  return true;
}
export function poserLutteur(L: Lutteur3D, p: Posture) {
  L.g.position.copy(p.pos); L.g.quaternion.copy(p.quat);
  if (L.pantin) poserPantin(L.pantin, p.pieces);
  (['Gauche', 'Droit'] as const).forEach((c, i) => fermerMain(L.doigts, c, p.doigts[i][0], p.doigts[i][1]));
}

/** La poussière : quelques grains qui jaillissent du sol à l'impact (couleur et quantité selon l'arène). `force` : 1 au coup, puis 0. */
export function creerPoussiere(scene: THREE.Object3D, sol: string, taille = 0.07) {
  const P = poussiereDu(sol), N = 90, grains = new THREE.BufferGeometry(), depart = new Float32Array(N * 3), vitesse = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 * 7.3, v = 0.6 + ((i * 37) % 11) / 11; vitesse.set([Math.cos(a) * v, 0.8 + ((i * 13) % 7) / 7, Math.sin(a) * v], i * 3); }
  grains.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const points = new THREE.Points(grains, new THREE.PointsMaterial({ color: P.couleur, size: taille, transparent: true, opacity: 0, depthWrite: false }));
  points.frustumCulled = false; scene.add(points);
  let coup = -1;
  return (force: number, tClip: number, x: number, z: number) => {
    // Relancée à chaque nouvel instant fort, entre les pieds des deux.
    const pos = grains.getAttribute('position') as THREE.BufferAttribute, age = 1 - force;
    if (force > 0.98 && coup !== Math.round(tClip * 100)) { coup = Math.round(tClip * 100); points.position.set(x, 0, z); for (let i = 0; i < N; i++) depart.set([(((i * 7) % 9) / 9 - 0.5) * 0.5, 0.02, (((i * 5) % 9) / 9 - 0.5) * 0.6], i * 3); }
    for (let i = 0; i < N; i++) pos.setXYZ(i, depart[i * 3] + vitesse[i * 3] * age * 0.6, depart[i * 3 + 1] + vitesse[i * 3 + 1] * age * 0.5 - age * age * 0.3, depart[i * 3 + 2] + vitesse[i * 3 + 2] * age * 0.6);
    pos.needsUpdate = true;
    (points.material as THREE.PointsMaterial).opacity = force * P.quantite * 0.9;
    if (force <= 0) coup = -1;
  };
}
/** Jette les formes, les matières, leurs images, les squelettes et les ombres d'une scène (le moteur d'affichage est gardé pour la
 *  prochaine fois). Les décors partagés avec le monde (`userData.partage`) ne sont pas touchés. */
export function viderScene(scene: THREE.Scene) {
  const vider = (x: THREE.Object3D) => {
    if (x.userData.partage) return;
    x.children.forEach(vider);
    (x as THREE.DirectionalLight).shadow?.dispose(); (x as THREE.SkinnedMesh).skeleton?.dispose();
    const m = x as THREE.Mesh; if (!m.isMesh && !(x as THREE.Points).isPoints) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) { for (const v of Object.values(mat)) if ((v as THREE.Texture | null)?.isTexture) (v as THREE.Texture).dispose(); mat.dispose(); }
  };
  vider(scene);
}
