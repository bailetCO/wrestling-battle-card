// Toto, le meilleur ami de Coco (Corentin, 10/12/2026 ; scénario revu le même jour). Règles sans affichage ;
// chiffres et textes : REGLES.toto. Chaque semaine, sur UNE île (ouverte au joueur, différente d'une semaine à
// l'autre), Toto a perdu une affaire « empruntée » à Coco. L'histoire de la semaine, étape par étape :
//   0 : le joueur trouve Toto. Il avoue : il a emprunté l'affaire de Coco et l'a perdue sur l'île. Il faut la retrouver.
//   1 : l'affaire est cachée sur l'île (visible seulement pendant cette étape) ; Toto cherche ailleurs sur l'île.
//       Le joueur la ramasse.
//   2 : le joueur retrouve Toto et la lui montre. Toto le remercie et lui propose de l'essayer au dojo du Club.
//   3 : Toto attend au dojo. Il défie le joueur, qui combat avec son coach équipé de l'affaire de Coco.
//       Gagné : Toto, étourdi, repart sans la reprendre (le joueur la garde). Perdu : Toto la reprend et laisse un
//       petit lot de consolation. Dans les deux cas, c'est fini pour la semaine.
// L'affaire change chaque semaine ; la première est la paire de chaussures.
import { REGLES } from './config';
import type { Niveau } from './ia';
import { semaineDe } from './maman-coco';

const T = REGLES.toto;
/** `semaine` : le lundi de la semaine ; `ile` : l'île de la semaine ; `depart` : la cachette où on le trouve d'abord ;
 * `etape` : 0 à 3 (voir ci-dessus) ; `fini` : le duel de la semaine est joué. */
export interface EtatToto { semaine: string; ile: string; depart: number; etape: number; fini: boolean }
export const ETAPE_DUEL_TOTO = 3;

const ILES: readonly string[] = T.iles;
const numero = (semaine: string) => Math.floor(Date.parse(`${semaine}T12:00:00Z`) / (7 * 86_400_000));
const entier = (x: unknown) => (typeof x === 'number' && x > 0 ? Math.floor(x) : 0);

/** L'identifiant de sa cachette n° `k` sur une île (un personnage des lieux du monde). */
export const idToto = (ile: string, k: number): string => `toto-${ile}-${k}`;
/** L'affaire perdue, posée à la cachette n° `k` d'une île (un petit objet à ramasser). */
export const idObjetToto = (ile: string, k: number): string => `toto-objet-${ile}-${k}`;
const rangs = () => Array.from({ length: T.cachettes }, (_, k) => k);
/** Toutes ses places : ses cachettes sur toutes les îles, et sa place au dojo. */
export const persosToto = (): string[] => [...ILES.flatMap((ile) => rangs().map((k) => idToto(ile, k))), T.dojo];
/** Toutes les places possibles de l'affaire perdue. */
export const objetsPerdusToto = (): string[] => ILES.flatMap((ile) => rangs().map((k) => idObjetToto(ile, k)));
export const estToto = (perso: string): boolean => persosToto().includes(perso);
export const estObjetPerduToto = (id: string): boolean => objetsPerdusToto().includes(id);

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

/** Lecture d'une sauvegarde (une sauvegarde de l'ancien scénario reprend la semaine au début). */
export function lireToto(x: unknown): EtatToto | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const o = x as Record<string, unknown>;
  if (typeof o.semaine !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(o.semaine) || typeof o.ile !== 'string' || !ILES.includes(o.ile)) return undefined;
  return { semaine: o.semaine, ile: o.ile, depart: entier(o.depart) % T.cachettes, etape: Math.min(ETAPE_DUEL_TOTO, entier(o.etape)), fini: o.fini === true };
}

/** Une nouvelle semaine ? Il repart de zéro, sur l'île de la semaine. Sinon rien ne change. */
export function majToto(e: EtatToto | undefined, jour: string, ouvert: (ile: string) => boolean): EtatToto {
  const semaine = semaineDe(jour);
  if (e?.semaine === semaine) return e;
  return { semaine, ile: ileToto(semaine, ouvert), depart: numero(semaine) % T.cachettes, etape: 0, fini: false };
}

