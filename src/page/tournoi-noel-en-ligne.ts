// Tournoi de Noël en ligne (03/12/2026) : appels à la fonction « tournoi » du serveur, état lu, et choix des
// combats gardés sur le téléphone tant que le serveur ne les a pas reçus (pas de réseau, page fermée).
// Règles communes : tournoi-noel.ts ; serveur : functions/src/tournoi-noel.ts.

import { FIREBASE, connexion } from './firebase';
import { maintenant } from './heure';
import { actionNoel, phaseNoel, routeNoel, type ActionNoel, type PhaseNoel, type Rapport, type Route, type TournoiNoel } from './tournoi-noel';
import type { RecompenseTournoi } from '../moteur';

const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export interface MoiNoel { inscrit: boolean; rapports: Record<string, Rapport>; fini: boolean; rang: number | null; recompense: RecompenseTournoi | null; recupere: boolean }
interface EtatNoel { tournoi: TournoiNoel | null; moi: MoiNoel | null; lu: number; erreur: string }
let etat: EtatNoel = { tournoi: null, moi: null, lu: 0, erreur: '' };
export const tournoiNoel = () => etat.tournoi;
export const moiNoel = () => etat.moi;
export const erreurNoel = () => etat.erreur;
export const dejaLu = () => etat.lu > 0;

// ---------- Choix des combats gardés sur le téléphone ----------
const CLE = 'wbc-tournoi-noel';
interface Local { id: string; rapports: Record<string, Rapport>; duelEnCours?: number }
function lireLocal(id: string): Local {
  try {
    const l = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Local | null;
    if (l && l.id === id) return l;
  } catch { /* stockage illisible */ }
  return { id, rapports: {} };
}
function ecrireLocal(l: Local) { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { /* navigation privée */ } }

// Tous les choix connus (serveur + téléphone), pour calculer la route sans attendre le réseau.
export function rapportsNoel(): Record<string, Rapport> {
  const t = etat.tournoi;
  if (!t) return {};
  return { ...lireLocal(t.id).rapports, ...(etat.moi?.rapports ?? {}) };
}

export function phaseActuelle(): PhaseNoel | null {
  return etat.tournoi ? phaseNoel(etat.tournoi, new Date(maintenant())) : null;
}

// Ma route dans le tableau (null : pas inscrit, ou tableau pas encore tiré).
export function maRoute(uid: string | null): Route | null {
  const t = etat.tournoi;
  if (!t?.tableau || !uid || !etat.moi?.inscrit) return null;
  return routeNoel(t.tableau, uid, rapportsNoel());
}

// Ce qu'il reste à faire au joueur (pastille de l'accueil).
export function actionAFaire(uid: string | null): ActionNoel {
  const p = phaseActuelle();
  if (!p || !etat.moi) return p === 'inscriptions' ? 'inscription' : null;
  const route = p === 'combats' ? maRoute(uid) : null;
  const fini = etat.moi.fini || (route !== null && route.prochain === null);
  return actionNoel(p, { inscrit: etat.moi.inscrit, fini, recompense: !!etat.moi.recompense, recupere: etat.moi.recupere });
}

