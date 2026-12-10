// Essai « Japon · Tokyo » : les formes du NOUVEAU style (décors modelés et peints), fabriquées par le code en
// attendant les modèles 3D générés (outils/essai-tokyo/modeles/*.glb, qui les remplacent dès qu'ils sont là).
// Tout est peint par sommets (dégradés, ombre peinte au pied des murs) et réuni en très peu de pièces : le
// téléphone dessine tout le quartier en quelques appels.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Genre, Pose } from './quartier';

export type Teinte = number | [number, number]; // une couleur, ou un dégradé du bas vers le haut
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), E = new THREE.Euler();
export const hasard = (g: number) => { const s = Math.sin(g * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Un lot de formes peintes, réunies à la fin en une seule pièce. `lueur` : ce qui brille (lanternes, fenêtres). */
export class Lot {
  private solides: THREE.BufferGeometry[] = [];
  private lueurs: THREE.BufferGeometry[] = [];
  private base = new THREE.Matrix4();
  /** Les formes suivantes sont posées en (x, z), tournées de `tour` quarts de tour. */
  placer(x: number, z: number, tour = 0, y = 0) { this.base.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, -tour * Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1)); return this; }
  /** Ajoute une forme : sa place dans le décor en cours, sa teinte, et si elle brille. */
  mettre(g: THREE.BufferGeometry, x: number, y: number, z: number, teinte: Teinte, plus: { rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number; lueur?: boolean; ombre?: number } = {}) {
    const geo = g.index ? g.toNonIndexed() : g.clone();
    geo.deleteAttribute('uv');
    M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(plus.rx ?? 0, plus.ry ?? 0, plus.rz ?? 0)), new THREE.Vector3(plus.sx ?? 1, plus.sy ?? 1, plus.sz ?? 1));
    geo.applyMatrix4(M4);
    // La peinture : dégradé du bas vers le haut de la forme, et une ombre peinte près du sol (`ombre` : sa hauteur).
    geo.computeBoundingBox();
    const b = geo.boundingBox!, [bas, haut] = (Array.isArray(teinte) ? teinte : [teinte, teinte]).map((c) => new THREE.Color(c));
    const pos = geo.getAttribute('position'), couleurs = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y1 = pos.getY(i), t = b.max.y > b.min.y ? (y1 - b.min.y) / (b.max.y - b.min.y) : 1;
      c.copy(bas).lerp(haut, t);
      if (plus.ombre) c.multiplyScalar(0.72 + 0.28 * Math.min(1, Math.max(0, y1 / plus.ombre)));
      couleurs.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
    geo.applyMatrix4(this.base);
    (plus.lueur ? this.lueurs : this.solides).push(geo);
    return this;
  }
  /** Les pièces finales : le décor (qui prend la lumière et fait de l'ombre) et ce qui brille. */
  finir(): { decor: THREE.Mesh | null; lueur: THREE.Mesh | null; triangles: number } {
    const un = (l: THREE.BufferGeometry[], mat: THREE.Material) => (l.length ? new THREE.Mesh(mergeGeometries(l, false), mat) : null);
    const decor = un(this.solides, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 }));
    const lueur = un(this.lueurs, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    if (decor) { decor.castShadow = true; decor.receiveShadow = true; }
    const triangles = [...this.solides, ...this.lueurs].reduce((s, g) => s + g.getAttribute('position').count / 3, 0);
    for (const g of [...this.solides, ...this.lueurs]) g.dispose();
    return { decor, lueur, triangles };
  }
}

// ---------- Les formes de base ----------
export const boite = (l: number, h: number, p: number, r = 0.08) => new RoundedBoxGeometry(l, h, p, 2, Math.min(r, l / 2 - 0.001, h / 2 - 0.001, p / 2 - 0.001));
export const dur = (l: number, h: number, p: number) => new THREE.BoxGeometry(l, h, p);
export const cyl = (r1: number, r2: number, h: number, n = 10) => new THREE.CylinderGeometry(r1, r2, h, n);
/** Une boule aux reflets doux : chaque sommet regarde vers l'extérieur (pas de facettes). */
const lisser = (g: THREE.BufferGeometry) => { const p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, V.x, V.y, V.z); } return g; };
export const boule = (r: number, d = 1) => lisser(new THREE.IcosahedronGeometry(r, d));

/**
 * Un toit japonais : il part d'un large avant-toit (l × p, plus le débord), monte en se creusant jusqu'au faîte, et
 * ses quatre coins se relèvent (`releve`). `h` : sa hauteur.
 */
