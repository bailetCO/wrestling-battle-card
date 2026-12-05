// Amis en ligne (Corentin, 04/12/2026), sans affichage. Règles : functions/src/amis-regles.ts.
// - Qui est en ligne parmi mes amis : fiches joueursEnLigne/<uid> (Firestore) de mes amis, cherchées par leur
//   identifiant de coach ; j'y apprends leur uid (gardé dans ma liste) et s'ils sont en combat (« occupe »).
// - Amitié mutuelle : j'écris amisUid/<moi>/<son uid> = true (base en direct) pour chaque ami vu en ligne, et je
//   lis amisUid/<son uid>/<moi> : mutuel si les deux existent.
// - Appels : appelsAmis/<destinataire>/<moi> = { type, code?, pseudo, t } ; Firebase n'accepte que si l'amitié
//   est mutuelle. J'écoute les miens en direct.
// - Messages privés : fonction « messagePrive » du serveur ; lecture directe de conversations/ (Firestore).

import { reactionConnue, reactionVisible } from '../../functions/src/reactions-regles';
import { REGLES } from '../moteur';
import { FIREBASE, chargerHeureServeur, connexion, appliquer, sessionActuelle, type Arbre } from './firebase';
import { gradeDe, niveauCompte, type Collection } from './collection';
import { ID_PERSONNAGE, fichePersonnage } from './personnage';
import { lireJoueur } from './joueurs-en-ligne';
import { badgesGagnes, statsPubliques } from './stats-joueur';
import { idConversation, profilAmiValide, type AmiVu, type ProfilAmi, type TypeAppel } from '../../functions/src/amis-regles';
import { pseudoAffichable } from '../../functions/src/clans-regles';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const API = `https://firestore.googleapis.com/v1/${RACINE}`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;
const adr = (jeton: string, chemin: string) => `${FIREBASE.base}/${chemin}.json?auth=${encodeURIComponent(jeton)}`;
type V = { stringValue?: string; integerValue?: string; timestampValue?: string; booleanValue?: boolean; arrayValue?: { values?: V[] }; mapValue?: { fields?: Record<string, V> } };

// ---------- Mes amis en ligne ----------

// Les fiches « en ligne » de mes amis (par identifiant de coach), et leur uid noté dans ma liste.
export async function lireAmisVus(c: Collection): Promise<Record<string, AmiVu>> {
  const ids = Object.keys(c.amis).filter((id) => /^[A-Za-z0-9_-]{1,40}$/.test(id));
  if (!ids.length) return {};
  const s = await connexion();
  const vus: Record<string, AmiVu> = {};
  for (let i = 0; i < ids.length; i += 30) {
    const r = await fetch(`${API}:runQuery`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'joueursEnLigne' }], where: { fieldFilter: { field: { fieldPath: 'idCoach' }, op: 'IN', value: { arrayValue: { values: ids.slice(i, i + 30).map((x) => ({ stringValue: x })) } } } }, limit: 30 } }),
    });
    if (!r.ok) continue;
    for (const d of (await r.json()) as { document?: { name: string; fields?: Record<string, V> } }[]) {
      const j = d.document ? lireJoueur(d.document.name, d.document.fields) : null;
      if (!j || j.uid === s.uid) continue;
      vus[j.idCoach] = { uid: j.uid, idCoach: j.idCoach, vu: j.vu, occupe: d.document?.fields?.occupe?.booleanValue === true };
    }
  }
  return vus;
}

// Mes liens d'amitié (écrits une fois par partie) et ceux de mes amis vers moi.
const liensEcrits = new Set<string>();
export async function noterLiens(uids: string[]): Promise<void> {
  const s = await connexion();
  await Promise.all(uids.filter((u) => !liensEcrits.has(u) && u !== s.uid).map(async (u) => {
    const r = await fetch(adr(s.jeton, `amisUid/${s.uid}/${u}`), { method: 'PUT', body: 'true' });
    if (r.ok) liensEcrits.add(u);
  }));
}
export async function retirerLien(uid: string): Promise<void> {
  const s = await connexion();
  liensEcrits.delete(uid);
  await fetch(adr(s.jeton, `amisUid/${s.uid}/${uid}`), { method: 'DELETE' });
}
const mutuelsConnus = new Map<string, { oui: boolean; quand: number }>();
export async function lireMutuels(uids: string[]): Promise<Set<string>> {
  const s = await connexion();
  await Promise.all(uids.map(async (u) => {
    const m = mutuelsConnus.get(u);
    if (m?.oui || (m && Date.now() - m.quand < 60_000)) return;
    const r = await fetch(adr(s.jeton, `amisUid/${u}/${s.uid}`)).catch(() => null);
    mutuelsConnus.set(u, { oui: !!r?.ok && (await r.json().catch(() => null)) === true, quand: Date.now() });
  }));
  return new Set(uids.filter((u) => mutuelsConnus.get(u)?.oui));
}

