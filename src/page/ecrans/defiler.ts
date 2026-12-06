// Aller à une section d'un écran (Corentin, 06/12/2026) : le titre de la section s'aligne juste sous la barre
// collée en haut (niveau, médailles, pièces), même si la page s'allonge encore après (Marché de Noël chargé
// plus tard, images). Le réalignement s'arrête dès que le joueur touche l'écran ou fait défiler lui-même.

// Hauteur cachée en haut de l'écran par les barres collées (position sticky ou fixed).
export function hauteurBarresHaut(): number {
  let bas = 0;
  for (const x of [8, innerWidth / 2, innerWidth - 8]) {
    for (const e of document.elementsFromPoint(x, 2)) {
      const p = getComputedStyle(e).position;
      if (p !== 'sticky' && p !== 'fixed') continue;
      const r = e.getBoundingClientRect();
      if (r.top <= 2 && r.bottom < innerHeight / 3) bas = Math.max(bas, r.bottom);
    }
  }
  return bas;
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
export function allerSectionDemandee(): void {
  if (!demandee) return;
  const s = demandee;
  demandee = null;
  allerSection(s);
}