export function toit(l: number, p: number, h: number, debord: number, releve: number): THREE.BufferGeometry {
  const N = 7, M = 6, P = 4 * M, pos: number[] = [], idx: number[] = [];
  const faitage = Math.max(0.05, (l - p) / 2), faitageZ = Math.max(0.05, (p - l) / 2);
  for (let i = 0; i <= N; i++) {
    const t = i / N, hx = (l / 2 + debord) * (1 - t) + faitage * t, hz = (p / 2 + debord) * (1 - t) + faitageZ * t, y = h * Math.pow(t, 1.55);
    for (let k = 0; k < P; k++) {
      const cote = Math.floor(k / M), s = (k % M) / M * 2 - 1; // de -1 à 1 le long d'un côté
      const [u, v] = cote === 0 ? [s, 1] : cote === 1 ? [1, -s] : cote === 2 ? [-s, -1] : [-1, s];
      const coin = Math.pow(Math.abs(u) * Math.abs(v), 3);
      pos.push(u * hx, y + releve * coin * (1 - t) * (1 - t), v * hz);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < P; k++) {
    const a = i * P + k, b = i * P + (k + 1) % P, c = a + P, d = b + P;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (g.getAttribute('normal').getY(P * 2) < 0) { // les faces regardent le ciel
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx); g.computeVertexNormals();
  }
  return g;
}
const TUILE: Teinte = [0x46605b, 0x8fa89c], TUILE_CLAIRE: Teinte = [0x587069, 0xa5bbaf];
/** Un toit complet : les tuiles, l'épaisseur de l'avant-toit, le faîte et ses deux ornements dorés. */
function poserToit(L: Lot, l: number, p: number, h: number, debord: number, releve: number, y: number, teinte: Teinte = TUILE, or = true) {
  L.mettre(toit(l, p, h, debord, releve), 0, y, 0, teinte);
  L.mettre(dur(l + debord * 2 - 0.5, 0.22, p + debord * 2 - 0.5), 0, y - 0.1, 0, 0x6e2a20); // les chevrons rouges, sous l'avant-toit
  const long = Math.abs(l - p) + 0.5, enX = l >= p;
  L.mettre(cyl(0.16, 0.16, long, 8), 0, y + h + 0.05, 0, 0x2a3433, enX ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 });
  if (or) for (const k of [-1, 1]) L.mettre(boule(0.24, 1), enX ? k * long / 2 : 0, y + h + 0.2, enX ? 0 : k * long / 2, [0xc99a2e, 0xffe08a], { sy: 1.5 });
}
/** Une lanterne de papier : un tonneau rouge à côtes, deux bandes noires, une bande à la place de l'écriture. */
function lanterne(L: Lot, x: number, y: number, z: number, r: number, h: number, rouge = 0xd9342b, bande = 0x1c1c1c) {
  const pts = [...Array(13)].map((_, i) => { const t = i / 12, a = (t - 0.5) * 2; return new THREE.Vector2(r * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - a * a * 0.92))), (t - 0.5) * h); });
  const g = new THREE.LatheGeometry(pts, 14).toNonIndexed();
  // Les côtes de la lanterne : une rayure peinte tous les quelques centimètres.
  g.deleteAttribute('uv');
  L.mettre(g, x, y, z, [new THREE.Color(rouge).multiplyScalar(0.8).getHex(), new THREE.Color(rouge).lerp(new THREE.Color(0xffb37a), 0.35).getHex()]);
  for (const k of [-1, 1]) L.mettre(cyl(r * 0.66, r * 0.66, h * 0.1, 16), x, y + k * h * 0.5, z, 0x15110f);
  L.mettre(cyl(r * 0.5, r * 0.4, h * 0.07, 12), x, y - h * 0.58, z, [0xb8891f, 0xf1cf63]);
  L.mettre(dur(r * 0.5, h * 0.62, 0.04), x, y, z + r * 0.985, bande);
  L.mettre(dur(r * 0.5, h * 0.62, 0.04), x, y, z - r * 0.985, bande);
}
/** Une couronne d'arbre : des masses rondes un peu cabossées, plus sombres dessous, plus claires dessus. */
export function feuillage(L: Lot, x: number, y: number, z: number, r: number, graine: number, bas: number, haut: number, ecrase = 0.8) {
  const g = new THREE.IcosahedronGeometry(r, 2), pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) { // bosses douces : chaque sommet bouge un peu, toujours de la même façon
    V.fromBufferAttribute(pos, i);
    const n = 1 + 0.16 * Math.sin(V.x * 3.1 + graine) * Math.cos(V.z * 2.7 + graine * 1.7) + 0.08 * Math.sin(V.y * 5 + graine * 0.3);
    pos.setXYZ(i, V.x * n, V.y * n * ecrase, V.z * n);
  }
  lisser(g);
  L.mettre(g, x, y, z, [bas, haut]);
}
/** Un tronc qui suit une courbe (liste de points), plus fin en haut. */
export function tronc(L: Lot, points: [number, number, number][], r: number, teinte: Teinte) {
  const courbe = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  L.mettre(new THREE.TubeGeometry(courbe, 8, r, 7), 0, 0, 0, teinte);
}
/** Une rangée de fenêtres sur la façade avant d'un volume (z = p / 2) : la plupart éclairées, quelques-unes sombres. */
function fenetres(L: Lot, l: number, p: number, y1: number, y2: number, graine: number, cote: 'z' | 'x' = 'z') {
  const nb = Math.max(1, Math.floor((cote === 'z' ? l : p) / 1.7)), rangs = Math.max(1, Math.floor((y2 - y1) / 2.7));
  for (let r = 0; r < rangs; r++) for (let i = 0; i < nb; i++) {
    const u = ((i + 0.5) / nb - 0.5) * ((cote === 'z' ? l : p) - 0.8), y = y1 + (r + 0.5) * (y2 - y1) / rangs, allume = hasard(graine + r * 13 + i * 7) > 0.35;
    const g = dur(cote === 'z' ? 0.95 : 0.06, 1.25, cote === 'z' ? 0.06 : 0.95);
    L.mettre(g, cote === 'z' ? u : l / 2 + 0.01, y, cote === 'z' ? p / 2 + 0.01 : u, allume ? [0xffc46b, 0xffe9b0] : [0x2b3a55, 0x46597c], { lueur: allume });
    L.mettre(dur(cote === 'z' ? 1.15 : 0.1, 0.1, cote === 'z' ? 0.1 : 1.15), cote === 'z' ? u : l / 2 + 0.03, y - 0.7, cote === 'z' ? p / 2 + 0.03 : u, 0xe9e2d2);
  }
}

