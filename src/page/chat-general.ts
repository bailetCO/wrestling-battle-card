// Chat général tenu par JARVIS (Corentin, 04/12/2026), côté jeu, sans affichage.
// Lecture directe dans Firestore (chatGeneral/, joueurs connectés) ; écriture par le serveur (fonction « chat »,
// functions/src/chat-general.ts) : envoyer, signaler, supprimer, et les actions de l'administrateur.
// Pastille : nombre de messages arrivés depuis ma dernière visite du chat (date gardée sur ce téléphone),
// sur l'onglet « Chat » de Social et sur le badge rond de JARVIS.

import { FIREBASE, connexion } from './firebase';
import { reactionConnue, sansReactionsPassees } from '../../functions/src/reactions-regles';
import { epinglesVisibles, imageAnnonceValide, lienAnnonceValide, type MessageChat } from '../../functions/src/chat-general-regles';
import { EVENEMENT_NOEL, GROUPES_NOEL } from '../moteur';
import { evenementNoelEnCours, queteNoelDu, texteRecompenseNoel } from './noel';

export type MessageLu = MessageChat & { id: string };
const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;
type V = { stringValue?: string; integerValue?: string; booleanValue?: boolean; mapValue?: { fields?: Record<string, V> }; arrayValue?: { values?: V[] } };

// Fiche Firestore → message (null si abîmée).
export function lireMessageChat(nom: string, f: Record<string, V> | undefined): MessageLu | null {
  if (!f) return null;
  const type = f.type?.stringValue;
  if (type !== 'joueur' && type !== 'jarvis' && type !== 'equipe') return null;
  const quand = Number(f.quand?.integerValue ?? NaN);
  if (!Number.isFinite(quand)) return null;
  const c = f.cite?.mapValue?.fields;
  return {
    id: nom.split('/').pop() ?? '', uid: f.uid?.stringValue ?? '', pseudo: f.pseudo?.stringValue ?? '', texte: f.texte?.stringValue ?? '', quand, type,
    ...(f.epingle?.booleanValue ? { epingle: true } : {}), ...(f.masque?.booleanValue ? { masque: true } : {}),
    ...(c ? { cite: { pseudo: c.pseudo?.stringValue ?? '', texte: c.texte?.stringValue ?? '' } } : {}),
    // Annonce de JARVIS (image du Kit communication, bouton vers un écran du jeu) : seulement des valeurs sûres.
    ...(type === 'jarvis' && imageAnnonceValide(f.image?.stringValue) ? { image: f.image!.stringValue } : {}),
    ...(type === 'jarvis' && lienAnnonceValide(f.lien?.stringValue) ? { lien: f.lien!.stringValue, bouton: (f.bouton?.stringValue ?? 'Voir').slice(0, 40) } : {}),
    ...(f.epingleJusqua?.integerValue ? { epingleJusqua: Number(f.epingleJusqua.integerValue) } : {}),
    ...(reactionConnue(f.reaction?.stringValue) ? { reaction: f.reaction!.stringValue } : {}),
    signalePar: (f.signalePar?.arrayValue?.values ?? []).map((v) => v.stringValue ?? '').filter(Boolean),
  };
}

async function requete(structuredQuery: unknown): Promise<MessageLu[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ structuredQuery }),
  });
  if (!r.ok) throw new Error(`Lecture du chat impossible (${r.status})`);
  return ((await r.json()) as { document?: { name: string; fields?: Record<string, V> } }[])
    .map((d) => (d.document ? lireMessageChat(d.document.name, d.document.fields) : null)).filter((m): m is MessageLu => !!m);
}

