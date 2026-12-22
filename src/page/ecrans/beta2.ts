// Lancement de la bêta 2.0 (Corentin, 13/12/2026) : le message montré une seule fois à un joueur existant, à son
// retour, une fois son avancée du monde remise au début (lancerBeta2, src/page/collection.ts). Texte : ANNONCE_BETA2.

import { ANNONCE_BETA2 } from '../../moteur';
import { sauver } from '../collection';
import { ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { ecranLibre, fenetreAccueil } from '../accueil-unique';

const REPERE = 'beta2-annonce';

/** Le message attend-il ce joueur ? (un pseudo, et le repère pas encore posé) */
export const annonceBeta2Attendue = (): boolean => !!S.collection.coach && !S.collection.scenesVues.includes(REPERE);

/** Montre le message s'il attend et que rien d'autre n'est à l'écran (fenêtre, dialogue, combat). Vu = noté. */
export function annoncerBeta2(): void {
  if (!annonceBeta2Attendue() || typeof document === 'undefined') return;
  // WBC-10 : un écran vraiment libre (« Rafraîchir » compris), et la seule fenêtre d'accueil de cette ouverture (sinon : la prochaine).
  if (!ecranLibre() || S.partie || S.engage) { setTimeout(annoncerBeta2, 1500); return; }
  if (!fenetreAccueil('beta2')) return;
  S.collection.scenesVues.unshift(REPERE); // en tête : la sauvegarde garde les 200 premières scènes
  sauver(S.collection);
  ouvrirFenetre(`
    <h2>${echap(ANNONCE_BETA2.titre)}</h2>
    <p>${echap(ANNONCE_BETA2.texte)}</p>
    <div class="fin-boutons"><button class="principal" data-fermer>${echap(ANNONCE_BETA2.bouton)}</button></div>`, true).classList.add('annonce-beta2');
}
