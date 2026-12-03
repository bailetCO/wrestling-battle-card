// Écran d'ouverture « STUDIO COCOACH » (02/12/2026, demande de Corentin, comme à l'ouverture des grands jeux
// mobiles) : le logo animé s'affiche dès l'ouverture (index.html), puis s'efface après REGLES.chargement.studioMs,
// ou tout de suite d'un appui. Le chargement du jeu continue derrière.

import { REGLES } from '../moteur';

export function finirStudio(delai = REGLES.chargement.studioMs) {
  const el = document.getElementById('studio');
  if (!el) return;
  // Le logo s'éteint vers le noir (0,2 s), un court instant de noir, puis l'écran disparaît d'un coup et laisse
  // voir le chargement (03/12/2026, comme Clash Royale : les deux écrans ne se mélangent pas).
  const fermer = () => {
    if (!el.isConnected || el.classList.contains('fini')) return;
    el.classList.add('fini');
    setTimeout(() => el.remove(), REGLES.chargement.studioFonduMs);
  };
  el.addEventListener('click', fermer);
  setTimeout(fermer, Math.max(0, delai - performance.now())); // compté depuis l'ouverture de la page
}
