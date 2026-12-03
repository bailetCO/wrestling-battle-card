// Invitations au combat classé (03/12/2026, demande de Corentin), sans affichage. Quand un joueur lance la
// recherche d'un combat classé, il dépose une invitation dans la base en direct de Firebase :
//   invitations/<hôte> = { t (heure du serveur), code (salle), pseudo, d (division) }.
// Les autres joueurs libres la voient en direct (petite fenêtre « Combattre »). Le premier qui clique
// s'inscrit dans invitationsPrises/<hôte> = { uid, t, code } : les règles de Firebase n'acceptent qu'UNE
// inscription (!data.exists()), les suivantes sont refusées par le serveur lui-même (premier arrivé).
// L'hôte s'y inscrit aussi lui-même avant de partir ailleurs (adversaire de la file, ordinateur, annulation) :
// personne ne peut alors rejoindre un combat qui n'existe plus.

import { REGLES } from '../moteur';

export interface Invitation { t: number; code: string; pseudo: string; d: number }
export interface Prise { uid: string; t: number; code: string }

export const dureeInvitationMs = () => REGLES.classement.invitations.dureeS * 1000;

// Une invitation encore valable : fraîche (moins de dureeS) et bien formée.
export function invitationValable(x: unknown, maintenant: number): x is Invitation {
  const i = x as Partial<Invitation> | null;
  return !!i && typeof i.t === 'number' && typeof i.code === 'string' && /^[a-z]{4}$/.test(i.code)
    && typeof i.pseudo === 'string' && typeof i.d === 'number' && maintenant - i.t >= -5000 && maintenant - i.t < dureeInvitationMs();
}

// Les invitations à montrer à `moi` : valables, pas la mienne, pas déjà écartées (fermées ou perdues),
// la plus ancienne d'abord (elle attend depuis le plus longtemps).
export function invitationsAMontrer(toutes: Record<string, unknown> | null, moi: string, maintenant: number, ecartees: ReadonlySet<string> = new Set()): { hote: string; inv: Invitation }[] {
  return Object.entries(toutes ?? {})
    .filter(([hote, inv]) => hote !== moi && invitationValable(inv, maintenant) && !ecartees.has(cleInvitation(hote, inv)))
    .map(([hote, inv]) => ({ hote, inv: inv as Invitation }))
    .sort((a, b) => a.inv.t - b.inv.t);
}

export const cleInvitation = (hote: string, inv: Pick<Invitation, 'code'>) => `${hote}:${inv.code}`;

// Ce que l'hôte lit dans invitationsPrises/<moi> : personne, moi-même (verrou), ou un adversaire.
export function issuePrise(p: unknown, moi: string, code: string): { etat: 'libre' } | { etat: 'moi' } | { etat: 'adversaire'; uid: string } {
  const x = p as Partial<Prise> | null;
  if (!x || typeof x.uid !== 'string' || x.code !== code) return { etat: 'libre' };
  return x.uid === moi ? { etat: 'moi' } : { etat: 'adversaire', uid: x.uid };
}

// Un joueur peut-il recevoir la fenêtre ? Jamais pendant un scénario bloquant (Corentin, 03/12/2026) :
// dialogue, récompense, fenêtre, chargement, combat, salle, recherche, tutoriel ; ni s'il a coupé les
// invitations, ni s'il n'a pas encore accès au combat en ligne.
export interface EtatJoueur {
  activees: boolean; accesEnLigne: boolean; enCombat: boolean; enSalle: boolean; enRecherche: boolean; tuto: boolean;
  dialogue: boolean; recompense: boolean; fenetre: boolean; chargement: boolean;
}
export const joueurLibre = (e: EtatJoueur) =>
  e.activees && e.accesEnLigne && !e.enCombat && !e.enSalle && !e.enRecherche && !e.tuto && !e.dialogue && !e.recompense && !e.fenetre && !e.chargement;

// Réglage du joueur (Profil) : activé par défaut.
const CLE = 'wbc-invitations-classe';
export const invitationsActivees = () => { try { const v = localStorage.getItem(CLE); return v === null ? REGLES.classement.invitations.activeesParDefaut : v === 'oui'; } catch { return REGLES.classement.invitations.activeesParDefaut; } };
export const changerInvitations = (oui: boolean) => { try { localStorage.setItem(CLE, oui ? 'oui' : 'non'); } catch { /* navigation privée */ } };
