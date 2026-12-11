// La piste du Hall WBC sur l'Île principale (Corentin, 10/12/2026 ; règles : src/moteur/hall.ts ; chiffres :
// REGLES.hall.piste). Un clin d'œil à l'aéroport de Saint-Barth : une piste courte qui finit au bord de l'eau, un
// petit avion posé au début de la piste et un petit terminal, la borne « Hall WBC ». Provisoire, en formes simples
// (comme le bunker et les bateaux) en attendant les modèles 3D. Appelé par la scène (src/monde/scene.ts) pour les
// deux éléments de la piste ; rien d'autre de la scène n'est touché.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import type { Batiment } from '../moteur/monde';

/** Ce que la scène prête pour dessiner : la hauteur du sol, de quoi poser un volume et ses matières. */
export interface OutilsPiste {
  sol: number; // la hauteur où l'on marche (sans relief)
  haut: (x: number, z: number) => number; // le relief en un point
  ajouter: (o: THREE.Object3D) => void; // dans le décor du lieu (vidé au changement de lieu)
  mat: (couleur: number, rugosite?: number, lueur?: number) => THREE.Material;
}

const P = REGLES.hall.piste;
const COUL = { enrobe: 0x3b4252, marque: 0xf4f6fb, seuil: 0xe8b64c, blanc: 0xf4f6fb, nuit: 0x17396f, or: 0xe8b64c, turquoise: 0x3fe0d0, verre: 0x9fd6f0, pneu: 0x20242c, orange: 0xf2a33a };

export const estDeLaPiste = (id: string): boolean => id === P.avion.id || id === P.borne.id;

// Un ruban posé au sol le long de la piste, de `d1` à `d2` mètres du début, décalé de `t` mètres de l'axe, large de
// `l` mètres. Découpé en petits morceaux : il suit le relief et se courbe avec le monde en boule.
function ruban(o: OutilsPiste, d1: number, d2: number, t: number, l: number, couleur: number, y: number) {
  const long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), ux = (P.a.x - P.de.x) / long, uz = (P.a.z - P.de.z) / long;
  const n = Math.max(1, Math.ceil((d2 - d1) / 0.8)), pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const d = d1 + ((d2 - d1) * i) / n;
    for (const k of [-1, 1]) {
      const x = P.de.x + ux * d - uz * (t + (k * l) / 2), z = P.de.z + uz * d + ux * (t + (k * l) / 2);
      pos.push(x, o.sol + y + o.haut(x, z), z);
    }
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.9, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  o.ajouter(m);
}

// L'enrobé, la ligne d'axe en pointillés, les deux seuils (des « touches de piano ») et les bords.
function dessinerEnrobe(o: OutilsPiste) {
  const long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), L = P.large;
  ruban(o, -0.6, long + 0.6, 0, L + 0.5, COUL.enrobe, 0.06);
  for (const t of [-L / 2 + 0.12, L / 2 - 0.12]) ruban(o, 0, long, t, 0.12, COUL.marque, 0.075);
  for (let d = 3.2; d < long - 3.4; d += 2.2) ruban(o, d, d + 1.1, 0, 0.16, COUL.marque, 0.075);
  for (const d of [0.5, long - 2.1]) for (let k = -3; k <= 3; k++) ruban(o, d, d + 1.6, k * (L / 8), L / 16, COUL.marque, 0.075);
  ruban(o, long - 0.3, long - 0.1, 0, L, COUL.seuil, 0.075);
}

const boite = (o: OutilsPiste, parent: THREE.Object3D, l: number, h: number, p: number, couleur: number, x: number, y: number, z: number, lueur = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), o.mat(couleur, 0.7, lueur));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
};

