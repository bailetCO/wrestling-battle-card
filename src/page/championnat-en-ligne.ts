// Championnat entre joueurs (étape 4, 04/12/2026) : appels à la fonction « championnat » du serveur, état lu,
// et choix des duels gardés sur le téléphone tant que le serveur ne les a pas reçus (pas de réseau, page fermée).
// Règles communes : championnat.ts ; serveur : functions/src/championnat.ts.

import { CHAMPIONNAT, TAILLE_DECK, codeObjets, trouverLutteur } from '../moteur';
import { FIREBASE, connexion } from './firebase';
import { maintenant } from './heure';
import { deckDe, etoilesDe, gagnerMedailles, gradeDe, objetsDe, type Collection } from './collection';
import { coachDe, equipeDe } from './mon-equipe';
import { ID_PERSONNAGE, fichePersonnage } from './personnage';
import {
  phaseChampionnat, type CarteInscrite, type Championnat, type EquipeInscrite, type Phase, type Rapport, type RecompenseChampionnat,
} from './championnat';

const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export interface MatchMoi {
  tour: number; m: number; cote: 0 | 1; graine: number; fin: string;
  mienne: EquipeInscrite; mesBlesses: number[];
  adversaire: { nom: string; equipe: EquipeInscrite | null; blesses: number[] } | null; // null : exemptée ce tour
  envoyes: boolean[];
}
export interface MoiChamp {
  inscrit: boolean; equipe?: EquipeInscrite; changements?: number; enCourse?: boolean; match?: MatchMoi | null; gagnes?: number[];
  defaites?: Record<string, number>; place?: number | null; recompense?: RecompenseChampionnat | null; recupere?: boolean;
  classe?: number; placeCoach?: number | null; recompenseCoach?: RecompenseChampionnat | null;
}
type ChampLu = Championnat & { annule?: boolean };
let etat: { c: ChampLu | null; moi: MoiChamp | null; lu: number; erreur: string } = { c: null, moi: null, lu: 0, erreur: '' };
export const championnatLu = () => etat.c;
export const moiChamp = () => etat.moi;
export const erreurChamp = () => etat.erreur;
export const dejaLuChamp = () => etat.lu > 0;
export const phaseChamp = (): Phase | null => (etat.c ? phaseChampionnat(etat.c, new Date(maintenant())) : null);

// ---------- Choix des duels gardés sur le téléphone ----------
const CLE = 'wbc-championnat';
interface Local { id: string; rapports: Record<string, (Rapport | null)[]>; duelEnCours?: [number, number] } // tour → duels
function lireLocal(id: string): Local {
  try {
    const l = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Local | null;
    if (l && l.id === id) return l;
  } catch { /* stockage illisible */ }
  return { id, rapports: {} };
}
function ecrireLocal(l: Local) { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { /* navigation privée */ } }

// Duels déjà joués au tour en cours (envoyés, ou gardés sur le téléphone).
export function duelsJoues(): boolean[] {
  const m = etat.moi?.match;
  if (!m || !etat.c) return [];
  const local = lireLocal(etat.c.id).rapports[String(m.tour)] ?? [];
  return Array.from({ length: 5 }, (_, i) => !!m.envoyes[i] || !!local[i]);
}

