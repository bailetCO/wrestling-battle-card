// Les stands d'événement (Corentin, 08/12/2026). Règles sans affichage ; chiffres dans REGLES.stands (config.ts).
// Un stand vend les objets de sa marque en pièces, du premier au dernier jour inclus. Plusieurs stands peuvent être
// ouverts en même temps (les événements se chevauchent) : les sponsors qui partent annoncent les nouveaux, et les
// nouveaux remercient les anciens.
import { REGLES } from './config';
import { TOUS_LES_OBJETS, lireObjet, type MarqueObjet } from './objets';

export interface Stand { marque: MarqueObjet; nom: string; debut: string; fin: string; prix: Record<number, number> }
export const STANDS = REGLES.stands as Record<string, Stand>;

/** Ouvert du premier au dernier jour, les deux compris (jours au format AAAA-MM-JJ). */
export const standOuvert = (s: Stand, jour: string): boolean => jour >= s.debut && jour <= s.fin;
/** Les stands ouverts ce jour-là, du plus ancien au plus récent. */
export const standsOuverts = (jour: string, stands: readonly Stand[] = Object.values(STANDS)): Stand[] =>
  stands.filter((s) => standOuvert(s, jour)).sort((a, b) => (a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0));

/** Les objets en vente : ceux de la marque dont le niveau a un prix. */
export const objetsDuStand = (s: Stand): string[] =>
  TOUS_LES_OBJETS.filter((id) => { const o = lireObjet(id); return o?.marque === s.marque && s.prix[o.niveau] !== undefined; });
export function prixAuStand(s: Stand, id: string): number | undefined {
  const o = lireObjet(id);
  return o?.marque === s.marque ? s.prix[o.niveau] : undefined;
}

/** Pourquoi l'achat est refusé, ou null. `possedes` : exemplaires déjà dans le sac ; `max` : le plafond du sac. */
export function refusStand(s: Stand, jour: string, id: string, pieces: number, possedes: number, max: number): string | null {
  if (!standOuvert(s, jour)) return `Le stand ${s.nom} est fermé.`;
  const prix = prixAuStand(s, id);
  if (prix === undefined) return 'Cet objet ne s’achète pas.';
  if (possedes >= max) return 'Tu en as déjà le maximum.';
  if (pieces < prix) return `Il te faut ${prix} pièces (tu as ${pieces} pièces).`;
  return null;
}

/** Entre stands ouverts le même jour : ceux qui ont ouvert avant `s` (les anciens : `s` les remercie) et ceux qui ont
 * ouvert après lui (les nouveaux : `s` les annonce). */
export function voisinsDuStand(s: Stand, jour: string, stands: readonly Stand[] = Object.values(STANDS)): { remercie: Stand[]; annonce: Stand[] } {
  const autres = standsOuverts(jour, stands).filter((x) => x.marque !== s.marque);
  return { remercie: autres.filter((x) => x.debut < s.debut), annonce: autres.filter((x) => x.debut > s.debut) };
}
