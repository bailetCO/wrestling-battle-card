// Firebase (Google) : connexion anonyme des joueurs et salles des combats entre amis.
// Le jeu parle à Firebase par de simples appels web, sans la bibliothèque Firebase (lourde) :
//   - connexion anonyme (Identity Toolkit) : chaque téléphone reçoit un identifiant tiré au
//     hasard, sans nom ni e-mail, gardé dans le navigateur ;
//   - Realtime Database : chaque joueur écrit son état dans salles/<code>/<identifiant>, et
//     reçoit en direct (flux « EventSource ») les états des autres joueurs de la salle.
// La sécurité est assurée par les règles du projet Firebase (dossier firebase/ du dépôt).
// Ces réglages ne sont pas secrets : Google les prévoit pour être visibles dans le jeu.

import type { Pair, Salle } from './enligne';
import { noterHeureServeur } from './heure';

export const FIREBASE = {
  apiKey: 'AIzaSyC4n2njBnh7ajyXX75veCIQeoszSSj77oY',
  projectId: 'wrestling-battle-card',
  base: 'https://wrestling-battle-card-default-rtdb.europe-west1.firebasedatabase.app',
  // Identifiant client web Google (console Firebase → Authentication → Google → Configuration du SDK Web).
  // Vide : le bouton « Continuer avec Google » n'est pas affiché (connexion par e-mail seulement).
  googleClientId: '626474743975-dsh3og0ahbj7h0tjch901vf9jkusrt01.apps.googleusercontent.com',
  // Notifications (28/11/2026) : application web du projet (Paramètres du projet → Général) et clé
  // publique « Web Push » (Paramètres du projet → Cloud Messaging → Certificats Web Push).
  appId: '1:626474743975:web:f16df117aef6aa5d158382',
  messagingSenderId: '626474743975',
  vapidKey: 'BIvkl8IJQdHoH2mWxL1B0galI2e48Cn07JuFr5qsdljDEipSo7Qx5VTHaFudLdoDginjrNH164oh98IzsyAfXRA',
};

// ---------- Connexion anonyme ----------

// compte : présent quand le joueur s'est connecté à un vrai compte (Google ou e-mail), sinon anonyme.
export type Session = { uid: string; jeton: string; renouvellement: string; expire: number; compte?: { email: string; fournisseur: string } };
const CLE = 'wbc-firebase';

let session: Session | null = null;
let enCours: Promise<Session> | null = null;

const lire = (): Session | null => {
  try {
    const s = JSON.parse(localStorage.getItem(CLE) ?? 'null');
    // Une session abîmée (jetons « undefined », ancien bug de la connexion Google) est oubliée.
    const ok = (v: unknown) => typeof v === 'string' && v !== '' && v !== 'undefined';
    return s && ok(s.uid) && ok(s.renouvellement) ? s : null;
  } catch {
    return null;
  }
};
const garder = (s: Session) => {
  try { localStorage.setItem(CLE, JSON.stringify(s)); } catch { /* navigation privée */ }
};

async function appel(url: string, corps: object): Promise<Record<string, unknown>> {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Firebase : ${(d as { error?: { message?: string } }).error?.message ?? r.status}`);
  return d as Record<string, unknown>;
}

// Rend une session valide (jeton d'au moins 5 minutes), en se connectant ou en renouvelant si besoin.
export function connexion(): Promise<Session> {
  session ??= lire();
  if (session && session.jeton && session.expire - Date.now() > 5 * 60_000) return Promise.resolve(session);
  enCours ??= (async () => {
    try {
      let s: Session;
      if (session) {
        const d = await appel(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, { grant_type: 'refresh_token', refresh_token: session.renouvellement });
        s = { ...session, uid: String(d.user_id), jeton: String(d.id_token), renouvellement: String(d.refresh_token), expire: Date.now() + Number(d.expires_in) * 1000 };
      } else {
        const d = await appel(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE.apiKey}`, { returnSecureToken: true });
        s = { uid: String(d.localId), jeton: String(d.idToken), renouvellement: String(d.refreshToken), expire: Date.now() + Number(d.expiresIn) * 1000 };
      }
      session = s;
      garder(s);
      return s;
    } finally {
      enCours = null;
    }
  })();
  return enCours;
}

