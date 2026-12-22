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

// Faille T3 (correctif 0.69.5, 02/12/2026) : quitter depuis l'accueil un combat classé déjà commencé (et pas
// encore terminé) compte comme un abandon. Salle d'attente, combat entre amis ou combat fini : rien.
export const abandonEnQuittant = (session: { cl?: boolean; jeu?: boolean } | null): boolean => !!session?.cl && !!session.jeu;

// F4 (lot F, 22/12/2026) : ce que compte la fin d'un combat classé aux cartes contre un joueur, vu d'un téléphone.
// Sur un abandon, le moteur n'a pas de vainqueur (le combat ne va pas au bout) : l'ancienne garde (« un vainqueur existe ») ne
// comptait donc jamais la perte de celui qui abandonne, alors que la règle dit −7.
export type IssueClasseCartes = 'victoire' | 'defaite' | 'abandon' | null;
export function issueClasseCartes(f: { abandon: 'moi' | 'ami' | null; vainqueurEstMoi: boolean | null; tourGlobal: number }): IssueClasseCartes {
  if (f.abandon === 'moi') return 'abandon';
  if (f.abandon === 'ami') return f.tourGlobal >= REGLES.classement.toursVictoireAbandon ? 'victoire' : null;
  if (f.vainqueurEstMoi === null) return null;
  return f.vainqueurEstMoi ? 'victoire' : 'defaite';
}

// F4 : la session réécrite à la (re)connexion garde la marque « combat classé commencé » (jeu) de la même salle ; sans elle,
// « Abandonner ce combat » (écrans « Connexion… », recherche de la salle, salle) ne comptait rien (faille T3 rouverte).
export const sessionReprise = <R extends string>(avant: { code: string; jeu?: boolean } | null, code: string, role: R, cl: boolean): { code: string; role: R; cl: boolean; jeu?: true } =>
  ({ code, role, cl, ...(avant?.code === code && avant.jeu ? { jeu: true as const } : {}) });
