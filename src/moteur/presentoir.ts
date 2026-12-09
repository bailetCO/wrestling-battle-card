// Le présentoir (Corentin, 10/12/2026) : la façon dont une section s'affiche dans le monde ouvert. Le monde
// s'assombrit, un seul élément est montré en grand au centre, ses voisins dépassent sur les côtés ; on glisse le
// doigt (ou on touche une flèche) pour passer au suivant. Aucune image ici : seulement les règles. Chiffres : REGLES.monde.presentoir.
import { REGLES } from './config';

/** Ce qu'on voit : l'élément du centre, et ses voisins (null au bout de la rangée). */
export interface VuePresentoir { rang: number; avant: number | null; apres: number | null }

export function vuePresentoir(rang: number, combien: number): VuePresentoir {
  const r = Math.min(Math.max(0, Math.round(rang)), Math.max(0, combien - 1));
  return { rang: r, avant: r > 0 ? r - 1 : null, apres: r < combien - 1 ? r + 1 : null };
}

/** Le doigt a glissé de `dx` pixels : vers la gauche on passe au suivant, vers la droite au précédent. Un petit
 * geste (moins que `seuilGlisse`) ne change rien ; au bout de la rangée, on ne va pas plus loin. */
export function glisserPresentoir(rang: number, dx: number, combien: number): number {
  const S = REGLES.monde.presentoir.seuilGlisse;
  const pas = dx <= -S ? 1 : dx >= S ? -1 : 0;
  return vuePresentoir(rang + pas, combien).rang;
}

/** Par quel élément commencer : le plus cher que le joueur peut s'offrir ; s'il ne peut rien acheter, le premier. */
export function rangDepartPresentoir(prix: readonly number[], pieces: number): number {
  let rang = 0, mieux = -1;
  prix.forEach((p, i) => { if (p <= pieces && p > mieux) { mieux = p; rang = i; } });
  return rang;
}

/** Le classeur (Corentin, 10/12/2026) : les mêmes éléments, rangés par pages de `colonnes × lignes` cartes qu'on
 * tourne. `debut` et `fin` : les éléments de la page (fin non comprise). Une page hors du classeur est ramenée au bord. */
export interface PageClasseur { page: number; pages: number; debut: number; fin: number; avant: number | null; apres: number | null }

export const cartesParPage = (): number => REGLES.monde.classeur.colonnes * REGLES.monde.classeur.lignes;

export function pageClasseur(page: number, combien: number): PageClasseur {
  const n = cartesParPage(), pages = Math.max(1, Math.ceil(combien / n));
  const p = Math.min(Math.max(0, Math.round(page)), pages - 1);
  return { page: p, pages, debut: p * n, fin: Math.min(combien, (p + 1) * n), avant: p > 0 ? p - 1 : null, apres: p < pages - 1 ? p + 1 : null };
}

/** La page du classeur où se trouve l'élément de ce rang (pour passer du ruban au classeur sans se perdre). */
export const pageDuRang = (rang: number, combien: number): number => pageClasseur(Math.floor(Math.max(0, rang) / cartesParPage()), combien).page;

/** Le doigt a glissé de `dx` pixels sur le classeur : on tourne la page (mêmes seuils que le présentoir). */
export function tournerClasseur(page: number, dx: number, combien: number): number {
  const S = REGLES.monde.presentoir.seuilGlisse;
  return pageClasseur(page + (dx <= -S ? 1 : dx >= S ? -1 : 0), combien).page;
}
