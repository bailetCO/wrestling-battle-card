// Menu glissant (Corentin, 06/12/2026) : une famille de cartes tient dans une bande qu'on fait glisser à gauche ou à
// droite, par pages de 2 rangées de 3 cartes, au lieu d'allonger la page. Flèches ‹ › et compteur « 2/8 » ; la
// page vue est gardée quand l'écran se redessine (choix d'une carte, fusion…).

export const CARTES_PAR_PAGE = 6;
// Prime Time (Corentin, 18/12/2026) : l'écran est couché ; une page de cartes fait 2 rangées de 6 (12 cartes), qu'on fait
// glisser de côté. Le monde du mode histoire et le Hall gardent les pages de 6 (Or & Émail, téléphone debout).
export const CARTES_PAR_PAGE_PT = 12;
const enPrimeTime = () => typeof document !== 'undefined' && !document.body.classList.contains('dans-monde') && !document.body.classList.contains('dans-hall');

// Découpe une liste en pages (la dernière peut être incomplète).
export function pages<T>(liste: T[], parPage = CARTES_PAR_PAGE): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < liste.length; i += parPage) res.push(liste.slice(i, i + parPage));
  return res;
}

const position = new Map<string, number>(); // clé de la bande -> page vue

// cle : nom unique de la bande (ex. « collection:Commune »). classe : classe de chaque page (grille des cartes).
// depart : page montrée la première fois (ex. la quête en cours) ; ensuite, la dernière page vue est gardée.
// balise : 'ol' ou 'ul' quand les éléments sont des <li> (Histoire, Pass Lutteur, Règles).
export function glissant(cle: string, elements: string[], opts: { parPage?: number; classe?: string; depart?: number; balise?: 'div' | 'ol' | 'ul' } = {}): string {
  const { classe = 'grille-mini miniatures', depart = 0, balise = 'div' } = opts;
  const parPage = opts.parPage ?? (classe === 'grille-mini miniatures' && enPrimeTime() ? CARTES_PAR_PAGE_PT : CARTES_PAR_PAGE);
  const pp = pages(elements, parPage);
  if (pp.length <= 1) return `<${balise} class="${classe}">${elements.join('')}</${balise}>`;
  const cleH = cle.replace(/"/g, '&quot;');
  const d = Math.max(0, Math.min(pp.length - 1, Math.floor(depart)));
  return `<div class="glissant" data-glissant="${cleH}" data-gl-depart="${d}">
    <div class="glissant-piste" tabindex="0" aria-label="Faire glisser pour voir la suite">${pp.map((p) => `<${balise} class="glissant-page ${classe}">${p.join('')}</${balise}>`).join('')}</div>
    <div class="glissant-nav"><button type="button" class="glissant-fleche" data-gl-prec aria-label="Page précédente">‹</button><span class="glissant-compte" aria-live="polite">${d + 1}/${pp.length}</span><button type="button" class="glissant-fleche" data-gl-suiv aria-label="Page suivante">›</button></div>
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
    // Une page qui change de taille (images chargées, bloc « Toutes les règles » ouvert) : la bande suit.
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(() => { if (!piste.isConnected) { obs.disconnect(); return; } const v = piste.children[pageVue()] as HTMLElement | undefined; if (v?.offsetHeight) piste.style.height = `${v.offsetHeight}px`; });
      for (const page of Array.from(piste.children)) obs.observe(page);
    }
    const p0 = Math.min(position.get(cle) ?? Number(g.dataset.glDepart ?? 0), n - 1);
    if (p0) aller(p0, false);
    maj();
    if (p0) requestAnimationFrame(() => { aller(p0, false); maj(); });
  });
}
