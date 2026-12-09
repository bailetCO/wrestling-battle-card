// Le relief des îles (Corentin, 09/12/2026) : chaque île a une forme (son contour, inspiré d'une île des Caraïbes),
// des collines où l'on marche (le sol monte et redescend) et des sommets à contourner (on monte sur leurs pentes,
// mais leur cœur est infranchissable). Aucune image ici : seulement les règles. Chiffres : REGLES.monde.relief.
import { REGLES } from './config';
import type { Position } from './monde';

// Une bosse : une ellipse centrée en (x, z), de demi-largeurs rx (est-ouest) et rz (nord-sud).
export interface Bosse { type: 'colline' | 'sommet'; nom: string; x: number; z: number; rx: number; rz: number }
// Le terrain d'une île : son contour (une suite de points, x vers l'est, z vers le sud) et ses bosses.
export interface Terrain { contour: readonly (readonly [number, number])[]; reliefs: readonly Bosse[] }

// Écart d'un point au centre d'une bosse : 0 au centre, 1 sur son bord, plus de 1 dehors.
function ecart(b: Bosse, x: number, z: number): number {
  return Math.hypot((x - b.x) / b.rx, (z - b.z) / b.rz);
}

// La hauteur du sol en un point : 0 sur le plat, jusqu'à `colline` ou `sommet` au centre d'une bosse, en pente
// douce (pas de marche). Là où deux bosses se touchent, on garde la plus haute.
export function hauteurSol(t: Terrain | null | undefined, x: number, z: number): number {
  if (!t) return 0;
  const R = REGLES.monde.relief;
  let h = 0;
  for (const b of t.reliefs) {
    const d = ecart(b, x, z);
    if (d >= 1) continue;
    const pente = (1 - d * d) ** 2; // 1 au centre, 0 au bord, sans cassure
    h = Math.max(h, (b.type === 'sommet' ? R.sommet : R.colline) * pente);
  }
  return h;
}

// Le point est-il sur la terre (à l'intérieur du contour) ?
export function surTerre(t: Terrain, x: number, z: number): boolean {
  const c = t.contour;
  let dedans = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const [xi, zi] = c[i], [xj, zj] = c[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) dedans = !dedans;
  }
  return dedans;
}

// Le point du rivage le plus proche, et sa distance.
function rivageProche(t: Terrain, x: number, z: number): { x: number; z: number; d: number } {
  const c = t.contour;
  let m = { x: c[0][0], z: c[0][1], d: Infinity };
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const [ax, az] = c[j], [bx, bz] = c[i];
    const ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz;
    const k = l2 === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / l2));
    const px = ax + ux * k, pz = az + uz * k, d = Math.hypot(x - px, z - pz);
    if (d < m.d) m = { x: px, z: pz, d };
  }
  return m;
}

// La distance au rivage : positive sur la terre, négative dans l'eau.
export function distanceRivage(t: Terrain, x: number, z: number): number {
  const d = rivageProche(t, x, z).d;
  return surTerre(t, x, z) ? d : -d;
}

// Le centre de l'île (la moyenne des points du contour) : un point sûr vers lequel revenir.
export function centreTerrain(t: Terrain): Position {
  let x = 0, z = 0;
  for (const [px, pz] of t.contour) { x += px; z += pz; }
  return { x: x / t.contour.length, z: z / t.contour.length };
}

// Garde un point sur la terre, à `marge` du rivage au moins : trop près du bord ou dans l'eau, il est ramené
// vers l'intérieur (on glisse le long de la côte).
export function resterSurTerrain(t: Terrain, p: Position, marge: number = REGLES.monde.margeBord): Position {
  let { x, z } = p;
  for (let tour = 0; tour < 4; tour++) {
    const r = rivageProche(t, x, z), dedans = surTerre(t, x, z);
    if (dedans && r.d >= marge - 1e-6) return { x, z };
    // La direction « vers l'intérieur » : du rivage vers le point si on est sur terre, l'inverse dans l'eau.
    let nx = x - r.x, nz = z - r.z, n = Math.hypot(nx, nz);
    if (n < 1e-9) { const c = centreTerrain(t); nx = c.x - r.x; nz = c.z - r.z; n = Math.hypot(nx, nz) || 1; }
    else if (!dedans) { nx = -nx; nz = -nz; }
    x = r.x + (nx / n) * marge; z = r.z + (nz / n) * marge;
  }
  if (distanceRivage(t, x, z) >= marge - 0.02) return { x, z };
  // Une pointe très étroite (pas la place de tenir à la marge) : on revient pas à pas vers le centre.
  const c = centreTerrain(t);
  for (let k = 1; k <= 60; k++) {
    const qx = x + ((c.x - x) * k) / 60, qz = z + ((c.z - z) * k) / 60;
    if (distanceRivage(t, qx, qz) >= marge) return { x: qx, z: qz };
  }
  return c;
}

// Les sommets se contournent : leur cœur (une part `coeurSommet` de l'ellipse) repousse le personnage (un disque
// de rayon r), qui glisse le long. Les collines, elles, se traversent.
export function contournerSommets(t: Terrain, p: Position, r: number = REGLES.monde.rayonPerso): Position {
  const k = REGLES.monde.relief.coeurSommet;
  let { x, z } = p;
  for (const b of t.reliefs) {
    if (b.type !== 'sommet') continue;
    const rx = b.rx * k + r, rz = b.rz * k + r;
    const dx = (x - b.x) / rx, dz = (z - b.z) / rz, d = Math.hypot(dx, dz);
    if (d >= 1) continue;
    if (d === 0) { z = b.z + rz; continue; }
    x = b.x + (dx / d) * rx; z = b.z + (dz / d) * rz;
  }
  return { x, z };
}

// Un point est-il dans le cœur d'un sommet (là où rien ne se pose et où personne ne marche) ?
export function dansSommet(t: Terrain, x: number, z: number, marge = 0): boolean {
  const k = REGLES.monde.relief.coeurSommet;
  return t.reliefs.some((b) => b.type === 'sommet' && Math.hypot((x - b.x) / (b.rx * k + marge), (z - b.z) / (b.rz * k + marge)) < 1);
}

// Tout ensemble : le personnage contourne les sommets, puis reste sur la terre.
export function tenirSurTerrain(t: Terrain, p: Position): Position {
  return resterSurTerrain(t, contournerSommets(t, p));
}
