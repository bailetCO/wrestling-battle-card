// Monde ouvert : la petite bibliothèque de meubles des salles (Corentin, 10/12/2026), en formes simples, dans le style
// du monde. Les données (quel meuble, où, de quelle couleur) sont dans src/monde/deco.ts ; ici, seulement le dessin.
// Chaque meuble est dessiné « à taille humaine », face vers le sud (z positif), centré, posé sur le sol (y = 0), puis
// grossi et tourné à sa place. Léger pour un téléphone : tous les morceaux d'une même couleur sont fondus en un seul
// volume par salle (et par meuble utile), avec les matières partagées de la scène.
// Un modèle 3D (GLB) pourra remplacer un dessin : même identifiant, mêmes dimensions (liste dans deco.ts).

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Batiment, Lieu } from '../moteur/monde';
import { estPersonnage } from '../moteur/pnj';
import { REGLES } from '../moteur/config';
import { dessinerVoies } from './metro3d';
import { GRAND, MEUBLES, MEUBLE_DE, decoDe, type Face, type IdMeuble } from './deco';

// Ce que la scène prête au dessin des salles (src/monde/scene.ts).
export interface Atelier {
  sol: number; // la hauteur du sol
  mat: (couleur: number, rugosite?: number, lueur?: number) => THREE.Material; // les matières partagées
  poser: (m: THREE.Mesh, x: number, y: number, z: number, ombres?: boolean) => THREE.Mesh;
  element: (id: string | null) => void; // l'élément qu'on dessine (pour l'animer : un coffre qui s'ouvre)
  bonhomme: (b: Batiment) => void;
  tapis: (x: number, z: number, r: number, y: number) => void; // le tapis de lutte de la scène
}

const K = { bois: 0x8a6a4a, boisClair: 0xc49a6c, boisFonce: 0x5a3b2a, metal: 0x9aa1ab, acier: 0x4a4f58, noir: 0x20242c, blanc: 0xeef2f8, or: 0xe8b64c,
  rouge: 0xe5394a, bleu: 0x17396f, bleuClair: 0x5fb0ff, vert: 0x3fae6b, feuille: 0x2f8f4f, orange: 0xf2a33a, braise: 0xff7a2a, verre: 0xbfe6ff,
  creme: 0xf4e3c1, violet: 0x7a5cc9, cuir: 0x7a4f2e, pierre: 0x7d838c, terre: 0xb5653a, ardoise: 0x24503c, liege: 0xc8a06a, peau: 0xd9a066 };
const LUMIERE = -1; // la tache de lumière d'une fenêtre (matière à part, transparente)

// ---------- Le pinceau : il range chaque morceau dans un lot, à sa place dans le monde ----------
interface Morceau { geo: THREE.BufferGeometry; c: number; lueur: number; plat: boolean }
interface Lot { ox: number; oz: number; morceaux: Morceau[]; mobiles: (Morceau & { x: number; y: number; z: number })[] }
interface Plus { rx?: number; ry?: number; rz?: number; lueur?: number; mobile?: boolean; seg?: number }
export interface Pinceau {
  /** Une boîte (largeur, hauteur, profondeur), centrée en (x, y, z). */
  b: (l: number, h: number, p: number, c: number, x: number, y: number, z: number, plus?: Plus) => void;
  /** Un cylindre debout (rayon du haut, rayon du bas, hauteur). */
  c: (rHaut: number, rBas: number, h: number, c: number, x: number, y: number, z: number, plus?: Plus) => void;
  /** Une boule. */
  s: (r: number, c: number, x: number, y: number, z: number, aplatie?: number) => void;
  /** Un rectangle posé à plat (tapis, lumière). */
  sol: (l: number, p: number, c: number, x: number, z: number, y?: number) => void;
  /** Un disque ou un anneau posé à plat. */
  rond: (r: number, c: number, x: number, z: number, y?: number, trou?: number) => void;
}
const lot = (ox: number, oz: number): Lot => ({ ox, oz, morceaux: [], mobiles: [] });
const ANGLE: Record<Face, number> = { sud: 0, est: Math.PI / 2, nord: Math.PI, ouest: -Math.PI / 2 };

function pinceau(L: Lot, cx: number, cz: number, face: Face, s: number): Pinceau {
  const a = ANGLE[face], cos = Math.cos(a), sin = Math.sin(a);
  const ranger = (geo: THREE.BufferGeometry, c: number, x: number, y: number, z: number, plus: Plus = {}, plat = false) => {
    if (plus.rx) geo.rotateX(plus.rx);
    if (plus.rz) geo.rotateZ(plus.rz);
    if (plus.ry) geo.rotateY(plus.ry);
    geo.scale(s, s, s);
    geo.rotateY(a);
    const wx = cx + (x * cos + z * sin) * s, wz = cz + (-x * sin + z * cos) * s, wy = y * s;
    const m = { geo, c, lueur: plus.lueur ?? 0, plat };
    if (plus.mobile) L.mobiles.push({ ...m, x: wx, y: wy, z: wz });
    else { geo.translate(wx - L.ox, wy, wz - L.oz); L.morceaux.push(m); }
  };
  const aPlat = (geo: THREE.BufferGeometry, c: number, x: number, z: number, y: number) => { geo.rotateX(-Math.PI / 2); ranger(geo, c, x, y / s, z, {}, true); };
  return {
    b: (l, h, p, c, x, y, z, plus) => ranger(new THREE.BoxGeometry(l, h, p), c, x, y, z, plus),
    c: (r1, r2, h, c, x, y, z, plus) => ranger(new THREE.CylinderGeometry(r1, r2, h, plus?.seg ?? 10), c, x, y, z, plus),
    s: (r, c, x, y, z, aplatie = 1) => { const g = new THREE.SphereGeometry(r, 8, 6); g.scale(1, aplatie, 1); ranger(g, c, x, y, z); },
    sol: (l, p, c, x, z, y = 0.012) => aPlat(new THREE.PlaneGeometry(l, p), c, x, z, y),
    rond: (r, c, x, z, y = 0.012, trou = 0) => aPlat(trou ? new THREE.RingGeometry(trou, r, 32) : new THREE.CircleGeometry(r, 32), c, x, z, y),
  };
}

// La tache de lumière des fenêtres : une matière transparente par scène.
const lumieres = new WeakMap<Atelier, THREE.Material>();
const lumiere = (A: Atelier) => {
  let m = lumieres.get(A);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: 0xfff3c8, transparent: true, opacity: 0.2, depthWrite: false }); lumieres.set(A, m); }
  return m;
};

// Fond les morceaux d'un lot : un volume par couleur. Les morceaux mobiles (un couvercle) restent à part.
function finir(L: Lot, A: Atelier) {
  const tas = new Map<string, Morceau[]>();
  for (const m of L.morceaux) { const k = `${m.c}|${m.lueur}|${m.plat}`; tas.set(k, [...(tas.get(k) ?? []), m]); }
  for (const groupe of tas.values()) {
    const { c, lueur, plat } = groupe[0];
    const geo = groupe.length > 1 ? mergeGeometries(groupe.map((m) => m.geo)) : groupe[0].geo;
    if (groupe.length > 1) groupe.forEach((m) => m.geo.dispose());
    const mesh = new THREE.Mesh(geo, c === LUMIERE ? lumiere(A) : A.mat(c, plat ? 0.9 : 0.8, lueur));
    A.poser(mesh, L.ox, A.sol, L.oz, !plat && !lueur);
    if (plat) mesh.castShadow = false;
  }
  for (const m of L.mobiles) A.poser(new THREE.Mesh(m.geo, A.mat(m.c, 0.8, m.lueur)), m.x, A.sol + m.y, m.z);
}

// ---------- Les meubles (taille humaine, face au sud). l, p, h : la taille voulue ; t : la couleur choisie ----------
type Dessin = (o: Pinceau, l: number, p: number, h: number, t?: number) => void;

const pieds = (o: Pinceau, l: number, p: number, h: number, c: number, ep = 0.07) => { for (const kx of [-1, 1]) for (const kz of [-1, 1]) o.b(ep, h, ep, c, kx * (l / 2 - ep), h / 2, kz * (p / 2 - ep)); };
const coupe = (o: Pinceau, x: number, y: number, z: number, k = 1) => { o.c(0.09 * k, 0.04 * k, 0.16 * k, K.or, x, y + 0.2 * k, z, { seg: 8 }); o.c(0.02 * k, 0.02 * k, 0.1 * k, K.or, x, y + 0.08 * k, z, { seg: 6 }); o.b(0.14 * k, 0.04 * k, 0.14 * k, K.boisFonce, x, y + 0.02 * k, z); };
const LIVRES = [K.rouge, K.bleu, K.vert, K.or, K.violet, K.orange, K.bleuClair, K.creme];

