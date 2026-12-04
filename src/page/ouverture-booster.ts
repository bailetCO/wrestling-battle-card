// Ouverture d'un booster (audit visuel du 04/12/2026, étape 3), sans affichage :
// - la déchirure du sachet suit le doigt ; au-delà de REGLES.collection.dechirureBooster, le sachet s'ouvre ;
// - les cartes d'un booster sont révélées de la moins rare à la plus rare (la plus rare en dernier),
//   les cartes secrètes (Darius, Cocoach) tout à la fin.
import { CARTES_SPECIALES, REGLES, trouverLutteur, type Rarete } from '../moteur';

// Part de la largeur parcourue par le doigt depuis le début du glissé (0 à 1), dans un sens ou dans l'autre.
export function progresDechirure(depart: number, x: number, largeur: number): number {
  if (largeur <= 0) return 0;
  return Math.max(0, Math.min(1, Math.abs(x - depart) / largeur));
}
export const sachetDechire = (progres: number) => progres >= REGLES.collection.dechirureBooster;

const RANG: Record<Rarete, number> = { commune: 0, rare: 1, epique: 2, legendaire: 3, champion: 4 };
export function rangRevelation(id: string): number {
  if (CARTES_SPECIALES.some((l) => l.id === id)) return 9;
  try { return RANG[trouverLutteur(id).rarete] ?? 0; } catch { return 0; }
}
// Trie sans changer l'ordre des cartes de même rang.
export function ordreRevelation<T extends { id: string }>(cartes: T[]): T[] {
  return cartes.map((c, i) => ({ c, i, r: rangRevelation(c.id) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.c);
}
