// Mon lutteur, étape 6 (Corentin, 19/12/2026, QCM) : la piste de tout ce qui se gagne pour son lutteur, et la boutique de la
// semaine (les tenues pas encore gagnées, une par semaine, à acheter en pièces). Sans affichage : src/page/ecrans/lutteur.ts.
import { REGLES } from './config';
import type { ObjetCasier } from './casier';
import type { EtatTenues, Tenue } from './tenues';

const L = REGLES.primeTime.lutteur;

export interface ElementPiste { id: string; type: 'tenue' | 'skin' | 'nation' | 'celebration'; nom: string; condition: string; gagne: boolean }

/** La piste : les tenues, les personnes réelles, puis les célébrations (offertes), avec ce qui est gagné. */
export function pisteLutteur(objets: readonly ObjetCasier[]): { elements: ElementPiste[]; gagnes: number; total: number } {
  const elements: ElementPiste[] = [
    ...objets.map((o) => ({ id: o.id, type: o.type, nom: o.nom, condition: o.condition || L.piste.offerte, gagne: o.etat !== 'bloque' })),
    ...L.celebrations.map((c) => ({ id: `celebration-${c.id}`, type: 'celebration' as const, nom: c.nom, condition: L.piste.offerte, gagne: true })),
  ];
  return { elements, gagnes: elements.filter((e) => e.gagne).length, total: elements.length };
}

/** Un nombre stable tiré du nom de la semaine (« 2026-S51 ») : la même tenue toute la semaine, une autre la suivante. */
const rangSemaine = (semaine: string) => [...semaine].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100_003, 7);

/** La tenue en vente cette semaine : une des tenues pas encore gagnées qui ont un prix ; null s'il n'y en a plus. */
export function tenueDeLaSemaine(semaine: string, tenues: EtatTenues): { tenue: Tenue; prix: number } | null {
  const P = L.prixTenues;
  const enVente = REGLES.tenues.liste.filter((t) => !tenues.debloquees.includes(t) && (P[t] ?? 0) > 0);
  if (!enVente.length) return null;
  const tenue = enVente[rangSemaine(semaine) % enVente.length];
  return { tenue, prix: P[tenue]! };
}

/** L'achat de la tenue de la semaine : la nouvelle sauvegarde des tenues et des pièces, ou la raison du refus. */
export function acheterTenueSemaine(semaine: string, tenues: EtatTenues, pieces: number): { tenues: EtatTenues; pieces: number; tenue: Tenue } | string {
  const offre = tenueDeLaSemaine(semaine, tenues);
  if (!offre) return L.boutiqueSemaine.rien;
  if (pieces < offre.prix) return L.boutiqueSemaine.manque.replace('{n}', String(offre.prix - pieces));
  const debloquees = REGLES.tenues.liste.filter((t) => tenues.debloquees.includes(t) || t === offre.tenue);
  return { tenues: { ...tenues, debloquees }, pieces: pieces - offre.prix, tenue: offre.tenue };
}

/** Le dimanche qui finit la semaine du jour donné (« 2026-12-20 » pour le samedi 19). */
export function finDeSemaine(jour: string): string {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}