const cachette = (e: EtatToto, pas: number) => (e.depart + pas) % T.cachettes;
/** Là où il est (null : le duel de la semaine est joué, il est parti). Il change de coin pour chercher ; à la fin, le dojo. */
export function totoPresent(e: EtatToto | undefined): string | null {
  if (!e || e.fini) return null;
  if (e.etape >= ETAPE_DUEL_TOTO) return T.dojo;
  return idToto(e.ile, cachette(e, e.etape === 0 ? 0 : 2));
}
/** L'affaire perdue, là où elle traîne (seulement tant qu'il faut la chercher). */
export const objetPerduToto = (e: EtatToto | undefined): string | null => (e && !e.fini && e.etape === 1 ? idObjetToto(e.ile, cachette(e, 1)) : null);
/** Le joueur porte-t-il l'affaire de Coco (ramassée, duel pas encore joué) ? */
export const totoPorte = (e: EtatToto | undefined): boolean => !!e && !e.fini && e.etape >= 2;
/** Ce qu'il ne faut pas montrer : toutes ses places et toutes celles de l'affaire, sauf celles du moment. */
export const totoACacher = (e: EtatToto | undefined): string[] =>
  [...persosToto().filter((p) => p !== totoPresent(e)), ...objetsPerdusToto().filter((o) => o !== objetPerduToto(e))];

/** Le défie-t-il (au dojo) ? */
export const totoDefie = (e: EtatToto | undefined): boolean => !!e && !e.fini && e.etape >= ETAPE_DUEL_TOTO;
/** Ce qu'il dit quand on lui parle. */
export function texteToto(e: EtatToto): string {
  const X = T.textes;
  return [X.annonce, X.cherche, X.rendu, X.defi][Math.min(e.etape, ETAPE_DUEL_TOTO)].replaceAll('{affaire}', nomAffaireToto(e.semaine));
}
/** Le bouton de sa fenêtre (null : rien à répondre, il cherche encore, ou c'est le duel). */
export const choixToto = (e: EtatToto): string | null => (e.etape === 0 ? T.textes.aider : e.etape === 2 ? T.textes.rendezVous : null);
/** Le joueur répond à Toto : il part chercher (étape 0), ou il accepte le rendez-vous au dojo (étape 2). Sinon null. */
export function suiteToto(e: EtatToto | undefined): EtatToto | null {
  if (!e || e.fini || (e.etape !== 0 && e.etape !== 2)) return null;
  return { ...e, etape: e.etape + 1 };
}
/** Le joueur ramasse l'affaire perdue (`id` : l'objet devant lui). null : ce n'est pas elle, ou pas le moment. */
export function ramasserToto(e: EtatToto | undefined, id: string): { etat: EtatToto; texte: string } | null {
  if (!e || objetPerduToto(e) !== id) return null;
  return { etat: { ...e, etape: 2 }, texte: T.textes.trouve.replaceAll('{affaire}', nomAffaireToto(e.semaine)) };
}

export interface DefiToto { carte: string; niveau: Niveau; grade: number; objet: string }
/** Le duel : sa carte, son niveau, et l'affaire de Coco que le coach du joueur porte pendant ce combat. */
export const defiToto = (e: EtatToto): DefiToto => ({ carte: T.duel.carte, niveau: T.duel.niveau, grade: T.duel.grade, objet: objetToto(e.semaine) });

/**
 * Fin du duel : gagné, Toto repart sans reprendre l'affaire de Coco (`objet` : le joueur la garde) ; perdu, il la
 * reprend et le joueur reçoit `pieces` de consolation. Dans les deux cas, c'est fini pour la semaine. Sans duel : rien.
 */
export function finToto(e: EtatToto | undefined, gagne: boolean): { etat: EtatToto | undefined; objet: string | null; pieces: number; texte: string } {
  if (!e || !totoDefie(e)) return { etat: e, objet: null, pieces: 0, texte: '' };
  const affaire = nomAffaireToto(e.semaine);
  return { etat: { ...e, fini: true }, objet: gagne ? objetToto(e.semaine) : null, pieces: gagne ? 0 : T.pieces,
    texte: (gagne ? T.textes.gagne : T.textes.perdu).replaceAll('{affaire}', affaire) };
}