// Session actuelle sans réseau (null si jamais connecté), et changement de session (connexion à un
// compte, ou déconnexion : null = une nouvelle session anonyme sera créée au prochain besoin).
export const sessionActuelle = (): Session | null => (session ??= lire());
export function changerSession(s: Session | null) {
  session = s;
  if (s) garder(s);
  else try { localStorage.removeItem(CLE); } catch { /* navigation privée */ }
}
export { appel as appelFirebase };

// ---------- Arbre reçu en direct (événements « put » et « patch » de la Realtime Database) ----------

export type Arbre = Record<string, unknown> | null;

// Applique un événement à la copie locale de la salle. « put » remplace ce qui est au chemin
// (null = effacé), « patch » met à jour quelques enfants du chemin.
export function appliquer(arbre: Arbre, type: 'put' | 'patch', chemin: string, donnees: unknown): Arbre {
  const parts = chemin.split('/').filter(Boolean);
  const copie = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' ? { ...(x as Record<string, unknown>) } : {});
  const ecrire = (noeud: unknown, i: number): unknown => {
    if (i === parts.length) {
      if (type === 'put') return donnees;
      const n = copie(noeud);
      for (const [k, v] of Object.entries((donnees ?? {}) as Record<string, unknown>)) {
        if (v === null) delete n[k];
        else n[k] = v;
      }
      return n;
    }
    const n = copie(noeud);
    const v = ecrire(n[parts[i]], i + 1);
    if (v === null || v === undefined) delete n[parts[i]];
    else n[parts[i]] = v;
    return Object.keys(n).length ? n : null;
  };
  const r = ecrire(arbre, 0);
  return r && typeof r === 'object' ? (r as Record<string, unknown>) : null;
}

// Les autres joueurs de la salle, le plus récent d'abord. Un état sans signe de vie depuis
// 90 secondes est ignoré (page fermée, ou vieille salle au même code).
export function pairsDe(arbre: Arbre, moi: string, maintenant = Date.now(), decalage = 0): Pair[] {
  const res: { peer: string; presence: Record<string, unknown>; t: number }[] = [];
  for (const [peer, x] of Object.entries(arbre ?? {})) {
    if (peer === moi || !x || typeof x !== 'object') continue;
    const { p, t } = x as { p?: unknown; t?: unknown };
    if (typeof p !== 'string' || typeof t !== 'number' || maintenant + decalage - t > 90_000) continue;
    try {
      const presence = JSON.parse(p);
      if (presence && typeof presence === 'object') res.push({ peer, presence, t });
    } catch { /* état illisible : ignoré */ }
  }
  return res.sort((a, b) => b.t - a.t).map(({ peer, presence }) => ({ peer, presence }));
}

// ---------- La salle ----------

export const TAILLE_MAX = 30_000; // caractères, la même limite que dans les règles Firebase

