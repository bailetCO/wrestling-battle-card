// Menu glissant (Corentin, 06/12/2026) : une famille de cartes tient dans une bande qu'on fait glisser à gauche ou à
// droite, par pages de 2 rangées de 3 cartes, au lieu d'allonger la page. Flèches ‹ › et compteur « 2/8 » ; la
// page vue est gardée quand l'écran se redessine (choix d'une carte, fusion…).

export const CARTES_PAR_PAGE = 6;

// Découpe une liste en pages (la dernière peut être incomplète).
export function pages<T>(liste: T[], parPage = CARTES_PAR_PAGE): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < liste.length; i += parPage) res.push(liste.slice(i, i + parPage));
  return res;
}

const position = new Map<string, number>(); // clé de la bande -> page vue

// cle : nom unique de la bande (ex. « collection:Commune »). classe : classe de chaque page (grille des cartes).
export function glissant(cle: string, elements: string[], opts: { parPage?: number; classe?: string } = {}): string {
  const { parPage = CARTES_PAR_PAGE, classe = 'grille-mini miniatures' } = opts;
  const pp = pages(elements, parPage);
  if (pp.length <= 1) return `<div class="${classe}">${elements.join('')}</div>`;
  const cleH = cle.replace(/"/g, '&quot;');
  return `<div class="glissant" data-glissant="${cleH}">
    <div class="glissant-piste" tabindex="0" aria-label="Faire glisser pour voir la suite">${pp.map((p) => `<div class="glissant-page ${classe}">${p.join('')}</div>`).join('')}</div>
    <div class="glissant-nav"><button type="button" class="glissant-fleche" data-gl-prec aria-label="Page précédente">‹</button><span class="glissant-compte" aria-live="polite">1/${pp.length}</span><button type="button" class="glissant-fleche" data-gl-suiv aria-label="Page suivante">›</button></div>
  </div>`;
}

// Branche les flèches, le compteur et la mémoire de la page vue de chaque bande.
export function brancherGlissants(racine: ParentNode): void {
  racine.querySelectorAll<HTMLElement>('[data-glissant]').forEach((g) => {
    const cle = g.dataset.glissant!;
    const piste = g.querySelector<HTMLElement>('.glissant-piste')!;
    const n = piste.children.length;
    const compte = g.querySelector<HTMLElement>('.glissant-compte')!;
    const prec = g.querySelector<HTMLButtonElement>('[data-gl-prec]')!;
    const suiv = g.querySelector<HTMLButtonElement>('[data-gl-suiv]')!;
    const largeur = () => piste.clientWidth || 1;
    const pageVue = () => Math.max(0, Math.min(n - 1, Math.round(piste.scrollLeft / largeur())));
    const maj = () => {
      const p = pageVue();
      compte.textContent = `${p + 1}/${n}`;
      prec.disabled = p === 0;
      suiv.disabled = p === n - 1;
      position.set(cle, p);
      // La bande prend la hauteur de la page vue (pas celle de la plus haute) : pas de vide sous une page courte.
      const vue = piste.children[p] as HTMLElement | undefined;
      if (vue?.offsetHeight) piste.style.height = `${vue.offsetHeight}px`;
    };
    const aller = (p: number, doux = true) => piste.scrollTo({ left: p * largeur(), behavior: doux ? 'smooth' : 'auto' });
    prec.addEventListener('click', () => aller(pageVue() - 1));
    suiv.addEventListener('click', () => aller(pageVue() + 1));
    piste.addEventListener('scroll', maj, { passive: true });
    const p0 = Math.min(position.get(cle) ?? 0, n - 1);
    if (p0) aller(p0, false);
    maj();
    if (p0) requestAnimationFrame(() => { aller(p0, false); maj(); });
  });
}