const DESSINS: Record<IdMeuble, Dessin> = {
  'tapis-lutte': (o, l) => { o.rond(l / 2, K.bleu, 0, 0, 0.012); o.rond(l / 2 * 0.84, K.orange, 0, 0, 0.02, l / 2 * 0.72); o.rond(l / 2 * 0.12, K.blanc, 0, 0, 0.02, l / 2 * 0.09); },
  'sac-frappe': (o, l, _p, h, t = K.rouge) => {
    o.c(l * 0.5, l * 0.55, 0.08, K.acier, 0, 0.04, 0, { seg: 12 });
    o.c(0.045, 0.045, h, K.acier, 0, h / 2, -l * 0.32, { seg: 6 });
    o.b(0.07, 0.07, l * 0.5, K.acier, 0, h - 0.04, -l * 0.1);
    o.c(0.012, 0.012, 0.3, K.metal, 0, h - 0.2, 0.08, { seg: 4 });
    o.c(0.2, 0.19, 1.05, t, 0, h - 0.88, 0.08, { seg: 10 });
    o.c(0.205, 0.205, 0.1, K.blanc, 0, h - 0.6, 0.08, { seg: 10 });
  },
  halteres: (o, l, p, h) => {
    for (const k of [-1, 1]) { o.b(0.07, h, 0.07, K.acier, k * (l / 2 - 0.05), h / 2, -p / 4); o.b(0.07, 0.07, p, K.acier, k * (l / 2 - 0.05), 0.04, 0); }
    for (const [y, z, c] of [[h * 0.42, 0.06, K.rouge], [h * 0.86, -0.08, K.bleuClair]] as const) {
      o.b(l, 0.05, p * 0.6, K.acier, 0, y, z);
      for (let i = 0; i < 3; i++) { const x = (i - 1) * l * 0.3;
        o.c(0.025, 0.025, 0.36, K.metal, x, y + 0.13, z, { rx: Math.PI / 2, seg: 6 });
        for (const k of [-1, 1]) o.c(0.1, 0.1, 0.09, i === 1 ? K.noir : c, x, y + 0.13, z + k * 0.15, { rx: Math.PI / 2, seg: 8 }); }
    }
  },
  barre: (o, l, _p, h) => {
    o.c(0.025, 0.025, l, K.metal, 0, h / 2, 0, { rz: Math.PI / 2, seg: 6 });
    for (const k of [-1, 1]) { o.c(h / 2, h / 2, 0.07, K.rouge, k * (l / 2 - 0.2), h / 2, 0, { rz: Math.PI / 2, seg: 12 }); o.c(h * 0.4, h * 0.4, 0.06, K.bleu, k * (l / 2 - 0.3), h / 2, 0, { rz: Math.PI / 2, seg: 12 }); }
  },
  mannequin: (o, l, _p, h) => {
    o.c(l * 0.45, l * 0.5, 0.1, K.acier, 0, 0.05, 0, { seg: 12 });
    o.c(0.17, 0.14, h * 0.4, K.cuir, 0, h * 0.26, 0, { seg: 8 });
    o.c(0.24, 0.18, h * 0.36, K.cuir, 0, h * 0.62, 0, { seg: 8 });
    o.s(0.15, K.cuir, 0, h * 0.9, 0);
    for (const k of [-1, 1]) o.c(0.07, 0.06, 0.5, K.cuir, k * 0.3, h * 0.62, 0.08, { rz: k * 0.5, seg: 6 });
    o.c(0.245, 0.245, 0.06, K.rouge, 0, h * 0.55, 0, { seg: 8 });
  },
  espalier: (o, l, p, h) => {
    for (const k of [-1, 1]) o.b(0.09, h, p, K.boisClair, k * (l / 2 - 0.05), h / 2, 0);
    for (let i = 0; i < 9; i++) o.c(0.022, 0.022, l - 0.1, K.bois, 0, 0.25 + i * (h - 0.4) / 8, p * 0.15, { rz: Math.PI / 2, seg: 5 });
  },
  corde: (o, _l, p, h) => {
    o.b(0.08, 0.08, p, K.acier, 0, h, 0);
    o.c(0.035, 0.035, h - 0.5, K.creme, 0, h / 2 + 0.25, p / 2 - 0.06, { seg: 6 });
    for (const y of [0.55, 1.2, 1.85]) o.s(0.06, K.boisClair, 0, y, p / 2 - 0.06);
  },
  podium: (o, l, p, h) => {
    o.b(l / 3, h, p, K.or, 0, h / 2, 0); o.b(l / 3, h * 0.7, p, K.metal, -l / 3, h * 0.35, 0); o.b(l / 3, h * 0.45, p, 0xb8793f, l / 3, h * 0.225, 0);
    o.b(0.16, 0.2, 0.02, K.blanc, 0, h * 0.55, p / 2 + 0.01); o.b(0.12, 0.15, 0.02, K.blanc, -l / 3, h * 0.38, p / 2 + 0.01); o.b(0.12, 0.12, 0.02, K.blanc, l / 3, h * 0.24, p / 2 + 0.01);
  },
  'vitrine-trophees': (o, l, p, h) => {
    o.b(l, 0.35, p, K.boisFonce, 0, 0.175, 0); o.b(l, h - 0.35, 0.05, K.boisFonce, 0, 0.35 + (h - 0.35) / 2, -p / 2 + 0.03);
    for (const k of [-1, 1]) o.b(0.06, h - 0.35, p, K.boisFonce, k * (l / 2 - 0.03), 0.35 + (h - 0.35) / 2, 0);
    o.b(l, 0.06, p, K.boisFonce, 0, h - 0.03, 0);
    for (const y of [0.37, 0.37 + (h - 0.45) / 2]) { o.b(l - 0.1, 0.03, p - 0.08, K.verre, 0, y, 0);
      for (let i = 0; i < 3; i++) coupe(o, (i - 1) * l * 0.3, y + 0.02, 0, i === 1 ? 1.5 : 1.1); }
  },
  banc: (o, l, p, h) => { o.b(l, 0.07, p, K.boisClair, 0, h - 0.035, 0); for (const k of [-1, 1]) o.b(0.08, h - 0.07, p * 0.8, K.bois, k * (l / 2 - 0.2), (h - 0.07) / 2, 0); o.b(l - 0.5, 0.06, 0.06, K.bois, 0, h * 0.4, 0); },
  chaise: (o, l, p, h) => { o.b(l, 0.06, p, K.boisClair, 0, 0.45, 0); pieds(o, l, p, 0.45, K.bois, 0.05); o.b(l, h - 0.6, 0.05, K.boisClair, 0, 0.6 + (h - 0.6) / 2, -p / 2 + 0.03); for (const k of [-1, 1]) o.b(0.05, 0.2, 0.05, K.bois, k * (l / 2 - 0.05), 0.52, -p / 2 + 0.03); },
  pupitre: (o, l, p, h) => {
    const zt = -p / 2 + 0.28, zb = p / 2 - 0.16;
    o.b(l, 0.06, 0.55, K.boisClair, 0, h - 0.03, zt, { rx: 0.08 }); o.b(l - 0.1, 0.16, 0.45, K.bois, 0, h - 0.14, zt);
    for (const k of [-1, 1]) { o.b(0.06, h - 0.2, 0.45, K.acier, k * (l / 2 - 0.08), (h - 0.2) / 2, zt); o.b(0.06, 0.45, 0.28, K.acier, k * (l / 2 - 0.08), 0.225, zb); }
    o.b(l, 0.06, 0.3, K.boisClair, 0, 0.46, zb);
    o.b(0.28, 0.02, 0.2, K.blanc, -l * 0.22, h + 0.005, zt, { rx: 0.08 }); o.b(0.22, 0.03, 0.16, K.rouge, l * 0.22, h + 0.01, zt, { rx: 0.08 });
  },
  bureau: (o, l, p, h) => {
    o.b(l, 0.07, p, K.boisClair, 0, h - 0.035, 0);
    o.b(l * 0.3, h - 0.07, p - 0.08, K.bois, -l / 2 + l * 0.15 + 0.03, (h - 0.07) / 2, 0); o.b(0.07, h - 0.07, p - 0.08, K.bois, l / 2 - 0.07, (h - 0.07) / 2, 0);
    o.b(l * 0.62, h * 0.45, 0.04, K.bois, l * 0.13, h * 0.72, -p / 2 + 0.06);
    for (const y of [0.28, 0.5, 0.72]) { o.b(l * 0.26, 0.16 * h, 0.03, K.boisClair, -l / 2 + l * 0.15 + 0.03, y * h, p / 2 - 0.03); o.b(0.08, 0.03, 0.03, K.or, -l / 2 + l * 0.15 + 0.03, y * h, p / 2); }
    o.c(0.08, 0.1, 0.03, K.acier, l * 0.3, h + 0.015, -p * 0.2, { seg: 8 }); o.c(0.015, 0.015, 0.3, K.acier, l * 0.3, h + 0.16, -p * 0.2, { seg: 5 }); o.c(0.05, 0.11, 0.12, K.or, l * 0.3, h + 0.34, -p * 0.2, { seg: 8, lueur: 0.5 });
    o.b(0.32, 0.015, 0.24, K.blanc, -l * 0.05, h + 0.01, 0.05, { ry: 0.2 }); o.b(0.3, 0.05, 0.22, K.bleu, -l * 0.3, h + 0.03, -0.05, { ry: -0.15 });
  },
  commode: (o, l, p, h) => {
    o.b(l, h - 0.08, p, K.bois, 0, (h - 0.08) / 2 + 0.05, 0); o.b(l + 0.06, 0.05, p + 0.04, K.boisClair, 0, h - 0.025, 0); o.b(l - 0.1, 0.05, p - 0.1, K.boisFonce, 0, 0.025, 0);
    for (let i = 0; i < 3; i++) { const y = 0.12 + (i + 0.5) * (h - 0.22) / 3; o.b(l - 0.12, (h - 0.22) / 3 - 0.05, 0.03, K.boisClair, 0, y, p / 2 + 0.01); for (const k of [-1, 1]) o.s(0.035, K.or, k * l * 0.25, y, p / 2 + 0.04); }
    o.c(0.1, 0.1, 0.05, K.acier, -l * 0.2, h + 0.03, 0, { seg: 8 }); o.b(0.14, 0.22, 0.03, K.noir, l * 0.2, h + 0.1, -0.05, { rx: -0.3 });
  },
  comptoir: (o, l, p, h, t = K.rouge) => {
    o.b(l, h - 0.1, p - 0.12, K.bois, 0, (h - 0.1) / 2, -0.02); o.b(l - 0.1, h - 0.3, 0.04, t, 0, (h - 0.1) / 2 + 0.05, p / 2 - 0.08);
    o.b(l + 0.12, 0.07, p + 0.06, K.boisClair, 0, h - 0.035, 0); o.b(l, 0.1, 0.03, K.or, 0, h - 0.18, p / 2 - 0.05);
    for (let i = 0; i < 3; i++) o.b(0.16, 0.24, 0.04, [t, K.blanc, K.or][i], -l * 0.3 + i * 0.22, h + 0.12, 0.08, { rx: -0.25 });
    o.b(0.34, 0.2, 0.3, K.acier, l * 0.28, h + 0.1, -0.05); o.b(0.3, 0.1, 0.12, K.noir, l * 0.28, h + 0.24, -0.12, { rx: -0.4 });
  },
  etagere: (o, l, p, h, t = K.rouge) => {
    o.b(l, h, 0.04, K.boisFonce, 0, h / 2, -p / 2 + 0.02); for (const k of [-1, 1]) o.b(0.06, h, p, K.bois, k * (l / 2 - 0.03), h / 2, 0);
    for (let i = 0; i < 4; i++) { const y = 0.12 + i * (h - 0.2) / 4; o.b(l - 0.08, 0.05, p - 0.04, K.boisClair, 0, y, 0);
      for (let j = 0; j < 4; j++) { const c = [t, K.blanc, K.or, K.bleuClair, t, K.creme][(i * 2 + j) % 6], hh = 0.2 + ((i + j) % 3) * 0.07; o.b(l / 4 - 0.12, hh, p * 0.55, c, -l / 2 + (j + 0.5) * l / 4, y + 0.03 + hh / 2, 0.02); } }
    o.b(l + 0.04, 0.06, p + 0.02, K.bois, 0, h - 0.03, 0);
  },
  bibliotheque: (o, l, p, h) => {
    o.b(l, h, 0.04, K.boisFonce, 0, h / 2, -p / 2 + 0.02); for (const k of [-1, 1]) o.b(0.06, h, p, K.bois, k * (l / 2 - 0.03), h / 2, 0);
    for (let i = 0; i < 4; i++) { const y = 0.12 + i * (h - 0.2) / 4; o.b(l - 0.08, 0.05, p - 0.04, K.boisClair, 0, y, 0);
      for (let j = 0; j < 7; j++) { const hh = 0.3 + ((i * 3 + j * 5) % 4) * 0.035; if ((i + j) % 6 !== 5) o.b(l / 7 - 0.05, hh, p * 0.6, LIVRES[(i * 3 + j) % LIVRES.length], -l / 2 + 0.08 + (j + 0.5) * (l - 0.16) / 7, y + 0.03 + hh / 2, 0.02); } }
    o.b(l + 0.04, 0.06, p + 0.02, K.bois, 0, h - 0.03, 0);
  },
  casiers: (o, l, p, h, t = K.bleuClair) => {
    const n = Math.max(1, Math.round(l / 0.55)), w = l / n;
    o.b(l, 0.1, p, K.acier, 0, 0.05, 0); o.b(l, h - 0.1, p - 0.04, t, 0, 0.1 + (h - 0.1) / 2, -0.02);
    for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * w;
      o.b(w - 0.05, h - 0.22, 0.03, i % 2 ? t : K.blanc, x, 0.1 + (h - 0.1) / 2, p / 2 - 0.02);
      for (const y of [h - 0.32, h - 0.4, h - 0.48]) o.b(w * 0.5, 0.025, 0.02, K.acier, x, y, p / 2);
      o.b(0.04, 0.12, 0.04, K.or, x + w * 0.3, h * 0.5, p / 2 + 0.01); }
  },
  coffre: (o, l, p, h) => {
    const hc = h * 0.62;
    o.b(l, hc, p, K.bois, 0, hc / 2, 0); for (const k of [-1, 1]) o.b(0.09, hc + 0.01, p + 0.03, K.acier, k * l * 0.3, hc / 2, 0);
    o.b(0.16, 0.18, 0.05, K.or, 0, hc - 0.08, p / 2 + 0.02);
    o.b(l + 0.05, h - hc, p + 0.05, K.boisClair, 0, hc + (h - hc) / 2, 0, { mobile: true });
  },
  'coffre-fort': (o, l, p, h) => {
    o.b(l, h - 0.06, p, K.acier, 0, (h - 0.06) / 2, 0); o.b(0.04, h - 0.2, p - 0.14, 0x5d6470, l / 2 + 0.01, (h - 0.06) / 2, 0);
    o.c(0.13, 0.13, 0.05, K.or, l / 2 + 0.04, h * 0.5, 0, { rz: Math.PI / 2, seg: 10 }); o.b(0.05, 0.05, 0.3, K.metal, l / 2 + 0.05, h * 0.5, 0, { rx: 0.7 });
    for (const k of [-1, 1]) o.b(0.03, 0.1, 0.05, K.metal, l / 2 + 0.02, h * 0.5 + k * h * 0.28, -p / 2 + 0.1);
    o.b(l + 0.04, 0.06, p + 0.04, 0x5d6470, 0, h - 0.03, 0, { mobile: true });
  },
  penderie: (o, l, p, h) => {
    o.b(l, h, 0.05, K.bois, 0, h / 2, -p / 2 + 0.03); for (const k of [-1, 1]) o.b(0.06, h, p, K.bois, k * (l / 2 - 0.03), h / 2, 0);
    o.b(l, 0.07, p, K.boisClair, 0, h - 0.035, 0); o.b(l, 0.12, p, K.boisClair, 0, 0.06, 0);
    o.c(0.025, 0.025, l - 0.1, K.metal, 0, h - 0.3, 0.05, { rz: Math.PI / 2, seg: 6 });
    [K.rouge, K.bleu, K.or, K.vert, K.blanc].forEach((c, i) => { const x = -l / 2 + 0.2 + i * (l - 0.4) / 4; o.b(0.07, 0.85, p * 0.6, c, x, h - 0.8, 0.05); o.b(0.02, 0.12, 0.02, K.metal, x, h - 0.33, 0.05); });
    o.b(0.3, 0.12, 0.2, K.rouge, -l * 0.2, 0.18, 0.1); o.b(0.3, 0.12, 0.2, K.bleu, l * 0.2, 0.18, 0.1);
  },
  caisse: (o, l, p, h) => { o.b(l, h, p, K.boisClair, 0, h / 2, 0); for (const k of [-1, 1]) { o.b(l + 0.03, 0.09, p + 0.03, K.bois, 0, h / 2 + k * (h / 2 - 0.06), 0); o.b(0.09, h, p + 0.03, K.bois, k * (l / 2 - 0.05), h / 2, 0); } },
  caisses: (o, l, p, h) => {
    const c = h * 0.55;
    for (const [x, ry] of [[-l / 2 + c / 2 + 0.02, 0.05], [l / 2 - c / 2 - 0.02, -0.08]] as const) { o.b(c, c, p * 0.9, K.boisClair, x, c / 2, 0, { ry }); o.b(c + 0.03, 0.08, p * 0.9 + 0.03, K.bois, x, c - 0.06, 0, { ry }); o.b(c + 0.03, 0.08, p * 0.9 + 0.03, K.bois, x, 0.06, 0, { ry }); }
    o.b(c * 0.85, h - c, p * 0.75, K.liege, 0.05, c + (h - c) / 2, 0, { ry: 0.3 }); o.b(c * 0.85 + 0.03, 0.07, p * 0.75 + 0.03, K.bois, 0.05, h - 0.05, 0, { ry: 0.3 });
  },
  tonneau: (o, l, _p, h, t) => {
    o.c(l * 0.42, l * 0.42, h, K.bois, 0, h / 2, 0, { seg: 12 }); o.c(l * 0.5, l * 0.5, h * 0.4, K.boisClair, 0, h / 2, 0, { seg: 12 });
    for (const y of [0.15, 0.85]) o.c(l * 0.45, l * 0.45, 0.06, K.acier, 0, h * y, 0, { seg: 12 });
    o.c(l * 0.38, l * 0.38, 0.02, t ?? K.boisFonce, 0, h + 0.005, 0, { seg: 12, lueur: t ? 0.25 : 0 });
  },
  panier: (o, l, _p, h) => { o.c(l / 2, l * 0.4, h * 0.8, K.liege, 0, h * 0.4, 0, { seg: 10 }); o.c(l / 2 + 0.02, l / 2 + 0.02, 0.06, K.bois, 0, h * 0.8, 0, { seg: 10 }); o.s(l * 0.36, K.blanc, 0, h * 0.82, 0, 0.5); o.s(l * 0.2, K.bleuClair, l * 0.12, h * 0.9, 0.05, 0.6); },
  'table-presentoir': (o, l, p, h, t = K.rouge) => {
    o.b(l, 0.06, p, K.boisClair, 0, h - 0.03, 0); pieds(o, l, p, h - 0.06, K.bois); o.b(l + 0.04, 0.3, p + 0.04, t, 0, h - 0.18, 0); o.b(l * 0.9, 0.02, p * 0.5, K.or, 0, h + 0.01, 0);
    [K.rouge, K.bleuClair, K.violet, K.or].forEach((c, i) => { o.b(0.2, 0.3, 0.04, c, -l * 0.33 + i * l * 0.22, h + 0.16, -p * 0.15, { rx: -0.2 }); o.b(0.14, 0.06, 0.01, K.blanc, -l * 0.33 + i * l * 0.22, h + 0.2, -p * 0.15 + 0.03, { rx: -0.2 }); });
    for (let i = 0; i < 3; i++) o.c(0.07, 0.07, 0.04 + i * 0.03, K.or, l * 0.25 - i * 0.16, h + 0.03 + i * 0.015, p * 0.25, { seg: 8 });
  },
  'stand-forain': (o, l, p, h) => {
    o.b(l, 1, p * 0.6, K.bois, 0, 0.5, 0); o.b(l + 0.08, 0.06, p * 0.7, K.boisClair, 0, 1.03, 0);
    for (const kx of [-1, 1]) for (const kz of [-1, 1]) o.b(0.1, h, 0.1, K.boisFonce, kx * (l / 2 - 0.05), h / 2, kz * (p / 2 - 0.05));
    for (let i = 0; i < 6; i++) o.b(l / 6, 0.07, p + 0.5, i % 2 ? K.blanc : K.rouge, -l / 2 + (i + 0.5) * l / 6, h + 0.05, 0.1, { rx: 0.14 });
    for (let i = 0; i < 6; i++) o.b(l / 6, 0.22, 0.04, i % 2 ? K.rouge : K.blanc, -l / 2 + (i + 0.5) * l / 6, h - 0.12, p / 2 + 0.33);
    o.s(0.14, K.or, -l * 0.3, 1.2, 0); o.s(0.12, K.vert, -l * 0.12, 1.18, 0.05); o.b(0.3, 0.3, 0.3, K.rouge, l * 0.25, 1.21, 0, { ry: 0.3 }); o.b(0.32, 0.05, 0.06, K.or, l * 0.25, 1.37, 0, { ry: 0.3 });
  },
  lit: (o, l, p, h) => {
    o.b(l, h * 0.5, p, K.bois, 0, h * 0.25, 0); o.b(l - 0.06, h * 0.4, p - 0.1, K.blanc, 0, h * 0.7, 0.02); o.b(l, 0.02, p * 0.62, K.bleu, 0, h * 0.91, p * 0.17); o.b(l + 0.02, h * 0.42, p * 0.62, K.bleu, 0, h * 0.7, p * 0.17 + 0.01);
    o.b(l * 0.6, 0.14, 0.4, K.creme, 0, h * 0.97, -p / 2 + 0.35); o.b(l + 0.06, h * 1.9, 0.1, K.boisFonce, 0, h * 0.95, -p / 2 + 0.05); o.b(l * 0.5, 0.03, 0.3, K.orange, 0, h * 0.93, p * 0.2);
  },
  canape: (o, l, p, h, t = K.rouge) => {
    o.b(l, 0.34, p, t, 0, 0.27, 0); o.b(l, h - 0.3, 0.24, t, 0, 0.3 + (h - 0.3) / 2, -p / 2 + 0.12);
    for (const k of [-1, 1]) { o.b(0.22, 0.34, p, t, k * (l / 2 - 0.11), 0.6, 0); o.b((l - 0.5) / 2, 0.14, p - 0.3, K.creme, k * (l - 0.46) / 4, 0.5, 0.1); o.b(0.08, 0.1, 0.08, K.boisFonce, k * (l / 2 - 0.1), 0.05, p / 2 - 0.1); o.b(0.08, 0.1, 0.08, K.boisFonce, k * (l / 2 - 0.1), 0.05, -p / 2 + 0.1); }
    o.b(0.36, 0.3, 0.12, K.or, -l * 0.28, 0.7, -p / 2 + 0.28, { rx: -0.25 });
  },
  'table-basse': (o, l, p, h) => { o.b(l, 0.06, p, K.boisClair, 0, h - 0.03, 0); pieds(o, l, p, h - 0.06, K.bois); o.b(l - 0.2, 0.03, p - 0.16, K.bois, 0, h * 0.4, 0); o.b(0.3, 0.04, 0.22, K.rouge, -l * 0.2, h + 0.02, 0, { ry: 0.3 }); o.c(0.05, 0.04, 0.09, K.blanc, l * 0.25, h + 0.045, 0.05, { seg: 8 }); },
  'table-journal': (o, l, _p, h) => {
    o.c(l / 2, l / 2, 0.05, K.boisClair, 0, h - 0.025, 0, { seg: 14 }); o.c(0.05, 0.05, h - 0.1, K.bois, 0, h / 2, 0, { seg: 6 }); o.c(l * 0.3, l * 0.34, 0.05, K.bois, 0, 0.025, 0, { seg: 10 });
    o.b(0.4, 0.03, 0.3, K.blanc, -0.02, h + 0.015, 0.02, { ry: 0.25 }); o.b(0.3, 0.005, 0.05, K.noir, -0.02, h + 0.033, -0.06, { ry: 0.25 }); for (const z of [0.01, 0.06, 0.11]) o.b(0.3, 0.005, 0.015, K.pierre, -0.01, h + 0.033, z, { ry: 0.25 });
    o.c(0.045, 0.035, 0.08, K.rouge, l * 0.28, h + 0.04, -l * 0.2, { seg: 8 });
  },
  lampadaire: (o, l, _p, h) => { o.c(l * 0.4, l * 0.45, 0.05, K.acier, 0, 0.025, 0, { seg: 10 }); o.c(0.025, 0.025, h - 0.3, K.acier, 0, h / 2 - 0.1, 0, { seg: 6 }); o.c(0.12, 0.24, 0.32, K.creme, 0, h - 0.16, 0, { seg: 10, lueur: 0.55 }); },
  plante: (o, l, _p, h) => {
    o.c(l * 0.5, l * 0.36, h * 0.3, K.terre, 0, h * 0.15, 0, { seg: 10 }); o.c(l * 0.52, l * 0.52, 0.05, 0x9c5330, 0, h * 0.3, 0, { seg: 10 }); o.c(0.03, 0.04, h * 0.35, K.cuir, 0, h * 0.45, 0, { seg: 5 });
    o.s(l * 0.62, K.feuille, 0, h * 0.68, 0, 0.9); o.s(l * 0.45, 0x3fae6b, l * 0.25, h * 0.86, 0.05, 0.9); o.s(l * 0.4, 0x2a7d45, -l * 0.28, h * 0.8, -0.05, 0.9);
  },
  miroir: (o, l, p, h) => {
    o.b(l, h - 0.15, 0.08, K.or, 0, 0.15 + (h - 0.15) / 2, 0); o.b(l - 0.2, h - 0.35, 0.03, K.verre, 0, 0.15 + (h - 0.15) / 2, 0.045, { lueur: 0.35 }); o.b(l * 0.25, h * 0.5, 0.005, K.blanc, -l * 0.15, h * 0.6, 0.063, { rz: 0.5, lueur: 0.5 });
    for (const k of [-1, 1]) o.b(0.1, 0.15, p + 0.2, K.boisFonce, k * (l / 2 - 0.15), 0.075, 0);
  },
  lutrin: (o, l, p, h) => {
    const hm = h * 0.62;
    o.b(l, hm, p, K.bois, 0, hm / 2, 0); o.b(l + 0.05, 0.05, p + 0.04, K.boisClair, 0, hm + 0.025, 0);
    for (let j = 0; j < 8; j++) o.b(l / 8 - 0.06, hm * 0.5, 0.04, LIVRES[j % LIVRES.length], -l / 2 + 0.06 + (j + 0.5) * (l - 0.12) / 8, hm * 0.55, p / 2 + 0.01);
    o.b(0.5, h - hm - 0.1, 0.3, K.boisFonce, 0, hm + 0.05 + (h - hm - 0.1) / 2, -0.05); o.b(0.9, 0.05, 0.6, K.boisFonce, 0, h - 0.05, 0.02, { rx: 0.45 });
    for (const k of [-1, 1]) o.b(0.38, 0.03, 0.5, K.blanc, k * 0.2, h, 0.03, { rx: 0.45 });
    o.b(0.03, 0.035, 0.5, K.rouge, 0, h + 0.005, 0.03, { rx: 0.45 });
  },
  'trepied-photo': (o, l, _p, h, t) => {
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; o.c(0.02, 0.025, h * 0.85, K.acier, Math.sin(a) * l * 0.2, h * 0.4, Math.cos(a) * l * 0.2, { rx: Math.cos(a) * 0.26, rz: -Math.sin(a) * 0.26, seg: 5 }); }
    o.b(0.36, 0.24, 0.2, K.noir, 0, h - 0.12, 0); o.c(0.085, 0.085, 0.16, K.acier, 0, h - 0.12, 0.17, { rx: Math.PI / 2, seg: 10 }); o.c(0.06, 0.06, 0.02, K.verre, 0, h - 0.12, 0.255, { rx: Math.PI / 2, seg: 10, lueur: 0.4 });
    o.b(0.12, 0.07, 0.1, t ?? K.metal, -0.08, h + 0.035, 0, { lueur: t ? 0.6 : 0 }); o.b(0.06, 0.04, 0.03, K.rouge, 0.12, h - 0.03, 0.11, { lueur: 0.8 });
  },
  'tapis-sol': (o, l, p, _h, t = K.rouge) => { o.sol(l, p, t, 0, 0, 0.01); o.sol(l - 0.3, p - 0.3, K.creme, 0, 0, 0.014); o.sol(l - 0.45, p - 0.45, t, 0, 0, 0.018); o.rond(Math.min(l, p) * 0.22, K.or, 0, 0, 0.022, Math.min(l, p) * 0.17); },
  'poste-creation': (o, l, p, h) => {
    const ht = 0.78;
    o.b(l, 0.06, p, K.boisClair, 0, ht - 0.03, 0); for (const k of [-1, 1]) o.b(0.07, ht - 0.06, p - 0.06, K.acier, k * (l / 2 - 0.06), (ht - 0.06) / 2, 0); o.b(l * 0.25, ht * 0.6, p - 0.1, K.acier, l / 2 - l * 0.125 - 0.1, ht * 0.62, 0);
    for (const [x, ry] of [[-l * 0.22, 0.22], [l * 0.2, -0.22]] as const) { o.b(l * 0.38, h - ht - 0.18, 0.04, K.noir, x, ht + 0.14 + (h - ht - 0.18) / 2, -p * 0.2, { ry }); o.b(l * 0.34, h - ht - 0.26, 0.01, x < 0 ? K.bleuClair : 0x8be0a8, x, ht + 0.14 + (h - ht - 0.18) / 2, -p * 0.2 + 0.03, { ry, lueur: 0.8 }); o.b(0.05, 0.14, 0.05, K.acier, x, ht + 0.07, -p * 0.2); o.b(0.2, 0.02, 0.14, K.acier, x, ht + 0.01, -p * 0.2); }
    o.b(0.5, 0.025, 0.17, K.acier, -l * 0.1, ht + 0.0125, p * 0.18); o.b(0.3, 0.015, 0.22, K.noir, l * 0.2, ht + 0.008, p * 0.2, { ry: -0.2 }); o.c(0.04, 0.035, 0.09, K.rouge, l * 0.4, ht + 0.045, p * 0.1, { seg: 8 });
    for (let i = 0; i < 3; i++) o.b(0.13, 0.19, 0.01, [K.rouge, K.or, K.bleu][i], -l * 0.42 + i * 0.03, ht + 0.012 + i * 0.012, p * 0.22, { rx: Math.PI / 2, ry: i * 0.3 });
  },
  chevalet: (o, l, _p, h, t = K.rouge) => {
    for (const k of [-1, 1]) o.b(0.05, h, 0.05, K.boisClair, k * l * 0.32, h / 2, 0.05, { rz: -k * 0.1, rx: -0.16 });
    o.b(0.05, h * 0.95, 0.05, K.boisClair, 0, h * 0.46, -0.25, { rx: 0.3 }); o.b(l, 0.05, 0.1, K.bois, 0, h * 0.4, 0.1);
    o.b(l * 0.85, h * 0.5, 0.03, K.blanc, 0, h * 0.67, 0.08, { rx: -0.16 }); o.b(l * 0.5, h * 0.36, 0.012, K.or, 0, h * 0.67, 0.105, { rx: -0.16 }); o.b(l * 0.42, h * 0.3, 0.012, t, 0, h * 0.67, 0.115, { rx: -0.16 }); o.s(0.08, K.peau, 0, h * 0.71, 0.13, 0.9);
  },
  'maquette-ile': (o, l, p, h) => {
    o.b(l, 0.08, p, K.boisClair, 0, h - 0.14, 0); pieds(o, l, p, h - 0.18, K.bois, 0.08); o.b(l - 0.1, 0.04, p - 0.1, 0x1f9fb4, 0, h - 0.08, 0);
    o.s(l * 0.3, 0xe8d39b, -0.05, h - 0.07, 0, 0.12); o.s(l * 0.26, 0x4f8a5b, -0.05, h - 0.05, 0, 0.2); o.s(l * 0.12, 0x6fae6a, l * 0.08, h - 0.02, -p * 0.08, 0.5); o.s(l * 0.1, 0xe8d39b, l * 0.32, h - 0.07, p * 0.28, 0.15); o.s(l * 0.08, 0x4f8a5b, l * 0.32, h - 0.055, p * 0.28, 0.25);
    o.b(0.12, 0.08, 0.09, K.bleu, -l * 0.1, h + 0.02, p * 0.02); o.b(0.07, 0.06, 0.07, K.rouge, -l * 0.22, h + 0.01, p * 0.1); o.b(0.07, 0.06, 0.07, K.acier, l * 0.02, h + 0.01, p * 0.12); o.c(0.05, 0.05, 0.012, K.orange, -l * 0.08, h + 0.005, p * 0.14, { seg: 10 });
    o.c(0.008, 0.008, 0.12, K.boisFonce, l * 0.1, h + 0.07, -p * 0.05, { seg: 4 }); o.s(0.04, K.feuille, l * 0.1, h + 0.14, -p * 0.05);
  },
  lavabo: (o, l, p, h) => {
    o.b(l, 0.16, p, K.blanc, 0, 0.85, 0); o.b(l - 0.2, 0.03, p - 0.16, K.verre, 0, 0.935, 0.02, { lueur: 0.2 }); o.b(l - 0.1, 0.77, p - 0.1, K.bleuClair, 0, 0.385, -0.03);
    for (const k of [-1, 1]) { o.c(0.02, 0.02, 0.16, K.metal, k * l * 0.22, 1.0, -p / 2 + 0.1, { seg: 5 }); o.b(0.03, 0.03, 0.12, K.metal, k * l * 0.22, 1.08, -p / 2 + 0.15); }
    o.b(l, h - 1.15, 0.05, K.metal, 0, 1.15 + (h - 1.15) / 2, -p / 2 + 0.03); o.b(l - 0.1, h - 1.25, 0.02, K.verre, 0, 1.15 + (h - 1.15) / 2, -p / 2 + 0.06, { lueur: 0.35 });
  },
  enclume: (o, l, p, h) => {
    const hb = h * 0.5;
    o.c(p * 0.5, p * 0.55, hb, K.bois, 0, hb / 2, 0, { seg: 10 }); o.c(p * 0.52, p * 0.52, 0.05, K.acier, 0, hb * 0.8, 0, { seg: 10 });
    o.b(l * 0.42, h * 0.1, p * 0.6, K.acier, 0, hb + h * 0.05, 0); o.b(l * 0.26, h * 0.18, p * 0.4, K.acier, 0, hb + h * 0.19, 0); o.b(l * 0.62, h * 0.2, p * 0.55, 0x5a606b, 0, hb + h * 0.38, 0);
    o.c(0.01, p * 0.26, l * 0.3, 0x5a606b, l * 0.44, hb + h * 0.4, 0, { rz: -Math.PI / 2, seg: 8 });
    o.b(l * 0.36, 0.035, 0.09, K.braise, -l * 0.04, hb + h * 0.5, 0.02, { ry: 0.3, lueur: 1.5 });
    o.b(0.05, 0.05, 0.42, K.boisClair, -l * 0.42, hb + 0.05, p * 0.3, { ry: 0.8, rx: 0.2 }); o.b(0.16, 0.1, 0.1, K.acier, -l * 0.3, hb + 0.1, p * 0.42, { ry: 0.8 });
  },
  foyer: (o, l, p, h) => {
    o.b(l, 0.9, p, K.pierre, 0, 0.45, 0); o.b(l - 0.3, 0.06, p - 0.5, K.noir, 0, 0.92, 0.1); o.b(l - 0.5, 0.1, p - 0.7, K.braise, 0, 0.95, 0.1, { lueur: 1.7 });
    for (let i = 0; i < 5; i++) o.s(0.11, i % 2 ? 0xffc04a : K.noir, -l * 0.3 + i * l * 0.15, 1.02, 0.05 + (i % 2) * 0.2);
    o.b(l, h - 0.9, 0.3, 0x6b7078, 0, 0.9 + (h - 0.9) / 2, -p / 2 + 0.15); for (const k of [-1, 1]) o.b(0.25, 1.0, p * 0.6, 0x6b7078, k * (l / 2 - 0.125), 1.4, -p * 0.2);
    o.c(l * 0.22, l * 0.62, 0.8, K.acier, 0, 2.25, -p * 0.12, { seg: 4, ry: Math.PI / 4 }); o.b(l * 0.3, h - 2.6, l * 0.3, K.acier, 0, 2.6 + (h - 2.6) / 2, -p * 0.12);
    o.c(0.02, 0.2, 0.6, K.boisClair, l / 2 + 0.1, 0.75, p * 0.2, { rz: Math.PI / 2, seg: 8 });
  },
  etabli: (o, l, p, h) => {
    o.b(l, 0.1, p, K.boisClair, 0, h - 0.05, 0); pieds(o, l, p, h - 0.1, K.bois, 0.1); o.b(l - 0.2, 0.05, p - 0.15, K.bois, 0, 0.25, 0);
    o.b(0.24, 0.16, 0.2, K.acier, l * 0.36, h + 0.08, p * 0.2); o.b(0.3, 0.05, 0.08, K.metal, l * 0.36, h + 0.18, p * 0.2); o.c(0.015, 0.015, 0.3, K.metal, l * 0.36, h + 0.06, p * 0.2 + 0.2, { rx: Math.PI / 2, seg: 5 });
    o.b(0.4, 0.04, 0.05, K.bois, -l * 0.3, h + 0.02, 0.05, { ry: 0.5 }); o.b(0.14, 0.1, 0.1, K.acier, -l * 0.38, h + 0.05, -0.05, { ry: 0.5 });
    o.b(0.6, 0.02, 0.07, K.metal, 0, h + 0.01, -p * 0.2, { ry: -0.2 }); o.b(0.14, 0.04, 0.09, K.cuir, -0.34, h + 0.02, -p * 0.2 + 0.07, { ry: -0.2 });
    o.b(0.3, 0.2, 0.25, K.boisFonce, l * 0.1, 0.38, 0); o.s(0.12, K.rouge, -l * 0.25, 0.4, 0.05);
  },
  ratelier: (o, l, p, h) => {
    for (const k of [-1, 1]) { o.b(0.09, h, 0.09, K.bois, k * (l / 2 - 0.05), h / 2, -p / 2 + 0.08); o.b(0.09, 0.09, p, K.bois, k * (l / 2 - 0.05), 0.05, 0); }
    o.b(l, h - 0.3, 0.03, K.boisFonce, 0, h / 2 + 0.1, -p / 2 + 0.05);
    for (const y of [h * 0.36, h * 0.66, h * 0.96]) o.b(l, 0.06, 0.1, K.boisClair, 0, y, -p / 2 + 0.14);
    [K.rouge, K.bleuClair, K.or].forEach((c, i) => { const x = -l * 0.3 + i * l * 0.3; o.s(0.13, c, x, h * 0.84, 0, 0.9); o.b(0.3, 0.05, 0.04, K.noir, x, h * 0.8, 0.06); });
    [K.bleu, K.rouge, K.vert].forEach((c, i) => { const x = -l * 0.3 + i * l * 0.3; o.b(0.28, 0.38, 0.04, c, x, h * 0.5, -p / 2 + 0.2); o.b(0.1, 0.1, 0.045, K.blanc, x, h * 0.55, -p / 2 + 0.2); });
    for (let i = 0; i < 4; i++) o.b(0.12, 0.1, 0.26, i % 2 ? K.rouge : K.bleu, -l * 0.36 + i * l * 0.24, h * 0.36 + 0.08, -p / 2 + 0.2);
  },
  meule: (o, l, p, h) => {
    for (const k of [-1, 1]) { o.b(0.07, h * 0.7, 0.07, K.bois, k * l * 0.3, h * 0.35, 0, { rz: k * 0.2 }); o.b(l * 0.9, 0.06, 0.07, K.bois, 0, 0.1, k * (p / 2 - 0.05)); }
    o.c(h * 0.36, h * 0.36, p * 0.36, K.pierre, 0, h * 0.62, 0, { rx: Math.PI / 2, seg: 14 }); o.c(0.04, 0.04, p * 0.9, K.acier, 0, h * 0.62, 0, { rx: Math.PI / 2, seg: 6 }); o.b(0.04, 0.2, 0.04, K.acier, 0.08, h * 0.62, p * 0.45);
  },
  lingots: (o, l, p, h) => { for (let i = 0; i < 3; i++) o.b(l * 0.3, h * 0.5, p * 0.85, i === 1 ? K.or : K.metal, (i - 1) * l * 0.33, h * 0.25, 0, { ry: (i - 1) * 0.06 }); for (const k of [-1, 1]) o.b(l * 0.3, h * 0.5, p * 0.85, k > 0 ? K.or : 0xb8793f, k * l * 0.17, h * 0.75, 0, { ry: 0.1 * k }); },
  charbon: (o, l, _p, h) => { o.s(l * 0.46, K.noir, 0, h * 0.2, 0, 0.6); o.s(l * 0.3, 0x2c3038, l * 0.12, h * 0.5, 0.05, 0.7); o.s(l * 0.22, K.noir, -l * 0.18, h * 0.45, -0.1, 0.8); o.s(0.08, K.braise, l * 0.05, h * 0.78, 0.12); o.b(0.5, 0.04, 0.06, K.bois, l * 0.2, h * 0.5, l * 0.3, { rx: 0.5, ry: 0.6 }); o.b(0.2, 0.02, 0.22, K.acier, l * 0.36, h * 0.3, l * 0.42, { rx: 0.5, ry: 0.6 }); },
  fenetre: (o, l, p, h) => {
    o.b(l + 0.16, h + 0.16, p * 0.6, K.blanc, 0, h / 2, -p * 0.2); o.b(l, h, p * 0.3, K.verre, 0, h / 2, 0.02, { lueur: 0.75 });
    o.b(0.06, h, p, K.blanc, 0, h / 2, 0); o.b(l, 0.06, p, K.blanc, 0, h / 2, 0); o.b(l + 0.3, 0.07, p + 0.14, K.boisClair, 0, -0.06, 0.05);
    o.sol(l * 1.05, 1.9, LUMIERE, 0, 1.5, 0.03);
  },
  'tableau-noir': (o, l, p, h) => {
    o.b(l, h, p * 0.5, K.boisClair, 0, h / 2, -p * 0.25); o.b(l - 0.16, h - 0.16, p * 0.3, K.ardoise, 0, h / 2, 0.01); o.b(l, 0.06, p + 0.08, K.boisClair, 0, 0.03, 0.04);
    o.b(0.12, 0.03, 0.03, K.blanc, -l * 0.3, 0.075, 0.07); o.b(0.16, 0.06, 0.07, K.creme, l * 0.3, 0.09, 0.06);
    o.c(h * 0.22, h * 0.22, 0.012, K.blanc, -l * 0.25, h * 0.55, p * 0.17, { rx: Math.PI / 2, seg: 20 }); o.c(h * 0.2, h * 0.2, 0.014, K.ardoise, -l * 0.25, h * 0.55, p * 0.17, { rx: Math.PI / 2, seg: 20 });
    for (let i = 0; i < 4; i++) o.b(l * 0.28 - i * 0.12, 0.03, 0.012, K.blanc, l * 0.18, h * 0.75 - i * 0.16, p * 0.17);
    o.b(0.03, h * 0.3, 0.012, K.orange, -l * 0.02, h * 0.5, p * 0.17, { rz: -0.5 });
  },
  'tableau-affichage': (o, l, p, h) => {
    for (const k of [-1, 1]) o.b(0.1, h, 0.1, K.bois, k * (l / 2 - 0.05), h / 2, 0);
    o.b(l, h * 0.62, p * 0.4, K.boisClair, 0, h * 0.64, 0); o.b(l - 0.16, h * 0.62 - 0.16, 0.02, K.liege, 0, h * 0.64, p * 0.2 + 0.005); o.b(l * 0.5, 0.12, 0.03, K.or, 0, h * 0.99, p * 0.2);
    [K.blanc, K.creme, K.bleuClair, K.blanc, K.or, K.blanc].forEach((c, i) => { o.b(0.26, 0.34, 0.012, c, -l * 0.36 + (i % 3) * l * 0.36, h * (i < 3 ? 0.76 : 0.52), p * 0.2 + 0.02, { rz: ((i * 7) % 5 - 2) * 0.04 }); o.s(0.025, K.rouge, -l * 0.36 + (i % 3) * l * 0.36, h * (i < 3 ? 0.76 : 0.52) + 0.14, p * 0.2 + 0.03); });
  },
  cadre: (o, l, p, h, t = K.rouge) => { o.b(l, h, p, K.or, 0, h / 2, 0); o.b(l - 0.14, h - 0.14, 0.02, K.creme, 0, h / 2, p / 2); o.b(l * 0.4, h * 0.5, 0.02, t, 0, h / 2, p / 2 + 0.008); o.s(h * 0.1, K.peau, 0, h * 0.58, p / 2 + 0.015, 0.9); },
  affiche: (o, l, p, h, t = K.rouge) => { o.b(l, h, p, K.blanc, 0, h / 2, 0); o.b(l - 0.1, h * 0.5, 0.015, t, 0, h * 0.68, p / 2); o.c(l * 0.22, l * 0.22, 0.015, K.or, 0, h * 0.68, p / 2 + 0.008, { rx: Math.PI / 2, seg: 14 }); for (const y of [0.3, 0.2, 0.1]) o.b(l * (0.3 + y), 0.04, 0.015, K.noir, 0, h * y + 0.02, p / 2); },
  banderole: (o, l, p, h, t = K.bleu) => {
    o.b(l, h, p, t, 0, h / 2, 0); for (const k of [-1, 1]) o.b(l, 0.06, 0.02, K.or, 0, h / 2 + k * (h / 2 - 0.07), p / 2);
    o.c(h * 0.26, h * 0.26, 0.02, K.or, 0, h / 2, p / 2, { rx: Math.PI / 2, seg: 16 }); o.c(h * 0.17, h * 0.17, 0.025, t, 0, h / 2, p / 2, { rx: Math.PI / 2, seg: 16 });
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) o.b(0.12, 0.12, 0.02, i % 2 ? K.blanc : K.or, k * (l * 0.2 + i * l * 0.1), h / 2, p / 2, { rz: Math.PI / 4 });
  },
  horloge: (o, l, p) => { const r = l / 2; o.c(r, r, p, K.boisFonce, 0, r, 0, { rx: Math.PI / 2, seg: 16 }); o.c(r * 0.85, r * 0.85, p + 0.01, K.blanc, 0, r, 0.005, { rx: Math.PI / 2, seg: 16 }); o.b(0.025, r * 0.6, 0.01, K.noir, 0, r + r * 0.28, p / 2 + 0.01); o.b(r * 0.45, 0.025, 0.01, K.noir, r * 0.2, r, p / 2 + 0.01); o.s(0.03, K.rouge, 0, r, p / 2 + 0.01); },
  'etagere-murale': (o, l, p) => {
    o.b(l, 0.05, p, K.boisClair, 0, 0.025, 0); for (const k of [-1, 1]) o.b(0.05, 0.16, p * 0.8, K.bois, k * l * 0.35, -0.08, -0.02);
    coupe(o, -l * 0.3, 0.05, 0, 1.3); coupe(o, -l * 0.05, 0.05, 0, 0.9); [K.rouge, K.bleu, K.vert].forEach((c, i) => o.b(0.07, 0.26 + i * 0.03, p * 0.7, c, l * 0.18 + i * 0.09, 0.18 + i * 0.015, 0)); o.c(0.07, 0.07, 0.015, K.or, l * 0.42, 0.13, 0, { rx: Math.PI / 2, seg: 10 });
  },
  pateres: (o, l, p, h) => {
    o.b(l, 0.1, 0.04, K.boisClair, 0, h - 0.05, -p / 2 + 0.02);
    [K.blanc, K.bleuClair, K.rouge, K.blanc].forEach((c, i) => { const x = -l / 2 + 0.2 + i * (l - 0.4) / 3; o.b(0.04, 0.04, p, K.metal, x, h - 0.05, 0); if (i !== 2) o.b(0.3, h * 0.7 - (i % 2) * 0.15, 0.06, c, x, h - 0.1 - (h * 0.7 - (i % 2) * 0.15) / 2, p / 2 - 0.04); else o.b(0.26, 0.3, 0.14, c, x, h - 0.3, p / 2 - 0.04); });
  },
  'panneau-outils': (o, l, p, h) => {
    o.b(l, h, p * 0.5, K.bois, 0, h / 2, -p * 0.25); const z = p * 0.1;
    o.b(0.05, h * 0.55, 0.03, K.boisClair, -l * 0.36, h * 0.45, z); o.b(0.22, 0.12, 0.08, K.acier, -l * 0.36, h * 0.78, z);
    for (const k of [-1, 1]) o.b(0.03, h * 0.7, 0.02, K.acier, -l * 0.12 + k * 0.05, h * 0.5, z, { rz: k * 0.08 });
    o.b(0.5, 0.14, 0.02, K.metal, l * 0.14, h * 0.7, z, { rz: 0.1 }); o.b(0.14, 0.1, 0.03, K.boisClair, l * 0.14 - 0.3, h * 0.68, z);
    o.c(0.14, 0.14, 0.03, K.acier, l * 0.36, h * 0.6, z, { rx: Math.PI / 2, seg: 12 }); o.c(0.09, 0.09, 0.035, K.bois, l * 0.36, h * 0.6, z, { rx: Math.PI / 2, seg: 12 });
    o.b(0.45, 0.04, 0.02, K.metal, l * 0.1, h * 0.28, z); o.b(0.12, 0.06, 0.03, K.rouge, l * 0.1 - 0.26, h * 0.28, z);
  },
  'lampe-murale': (o, l, p, h) => { o.b(0.1, h * 0.5, 0.06, K.acier, 0, h * 0.5, -p / 2 + 0.03); o.b(0.05, 0.05, p * 0.6, K.acier, 0, h * 0.6, -p * 0.1); o.c(l * 0.3, l * 0.42, h * 0.55, 0xffd27a, 0, h * 0.6, p * 0.2, { seg: 8, lueur: 1.2 }); o.c(l * 0.46, l * 0.3, 0.05, K.acier, 0, h * 0.9, p * 0.2, { seg: 8 }); },
};

