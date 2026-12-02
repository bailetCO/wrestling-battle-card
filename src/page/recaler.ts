// Barre du bas « détachée » sur iPhone (02/12/2026, signalé par Corentin) : au retour du menu de partage
// du téléphone, Safari (surtout le jeu installé sur l'écran d'accueil) peut garder une ancienne taille
// d'écran ; la barre d'onglets et les boutons fixés en bas restent alors au milieu de la page quand on
// défile. Le remède : forcer le navigateur à recalculer leur place (retirer puis remettre leur affichage).

const FIXES = '.barre-onglets, .barre-fixe';

export function recalerFixes() {
  requestAnimationFrame(() => {
    document.querySelectorAll<HTMLElement>(FIXES).forEach((el) => {
      const avant = el.style.display;
      el.style.display = 'none';
      void el.offsetHeight; // oblige le calcul de la page sans l'élément
      el.style.display = avant;
    });
    window.scrollTo(window.scrollX, window.scrollY);
  });
}

// Recale tout de suite, puis après l'animation de fermeture du menu de partage.
const recalerApres = () => { recalerFixes(); setTimeout(recalerFixes, 350); setTimeout(recalerFixes, 900); };

// Menu de partage du téléphone, avec recalage des éléments fixés en bas au retour (partagé ou fermé).
export async function partagerSysteme(donnees: ShareData): Promise<void> {
  try { await navigator.share(donnees); } finally { recalerApres(); }
}

// Aussi quand le jeu revient au premier plan (autre appli, menu de partage, clavier, rotation).
export function surveillerRecalage() {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') recalerApres(); });
  window.addEventListener('focus', recalerApres);
  window.addEventListener('pageshow', recalerApres);
  window.visualViewport?.addEventListener('resize', () => recalerFixes());
}
