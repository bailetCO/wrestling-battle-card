// Les tenues du personnage du joueur dans le monde ouvert (Corentin, 09/12/2026). Règles sans affichage.
// - La tenue d'aventure : celle du départ (l'aventurier ou l'aventurière, selon le personnage choisi).
// - La tenue de sport : débloquée à la première victoire après le tutoriel (tout combat compte).
// - La tenue Beach Wrestling : débloquée à la première victoire sur l'Île du Sable (`REGLES.tenues.beach.lieux`).
// On change de tenue au casier « Mes tenues » du Vestiaire. Le buste des bulles de dialogue suit la tenue portée.
import { REGLES } from './config';

const T = REGLES.tenues;
export type Tenue = (typeof T.liste)[number];

/** `debloquees` : les tenues gagnées (la tenue de départ en fait toujours partie) ; `aAnnoncer` : gagnées, pas encore annoncées. */
export interface EtatTenues { debloquees: Tenue[]; portee: Tenue; aAnnoncer: Tenue[] }
export const tenuesVides = (): EtatTenues => ({ debloquees: [T.defaut], portee: T.defaut, aAnnoncer: [] });

const estTenue = (x: unknown): x is Tenue => (T.liste as readonly unknown[]).includes(x);

/** Lecture d'une sauvegarde : valeurs sûres (tenues connues seulement, la tenue portée est forcément débloquée). */
export function lireTenues(x: unknown): EtatTenues {
  const b = (x ?? {}) as Partial<EtatTenues>;
  const liste = (v: unknown) => (Array.isArray(v) ? T.liste.filter((t) => v.includes(t)) : []);
  const debloquees = T.liste.filter((t) => t === T.defaut || liste(b.debloquees).includes(t));
  return { debloquees, portee: estTenue(b.portee) && debloquees.includes(b.portee) ? b.portee : T.defaut, aAnnoncer: liste(b.aAnnoncer).filter((t) => debloquees.includes(t)) };
}

/** La tenue portée (la tenue de départ tant que rien n'est choisi). */
export const tenuePortee = (e: EtatTenues | undefined): Tenue => lireTenues(e).portee;

/**
 * Fin d'un combat. `tutoriel` : c'était le tutoriel ou une partie d'essai (ne compte pas) ; `lieu` : le lieu du monde
 * où le combat a été lancé (rien : combat lancé hors du monde). Rend les tenues nouvellement débloquées.
 */
export function debloquerTenues(e: EtatTenues | undefined, combat: { gagne: boolean; tutoriel: boolean; lieu?: string | null }): { etat: EtatTenues; nouvelles: Tenue[] } {
  const s = lireTenues(e);
  if (!combat.gagne || combat.tutoriel) return { etat: s, nouvelles: [] };
  const gagnees: Tenue[] = ['sport', ...(!!combat.lieu && (T.beach.lieux as readonly string[]).includes(combat.lieu) ? (['beach'] as const) : [])];
  const nouvelles = gagnees.filter((t) => !s.debloquees.includes(t));
  if (!nouvelles.length) return { etat: s, nouvelles };
  return { etat: { ...s, debloquees: T.liste.filter((t) => s.debloquees.includes(t) || nouvelles.includes(t)), aAnnoncer: [...s.aAnnoncer, ...nouvelles] }, nouvelles };
}

/** Les nouvelles tenues ont été annoncées au joueur. */
export const tenuesAnnoncees = (e: EtatTenues | undefined): EtatTenues => ({ ...lireTenues(e), aAnnoncer: [] });

/** Le joueur met une tenue : seulement si elle est débloquée. */
export function porterTenue(e: EtatTenues | undefined, tenue: Tenue): { etat: EtatTenues; mise: boolean } {
  const s = lireTenues(e);
  return s.debloquees.includes(tenue) ? { etat: { ...s, portee: tenue }, mise: true } : { etat: s, mise: false };
}

/** L'image du buste du joueur (dossier public) : celle du personnage, ou celle de sa tenue. */
export const imageJoueur = (avatar: string, tenue: Tenue): string => (tenue === T.defaut ? `ui/joueur-${avatar}.webp` : `ui/joueur-${avatar}-${tenue}.webp`);
