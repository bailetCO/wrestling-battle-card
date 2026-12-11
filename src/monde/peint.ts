// Les outils du style peint du monde (Corentin, 10/12/2026) : des formes modelées, peintes par sommets (dégradés,
// ombre peinte au pied des murs) et réunies en très peu de pièces, pour que le téléphone dessine un décor entier
// en quelques appels. Servent au monde du jeu (src/monde/style.ts) et à l'essai Tokyo (outils/essai-tokyo/).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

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
export const lisser = (g: THREE.BufferGeometry) => { const p = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, V.x, V.y, V.z); } return g; };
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
