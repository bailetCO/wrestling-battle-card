// Les personnages du Nexus WBC (Corentin, 17/12/2026) : Darius, qui présente le Nexus, et les coachs en ligne qui se promènent
// sur la place et défient chacun dans son mode. Règles sans affichage ; chiffres et textes : REGLES.hall.online.nexus.
import { REGLES } from './config';

const N = REGLES.hall.online.nexus, P = N.promeneurs;
export type Promeneur = (typeof P.liste)[number];

export const promeneur = (id: string): Promeneur | undefined => P.liste.find((p) => p.id === id);
/** Les arrêts de la visite de Darius. */
export const VISITE_NEXUS = N.darius.visite;

/** Ce que la sauvegarde retient : par coach, le jour de la dernière prime gagnée (AAAA-MM-JJ). */
export type PrimesNexus = Record<string, string>;

/** Un combat contre un coach se termine : la prime du jour (`gain` pièces) si c'est la première victoire du jour contre lui. */
export function primeNexus(etat: PrimesNexus | undefined, id: string, jour: string, gagne: boolean): { etat: PrimesNexus; pieces: number } {
  const e = etat ?? {};
  if (!gagne || !promeneur(id) || e[id] === jour) return { etat: e, pieces: 0 };
  return { etat: { ...e, [id]: jour }, pieces: P.gain };
}
/** La phrase du coach à la fin du combat. */
export function phraseFin(id: string, gagne: boolean, pieces: number): string {
  const p = promeneur(id);
  if (!gagne) return P.perdu;
  return pieces ? P.gagne.replace('{n}', String(pieces)) : P.dejaGagne.replace('{nom}', p?.nom ?? '');
}

/** Relit ce que la sauvegarde contient (un coach inconnu est gardé : une version plus récente le connaît). */
export function lirePrimesNexus(x: unknown): PrimesNexus | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
  return Object.fromEntries(Object.entries(x as Record<string, unknown>).slice(0, 30).filter(([, v]) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)).map(([k, v]) => [k.slice(0, 40), v as string]));
}
