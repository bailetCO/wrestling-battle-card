// Toto, le meilleur ami de Coco (Corentin, 10/12/2026). Règles sans affichage ; chiffres et textes : REGLES.toto.
// Chaque semaine, il se cache sur UNE île (une île ouverte au joueur, différente d'une semaine à l'autre), avec une
// affaire « empruntée » à Coco. Le joueur le trouve trois fois, sur la même île :
//   1re fois : il raconte son emprunt, puis file se cacher ailleurs sur l'île ;
//   2e fois  : Coco est furax, « c'est la fin des haricots », il file encore ;
//   3e fois  : il défie le joueur. Battu, il laisse tomber l'affaire de Coco en s'enfuyant (le joueur la gagne) ;
//              vainqueur, il la rend à Coco (le joueur reçoit un petit lot de consolation).
// Un seul duel par semaine. L'affaire change chaque semaine (même niveau) ; la première est la paire de chaussures.
import { REGLES } from './config';
import type { Niveau } from './ia';
import { semaineDe } from './maman-coco';

const T = REGLES.toto;
/** `semaine` : le lundi de la semaine ; `ile` : où il se cache ; `depart` : sa première cachette ; `rencontres` :
 * combien de fois le joueur l'a trouvé (0 à 2 : ensuite c'est le duel) ; `fini` : le duel de la semaine est joué. */
export interface EtatToto { semaine: string; ile: string; depart: number; rencontres: number; fini: boolean }

const ILES: readonly string[] = T.iles;
const numero = (semaine: string) => Math.floor(Date.parse(`${semaine}T12:00:00Z`) / (7 * 86_400_000));
const entier = (x: unknown) => (typeof x === 'number' && x > 0 ? Math.floor(x) : 0);

/** L'identifiant de sa cachette n° `k` sur une île (un personnage des lieux du monde). */
export const idToto = (ile: string, k: number): string => `toto-${ile}-${k}`;
/** Toutes ses cachettes, sur toutes les îles. */
export const persosToto = (): string[] => ILES.flatMap((ile) => Array.from({ length: T.cachettes }, (_, k) => idToto(ile, k)));
export const estToto = (perso: string): boolean => persosToto().includes(perso);

/** L'île de la semaine : les îles ouvertes au joueur, à tour de rôle. */
export function ileToto(semaine: string, ouvert: (ile: string) => boolean): string {
  const ouvertes = ILES.filter(ouvert);
  return ouvertes.length ? ouvertes[numero(semaine) % ouvertes.length] : ILES[0];
}
/** L'affaire de Coco qu'il a empruntée cette semaine (un objet de lutteur) : différente chaque semaine. */
export const objetToto = (semaine: string): string => `nemea-${T.objets[numero(semaine) % T.objets.length]}-${niveauObjetToto(semaine)}`;
/** Son niveau : le niveau courant, et le niveau rare une semaine sur `rareToutesLes` (Corentin, 10/12/2026). */
export const niveauObjetToto = (semaine: string): number => (numero(semaine) % T.rareToutesLes === T.rareToutesLes - 1 ? T.objetNiveauRare : T.objetNiveau);
/** Son nom dans l'histoire (« les chaussures de Coco »). */
export const nomAffaireToto = (semaine: string): string => T.noms[T.objets[numero(semaine) % T.objets.length]];

/** Lecture d'une sauvegarde. */
export function lireToto(x: unknown): EtatToto | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const o = x as Record<string, unknown>;
  if (typeof o.semaine !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(o.semaine) || typeof o.ile !== 'string' || !ILES.includes(o.ile)) return undefined;
  return { semaine: o.semaine, ile: o.ile, depart: entier(o.depart) % T.cachettes, rencontres: Math.min(T.cachettes - 1, entier(o.rencontres)), fini: o.fini === true };
}

/** Une nouvelle semaine ? Il repart de zéro, sur l'île de la semaine. Sinon rien ne change. */
export function majToto(e: EtatToto | undefined, jour: string, ouvert: (ile: string) => boolean): EtatToto {
  const semaine = semaineDe(jour);
  if (e?.semaine === semaine) return e;
  return { semaine, ile: ileToto(semaine, ouvert), depart: numero(semaine) % T.cachettes, rencontres: 0, fini: false };
}

/** Là où il se cache (null : le duel de la semaine est joué, il est parti). */
export const totoPresent = (e: EtatToto | undefined): string | null => (e && !e.fini ? idToto(e.ile, (e.depart + e.rencontres) % T.cachettes) : null);
/** Ses cachettes à ne pas montrer : toutes, sauf celle où il est. */
export const totoACacher = (e: EtatToto | undefined): string[] => persosToto().filter((p) => p !== totoPresent(e));

/** Le défie-t-il (troisième rencontre) ? */
export const totoDefie = (e: EtatToto | undefined): boolean => !!e && !e.fini && e.rencontres >= T.cachettes - 1;
/** Ce qu'il dit quand on le trouve. */
export function texteToto(e: EtatToto): string {
  const affaire = nomAffaireToto(e.semaine);
  return (totoDefie(e) ? T.textes.defi : T.textes.rencontres[Math.min(e.rencontres, T.textes.rencontres.length - 1)]).replaceAll('{affaire}', affaire);
}
/** Il file se cacher ailleurs sur l'île (première et deuxième rencontres). null à la troisième : c'est le duel. */
export function fuiteToto(e: EtatToto | undefined): EtatToto | null {
  if (!e || e.fini || totoDefie(e)) return null;
  return { ...e, rencontres: e.rencontres + 1 };
}

export interface DefiToto { carte: string; niveau: Niveau; grade: number }
export const defiToto = (): DefiToto => ({ carte: T.duel.carte, niveau: T.duel.niveau, grade: T.duel.grade });

/**
 * Fin du duel : gagné, il laisse tomber l'affaire de Coco (`objet`) ; perdu, il la rend à Coco et le joueur reçoit
 * `pieces` de consolation. Dans les deux cas, c'est fini pour la semaine. Sans duel en cours : rien.
 */
export function finToto(e: EtatToto | undefined, gagne: boolean): { etat: EtatToto | undefined; objet: string | null; pieces: number; texte: string } {
  if (!e || !totoDefie(e)) return { etat: e, objet: null, pieces: 0, texte: '' };
  const affaire = nomAffaireToto(e.semaine);
  return { etat: { ...e, fini: true }, objet: gagne ? objetToto(e.semaine) : null, pieces: gagne ? 0 : T.pieces,
    texte: (gagne ? T.textes.gagne : T.textes.perdu).replaceAll('{affaire}', affaire) };
}