// ---------- Les décors, un par genre (devant : +z, puis tourné par sa pose) ----------
const ROUGE: Teinte = [0x9c2a22, 0xd9463a], BOIS: Teinte = [0x4b3020, 0x7a5236], PIERRE: Teinte = [0x7f7c74, 0xb4b0a4], PLATRE: Teinte = [0xd9cdb6, 0xf6eeda];
const FACADES: Teinte[] = [[0xcbbfa6, 0xf0e6cf], [0x8e9aa6, 0xbac6cf], [0xc48f78, 0xe9b89d], [0x9aa893, 0xc5d2bb], [0x8a6a55, 0xb4917a]];

const DESSINS: Record<Genre, (L: Lot, q: Pose) => void> = {
  porte(L) {
    L.mettre(boite(12, 0.4, 6.6, 0.1), 0, 0.2, 0, PIERRE);
    for (const x of [-5.2, -2.4, 2.4, 5.2]) for (const z of [-2.2, 2.2]) {
      L.mettre(cyl(0.34, 0.4, 6.2, 12), x, 3.5, z, ROUGE, { ombre: 1.6 });
      L.mettre(cyl(0.5, 0.56, 0.4, 12), x, 0.6, z, PIERRE);
    }
    for (const k of [-1, 1]) { // les deux travées fermées : plâtre blanc, treillis de bois sombre
      L.mettre(boite(2.5, 4.6, 4.2, 0.06), k * 3.8, 2.9, 0, PLATRE, { ombre: 1.4 });
      for (const z of [-2.12, 2.12]) for (let i = 0; i < 6; i++) L.mettre(dur(0.09, 3, 0.06), k * 3.8 - 0.9 + i * 0.36, 2.5, z, 0x3a2a1f);
      for (const z of [-2.12, 2.12]) L.mettre(dur(2.2, 0.12, 0.08), k * 3.8, 2.5, z, 0x3a2a1f);
    }
    for (const z of [-2.2, 2.2]) { L.mettre(boite(11.4, 0.5, 0.5, 0.05), 0, 5.6, z, ROUGE); L.mettre(boite(11.9, 0.45, 0.45, 0.05), 0, 6.4, z, ROUGE); }
    for (const x of [-5.2, -2.4, 2.4, 5.2]) L.mettre(boite(0.45, 0.45, 5.2, 0.05), x, 6.05, 0, ROUGE);
    L.mettre(boite(11.2, 0.7, 4.6, 0.05), 0, 6.75, 0, PLATRE);
    poserToit(L, 11.6, 5.4, 3.6, 1.9, 1.1, 7.1);
    lanterne(L, 0, 4.15, 0, 1.3, 3.3);
    L.mettre(cyl(0.07, 0.07, 0.6, 6), 0, 6.05, 0, 0x15110f);
  },
  temple(L) {
    L.mettre(boite(19, 1.2, 15, 0.12), 0, 0.6, 0, PIERRE, { ombre: 1.2 });
    for (let i = 0; i < 6; i++) L.mettre(boite(7, 0.2, 0.45, 0.04), 0, 0.1 + i * 0.2, 7.6 + (5 - i) * 0.42, PIERRE); // l'escalier
    L.mettre(boite(16.4, 6.2, 11.6, 0.1), 0, 4.3, -0.4, PLATRE, { ombre: 2.5 });
    L.mettre(dur(8.6, 4.2, 0.5), 0, 3.3, 5.3, [0x120d0b, 0x2a1a12]); // les trois travées ouvertes : l'ombre de la salle
    L.mettre(dur(5.5, 1.6, 0.1), 0, 2.6, 5.1, [0x6b4a12, 0xf0c552], { lueur: true }); // la lueur dorée de l'autel
    for (let i = 0; i < 8; i++) { const x = -8.05 + i * 2.3; L.mettre(cyl(0.3, 0.36, 6.2, 12), x, 4.3, 5.6, ROUGE, { ombre: 2.4 }); }
    for (const x of [-8.3, 8.3]) for (const z of [-6, -2, 2]) L.mettre(cyl(0.3, 0.36, 6.2, 12), x, 4.3, z, ROUGE, { ombre: 2.4 });
    L.mettre(boite(17.4, 0.6, 0.6, 0.05), 0, 7.2, 5.6, ROUGE); L.mettre(boite(17.4, 0.6, 12.4, 0.05), 0, 7.75, -0.4, ROUGE);
    for (const k of [-1, 1]) L.mettre(boite(5.6, 0.14, 0.14, 0.03), k * 6.2, 1.9, 7.3, ROUGE); // la balustrade
    poserToit(L, 17.5, 12.5, 6.4, 2.6, 1.6, 8.05);
    lanterne(L, 0, 5.6, 6.3, 0.95, 2.3);
  },
  pagode(L) {
    L.mettre(boite(7, 0.8, 7, 0.1), 0, 0.4, 0, PIERRE, { ombre: 0.8 });
    let y = 0.8;
    for (let i = 0; i < 5; i++) {
      const s = 5.2 - i * 0.5;
      L.mettre(boite(s, 2.5, s, 0.06), 0, y + 1.25, 0, i ? ROUGE : [0x8f2820, 0xd9463a], { ombre: i ? 0 : 1.4 });
      for (const k of [-1, 1]) L.mettre(dur(0.12, 1.5, 0.06), k * s * 0.22, y + 1.3, s / 2 + 0.02, 0xefe6d0);
      L.mettre(dur(s * 0.3, 1.9, 0.06), 0, y + 1.1, s / 2 + 0.03, i ? 0xefe6d0 : 0x2b1c14);
      poserToit(L, s + 0.3, s + 0.3, 1.25, 1.55, 0.7, y + 2.5, i % 2 ? TUILE_CLAIRE : TUILE, false);
      y += 3.75;
    }
    L.mettre(cyl(0.12, 0.2, 4.4, 8), 0, y + 2.2, 0, [0xb8891f, 0xffe08a]);
    for (let i = 0; i < 6; i++) L.mettre(new THREE.TorusGeometry(0.42 - i * 0.04, 0.07, 6, 14), 0, y + 0.9 + i * 0.5, 0, [0xb8891f, 0xffe08a], { rx: Math.PI / 2 });
    L.mettre(boule(0.2), 0, y + 4.5, 0, 0xffe08a);
  },
  torii(L) {
    for (const k of [-1, 1]) {
      L.mettre(cyl(0.24, 0.31, 4.5, 12), k * 2.3, 2.25, 0, [0x8b8980, 0xbdb9ad], { ombre: 1 });
      L.mettre(boite(0.9, 0.35, 0.9, 0.06), k * 2.3, 0.18, 0, [0x6c7a5a, 0x9c9a90]); // le pied, mangé de mousse
      L.mettre(boite(1.25, 0.34, 0.6, 0.06), k * 2.75, 4.86 + 0.07, 0, PIERRE, { rz: -k * 0.2 }); // les bouts relevés du linteau
    }
    L.mettre(boite(5.4, 0.3, 0.34, 0.05), 0, 3.6, 0, PIERRE);
    L.mettre(boite(5.2, 0.36, 0.56, 0.06), 0, 4.72, 0, PIERRE);
    L.mettre(boite(4.6, 0.14, 0.72, 0.04), 0, 4.98, 0, [0x9c9a90, 0xcfcbbf]);
    const corde = new THREE.CatmullRomCurve3([[-2.2, 3.3, 0], [-1.1, 2.95, 0], [0, 2.85, 0], [1.1, 2.95, 0], [2.2, 3.3, 0]].map((p) => new THREE.Vector3(...p)));
    L.mettre(new THREE.TubeGeometry(corde, 12, 0.11, 6), 0, 0, 0, [0xb89a5a, 0xe2c98a]);
    for (const x of [-1.1, 0, 1.1]) L.mettre(dur(0.2, 0.55, 0.03), x, 2.5, 0, 0xffffff, { rz: 0.15 });
  },
  sanctuaire(L) {
    L.mettre(boite(4.8, 0.5, 4, 0.08), 0, 0.25, 0, PIERRE, { ombre: 0.5 });
    L.mettre(boite(3.6, 2.4, 2.8, 0.06), 0, 1.7, -0.2, BOIS, { ombre: 1 });
    L.mettre(dur(1.6, 1.7, 0.08), 0, 1.45, 1.22, [0x1a120d, 0x3a271a]);
    for (const k of [-1, 1]) L.mettre(cyl(0.13, 0.15, 2.4, 8), k * 1.9, 1.7, 1.6, ROUGE);
    L.mettre(boite(1.3, 0.7, 0.7, 0.05), 0, 0.85, 2.3, BOIS); // le tronc à offrandes
    poserToit(L, 4, 3.2, 1.9, 1, 0.6, 2.95, [0x35553f, 0x6f9a78]); // un toit de cuivre vert-de-gris
    lanterne(L, 0, 2.25, 1.75, 0.3, 0.55, 0xf4ead0, 0x8a2a22);
  },
  'boutique-a': (L) => boutique(L, ROUGE, [0xc9302a, 0xf0594a], 0xffffff, 0),
  'boutique-b': (L) => boutique(L, [0x35261c, 0x5d4330], [0x1f3766, 0x3b5fa5], 0xf4ead0, 1),
  'boutique-c': (L) => boutique(L, [0x2f5a3c, 0x4f8a5f], [0x3f8a55, 0x77c08a], 0xffffff, 2),
  immeuble(L) {
    L.mettre(boite(7, 14, 7, 0.18), 0, 7, 0, [0xb9a98c, 0xeadfc6], { ombre: 3 });
    L.mettre(boite(7.1, 3.1, 7.1, 0.1), 0, 1.55, 0, BOIS);
    L.mettre(dur(1.6, 2.2, 0.08), -1.4, 1.2, 3.57, [0x3a2a1f, 0x6b4c36]);
    L.mettre(dur(2, 0.7, 0.05), -1.4, 2.35, 3.62, [0x1f3766, 0x3b5fa5]); // le rideau bleu du restaurant
    L.mettre(dur(2.2, 1.3, 0.3), 1.6, 1.25, 3.6, [0xffd78a, 0xfff1c9], { lueur: true }); // la vitrine des plats
    lanterne(L, -2.9, 2, 3.8, 0.26, 0.5);
    fenetres(L, 7, 7, 3.4, 13.4, 7); fenetres(L, 7, 7, 3.4, 13.4, 31, 'x');
    const enseignes = [0xe5394a, 0xf2c230, 0x2f7fd0, 0x3fae6b];
    enseignes.forEach((c, i) => { // les enseignes verticales du coin, sans écriture : une forme simple chacune
      L.mettre(boite(0.5, 2, 1.3, 0.06), 3.85, 4.6 + i * 2.3, 2.6, [new THREE.Color(c).multiplyScalar(0.8).getHex(), c], { lueur: true });
      L.mettre(i % 2 ? dur(0.08, 0.5, 0.5) : cyl(0.3, 0.3, 0.08, 14), 4.12, 4.6 + i * 2.3, 2.6, 0xffffff, { lueur: true, rz: i % 2 ? 0 : Math.PI / 2 });
    });
    L.mettre(cyl(0.9, 0.9, 1.6, 14), -1.6, 15, -1.4, [0x8b8f95, 0xc2c7cc]); // le réservoir d'eau du toit
    L.mettre(boite(7.2, 0.5, 7.2, 0.05), 0, 14.2, 0, [0x8a7d68, 0xb9ad94]);
    for (const x of [1.2, 2.4]) L.mettre(boite(0.9, 0.7, 0.6, 0.08), x, 14.8, 1.5, 0xd7dbe0);
    L.mettre(cyl(0.03, 0.03, 3, 5), 2.6, 16, -2.4, 0x55595f);
  },
  maison(L, q) {
    const l = q.l ?? 6, p = q.p ?? 6, h = q.h ?? 6, f = FACADES[(q.teinte ?? 0) % FACADES.length], g = q.x * 7 + q.z * 13;
    L.mettre(boite(l, h, p, 0.14), 0, h / 2, 0, f, { ombre: 2.4 });
    fenetres(L, l, p, 0.6, h - 0.3, g);
    if (h <= 5.5) poserToit(L, l - 0.2, p - 0.2, 1.3, 0.5, 0.25, h, hasard(g) > 0.5 ? TUILE : [0x4a3a35, 0x7d6258], false);
    else { L.mettre(boite(l + 0.2, 0.4, p + 0.2, 0.05), 0, h + 0.1, 0, [0x7d7568, 0xa9a08f]); L.mettre(boite(0.9, 0.7, 0.6, 0.08), l * 0.2, h + 0.6, 0, 0xd7dbe0); }
    if (hasard(g + 3) > 0.5) L.mettre(dur(l * 0.6, 0.5, 0.9), 0, 2.9, p / 2 + 0.4, [[0xc9302a, 0xf0594a], [0x1f3766, 0x3b5fa5], [0xd98a2b, 0xf5c05a]][Math.floor(hasard(g + 9) * 3)] as Teinte, { rx: 0.35 }); // un auvent
  },
  koban(L) {
    L.mettre(boite(4.5, 3.2, 3.5, 0.2), 0, 1.6, 0, [0xd9dee3, 0xffffff], { ombre: 1.2 });
    L.mettre(boite(4.9, 0.3, 3.9, 0.1), 0, 3.35, 0, [0x2a4f8f, 0x4d79c2]);
    L.mettre(dur(1.2, 2.1, 0.06), 0, 1.15, 1.76, [0x26344d, 0x4b6187]);
    for (const k of [-1, 1]) L.mettre(dur(1, 1, 0.06), k * 1.5, 1.8, 1.76, [0xffd78a, 0xfff1c9], { lueur: true });
    L.mettre(boule(0.22), 0, 2.75, 1.85, 0xff4a3a, { lueur: true });
  },
  'lanterne-pierre'(L) {
    L.mettre(cyl(0.42, 0.5, 0.25, 6), 0, 0.12, 0, [0x6c7a5a, 0x9c9a90]);
    L.mettre(cyl(0.15, 0.19, 1, 8), 0, 0.75, 0, PIERRE);
    L.mettre(cyl(0.38, 0.3, 0.16, 6), 0, 1.3, 0, PIERRE);
    L.mettre(cyl(0.3, 0.3, 0.42, 6), 0, 1.58, 0, PIERRE);
    L.mettre(cyl(0.2, 0.2, 0.3, 6), 0, 1.58, 0, 0xffd27a, { lueur: true, sx: 1.56, sz: 1.56 });
    L.mettre(cyl(0.08, 0.6, 0.36, 6), 0, 1.96, 0, [0x7f7c74, 0x8f9a78]); // le chapeau, sa mousse
    L.mettre(boule(0.1), 0, 2.2, 0, PIERRE, { sy: 1.4 });
  },
  'lanterne-papier'(L) {
    L.mettre(cyl(0.06, 0.09, 3.6, 8), 0, 1.8, 0, [0x1f3a2e, 0x3a6a54]);
    L.mettre(boite(0.9, 0.07, 0.07, 0.02), 0.4, 3.5, 0, 0x2a4a3c);
    lanterne(L, 0.75, 2.9, 0, 0.28, 0.75, 0xd9342b, 0xf4ead0);
    for (let i = 0; i < 5; i++) L.mettre(boule(0.13, 0), 0.25 + hasard(i) * 0.5, 3.15 + hasard(i + 5) * 0.35, (hasard(i + 9) - 0.5) * 0.4, [0xf19bb8, 0xffd7e4]); // le bouquet de fleurs de cerisier
  },
  distributeur(L) {
    L.mettre(boite(1.1, 1.9, 0.8, 0.1), 0, 0.95, 0, [0xd5d9de, 0xffffff], { ombre: 0.6 });
    L.mettre(boite(1.12, 0.28, 0.82, 0.08), 0, 1.78, 0, [0xc9302a, 0xf0594a]);
    L.mettre(dur(0.9, 0.85, 0.04), 0, 1.15, 0.41, [0xbfe6ff, 0xf2fbff], { lueur: true });
    const canettes = [0xe5394a, 0x2f7fd0, 0x3fae6b, 0xf2c230, 0xf08a3c, 0x7a5cc9];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) L.mettre(cyl(0.045, 0.045, 0.17, 8), -0.36 + i * 0.145, 0.9 + r * 0.25, 0.44, canettes[(i + r * 2) % 6], { lueur: true });
    L.mettre(dur(0.7, 0.2, 0.04), 0, 0.3, 0.41, 0x2a2e38);
  },
  velo(L) {
    for (const z of [-0.6, 0.6]) L.mettre(new THREE.TorusGeometry(0.33, 0.035, 6, 16), 0, 0.36, z, 0x22262c, { ry: Math.PI / 2 });
    const tube = (a: [number, number, number], b: [number, number, number], c: Teinte = [0x67c7a8, 0x9be3c8]) => L.mettre(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 1, 0.03, 6), 0, 0, 0, c);
    tube([0, 0.36, -0.6], [0, 0.72, -0.15]); tube([0, 0.72, -0.15], [0, 0.4, 0.1]); tube([0, 0.4, 0.1], [0, 0.36, -0.6]); tube([0, 0.4, 0.1], [0, 0.95, 0.5]); tube([0, 0.95, 0.5], [0, 0.36, 0.6]);
    tube([-0.25, 0.98, 0.5], [0.25, 0.98, 0.5], 0x8a8f96);
    L.mettre(boite(0.2, 0.07, 0.3, 0.03), 0, 0.8, -0.2, [0x5a3a25, 0x8a5c3c]);
    L.mettre(boite(0.36, 0.26, 0.3, 0.03), 0, 0.8, 0.82, [0x8a8f96, 0xc5c9ce]); // le panier
  },
  poteau(L) {
    L.mettre(cyl(0.13, 0.17, 8, 8), 0, 4, 0, [0x7d7f80, 0xa9abab]);
    L.mettre(cyl(0.19, 0.19, 0.9, 8), 0, 0.55, 0, 0xf2c230); L.mettre(cyl(0.195, 0.195, 0.3, 8), 0, 0.55, 0, 0x1c1c1c);
    for (const y of [7.1, 6.5]) { L.mettre(boite(1.8, 0.1, 0.1, 0.02), 0, y, 0, BOIS); for (const x of [-0.75, -0.3, 0.3, 0.75]) L.mettre(cyl(0.05, 0.05, 0.14, 6), x, y + 0.12, 0, 0xf4f4f0); }
    L.mettre(cyl(0.24, 0.24, 0.7, 10), 0.36, 5.7, 0, [0x7a8088, 0xaab0b8]);
    L.mettre(boite(0.9, 0.06, 0.06, 0.02), -0.45, 5, 0, 0x7d7f80); L.mettre(boule(0.13), -0.9, 4.95, 0, 0xfff1c9, { lueur: true });
  },
  encens(L) {
    L.mettre(boite(3, 0.3, 3, 0.08), 0, 0.15, 0, PIERRE);
    const pts = [[0.5, 0], [0.95, 0.25], [1.05, 0.6], [0.9, 0.95], [0.98, 1.02], [0.8, 1.02]].map(([x, y]) => new THREE.Vector2(x, y));
    L.mettre(new THREE.LatheGeometry(pts, 16), 0, 0.75, 0, [0x3f4a3c, 0x7b8e74]);
    L.mettre(cyl(0.8, 0.8, 0.04, 16), 0, 1.72, 0, 0xcfcac0); // la cendre
    for (let i = 0; i < 3; i++) { const a = i * 2.1; L.mettre(cyl(0.1, 0.07, 0.5, 6), Math.cos(a) * 0.7, 0.5, Math.sin(a) * 0.7, 0x3f4a3c); }
    for (const x of [-1.05, 1.05]) for (const z of [-1.05, 1.05]) L.mettre(cyl(0.05, 0.05, 2.4, 6), x, 1.5, z, [0x3f4a3c, 0x6b7d66]);
    poserToit(L, 2.2, 2.2, 0.7, 0.5, 0.35, 2.7, [0x3f4a3c, 0x7b8e74], false);
    for (let i = 0; i < 5; i++) L.mettre(cyl(0.012, 0.012, 0.35, 4), (hasard(i) - 0.5) * 0.8, 1.9, (hasard(i + 4) - 0.5) * 0.8, 0x8a2a22);
  },
  bateau(L) {
    const coque = new THREE.BoxGeometry(3, 1, 12, 2, 2, 10), pos = coque.getAttribute('position');
    for (let i = 0; i < pos.count; i++) { // la coque s'affine et se relève vers la proue et la poupe
      const z = pos.getZ(i) / 6, fin = 1 - 0.75 * Math.pow(Math.abs(z), 2.4), y = pos.getY(i);
      pos.setXYZ(i, pos.getX(i) * fin * (y < 0 ? 0.7 : 1), y + (y > 0 ? 0 : 0.1) + 0.5 * Math.pow(Math.abs(z), 3) * (z > 0 ? 1.4 : 0.8), pos.getZ(i));
    }
    coque.computeVertexNormals();
    L.mettre(coque, 0, 0.1, 0, [0x2e2018, 0x6a4a34]);
    L.mettre(boite(2.5, 1.3, 7.4, 0.05), 0, 1.25, -0.6, BOIS);
    for (const k of [-1, 1]) L.mettre(dur(0.05, 0.9, 6.8), k * 1.27, 1.25, -0.6, [0xffd78a, 0xfff1c9], { lueur: true }); // les cloisons de papier éclairées
    L.mettre(toit(2.3, 7.4, 0.5, 0.35, 0.12), 0, 1.9, -0.6, TUILE);
    for (const k of [-1, 1]) for (let i = 0; i < 9; i++) L.mettre(boule(0.13), k * 1.55, 1.75, -4 + i * 0.85, 0xff5a3a, { lueur: true, sy: 1.3 });
  },
  cerisier(L, q) {
    const g = q.x * 3.3 + q.z * 1.7, pen = (hasard(g) - 0.5) * 1.2;
    tronc(L, [[0, 0, 0], [pen * 0.3, 1.2, 0.1], [pen * 0.7, 2.3, -0.1], [pen, 3.2, 0]], 0.26, [0x2e211b, 0x5a4034]);
    tronc(L, [[pen * 0.5, 1.9, 0], [pen * 0.5 + 1.2, 3, 0.6], [pen + 2, 3.5, 0.9]], 0.12, [0x2e211b, 0x5a4034]);
    tronc(L, [[pen * 0.5, 2, 0], [pen * 0.5 - 1.1, 3.1, -0.5], [pen - 1.9, 3.7, -0.8]], 0.12, [0x2e211b, 0x5a4034]);
    const masses: [number, number, number, number][] = [[pen, 4.4, 0, 1.9], [pen + 1.9, 3.9, 0.9, 1.4], [pen - 1.8, 4, -0.8, 1.45], [pen + 0.4, 4.1, -1.6, 1.3], [pen - 0.5, 3.8, 1.5, 1.25], [pen + 0.2, 5.5, 0.2, 1.2]];
    masses.forEach(([x, y, z, r], i) => feuillage(L, x, y, z, r, g + i, 0xe58fae, 0xffe3ec));
  },
  pin(L, q) {
    const g = q.x * 2.1 + q.z * 0.9;
    tronc(L, [[0, 0, 0], [0.5, 1.2, 0.1], [-0.2, 2.5, -0.1], [0.5, 3.6, 0.2], [0.2, 4.4, 0]], 0.2, [0x5a2f22, 0x9b5a3e]);
    const coussins: [number, number, number, number][] = [[1.5, 1.9, 0.3, 1.05], [-1.3, 2.7, -0.4, 1.1], [1.4, 3.4, -0.5, 0.95], [-0.9, 3.9, 0.6, 0.9], [0.3, 4.7, 0, 1.05]];
    coussins.forEach(([x, y, z, r], i) => {
      tronc(L, [[x * 0.15, y - 0.3, z * 0.15], [x * 0.7, y - 0.15, z * 0.7]], 0.08, [0x5a2f22, 0x9b5a3e]);
      feuillage(L, x, y, z, r, g + i, 0x1f4d36, 0x5f9e68, 0.42);
    });
  },
  erable(L, q) {
    const g = q.x * 1.3 + q.z * 2.9;
    tronc(L, [[0, 0, 0], [0.2, 1.1, 0], [-0.1, 2, 0.1], [0.1, 2.8, 0]], 0.15, [0x4a4038, 0x857565]);
    const masses: [number, number, number, number][] = [[0, 3.5, 0, 1.5], [1.4, 3, 0.4, 1.1], [-1.3, 3.1, -0.3, 1.15], [0.2, 2.9, 1.3, 1], [-0.2, 3.1, -1.3, 1]];
    masses.forEach(([x, y, z, r], i) => feuillage(L, x, y, z, r, g + i, i % 2 ? 0xb8321f : 0xc9461f, i % 2 ? 0xf2913c : 0xf06a3a, 0.6));
  },
  banc(L) {
    for (const z of [-0.18, 0, 0.18]) L.mettre(boite(1.6, 0.06, 0.14, 0.02), 0, 0.46, z, BOIS);
    for (const y of [0.72, 0.9]) L.mettre(boite(1.6, 0.12, 0.05, 0.02), 0, y, -0.28, BOIS);
    for (const x of [-0.65, 0.65]) { L.mettre(boite(0.08, 0.46, 0.5, 0.02), x, 0.23, 0, 0x3a3f46); L.mettre(boite(0.07, 0.55, 0.07, 0.02), x, 0.72, -0.3, 0x3a3f46); }
  },
};

