// Aller à une section d'un écran (Corentin, 06/12/2026) : le titre de la section s'aligne juste sous la barre
// collée en haut (niveau, médailles, pièces), même si la page s'allonge encore après (Marché de Noël chargé
// plus tard, images). Le réalignement s'arrête dès que le joueur touche l'écran ou fait défiler lui-même.

// Hauteur cachée en haut de l'écran par les barres collées (position sticky ou fixed).
export function hauteurBarresHaut(avecRaccourcis = true): number {
  let bas = 0;
  for (const x of [8, innerWidth / 2, innerWidth - 8]) {
    for (const e of document.elementsFromPoint(x, 2)) {
      const p = getComputedStyle(e).position;
      if (p !== 'sticky' && p !== 'fixed') continue;
      const r = e.getBoundingClientRect();
      if (r.top <= 2 && r.bottom < innerHeight / 3) bas = Math.max(bas, r.bottom);
    }
  }
  // Barre de raccourcis collée sous la barre du haut (Boutique) : comptée même avant d'être collée, car elle le
  // sera une fois la page défilée jusqu'à la section.
  const sous = avecRaccourcis ? document.querySelector<HTMLElement>('[data-collant-sous]') : null;
  return bas + (sous?.offsetHeight ?? 0);
}

// Barre de raccourcis (Boutique, 06/12/2026) : se colle juste sous la barre du haut ; chaque bouton amène sa
// section (titre aligné sous les deux barres).
export function brancherRaccourcis(racine: ParentNode): void {
  const nav = racine.querySelector<HTMLElement>('[data-collant-sous]');
  if (!nav) return;
  // 12 px plus haut : la barre couvre le bas en fondu de la barre du haut (le texte ne passe plus entre les deux).
  nav.style.top = `${Math.max(0, hauteurBarresHaut(false) - 12)}px`;
  nav.querySelectorAll<HTMLButtonElement>('[data-aller]').forEach((b) => {
    b.hidden = !racine.querySelector(b.dataset.aller!); // partie absente aujourd'hui (ex. pas d'offre du jour)
    b.addEventListener('click', () => allerSection(b.dataset.aller!, 600));
  });
}

// Position à donner à la page pour que l'élément commence sous les barres (marge en px en plus).
export const positionCible = (hautElement: number, defilement: number, barres: number, marge = 8) =>
  Math.max(0, Math.round(hautElement + defilement - barres - marge));

export function allerSection(cible: string | (() => Element | null), duree = 1500): void {
  const trouver = typeof cible === 'string' ? () => document.querySelector(cible) : cible;
  let fini = false;
  const arreter = () => { fini = true; obs?.disconnect(); ['touchstart', 'wheel', 'keydown'].forEach((t) => removeEventListener(t, arreter)); };
  const aligner = () => {
    if (fini) return;
    const el = trouver();
    if (!el) return;
    window.scrollTo({ top: positionCible(el.getBoundingClientRect().top, window.scrollY, hauteurBarresHaut()) });
  };
  const obs = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => aligner());
  obs?.observe(document.body);
  ['touchstart', 'wheel', 'keydown'].forEach((t) => addEventListener(t, arreter, { passive: true }));
  requestAnimationFrame(() => { aligner(); requestAnimationFrame(aligner); });
  setTimeout(arreter, duree);
}

// Section demandée pour le prochain affichage d'un écran (ex. « Ouvrir le stand » : Boutique, Objets de lutteur).
let demandee: string | null = null;
export const demanderSection = (selecteur: string) => { demandee = selecteur; };
/** La partie demandée (et oubliée) : la boutique Prime Time en fait un onglet. */
export function prendreSectionDemandee(): string | null { const s = demandee; demandee = null; return s; }
export function allerSectionDemandee(): void {
  if (!demandee) return;
  const s = demandee;
  demandee = null;
  allerSection(s);
}
