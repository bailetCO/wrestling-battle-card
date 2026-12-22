// Écran « Débloqué ! » (0.70.0, choix de Corentin) : quand une tuile du menu ou un mode s'ouvre, une
// animation plein écran l'annonce une seule fois, avec un bouton pour y aller.

import { nouveauxDeblocages, noterDeblocage, type Deblocage } from '../menu';
import { sauver } from '../collection';
import { jouer } from '../son';
import { echap, S } from './commun';
import { icone } from './icones';
import { ecranLibre, messageDuJeu } from '../accueil-unique';

// Annonce les déblocages en attente, l'un après l'autre. Rien si un autre écran par-dessus est ouvert
// (ouverture de booster, dialogue, fenêtre) : ce sera au prochain passage par le menu.
export function annoncerDeblocages(): boolean {
  if (!ecranLibre() || document.querySelector('.fenetre')) return false;
  const liste = nouveauxDeblocages(S.collection);
  if (!liste.length) return false;
  if (!messageDuJeu('deblocage')) return false; // WBC-10 : pendant l'ouverture, une seule fenêtre ; « Débloqué ! » attend le retour au menu
  montrer(liste, 0);
  return true;
}

function montrer(liste: Deblocage[], i: number) {
  const d = liste[i];
  noterDeblocage(S.collection, d.id);
  sauver(S.collection);
  jouer('gain');
  const el = document.createElement('div');
  el.className = 'revelation deblocage';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', `Débloqué : ${d.nom}`);
  el.tabIndex = -1;
  const reste = liste.length - i - 1;
  el.innerHTML = `
    <header class="rev-tete"><span>${liste.length > 1 ? `Nouveauté ${i + 1}/${liste.length}` : 'Nouveauté'}</span></header>
    <p class="onomato rouge deblocage-titre">DÉBLOQUÉ !</p>
    <div class="rev-scene"><div class="rev-carte rev-gain"><div class="rev-eclat" aria-hidden="true"></div>
      <div class="jeton jeton-objet">${icone(d.icone, 'jeton-ico')}<b>${echap(d.nom)}</b><span>${echap(d.texte)}</span></div></div></div>
    <div class="deblocage-boutons">
      <button class="principal" data-aller>Y aller</button>
      <button class="secondaire" data-suite>${reste ? 'Suivant' : 'Plus tard'}</button>
    </div>`;
  document.body.appendChild(el);
  const fermer = () => el.remove();
  el.querySelector('[data-aller]')!.addEventListener('click', () => {
    fermer(); // les suivants seront annoncés au prochain passage par le menu
    location.hash = d.lien;
  });
  el.querySelector('[data-suite]')!.addEventListener('click', () => {
    fermer();
    if (reste) montrer(liste, i + 1);
  });
  (el.querySelector('[data-aller]') as HTMLElement).focus();
}
