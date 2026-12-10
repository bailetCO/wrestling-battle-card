// Le NOUVEAU STYLE du monde ouvert (Corentin, 10/12/2026 ; chiffres : REGLES.monde.style ; choix du joueur :
// ReglagesMonde.style, src/moteur/camera-suivi.ts). Posé par-dessus un lieu que le monde vient de dessiner :
//  - l'ambiance : couleurs chaudes, ombres plus fines, mer vivante, sols peints ;
//  - les décors refaits : immeubles et arbres de New York (près des points d'arrivée), maisons et arbres des îles,
//    modelés et peints (src/monde/peint.ts). On relit ce que le monde a posé (place, taille, couleur), on le cache
//    et on pose la version modelée au même endroit : le code qui dessine le style simple ne change pas.
import * as THREE from 'three';
import { Lot, boite, boule, cyl, dur, feuillage, hasard, toit, tronc, type Teinte } from './peint';
import { REGLES } from '../moteur/config';
import { decorRefait } from '../moteur/camera-suivi';
import { decorDuLieu, type Lieu } from '../moteur/monde';

const REGLAGES = REGLES.monde.style;
/** Ce que le monde prête au style pour un lieu. */
export interface PourStyle { rendu: THREE.WebGLRenderer; soleil: THREE.DirectionalLight; decor: THREE.Group; lieu: Lieu; volumes: Map<string, THREE.Mesh[]>; courber: (m: THREE.Material) => void; sol: number; haut: (x: number, z: number) => number }

const force = { value: 0 }; // la peinture des sols : 0 dans le style simple (les matières du jeu sont partagées)
const temps = { value: 0 };
const C1 = new THREE.Color(), C2 = new THREE.Color();
const nuance = (c: number, sombre: number, clair: number): Teinte => [C1.set(c).multiplyScalar(sombre).getHex(), C2.set(c).lerp(new THREE.Color(0xfff4dc), clair).getHex()];