/** Une boutique de la rue commerçante : cadre, auvent, comptoir garni, deux lanternes, enseigne sans écriture. */
function boutique(L: Lot, cadre: Teinte, auvent: Teinte, bord: number, sorte: number) {
  L.mettre(boite(4, 3.3, 3.2, 0.08), 0, 1.65, -0.15, PLATRE, { ombre: 1.2 });
  L.mettre(dur(3.4, 2.5, 0.5), 0, 1.4, 1.25, [0x1c130e, 0x3a2a1f]); // l'intérieur, dans l'ombre
  for (const k of [-1, 1]) L.mettre(boite(0.2, 3.3, 0.2, 0.04), k * 1.85, 1.65, 1.5, cadre);
  L.mettre(boite(3.9, 0.22, 0.22, 0.04), 0, 2.85, 1.5, cadre);
  L.mettre(boite(3.5, 0.95, 0.75, 0.06), 0, 0.5, 1.75, BOIS); // le comptoir
  // L'auvent de toile : il descend vers la rue, avec son bord clair.
  if (sorte === 2) for (let i = 0; i < 8; i++) L.mettre(dur(0.48, 0.06, 1.5), -1.68 + i * 0.48, 2.65, 2.15, i % 2 ? 0xffffff : auvent, { rx: 0.42 });
  else L.mettre(boite(3.9, 0.07, 1.5, 0.02), 0, 2.65, 2.15, auvent, { rx: 0.42 });
  if (sorte === 1) for (const x of [-1.2, 0, 1.2]) { L.mettre(dur(1.1, 0.75, 0.04), x, 2.35, 1.66, auvent); L.mettre(cyl(0.2, 0.2, 0.03, 14), x, 2.35, 1.69, bord, { rx: Math.PI / 2 }); } // le rideau à trois pans
  else for (let i = 0; i < 9; i++) L.mettre(boule(0.19, 0), -1.7 + i * 0.425, 2.33, 2.83, bord, { sy: 0.5, sz: 0.3 }); // le bord festonné
  // Les marchandises du comptoir.
  const vives = [0xf19bb8, 0xffffff, 0x8fcf7a, 0xf2c230, 0xe5394a, 0x7fc8f0];
  for (let i = 0; i < 9; i++) {
    const x = -1.5 + i * 0.375;
    if (sorte === 0) for (let k = 0; k < 3; k++) L.mettre(boule(0.085, 0), x, 1.06 + k * 0.15, 1.8, vives[k]); // boulettes de riz tricolores
    else if (sorte === 1) L.mettre(i % 3 === 0 ? cyl(0.02, 0.18, 0.3, 8) : boule(0.12, 0), x, 1.13, 1.8, i % 3 === 0 ? [0xc9302a, 0xf2c230] : vives[i % 6], i % 3 === 0 ? {} : { sy: 1.25 }); // éventails, chats, poupées
    else L.mettre(cyl(0.14, 0.14, 0.34, 8), x, 1.15, 1.8, [0xc79a55, 0xf2d79b]); // bocaux de galettes
  }
  poserToit(L, 4.1, 3.4, 0.95, 0.4, 0.22, 3.3, sorte === 1 ? [0x3a3431, 0x6a5f58] : TUILE, false);
  L.mettre(boite(2.4, 0.5, 0.1, 0.03), 0, 3.25, 1.75, sorte === 1 ? BOIS : [0xe6dcc4, 0xfbf5e4]); // l'enseigne, sans écriture
  L.mettre(dur(1.5, 0.09, 0.03), 0, 3.25, 1.81, sorte === 1 ? 0xf2c230 : 0x8a2a22);
  for (const k of [-1, 1]) lanterne(L, k * 1.45, 2.25, 2.05, 0.2, 0.42, sorte === 2 ? 0xf4ead0 : 0xd9342b, sorte === 2 ? 0x8a2a22 : 0x1c1c1c);
}