// Le petit avion (à hélice, aile haute), blanc, bleu nuit et or, sans marque. Dans son repère : le nez vers +x.
function dessinerAvion(b: Batiment, o: OutilsPiste) {
  const g = new THREE.Group(), k = b.l / 3; // dessiné pour un avion de 3 m de rond au sol
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.3, 6, 12), o.mat(COUL.blanc, 0.5));
  fuselage.rotation.z = Math.PI / 2; fuselage.position.set(0, 0.95, 0); fuselage.castShadow = true;
  g.add(fuselage);
  boite(o, g, 2.6, 0.12, 0.86, COUL.nuit, -0.1, 0.92, 0); // la bande bleu nuit le long du fuselage
  boite(o, g, 0.7, 0.34, 0.8, COUL.verre, 0.55, 1.28, 0, 0.25); // le cockpit
  boite(o, g, 1.05, 0.1, 5.2, COUL.blanc, 0.25, 1.52, 0); // l'aile haute
  for (const z of [-2.45, 2.45]) boite(o, g, 1.05, 0.11, 0.3, COUL.or, 0.25, 1.52, z); // les bouts d'aile dorés
  for (const z of [-0.9, 0.9]) { const h = boite(o, g, 0.07, 0.62, 0.07, COUL.nuit, 0.3, 1.2, z); h.rotation.x = z > 0 ? 0.5 : -0.5; } // les haubans
  boite(o, g, 0.6, 0.08, 1.7, COUL.blanc, -1.5, 1.05, 0); // l'empennage
  const derive = boite(o, g, 0.62, 0.8, 0.09, COUL.nuit, -1.5, 1.42, 0); derive.rotation.z = 0.25;
  boite(o, g, 0.3, 0.2, 0.1, COUL.or, -1.58, 1.72, 0); // le liseré doré de la dérive
  const nez = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.42, 12), o.mat(COUL.or, 0.4));
  nez.rotation.z = -Math.PI / 2; nez.position.set(1.72, 0.95, 0); g.add(nez);
  const helice = boite(o, g, 0.05, 1.5, 0.14, COUL.pneu, 1.82, 0.95, 0); helice.rotation.x = 0.5;
  for (const z of [-0.62, 0.62]) { // le train : une jambe et une roue de chaque côté, la roulette de queue
    boite(o, g, 0.07, 0.55, 0.07, COUL.nuit, 0.35, 0.42, z);
    const roue = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), o.mat(COUL.pneu));
    roue.rotation.x = Math.PI / 2; roue.position.set(0.35, 0.2, z); roue.castShadow = true; g.add(roue);
  }
  const roulette = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10), o.mat(COUL.pneu));
  roulette.rotation.x = Math.PI / 2; roulette.position.set(-1.45, 0.1, 0); g.add(roulette);
  boite(o, g, 0.05, 0.5, 0.05, COUL.nuit, -1.45, 0.38, 0);
  g.scale.setScalar(k);
  g.position.set(b.x, o.sol + 0.07 + o.haut(b.x, b.z), b.z);
  g.rotation.y = -Math.atan2(P.a.z - P.de.z, P.a.x - P.de.x); // le nez vers le bout de la piste (côté mer)
  o.ajouter(g);
}

// La borne « Hall WBC » : un petit terminal bleu nuit, un auvent doré, un écran turquoise côté porte, et la manche à
// air plantée au bord de la piste.
function dessinerBorne(b: Batiment, o: OutilsPiste) {
  const g = new THREE.Group(), y0 = o.sol + o.haut(b.x, b.z);
  boite(o, g, b.l, b.h, b.p, COUL.nuit, 0, b.h / 2, 0);
  boite(o, g, b.l + 0.5, 0.16, b.p + 0.7, COUL.or, 0, b.h + 0.08, 0.1);
  boite(o, g, b.l * 0.7, 0.75, 0.06, COUL.turquoise, 0, b.h * 0.62, b.p / 2 + 0.04, 0.7); // l'écran des départs
  boite(o, g, b.l * 0.34, 0.9, 0.08, 0x0b1020, 0, 0.5, b.p / 2 + 0.05); // la porte du guichet
  for (const kx of [-1, 1]) boite(o, g, 0.1, b.h, 0.1, COUL.or, kx * (b.l / 2 + 0.15), b.h / 2, b.p / 2 + 0.3); // les deux poteaux de l'auvent
  g.position.set(b.x, y0, b.z);
  o.ajouter(g);
  // La manche à air : au bord de la piste, côté borne, vers le bout de piste.
  const long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), ux = (P.a.x - P.de.x) / long, uz = (P.a.z - P.de.z) / long;
  const cote = Math.sign(-(b.x - P.de.x) * uz + (b.z - P.de.z) * ux) || 1, d = long * 0.72, t = cote * (P.large / 2 + 1);
  const mx = P.de.x + ux * d - uz * t, mz = P.de.z + uz * d + ux * t, m = new THREE.Group();
  boite(o, m, 0.09, 2.6, 0.09, COUL.blanc, 0, 1.3, 0);
  for (let i = 0; i < 4; i++) boite(o, m, 0.34, 0.3 - i * 0.04, 0.3 - i * 0.04, i % 2 ? COUL.blanc : COUL.orange, 0.2 + i * 0.34, 2.45 - i * 0.05, 0);
  m.position.set(mx, o.sol + o.haut(mx, mz), mz);
  m.rotation.y = -Math.atan2(uz, ux);
  o.ajouter(m);
}

/** Dessine l'élément de la piste `b` : l'avion (avec l'enrobé et ses marques) ou la borne (avec la manche à air). */
/** `sansAvion` : l'avion a son modèle 3D (src/monde/decors3d.ts), on ne dessine que l'enrobé. */
export function dessinerPiste(b: Batiment, o: OutilsPiste, sansAvion = false): void {
  if (b.id === P.avion.id) { dessinerEnrobe(o); if (!sansAvion) dessinerAvion(b, o); }
  else if (b.id === P.borne.id) dessinerBorne(b, o);
}
