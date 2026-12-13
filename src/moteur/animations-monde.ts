// Les animations des personnages à squelette (Corentin, 12/12/2026) : quel mouvement jouer selon la vitesse, et à
// quelle cadence. Aucun affichage ici (src/monde/animations.ts joue les mouvements). Chiffres : REGLES.monde.animations.
import { REGLES } from './config';

export interface Mouvement { clip: string; cadence: number }

/**
 * Le mouvement d'un personnage qui se déplace à `vitesse` (mètres par seconde). À l'arrêt : l'attente, à cadence 1.
 * En dessous de `seuilCourse` : la marche ; au-dessus : la course. La cadence suit la vitesse (1 = la vitesse pour
 * laquelle le mouvement a été dessiné), sans sortir des bornes : ni pas au ralenti, ni jambes qui moulinent.
 */
export function mouvementDeplacement(vitesse: number): Mouvement {
  const A = REGLES.monde.animations;
  if (!(vitesse > 0)) return { clip: A.attente, cadence: 1 };
  const m = vitesse >= A.seuilCourse ? A.course : A.marche;
  return { clip: m.clip, cadence: Math.min(A.cadence[1], Math.max(A.cadence[0], vitesse / m.vitesse)) };
}

/** Les gestes d'un personnage : ce qu'il faisait à l'instant d'avant, et le geste en cours (jusqu'à `fin`, secondes). */
export interface EtatGestes { pres: boolean; parle: boolean; geste: string | null; fin: number; prochainSalut: number }
export const sansGeste = (): EtatGestes => ({ pres: false, parle: false, geste: null, fin: 0, prochainSalut: 0 });

/**
 * Les gestes à l'instant `t` (secondes). Le joueur arrive près de lui (`pres`) : il le salue de la main, une fois, puis
 * plus avant `salut.pause` secondes. Il `parle` (sa fenêtre est ouverte, ou il dit sa phrase) : le geste s'arrête.
 * Il finit de parler : il hoche la tête, une fois.
 */
export function gestesSuivants(e: EtatGestes, pres: boolean, parle: boolean, t: number): EtatGestes {
  const A = REGLES.monde.animations;
  let { geste, fin, prochainSalut } = e;
  if (geste && t >= fin) geste = null;
  if (parle) geste = null;
  else if (e.parle) { geste = A.hoche.clip; fin = t + A.hoche.duree; }
  else if (pres && !e.pres && t >= prochainSalut) { geste = A.salut.clip; fin = t + A.salut.duree; prochainSalut = t + A.salut.pause; }
  return { pres, parle, geste, fin, prochainSalut };
}

/** Le mouvement d'un personnage : il parle, il fait son geste, sinon il marche ou il attend. */
export function mouvementPersonnage(e: EtatGestes, vitesse: number): Mouvement {
  if (e.parle) return { clip: REGLES.monde.animations.parle, cadence: 1 };
  if (e.geste) return { clip: e.geste, cadence: 1 };
  return mouvementDeplacement(vitesse);
}