/** Dessine un décor du nouveau style dans le lot. */
export function dessiner(L: Lot, q: Pose) {
  L.placer(q.x, q.z, q.tour ?? 0, q.genre === 'bateau' ? 0 : 0);
  DESSINS[q.genre](L, q);
}

/** Un habitant de dessin animé : kimono, tête ronde, cheveux. */
export function habitant(couleur: number, cheveux: number): THREE.Group {
  const L = new Lot();
  const corps = [[0.34, 0], [0.4, 0.1], [0.36, 0.7], [0.27, 1.12], [0.2, 1.3], [0.0, 1.34]].map(([x, y]) => new THREE.Vector2(x, y));
  L.mettre(new THREE.LatheGeometry(corps, 14), 0, 0, 0, [new THREE.Color(couleur).multiplyScalar(0.7).getHex(), couleur]);
  L.mettre(cyl(0.385, 0.385, 0.16, 14), 0, 0.82, 0, [0x8a2a22, 0xd9463a]);
  L.mettre(boule(0.25, 2), 0, 1.55, 0, [0xe5b895, 0xffdcc0]);
  L.mettre(boule(0.27, 2), 0, 1.63, -0.05, cheveux, { sy: 0.8 });
  for (const k of [-1, 1]) { L.mettre(boule(0.035), k * 0.09, 1.57, 0.23, 0x1c1c1c); L.mettre(boite(0.14, 0.5, 0.2, 0.06), k * 0.4, 0.95, 0.03, [new THREE.Color(couleur).multiplyScalar(0.75).getHex(), couleur], { rz: k * 0.25 }); }
  const g = new THREE.Group(), f = L.finir();
  if (f.decor) g.add(f.decor);
  return g;
}
