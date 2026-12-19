// L'aide « Conseils du coach » de l'Entraînement (Corentin, 19/12/2026) : au combat de cartes, l'action que jouerait l'ordinateur
// « Fort » à la place du joueur, surlignée sur son bouton. Le même conseil pendant tout le tour (hasard tiré du numéro du tour),
// pour qu'il ne change pas à chaque affichage. Sans affichage : le bouton est surligné par src/page/ecrans/combat.ts.
import { creerHasard } from './hasard';
import { choixOrdinateur } from './ia';
import type { Choix, EtatCombat, Joueur } from './types';

export function conseilDuCoach(etat: EtatCombat, j: Joueur): Choix {
  return choixOrdinateur(etat, j, creerHasard(1000 + etat.tourGlobal * 7 + j), 'fort');
}