// ---------- Serveur ----------
async function appeler<T>(data: Record<string, unknown>): Promise<T> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/tournoi`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ data }) });
  } catch {
    throw new Error('Impossible de joindre le serveur : vérifie ta connexion internet.');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: T; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Le tournoi n\'est pas encore en ligne.' : `Erreur ${r.status}`));
  return rep.result;
}

// Lit le tournoi en cours (au plus une fois par minute, sauf `forcer`) ; true si quelque chose a changé.
export async function lireTournoiNoel(forcer = false): Promise<boolean> {
  if (!forcer && Date.now() - etat.lu < 60_000) return false;
  const avant = JSON.stringify([etat.tournoi, etat.moi]);
  etat.lu = Date.now();
  try {
    const r = await appeler<{ tournoi: TournoiNoel | null; moi?: MoiNoel }>({ action: 'lire' });
    etat = { ...etat, tournoi: r.tournoi, moi: r.moi ?? null, erreur: '' };
  } catch (e) { etat.erreur = (e as Error).message; return false; }
  await envoyerEnAttente();
  return JSON.stringify([etat.tournoi, etat.moi]) !== avant;
}

// coach : pseudo et identifiant de coach, pour que les autres inscrits puissent l'ajouter en ami (03/12/2026).
export async function inscrireNoel(coach?: { pseudo: string; idCoach: string }) {
  await appeler({ action: 'inscrire', ...(coach ? { coach } : {}) });
  await lireTournoiNoel(true);
}

// Les inscrits (seulement pour un inscrit) : n = position, pour l'invitation au pôle (03/12/2026).
export interface Participant { n: number; nom: string; pseudo: string | null; idCoach: string | null; moi: boolean }
export async function participantsNoel(): Promise<Participant[]> {
  return (await appeler<{ participants: Participant[] }>({ action: 'participants' })).participants;
}

// Un duel commencé : s'il n'est pas fini (page rechargée, téléphone fermé), il compte comme perdu.
export function noterDuelEnCours(k: number | null) {
  const t = etat.tournoi;
  if (!t) return;
  const l = lireLocal(t.id);
  if (k === null) delete l.duelEnCours; else l.duelEnCours = k;
  ecrireLocal(l);
}

// Avant chaque vrai combat (contrôle JARVIS, 03/12/2026) : le serveur note le début. Demande internet.
// perdu : ce combat avait déjà été commencé sans être fini ; il compte perdu et la route avance.
export async function commencerCombatNoel(k: number): Promise<{ perdu: boolean }> {
  await envoyerEnAttente();
  const r = await appeler<{ perdu: boolean }>({ action: 'commencer', k });
  if (r.perdu) await lireTournoiNoel(true);
  return r;
}

// Garde les choix d'un combat sur le téléphone, puis les envoie au serveur.
export async function noterCombat(k: number, tours: Rapport): Promise<void> {
  const t = etat.tournoi;
  if (!t) return;
  const l = lireLocal(t.id);
  if (!(String(k) in l.rapports)) l.rapports[String(k)] = tours;
  delete l.duelEnCours;
  ecrireLocal(l);
  await envoyerEnAttente();
}

// Envoie, dans l'ordre, les combats que le serveur n'a pas encore reçus.
let envoiEnCours = false;
export async function envoyerEnAttente() {
  const t = etat.tournoi;
  if (!t || !etat.moi?.inscrit || envoiEnCours || phaseNoel(t, new Date(maintenant())) !== 'combats') return;
  const l = lireLocal(t.id);
  if (l.duelEnCours !== undefined && !(String(l.duelEnCours) in rapportsNoel())) { l.rapports[String(l.duelEnCours)] = []; delete l.duelEnCours; ecrireLocal(l); }
  envoiEnCours = true;
  try {
    for (const k of Object.keys(l.rapports).map(Number).sort((a, b) => a - b)) {
      if (String(k) in (etat.moi?.rapports ?? {})) continue;
      await appeler({ action: 'rapport', k, tours: l.rapports[String(k)] });
      if (etat.moi) etat.moi.rapports = { ...etat.moi.rapports, [String(k)]: l.rapports[String(k)] };
    }
  } catch { /* réessayé à la prochaine lecture */ } finally { envoiEnCours = false; }
}

export async function recupererNoel(): Promise<string> {
  const r = await appeler<{ recu: string }>({ action: 'recuperer' });
  if (etat.moi) etat.moi.recupere = true;
  return r.recu;
}

// ---------- Administrateur ----------
export const creerTournoiNoel = (d: { titre: string; ouverture: string; finInscriptions: string; finCombats: string }) => appeler<{ id: string }>({ action: 'creer', ...d });
export const arreterTournoiNoel = (id: string) => appeler({ action: 'arreter', id });
export const inscritsNoel = (id: string) => appeler<{ inscrits: { nom: string; inscrit: string; fini: boolean; place: number | null }[] }>({ action: 'inscrits', id });