/** Dessine un meuble dans un lot : son centre, le côté où il regarde, sa taille dans le monde. */
function dessiner(L: Lot, m: IdMeuble, x: number, z: number, face: Face, grossi: number, taille: { l: number; p: number; h: number }, alt = 0, teinte?: number) {
  const o = pinceau(L, x, z, face, grossi);
  if (!alt) return DESSINS[m](o, taille.l, taille.p, taille.h, teinte);
  // Accroché au mur : tout le meuble est monté à sa hauteur d'accroche.
  const haut: Pinceau = { b: (l, h, p, c, bx, by, bz, plus) => o.b(l, h, p, c, bx, by + alt, bz, plus), c: (r1, r2, h, c, bx, by, bz, plus) => o.c(r1, r2, h, c, bx, by + alt, bz, plus), s: (r, c, bx, by, bz, a) => o.s(r, c, bx, by + alt, bz, a), sol: o.sol, rond: o.rond };
  DESSINS[m](haut, taille.l, taille.p, taille.h, teinte);
}

const faceDe = (b: Batiment): Face => { const dx = b.porte.x - b.x, dz = b.porte.z - b.z; return Math.abs(dz) >= Math.abs(dx) ? (dz >= 0 ? 'sud' : 'nord') : dx >= 0 ? 'est' : 'ouest'; };

