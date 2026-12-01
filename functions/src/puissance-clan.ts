// Niveaux de club et puissance du clan (1er/12/2026, choix de Corentin), sans accès au serveur : lus par
// le jeu (club, écran du clan) et par le serveur (coffre de la semaine, bonus en guerre de clan).
// Tous les chiffres sont dans src/moteur/config.ts (REGLES.club, REGLES.puissanceClan).

import { REGLES } from '../../src/moteur/index.js';

const K = REGLES.club;

// Médailles à avoir pour atteindre le niveau n du club (niveau 1 : l'ouverture).
export function medaillesPourNiveau(n: number): number {
  let total = K.medaillesOuverture;
  for (let niv = 2; niv <= Math.min(n, K.niveauPlafond); niv++) total += (K.tranches.find((t) => niv <= t.jusqua) ?? K.tranches[K.tranches.length - 1]).medailles;
  return total;
}

// Niveau du club pour ce nombre de médailles (0 : fermé ; au plus REGLES.club.niveauPlafond).
export function niveauDepuisMedailles(m: number): number {
  if (m < K.medaillesOuverture) return 0;
  let n = 1;
  while (n < K.niveauPlafond && m >= medaillesPourNiveau(n + 1)) n++;
  return n;
}

// Médailles de club qui comptent pour la puissance : celles gagnées jusqu'au niveau 50.
export const MEDAILLES_PLAFOND = medaillesPourNiveau(K.niveauPlafond);
export const medaillesPuissance = (m: unknown) => (typeof m === 'number' && Number.isFinite(m) && m > 0 ? Math.min(MEDAILLES_PLAFOND, Math.floor(m)) : 0);

// Puissance d'un clan : somme des médailles plafonnées de ses membres.
export const puissanceClan = (membres: Record<string, { medailles?: unknown }>) =>
  Object.values(membres).reduce((t, m) => t + medaillesPuissance(m.medailles), 0);

export const PALIERS_PUISSANCE = REGLES.puissanceClan.paliers;
// Palier atteint (0 : aucun, 1 à 5).
export const palierPuissance = (p: number) => PALIERS_PUISSANCE.filter((x) => p >= x.puissance).length;
export const bonusGuerreClan = (p: number) => PALIERS_PUISSANCE[palierPuissance(p) - 1]?.bonusGuerre ?? 0;
export const coffreClan = (p: number) => PALIERS_PUISSANCE[palierPuissance(p) - 1] ?? null;