export function salleFirebase(code: string): Salle {
  const ecouteurs = new Set<() => void>();
  const prevenir = () => ecouteurs.forEach((f) => f());
  let arbre: Arbre = null;
  let flux: EventSource | null = null;
  let ouvert = false;
  let fini = false;
  let mien: string | null = null;
  let uid = '';
  let decalage = 0; // horloge du serveur moins horloge du téléphone
  let attente: ReturnType<typeof setTimeout> | null = null;

  const adresse = (s: Session, chemin = '') => `${FIREBASE.base}/salles/${code}${chemin}.json?auth=${encodeURIComponent(s.jeton)}`;

  // Les écritures partent une par une, dans l'ordre : deux envois lancés en même temps pourraient
  // arriver dans le désordre, et l'ami verrait alors un état plus ancien que le dernier publié.
  let chaine: Promise<void> = Promise.resolve();
  const ecrire = (corps: object) => {
    chaine = chaine.then(async () => {
      if (fini) return;
      try {
        const s = await connexion();
        await fetch(adresse(s, `/${s.uid}`), { method: 'PATCH', body: JSON.stringify(corps) });
      } catch { /* réseau absent : le battement réessaiera */ }
    });
    return chaine;
  };
  const envoyer = () => mien !== null && ecrire({ p: mien, t: { '.sv': 'timestamp' } });

  const ecouter = async () => {
    if (fini) return;
    try {
      const s = await connexion();
      uid = s.uid;
      const d = await fetch(`${FIREBASE.base}/.info/serverTimeOffset.json?auth=${encodeURIComponent(s.jeton)}`).then((r) => r.json()).catch(() => 0);
      decalage = typeof d === 'number' ? d : 0;
      flux?.close();
      flux = new EventSource(adresse(s));
      const recu = (type: 'put' | 'patch') => (ev: MessageEvent) => {
        try {
          const { path, data } = JSON.parse(ev.data) as { path: string; data: unknown };
          arbre = appliquer(arbre, type, path, data);
          ouvert = true;
          prevenir();
        } catch { /* message illisible */ }
      };
      flux.addEventListener('put', recu('put'));
      flux.addEventListener('patch', recu('patch'));
      // Jeton expiré (toutes les heures) ou accès refusé : on se reconnecte avec un jeton neuf.
      const relancer = () => { ouvert = false; prevenir(); flux?.close(); attente = setTimeout(ecouter, 1500); };
      flux.addEventListener('auth_revoked', relancer);
      flux.addEventListener('cancel', relancer);
      flux.onerror = () => { if (ouvert) { ouvert = false; prevenir(); } };
      flux.onopen = () => envoyer();
    } catch {
      attente = setTimeout(ecouter, 5000);
    }
  };
  ecouter();
  // Toutes les 10 s : signe de vie, et un ami silencieux depuis 90 s disparaît de la liste.
  const battement = setInterval(() => { ecrire({ t: { '.sv': 'timestamp' } }); prevenir(); }, 10_000);

  return {
    publier(p) {
      const texte = JSON.stringify(p);
      if (texte.length > TAILLE_MAX) return; // ne devrait jamais arriver : refusé par Firebase
      mien = texte;
      envoyer();
    },
    pairs: () => pairsDe(arbre, uid, Date.now(), decalage),
    surChangement(fn) {
      ecouteurs.add(fn);
      return () => ecouteurs.delete(fn);
    },
    connecte: () => ouvert,
    quitter() {
      fini = true;
      clearInterval(battement);
      if (attente) clearTimeout(attente);
      flux?.close();
      // On efface son état de la salle (la salle disparaît quand les deux sont partis).
      connexion().then((s) => fetch(adresse(s, `/${s.uid}`), { method: 'DELETE', keepalive: true })).catch(() => {});
    },
  };
}

// ---------- File d'attente de la recherche d'adversaire (28/11/2026) ----------

