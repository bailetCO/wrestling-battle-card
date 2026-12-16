// Le NOUVEAU STYLE du monde ouvert (Corentin, 10/12/2026 ; chiffres : REGLES.monde.style ; choix du joueur :
// ReglagesMonde.style, src/moteur/camera-suivi.ts). Posé par-dessus un lieu que le monde vient de dessiner :
//  - l'ambiance : couleurs chaudes, ombres plus fines, mer vivante, sols peints ;
//  - les décors refaits : immeubles et arbres de New York (près des points d'arrivée), maisons et arbres des îles,
//    modelés et peints (src/monde/peint.ts). On relit ce que le monde a posé (place, taille, couleur), on le cache
//    et on pose la version modelée au même endroit : le code qui dessine le style simple ne change pas.
import * as THREE from 'three';
import { Lot, boite, boule, cyl, dur, feuillage, hasard, toit, tronc, type Teinte } from './peint';
import { graineBoite } from '../moteur/ville';
import { REGLES } from '../moteur/config';
import { carreVoulu, fluiditeSuivante, type Fluidite } from '../moteur/camera-suivi';
import { decorDuLieu, type Decor, type Lieu } from '../moteur/monde';
import { centreTerrain } from '../moteur/relief';

const REGLAGES = REGLES.monde.style;
/** Ce que le monde prête au style pour un lieu. */
export interface PourStyle { rendu: THREE.WebGLRenderer; soleil: THREE.DirectionalLight; decor: THREE.Group; lieu: Lieu; volumes: Map<string, THREE.Mesh[]>; courber: (m: THREE.Material) => void; sol: number; haut: (x: number, z: number) => number; plantes?: readonly Decor[] }

const force = { value: 0 }; // la peinture des sols : 0 dans le style simple (les matières du jeu sont partagées)
const temps = { value: 0 };
const C1 = new THREE.Color(), C2 = new THREE.Color();
const nuance = (c: number, sombre: number, clair: number): Teinte => [C1.set(c).multiplyScalar(sombre).getHex(), C2.set(c).lerp(new THREE.Color(0xfff4dc), clair).getHex()];

// ---------- La peinture : un motif ajouté à une matière du jeu, lu à la place du point dans le monde ----------
function peindre(m: THREE.Material, courber: (m: THREE.Material) => void, cle: string, entete: string, code: string, uniformes: Record<string, { value: unknown }>, normale = '') {
  if (m.userData.peint) return;
  m.userData.peint = true;
  courber(m); // le monde en boule d'abord : il donne `pMonde`, la place du point dans le monde
  const avant = m.onBeforeCompile;
  m.onBeforeCompile = (prog, r) => {
    avant.call(m, prog, r);
    Object.assign(prog.uniforms, uniformes);
    prog.vertexShader = 'varying vec2 vPeint;\n' + prog.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition;\nvPeint = pMonde.xz;');
    prog.fragmentShader = 'varying vec2 vPeint;\n' + entete + prog.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + code)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normale); // `normale` : penche la surface (l'eau)
  };
  m.customProgramCacheKey = () => 'courbe-' + cle;
  m.needsUpdate = true;
}

