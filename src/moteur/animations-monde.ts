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
