// Le personnage d'événement qui court d'île en île (Corentin, 09/12/2026). Règles sans affichage.
// Pendant son événement, il court autour d'une île (son tour complet : src/moteur/pnj.ts). Le joueur le rattrape et
// l'affronte. Battu, il file sur l'île suivante, dans un ordre fixe ; perdu, il reste sur l'île. Battu sur toutes les
// îles : la quête cachée de l'événement est gagnée. Un personnage de ce genre par événement.
// Pour l'instant un seul événement, fictif, pour les essais de l'aperçu : rien dans le vrai calendrier.
// Tous les chiffres viennent de REGLES.coureur (config.ts).
import { REGLES } from './config';
import type { Niveau } from './ia';

const R = REGLES.coureur;
type Evenement = { nom: string; iles: readonly string[]; carte: string; niveau: string; grade: number };
const evenement = (id: string | undefined): Evenement | null => (id ? (R.evenements as Record<string, Evenement>)[id] ?? null : null);

/** `evenement` : l'événement en cours pour ce joueur ; `battus` : le nombre d'îles où il a été battu. */
export interface EtatCoureur { evenement: string; battus: number }

/** Lecture d'une sauvegarde : un événement connu, un nombre borné. */
export function lireCoureur(x: unknown): EtatCoureur | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const o = x as Record<string, unknown>, ev = typeof o.evenement === 'string' ? evenement(o.evenement) : null;
  if (!ev) return undefined;
  const n = typeof o.battus === 'number' && Number.isFinite(o.battus) ? Math.floor(o.battus) : 0;
  return { evenement: o.evenement as string, battus: Math.max(0, Math.min(ev.iles.length, n)) };
}

/** Le début de la quête pour un événement. */
export const debutCoureur = (id: string): EtatCoureur | undefined => (evenement(id) ? { evenement: id, battus: 0 } : undefined);

/** Les îles de sa course, dans l'ordre. */
export const ilesCoureur = (e: EtatCoureur | undefined): readonly string[] => evenement(e?.evenement)?.iles ?? [];

/** L'île où il court en ce moment ; rien si la quête est finie (ou s'il n'y a pas d'événement). */
export const ileCoureur = (e: EtatCoureur | undefined): string | null => (e ? ilesCoureur(e)[e.battus] ?? null : null);

export const queteCoureurFinie = (e: EtatCoureur | undefined): boolean => !!e && ilesCoureur(e).length > 0 && e.battus >= ilesCoureur(e).length;

/** Le personnage (dans les lieux du monde) qui le représente sur une île. */
export const persoCoureur = (ile: string): string => `coureur-${ile}`;
export const estCoureur = (perso: string): boolean => perso.startsWith('coureur-');
/** Toutes les îles où il peut courir, tous événements confondus. */
export const toutesIlesCoureur = (): string[] => [...new Set(Object.values(R.evenements as Record<string, Evenement>).flatMap((ev) => [...ev.iles]))];

/** Là où il court ; rien hors événement ou quête finie. */
export function coureurPresent(e: EtatCoureur | undefined): string | null {
  const ile = ileCoureur(e);
  return ile ? persoCoureur(ile) : null;
}

/** Ses emplacements à ne pas montrer : tous, sauf l'île où il court. */
export const coureursACacher = (e: EtatCoureur | undefined): string[] => toutesIlesCoureur().map(persoCoureur).filter((p) => p !== coureurPresent(e));

/** Son défi : sa carte, son niveau, ce qu'on gagne sur cette île. */
export function defiCoureur(e: EtatCoureur | undefined): { carte: string; niveau: Niveau; grade: number; pieces: number } | null {
  const ev = evenement(e?.evenement);
  return ev && ileCoureur(e) ? { carte: ev.carte, niveau: ev.niveau as Niveau, grade: ev.grade, pieces: R.pieces } : null;
}

/**
 * Fin d'un combat contre lui. Gagné : les pièces de l'île, et il file sur la suivante (`suivante`) ; c'était la
 * dernière : la quête cachée est gagnée (`quete`, ses pièces en plus). Perdu : il reste sur l'île.
 */
export function finCoureur(e: EtatCoureur | undefined, gagne: boolean): { etat: EtatCoureur | undefined; pieces: number; quete: boolean; suivante: string | null } {
  if (!e || !gagne || !ileCoureur(e)) return { etat: e, pieces: 0, quete: false, suivante: null };
  const etat = { ...e, battus: e.battus + 1 }, quete = queteCoureurFinie(etat);
  return { etat, pieces: R.pieces + (quete ? R.quete.pieces : 0), quete, suivante: ileCoureur(etat) };
}
