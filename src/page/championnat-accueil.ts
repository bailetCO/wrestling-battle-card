// Bannière du Grand Championnat par équipe sur l'accueil (Corentin, 04/12/2026), sans affichage :
// ce que le joueur a à faire, et quand la bannière se montre (à côté de celle du Tournoi de Noël).
import type { Phase } from './championnat';

export type ActionChamp = 'inscription' | 'match' | 'recompense' | null;

// Ce que le serveur dit de moi (forme réduite de MoiChamp).
export interface MoiBanniere {
  inscrit: boolean; enCourse?: boolean; match?: { adversaire: unknown | null } | null;
  recompense?: unknown | null; recupere?: boolean;
}

// joues : les duels du match en cours déjà joués sur ce téléphone.
export function actionChamp(phase: Phase | null, moi: MoiBanniere | null, joues: boolean[]): ActionChamp {
  if (!phase) return null;
  if (phase.phase === 'inscriptions') return moi?.inscrit ? null : 'inscription';
  if (!moi?.inscrit) return null;
  if (phase.phase === 'fini') return moi.recompense && !moi.recupere ? 'recompense' : null;
  if (phase.phase === 'tour' && moi.enCourse && moi.match?.adversaire && !(joues.length >= 5 && joues.every(Boolean))) return 'match';
  return null;
}

// La bannière se montre dès l'ouverture des inscriptions et pendant les tours ; une fois le championnat
// fini, seulement tant qu'une récompense attend le joueur.
export function championnatAffiche(phase: Phase | null, action: ActionChamp): boolean {
  if (!phase || phase.phase === 'avant') return false;
  return phase.phase !== 'fini' || action === 'recompense';
}