// Les messages (du plus ancien au plus récent) et les épinglés (même plus anciens que les 100 derniers).
export async function lireChat(): Promise<{ messages: MessageLu[]; epingles: MessageLu[] }> {
  const [derniers, epingles] = await Promise.all([
    requete({ from: [{ collectionId: 'chatGeneral' }], orderBy: [{ field: { fieldPath: 'quand' }, direction: 'DESCENDING' }], limit: 100 }),
    requete({ from: [{ collectionId: 'chatGeneral' }], where: { fieldFilter: { field: { fieldPath: 'epingle' }, op: 'EQUAL', value: { booleanValue: true } } }, limit: 10 }),
  ]);
  // Seules les 3 dernières annonces (5 jours au plus) restent en haut, même si le serveur ne les a pas encore rangées.
  const haut = epinglesVisibles(epingles, Date.now());
  const ids = new Set(haut.map((m) => m.id));
  const enFil = (m: MessageLu): MessageLu => (m.epingle && !ids.has(m.id) ? { ...m, epingle: false } : m);
  // Les réactions de plus d'une heure disparaissent (0.97.0).
  return { messages: sansReactionsPassees(derniers.reverse().map(enFil), Date.now()), epingles: haut };
}

// ---------- Pastille des nouveaux messages ----------
const CLE_LU = 'wbc-chat-general-lu';
export function dateLu(): number { try { return Number(localStorage.getItem(CLE_LU)) || 0; } catch { return 0; } }
export function noterLu(quand: number) { try { if (quand > dateLu()) localStorage.setItem(CLE_LU, String(quand)); } catch { /* navigation privée */ } }
// Nouveaux messages : arrivés depuis ma dernière visite, sauf les miens.
export const nonLus = (messages: MessageChat[], lu: number, moi: string | null) => messages.filter((m) => m.quand > lu && m.uid !== moi).length;
let compte = 0;
let luLe = 0;
export const pastilleChat = () => compte;
// Relit les derniers messages (au plus une fois par minute) ; true si le nombre a changé.
export async function verifierNouveaux(moi: string | null): Promise<boolean> {
  if (Date.now() - luLe < 60_000) return false;
  luLe = Date.now();
  const lu = dateLu();
  const derniers = await requete({ from: [{ collectionId: 'chatGeneral' }], orderBy: [{ field: { fieldPath: 'quand' }, direction: 'DESCENDING' }], limit: 20 });
  // Premier passage sur ce téléphone : on ne compte pas tout l'historique, seulement la suite.
  if (!lu) { noterLu(derniers[0]?.quand ?? Date.now()); return majCompte(0); }
  return majCompte(nonLus(derniers, lu, moi));
}
export function majCompte(n: number): boolean { const c = n !== compte; compte = n; return c; }

// ---------- Actions (serveur) ----------
export async function actionChat<T = { ok: boolean }>(data: Record<string, unknown>): Promise<T> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/chat`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ data }) });
  } catch {
    throw new Error('Impossible de joindre le serveur : vérifie ta connexion internet.');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: T; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? `Erreur ${r.status}`);
  return rep.result;
}

// ---------- Infos d'événement, épinglées par JARVIS en haut du chat ----------
export interface InfoEvenement { titre: string; texte: string; lien?: string }
const dateFr = (j: string) => new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
// `tournoi` : la ligne du Tournoi de Noël (décompte), donnée par l'écran (vide sans tournoi à montrer).
export function infosEvenement(jour: string, tournoi: { titre: string; ligne: string } | null): InfoEvenement[] {
  const l: InfoEvenement[] = [];
  if (tournoi) l.push({ titre: `🏆 ${tournoi.titre}`, texte: tournoi.ligne, lien: '#tournoi-noel' });
  if (evenementNoelEnCours(jour)) {
    const q = queteNoelDu(jour);
    if (q) l.push({ titre: `❄ Quête de Noël : ${q.titre}`, texte: `À la clé : ${texteRecompenseNoel(q.recompense)}.`, lien: '#quetes' });
    const g = GROUPES_NOEL.find((x) => jour < x.devoile);
    if (g) l.push({ titre: '❄ Nouvelles cartes Noël', texte: `Le ${dateFr(g.devoile)} : les cartes au ${g.court}, dans la Collection et les boosters.`, lien: '#collection' });
    else l.push({ titre: '❄ Série Noël', texte: `Toutes les cartes sont dévoilées : à toi de les gagner jusqu'au ${dateFr(EVENEMENT_NOEL.fin)}.`, lien: '#collection' });
  }
  return l;
}
