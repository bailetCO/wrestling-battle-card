// Le mode histoire en chemin (maquette, Corentin, 19/12/2026) : les quêtes d'une page sur deux colonnes, reliées par une
// flèche qui serpente de bas en haut (ligne du bas de gauche à droite, la suivante de droite à gauche…), de la première
// quête à la dernière. Règles sans affichage ; chiffres : REGLES.primeTime.histoire.
import { REGLES } from './config';

export type Fleche = 'droite' | 'gauche' | 'haut' | null;
export interface PlaceChemin { ligne: number; colonne: 0 | 1; fleche: Fleche }

/** La place de la quête `k` sur sa page (0 = la première de la page) : ligne comptée depuis le haut de la grille, colonne,
 *  et la flèche qui part de cette case vers la quête suivante (null : la dernière de la page, ou de l'histoire). */
export function placeChemin(k: number, surPage: number): PlaceChemin {
  const P = REGLES.primeTime.histoire, lignes = Math.ceil(P.parPage / 2);
  const r = Math.floor(k / 2), aller = r % 2 === 0; // les lignes paires vont vers la droite, les impaires vers la gauche
  const colonne = (aller ? k % 2 : 1 - (k % 2)) as 0 | 1;
  const dernier = k === surPage - 1;
  const fleche: Fleche = dernier ? null : k % 2 === 0 ? (aller ? 'droite' : 'gauche') : 'haut';
  return { ligne: lignes - r, colonne, fleche };
}

/** La page qui contient la quête `etape` (0 = la première de l'histoire). */
export const pageDeQuete = (etape: number): number => Math.floor(Math.max(0, etape) / REGLES.primeTime.histoire.parPage);
/** Le nombre de pages pour `total` quêtes. */
export const nbPagesHistoire = (total: number): number => Math.max(1, Math.ceil(total / REGLES.primeTime.histoire.parPage));