// ---------- La peinture : un motif ajouté à une matière du jeu, lu à la place du point dans le monde ----------
function peindre(m: THREE.Material, courber: (m: THREE.Material) => void, cle: string, entete: string, code: string, uniformes: Record<string, { value: unknown }>) {
  if (m.userData.peint) return;
  m.userData.peint = true;
  courber(m); // le monde en boule d'abord : il donne `pMonde`, la place du point dans le monde
  const avant = m.onBeforeCompile;
  m.onBeforeCompile = (prog, r) => {
    avant.call(m, prog, r);
    Object.assign(prog.uniforms, uniformes);
    prog.vertexShader = 'varying vec2 vPeint;\n' + prog.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition;\nvPeint = pMonde.xz;');
    prog.fragmentShader = 'varying vec2 vPeint;\n' + entete + prog.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + code);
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

const SOL_PEINT = 'float pt = texture2D( uTaches, vPeint * 0.045 ).r * 0.65 + texture2D( uTaches, vPeint.yx * 0.17 + 0.37 ).r * 0.35;\ndiffuseColor.rgb *= 1.0 + ( pt - 0.5 ) * uForce;\ndiffuseColor.rgb += vec3( 0.05, 0.035, 0.0 ) * smoothstep( 0.5, 0.75, pt ) * step( 0.01, uForce );';
const EAU_ENTETE = 'uniform float uT;\nfloat vagueP( vec2 p ) { return sin( p.x * 0.9 + uT * 1.1 ) * 0.5 + sin( p.y * 1.3 - uT * 0.9 ) * 0.5 + sin( ( p.x + p.y ) * 2.1 + uT * 1.7 ) * 0.25 + sin( ( p.x * 1.7 - p.y * 2.3 ) + uT * 2.3 ) * 0.18; }\n';
const EAU_PEINTE = [
  'vec2 pe = vPeint * 0.42; float ee = 0.14;',
  'vec2 pente = vec2( vagueP( pe - vec2( ee, 0. ) ) - vagueP( pe + vec2( ee, 0. ) ), vagueP( pe - vec2( 0., ee ) ) - vagueP( pe + vec2( 0., ee ) ) );',
  'float clairE = smoothstep( -0.6, 0.9, vagueP( pe * 0.5 ) );',
  'diffuseColor.rgb = mix( diffuseColor.rgb * 0.82, diffuseColor.rgb * 1.22 + vec3( 0.02, 0.07, 0.07 ), clairE );',
  'diffuseColor.rgb += vec3( 1.0, 0.9, 0.72 ) * smoothstep( 0.42, 0.8, pente.x * 1.5 - pente.y * 0.9 ) * 0.42;', // les crêtes qui prennent le soleil
].join('\n');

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
  L.mettre(boite(l - 0.5, 0.5, p - 0.5, 0.05), 0, h + 0.2, 0, [0x6c665c, 0x9a9386]);
  if (l > 6 && p > 6 && hasard(g + 5) > 0.35) { // le réservoir d'eau en bois, sur ses pieds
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
function maisonDesIles(L: Lot, l: number, p: number, h: number, murs: number, toiture: number, g: number) {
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
  for (let i = 0; i < 5; i++) L.mettre(dur(0.44, 0.08, 1.25), (i - 2) * 0.44, 2.62, p / 2 + 0.6, i % 2 ? 0xf6efe0 : rayures, { rx: 0.32 });
  for (const k of [-1, 1]) L.mettre(cyl(0.05, 0.05, 2.4, 6), k * 1.05, 1.2, p / 2 + 1.1, [0x4b3020, 0x8a5a36]);
  // Les fenêtres à volets, de chaque côté de la porte quand la façade est assez large, et sur les côtés.
  const fenetre = (x: number, z: number, enZ: boolean, s: number) => {
    const t: Teinte = [0xffc46b, 0xffe9b0];
    L.mettre(enZ ? dur(0.9, 1.05, 0.08) : dur(0.08, 1.05, 0.9), x, hm * 0.56, z, t, { lueur: true });
    for (const k of [-1, 1]) L.mettre(enZ ? dur(0.42, 1.15, 0.07) : dur(0.07, 1.15, 0.42), x + (enZ ? k * 0.68 : s * 0.03), hm * 0.56, z + (enZ ? s * 0.03 : k * 0.68), nuance(toiture, 0.7, 0.1));
    L.mettre(enZ ? boite(1.2, 0.28, 0.36, 0.06) : boite(0.36, 0.28, 1.2, 0.06), x + (enZ ? 0 : s * 0.2), hm * 0.56 - 0.72, z + (enZ ? s * 0.2 : 0), [0x7a4a2c, 0xb5774a]);
    for (let i = -1; i <= 1; i++) L.mettre(boule(0.17, 1), x + (enZ ? i * 0.34 : s * 0.2), hm * 0.56 - 0.5, z + (enZ ? s * 0.2 : i * 0.34), i ? [0x2f7a3c, 0x8fd36a] : [0xe0457b, 0xffa7c6]);
  };
  if (l > 5) for (const k of [-1, 1]) fenetre(k * (l / 2 - 1.3), p / 2 + 0.03, true, 1);
  if (p > 3.5) for (const k of [-1, 1]) fenetre(k * (l / 2 + 0.03), 0, false, k);
  if (l > 4) fenetre(0, -p / 2 - 0.03, true, -1);
  L.mettre(boite(0.5, 1.1, 0.5, 0.05), -l * 0.26, hm + ht * 0.62, -p * 0.12, [0x8a8478, 0xc9c2b2]); // la cheminée
}

// ---------- Ce que le monde appelle ----------
/** À chaque image : l'heure, pour les vagues. */
export const animerStyle = (s: number) => { temps.value = s; };
/** Le style simple : l'image d'avant (les sols peints s'éteignent, les ombres reprennent leur finesse). */
export function oterStyle(rendu: THREE.WebGLRenderer, soleil: THREE.DirectionalLight) {
  force.value = 0;
  rendu.toneMapping = THREE.NoToneMapping; rendu.toneMappingExposure = 1;
  ombres(soleil, REGLAGES.ombresSimple, 1);
}
function ombres(soleil: THREE.DirectionalLight, finesse: number, rayon: number) {
  if (soleil.shadow.mapSize.x === finesse) return;
  soleil.shadow.mapSize.set(finesse, finesse); soleil.shadow.map?.dispose(); soleil.shadow.map = null; soleil.shadow.radius = rayon;
}
/** Le nouveau style, sur le lieu que le monde vient de dessiner. */
export function poserStyle({ rendu, soleil, decor, lieu, volumes, courber, sol, haut }: PourStyle) {
    // L'ambiance : couleurs chaudes et contrastées, ombres plus fines et plus douces.
    force.value = REGLAGES.peinture;
    rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = REGLAGES.exposition;
    ombres(soleil, REGLAGES.ombres, 3);
    if (lieu.limite || lieu.decor === 'pont') return; // une salle, un pont : l'ambiance seule
    TACHES ??= taches();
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
        const eau = new THREE.MeshStandardMaterial({ color: mat.color.getHex() === 0x1f9fb4 ? 0x27a9bd : 0x12508a, roughness: 0.35 });
        peindre(eau, courber, 'eau', EAU_ENTETE, EAU_PEINTE, { uT: temps });
        m.material = eau;
      } else if (large > 24 && !(m as THREE.InstancedMesh).isInstancedMesh && !deBatiment.has(m)) peindre(mat, courber, 'sol', 'uniform sampler2D uTaches;\nuniform float uForce;\n', SOL_PEINT, { uTaches: { value: TACHES }, uForce: force });
    }

    // Le décor refait, rangé par carrés.
    const lots = new Map<string, Lot>(), M = REGLAGES.maille;
    const lot = (x: number, z: number) => { const k = `${Math.floor(x / M)}/${Math.floor(z / M)}`; let L = lots.get(k); if (!L) lots.set(k, L = new Lot()); return L; };
    const P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), MX = new THREE.Matrix4(), VIDE = new THREE.Matrix4().makeScale(0, 0, 0), teinte = new THREE.Color();

    if (lieu.ville) {
      const centres = [lieu.depart, ...REGLAGES.centresVille], dedans = (x: number, z: number) => decorRefait(x, z, centres);
      const series = pieces.filter((m): m is THREE.InstancedMesh => (m as THREE.InstancedMesh).isInstancedMesh);
      for (const s of series) { // les immeubles : les séries qui portent le carreau de fenêtres
        if (s.geometry.type !== 'BoxGeometry' || !(s.material as THREE.MeshStandardMaterial).map) continue;
        for (let i = 0; i < s.count; i++) {
          s.getMatrixAt(i, MX); MX.decompose(P, Q, S);
          if (!dedans(P.x, P.z) || S.x < 2 || S.z < 2) continue;
          s.getColorAt(i, teinte);
          const y0 = P.y - S.y / 2;
          immeuble(lot(P.x, P.z).placer(P.x, P.z, -2 * Math.atan2(Q.y, Q.w) * 2 / Math.PI, y0), S.x, S.y, S.z, teinte.getHex(), y0 - sol < 0.6, P.x * 7 + P.z * 13 + y0);
          s.setMatrixAt(i, VIDE);
        }
        s.instanceMatrix.needsUpdate = true;
      }
      const ramures = series.find((s) => s.geometry.type === 'IcosahedronGeometry'), troncs = series.find((s) => s.geometry.type === 'CylinderGeometry' && ramures && s.count * 2 === ramures.count);
      if (ramures && troncs) {
        for (let i = 0; i < troncs.count; i++) {
          troncs.getMatrixAt(i, MX); MX.decompose(P, Q, S);
          if (!dedans(P.x, P.z)) continue;
          const pied = P.y - S.y / 2, x = P.x, z = P.z, fut = S.y;
          ramures.getMatrixAt(i * 2, MX); MX.decompose(P, Q, S);
          feuillu(lot(x, z).placer(x, z, hasard(x + z) * 4, pied), fut * 2, S.x, x * 3.3 + z * 1.7);
          troncs.setMatrixAt(i, VIDE); ramures.setMatrixAt(i * 2, VIDE); ramures.setMatrixAt(i * 2 + 1, VIDE);
        }
        troncs.instanceMatrix.needsUpdate = ramures.instanceMatrix.needsUpdate = true;
      }
    } else {
      // Les arbres des îles : on cache les pièces de l'arbre du jeu, on pose l'arbre modelé au même endroit.
      for (const o of decorDuLieu(lieu)) {
        if (o.type !== 'arbre' || !o.essence || o.essence === 'feuillu') continue;
        for (const m of pieces) if (!deBatiment.has(m) && Math.abs(m.position.x - o.x) < 2.4 && Math.abs(m.position.z - o.z) < 2.4 && m.position.y > sol - 0.5 && (m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere))!.radius < 7) m.visible = false;
        const L = lot(o.x, o.z).placer(o.x, o.z, 0, sol + haut(o.x, o.z)), g = o.x * 3.3 + o.z * 1.7;
        if (o.essence === 'cactus') cactus(L, o.haut);
        else if (o.essence === 'tamarin') feuillu(L, o.haut * 1.25, o.taille, g);
        else palmier(L, o.haut, g, o.essence === 'cocotier');
      }
      // Les maisons où l'on entre : mêmes place, taille et couleurs (murs : sa plus grosse pièce ; toit : sa plus haute).
      for (const b of lieu.objets) {
        const v = volumes.get(b.id)?.filter((m) => !Array.isArray(m.material) && (m.material as THREE.MeshStandardMaterial).color);
        if (!b.interieur || b.rond || b.plat || b.h < 2.5 || b.l < 3 || b.p < 3 || !v?.length) continue;
        const volume = (m: THREE.Mesh) => { m.geometry.computeBoundingBox(); const s = m.geometry.boundingBox!.getSize(S); return s.x * s.y * s.z; };
        const gros = v.reduce((a, m) => (volume(m) > volume(a) ? m : a)), haute = v.filter((m) => volume(m) > 1).reduce((a, m) => (m.position.y > a.position.y ? m : a), gros);
        const couleur = (m: THREE.Mesh) => (m.material as THREE.MeshStandardMaterial).color.getHex();
        const dx = b.porte.x - b.x, dz = b.porte.z - b.z, tour = Math.abs(dz) >= Math.abs(dx) ? (dz >= 0 ? 0 : 2) : dx >= 0 ? -1 : 1, couche = tour % 2 !== 0;
        volumes.get(b.id)!.forEach((m) => { m.visible = false; });
        maisonDesIles(lot(b.x, b.z).placer(b.x, b.z, tour, sol + haut(b.x, b.z)), couche ? b.p : b.l, couche ? b.l : b.p, b.h, couleur(gros), haute === gros ? 0xb5523a : couleur(haute), b.x * 7 + b.z * 13);
      }
    }
    let triangles = 0;
    for (const L of lots.values()) { const { decor: d, lueur, triangles: t } = L.finir(); triangles += t; if (d) decor.add(d); if (lueur) decor.add(lueur); }
    (window as unknown as { __styleBilan?: unknown }).__styleBilan = { lieu: lieu.id, carres: lots.size, triangles: Math.round(triangles) }; // pour les mesures (robot, aperçu)
}