/** Des taches douces, claires et sombres, qui se répètent sans raccord : la « peinture » des sols. */
function taches(): THREE.Texture {
  const t = document.createElement('canvas'); t.width = t.height = 256;
  const g = t.getContext('2d')!;
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 150; i++) {
    const x = hasard(i * 3.1) * 256, y = hasard(i * 7.7 + 1) * 256, r = 8 + hasard(i * 5.3 + 2) * 34, clair = hasard(i * 9.1 + 3) > 0.5;
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
      const d = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      d.addColorStop(0, clair ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.42)'); d.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = d; g.beginPath(); g.ellipse(x + dx, y + dy, r, r * (0.55 + hasard(i) * 0.4), hasard(i * 2) * 3, 0, 7); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(t);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
let TACHES: THREE.Texture | null = null;

/** Le grain des sols (audit 2C, 13/12/2026) : trois motifs fins qui se répètent sans raccord, dessinés en code (pas
 *  d'image). Vert : de courts coups de pinceau, clairs ou sombres, presque tous penchés dans le même sens (l'herbe) ;
 *  rouge : un grain fin, point par point (le sable) ; bleu : un grain plus doux, en petites plaques (le vinyle des tapis). */
function grain(): THREE.Texture {
  const N = 256, t = document.createElement('canvas'); t.width = t.height = N;
  const g = t.getContext('2d')!;
  let graine = 7;
  const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647; // toujours le même tirage
  g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  g.lineCap = 'round';
  for (let i = 0; i < 1400; i++) {
    const x = alea() * N, y = alea() * N, l = 5 + alea() * 9, a = -1.1 + (alea() - 0.5) * 1.1, v = alea() > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},${(0.2 + alea() * 0.25).toFixed(2)})`; g.lineWidth = 1.5 + alea() * 1.5;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); }
  }
  const image = g.getImageData(0, 0, N, N), d = image.data, brut = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) brut[i] = alea();
  const lu = (x: number, y: number) => brut[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, fin = (lu(x, y) * 2 + lu(x + 1, y) + lu(x, y + 1)) / 4;
    let doux = 0; for (let k = -2; k <= 2; k++) doux += lu(x + k, y) + lu(x, y + k);
    d[i] = Math.round(Math.min(1, Math.max(0, 0.5 + (fin - 0.5) * 1.8)) * 255);
    d[i + 2] = Math.round(Math.min(1, Math.max(0, 0.5 + (doux / 10 - 0.5) * 2.6)) * 255);
    d[i + 3] = 255;
  }
  g.putImageData(image, 0, 0);
  const tex = new THREE.CanvasTexture(t);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
let GRAIN: THREE.Texture | null = null;

// Les sols peints. Des taches douces, claires et sombres, partout ; puis, d'après la couleur du sol (audit 2C,
// chiffres REGLES.monde.style.sols) : sur l'herbe (le vert domine), des coups de pinceau et des plaques d'herbe sèche ;
// sur le sable (le rouge domine le bleu, une couleur claire), un grain fin et les rides du vent. La couleur est lue
// avant les taches : un sable dans l'ombre d'une tache reste du sable. Tout s'éteint dans le style simple (uForce = 0).
const SO = REGLAGES.sols, f = (n: number) => n.toFixed(4);
const SOL_ENTETE = 'uniform sampler2D uTaches;\nuniform sampler2D uGrain;\nuniform float uForce;\n';
const SOL_PEINT = [
  'vec3 cs = diffuseColor.rgb; float on = step( 0.01, uForce );',
  'float herbeS = smoothstep( 0.02, 0.07, cs.g - max( cs.r, cs.b ) ) * on;',
  'float sableS = smoothstep( 0.12, 0.3, cs.r - cs.b ) * ( 1.0 - herbeS ) * on;',
  'float pa = texture2D( uTaches, vPeint * 0.045 ).r, pt = pa * 0.65 + texture2D( uTaches, vPeint.yx * 0.17 + 0.37 ).r * 0.35;',
  'diffuseColor.rgb *= 1.0 + ( pt - 0.5 ) * uForce;',
  'diffuseColor.rgb += vec3( 0.05, 0.035, 0.0 ) * smoothstep( 0.5, 0.75, pt ) * on;',
  // une seule lecture du grain (léger pour les vieux téléphones), et seulement sur l'herbe ou le sable : à l'échelle
  // des coups de pinceau sur l'herbe, du grain fin sur le sable
  'if ( herbeS + sableS > 0.0 ) {',
  `vec4 gr = texture2D( uGrain, vPeint * ( herbeS > 0.5 ? ${f(1 / SO.herbe.coups)} : ${f(1 / SO.sable.grain)} ) );`,
  `float sec = smoothstep( ${f(0.62 - SO.herbe.part * 0.25)}, ${f(0.7 - SO.herbe.part * 0.25)}, pa ) * herbeS;`, // les plaques sèches : là où les grandes taches sont claires
  `diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.82, 1.0, 0.3 ) * cs.g * 1.3 * ( 1.0 + ( pt - 0.5 ) * uForce ), sec * ${f(SO.herbe.jaune)} );`,
  `diffuseColor.rgb *= 1.0 + ( gr.g - 0.5 ) * ${f(2 * SO.herbe.force)} * herbeS;`,
  `float ride = smoothstep( 0.2, 1.0, sin( dot( vPeint, vec2( 0.83, 0.56 ) ) * ${f((Math.PI * 2) / SO.sable.rides)} + ( pt - 0.5 ) * 9.0 ) ) - 0.3;`,
  `diffuseColor.rgb *= 1.0 + ( ( gr.r - 0.5 ) * ${f(2 * SO.sable.force)} + ride * ${f(SO.sable.onde)} * smoothstep( 0.62, 0.74, cs.r ) ) * sableS;`,
  '}',
].join('\n');
// Les tapis de lutte (audit 2C) : le grain du vinyle et quelques zones passées par l'usure, plus claires et plus ternes.
const TAPIS_PEINT = [
  'float on = step( 0.01, uForce );',
  `float gT = texture2D( uGrain, vPeint * ${f(1 / SO.tapis.grain)} ).b;`,
  `float use = smoothstep( 0.52, 0.7, texture2D( uTaches, vPeint * ${f(1 / SO.tapis.usure)} + 0.23 ).r );`,
  `diffuseColor.rgb *= 1.0 + ( gT - 0.5 ) * ${f(2 * SO.tapis.force)} * on;`,
  `diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ) * 1.2 + diffuseColor.rgb * 0.3, use * ${f(SO.tapis.passe)} * on );`,
].join('\n');
const TAPIS_COULEURS = new Set([0x17396f, 0xf2a33a]); // le bleu et l'orange des tapis (scene.ts : C.tapis, C.passivite ; meubles.ts : K.bleu, K.orange)
const tapisPeints = new WeakMap<THREE.Material, THREE.Material>();
/** Les tapis de lutte posés à plat (dehors et dans les salles) : une copie peinte de leur matière ; les meubles de
 *  la même couleur, debout, gardent la leur. */
function peindreTapis(decor: THREE.Group, courber: (m: THREE.Material) => void) {
  decor.updateMatrixWorld(true);
  const boite = new THREE.Box3();
  for (const o of decor.children) {
    const m = o as THREE.Mesh, mat = m.material as THREE.MeshStandardMaterial;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(mat) || !mat.color || !TAPIS_COULEURS.has(mat.color.getHex()) || mat.userData.peint) continue;
    boite.setFromObject(m);
    if (boite.max.y - boite.min.y > 0.05) continue;
    let p = tapisPeints.get(mat);
    if (!p) {
      p = mat.clone(); p.userData = {}; // la copie n'est pas encore courbée : elle le sera avec sa peinture
      peindre(p, courber, 'tapis', 'uniform sampler2D uTaches;\nuniform sampler2D uGrain;\nuniform float uForce;\n', TAPIS_PEINT, { uTaches: { value: TACHES }, uGrain: { value: GRAIN }, uForce: force });
      tapisPeints.set(mat, p);
    }
    m.material = p;
  }
}
// L'eau vivante (audit 1B, 13/12/2026 ; chiffres REGLES.monde.mer.eau). Les vaguelettes d'avant (vagueP), plus :
//  - la houle : de longues lignes lentes qui viennent du large vers l'île (uIle : son centre), déformées par les
//    vaguelettes pour ne pas faire des cercles parfaits ; creux un peu sombres, crêtes claires et un fil blanc au sommet ;
//  - les éclats du soleil : les vaguelettes et la houle penchent la surface (uEau.y), le soleil s'y reflète en
//    paillettes qui bougent (matière peu rugueuse) ;
//  - le reflet du ciel : plus on regarde l'eau de biais (au loin), plus elle prend la couleur du ciel à l'horizon
//    (celle de la brume, qui suit l'heure : bleu pâle le jour, doré le matin et le soir, bleu nuit la nuit).
const EAU_ENTETE = [
  'uniform float uT; uniform vec2 uIle; uniform vec4 uHoule; uniform vec2 uEau;',
  'float vagueP( vec2 p ) { return sin( p.x * 0.9 + uT * 1.1 ) * 0.5 + sin( p.y * 1.3 - uT * 0.9 ) * 0.5 + sin( ( p.x + p.y ) * 2.1 + uT * 1.7 ) * 0.25 + sin( ( p.x * 1.7 - p.y * 2.3 ) + uT * 2.3 ) * 0.18; }',
  '',
].join('\n');
const EAU_PEINTE = [
  'vec2 pe = vPeint * 0.42; float ee = 0.14;',
  'vec2 pente = vec2( vagueP( pe - vec2( ee, 0. ) ) - vagueP( pe + vec2( ee, 0. ) ), vagueP( pe - vec2( 0., ee ) ) - vagueP( pe + vec2( 0., ee ) ) );',
  'float clairE = smoothstep( -0.6, 0.9, vagueP( pe * 0.5 ) );',
  'diffuseColor.rgb = mix( diffuseColor.rgb * 0.82, diffuseColor.rgb * 1.22 + vec3( 0.02, 0.07, 0.07 ), clairE );',
  'diffuseColor.rgb += vec3( 1.0, 0.9, 0.72 ) * smoothstep( 0.42, 0.8, pente.x * 1.5 - pente.y * 0.9 ) * 0.42;', // les crêtes qui prennent le soleil
  'vec2 versIle = vPeint - uIle; float rIle = max( length( versIle ), 0.001 );',
  'float phHoule = rIle * uHoule.x + uT * uHoule.y + vagueP( pe * 0.31 ) * 1.3;', // la houle avance vers l'île
  'float houle = sin( phHoule );',
  'diffuseColor.rgb *= 1.0 + houle * uHoule.z;',
  'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.9, 0.97, 1.0 ), smoothstep( 0.9, 1.0, houle ) * ( 0.5 + 0.5 * clairE ) * uHoule.w );',
  'pente += versIle / rIle * cos( phHoule ) * 0.35;',
  '#ifdef USE_FOG',
  'vec3 hautE = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );',
  'float biais = 1.0 - clamp( dot( normalize( vViewPosition ), hautE ), 0.0, 1.0 );',
  'diffuseColor.rgb = mix( diffuseColor.rgb, fogColor, biais * biais * biais * uEau.x );', // le reflet du ciel, au loin
  '#endif',
].join('\n');
const EAU_NORMALE = 'normal = normalize( normal + ( viewMatrix * vec4( pente.x, 0.0, pente.y, 0.0 ) ).xyz * uEau.y );';
const ile = { value: new THREE.Vector2() };
const E = REGLES.monde.mer.eau, H = E.houle;
const HOULE = { value: new THREE.Vector4((2 * Math.PI) / H.longueur, (2 * Math.PI) / H.periode, H.bandes, H.crete) };
const EAU = { value: new THREE.Vector2(E.ciel, E.relief) };

// ---------- Les décors refaits ----------
const AUVENTS: Teinte[] = [[0xb9302a, 0xf0594a], [0x1f3766, 0x3b6fc0], [0xd98a2b, 0xf5c05a], [0x2f7a52, 0x58b683]];

/** Un immeuble de New York, à partir de sa boîte : socle de boutiques et auvents, bandeaux de vitres entre des piliers, corniche, réservoir d'eau. */
function immeuble(L: Lot, l: number, h: number, p: number, couleur: number, auSol: boolean, g: number) {
  L.mettre(h > 30 ? dur(l, h, p) : boite(l, h, p, 0.22), 0, h / 2, 0, nuance(couleur, 0.74, 0.22), auSol ? { ombre: 3.5 } : {});
  const bas = auSol ? 3.6 : 0.4, etages = Math.min(22, Math.max(1, Math.floor((h - bas - 0.8) / 3.2))), pas = (h - bas - 0.8) / etages;
  const cotes: [number, number, boolean][] = [[l, p / 2, true], [l, -p / 2, true], [p, l / 2, false], [p, -l / 2, false]]; // largeur, écart, façade en z ?
  for (const [large, ecart, enZ] of cotes) {
    const s = Math.sign(ecart), poser = (geo: THREE.BufferGeometry, u: number, y: number, t: Teinte, sortie = 0.03, lueur = false) =>
      L.mettre(geo, enZ ? u : ecart + s * sortie, y, enZ ? ecart + s * sortie : u, t, { lueur });
    const forme = (a: number, hh: number, e: number) => (enZ ? dur(a, hh, e) : dur(e, hh, a));
    for (let k = 0; k < etages; k++) {
      const y = bas + (k + 0.5) * pas;
      poser(forme(large - 0.9, pas * 0.52, 0.06), 0, y, [0x26344e, 0x4d6388]);
      const gr = g + k * 17 + ecart * 3.1 + (enZ ? 0 : 91);
      if (hasard(gr) > 0.45) poser(forme(1.1, pas * 0.5, 0.07), (hasard(gr + 1) - 0.5) * (large - 2.4), y, [0xffc46b, 0xffe9b0], 0.035, true);
    }
    const piliers = Math.max(2, Math.round(large / 2.6));
    for (let i = 0; i <= piliers; i++) poser(enZ ? dur(0.34, h - bas, 0.2) : dur(0.2, h - bas, 0.34), (i / piliers - 0.5) * (large - 0.5), bas + (h - bas) / 2, nuance(couleur, 0.9, 0.34), 0.06);
    if (!auSol) continue;
    const boutiques = Math.max(1, Math.round(large / 4.2));
    for (let i = 0; i < boutiques; i++) {
      const u = ((i + 0.5) / boutiques - 0.5) * (large - 0.6), gr = g + i * 5.3 + ecart, la = Math.min(3, large / boutiques - 0.6);
      poser(forme(la, 1.9, 0.08), u, 1.3, hasard(gr) > 0.3 ? [0xffd78a, 0xfff1c9] : [0x26344e, 0x4d6388], 0.07, hasard(gr) > 0.3);
      const auvent = enZ ? dur(la + 0.3, 0.12, 1.1) : dur(1.1, 0.12, la + 0.3);
      L.mettre(auvent, enZ ? u : ecart + s * 0.5, 2.65, enZ ? ecart + s * 0.5 : u, AUVENTS[Math.floor(hasard(gr + 2) * AUVENTS.length)], enZ ? { rx: s * 0.4 } : { rz: -s * 0.4 });
    }
  }
  if (auSol) L.mettre(boite(l + 0.16, 3.4, p + 0.16, 0.08), 0, 1.7, 0, nuance(couleur, 0.5, 0.02));
  L.mettre(boite(l + 0.55, 0.55, p + 0.55, 0.12), 0, h - 0.15, 0, nuance(couleur, 0.95, 0.42)); // la corniche
  L.mettre(boite(l - 0.5, 0.5, p - 0.5, 0.05), 0, h + 0.2, 0, nuance(couleur, 0.62, 0.12)); // le toit, aux couleurs du quartier
  if (l > 6 && p > 6 && hasard(g + 5) > 0.35) { // le réservoir d'eau en bois, sur ses pieds (solide : src/moteur/ville.ts, objetsDeToit)
    const x = l * 0.27 * (hasard(g + 6) > 0.5 ? 1 : -1), z = -p * 0.27;
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) L.mettre(dur(0.1, 1.3, 0.1), x + dx, h + 1, z + dz, 0x3c3a38);
    L.mettre(cyl(1, 1, 1.9, 12), x, h + 2.5, z, [0x6a4630, 0xa87850]);
    L.mettre(new THREE.ConeGeometry(1.15, 0.8, 12), x, h + 3.85, z, [0x4a3a35, 0x7d6258]);
  }
  if (l > 5 && hasard(g + 8) > 0.5) L.mettre(boite(1.4, 1, 1, 0.1), -l * 0.2, h + 0.9, p * 0.2, [0xb6bcc4, 0xe2e6ea]);
}

/** Un feuillu de parc : tronc courbe, masses rondes peintes. */
function feuillu(L: Lot, haut: number, taille: number, g: number) {
  const pen = (hasard(g) - 0.5) * 0.9, VERTS: [number, number][] = [[0x2f6b3c, 0x9fd36a], [0x3b7a35, 0xbfdc6a], [0x2c6a4f, 0x86cf8d], [0xb5622a, 0xf5b84e]];
  const [bas, clair] = VERTS[Math.floor(hasard(g + 1) * 3.25)]; // parfois un arbre d'automne
  tronc(L, [[0, 0, 0], [pen * 0.3, haut * 0.3, 0.05], [pen * 0.8, haut * 0.62, -0.05], [pen, haut * 0.85, 0]], 0.2, [0x3a2a20, 0x6b4c36]);
  const y = haut * 0.5 + taille * 0.75, r = taille * 0.95;
  const masses: [number, number, number, number][] = [[pen, y, 0, r], [pen + r * 0.8, y - r * 0.25, r * 0.35, r * 0.7], [pen - r * 0.75, y - r * 0.2, -r * 0.3, r * 0.72], [pen + r * 0.1, y - r * 0.15, -r * 0.8, r * 0.66], [pen - r * 0.15, y + r * 0.7, r * 0.1, r * 0.62]];
  masses.forEach(([x, yy, z, rr], i) => feuillage(L, x, yy, z, rr, g + i, bas, clair));
}

/** Un palmier ou un cocotier : tronc courbe annelé, palmes arrondies qui retombent, noix. */
function palmier(L: Lot, haut: number, g: number, noix: boolean) {
  const pen = (hasard(g) - 0.5) * 2.2, cap = hasard(g + 1) * 6.28, sx = Math.cos(cap) * pen, sz = Math.sin(cap) * pen;
  tronc(L, [[0, 0, 0], [sx * 0.15, haut * 0.35, sz * 0.15], [sx * 0.55, haut * 0.7, sz * 0.55], [sx, haut, sz]], 0.2, [0x6b4a2f, 0xc09a68]);
  L.mettre(cyl(0.3, 0.36, 0.5, 8), 0, 0.25, 0, [0x5a3d27, 0x8a6442]);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const cap2 = (i / n) * Math.PI * 2 + cap, long = 2.3 + hasard(g + i) * 0.7;
    for (let k = 0; k < 3; k++) { // trois morceaux par palme : elle monte un peu, puis retombe
      const geo = boule(1, 0); geo.scale(0.3 - k * 0.06, 0.05, long / 4);
      const chute = -0.35 + k * 0.5, d = (k + 0.5) * long / 3;
      geo.rotateX(chute); geo.translate(0, 0.25 - k * k * 0.22, d); geo.rotateY(cap2);
      L.mettre(geo, sx, haut, sz, k === 2 ? [0x2f7a3c, 0x62b04a] : [0x3f9a48, 0xa6dc5e]);
    }
  }
  if (noix) for (let i = 0; i < 3; i++) L.mettre(boule(0.2, 1), sx + Math.cos(i * 2.1) * 0.3, haut - 0.3, sz + Math.sin(i * 2.1) * 0.3, [0x5a3d27, 0x9a6f48]);
}

function cactus(L: Lot, haut: number) {
  const vert: Teinte = [0x2f7a52, 0x7cc46a];
  L.mettre(cyl(0.32, 0.36, haut, 10), 0, haut / 2, 0, vert); L.mettre(boule(0.32, 1), 0, haut, 0, vert);
  for (const k of [-1, 1]) {
    const y = haut * (k > 0 ? 0.5 : 0.36);
    L.mettre(cyl(0.2, 0.2, 0.7, 8), k * 0.5, y, 0, vert, { rz: Math.PI / 2 });
    L.mettre(cyl(0.2, 0.2, 0.9, 8), k * 0.82, y + 0.45, 0, vert); L.mettre(boule(0.2, 1), k * 0.82, y + 0.9, 0, vert);
  }
  L.mettre(boule(0.12, 0), 0.1, haut + 0.3, 0, [0xe0457b, 0xff9cc0]);
}

/** Une maison des îles, à partir de sa place : murs peints, toit à quatre pentes qui déborde, porte, volets, auvent, jardinières. */
function maisonDesIles(L: Lot, l: number, p: number, h: number, murs: number, toiture: number, g: number, sobre = false) {
  const hm = Math.max(2.6, h * 0.62), ht = Math.max(1.4, h - hm + 0.6);
  L.mettre(boite(l, hm, p, 0.16), 0, hm / 2, 0, nuance(murs, 1.05, 0.5), { ombre: 1.8 });
  L.mettre(boite(l + 0.14, 0.5, p + 0.14, 0.08), 0, 0.25, 0, [0x8a8478, 0xbdb6a6]); // le soubassement de pierre
  L.mettre(toit(l, p, ht, 0.7, 0.12), 0, hm, 0, nuance(toiture, 0.72, 0.25));
  L.mettre(dur(l + 0.9, 0.18, p + 0.9), 0, hm - 0.06, 0, [0x5a3d27, 0x8a6442]);
  // La façade (devant : +z) : la porte, son cadre, son auvent rayé sur deux poteaux, une marche.
  L.mettre(dur(1.25, 2.15, 0.1), 0, 1.08, p / 2 + 0.03, [0x4b3020, 0x8a5a36]);
  L.mettre(dur(1.5, 0.14, 0.14), 0, 2.22, p / 2 + 0.05, 0xf3ead6);
  for (const k of [-1, 1]) L.mettre(dur(0.12, 2.2, 0.14), k * 0.69, 1.1, p / 2 + 0.05, 0xf3ead6);
  L.mettre(boule(0.07, 0), 0.42, 1.05, p / 2 + 0.1, [0xc99a2e, 0xffe08a]);
  L.mettre(boite(1.9, 0.16, 0.9, 0.05), 0, 0.08, p / 2 + 0.5, [0x9a9386, 0xcfc8b8]);
  const rayures = AUVENTS[Math.floor(hasard(g) * AUVENTS.length)];
  if (!sobre) for (let i = 0; i < 5; i++) L.mettre(dur(0.44, 0.08, 1.25), (i - 2) * 0.44, 2.62, p / 2 + 0.6, i % 2 ? 0xf6efe0 : rayures, { rx: 0.32 });
  if (!sobre) for (const k of [-1, 1]) L.mettre(cyl(0.05, 0.05, 2.4, 6), k * 1.05, 1.2, p / 2 + 1.1, [0x4b3020, 0x8a5a36]);
  // Les fenêtres à volets, de chaque côté de la porte quand la façade est assez large, et sur les côtés.
  const fenetre = (x: number, z: number, enZ: boolean, s: number) => {
    const t: Teinte = [0xffc46b, 0xffe9b0];
    L.mettre(enZ ? dur(0.9, 1.05, 0.08) : dur(0.08, 1.05, 0.9), x, hm * 0.56, z, t, { lueur: true });
    for (const k of [-1, 1]) L.mettre(enZ ? dur(0.42, 1.15, 0.07) : dur(0.07, 1.15, 0.42), x + (enZ ? k * 0.68 : s * 0.03), hm * 0.56, z + (enZ ? s * 0.03 : k * 0.68), nuance(toiture, 0.7, 0.1));
    L.mettre(enZ ? boite(1.2, 0.28, 0.36, 0.06) : boite(0.36, 0.28, 1.2, 0.06), x + (enZ ? 0 : s * 0.2), hm * 0.56 - 0.72, z + (enZ ? s * 0.2 : 0), [0x7a4a2c, 0xb5774a]);
    for (let i = -1; i <= 1; i++) L.mettre(boule(0.17, 1), x + (enZ ? i * 0.34 : s * 0.2), hm * 0.56 - 0.5, z + (enZ ? s * 0.2 : i * 0.34), i ? [0x2f7a3c, 0x8fd36a] : [0xe0457b, 0xffa7c6]);
  };
  if (l > 5 && !sobre) for (const k of [-1, 1]) fenetre(k * (l / 2 - 1.3), p / 2 + 0.03, true, 1);
  if (p > 3.5 && !sobre) for (const k of [-1, 1]) fenetre(k * (l / 2 + 0.03), 0, false, k);
  if (l > 4) fenetre(0, -p / 2 - 0.03, true, -1);
  L.mettre(boite(0.5, 1.1, 0.5, 0.05), -l * 0.26, hm + ht * 0.62, -p * 0.12, [0x8a8478, 0xc9c2b2]); // la cheminée
}

/** Un kiosque rond : mur peint, toit conique qui déborde, porte, fanions. */
function kiosque(L: Lot, r: number, h: number, murs: number, toiture: number, g: number) {
  L.mettre(cyl(r, r * 1.03, h, 20), 0, h / 2, 0, nuance(murs, 0.95, 0.45), { ombre: 1.6 });
  L.mettre(cyl(r * 1.06, r * 1.08, 0.45, 20), 0, 0.22, 0, [0x8a8478, 0xbdb6a6]);
  L.mettre(cyl(r * 1.22, r * 1.3, 0.16, 20), 0, h + 0.02, 0, [0x5a3d27, 0x8a6442]);
  L.mettre(new THREE.ConeGeometry(r * 1.28, 1.9, 20), 0, h + 1.03, 0, nuance(toiture, 0.8, 0.3));
  L.mettre(boule(0.2, 1), 0, h + 2.05, 0, [0xc99a2e, 0xffe08a]);
  L.mettre(dur(1.25, 2.1, 0.12), 0, 1.05, r - 0.02, [0x4b3020, 0x8a5a36]);
  L.mettre(dur(1.5, 0.14, 0.16), 0, 2.18, r, 0xf3ead6);
  for (let i = 0; i < 8; i++) { // les fanions, tout autour sous le toit
    const a = (i + 0.5) / 8 * Math.PI * 2, c = AUVENTS[(i + Math.floor(hasard(g) * 4)) % AUVENTS.length];
    L.mettre(new THREE.ConeGeometry(0.2, 0.42, 3), Math.sin(a) * r * 1.2, h - 0.25, Math.cos(a) * r * 1.2, c, { rx: Math.PI, ry: a });
  }
}

/** Un rocher : deux ou trois blocs arrondis, plus sombres au pied, une touffe d'herbe. */
function rocher(L: Lot, taille: number, haut: number, g: number) {
  const gris: [number, number][] = [[0x55595f, 0xa9adb3], [0x5e5a52, 0xb3ad9f], [0x4f565c, 0x9aa4ab]];
  const [bas, clair] = gris[Math.floor(hasard(g) * 3)];
  feuillage(L, 0, haut * 0.32, 0, taille * 0.95, g, bas, clair, 0.72);
  feuillage(L, taille * 0.7, haut * 0.16, taille * 0.25, taille * 0.5, g + 1, bas, clair, 0.7);
  if (hasard(g + 2) > 0.4) feuillage(L, -taille * 0.6, haut * 0.14, -taille * 0.35, taille * 0.42, g + 3, bas, clair, 0.75);
  for (let i = 0; i < 3; i++) L.mettre(new THREE.ConeGeometry(0.1, 0.5, 4), taille * (0.9 + i * 0.12), 0.25, -taille * 0.3 + i * 0.16, [0x2f7a3c, 0x8fd36a], { rz: (i - 1) * 0.3 });
}

// ---------- La silhouette du joueur caché par un décor ----------
const CACHE = new THREE.MeshBasicMaterial({ color: 0x17396f, depthFunc: THREE.GreaterDepth, depthWrite: false, visible: false });
/** Le joueur reste visible derrière un arbre ou une maison : son modèle est redessiné d'une couleur unie là où un décor le cache (nouveau style seulement). */
export function silhouetter(g: THREE.Object3D) {
  const pieces: THREE.Mesh[] = [];
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) pieces.push(o as THREE.Mesh); });
  for (const m of pieces) {
    const sk = (m as THREE.SkinnedMesh).isSkinnedMesh ? (m as unknown as THREE.SkinnedMesh) : null;
    const ombre = sk ? new THREE.SkinnedMesh(m.geometry, CACHE) : new THREE.Mesh(m.geometry, CACHE);
    if (sk) (ombre as unknown as THREE.SkinnedMesh).bind(sk.skeleton, sk.bindMatrix);
    ombre.renderOrder = 1; m.renderOrder = 2; ombre.castShadow = false; ombre.receiveShadow = false;
    m.add(ombre);
  }
}

// ---------- La ville refaite autour du joueur ----------
interface Carre { cx: number; cz: number; batis: { s: THREE.InstancedMesh; i: number; m: THREE.Matrix4; c: number }[]; arbres: { i: number; tronc: THREE.Matrix4; r1: THREE.Matrix4; r2: THREE.Matrix4 }[]; objets: THREE.Mesh[] | null; triangles?: number }
let ville: { carres: Map<string, Carre>; troncs: THREE.InstancedMesh | null; ramures: THREE.InstancedMesh | null; decor: THREE.Group; sol: number; vu: number; premier: boolean } | null = null;
const VIDE = new THREE.Matrix4().makeScale(0, 0, 0), VP = new THREE.Vector3(), VQ = new THREE.Quaternion(), VS = new THREE.Vector3();

function construireCarre(c: Carre) {
  if (!ville) return;
  const L = new Lot();
  for (const b of c.batis) {
    b.m.decompose(VP, VQ, VS);
    const y0 = VP.y - VS.y / 2;
    immeuble(L.placer(VP.x, VP.z, -2 * Math.atan2(VQ.y, VQ.w) * 2 / Math.PI, y0), VS.x, VS.y, VS.z, b.c, y0 - ville.sol < 0.6, graineBoite(VP.x, VP.z, y0 - ville.sol)); // la graine des collisions (src/moteur/ville.ts)
    b.s.setMatrixAt(b.i, VIDE); b.s.instanceMatrix.needsUpdate = true;
  }
  for (const a of c.arbres) {
    a.tronc.decompose(VP, VQ, VS);
    const pied = VP.y - VS.y / 2, x = VP.x, z = VP.z, fut = VS.y;
    a.r1.decompose(VP, VQ, VS);
    feuillu(L.placer(x, z, hasard(x + z) * 4, pied), fut * 2, VS.x, x * 3.3 + z * 1.7);
    ville.troncs!.setMatrixAt(a.i, VIDE); ville.ramures!.setMatrixAt(a.i * 2, VIDE); ville.ramures!.setMatrixAt(a.i * 2 + 1, VIDE);
  }
  if (c.arbres.length) ville.troncs!.instanceMatrix.needsUpdate = ville.ramures!.instanceMatrix.needsUpdate = true;
  const { decor, lueur, triangles } = L.finir();
  c.triangles = Math.round(triangles);
  c.objets = [decor, lueur].filter((o): o is THREE.Mesh => !!o);
  c.objets.forEach((o) => ville!.decor.add(o));
}
function libererCarre(c: Carre) {
  if (!ville || !c.objets) return;
  for (const b of c.batis) { b.s.setMatrixAt(b.i, b.m); b.s.instanceMatrix.needsUpdate = true; }
  for (const a of c.arbres) { ville.troncs!.setMatrixAt(a.i, a.tronc); ville.ramures!.setMatrixAt(a.i * 2, a.r1); ville.ramures!.setMatrixAt(a.i * 2 + 1, a.r2); }
  if (c.arbres.length) ville.troncs!.instanceMatrix.needsUpdate = ville.ramures!.instanceMatrix.needsUpdate = true;
  for (const o of c.objets) { ville.decor.remove(o); o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
  c.objets = null;
}
/** Autour du joueur : on construit les carrés proches (un par passage, tous à l'arrivée), on libère les lointains. */
function majVille(s: number, x: number, z: number) {
  if (!ville || (!ville.premier && s - ville.vu < REGLAGES.cadence)) return;
  ville.vu = s;
  const rayon = NIVEAUX[fluidite.niveau].rayon;
  let construit = false, change = false;
  for (const c of ville.carres.values()) {
    const quoi = carreVoulu(Math.hypot(c.cx - x, c.cz - z), !!c.objets, rayon);
    if (quoi === 'liberer') { libererCarre(c); change = true; }
    else if (quoi === 'construire' && (ville.premier || !construit) && (c.batis.length || c.arbres.length)) { construireCarre(c); construit = true; }
  }
  ville.premier = false;
  if (construit || change) (window as unknown as { __styleVille?: unknown }).__styleVille = { carres: [...ville.carres.values()].filter((c) => c.objets).length, triangles: [...ville.carres.values()].reduce((t, c) => t + (c.objets ? c.triangles ?? 0 : 0), 0) }; // pour les mesures
}

// ---------- La sécurité fluidité ----------
const NIVEAUX = REGLAGES.fluidite.niveaux;
let fluidite: Fluidite = { niveau: 0, lentes: 0 };
let outils: { rendu: THREE.WebGLRenderer; soleil: THREE.DirectionalLight } | null = null;
const fenetre = { debut: -1, images: 0, avant: -1, repos: 0 };
/** `window.__styleFixe` (photos, mesures) : le niveau ne bouge pas. */
const fige = () => !!(window as unknown as { __styleFixe?: boolean }).__styleFixe;
function appliquerNiveau() {
  if (!outils) return;
  const n = NIVEAUX[fluidite.niveau];
  outils.soleil.castShadow = n.ombres > 0;
  if (n.ombres > 0) ombres(outils.soleil, n.ombres, 3);
  const pixels = Math.min(window.devicePixelRatio || 1, n.pixels);
  if (outils.rendu.getPixelRatio() !== pixels) outils.rendu.setPixelRatio(pixels);
  (window as unknown as { __styleNiveau?: number }).__styleNiveau = fluidite.niveau;
}
function mesurer(s: number) {
  const F = REGLAGES.fluidite;
  if (!outils || fige()) return;
  if (fenetre.avant >= 0 && s - fenetre.avant > 0.5) fenetre.debut = -1; // une pause (onglet caché, chargement) : on recommence la fenêtre
  fenetre.avant = s;
  if (s < fenetre.repos) return;
  if (fenetre.debut < 0) { fenetre.debut = s; fenetre.images = 0; return; }
  fenetre.images++;
  if (s - fenetre.debut < F.fenetre) return;
  const suite = fluiditeSuivante(fluidite, fenetre.images / (s - fenetre.debut));
  fenetre.debut = -1;
  if (suite.niveau !== fluidite.niveau) { fluidite = suite; appliquerNiveau(); fenetre.repos = s + F.attente; } else fluidite = suite;
}

// ---------- Ce que le monde appelle ----------
/** À chaque image : l'heure, pour les vagues. */
export function animerStyle(s: number, x: number, z: number) {
  temps.value = s;
  if (!outils) return; // style simple
  mesurer(s);
  majVille(s, x, z);
}
/** Le style simple : l'image d'avant (les sols peints s'éteignent, les ombres reprennent leur finesse). */
export function oterStyle(rendu: THREE.WebGLRenderer, soleil: THREE.DirectionalLight) {
  force.value = 0; CACHE.visible = false;
  ville = null; outils = null;
  soleil.castShadow = true;
  const pixels = Math.min(window.devicePixelRatio || 1, 2);
  if (rendu.getPixelRatio() !== pixels) rendu.setPixelRatio(pixels);
  rendu.toneMapping = THREE.NoToneMapping; rendu.toneMappingExposure = 1;
  ombres(soleil, REGLAGES.ombresSimple, 1);
}
function ombres(soleil: THREE.DirectionalLight, finesse: number, rayon: number) {
  if (soleil.shadow.mapSize.x === finesse) return;
  soleil.shadow.mapSize.set(finesse, finesse); soleil.shadow.map?.dispose(); soleil.shadow.map = null; soleil.shadow.radius = rayon;
}
/** Le nouveau style, sur le lieu que le monde vient de dessiner. */
export function poserStyle({ rendu, soleil, decor, lieu, volumes, courber, sol, haut, plantes = decorDuLieu(lieu) }: PourStyle) {
    // L'ambiance : couleurs chaudes et contrastées, ombres plus fines et plus douces.
    force.value = REGLAGES.peinture; CACHE.visible = !lieu.limite; // dans une salle (vue de haut), pas de silhouette
    rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = REGLAGES.exposition;
    ville = null; outils = { rendu, soleil };
    appliquerNiveau();
    fenetre.debut = -1; fenetre.repos = performance.now() / 1000 + REGLAGES.fluidite.attente; // le téléphone prépare le décor : on ne compte pas tout de suite
    TACHES ??= taches(); GRAIN ??= grain();
    peindreTapis(decor, courber);
    if (lieu.limite) return; // une salle : l'ambiance et les tapis
    if (lieu.terrain) { const c = centreTerrain(lieu.terrain); ile.value.set(c.x, c.z); } // la houle vient du large vers cette île
    decor.updateMatrixWorld(true);
    const pieces = [...decor.children].filter((o): o is THREE.Mesh => (o as THREE.Mesh).isMesh);
    const deBatiment = new Set([...volumes.values()].flat());

    // La mer : la même, avec des vaguelettes et des reflets ; les grands sols : des taches de peinture.
    for (const m of pieces) {
      const mat = m.material as THREE.MeshStandardMaterial;
      if (Array.isArray(mat) || !mat.color) continue;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox!, large = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z);
      if (mat.color.getHex() === 0x1f9fb4 || mat.color.getHex() === 0x0b3b6b) {
        const eau = new THREE.MeshStandardMaterial({ color: mat.color.getHex() === 0x1f9fb4 ? 0x27a9bd : 0x12508a, roughness: E.rugosite });
        peindre(eau, courber, 'eau', EAU_ENTETE, EAU_PEINTE, { uT: temps, uIle: ile, uHoule: HOULE, uEau: EAU }, EAU_NORMALE);
        m.material = eau;
      } else if (large > 24 && !(m as THREE.InstancedMesh).isInstancedMesh && !deBatiment.has(m)) peindre(mat, courber, 'sol', SOL_ENTETE, SOL_PEINT, { uTaches: { value: TACHES }, uGrain: { value: GRAIN }, uForce: force });
    }

    // Le décor refait, rangé par carrés.
    const lots = new Map<string, Lot>(), M = REGLAGES.maille;
    const lot = (x: number, z: number) => { const k = `${Math.floor(x / M)}/${Math.floor(z / M)}`; let L = lots.get(k); if (!L) lots.set(k, L = new Lot()); return L; };
    const P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), MX = new THREE.Matrix4(), teinte = new THREE.Color();

    if (lieu.ville) {
      // La ville : on note, carré par carré, les immeubles et les arbres du style simple ; ils sont refaits autour du
      // joueur au fil de sa marche (majVille), et rendus aux volumes simples quand il s'éloigne.
      const carres = new Map<string, Carre>();
      const carre = (x: number, z: number) => { const i = Math.floor(x / M), k = Math.floor(z / M), cle = `${i}/${k}`; let c = carres.get(cle); if (!c) carres.set(cle, c = { cx: (i + 0.5) * M, cz: (k + 0.5) * M, batis: [], arbres: [], objets: null }); return c; };
      const series = pieces.filter((m): m is THREE.InstancedMesh => (m as THREE.InstancedMesh).isInstancedMesh);
      for (const s of series) { // les immeubles : les séries qui portent le carreau de fenêtres
        if (s.geometry.type !== 'BoxGeometry' || !(s.material as THREE.MeshStandardMaterial).map) continue;
        for (let i = 0; i < s.count; i++) {
          s.getMatrixAt(i, MX); MX.decompose(P, Q, S);
          if (S.x < 2 || S.z < 2) continue;
          s.getColorAt(i, teinte);
          carre(P.x, P.z).batis.push({ s, i, m: MX.clone(), c: teinte.getHex() });
        }
      }
      const ramures = series.find((s) => s.geometry.type === 'IcosahedronGeometry'), troncs = series.find((s) => s.geometry.type === 'CylinderGeometry' && ramures && s.count * 2 === ramures.count);
      if (ramures && troncs) for (let i = 0; i < troncs.count; i++) {
        troncs.getMatrixAt(i, MX); const tronc = MX.clone();
        ramures.getMatrixAt(i * 2, MX); const r1 = MX.clone();
        ramures.getMatrixAt(i * 2 + 1, MX);
        carre(tronc.elements[12], tronc.elements[14]).arbres.push({ i, tronc, r1, r2: MX.clone() });
      }
      ville = { carres, troncs: troncs ?? null, ramures: ramures ?? null, decor, sol, vu: -1, premier: true };
    } else {
      // Les arbres des îles : on cache les pièces de l'arbre du jeu, on pose l'arbre modelé au même endroit.
      for (const o of plantes) {
        if (o.type !== 'arbre' || !o.essence || o.essence === 'feuillu') continue;
        for (const m of pieces) if (!deBatiment.has(m) && Math.abs(m.position.x - o.x) < 2.4 && Math.abs(m.position.z - o.z) < 2.4 && m.position.y > sol - 0.5 && (m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere))!.radius < 7) m.visible = false;
        const L = lot(o.x, o.z).placer(o.x, o.z, 0, sol + haut(o.x, o.z)), g = o.x * 3.3 + o.z * 1.7;
        if (o.essence === 'cactus') cactus(L, o.haut);
        else if (o.essence === 'tamarin') feuillu(L, o.haut * 1.25, o.taille, g);
        else palmier(L, o.haut, g, o.essence === 'cocotier');
      }
    }
    // Les maisons, sur les îles comme en ville : on cache le mur, le toit et la porte du style simple, et on pose la
    // maison modelée à la même place, avec les mêmes couleurs. Tout le reste (auvent de la Boutique, forge, fenêtres du
    // Club, ponton du Port…) reste : c'est ce qui fait reconnaître chaque maison.
    const boite3 = (m: THREE.Mesh) => (m.geometry.type === 'BoxGeometry' ? (m.geometry as THREE.BoxGeometry).parameters : null);
    const couleur = (m: THREE.Mesh) => (m.material as THREE.MeshStandardMaterial).color.getHex();
    const pres = (a: number, b: number) => Math.abs(a - b) < 0.02;
    for (const b of lieu.objets) {
      const v = volumes.get(b.id) ?? [];
      if (b.plat || b.dialogue || b.vers || b.h < 2.2 || !v.length) continue;
      const estPorte = (m: THREE.Mesh) => { const q = boite3(m); return !!q && pres(q.height, 2) && ((pres(q.width, 0.1) && pres(q.depth, 1.3)) || (pres(q.width, 1.3) && pres(q.depth, 0.1))); };
      const porte = v.find(estPorte);
      const dx = b.porte.x - b.x, dz = b.porte.z - b.z, tour = Math.abs(dz) >= Math.abs(dx) ? (dz >= 0 ? 0 : 2) : dx >= 0 ? -1 : 1, couche = tour % 2 !== 0;
      const L = () => lot(b.x, b.z).placer(b.x, b.z, tour, sol + haut(b.x, b.z)), g = b.x * 7 + b.z * 13;
      if (b.rond) {
        const mur = v.find((m) => m.geometry.type === 'CylinderGeometry'), cone = v.find((m) => m.geometry.type === 'ConeGeometry');
        if (!mur || !cone) continue;
        kiosque(L(), b.l / 2, b.h, couleur(mur), couleur(cone), g);
        for (const m of [mur, cone, porte]) if (m) m.visible = false;
        continue;
      }
      const mur = v.find((m) => { const q = boite3(m); return !!q && pres(q.width, b.l) && pres(q.height, b.h) && pres(q.depth, b.p); });
      const pyramide = v.find((m) => m.geometry.type === 'CylinderGeometry' && (m.geometry as THREE.CylinderGeometry).parameters.radialSegments === 4);
      if (!mur || !pyramide || b.l < 3 || b.p < 3) continue; // ni mur ni toit du style simple : un bâtiment à part (la tour, un stand…), on n'y touche pas
      maisonDesIles(L(), couche ? b.p : b.l, couche ? b.l : b.p, b.h, couleur(mur), couleur(pyramide), g, v.length > 3);
      for (const m of [mur, pyramide, porte]) if (m) m.visible = false;
    }
    // Les rochers : des blocs arrondis à la place des cônes.
    for (const o of plantes) {
      if (o.type !== 'rocher') continue;
      for (const m of pieces) if (m.geometry.type === 'ConeGeometry' && pres(m.position.x, o.x) && pres(m.position.z, o.z) && !deBatiment.has(m)) m.visible = false;
      rocher(lot(o.x, o.z).placer(o.x, o.z, 0, sol + haut(o.x, o.z)), o.taille, o.haut, o.x * 3.3 + o.z * 1.7);
    }
    let triangles = 0;
    for (const L of lots.values()) { const { decor: d, lueur, triangles: t } = L.finir(); triangles += t; if (d) decor.add(d); if (lueur) decor.add(lueur); }
    (window as unknown as { __styleBilan?: unknown }).__styleBilan = { lieu: lieu.id, carres: lots.size, triangles: Math.round(triangles) }; // pour les mesures (robot, aperçu)
}
