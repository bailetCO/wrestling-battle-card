// Choix de la place du bouton 🐞 (Corentin, 02/12/2026) : sans affichage, testé dans tests/place-bouton.test.ts.
// Parmi les emplacements proposés, dans l'ordre de préférence : le premier qui ne touche aucun obstacle ;
// sinon celui qui en recouvre le moins (surface).

export interface Rect { x: number; y: number; w: number; h: number }

export const MARGE_PLACE = 4; // px d'air autour du bouton

export function recouvrement(a: Rect, b: Rect, marge = MARGE_PLACE): number {
  const l = Math.max(a.x - marge, b.x), r = Math.min(a.x + a.w + marge, b.x + b.w);
  const t = Math.max(a.y - marge, b.y), d = Math.min(a.y + a.h + marge, b.y + b.h);
  return l < r && t < d ? (r - l) * (d - t) : 0;
}

export function choisirPlace(candidats: Rect[], obstacles: Rect[]): number {
  let meilleur = 0, min = Infinity;
  candidats.forEach((c, i) => {
    const s = obstacles.reduce((t, o) => t + recouvrement(c, o), 0);
    if (s < min) { min = s; meilleur = i; }
  });
  return meilleur;
}
