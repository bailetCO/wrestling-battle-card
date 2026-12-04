// Murs de texte (audit visuel du 04/12/2026, choix de Corentin) : sous un titre, une seule ligne courte et les
// chiffres en pastilles ; le texte complet d'avant reste disponible derrière un bouton rond « ? », qui l'ouvre
// dans une fenêtre. Utilisé par Fusion, Combat (Carrière, Entraînement, En ligne), Combat classé, Tournois et
// Mode histoire.


const AIDES = new Map<string, { titre: string; html: string }>();
let branche = false;

// Bouton « ? » : `html` est le texte complet (déjà sûr), montré dans une fenêtre au toucher.
export function boutonAide(cle: string, titre: string, html: string): string {
  AIDES.set(cle, { titre, html });
  if (!branche && typeof document !== 'undefined') {
    branche = true;
    document.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement | null)?.closest?.<HTMLButtonElement>('[data-aide]');
      const a = b ? AIDES.get(b.dataset.aide!) : undefined;
      if (!a) return;
      ev.preventDefault();
      void import('./combat').then(({ ouvrirFenetre }) => ouvrirFenetre(`<div class="aide-fenetre"><h2>${a.titre}</h2>${a.html}<div class="fin-boutons"><button class="principal" data-fermer>Compris</button></div></div>`, true));
    });
  }
  return `<button type="button" class="aide-rond" data-aide="${cle}" aria-label="En savoir plus : ${titre}">?</button>`;
}

// Pastilles de chiffres : « Victoire +25 », « Rare · 5 cartes · 10 pièces »… (`texte` déjà sûr).
export type TonPastille = 'or' | 'vert' | 'rouge' | 'bleu' | 'violet';
export const pastilles = (l: ({ texte: string; ton?: TonPastille } | false | null | undefined)[]) =>
  `<ul class="pastilles-info">${l.filter((x): x is { texte: string; ton?: TonPastille } => !!x).map((x) => `<li class="${x.ton ? `pi-${x.ton}` : ''}">${x.texte}</li>`).join('')}</ul>`;

// Titre de bloc avec son bouton « ? » à droite.
export const titreBloc = (titre: string, aide = '') => `<h2 class="titre-aide">${titre}${aide}</h2>`;