// ---------- Serveur ----------
async function appeler<T>(data: Record<string, unknown>): Promise<T> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/championnat`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ data }) });
  } catch {
    throw new Error('Impossible de joindre le serveur : vérifie ta connexion internet.');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: T; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Le championnat n\'est pas encore en ligne.' : `Erreur ${r.status}`));
  return rep.result;
}

// Lit le championnat en cours (au plus une fois par minute, sauf `forcer`) ; true si quelque chose a changé.
export async function lireChampionnat(forcer = false): Promise<boolean> {
  if (!forcer && Date.now() - etat.lu < 60_000) return false;
  const avant = JSON.stringify([etat.c, etat.moi]);
  etat.lu = Date.now();
  try {
    const r = await appeler<{ championnat: ChampLu | null; moi?: MoiChamp }>({ action: 'lire' });
    etat = { ...etat, c: r.championnat, moi: r.moi ?? null, erreur: '' };
  } catch (e) { etat.erreur = (e as Error).message; return false; }
  await envoyerEnAttente();
  return JSON.stringify([etat.c, etat.moi]) !== avant;
}

// Une carte de ma collection, telle que le serveur la reçoit.
export function carteInscrite(c: Collection, id: string): CarteInscrite {
  const dk = deckDe(c, id) ?? trouverLutteur(id).actions.slice(0, TAILLE_DECK);
  return {
    id, gr: gradeDe(c, id), et: { ...etoilesDe(c, id) } as Record<string, number>, dk: [...dk],
    ...(id === ID_PERSONNAGE ? { pe: fichePersonnage(c.personnage, c.coach) } : {}),
    ...(codeObjets(objetsDe(c, id)) ? { ob: codeObjets(objetsDe(c, id)) } : {}),
  };
}
// Mon équipe (5 lutteurs + coach) à engager ; null s'il manque des lutteurs.
export function equipeAEngager(c: Collection): EquipeInscrite | null {
  const eq = equipeDe(c), coach = coachDe(c);
  if (eq.length < 5 || !coach || eq.slice(0, 5).includes(coach)) return null;
  return { cartes: eq.slice(0, 5).map((id) => carteInscrite(c, id)), coach: carteInscrite(c, coach) };
}

export async function inscrireChamp(equipe: EquipeInscrite, nom: string, coach?: { pseudo: string; idCoach: string }): Promise<boolean> {
  const r = await appeler<{ nouveau: boolean }>({ action: 'inscrire', equipe, nom, ...(coach ? { coach } : {}) });
  await lireChampionnat(true);
  return r.nouveau;
}

export async function changerChamp(index: number, carte: CarteInscrite): Promise<number> {
  const r = await appeler<{ reste: number }>({ action: 'changer', index, carte });
  await lireChampionnat(true);
  return r.reste;
}

// Un duel commencé : s'il n'est pas fini (page rechargée, téléphone fermé), il compte comme perdu.
export function noterDuelEnCours(d: [number, number] | null) {
  const c = etat.c;
  if (!c) return;
  const l = lireLocal(c.id);
  if (d === null) delete l.duelEnCours; else l.duelEnCours = d;
  ecrireLocal(l);
}

// Garde les choix d'un duel sur le téléphone, puis les envoie au serveur.
export async function noterDuel(tour: number, duel: number, tours: Rapport): Promise<void> {
  const c = etat.c;
  if (!c) return;
  const l = lireLocal(c.id);
  const liste = l.rapports[String(tour)] ?? [null, null, null, null, null];
  if (!liste[duel]) liste[duel] = tours;
  l.rapports[String(tour)] = liste;
  delete l.duelEnCours;
  ecrireLocal(l);
  await envoyerEnAttente();
}

// Envoie les duels du tour en cours que le serveur n'a pas encore reçus.
let envoiEnCours = false;
export async function envoyerEnAttente() {
  const c = etat.c, m = etat.moi?.match;
  if (!c || !m || !m.adversaire || envoiEnCours || phaseChamp()?.phase !== 'tour') return;
  const l = lireLocal(c.id);
  if (l.duelEnCours && l.duelEnCours[0] === m.tour) {
    const liste = l.rapports[String(m.tour)] ?? [null, null, null, null, null];
    if (!liste[l.duelEnCours[1]] && !m.envoyes[l.duelEnCours[1]]) liste[l.duelEnCours[1]] = []; // abandon : duel perdu
    l.rapports[String(m.tour)] = liste;
    delete l.duelEnCours;
    ecrireLocal(l);
  }
  envoiEnCours = true;
  try {
    const liste = l.rapports[String(m.tour)] ?? [];
    for (let i = 0; i < 5; i++) {
      if (!liste[i] || m.envoyes[i]) continue;
      await appeler({ action: 'rapport', tour: m.tour, duel: i, tours: liste[i] });
      m.envoyes[i] = true;
    }
  } catch { /* réessayé à la prochaine lecture */ } finally { envoiEnCours = false; }
}

// Médailles et pièces de chaque match gagné, données une seule fois (gardé dans la sauvegarde).
export function crediterMatchsGagnes(col: Collection): number {
  const c = etat.c, moi = etat.moi;
  if (!c || !moi?.gagnes?.length) return 0;
  const deja = new Set(col.championnats?.[c.id] ?? []);
  const nouveaux = moi.gagnes.filter((r) => !deja.has(r));
  if (!nouveaux.length) return 0;
  for (const _ of nouveaux) {
    gagnerMedailles(col, CHAMPIONNAT.match.medailles);
    col.dollars += CHAMPIONNAT.match.pieces;
  }
  col.championnats = { ...(col.championnats ?? {}), [c.id]: [...deja, ...nouveaux] };
  return nouveaux.length;
}

export async function recupererChamp(): Promise<string> {
  const r = await appeler<{ recu: string }>({ action: 'recuperer' });
  if (etat.moi) etat.moi.recupere = true;
  return r.recu;
}

// Victoire en combat classé en ligne (contre un joueur) : comptée pour le coach si c'est lui qui a lutté (D1).
export async function noterVictoireClassee(carte: string) {
  try {
    await lireChampionnat();
    const m = etat.moi;
    if (!m?.inscrit || !m.equipe || m.equipe.coach.id !== carte || phaseChamp()?.phase !== 'tour') return;
    const r = await appeler<{ compte: boolean }>({ action: 'classe', carte });
    if (r.compte) m.classe = (m.classe ?? 0) + 1;
  } catch { /* pas de réseau : cette victoire ne compte pas */ }
}

// Mon équipe est-elle engagée (verrouillée) dans le championnat ?
export const equipeEngagee = () => !!etat.moi?.inscrit && !!etat.moi.enCourse;

// ---------- Administrateur ----------
export const creerChamp = (d: { titre: string; ouverture: string; finInscriptions: string; dureeTour: number }) => appeler<{ id: string }>({ action: 'creer', ...d });
export const arreterChamp = (id: string) => appeler({ action: 'arreter', id });
export const inscritsChamp = (id: string) => appeler<{ inscrits: { nom: string; inscrit: string; changements: number; ordi: boolean }[] }>({ action: 'inscrits', id });
export const ajouterOrdiChamp = (id: string, nombre: number, niveau: string) => appeler<{ fait: number }>({ action: 'ajouterOrdi', id, nombre, niveau });
export const retirerOrdiChamp = (id: string) => appeler<{ fait: number }>({ action: 'retirerOrdi', id });
