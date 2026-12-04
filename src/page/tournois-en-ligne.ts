// Boutons « En ligne » de l'écran Tournois (Corentin, 04/12/2026), sans affichage :
// - Tournoi individuel : disponible pendant un événement de tournoi individuel en ligne (aujourd'hui le Tournoi de
//   Noël), des inscriptions jusqu'à la fin de l'affichage du résultat (ou tant que la récompense attend), puis grisé.
// - Tournoi par équipe : disponible pendant le Championnat par équipe de la semaine (du lundi au dimanche midi,
//   heure de Paris), grisé pendant l'affichage des résultats (dimanche après-midi).
import { TOURNOI_NOEL } from '../moteur';
import { phaseGuerre } from '../../functions/src/clans-regles';
import type { PhaseNoel } from './tournoi-noel';

export function tournoiIndividuelEnLigne(phase: PhaseNoel | null, finCombats: string | null, recompenseAAttendre: boolean, maintenant: number): boolean {
  if (!phase || phase === 'avant') return false;
  if (phase !== 'fini') return true;
  return recompenseAAttendre || (!!finCombats && maintenant <= new Date(finCombats).getTime() + TOURNOI_NOEL.resultatsVisibles * 3_600_000);
}

export const tournoiEquipeEnLigne = (maintenant: number): boolean => phaseGuerre(maintenant) !== 'resultats';
