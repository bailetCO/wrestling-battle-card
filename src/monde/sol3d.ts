// Le dessin des détails du sol (Corentin, 11/12/2026 ; règles : src/moteur/sol-monde.ts). Chaque sorte de détail est
// dessinée en série (une série par forme et par zone), pour rester fluide sur téléphone. Formes simples à facettes,
// provisoires : elles laisseront la place aux modèles 3D (src/monde/modeles/decors/) quand ils seront là.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { DetailSol, TypeSol } from '../moteur/sol-monde';

type Forme = { geo: THREE.BufferGeometry; couleur: number; place: THREE.Matrix4 };
const M = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
// Des formes très légères (peu de triangles) : il y en a des centaines à l'écran.
const brin = new THREE.ConeGeometry(0.05, 1, 3, 1, true), boule = new THREE.OctahedronGeometry(0.5, 0), grosse = new THREE.IcosahedronGeometry(0.5, 0), caillou = new THREE.OctahedronGeometry(0.5, 0), cone = new THREE.ConeGeometry(0.5, 1, 5, 1, true);
const VERTS = [0x5fa35a, 0x3f7d4c, 0x7fb35e], DORE = 0xa9a85a;

// Les formes d'un détail, dans son repère (posé au sol, à l'origine).
function formes(type: TypeSol | 'buisson', v: number): Forme[] {
  if (type === 'herbe') { // une touffe : quelques brins penchés
    const h = [0.35, 0.22, 0.55][v % 3], c = v % 3 === 2 ? DORE : VERTS[v % 3], n = v % 3 === 1 ? 7 : 5, f: Forme[] = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, e = v % 3 === 1 ? 0.2 : 0.11; f.push({ geo: brin, couleur: i % 2 ? c : VERTS[(v + 1) % 3], place: M(Math.sin(a) * e, h * (0.42 + (i % 3) * 0.05), Math.cos(a) * e, 1, h * (0.85 + (i % 3) * 0.12), 1, 0, Math.cos(a) * 0.3, -Math.sin(a) * 0.3) }); }
    return f;
  }
  if (type === 'fleur') {
    const c = [0xf2c94c, 0xe8638c, 0xf4f1e6][v % 3], f: Forme[] = [];
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + v, h = 0.16 + i * 0.05; f.push({ geo: brin, couleur: VERTS[1], place: M(Math.sin(a) * 0.1, h / 2, Math.cos(a) * 0.1, 0.6, h, 0.6) }, { geo: boule, couleur: c, place: M(Math.sin(a) * 0.1, h + 0.03, Math.cos(a) * 0.1, 0.11, 0.07, 0.11) }); }
    return f;
  }
  if (type === 'bord') return [{ geo: boule, couleur: VERTS[v % 2 ? 0 : 1], place: M(0, 0.02, 0, 0.9, 0.1, 0.42) }, { geo: boule, couleur: VERTS[0], place: M(0.28, 0.02, 0.1, 0.5, 0.08, 0.3, 0.5) }, { geo: brin, couleur: VERTS[2], place: M(-0.2, 0.09, 0.05, 1, 0.2, 1) }];
  if (type === 'terre') return [{ geo: boule, couleur: 0xc4ad82, place: M(0, 0.005, 0, 1.2, 0.05, 0.8) }, { geo: boule, couleur: 0xcdb991, place: M(0.35, 0.006, 0.2, 0.7, 0.05, 0.55, 0.7) }];
  if (type === 'galet') return [{ geo: caillou, couleur: 0xb7bcc4, place: M(0, 0.05, 0, 0.3, 0.12, 0.24) }, { geo: caillou, couleur: 0x9aa1ab, place: M(0.22, 0.04, 0.1, 0.2, 0.09, 0.17, 1) }, { geo: caillou, couleur: 0xd3d6da, place: M(-0.14, 0.035, 0.18, 0.15, 0.07, 0.13, 2) }];
  if (type === 'bois') return [{ geo: new THREE.CylinderGeometry(0.06, 0.08, 0.9, 5), couleur: 0xb9ab95, place: M(0, 0.07, 0, 1, 1, 1, 0, 0, Math.PI / 2) }, { geo: new THREE.CylinderGeometry(0.03, 0.045, 0.35, 4), couleur: 0xa89a84, place: M(0.15, 0.13, 0.08, 1, 1, 1, 0.6, 0, 1) }];
  if (type === 'caillou') return [{ geo: caillou, couleur: 0xa8a196, place: M(0, 0.05, 0, 0.24, 0.1, 0.19) }, { geo: caillou, couleur: 0xc9c1b0, place: M(0.2, 0.04, 0.08, 0.16, 0.08, 0.13, 1) }, { geo: caillou, couleur: 0x8f8a80, place: M(-0.1, 0.03, 0.19, 0.12, 0.06, 0.1, 2) }];
  if (type === 'pousse') { // une petite plante basse : quatre feuilles qui partent du centre, un peu relevées
    const f: Forme[] = [];
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.3; f.push({ geo: boule, couleur: i % 2 ? 0x6fb05a : 0x4f9a4a, place: M(Math.sin(a) * 0.1, 0.05, Math.cos(a) * 0.1, 0.08, 0.025, 0.2, a, -0.35) }); }
    return f;
  }
  if (type === 'coco') return [{ geo: boule, couleur: 0x6b4a2e, place: M(0, 0.11, 0, 0.26, 0.24, 0.26) }];
  if (type === 'coquillage') {
    if (v % 4 === 3) { const f: Forme[] = [{ geo: boule, couleur: 0xf08a3c, place: M(0, 0.025, 0, 0.12, 0.05, 0.12) }]; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; f.push({ geo: cone, couleur: 0xf08a3c, place: M(Math.sin(a) * 0.1, 0.02, Math.cos(a) * 0.1, 0.08, 0.16, 0.04, a, Math.PI / 2) }); } return f; } // l'étoile de mer
    const c = [0xf3c7c0, 0xf4ecd8, 0xd9c4a3][v % 3];
    return v % 3 === 1 ? [{ geo: cone, couleur: c, place: M(0, 0.03, 0, 0.26, 0.24, 0.06, 0, Math.PI / 2) }] : [{ geo: cone, couleur: c, place: M(0, 0.06, 0, v % 3 === 0 ? 0.2 : 0.12, v % 3 === 0 ? 0.3 : 0.16, v % 3 === 0 ? 0.16 : 0.12, 0, 0, Math.PI / 2.4) }];
  }
  if (type === 'palme') { // une palme tombée : la nervure et ses folioles, à plat, un peu bombée
    const c = v % 2 ? 0xb89a4e : 0x4f9a4a, long = v % 2 ? 1.3 : 1.6, f: Forme[] = [{ geo: brin, couleur: v % 2 ? 0x8a6a3a : 0x3f7d4c, place: M(0, 0.05, 0, 0.8, long, 0.8, 0, Math.PI / 2) }];
    for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const d = (i / 5 - 0.5) * long * 0.8; f.push({ geo: boule, couleur: c, place: M(k * 0.2, 0.05 + (1 - Math.abs(i - 2.5) / 2.5) * 0.05, d, 0.42, 0.03, 0.16, k * 0.5) }); }
    return f;
  }
  // un buisson : trois boules à facettes, deux verts, parfois des fleurs
  const f: Forme[] = [{ geo: grosse, couleur: VERTS[1], place: M(0, 0.4, 0, 1.15, 0.85, 1.1) }, { geo: grosse, couleur: VERTS[0], place: M(0.32, 0.55, 0.12, 0.7, 0.6, 0.7, 0.8) }, { geo: grosse, couleur: 0x4a8f50, place: M(-0.3, 0.32, -0.15, 0.75, 0.6, 0.8, 1.7) }];
  if (v % 3 === 1) for (let i = 0; i < 4; i++) { const a = i * 1.7; f.push({ geo: boule, couleur: 0xe0344a, place: M(Math.sin(a) * 0.45, 0.6 + (i % 2) * 0.15, Math.cos(a) * 0.45, 0.14, 0.12, 0.14) }); }
  return f;
}