// ---------- Appels (invitations et nouvelles) ----------

export async function appeler(dest: string, type: TypeAppel, pseudo: string, code?: string): Promise<boolean> {
  const s = await connexion();
  const r = await fetch(adr(s.jeton, `appelsAmis/${dest}/${s.uid}`), { method: 'PUT', body: JSON.stringify({ type, pseudo: (pseudoAffichable(pseudo) || 'Coach').slice(0, 20), t: { '.sv': 'timestamp' }, ...(code ? { code } : {}) }) });
  return r.ok;
}
export async function effacerAppel(de: string): Promise<void> {
  const s = await connexion();
  await fetch(adr(s.jeton, `appelsAmis/${s.uid}/${de}`), { method: 'DELETE' }).catch(() => undefined);
}
// Écoute en direct de mes appels : fn(tous, maintenant) à chaque changement. Renvoie l'arrêt.
export function ecouterAppels(fn: (tous: Record<string, unknown> | null, maintenant: number) => void): () => void {
  let flux: EventSource | null = null;
  let arbre: Arbre = null;
  let fini = false;
  let relance: ReturnType<typeof setTimeout> | null = null;
  let decalage = 0;
  const ouvrir = async () => {
    if (fini) return;
    try {
      const s = await connexion();
      decalage = await chargerHeureServeur();
      if (fini) return;
      flux?.close();
      flux = new EventSource(adr(s.jeton, `appelsAmis/${s.uid}`));
      const recu = (type: 'put' | 'patch') => (ev: MessageEvent) => {
        try { const { path, data } = JSON.parse(ev.data) as { path: string; data: unknown }; arbre = appliquer(arbre, type, path, data); fn((arbre && typeof arbre === 'object' ? arbre : null) as Record<string, unknown> | null, Date.now() + decalage); } catch { /* illisible */ }
      };
      flux.addEventListener('put', recu('put'));
      flux.addEventListener('patch', recu('patch'));
      const relancer = () => { flux?.close(); relance = setTimeout(ouvrir, 5000); };
      flux.addEventListener('auth_revoked', relancer);
      flux.addEventListener('cancel', relancer);
    } catch { relance = setTimeout(ouvrir, 30_000); }
  };
  void ouvrir();
  return () => { fini = true; if (relance) clearTimeout(relance); flux?.close(); };
}

// ---------- Messages privés ----------

export interface MessagePrive { id: string; de: string; texte: string; quand: number; reaction?: string }

async function action<T>(data: Record<string, unknown>): Promise<T> {
  const s = await connexion();
  let r: Response;
  try { r = await fetch(`${FONCTIONS}/messagePrive`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ data }) }); }
  catch { throw new Error('Impossible de joindre le serveur : vérifie ta connexion internet.'); }
  const rep = (await r.json().catch(() => ({}))) as { result?: T; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? `Erreur ${r.status}`);
  return rep.result;
}
export const envoyerMessagePrive = (ami: string, texte: string, age15: boolean) => action<{ ok: boolean }>({ action: 'envoyer', ami, texte, age15 });
export const envoyerReactionPrivee = (ami: string, reaction: string) => action<{ ok: boolean }>({ action: 'envoyer', ami, reaction });
export const signalerMessagePrive = (ami: string, id: string) => action<{ ok: boolean }>({ action: 'signaler', ami, id });

// ---------- Profil vu par les amis (« Voir le profil », 04/12/2026) ----------