// Écart entre l'heure du téléphone et celle du serveur, lu une fois (0.70.2 : partagé avec heure.ts pour
// le jour des récompenses, faille T8 ; avant, seulement pour la file d'attente).
let lectureHeure: Promise<number> | null = null;
export function chargerHeureServeur(): Promise<number> {
  if (!lectureHeure) {
    lectureHeure = connexion()
      .then((s) => fetch(`${FIREBASE.base}/.info/serverTimeOffset.json?auth=${encodeURIComponent(s.jeton)}`))
      .then((r) => r.json())
      .then((d) => { if (typeof d !== 'number') throw new Error('heure illisible'); noterHeureServeur(d); return d; })
      .catch(() => { lectureHeure = null; return 0; }); // hors ligne : on réessaiera
  }
  return lectureHeure;
}
// Lit toute la file, avec l'heure du serveur (pour juger la fraîcheur des fiches) et mon identifiant.
/** `chemin` : « attente » (classé aux cartes) ou « attenteTapis » (classé sur le tapis, étape 3b du Tapis Libre à deux). */
export async function lireFileAttente(chemin: 'attente' | 'attenteTapis' = 'attente'): Promise<{ file: Record<string, { t: number; d: number; avec?: string; code?: string }>; maintenant: number; uid: string }> {
  const s = await connexion();
  const q = `auth=${encodeURIComponent(s.jeton)}`;
  const decalage = await chargerHeureServeur();
  const r = await fetch(`${FIREBASE.base}/${chemin}.json?${q}`);
  if (!r.ok) throw new Error(`File illisible (${r.status})`);
  return { file: ((await r.json()) ?? {}) as Record<string, { t: number; d: number; avec?: string; code?: string }>, maintenant: Date.now() + decalage, uid: s.uid };
}
export async function ecrireFicheAttente(f: { d: number; avec?: string; code?: string }, chemin: 'attente' | 'attenteTapis' = 'attente'): Promise<void> {
  const s = await connexion();
  await fetch(`${FIREBASE.base}/${chemin}/${s.uid}.json?auth=${encodeURIComponent(s.jeton)}`, { method: 'PUT', body: JSON.stringify({ ...f, t: { '.sv': 'timestamp' } }) });
}
export async function effacerFicheAttente(chemin: 'attente' | 'attenteTapis' = 'attente'): Promise<void> {
  const s = await connexion();
  await fetch(`${FIREBASE.base}/${chemin}/${s.uid}.json?auth=${encodeURIComponent(s.jeton)}`, { method: 'DELETE', keepalive: true });
}

// ---------- Invitations au combat classé (03/12/2026, voir invitations-classe.ts) ----------

const adr = (s: Session, chemin: string) => `${FIREBASE.base}/${chemin}.json?auth=${encodeURIComponent(s.jeton)}`;

// L'hôte publie son invitation (après avoir effacé l'ancienne inscription, pour qu'on puisse la prendre).
export async function publierInvitation(code: string, pseudo: string, d: number): Promise<void> {
  const s = await connexion();
  await fetch(adr(s, `invitationsPrises/${s.uid}`), { method: 'DELETE' });
  await fetch(adr(s, `invitations/${s.uid}`), { method: 'PUT', body: JSON.stringify({ code, pseudo: pseudo.slice(0, 20), d, t: { '.sv': 'timestamp' } }) });
}
// L'hôte efface son invitation (l'inscription reste, comme verrou, jusqu'à la prochaine recherche).
export async function retirerInvitation(): Promise<void> {
  const s = await connexion();
  await fetch(adr(s, `invitations/${s.uid}`), { method: 'DELETE', keepalive: true });
}
// L'hôte lit qui a pris son invitation (null : personne).
export async function lirePrise(): Promise<unknown> {
  const s = await connexion();
  const r = await fetch(adr(s, `invitationsPrises/${s.uid}`));
  if (!r.ok) throw new Error(`Inscription illisible (${r.status})`);
  return r.json();
}
// S'inscrire sur l'invitation de `hote` (ou sur la sienne, pour la verrouiller). Firebase n'accepte que la
// première inscription : vrai si c'est la mienne.
export async function prendreInvitation(hote: string, code: string): Promise<boolean> {
  const s = await connexion();
  const r = await fetch(adr(s, `invitationsPrises/${hote}`), { method: 'PUT', body: JSON.stringify({ uid: s.uid, code, t: { '.sv': 'timestamp' } }) });
  return r.ok;
}
// L'hôte verrouille sa propre invitation avant de partir ailleurs : 'moi' (personne ne pourra plus la
// prendre), 'adversaire' (quelqu'un l'a prise juste avant : il faut le rejoindre).
export async function verrouillerInvitation(code: string): Promise<'moi' | 'adversaire'> {
  const s = await connexion();
  if (await prendreInvitation(s.uid, code)) return 'moi';
  const p = (await lirePrise()) as { uid?: string; code?: string } | null;
  return p && p.code === code && p.uid !== s.uid ? 'adversaire' : 'moi';
}
// Écoute en direct de toutes les invitations : `fn(toutes, maintenant, moi)` à chaque changement.
// Renvoie la fonction qui arrête l'écoute.
export function ecouterInvitations(fn: (toutes: Record<string, unknown> | null, maintenant: number, moi: string) => void): () => void {
  let flux: EventSource | null = null;
  let arbre: Arbre = null;
  let fini = false;
  let relance: ReturnType<typeof setTimeout> | null = null;
  let moi = '';
  let decalage = 0;
  const signaler = () => fn((arbre && typeof arbre === 'object' ? arbre : null) as Record<string, unknown> | null, Date.now() + decalage, moi);
  const ouvrir = async () => {
    if (fini) return;
    try {
      const s = await connexion();
      moi = s.uid;
      decalage = await chargerHeureServeur();
      if (fini) return;
      flux?.close();
      flux = new EventSource(adr(s, 'invitations'));
      const recu = (type: 'put' | 'patch') => (ev: MessageEvent) => {
        try { const { path, data } = JSON.parse(ev.data) as { path: string; data: unknown }; arbre = appliquer(arbre, type, path, data); signaler(); } catch { /* message illisible */ }
      };
      flux.addEventListener('put', recu('put'));
      flux.addEventListener('patch', recu('patch'));
      const relancer = () => { flux?.close(); relance = setTimeout(ouvrir, 5000); };
      flux.addEventListener('auth_revoked', relancer);
      flux.addEventListener('cancel', relancer);
    } catch {
      relance = setTimeout(ouvrir, 30_000);
    }
  };
  void ouvrir();
  return () => { fini = true; if (relance) clearTimeout(relance); flux?.close(); };
}

