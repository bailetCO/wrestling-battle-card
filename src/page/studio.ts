// Écran d'ouverture « STUDIO COCOACH » (02/12/2026, demande de Corentin, comme à l'ouverture des grands jeux
// mobiles) : le logo animé s'affiche dès l'ouverture (index.html), puis s'efface après REGLES.chargement.studioMs,
// ou tout de suite d'un appui. Le chargement du jeu continue derrière.

import { REGLES } from '../moteur';

export function finirStudio(delai = REGLES.chargement.studioMs) {
  const el = document.getElementById('studio');
  if (!el) return;
  const fermer = () => {
    if (!el.isConnected || el.classList.contains('fini')) return;
    el.classList.add('fini');
    setTimeout(() => el.remove(), 500);
  };
  el.addEventListener('click', fermer);
  setTimeout(fermer, Math.max(0, delai - performance.now())); // compté depuis l'ouverture de la page
}