// Mon profil tel que mes amis mutuels le verront : pseudo, niveau du compte, fiche de ma carte Personnage.
export function monProfilAmi(c: Collection): ProfilAmi | null {
  const f = fichePersonnage(c.personnage, c.coach);
  return profilAmiValide({ pseudo: c.coach ?? '', niveau: niveauCompte(c), perso: f ? { ...f, gr: gradeDe(c, ID_PERSONNAGE) } : null, stats: statsPubliques(c), badges: badgesGagnes(c) });
}
// Publié au plus une fois par jour, ou dès qu'il change ; seulement avec un vrai compte et au moins un ami.
const CLE_PROFIL = 'wbc-profil-ami';
export async function publierProfilAmi(c: Collection): Promise<void> {
  if (!Object.keys(c.amis).length) return;
  const s = sessionActuelle(); // pas d'appel réseau sans vrai compte
  if (!s?.compte) return;
  const p = monProfilAmi(c);
  if (!p) return;
  const cle = `${s.uid}|${JSON.stringify(p)}`;
  let avant: { cle?: string; t?: number } = {};
  try { avant = JSON.parse(localStorage.getItem(CLE_PROFIL) ?? '{}'); } catch { /* rien */ }
  if (avant.cle === cle && Date.now() - (avant.t ?? 0) < 86_400_000) return;
  await action<{ ok: boolean }>({ action: 'publierProfil', profil: p });
  try { localStorage.setItem(CLE_PROFIL, JSON.stringify({ cle, t: Date.now() })); } catch { /* rien */ }
}
// Le profil d'un ami mutuel (null : il n'a pas encore ouvert une version du jeu qui le publie).
export async function lireProfilAmi(ami: string): Promise<ProfilAmi | null> {
  const r = await action<{ profil: unknown }>({ action: 'profil', ami });
  return r.profil ? profilAmiValide(r.profil) : null;
}

// Les messages d'une conversation, du plus ancien au plus récent (vide si elle n'existe pas encore).
export async function lireConversation(ami: string): Promise<MessagePrive[]> {
  const s = await connexion();
  const conv = idConversation(s.uid, ami);
  if (!conv) return [];
  const r = await fetch(`${API}/conversations/${conv}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'messages' }], orderBy: [{ field: { fieldPath: 'quand' }, direction: 'DESCENDING' }], limit: REGLES.amisEnLigne.messagesGardes } }),
  });
  if (!r.ok) return [];
  return ((await r.json()) as { document?: { name: string; fields?: Record<string, V> } }[]).flatMap((d) => {
    const f = d.document?.fields;
    if (!f) return [];
    const reaction = reactionConnue(f.reaction?.stringValue) ? f.reaction!.stringValue : undefined;
    return [{ id: d.document!.name.split('/').pop() ?? '', de: f.de?.stringValue ?? '', texte: f.texte?.stringValue ?? '', quand: Number(f.quand?.integerValue ?? 0), ...(reaction ? { reaction } : {}) }];
  }).reverse().filter((m) => !m.reaction || reactionVisible(m.quand, Date.now())); // réactions : 1 h (0.97.0)
}

// Dernier message de chacune de mes conversations : uid de l'ami → { de, quand }.
export async function lireDerniers(): Promise<Record<string, { de: string; quand: number }>> {
  const s = await connexion();
  if (!s.compte) return {};
  const r = await fetch(`${API}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'conversations' }], where: { fieldFilter: { field: { fieldPath: 'membres' }, op: 'ARRAY_CONTAINS', value: { stringValue: s.uid } } }, limit: 100 } }),
  });
  if (!r.ok) return {};
  const res: Record<string, { de: string; quand: number }> = {};
  for (const d of (await r.json()) as { document?: { fields?: Record<string, V> } }[]) {
    const f = d.document?.fields;
    const ami = (f?.membres?.arrayValue?.values ?? []).map((v) => v.stringValue ?? '').find((u) => u && u !== s.uid);
    const dn = f?.dernier?.mapValue?.fields;
    if (ami && dn) res[ami] = { de: dn.de?.stringValue ?? '', quand: Number(dn.quand?.integerValue ?? 0) };
  }
  return res;
}
// Lu jusqu'à quand, par ami (sur ce téléphone).
const CLE_LU = 'wbc-prives-lu';
const lus = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(CLE_LU) ?? '{}') as Record<string, number>; } catch { return {}; } };
export const luJusqua = (ami: string) => lus()[ami] ?? 0;
export function noterLuPrive(ami: string, quand: number) { try { const l = lus(); if (quand > (l[ami] ?? 0)) { l[ami] = quand; localStorage.setItem(CLE_LU, JSON.stringify(l)); } } catch { /* navigation privée */ } }
