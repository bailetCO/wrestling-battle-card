// Stand Yalouz (Corentin, 08/12/2026) : du 1er au 15 janvier 2027 inclus, les objets à la marque Yalouz, I et II, aux
// mêmes prix que le stand Nemea. Sans affichage ; règles dans src/moteur/stands.ts, chiffres dans REGLES.stands.
import { REGLES, STANDS, objetsDuStand, prixAuStand, refusStand, standOuvert } from '../moteur';
import type { Collection } from './collection';
import { gagnerObjet } from './objets';

export const STAND_YALOUZ = STANDS.yalouz;
// `apercu` : l'aperçu d'essai du monde ouvert montre le stand avant son ouverture, pour l'essayer.
const jourDuStand = (jour: string, apercu: boolean) => (apercu && jour < STAND_YALOUZ.debut ? STAND_YALOUZ.debut : jour);
export const standYalouzOuvert = (jour: string, apercu = false): boolean => standOuvert(STAND_YALOUZ, jourDuStand(jour, apercu));
export const objetsYalouz = (): string[] => objetsDuStand(STAND_YALOUZ);
export const prixObjetYalouz = (id: string): number | undefined => prixAuStand(STAND_YALOUZ, id);

// Achat au stand : null si c'est fait, sinon la raison.
export function acheterObjetYalouz(c: Collection, id: string, jour: string, apercu = false): string | null {
  const refus = refusStand(STAND_YALOUZ, jourDuStand(jour, apercu), id, c.dollars, c.objets[id] ?? 0, REGLES.objets.maxInventaire);
  if (refus) return refus;
  c.dollars -= prixObjetYalouz(id)!;
  gagnerObjet(c, id);
  return null;
}
