// Combat engagé (01/12/2026, demande de Corentin), sans affichage.
// - Une fois le combat lancé (adversaire trouvé, salle avec l'ami, ou « Combattre » en solo), le joueur a
//   REGLES.chrono.choixCarte secondes pour choisir sa carte ; sinon c'est la dernière carte qu'il a jouée
//   dans ce mode (ou une au hasard s'il n'en a pas).
// - Abandonner un combat classé coûte plus cher qu'une défaite.

import { REGLES, type Hasard } from '../moteur';

export type ModeCombat = 'classe' | 'amis' | 'carriere' | 'entrainement' | 'defi';

interface AvecDernieres { dernieresCartes?: Partial<Record<ModeCombat, string>> }

export function noterDerniereCarte(c: AvecDernieres, mode: ModeCombat, id: string) {
  c.dernieresCartes = { ...(c.dernieresCartes ?? {}), [mode]: id };
}

// La carte jouée quand le chronomètre arrive à zéro : la dernière de ce mode si elle est disponible.
export function carteParDefaut(c: AvecDernieres, mode: ModeCombat, dispo: string[], hasard: Hasard = Math.random): string | null {
  if (!dispo.length) return null;
  const d = c.dernieresCartes?.[mode];
  return d && dispo.includes(d) ? d : dispo[Math.floor(hasard() * dispo.length)];
}

// Points de classement perdus : défaite ou abandon, contre un joueur ou contre l'ordinateur (personne trouvé).
export function pertesClassement(contreOrdi: boolean): { defaite: number; abandon: number } {
  const R = REGLES.classement;
  return contreOrdi ? { defaite: R.ordiSiPersonne.defaite, abandon: R.ordiSiPersonne.abandon } : { defaite: R.defaiteEnLigne, abandon: R.abandonEnLigne };
}

// Faille T3 (correctif 0.69.4, 02/12/2026) : quitter depuis l'accueil un combat classé déjà commencé (et pas
// encore terminé) compte comme un abandon. Salle d'attente, combat entre amis ou combat fini : rien.
export const abandonEnQuittant = (session: { cl?: boolean; jeu?: boolean } | null): boolean => !!session?.cl && !!session.jeu;
