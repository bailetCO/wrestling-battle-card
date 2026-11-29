// L'arbitre lève le bras du vainqueur (28/11/2026) : le même dessin pour tous, seule la couleur des
// maillots change (rouge : le joueur, bleu : l'adversaire). Le vainqueur est toujours à gauche.


// Refonte v1 (étape 4, 29/11/2026) : l'arbitre peint, bras levé, manchette de la couleur du vainqueur
// (public/ui/arbitre/rouge.webp : le joueur ; bleu.webp : l'adversaire).
const IMAGES = import.meta.env?.BASE_URL ?? './';
export const imageArbitre = (cote: 'rouge' | 'bleu', classe = 'arbitre-img') =>
  `<img class="${classe}" src="${IMAGES}ui/arbitre/${cote}.webp" alt="L'arbitre lève le bras ${cote === 'rouge' ? 'rouge' : 'bleu'}" decoding="async">`;

export function dessinArbitre(gagnant: 'rouge' | 'bleu'): string {
  return imageArbitre(gagnant);
}

// Début de période : l'arbitre peint siffle le départ, main levée (29/11/2026, remplace le dessin en
// code). Il lève la main rouge aux périodes impaires, la main bleue aux périodes paires.
export function dessinLancement(periode: number): string {
  const cote = periode % 2 === 1 ? 'rouge' : 'bleu';
  return `<img class="arbitre-depart" src="${IMAGES}ui/arbitre/depart-${cote}.webp" alt="L'arbitre siffle le début de la période ${periode}" decoding="async">`;
}