export interface OutilsSol { y: (x: number, z: number) => number; ajouter: (o: THREE.Object3D) => void; mat: (couleur: number, rugosite?: number) => THREE.Material; zone: (x: number, z: number) => string;
  /** Le modèle 3D d'un détail (sa pièce, recentrée), s'il existe ; sinon la forme simple est dessinée. */
  piece?: (type: string, variante: number) => Promise<THREE.Object3D> | null;
  /** Faux quand le lieu a changé pendant la lecture d'un modèle : on ne pose plus rien. */
  encore?: () => boolean }
/** Dessine les détails du sol (et les buissons du décor), en séries. */
export function dessinerSol(details: readonly (Omit<DetailSol, 'type'> & { type: TypeSol | 'buisson' })[], o: OutilsSol): void {
  const groupes = new Map<string, typeof details[number][]>();
  for (const d of details) { const cle = `${d.type}|${d.variante}|${o.zone(d.x, d.z)}`; groupes.set(cle, [...(groupes.get(cle) ?? []), d]); }
  const HAUT = new THREE.Vector3(0, 1, 0), fondues = new Map<string, Promise<THREE.BufferGeometry>>();
  const matiere = (o.mat(0xffffff, 0.95) as THREE.MeshStandardMaterial).clone(); // une seule matière : la couleur est dans chaque forme
  matiere.vertexColors = true; matiere.side = THREE.DoubleSide; // les brins sont des cônes ouverts
  for (const [cle, liste] of groupes) {
    const [type, v] = cle.split('|'), id = `${type}|${v}`;
    if (!fondues.has(id)) { // le modèle 3D s'il est là, sinon la forme simple
      const simple = () => fondre(formes(type as TypeSol, Number(v))), lu = o.piece?.(type, Number(v));
      fondues.set(id, lu ? lu.then(fondreModele).catch(simple) : Promise.resolve(simple()));
    }
    void fondues.get(id)!.then((geo) => {
      if (o.encore && !o.encore()) return;
      const serie = new THREE.InstancedMesh(geo, matiere, liste.length), pose = new THREE.Matrix4(), q = new THREE.Quaternion();
      liste.forEach((d, i) => { pose.compose(new THREE.Vector3(d.x, o.y(d.x, d.z), d.z), q.setFromAxisAngle(HAUT, d.angle), new THREE.Vector3(d.echelle, d.echelle, d.echelle)); serie.setMatrixAt(i, pose); });
      serie.instanceMatrix.needsUpdate = true; serie.computeBoundingSphere();
      serie.castShadow = type === 'buisson'; serie.receiveShadow = true;
      o.ajouter(serie);
    });
  }
}

