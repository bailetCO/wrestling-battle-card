// Quitter un combat en cours (audit B5, 30/11/2026). Avant, le bouton retour du téléphone (ou un
// lien) faisait disparaître le combat contre l'ordinateur sans rien dire. Maintenant : une fenêtre
// « Quitter le combat ? ». En tournoi, quitter compte le duel comme perdu (comme « Abandonner »).
// Le rechargement de la page en tournoi est traité dans tournois.ts (duel compté perdu).
// Les combats en ligne ont leurs propres règles (salle, reprise) : rien ne change pour eux.

import { fermerFenetre, ouvrirFenetre } from './combat';
import { S } from './commun';
import { finCombatTournoi } from './tournois';

let adresseCombat = '';
let fenetreOuverte = false;

// Au début d'un combat : l'adresse où revenir si le joueur décide de rester.
export function noterDebutCombat() { adresseCombat = location.href; }

// Pas pour une partie d'essai des tutoriels courts (rien à perdre).
export const combatEnCours = () => !!S.partie && !S.partie.etat.termine && S.mode === 'solo' && !S.tuto && !S.essaiSolo && !!document.querySelector('main.combat');

// À appeler au début de chaque changement d'adresse : true si la sortie est retenue (fenêtre ouverte).
export function retenirSortie(): boolean {
  if (!combatEnCours() || !adresseCombat || location.href === adresseCombat) return false;
  const cible = location.hash || '#';
  history.pushState(null, '', adresseCombat); // on reste sur le combat tant que le joueur n'a pas choisi
  if (fenetreOuverte) return true;
  fenetreOuverte = true;
  const tournoi = S.enTournoi !== null;
  const f = ouvrirFenetre(`
    <h2>Quitter le combat ?</h2>
    <p>${tournoi ? 'En tournoi, quitter compte <b>ce duel comme perdu</b>.' : 'Le combat en cours sera perdu (rien n\'est compté).'}</p>
    <div class="fin-boutons"><button class="principal" data-rester>Continuer le combat</button><button class="lien" data-partir>Quitter</button></div>`, false);
  f.querySelector('[data-rester]')!.addEventListener('click', () => { fenetreOuverte = false; fermerFenetre(); });
  f.querySelector('[data-partir]')!.addEventListener('click', () => {
    fenetreOuverte = false;
    fermerFenetre();
    adresseCombat = '';
    if (tournoi) finCombatTournoi(true);
    else S.partie = null;
    location.hash = cible;
  });
  return true;
}

// Fermeture ou rechargement de la page en plein combat : le navigateur demande confirmation (quand il
// le permet ; sur iPhone, il ne demande pas toujours).
window.addEventListener('beforeunload', (ev) => {
  if (!combatEnCours()) return;
  ev.preventDefault();
  ev.returnValue = '';
});
