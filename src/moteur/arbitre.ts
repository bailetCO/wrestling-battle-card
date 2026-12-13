// Les deux arbitres du monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// - L'arbitre des tournois (Île Compétition) pose UNE question par jour sur le vrai règlement de la lutte, la même
//   pour tous les joueurs. Bonne réponse : des pièces, de plus en plus selon le nombre de bonnes réponses d'affilée,
//   jour après jour, et un objet tous les `objetTous` jours de série. Mauvaise réponse, ou un jour sans répondre :
//   la série repart de zéro. Une fois la réponse donnée, l'arbitre explique la règle quand on lui reparle.
// - L'arbitre de l'entraînement (dojo de la Maison du club) apprend le règlement : une liste de sujets, par pages.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { lireObjet, OBJETS_CLASSIQUES } from './objets';
import { LECONS_ARBITRE, QUESTIONS_ARBITRE, type LeconArbitre, type QuestionArbitre } from './reglement-lutte';

const A = REGLES.arbitre;

/** `jour` : le dernier jour où le joueur a répondu ; `serie` : bonnes réponses d'affilée ce jour-là ; `juste` : sa réponse du jour. */
export interface EtatArbitre { jour: string; serie: number; juste: boolean }
export const arbitreVide = (): EtatArbitre => ({ jour: '', serie: 0, juste: false });

/** Lecture d'une sauvegarde : valeurs sûres. */
export function lireArbitre(x: unknown): EtatArbitre {
  const b = (x ?? {}) as Partial<EtatArbitre>;
  const n = typeof b.serie === 'number' && Number.isFinite(b.serie) ? Math.max(0, Math.floor(b.serie)) : 0;
  return { jour: typeof b.jour === 'string' ? b.jour : '', serie: n, juste: b.juste === true };
}

const numeroDuJour = (jour: string): number => Math.floor(Date.parse(`${jour}T12:00:00Z`) / 86400000);
const veille = (jour: string): string => new Date(Date.parse(`${jour}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);

/** La question du jour : la même pour tout le monde, une nouvelle chaque jour, dans l'ordre de la liste. */
export function questionDuJour(jour: string, questions: readonly QuestionArbitre[] = QUESTIONS_ARBITRE): QuestionArbitre {
  const n = numeroDuJour(jour);
  return questions[((n % questions.length) + questions.length) % questions.length];
}

/** Les réponses dans l'ordre affiché ce jour-là (la bonne n'est pas toujours à la même place). */
export function reponsesDuJour(jour: string, questions: readonly QuestionArbitre[] = QUESTIONS_ARBITRE): { texte: string; juste: boolean }[] {
  const r = questionDuJour(jour, questions).reponses.map((texte, i) => ({ texte, juste: i === 0 }));
  const d = ((numeroDuJour(jour) % r.length) + r.length) % r.length;
  return [...r.slice(r.length - d), ...r.slice(0, r.length - d)];
}

/** Le joueur a-t-il déjà répondu aujourd'hui ? */
export const arbitreRepondu = (e: EtatArbitre | undefined, jour: string): boolean => !!e && e.jour === jour;

/** Les bonnes réponses d'affilée qui comptent encore : celles d'aujourd'hui ou d'hier (un jour manqué remet à zéro). */
export function serieArbitre(e: EtatArbitre | undefined, jour: string): number {
  return e && (e.jour === jour || e.jour === veille(jour)) ? e.serie : 0;
}

/** Ce que rapporte la bonne réponse qui porte la série à `serie` jours. */
export function recompenseArbitre(serie: number): { pieces: number; objetNiveau: 0 | 1 | 2 } {
  if (serie < 1) return { pieces: 0, objetNiveau: 0 };
  const pieces = Math.min(A.piecesMax, A.pieces + A.piecesParJour * (serie - 1));
  const objetNiveau = serie % A.objetTous ? 0 : serie >= A.objetNiveauIIDes ? 2 : 1;
  return { pieces, objetNiveau };
}

/** Le joueur répond à la question du jour (`choix` : le rang de sa réponse dans l'ordre affiché). Une seule fois par jour. */
export function repondreArbitre(e: EtatArbitre | undefined, jour: string, choix: number, hasard: Hasard): { etat: EtatArbitre; compte: boolean; juste: boolean; serie: number; pieces: number; objet: string | null } {
  if (arbitreRepondu(e, jour)) return { etat: e!, compte: false, juste: e!.juste, serie: e!.serie, pieces: 0, objet: null };
  const juste = !!reponsesDuJour(jour)[choix]?.juste;
  const serie = juste ? serieArbitre(e, jour) + 1 : 0;
  const r = recompenseArbitre(serie);
  const sac = r.objetNiveau ? OBJETS_CLASSIQUES.filter((id) => lireObjet(id)?.niveau === r.objetNiveau) : [];
  const objet = sac.length ? sac[Math.min(sac.length - 1, Math.floor(hasard() * sac.length))] : null;
  return { etat: { jour, serie, juste }, compte: true, juste, serie, pieces: r.pieces, objet };
}

/** L'arbitre de l'entraînement : les sujets d'une page (la liste tourne en rond), et la page suivante. */
export function pageLecons(page: number, lecons: readonly LeconArbitre[] = LECONS_ARBITRE): { sujets: { rang: number; titre: string }[]; suivante: number } {
  const pages = Math.max(1, Math.ceil(lecons.length / A.sujetsParPage));
  const p = ((Math.floor(page) % pages) + pages) % pages;
  const sujets = lecons.slice(p * A.sujetsParPage, (p + 1) * A.sujetsParPage).map((l, i) => ({ rang: p * A.sujetsParPage + i, titre: l.titre }));
  return { sujets, suivante: (p + 1) % pages };
}

/** Une leçon, et le rang de la suivante (après la dernière, on revient à la première). */
export function lecon(rang: number, lecons: readonly LeconArbitre[] = LECONS_ARBITRE): { lecon: LeconArbitre; suivante: number; page: number } {
  const r = ((Math.floor(rang) % lecons.length) + lecons.length) % lecons.length;
  return { lecon: lecons[r], suivante: (r + 1) % lecons.length, page: Math.floor(r / A.sujetsParPage) };
}