// ---------- Firebase d'abord, relais publics en secours ----------

// Les relais publics ne s'ouvrent que si Firebase ne répond pas (8 s), ou si l'ami n'apparaît pas
// sur Firebase (20 s) : son téléphone n'arrive peut-être pas à joindre Firebase. Dans ce cas, on
// publie des deux côtés pour être sûr de se retrouver.
export function salleEnLigne(code: string, secours: () => Salle, delais = { connexion: 8000, ami: 20_000 }): Salle {
  const fb = salleFirebase(code);
  let relais: Salle | null = null;
  let mien: object | null = null;
  const ecouteurs = new Set<() => void>();
  const prevenir = () => ecouteurs.forEach((f) => f());
  fb.surChangement(prevenir);
  const ouvrirSecours = () => {
    if (relais) return;
    relais = secours();
    relais.surChangement(prevenir);
    if (mien) relais.publier(mien);
  };
  const t1 = setTimeout(() => { if (!fb.connecte()) ouvrirSecours(); }, delais.connexion);
  const t2 = setTimeout(() => { if (!fb.pairs().length) ouvrirSecours(); }, delais.ami);
  return {
    publier(p) {
      mien = p;
      fb.publier(p);
      relais?.publier(p);
    },
    pairs: () => {
      const a = fb.pairs();
      return a.length || !relais ? a : relais.pairs();
    },
    surChangement(fn) {
      ecouteurs.add(fn);
      return () => ecouteurs.delete(fn);
    },
    connecte: () => fb.connecte() || !!relais?.connecte(),
    quitter() {
      clearTimeout(t1);
      clearTimeout(t2);
      fb.quitter();
      relais?.quitter();
    },
  };
}

// ---------- Firestore : déposer un avis, un signalement ou une statistique ----------

type Valeur = string | number | boolean | string[];

