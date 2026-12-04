// Clans, côté jeu (étape C1, 29/11/2026) : lecture des clans dans la base en ligne, et appel de la
// fonction du serveur « clan » pour tout ce qui les modifie. Règles : functions/src/clans-regles.ts.
// Sans affichage (écrans : src/page/ecrans/clan.ts).

import { medaillesPuissance } from '../../functions/src/puissance-clan';
import { FIREBASE, connexion } from './firebase';
import { compteActuel } from './compte';
import { gradeDe, type Collection } from './collection';
import { ID_PERSONNAGE, fichePersonnage, personnageComplet } from './personnage';
import type { Clan, Demande, GuerreClan, MessageClan, MoisClan } from '../../functions/src/clans-regles';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const BASE = `https://firestore.googleapis.com/v1/${DOCS}`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export type { Clan, Demande, MessageClan };
export interface ClanLu extends Clan { id: string }

// Peut entrer dans un clan : un vrai compte (pas anonyme) et un personnage créé. null si oui, sinon la raison.
export function conditionClan(c: Collection): 'compte' | 'personnage' | null {
  if (!compteActuel()) return 'compte';
  if (!personnageComplet(c.personnage)) return 'personnage';
  return null;
}

// Profil envoyé au serveur : pseudo, identifiant de coach, fiche du personnage (avec son niveau).
export function profilClan(c: Collection) {
  const f = fichePersonnage(c.personnage, c.coach);
  return { pseudo: c.coach ?? '', idCoach: c.idCoach, perso: f ? { ...f, gr: gradeDe(c, ID_PERSONNAGE) } : null, medailles: medaillesPuissance(c.medailles) };
}

// ---------- Lecture (format de Firestore → objets simples) ----------

type Valeur = { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; nullValue?: null;
  mapValue?: { fields?: Record<string, Valeur> }; arrayValue?: { values?: Valeur[] }; timestampValue?: string };
export function depuisValeur(v: Valeur): unknown {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue!);
  if ('mapValue' in v) return depuisChamps(v.mapValue?.fields ?? {});
  if ('arrayValue' in v) return (v.arrayValue?.values ?? []).map(depuisValeur);
  return null;
}
export const depuisChamps = (f: Record<string, Valeur>): Record<string, unknown> => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, depuisValeur(v)]));

export async function lireDoc(chemin: string): Promise<Record<string, unknown> | null> {
  const s = await connexion();
  const r = await fetch(`${BASE}/${chemin}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  return depuisChamps(((await r.json()) as { fields?: Record<string, Valeur> }).fields ?? {});
}

export async function lireClan(id: string): Promise<ClanLu | null> {
  const d = await lireDoc(`clans/${id}`);
  return d ? { ...(d as unknown as Clan), id } : null;
}

// Le clan du joueur connecté (null s'il n'en a pas, ou pas de compte).
export async function lireMonClan(): Promise<ClanLu | null> {
  if (!compteActuel()) return null;
  const s = await connexion();
  const lien = await lireDoc(`joueursClan/${s.uid}`);
  const id = typeof lien?.clan === 'string' ? lien.clan : null;
  poleConnu = id ?? '';
  return id ? lireClan(id) : null;
}
// Le pôle du joueur (étape 6) : '' s'il n'en a pas, null tant qu'on ne l'a pas lu pendant cette visite.
let poleConnu: string | null = null;
export async function monPole(): Promise<string | null> {
  if (!compteActuel()) return null;
  if (poleConnu === null) await lireMonClan().catch(() => null);
  return poleConnu || null;
}

// Recherche par le début du nom (sans accents ni espaces), 10 clans au plus.
export async function chercherClans(texte: string): Promise<ClanLu[]> {
  const cle = texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (cle.length < 2) return [];
  const s = await connexion();
  const q = { structuredQuery: { from: [{ collectionId: 'clans' }], where: { compositeFilter: { op: 'AND', filters: [
    { fieldFilter: { field: { fieldPath: 'nomCle' }, op: 'GREATER_THAN_OR_EQUAL', value: { stringValue: cle } } },
    { fieldFilter: { field: { fieldPath: 'nomCle' }, op: 'LESS_THAN', value: { stringValue: `${cle}` } } },
  ] } }, orderBy: [{ field: { fieldPath: 'nomCle' } }], limit: 10 } };
  const r = await fetch(`${BASE}:runQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Recherche refusée (${r.status})`);
  const lignes = (await r.json()) as { document?: { name: string; fields?: Record<string, Valeur> } }[];
  return lignes.filter((l) => l.document).map((l) => ({ ...(depuisChamps(l.document!.fields ?? {}) as unknown as Clan), id: l.document!.name.split('/').pop()! }));
}

// Demandes en attente (Coach et adjoints seulement).
export async function lireDemandes(id: string): Promise<(Demande & { uid: string })[]> {
  const s = await connexion();
  const r = await fetch(`${BASE}/clans/${id}/demandes?pageSize=50`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (!r.ok) return [];
  const d = (await r.json()) as { documents?: { name: string; fields?: Record<string, Valeur> }[] };
  return (d.documents ?? []).map((x) => ({ ...(depuisChamps(x.fields ?? {}) as unknown as Demande), uid: x.name.split('/').pop()! }));
}

// Ma demande en attente pour ce clan ?
export async function maDemande(id: string): Promise<boolean> {
  const s = await connexion();
  return !!(await lireDoc(`clans/${id}/demandes/${s.uid}`).catch(() => null));
}

export const monUid = async () => (await connexion()).uid;

// ---------- Actions (fonction du serveur « clan ») ----------

export async function actionClan(action: string, donnees: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/clan`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ data: { action, ...donnees } }),
    });
  } catch {
    throw new Error('Impossible de joindre le serveur : vérifie ta connexion.');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: Record<string, unknown>; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Les pôles ne sont pas encore en ligne.' : `Erreur ${r.status}`));
  return rep.result;
}

