// Combat engagé (01/12/2026, demande de Corentin), sans affichage.
// - Une fois le combat lancé (adversaire trouvé, salle avec l'ami, ou « Combattre » en solo), le joueur a
//   REGLES.chrono.choixCarte secondes pour choisir sa carte ; sinon c'est la dernière carte qu'il a jouée
//   dans ce mode (ou une au hasard s'il n'en a pas).
// - Abandonner un combat classé coûte plus cher qu'une défaite.

import { RAFRAICHIR, REGLES, type Hasard } from '../moteur';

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
  if (f.abandon === 'ami') return victoireParAbandonCompte(f.tourGlobal) ? 'victoire' : null;
  if (f.vainqueurEstMoi === null) return null;
  return f.vainqueurEstMoi ? 'victoire' : 'defaite';
}

// F4 : la session réécrite à la (re)connexion garde la marque « combat classé commencé » (jeu) de la même salle ; sans elle,
// « Abandonner ce combat » (écrans « Connexion… », recherche de la salle, salle) ne comptait rien (faille T3 rouverte).
// F4 bis : elle garde aussi l'heure du dernier passage dans le combat (vu), qui décide du délai de reprise (J3).
export const sessionReprise = <R extends string>(avant: { code: string; jeu?: boolean; vu?: number } | null, code: string, role: R, cl: boolean): { code: string; role: R; cl: boolean; jeu?: true; vu?: number } =>
  ({ code, role, cl, ...(avant?.code === code && avant.jeu ? { jeu: true as const, ...(typeof avant.vu === 'number' ? { vu: avant.vu } : {}) } : {}) });

// ---------- F4 bis (Corentin, QCM J3 à J6 du 22/12/2026) ----------

/** J5 : le moteur compte aussi le tour en cours (tourGlobal commence à 1) ; les tours vraiment joués sont ceux d'avant. */
export const toursJoues = (tourGlobal: number): number => Math.max(0, tourGlobal - 1);
/** J5 : l'adversaire qui reste ne gagne (+25 et boosters) qu'après REGLES.classement.toursJouesVictoireAbandon tours joués (5). */
export const victoireParAbandonCompte = (tourGlobal: number): boolean => toursJoues(tourGlobal) >= REGLES.classement.toursJouesVictoireAbandon;

/** J3 : le délai pendant lequel « Reprendre » reste possible, en millisecondes (REGLES.classement.repriseClasseMin). */
export const delaiRepriseMs = (): number => REGLES.classement.repriseClasseMin * 60_000;
/**
 * J6 (Corentin, 22/12/2026, choix (b)) : contre l'ordinateur, une absence assez longue pour que la fenêtre « Rafraîchir » annule le
 * combat (RAFRAICHIR.absenceMin, 5 min) compte aussi comme un abandon : le délai est le plus court des deux, en minutes.
 */
export const delaiAbsenceOrdiMin = (): number => Math.min(REGLES.classement.repriseClasseMin, RAFRAICHIR.absenceMin);
/**
 * J3 : un combat classé commencé (session cl + jeu) dont le joueur est parti depuis plus que le délai : l'abandon est compté.
 * `vu` : la dernière fois que le joueur était dans le combat, appli ouverte. Sans `vu` (session d'une version d'avant), jamais
 * expirée : le jeu la date au premier passage (dater dans amis.ts), le délai part de là.
 */
export function repriseExpiree(session: { cl?: boolean; jeu?: boolean; vu?: number } | null, maintenant: number): boolean {
  return abandonEnQuittant(session) && typeof session!.vu === 'number' && maintenant - session!.vu > delaiRepriseMs();
}
/** J3 : les minutes qui restent pour reprendre (arrondi au-dessus, au moins 1) ; null si la session n'a pas de délai. */
export function minutesPourReprendre(session: { cl?: boolean; jeu?: boolean; vu?: number } | null, maintenant: number): number | null {
  if (!abandonEnQuittant(session) || typeof session!.vu !== 'number') return null;
  return Math.max(1, Math.ceil((delaiRepriseMs() - (maintenant - session!.vu)) / 60_000));
}
/** J3 : la ligne « Reprendre » du menu : un combat classé (avec le temps qui reste) ou un combat entre amis (avec sa salle). */
export function texteReprise(session: { code: string; cl?: boolean; jeu?: boolean; vu?: number }, maintenant: number): string {
  if (!session.cl) return `Combat entre amis en cours (salle ${session.code.toUpperCase()})`;
  const min = minutesPourReprendre(session, maintenant);
  return min === null ? 'Combat classé en cours' : `Combat classé en cours (encore ${min} min pour le reprendre)`;
}
/** J3 et J6 : le message montré quand l'abandon est compté parce que le joueur est parti trop longtemps (ou a fermé l'appli). */
export function texteAbandonCompte(contreOrdi: boolean, appliFermee: boolean, minutes: number = REGLES.classement.repriseClasseMin): { titre: string; sousTitre: string } {
  const pts = pertesClassement(contreOrdi).abandon;
  const pourquoi = contreOrdi && appliFermee ? 'tu as fermé l\'appli en plein combat' : `tu es parti plus de ${minutes} minutes`;
  return { titre: `Combat classé compté comme abandon : −${pts} points`, sousTitre: `Ton combat classé ${contreOrdi ? 'contre l\'ordinateur ' : ''}s'est arrêté : ${pourquoi}.` };
}
