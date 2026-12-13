// Outils des tests du monde ouvert : savoir si l'on peut aller à pied d'un point à un autre sur une île.
import { bordDe, collisionner, decorDuLieu, type Batiment, type Lieu, type Position } from '../src/moteur/monde';

// Tous les endroits qu'on atteint à pied depuis `depuis` : on quadrille l'île (un point tous les `pas` mètres), un
// point est libre si rien ne repousse le joueur qui s'y tient (maisons, personnages, arbres, côte, cœur des
// sommets), et l'on avance de point libre en point libre. `sans` : les éléments absents (cachés par la page).
// Rend une fonction : ce point est-il atteint (un point libre visité à moins de `pres` mètres) ?
export function atteignables(lieu: Lieu, depuis: Position = lieu.depart, sans: readonly string[] = [], pas = 0.5): (p: Position, pres?: number) => boolean {
  const objets: Batiment[] = lieu.objets.filter((b) => !sans.includes(b.id)), bord = bordDe(lieu), decor = decorDuLieu(lieu);
  const libre = (i: number, j: number) => {
    const p = { x: i * pas, z: j * pas }, q = collisionner(p, objets, bord, decor);
    return Math.hypot(q.x - p.x, q.z - p.z) < 1e-6;
  };
  const cle = (i: number, j: number) => `${i},${j}`;
  const vus = new Set<string>(), file: [number, number][] = [];
  // Le départ : le point libre du quadrillage le plus proche.
  const i0 = Math.round(depuis.x / pas), j0 = Math.round(depuis.z / pas);
  for (let r = 0; r <= 3 && !file.length; r++) for (let di = -r; di <= r && !file.length; di++) for (let dj = -r; dj <= r; dj++) {
    if (libre(i0 + di, j0 + dj)) { file.push([i0 + di, j0 + dj]); vus.add(cle(i0 + di, j0 + dj)); break; }
  }
  while (file.length) {
    const [i, j] = file.pop()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = cle(i + di, j + dj);
      if (vus.has(k) || Math.abs(i + di) > 400 || Math.abs(j + dj) > 400 || !libre(i + di, j + dj)) continue;
      vus.add(k); file.push([i + di, j + dj]);
    }
  }
  return (p, pres = 0.8) => {
    const n = Math.ceil(pres / pas), ci = Math.round(p.x / pas), cj = Math.round(p.z / pas);
    for (let di = -n; di <= n; di++) for (let dj = -n; dj <= n; dj++) {
      if (vus.has(cle(ci + di, cj + dj)) && Math.hypot((ci + di) * pas - p.x, (cj + dj) * pas - p.z) <= pres) return true;
    }
    return false;
  };
}
