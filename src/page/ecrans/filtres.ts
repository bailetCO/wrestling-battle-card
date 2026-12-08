// Filtres du choix du lutteur avant un combat (28/11/2026) : rareté (niveau actuel de la carte, après
// fusion) et tri par puissance (calculée à l'avance par simulation : scripts/puissance.ts).
// Mêmes boutons sur tous les écrans de choix : Carrière, Entraînement, défis des créateurs, tournois,
// saison, combats en ligne et entre amis. Chaque lutteur de la liste porte data-niv, data-puis et
// data-ordre ; les filtres masquent ou réordonnent ces éléments, sans redessiner l'écran.

import { CHAMPIONS, LUTTEURS, NIVEAUX, SERIE_MARQUES, entreeBeach, type DefLutteur, type NiveauCarte } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { PUISSANCES } from '../puissances';
import { icone } from './icones';
import { SOURCES_PERSONNAGE } from '../personnage';

export type Tri = 'nation' | 'puissance';
// Gardés pendant la partie : en revenant sur un écran de choix, on retrouve ses filtres.
export const FILTRES: { rarete: NiveauCarte | 'toutes'; tri: Tri } = { rarete: 'toutes', tri: 'nation' };

// Puissance d'une carte à ce niveau (note sur 100), ou null si inconnue (lutteur de test).
// Une carte créateur reprend celle du Champion du Monde de sa nation (mêmes statistiques).
// Une carte Personnage (la mienne, celle d'un adversaire en ligne ou d'un membre de clan) reprend celle de
// sa commune d'origine, retrouvée par son style et ses chiffres (audit B7, 30/11/2026 : avant, « · »).
// Une carte Marques & Sponsors (05/12/2026) reprend celle de son modèle (mêmes statistiques et actions).
export function puissanceDe(def: DefLutteur, niveau: NiveauCarte): number | null {
  // Carte Beach : la puissance de sa carte modèle, à sa rareté (07/12/2026).
  const beach = entreeBeach(def.id);
  if (beach) return PUISSANCES[beach.modeles[def.rarete as NiveauCarte]]?.[def.rarete as NiveauCarte] ?? null;
  const id = def.id.startsWith('createur-') ? CHAMPIONS.find((c) => c.nation === def.nation)?.id ?? def.id
    : SERIE_MARQUES.find((m) => m.id === def.id)?.modele ?? def.id;
  const p = PUISSANCES[id]?.[niveau];
  if (p !== undefined) return p;
  const source = LUTTEURS.find((l) => l.id === SOURCES_PERSONNAGE[def.id]);
  return source ? PUISSANCES[source.id]?.[niveau] ?? null : null;
}

export const badgePuissance = (p: number | null) => (p === null ? '' : `<span class="badge-puissance" title="Puissance calculée par l'ordinateur : ${p} % de victoires en combats simulés">${icone('puissance')} ${p}</span>`);

// Attributs à poser sur chaque lutteur de la liste.
export const attrsFiltre = (def: DefLutteur, niveau: NiveauCarte, ordre: number) =>
  `data-filtre data-niv="${niveau}" data-puis="${puissanceDe(def, niveau) ?? -1}" data-ordre="${ordre}"`;

// La barre de filtres : seulement les raretés présentes dans la liste.
export function barreFiltres(niveaux: NiveauCarte[]): string {
  const presents = NIVEAUX.filter((n) => niveaux.includes(n));
  if (!presents.includes(FILTRES.rarete as NiveauCarte)) FILTRES.rarete = 'toutes';
  const puce = (v: string, texte: string, actif: boolean, attr: string) =>
    `<button class="puce${actif ? ' actif' : ''}" ${attr}="${v}" aria-pressed="${actif}">${texte}</button>`;
  const raretes = presents.length > 1
    ? `<div class="puces filtres-rarete" role="group" aria-label="Filtrer par rareté">${puce('toutes', 'Toutes', FILTRES.rarete === 'toutes', 'data-f-rarete')}${presents.map((n) => puce(n, n === 'champion' ? 'Champion' : NOM_RARETE[n], FILTRES.rarete === n, 'data-f-rarete')).join('')}</div>`
    : '';
  return `<div class="barre-filtres">
    ${raretes}
    <div class="puces filtres-tri" role="group" aria-label="Trier">${puce('nation', 'Par nation', FILTRES.tri === 'nation', 'data-f-tri')}${puce('puissance', '' + icone('puissance') + ' Les plus puissants d\'abord', FILTRES.tri === 'puissance', 'data-f-tri')}</div>
    <p class="note filtres-vide" hidden>Aucun lutteur de cette rareté.</p>
  </div>`;
}

// Applique les filtres aux lutteurs de `liste` (les enfants qui portent data-filtre).
export function appliquerFiltres(racine: ParentNode, liste: HTMLElement) {
  const elems = [...liste.querySelectorAll<HTMLElement>(':scope > [data-filtre]')];
  elems.sort((a, b) => FILTRES.tri === 'puissance'
    ? Number(b.dataset.puis) - Number(a.dataset.puis) || Number(a.dataset.ordre) - Number(b.dataset.ordre)
    : Number(a.dataset.ordre) - Number(b.dataset.ordre));
  let visibles = 0;
  for (const e of elems) {
    const ok = FILTRES.rarete === 'toutes' || e.dataset.niv === FILTRES.rarete;
    e.hidden = !ok;
    if (ok) visibles++;
    liste.appendChild(e);
  }
  const vide = racine.querySelector<HTMLElement>('.filtres-vide');
  if (vide) vide.hidden = visibles > 0;
  racine.querySelectorAll<HTMLElement>('[data-compte-filtre]').forEach((c) => { c.textContent = `${visibles} lutteur${visibles > 1 ? 's' : ''}`; });
  racine.querySelectorAll<HTMLButtonElement>('[data-f-rarete]').forEach((b) => { const a = b.dataset.fRarete === FILTRES.rarete; b.classList.toggle('actif', a); b.setAttribute('aria-pressed', String(a)); });
  racine.querySelectorAll<HTMLButtonElement>('[data-f-tri]').forEach((b) => { const a = b.dataset.fTri === FILTRES.tri; b.classList.toggle('actif', a); b.setAttribute('aria-pressed', String(a)); });
}

// `liste` absente (aucune carte à montrer, ex. Mon Club vide) : rien à brancher (audit B1, 30/11/2026 :
// avant, l'écran « Oups, un problème » s'affichait et les boutons de la page ne marchaient plus).
export function brancherFiltres(racine: ParentNode, liste: HTMLElement | null, apres?: () => void) {
  if (!liste) return;
  racine.querySelectorAll<HTMLButtonElement>('[data-f-rarete]').forEach((b) => b.addEventListener('click', () => {
    FILTRES.rarete = b.dataset.fRarete as NiveauCarte | 'toutes';
    appliquerFiltres(racine, liste); apres?.();
  }));
  racine.querySelectorAll<HTMLButtonElement>('[data-f-tri]').forEach((b) => b.addEventListener('click', () => {
    FILTRES.tri = b.dataset.fTri as Tri;
    appliquerFiltres(racine, liste); apres?.();
  }));
  appliquerFiltres(racine, liste);
}
