// La mer vivante (Corentin, 10/12/2026) : des bancs de poissons qui tournent près du rivage, des bulles qui
// remontent, et la vague qui va et vient sur le sable. Aucune image ici : seulement où ils sont et comment ils
// bougent. Tout est fixe d'une fois sur l'autre (pas de hasard : le rang de chaque élément décide). Chiffres : REGLES.monde.mer.
import { REGLES } from './config';
import { decalerContour, distanceRivage, limitePlage, type Terrain } from './relief';
import type { Position } from './monde';

export interface Banc { x: number; z: number; rayon: number; poissons: number; sens: 1 | -1; decalage: number }

// Un nombre entre 0 et 1, toujours le même pour un rang donné.
const fixe = (k: number, graine: number) => { const v = Math.sin(k * 127.1 + graine * 311.7) * 43758.5453; return v - Math.floor(v); };

// Des points répartis le long de la côte, à `large` mètres du bord de la terre (entre ses deux bornes), dans l'eau.
function pointsAuLarge(t: Terrain, combien: number, large: readonly [number, number], graine: number): Position[] {
  const out: Position[] = [];
  for (let k = 0; k < combien * 3 && out.length < combien; k++) {
    const d = large[0] + (large[1] - large[0]) * fixe(k, graine), c = decalerContour(t.contour, d);
    const [x, z] = c[Math.floor(fixe(k, graine + 1) * c.length) % c.length];
    // Un creux de la côte peut ramener le point trop près du bord : on ne le garde pas.
    if (-distanceRivage(t, x, z) < large[0] * 0.8) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < REGLES.monde.mer.ecart)) continue;
    out.push({ x, z });
  }
  return out;
}

/** Les bancs de poissons d'une île : dans l'eau, un peu plus loin que là où le joueur a pied, bien visibles depuis la plage. */
export function bancsDePoissons(t: Terrain): Banc[] {
  const M = REGLES.monde.mer;
  return pointsAuLarge(t, M.bancs, M.largeBancs, 1).map((p, k) => ({ ...p, rayon: M.rayonBanc * (0.8 + 0.4 * fixe(k, 7)), poissons: M.poissons, sens: k % 2 ? 1 : -1, decalage: fixe(k, 9) }));
}

/** Les sources de bulles d'une île : tout près de la plage. */
export function sourcesDeBulles(t: Terrain): Position[] {
  const M = REGLES.monde.mer;
  return pointsAuLarge(t, M.bulles, M.largeBulles, 3);
}

/** Où est un poisson de son banc à l'instant `s` (secondes) : il tourne en rond, le nez dans le sens de la nage. */
export function poissonDuBanc(b: Banc, rang: number, s: number): { x: number; z: number; angle: number; saut: number } {
  const M = REGLES.monde.mer;
  const a = b.sens * (s * M.vitesse) / b.rayon + (rang / b.poissons) * Math.PI * 2 + b.decalage * 6;
  const r = b.rayon * (0.75 + 0.25 * Math.sin(s * 0.7 + rang * 2.1));
  // De temps en temps, un poisson saute hors de l'eau : `saut` va de 0 à 1 puis revient à 0 (sinon 0).
  const cycle = (s / M.saut.toutes + b.decalage + rang / b.poissons) % 1, part = M.saut.duree / M.saut.toutes;
  const saut = rang === 0 && cycle < part ? Math.sin((cycle / part) * Math.PI) : 0;
  return { x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r, angle: Math.atan2(-Math.sin(a) * b.sens, Math.cos(a) * b.sens) + Math.PI / 2, saut };
}

/** Une bulle à l'instant `s` : elle grossit en remontant (`taille` de 0 à 1), puis éclate et recommence. */
export function bulle(rang: number, s: number): { taille: number; visible: number } {
  const M = REGLES.monde.mer;
  const cycle = (s / M.dureeBulle + fixe(rang, 5)) % 1;
  return { taille: cycle, visible: cycle < 0.85 ? Math.min(1, cycle * 4) : (1 - cycle) / 0.15 };
}

/** La vague sur le sable à l'instant `s` : sa distance au bord de la terre (elle monte sur le sable puis se retire)
 * et sa force (l'écume s'efface quand elle se retire). `phase` : un décalage le long de la côte (0 à 1). */
export function vague(s: number, phase = 0): { distance: number; force: number } {
  const V = REGLES.monde.mer.vague, P = REGLES.monde.relief.plage;
  const cycle = (s / V.periode + phase) % 1;
  const monte = cycle < V.montee ? cycle / V.montee : 1 - (cycle - V.montee) / (1 - V.montee); // 0 au large, 1 en haut du sable
  const doux = monte * monte * (3 - 2 * monte);
  return { distance: P.largeur + V.large - (V.large + V.surSable) * doux, force: cycle < V.montee ? 0.55 + 0.45 * doux : doux };
}

/** Jusqu'où le joueur a pied : rien de la mer vivante ne doit se trouver plus près (sauf la vague et les bulles). */
export const bordMarche = (): number => -limitePlage();

// ---------- L'eau vivante (audit 1B, 13/12/2026) : chiffres REGLES.monde.mer.eau ----------

/** La hauteur du sable au-dessus de la mer, à `d` mètres après le bord de la terre (négative : sous l'eau). */
export function niveauPlage(d: number): number {
  const P = REGLES.monde.relief.plage;
  return P.descente - (P.descente + P.fond) * Math.min(1, Math.max(0, d) / (P.largeur + P.eau));
}

/** Là où l'eau touche le sable : à tant de mètres après le bord de la terre. */
export function bordEau(): number {
  const P = REGLES.monde.relief.plage;
  return (P.descente * (P.largeur + P.eau)) / (P.descente + P.fond);
}

/** La longueur parcourue le long d'une côte fermée, à chacun de ses points (0 au premier) ; la dernière valeur est le
 *  tour complet. Sert à poser le motif de l'écume sans qu'il s'étire. */
export function longueursCote(points: readonly (readonly [number, number])[]): number[] {
  const out = [0];
  for (let i = 1; i <= points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i % points.length];
    out.push(out[i - 1] + Math.hypot(bx - ax, bz - az));
  }
  return out;
}

/** L'éclat du chemin de soleil sur la mer : seulement quand le soleil est bas (heure dorée), et jamais la nuit. */
export function refletSoleil(soleil: boolean, dore: number, lumiere: number): number {
  if (!soleil) return 0;
  const b = (v: number) => Math.min(1, Math.max(0, v));
  return REGLES.monde.mer.eau.soleil.force * b(dore) * b(lumiere);
}