// ---------- Lien d'invitation ----------

export const lienClan = (code: string) => `${location.origin}${location.pathname}?clan=${code}`;
const CLE_LIEN = 'wbc-lien-clan';
// Au lancement : un lien d'invitation de clan dans l'adresse est gardé pour la session (rejoint
// ensuite depuis l'écran du clan, une fois le compte et le personnage prêts).
export function lireLienClan(): string | null {
  try {
    const adresse = new URL(location.href);
    const code = (adresse.searchParams.get('clan') ?? '').toUpperCase();
    if (adresse.searchParams.has('clan')) {
      adresse.searchParams.delete('clan');
      history.replaceState(null, '', `${adresse.pathname}${adresse.search}${adresse.hash}`);
      if (/^[A-HJ-NP-Z2-9]{6}$/.test(code)) sessionStorage.setItem(CLE_LIEN, code);
    }
    return sessionStorage.getItem(CLE_LIEN);
  } catch { return null; }
}
export const oublierLienClan = () => { try { sessionStorage.removeItem(CLE_LIEN); } catch { /* rien */ } };

// ---------- Chat (étape C2) ----------

// Les 100 derniers messages, du plus ancien au plus récent.
export async function lireMessages(id: string): Promise<(MessageClan & { id: string })[]> {
  const s = await connexion();
  const q = { structuredQuery: { from: [{ collectionId: 'messages' }], orderBy: [{ field: { fieldPath: 'quand' }, direction: 'DESCENDING' }], limit: 100 } };
  const r = await fetch(`${BASE}/clans/${id}:runQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Lecture du chat refusée (${r.status})`);
  const lignes = (await r.json()) as { document?: { name: string; fields?: Record<string, Valeur> } }[];
  return lignes.filter((l) => l.document).map((l) => ({ ...(depuisChamps(l.document!.fields ?? {}) as unknown as MessageClan), id: l.document!.name.split('/').pop()! })).reverse();
}

// Âge déclaré pour le chat (réservé aux 15 ans et plus) et chat masqué : réglages de ce téléphone.
const CLE_AGE = 'wbc-chat-15ans';
const CLE_MASQUE = 'wbc-chat-masque';
const lireCle = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrireCle = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* navigation privée */ } };
export const ageChat = (): 'oui' | 'non' | null => { const v = lireCle(CLE_AGE); return v === 'oui' || v === 'non' ? v : null; };
export const declarerAgeChat = (oui: boolean) => ecrireCle(CLE_AGE, oui ? 'oui' : 'non');
export const chatMasque = () => lireCle(CLE_MASQUE) === '1';
export const masquerChat = (oui: boolean) => ecrireCle(CLE_MASQUE, oui ? '1' : null);

// ---------- Guerre de clan (étape C3) ----------