// Une pièce de modèle 3D fondue en une seule forme : chaque morceau garde la couleur de sa matière.
function fondreModele(piece: THREE.Object3D): THREE.BufferGeometry {
  piece.updateMatrixWorld(true);
  const morceaux: THREE.BufferGeometry[] = [];
  piece.traverse((x) => {
    const m = x as THREE.Mesh;
    if (!m.isMesh) return;
    const brut = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), g = new THREE.BufferGeometry();
    g.setAttribute('position', brut.getAttribute('position').clone());
    g.applyMatrix4(m.matrixWorld);
    const c = ((Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial).color ?? new THREE.Color(0x888888), n = g.getAttribute('position').count, t = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { t[i * 3] = c.r; t[i * 3 + 1] = c.g; t[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(t, 3));
    morceaux.push(g);
  });
  if (!morceaux.length) throw new Error('pièce vide');
  const tout = mergeGeometries(morceaux);
  tout.computeVertexNormals();
  return tout;
}

// Toutes les formes d'un détail fondues en une seule (chaque forme garde sa couleur) : une série par détail, pas par forme.
function fondre(f: Forme[]): THREE.BufferGeometry {
  const morceaux = f.map((x) => {
    const g = x.geo.index ? x.geo.toNonIndexed() : x.geo.clone();
    g.applyMatrix4(x.place); g.deleteAttribute('uv');
    const c = new THREE.Color(x.couleur), n = g.getAttribute('position').count, t = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { t[i * 3] = c.r; t[i * 3 + 1] = c.g; t[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(t, 3));
    return g;
  });
  const tout = mergeGeometries(morceaux);
  tout.computeVertexNormals();
  return tout;
}
