// Combat engagé (01/12/2026, demande de Corentin) : une fois le combat lancé (adversaire trouvé, ami
// dans la salle, ou « Combattre » en solo), le joueur choisit sa carte en REGLES.chrono.choixCarte
// secondes. Aucun bouton ne fait sortir (plus de barre d'onglets ni de flèche « retour ») sauf
// « Abandonner ». Le bouton retour du téléphone redessine l'écran du choix.

import { REGLES } from '../../moteur';
import { carteParDefaut, type ModeCombat } from '../engagement';
import { arreterChrono, chrono } from './chrono';
import { S } from './commun';

export function engager(mode: ModeCombat, rendu: () => void) {
  if (!S.engage || S.engage.mode !== mode) S.engage = { mode, fin: Date.now() + REGLES.chrono.choixCarte * 1000, rendu };
  else S.engage.rendu = rendu;
  document.body.classList.add('engage');
}

export function desengager() {
  S.engage = null;
  document.body.classList.remove('engage');
  arreterChrono();
}

// Chronomètre du choix de la carte : à zéro, la dernière carte jouée dans ce mode (ou une au hasard).
export function chronoChoixCarte(dispo: string[], jouer: (id: string) => void) {
  const e = S.engage;
  if (!e) return;
  chrono(`choix-${e.mode}-${e.fin}`, e.fin, 'Choisis ta carte', () => {
    if (S.engage !== e) return;
    const id = carteParDefaut(S.collection, e.mode, dispo);
    if (id) jouer(id);
  });
}