// Points du clan pour la semaine (null : personne n'a encore joué).
export async function lireGuerre(id: string, semaine: string): Promise<GuerreClan | null> {
  return (await lireDoc(`guerresClans/${semaine}_${id}`)) as GuerreClan | null;
}

// ---------- Classement des clans (étape C4) ----------

export type PeriodeClans = { collection: 'guerresClans'; champ: 'semaine'; cle: string } | { collection: 'guerresClansMois'; champ: 'mois'; cle: string };
export type LigneClan = (GuerreClan | MoisClan) & { place?: number };

// Les meilleurs clans de la période (triés par points), `n` au plus.
export async function lireClassementClans(p: PeriodeClans, n: number): Promise<LigneClan[]> {
  const s = await connexion();
  const q = { structuredQuery: { from: [{ collectionId: p.collection }],
    where: { fieldFilter: { field: { fieldPath: p.champ }, op: 'EQUAL', value: { stringValue: p.cle } } },
    orderBy: [{ field: { fieldPath: 'points' }, direction: 'DESCENDING' }], limit: n } };
  const r = await fetch(`${BASE}:runQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Classement indisponible (${r.status})`);
  const lignes = (await r.json()) as { document?: { fields?: Record<string, Valeur> } }[];
  return lignes.filter((l) => l.document).map((l) => depuisChamps(l.document!.fields ?? {}) as unknown as LigneClan);
}

// La ligne d'un clan pour la période (null : il n'a pas joué).
export async function lireLigneClan(p: PeriodeClans, id: string): Promise<LigneClan | null> {
  return (await lireDoc(`${p.collection}/${p.cle}_${id}`)) as LigneClan | null;
}

// Classement par puissance (1er/12/2026) : les fiches puissanceClans/<id> écrites par le serveur à chaque
// changement d'un pôle (clan), des plus puissants aux moins puissants.
export interface LignePuissance { clan: string; nom: string; puissance: number; membres: number }
export async function lireClassementPuissance(n: number): Promise<LignePuissance[]> {
  const s = await connexion();
  const q = { structuredQuery: { from: [{ collectionId: 'puissanceClans' }], orderBy: [{ field: { fieldPath: 'puissance' }, direction: 'DESCENDING' }], limit: n } };
  const r = await fetch(`${BASE}:runQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Classement indisponible (${r.status})`);
  const lignes = (await r.json()) as { document?: { name: string; fields?: Record<string, Valeur> } }[];
  return lignes.filter((l) => l.document).map((l) => ({ clan: l.document!.name.split('/').pop()!, ...(depuisChamps(l.document!.fields ?? {}) as Omit<LignePuissance, 'clan'>) }));
}
export async function lireLignePuissance(id: string): Promise<LignePuissance | null> {
  const d = await lireDoc(`puissanceClans/${id}`);
  return d ? { clan: id, ...(d as Omit<LignePuissance, 'clan'>) } : null;
}
// Combien de pôles sont plus puissants (rang d'un pôle hors du haut de la liste).
export async function puissanceDevant(puissance: number): Promise<number> {
  const s = await connexion();
  const q = { structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: { from: [{ collectionId: 'puissanceClans' }],
    where: { fieldFilter: { field: { fieldPath: 'puissance' }, op: 'GREATER_THAN', value: { integerValue: String(puissance) } } } } } };
  const r = await fetch(`${BASE}:runAggregationQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Rang indisponible (${r.status})`);
  const rep = (await r.json()) as { result?: { aggregateFields?: { n?: { integerValue?: string } } } }[];
  return Number(rep[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
}

// Combien de clans ont plus de points (pour donner le rang d'un clan hors du haut de la liste).
export async function clansDevant(p: PeriodeClans, points: number): Promise<number> {
  const s = await connexion();
  const q = { structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: { from: [{ collectionId: p.collection }],
    where: { compositeFilter: { op: 'AND', filters: [
      { fieldFilter: { field: { fieldPath: p.champ }, op: 'EQUAL', value: { stringValue: p.cle } } },
      { fieldFilter: { field: { fieldPath: 'points' }, op: 'GREATER_THAN', value: { integerValue: String(points) } } },
    ] } } } } };
  const r = await fetch(`${BASE}:runAggregationQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Rang indisponible (${r.status})`);
  const rep = (await r.json()) as { result?: { aggregateFields?: { n?: { integerValue?: string } } } }[];
  return Number(rep[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
}