// Traduit un objet simple dans le format de Firestore (les champs vides sont omis).
export function versFirestore(o: Record<string, Valeur | null | undefined>): Record<string, unknown> {
  const champs: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    if (v === null || v === undefined || v === '') continue;
    if (typeof v === 'string') champs[k] = { stringValue: v };
    else if (typeof v === 'boolean') champs[k] = { booleanValue: v };
    else if (typeof v === 'number') champs[k] = Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    else champs[k] = { arrayValue: { values: v.map((x) => ({ stringValue: x })) } };
  }
  return champs;
}

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const identifiant = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), (x) => 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'[x % 62]).join('');

// Dépose un document dans une collection (« avis », « combats »…). En même temps, la fiche
// limites/<joueur> note l'heure de l'envoi : les règles Firebase refusent les envois trop rapprochés
// (anti-spam). L'heure de l'envoi est toujours celle du serveur. Rend vrai si Firebase a accepté.
export async function deposer(collection: string, donnees: Record<string, Valeur | null | undefined>, champLimite: string): Promise<boolean> {
  const s = await connexion();
  const corps = {
    writes: [
      {
        update: { name: `${DOCS}/${collection}/${identifiant()}`, fields: versFirestore({ ...donnees, uid: s.uid }) },
        currentDocument: { exists: false },
        updateTransforms: [{ fieldPath: 'envoye', setToServerValue: 'REQUEST_TIME' }],
      },
      {
        update: { name: `${DOCS}/limites/${s.uid}`, fields: {} },
        updateMask: { fieldPaths: [champLimite] },
        updateTransforms: [{ fieldPath: champLimite, setToServerValue: 'REQUEST_TIME' }],
      },
    ],
  };
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(corps),
  });
  return r.ok;
}

// Heure (ms) du dernier envoi noté dans limites/<joueur> pour ce champ (« avis », « stats »), ou null.
export async function dernierEnvoi(champ: string): Promise<number | null> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/limites/${s.uid}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (!r.ok) return null;
  const t = ((await r.json()) as { fields?: Record<string, { timestampValue?: string }> }).fields?.[champ]?.timestampValue;
  return t ? Date.parse(t) : null;
}

// Dépose plusieurs documents d'un coup (statistiques), avec la même fiche limites/<joueur>.
export async function deposerLot(collection: string, docs: Record<string, Valeur | null | undefined>[], champLimite: string): Promise<boolean> {
  const s = await connexion();
  const writes = docs.map((d) => ({
    update: { name: `${DOCS}/${collection}/${identifiant()}`, fields: versFirestore({ ...d, uid: s.uid }) },
    currentDocument: { exists: false },
    updateTransforms: [{ fieldPath: 'envoye', setToServerValue: 'REQUEST_TIME' }],
  }));
  writes.push({
    update: { name: `${DOCS}/limites/${s.uid}`, fields: {} },
    updateMask: { fieldPaths: [champLimite] },
    updateTransforms: [{ fieldPath: champLimite, setToServerValue: 'REQUEST_TIME' }],
  } as unknown as (typeof writes)[number]);
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ writes }),
  });
  return r.ok;
}

// « Supprimer mes données » : efface tout ce que ce téléphone a envoyé (avis, statistiques, limites).
// Rend le nombre de documents effacés.
export async function supprimerMesDonnees(): Promise<number> {
  const s = await connexion();
  const entete = { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` };
  const noms: string[] = [];
  for (const collection of ['avis', 'stats']) {
    const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:runQuery`, {
      method: 'POST', headers: entete,
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: collection }], where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: s.uid } } }, select: { fields: [] } } }),
    });
    if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
    for (const x of (await r.json()) as { document?: { name: string } }[]) if (x.document) noms.push(x.document.name);
  }
  noms.push(`${DOCS}/limites/${s.uid}`);
  for (let i = 0; i < noms.length; i += 400) {
    const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:commit`, {
      method: 'POST', headers: entete, body: JSON.stringify({ writes: noms.slice(i, i + 400).map((n) => ({ delete: n })) }),
    });
    if (!r.ok) throw new Error(`Suppression refusée (${r.status})`);
  }
  return noms.length - 1;
}
