// La garde pour rire (Corentin, 10/12/2026) : un personnage sans combat fait semblant de vouloir lutter après une
// action du joueur. Les règles (qui, quand, combien de temps, à quel rythme) sont dans src/moteur/suite-action.ts ;
// ici, seulement à quoi ressemble la pose. Aucun code d'affichage : la scène applique ces angles (src/monde/scene.ts).
//
// Six pièces rigides : rien ne plie. La garde est rendue par le buste un peu penché, les deux bras levés devant lui,
// un poing plus haut que l'autre, une jambe devant et l'autre derrière (une petite fente), et la tête rentrée. Quand
// `fente` change de signe, il change de jambe avant et de poing haut ; `saut` le fait sautiller sur place.
import type { PosePantin } from '../moteur/action-monde';
import type { InstantSemblant } from '../moteur/suite-action';

/** Les angles de la garde, à pleine force (radians ; positif : vers l'avant). */
export const GARDE_SEMBLANT = { penche: 0.16, tete: -0.14, bras: 1.3, poing: 0.32, jambe: 0.4 };

/** La pose du pantin à un instant de la garde pour rire. */
export function poseSemblant(i: InstantSemblant, G = GARDE_SEMBLANT): PosePantin {
  const f = i.force;
  return { haut: i.saut, penche: G.penche * f, pieces: {
    tete: G.tete * f,
    brasGauche: G.bras * f + G.poing * i.fente, brasDroit: G.bras * f - G.poing * i.fente,
    jambeGauche: G.jambe * i.fente, jambeDroite: -G.jambe * i.fente,
  } };
}
