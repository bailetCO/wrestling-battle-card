// Clans, côté jeu (étape C1, 29/11/2026) : lecture des clans dans la base en ligne, et appel de la
// fonction du serveur « clan » pour tout ce qui les modifie. Règles : functions/src/clans-regles.ts.
// Sans affichage (écrans : src/page/ecrans/clan.ts).

import { FIREBASE, connexion } from './firebase';
import { compteActuel } from './compte';
import { gradeDe, type Collection } from './collection';
import { ID_PERSONNAGE, fichePersonnage, personnageComplet } from './personnage';
import type { Clan, Demande } from '../../functions/src/clans-regles';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const BASE = `https://firestore.googleapis.com/v1/${DOCS}`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export type { Clan, Demande };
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
  return { pseudo: c.coach ?? '', idCoach: c.idCoach, perso: f ? { ...f, gr: gradeDe(c, ID_PERSONNAGE) } : null };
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

async function lireDoc(chemin: string): Promise<Record<string, unknown> | null> {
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
  return id ? lireClan(id) : null;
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
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Les clans ne sont pas encore en ligne.' : `Erreur ${r.status}`));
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
