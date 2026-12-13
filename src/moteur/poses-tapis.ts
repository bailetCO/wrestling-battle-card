// Les poses des deux lutteurs sur le tapis du combat au chrono (Corentin, 11/12/2026). Règles et calcul seulement : aucun
// affichage ici (la scène : src/monde/tapis.ts). Tout est écrit par code, en attendant les vraies scènes d'action :
// la garde, le déplacement, le départ d'une technique, le Second souffle, et un geste par famille pour l'action réussie.
// Chiffres : REGLES.combatChrono.ecran.

import { ACTIONS, REGLES } from './config';
import { phaseChrono, type EtatChrono, type Point } from './combat-chrono';
import type { Joueur } from './types';

const E = REGLES.combatChrono.ecran;

// La pose d'un lutteur : où il est, vers où il regarde (radians autour de la verticale), sa hauteur (mètres, négatif :
// il se baisse), sa bascule (positif : vers l'avant) et l'angle de chaque pièce.
export interface PoseTapis { x: number; z: number; cap: number; haut: number; penche: number; pieces: Record<string, number> }
interface Posture { haut: number; penche: number; pieces: Record<string, number> }

const melange = (a: Posture, b: Posture, k: number): Posture => {
  const pieces: Record<string, number> = {};
  for (const n of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[n] = (a.pieces[n] ?? 0) * (1 - k) + (b.pieces[n] ?? 0) * k;
  return { haut: a.haut * (1 - k) + b.haut * k, penche: a.penche * (1 - k) + b.penche * k, pieces };
};
const doux = (k: number): number => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
// Monte jusqu'au sommet du geste, puis revient : 0 au début et à la fin, 1 au sommet.
export const cloche = (t: number, sommet: number): number => (t <= sommet ? doux(t / sommet) : doux((1 - t) / (1 - sommet)));

/** La famille du geste joué pour l'action qui a réussi (null : rien ne se joue). */
export function familleJouee(e: EtatChrono): string | null {
  if (!e.joue || e.cinematique <= 0) return null;
  const a = e.joue.choix.action;
  return a === 'lutte' || a === 'souffle' ? null : ACTIONS[a].famille;
}

/**
 * Les poses des deux lutteurs à cet instant. `marche` : la phase du pas de chacun (radians), `bouge` : il se déplace.
 * Chacun regarde l'autre. Pendant l'action réussie : le geste de la famille pour le gagnant, la chute pour l'autre.
 */
export function posesTapis(e: EtatChrono, marche: [number, number] = [0, 0], bouge: [boolean, boolean] = [false, false]): [PoseTapis, PoseTapis] {
  const phase = phaseChrono(e), famille = familleJouee(e);
  const geste = famille ? E.gestes[famille] : null;
  const t = geste && e.joue && e.joue.duree > 0 ? 1 - e.cinematique / e.joue.duree : 0;
  const k = geste ? cloche(t, geste.sommet) : 0;
  return ([0, 1] as Joueur[]).map((j) => {
    const moi: Point = e.pos[j], lui: Point = e.pos[j === 0 ? 1 : 0];
    const cap = Math.atan2(lui.x - moi.x, lui.z - moi.z);
    let p: Posture = E.garde, avance = 0;
    if (e.souffle[j] > 0) p = E.souffle;
    else if (geste && e.joue) {
      if (e.joue.gagnant === j) { p = melange(E.garde, geste, k); avance = geste.avance * k; }
      else p = melange(E.garde, { haut: -0.25 * Math.abs(geste.chute), penche: -geste.chute, pieces: { brasGauche: 0.3, brasDroit: 0.3 } }, k);
    } else if (phase === 'fenetre' && e.echange!.attaquant === j) p = melange(E.garde, E.depart, doux(1 - e.echange!.reste / Math.max(0.3, e.echange!.duree) + 0.5));
    else if (bouge[j]) {
      const s = Math.sin(marche[j]) * E.marche.jambes;
      p = { ...p, pieces: { ...p.pieces, jambeGauche: (p.pieces.jambeGauche ?? 0) + s, jambeDroite: (p.pieces.jambeDroite ?? 0) - s } };
    }
    return { x: moi.x + Math.sin(cap) * avance, z: moi.z + Math.cos(cap) * avance, cap, haut: p.haut, penche: p.penche, pieces: p.pieces };
  }) as [PoseTapis, PoseTapis];
}

/** Le déplacement voulu par le joueur : le geste du doigt (pixels, depuis son point d'appui) → une vitesse sur le tapis.
 *  La caméra est fixe, de côté : à droite de l'écran = +x, vers le haut de l'écran = le fond du tapis (−z). */
export function vitesseDuDoigt(dx: number, dy: number): Point {
  const M = E.manette, n = Math.hypot(dx, dy);
  if (n < M.mortPx) return { x: 0, z: 0 };
  const v = (Math.min(n, M.rayonPx) / M.rayonPx) * REGLES.combatChrono.vitesse;
  return { x: (dx / n) * v, z: (dy / n) * v };
}