/** La hauteur des murs d'une salle (les personnages mesurent 3,20 m). */
export const HAUT_MUR = 5;
const M_STATIONS = REGLES.monde.newYork.metro.stations;

const assombrir = (c: number, k: number) => new THREE.Color(c).lerp(new THREE.Color(0x000000), k).getHex();
/** Le fond d'une salle (ce qu'on voit au-dessus des murs) : le haut de ses murs, un peu assombri (audit 2A). */
export const fondSalle = (lieu: Pick<Lieu, 'id' | 'limite'>): number => assombrir(decoDe(lieu).mur, REGLES.monde.salle.fondSombre);

/**
 * Dessine une salle : son sol, ses trois murs (le quatrième est ouvert vers la caméra), sa porte de sortie, sa
 * décoration (deco.ts), puis ses éléments (`objets` : ceux qu'on voit) et ses personnages.
 */
export function dessinerSalle(lieu: Lieu, objets: readonly Batiment[], A: Atelier) {
  const { l, p } = lieu.limite!, D = decoDe(lieu), S = lot(0, 0), o = pinceau(S, 0, 0, 'sud', 1);
  const clair = (c: number, k: number) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), k).getHex();
  const sombre = (c: number, k: number) => new THREE.Color(c).lerp(new THREE.Color(0x000000), k).getHex();
  A.element(null);
  // Le sol : uni avec des lames de parquet, ou à grandes dalles en damier.
  o.sol(l, p, D.sol, 0, 0, 0);
  if (D.motif !== undefined) { const c = 2; for (let i = 0; i < l / c; i++) for (let j = 0; j < p / c; j++) if ((i + j) % 2) o.sol(Math.min(c, l - i * c), Math.min(c, p - j * c), D.motif, -l / 2 + i * c + Math.min(c, l - i * c) / 2, -p / 2 + j * c + Math.min(c, p - j * c) / 2, 0.004); }
  else for (let z = -p / 2 + 1.6; z < p / 2; z += 1.6) o.sol(l, 0.05, sombre(D.sol, 0.22), 0, z, 0.004);
  // Les murs : un soubassement de couleur, le haut plus clair, une baguette entre les deux.
  const hb = 1.5, filet = clair(D.bas, 0.5);
  const mur = (large: number, x: number, z: number, couche: boolean, cote: number) => {
    const ll = couche ? 0.3 : large, pp = couche ? large : 0.3;
    o.b(ll, hb, pp, D.bas, x, hb / 2, z); o.b(ll, HAUT_MUR - hb, pp, cote ? sombre(D.mur, 0.07) : D.mur, x, hb + (HAUT_MUR - hb) / 2, z);
    o.b(couche ? 0.42 : large, 0.14, couche ? large : 0.42, filet, x, hb, z); o.b(couche ? 0.4 : large, 0.2, couche ? large : 0.4, sombre(D.bas, 0.3), x, 0.1, z);
    o.b(couche ? 0.42 : large, 0.16, couche ? large : 0.42, filet, x, HAUT_MUR, z);
  };
  // Une gare du métro (src/monde/metro3d.ts) : pas de mur au fond, mais les barrières, les voies et le mur d'en face.
  const station = M_STATIONS.findIndex((s) => s.gare === lieu.id);
  if (station >= 0) dessinerVoies(l, p, D.bas, M_STATIONS[station].nom.replace(/^Station /, ''), station + 1, o, A);
  else mur(l + 0.6, 0, -p / 2 - 0.15, false, 0);
  mur(p, -l / 2 - 0.15, 0, true, 1); mur(p, l / 2 + 0.15, 0, true, 1);
  o.b(l + 0.6, 0.25, 0.3, sombre(D.bas, 0.3), 0, 0.125, p / 2 + 0.15); // le seuil, côté caméra
  // La salle ne flotte plus dans le vide (audit 2A) : un muret ferme le devant (ouvert à la sortie), et le sol se
  // prolonge au-delà, plus sombre (chiffres : REGLES.monde.salle).
  const sortie = objets.find((b) => b.sortie), SA = REGLES.monde.salle;
  {
    const bords = [-l / 2 - 0.3, ...(sortie ? [sortie.x - 1.9, sortie.x + 1.9] : []), l / 2 + 0.3];
    for (let i = 0; i < bords.length; i += 2) {
      const large = bords[i + 1] - bords[i], x = (bords[i] + bords[i + 1]) / 2;
      if (large <= 0.05) continue;
      o.b(large, SA.muret, 0.3, D.bas, x, SA.muret / 2, p / 2 + 0.15);
      o.b(large, 0.1, 0.42, filet, x, SA.muret + 0.05, p / 2 + 0.15);
    }
    o.sol(l + 0.6, SA.palier, sombre(D.sol, SA.palierSombre), 0, p / 2 + 0.3 + SA.palier / 2, -0.01);
  }
  // La sortie : un grand paillasson vert fléché (la flèche montre le sud), deux montants dorés à lanterne verte.
  if (sortie) {
    const x = sortie.x, large = 3.2;
    o.sol(large, 1.9, 0x2e9e58, x, p / 2 - 0.95, 0.012); o.sol(large - 0.3, 1.6, 0x45c878, x, p / 2 - 0.95, 0.016);
    for (const k of [-1, 1]) { o.b(0.3, 3.9, 0.34, 0xe8b64c, x + k * (large / 2 + 0.15), 1.95, p / 2 + 0.15); o.b(0.12, 0.6, 0.012, 0xeef2f8, x + k * 0.17, 0.02, p / 2 - 0.9, { rx: Math.PI / 2, ry: -k * 0.6 }); }
    o.b(0.14, 0.9, 0.012, 0xeef2f8, x, 0.02, p / 2 - 1.15, { rx: Math.PI / 2 });
    // Pas de linteau : vu d'en haut, il cacherait la tête du joueur au moment de sortir. Deux lanternes vertes à la place.
    for (const k of [-1, 1]) o.b(0.5, 0.5, 0.5, 0x45c878, x + k * (large / 2 + 0.15), 4.15, p / 2 + 0.15, { lueur: 0.9 });
  }
  // La décoration.
  for (const q of D.poses) {
    const M = MEUBLES[q.m] as { l: number; p: number; h: number; alt?: number };
    dessiner(S, q.m, q.x, q.z, q.face, GRAND * (q.e ?? 1), M, q.alt ?? M.alt ?? 0, q.teinte);
  }
  finir(S, A);
  // Les éléments de la salle et ses personnages.
  for (const b of objets) {
    if (b.sortie) continue;
    A.element(b.id);
    if (b.plat) { A.tapis(b.x, b.z, b.l / 2, A.sol + 0.01); continue; }
    if (estPersonnage(b)) { A.bonhomme(b); continue; }
    const L = lot(b.x, b.z), choisi = MEUBLE_DE[b.id], ob = pinceau(L, b.x, b.z, 'sud', 1);
    if (choisi) {
      const face = faceDe(b), couche = face === 'est' || face === 'ouest';
      dessiner(L, choisi.m, b.x, b.z, face, GRAND, { l: (couche ? b.p : b.l) / GRAND, p: (couche ? b.l : b.p) / GRAND, h: b.h / GRAND }, 0, choisi.teinte);
    } else { // un élément sans dessin (un objet à ramasser) : la boîte en bois au liseré doré
      ob.b(b.l, b.h, b.p, K.bois, 0, b.h / 2, 0); ob.b(b.l + 0.1, 0.08, b.p + 0.1, K.or, 0, b.h + 0.04, 0, { mobile: true });
    }
    // Le liseré doré au sol : « on peut l'utiliser ».
    if (choisi) { const e = 0.16, ll = b.l + 0.3, pp = b.p + 0.3;
      for (const k of [-1, 1]) { ob.sol(ll + e, e, K.or, 0, k * pp / 2, 0.02); ob.sol(e, pp - e, K.or, k * ll / 2, 0, 0.02); } }
    finir(L, A);
  }
  A.element(null);
}
