// Les ponts entre les îles et leurs gardiens fantômes (Corentin, 08/12/2026). Règles sans affichage.
// Un pont relie deux îles. Au milieu, 1 à 3 fantômes barrent le passage, dans l'ordre : s'approcher du premier
// fantôme pas encore battu lance son dialogue puis le combat, impossible à refuser. Une victoire le fait disparaître
// pour de bon et rapporte des pièces (et un objet pour certains) ; une défaite ramène au début du pont, on peut
// réessayer tout de suite. La revanche d'après-saison viendra dans une étape à part.
// Tous les chiffres viennent de REGLES.ponts (config.ts).
import { REGLES } from './config';
import type { Hasard } from './hasard';
import type { Niveau } from './ia';
import { OBJETS_CLASSIQUES, lireObjet } from './objets';

export interface Gardien {
  perso: string; nom: string; carte: string; niveau: Niveau; grade: number; pieces: number; objetNiveau?: number; texte: string;
  /** Il laisse passer après le combat, gagné ou perdu (Cocoach devant la Route des Nations) ; les pièces restent pour une victoire. */
  laissePasser?: boolean;
  /** Le joueur choisit son lutteur dans son équipe (sinon : son coach). */
  equipe?: boolean;
  /** Ce qu'il dit après le combat. */
  conseil?: { gagne: string; perdu: string };
}
/** Les gardiens battus sur chaque pont (ils se battent dans l'ordre : un nombre suffit). */
export type EtatPonts = Record<string, number>;

/** Les ponts et leurs gardiens. Les fonctions prennent `R` en dernier pour pouvoir être essayées sur d'autres ponts. */
export type ReglesPonts = Record<string, { gardiens: readonly Gardien[] }>;
const P = REGLES.ponts as ReglesPonts;

export const gardiensDuPont = (pont: string, R: ReglesPonts = P): readonly Gardien[] => R[pont]?.gardiens ?? [];

/** Lecture d'une sauvegarde : seulement les ponts connus, valeurs bornées. Ce qu'elle ne connaît pas est ignoré ici
 * (et gardé ailleurs par la sauvegarde : garderInconnus). */
export function lirePonts(x: unknown): EtatPonts {
  const e: EtatPonts = {};
  if (!x || typeof x !== 'object') return e;
  for (const [pont, n] of Object.entries(x as Record<string, unknown>)) {
    const max = gardiensDuPont(pont).length;
    if (max && typeof n === 'number' && Number.isFinite(n)) e[pont] = Math.max(0, Math.min(max, Math.floor(n)));
  }
  return e;
}

export const gardiensBattus = (e: EtatPonts | undefined, pont: string, R: ReglesPonts = P): number => Math.min(e?.[pont] ?? 0, gardiensDuPont(pont, R).length);

/** Le prochain fantôme à battre sur ce pont ; rien quand le pont est libre. */
export const gardienSuivant = (e: EtatPonts | undefined, pont: string, R: ReglesPonts = P): Gardien | null => gardiensDuPont(pont, R)[gardiensBattus(e, pont, R)] ?? null;

export const pontLibre = (e: EtatPonts | undefined, pont: string, R: ReglesPonts = P): boolean => !gardienSuivant(e, pont, R);

/** À quel pont appartient ce personnage, et à quelle place. */
export function gardienDe(perso: string, R: ReglesPonts = P): { pont: string; rang: number; gardien: Gardien } | null {
  for (const pont of Object.keys(R)) {
    const rang = gardiensDuPont(pont, R).findIndex((g) => g.perso === perso);
    if (rang >= 0) return { pont, rang, gardien: gardiensDuPont(pont, R)[rang] };
  }
  return null;
}

/** Ce fantôme est-il déjà battu ? */
export function gardienBattu(e: EtatPonts | undefined, perso: string, R: ReglesPonts = P): boolean {
  const g = gardienDe(perso, R);
  return !!g && g.rang < gardiensBattus(e, g.pont, R);
}

/** Les fantômes battus (tous ponts confondus) : la scène ne les montre plus et ne les fait plus barrer le passage. */
export const gardiensPartis = (e: EtatPonts | undefined, R: ReglesPonts = P): string[] =>
  Object.keys(R).flatMap((pont) => gardiensDuPont(pont, R).slice(0, gardiensBattus(e, pont, R)).map((g) => g.perso));

/** Fin d'un combat contre un fantôme. Gagné contre le prochain gardien du pont : il est battu, ses pièces sont
 * gagnées, et son objet (un objet classique de son niveau, tiré au hasard) s'il en donne un. Sinon rien ne change. */
export function finGardien(e: EtatPonts | undefined, perso: string, gagne: boolean, hasard: Hasard, R: ReglesPonts = P): { etat: EtatPonts; pieces: number; objet: string | null; passe: boolean; conseil: string | null } {
  const etat = { ...(e ?? {}) };
  const g = gardienDe(perso, R);
  if (!g || g.rang !== gardiensBattus(e, g.pont, R)) return { etat, pieces: 0, objet: null, passe: false, conseil: null };
  const conseil = g.gardien.conseil ? (gagne ? g.gardien.conseil.gagne : g.gardien.conseil.perdu) : null;
  // Un gardien qui « laisse passer » s'écarte après le combat, gagné ou perdu ; pièces et objet restent pour une victoire.
  if (!gagne && !g.gardien.laissePasser) return { etat, pieces: 0, objet: null, passe: false, conseil };
  etat[g.pont] = g.rang + 1;
  if (!gagne) return { etat, pieces: 0, objet: null, passe: true, conseil };
  const choix = g.gardien.objetNiveau ? OBJETS_CLASSIQUES.filter((id) => lireObjet(id)?.niveau === g.gardien.objetNiveau) : [];
  const objet = choix.length ? choix[Math.min(choix.length - 1, Math.floor(hasard() * choix.length))] : null;
  return { etat, pieces: g.gardien.pieces, objet, passe: true, conseil };
}
