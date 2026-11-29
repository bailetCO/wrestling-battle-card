// Écran de chargement (29/11/2026) : posé dans index.html pour s'afficher avant le jeu. On le
// retire en fondu dès que le jeu est prêt, mais pas avant 1,5 seconde (le temps de le voir).
const DUREE_MINIMUM = 1500;

export function finirChargement() {
  const ecran = document.getElementById('chargement');
  if (!ecran) return;
  const reste = Math.max(0, DUREE_MINIMUM - performance.now());
  setTimeout(() => {
    ecran.classList.add('fini');
    setTimeout(() => ecran.remove(), 450);
  }, reste);
}
