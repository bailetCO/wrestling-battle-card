// Comptes joueurs (27/11/2026), sans affichage : retrouver sa collection sur n'importe quel appareil.
// - Le compte est facultatif. Sans compte, le joueur est « anonyme » (identifiant tiré au hasard).
// - Deux façons de se connecter : compte Google, ou e-mail + mot de passe (avec « mot de passe
//   oublié »). Créer un compte transforme l'identifiant anonyme du téléphone en compte : on garde
//   le même identifiant (avis, statistiques, combats entre amis continuent de marcher).
// - La collection est enregistrée en ligne dans Firestore, comptes/<identifiant>, automatiquement,
//   quelques secondes après chaque changement. Le format est celui du code de sauvegarde (compressé).
// - Si le téléphone et le compte ont deux sauvegardes différentes, le joueur choisit.
// - Deux appareils ouverts en même temps (0.70.1, bug B-A) : chaque écriture n'est acceptée que si la
//   sauvegarde du compte n'a pas changé depuis la dernière lecture ou écriture de CET appareil. Sinon,
//   l'appareil en retard n'écrase rien : le jeu s'y bloque et demande de le recharger (choix de Corentin).
// Le jeu parle à Firebase par de simples appels web, sans la bibliothèque Firebase.

import { exporterSauvegarde, importerSauvegarde } from './beta';
import { cartesPossedees, type Collection } from './collection';
import { FIREBASE, appelFirebase, changerSession, connexion, sessionActuelle, type Session } from './firebase';

const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts';
const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;

export type Compte = { email: string; fournisseur: string };
export const compteActuel = (): Compte | null => sessionActuelle()?.compte ?? null;

// Les messages d'erreur de Firebase, en français simple.
const ERREURS: Record<string, string> = {
  // Suppression du compte (19/12/2026) : Firebase demande une connexion récente pour supprimer.
  CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'Par sécurité, déconnecte-toi, reconnecte-toi, puis recommence la suppression.',
  SUPPRESSION_SAUVEGARDE: 'La sauvegarde en ligne n’a pas pu être effacée : rien n’a été supprimé. Réessaie plus tard.',
  EMAIL_EXISTS: 'Un compte existe déjà avec cet e-mail : connecte-toi plutôt. Tu l\'as créé avec Google ? Touche « Continuer avec Google », puis ajoute un mot de passe dans « Mon compte ».',
  COMPTE_GOOGLE: 'Cette adresse a déjà un compte Google : connecte-toi avec Google, puis ajoute un mot de passe dans « Mon compte ». Tu garderas un seul compte, avec ta progression.',
  DEJA_MOT_DE_PASSE: 'Ton compte a déjà un mot de passe. Oublié ? Utilise « Mot de passe oublié ? ».',
  EMAIL_NOT_FOUND: 'Aucun compte avec cet e-mail.',
  INVALID_PASSWORD: 'Mot de passe incorrect.',
  INVALID_LOGIN_CREDENTIALS: 'E-mail ou mot de passe incorrect.',
  INVALID_EMAIL: 'Cet e-mail n\'est pas valide.',
  WEAK_PASSWORD: 'Mot de passe trop court : 6 caractères au moins.',
  MISSING_PASSWORD: 'Choisis un mot de passe.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Trop d\'essais : réessaie dans quelques minutes.',
  USER_DISABLED: 'Ce compte a été désactivé.',
  OPERATION_NOT_ALLOWED: 'Ce mode de connexion n\'est pas encore activé.',
};
export function messageErreur(err: unknown): string {
  const brut = err instanceof Error ? err.message.replace(/^Firebase : /, '') : String(err);
  const cle = Object.keys(ERREURS).find((k) => brut.startsWith(k));
  return cle ? ERREURS[cle] : 'Connexion impossible pour le moment. Vérifie ta connexion internet et réessaie.';
}

function sessionDe(d: Record<string, unknown>, compte: Compte): Session {
  return { uid: String(d.localId), jeton: String(d.idToken), renouvellement: String(d.refreshToken), expire: Date.now() + Number(d.expiresIn ?? 3600) * 1000, compte };
}

// Un seul compte par adresse (06/12/2026, signalement de Corentin) : le même joueur doit pouvoir entrer dans
// SON compte avec Google ou avec son e-mail et un mot de passe. Un 2e compte « e-mail » à une adresse qui a déjà un
// compte Google serait un autre compte (autre identifiant, sans la progression ni le rôle d'administrateur).
// `methodes` : les façons de se connecter que Firebase connaît pour cette adresse (vide s'il ne les dit pas).
export const adresseDejaGoogle = (methodes: unknown): boolean => Array.isArray(methodes) && methodes.includes('google.com');

async function methodesDe(email: string): Promise<string[]> {
  try {
    const d = await appelFirebase(`${AUTH}:createAuthUri?key=${FIREBASE.apiKey}`, { identifier: email.trim(), continueUri: globalThis.location?.origin ?? 'http://localhost' });
    return [...(Array.isArray(d.signinMethods) ? d.signinMethods : []), ...(Array.isArray(d.allProviders) ? d.allProviders : [])].map(String);
  } catch { return []; } // pas de réponse : la création suit son cours (Firebase refuse de toute façon une adresse déjà prise)
}

// Les façons de se connecter du compte connecté (google.com, password…).
export async function fournisseursDuCompte(): Promise<string[]> {
  const s = sessionActuelle();
  if (!s?.compte) return [];
  const d = await appelFirebase(`${AUTH}:lookup?key=${FIREBASE.apiKey}`, { idToken: (await connexion()).jeton });
  const u = (Array.isArray(d.users) ? d.users[0] : null) as { providerUserInfo?: { providerId?: string }[]; passwordHash?: string } | null;
  const l = (u?.providerUserInfo ?? []).map((x) => String(x.providerId ?? ''));
  return u?.passwordHash && !l.includes('password') ? [...l, 'password'] : l;
}

// Compte Google : ajoute un mot de passe au MÊME compte (même identifiant, même progression, même rôle).
export async function ajouterMotDePasse(motDePasse: string): Promise<void> {
  const s = await connexion();
  if (!s.compte) throw new Error('Firebase : NO_ID_TOKEN');
  if ((await fournisseursDuCompte()).includes('password')) throw new Error('Firebase : DEJA_MOT_DE_PASSE');
  const d = await appelFirebase(`${AUTH}:update?key=${FIREBASE.apiKey}`, { idToken: s.jeton, password: motDePasse, returnSecureToken: true });
  changerSession(sessionDe(d, s.compte));
}

// Crée un compte e-mail : l'identifiant anonyme du téléphone devient ce compte.
// Refusé si l'adresse a déjà un compte Google (06/12/2026) : on y ajoute plutôt un mot de passe.
export async function creerCompteEmail(email: string, motDePasse: string): Promise<Session> {
  if (adresseDejaGoogle(await methodesDe(email))) throw new Error('Firebase : COMPTE_GOOGLE');
  const anonyme = await connexion();
  const d = await appelFirebase(`${AUTH}:update?key=${FIREBASE.apiKey}`, { idToken: anonyme.jeton, email: email.trim(), password: motDePasse, returnSecureToken: true });
  const s = sessionDe(d, { email: email.trim(), fournisseur: 'password' });
  changerSession(s);
  return s;
}

export async function connexionEmail(email: string, motDePasse: string): Promise<Session> {
  const d = await appelFirebase(`${AUTH}:signInWithPassword?key=${FIREBASE.apiKey}`, { email: email.trim(), password: motDePasse, returnSecureToken: true });
  const s = sessionDe(d, { email: email.trim(), fournisseur: 'password' });
  changerSession(s);
  return s;
}

export async function motDePasseOublie(email: string): Promise<void> {
  await appelFirebase(`${AUTH}:sendOobCode?key=${FIREBASE.apiKey}`, { requestType: 'PASSWORD_RESET', email: email.trim() });
}

// Compte Google : à partir du jeton donné par le bouton « Continuer avec Google ». D'abord, on essaie
// de transformer l'identifiant anonyme en compte Google ; si ce compte Google existe déjà (autre
// appareil), on s'y connecte simplement.
export async function connexionGoogle(jetonGoogle: string, adresse: string): Promise<Session> {
  const corps = { postBody: `id_token=${encodeURIComponent(jetonGoogle)}&providerId=google.com`, requestUri: adresse, returnSecureToken: true, returnIdpCredential: true };
  // Avec returnIdpCredential, Firebase répond « déjà lié » SANS erreur HTTP : un champ errorMessage
  // et pas de jeton (28/11/2026 : c'était le bug « Connexion impossible » sur un nouvel iPhone).
  const appelIdp = async (extra: object) => {
    const r = await appelFirebase(`${AUTH}:signInWithIdp?key=${FIREBASE.apiKey}`, { ...corps, ...extra });
    if (!r.idToken || !r.localId) throw new Error(`Firebase : ${String(r.errorMessage ?? (r.needConfirmation ? 'NEED_CONFIRMATION' : 'NO_ID_TOKEN'))}`);
    return r;
  };
  let d: Record<string, unknown>;
  try {
    const anonyme = await connexion();
    d = await appelIdp({ idToken: anonyme.jeton });
  } catch (err) {
    if (!/FEDERATED_USER_ID_ALREADY_LINKED|EMAIL_EXISTS|CREDENTIAL_ALREADY_IN_USE|NEED_CONFIRMATION/.test(String(err))) throw err;
    d = await appelIdp({});
  }
  const s = sessionDe(d, { email: String(d.email ?? ''), fournisseur: 'google.com' });
  changerSession(s);
  return s;
}

// Déconnexion : la collection reste sur ce téléphone ; une nouvelle session anonyme sera créée.
/** Ce qui sera perdu si le compte est supprimé (19/12/2026) : montré avant la confirmation. */
export function ceQuiSeraPerdu(c: Collection): string[] {
  const n = Object.values(c.exemplaires ?? {}).filter((x) => (x ?? 0) > 0).length;
  return [
    `${n} carte${n > 1 ? 's' : ''} et tous leurs doubles`,
    `${(c.dollars ?? 0).toLocaleString('fr-FR')} pièces et ${(c.medailles ?? 0).toLocaleString('fr-FR')} médailles`,
    'Mon lutteur, ses tenues, son tag de Mon Club et sa carte Personnage',
    'Ta place dans les classements, tes amis et ton pôle',
  ];
}

/**
 * Supprime le compte (19/12/2026, suppression sûre) : la sauvegarde en ligne d'abord (si elle ne part pas, rien n'est supprimé),
 * puis le compte de connexion. Firebase peut demander une connexion récente (CREDENTIAL_TOO_OLD_LOGIN_AGAIN).
 * L'appelant efface ensuite la collection de l'appareil.
 */
export async function supprimerMonCompte(): Promise<void> {
  const s = await connexion();
  if (!s.compte) throw new Error('Firebase : NO_ID_TOKEN');
  const doc = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/comptes/${s.uid}`;
  const r = await fetch(doc, { method: 'DELETE', headers: { Authorization: `Bearer ${s.jeton}` } });
  if (!r.ok && r.status !== 404) throw new Error('Firebase : SUPPRESSION_SAUVEGARDE');
  await appelFirebase(`${AUTH}:delete?key=${FIREBASE.apiKey}`, { idToken: s.jeton });
  deconnexion();
}

export function deconnexion() {
  changerSession(null);
  versionConnue = null;
}

// ---------- La sauvegarde en ligne ----------

export interface Resume { cartes: number; medailles: number; victoires: number; etape: number; coach: string }
export const resumeDe = (c: Collection): Resume => ({
  cartes: cartesPossedees(c), medailles: c.medailles, victoires: c.victoires, etape: c.histoire.etape, coach: c.coach ?? '',
});
export interface SauvegardeEnLigne { code: string; resume: Resume; maj: string; version?: string }

// Version de la sauvegarde du compte que cet appareil connaît (heure de dernière modification donnée par
// Firestore) : '' = le compte n'a pas encore de sauvegarde ; null = pas encore lue (pas d'écriture).
let versionConnue: { uid: string; version: string } | null = null;
// Cet appareil est en retard sur un autre : plus aucune écriture jusqu'au rechargement du jeu.
let perime = false;
export const appareilPerime = () => perime;
const CLE_PERIME = 'wbc-compte-perime';
let surConflit: () => void = () => {};
export function quandConflit(f: () => void) { surConflit = f; }
export function signalerConflit() {
  if (perime) return;
  perime = true;
  try { localStorage.setItem(CLE_PERIME, '1'); } catch { /* navigation privée */ }
  surConflit();
}
// Au lancement suivant : l'appareil était en retard, il reprend la sauvegarde du compte sans demander.
// Le dernier code envoyé par cet appareil (même si la réponse n'est pas encore arrivée).
let dernierEnvoi: string | null = null;
// Au retour sur le jeu : la sauvegarde du compte vient-elle d'un autre appareil ? `synchro` = le code
// de la dernière sauvegarde envoyée ou reprise ici ; `local` = la collection de cet appareil.
export function vientDAilleurs(enLigne: SauvegardeEnLigne, synchro: string | null, local: string): boolean {
  if (!enLigne.code || !synchro) return false;
  return ![synchro, local, dernierEnvoi].includes(enLigne.code);
}

export function etaitPerime(): boolean {
  try { const v = localStorage.getItem(CLE_PERIME) === '1'; localStorage.removeItem(CLE_PERIME); return v; } catch { return false; }
}

// La condition jointe à chaque écriture : la sauvegarde du compte doit être celle que l'appareil connaît.
export function condition(version: string): { updateTime: string } | { exists: false } {
  return version ? { updateTime: version } : { exists: false };
}
// Réponse de Firestore à une écriture refusée parce que la condition n'est plus vraie.
export const estConflit = (statut: number, corps: string) => (statut === 400 || statut === 409) && /FAILED_PRECONDITION|ABORTED|NOT_FOUND|ALREADY_EXISTS/.test(corps);

const entete = (s: Session) => ({ 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` });
const champ = (f: Record<string, { stringValue?: string; integerValue?: string; timestampValue?: string }>, k: string) =>
  f[k]?.stringValue ?? f[k]?.integerValue ?? f[k]?.timestampValue ?? '';

export async function lireEnLigne(): Promise<SauvegardeEnLigne | null> {
  const s = await connexion();
  if (!s.compte) return null;
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/comptes/${s.uid}`, { headers: entete(s) });
  if (r.status === 404) { versionConnue = { uid: s.uid, version: '' }; return null; }
  if (!r.ok) throw new Error(`Lecture de la sauvegarde refusée (${r.status})`);
  const doc = (await r.json()) as { fields?: Record<string, never>; updateTime?: string };
  const f = doc.fields ?? {};
  const version = doc.updateTime ?? '';
  versionConnue = { uid: s.uid, version };
  return {
    code: champ(f, 'code'), maj: champ(f, 'maj'), version,
    resume: { cartes: Number(champ(f, 'cartes')), medailles: Number(champ(f, 'medailles')), victoires: Number(champ(f, 'victoires')), etape: Number(champ(f, 'etape')), coach: champ(f, 'coach') },
  };
}

// 'conflit' : un autre appareil a enregistré entre-temps ; rien n'est écrasé (et l'appareil se bloque).
export async function ecrireEnLigne(c: Collection): Promise<boolean | 'conflit'> {
  const s = await connexion();
  if (!s.compte || perime) return false;
  // Jamais lue (lancement hors ligne…) : on n'écrit pas à l'aveugle, « Recharger ma progression » relit d'abord.
  if (!versionConnue || versionConnue.uid !== s.uid) return false;
  const r0 = resumeDe(c);
  const code = await exporterSauvegarde(c);
  dernierEnvoi = code;
  const fields = {
    code: { stringValue: code },
    cartes: { integerValue: String(r0.cartes) }, medailles: { integerValue: String(r0.medailles) },
    victoires: { integerValue: String(r0.victoires) }, etape: { integerValue: String(r0.etape) }, coach: { stringValue: r0.coach },
  };
  const corps = { writes: [{ update: { name: `${DOCS}/comptes/${s.uid}`, fields }, updateTransforms: [{ fieldPath: 'maj', setToServerValue: 'REQUEST_TIME' }], currentDocument: condition(versionConnue.version) }] };
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:commit`, { method: 'POST', headers: entete(s), body: JSON.stringify(corps) });
  if (!r.ok) {
    if (estConflit(r.status, await r.text().catch(() => ''))) { signalerConflit(); return 'conflit'; }
    return false;
  }
  const rep = (await r.json().catch(() => ({}))) as { writeResults?: { updateTime?: string }[]; commitTime?: string };
  const v = rep.writeResults?.[0]?.updateTime ?? rep.commitTime;
  if (v) versionConnue = { uid: s.uid, version: v };
  else versionConnue = null; // version inconnue : la prochaine écriture attendra une relecture
  return true;
}

// Une collection « neuve » : rien joué sur ce téléphone (on prend alors la sauvegarde du compte sans demander).
export const collectionNeuve = (c: Collection) => c.victoires === 0 && c.medailles === 0 && c.histoire.etape === 0;

// Après une connexion : que faire des deux sauvegardes ?
//   - 'envoyer' : le compte n'a pas encore de sauvegarde, on y met celle du téléphone ;
//   - 'reprendre' : le téléphone est neuf, on prend celle du compte ;
//   - 'identiques' : rien à faire ;
//   - 'choisir' : deux sauvegardes différentes, le joueur choisit.
//   - 'neuf' (changement de compte seulement) : le compte choisi n'a pas encore de collection, on
//     repart d'une collection neuve (celle du téléphone appartient à l'ancien compte).
// changement (29/11/2026) : « Changer de compte » ; la collection du téléphone a été enregistrée sur
// l'ancien compte, on prend donc toujours celle du nouveau, sans rien demander.
export async function decision(local: Collection, enLigne: SauvegardeEnLigne | null, changement = false): Promise<'envoyer' | 'reprendre' | 'identiques' | 'choisir' | 'neuf'> {
  if (changement) return enLigne?.code ? 'reprendre' : 'neuf';
  if (!enLigne || !enLigne.code) return 'envoyer';
  if (enLigne.code === await exporterSauvegarde(local)) return 'identiques';
  if (collectionNeuve(local)) return 'reprendre';
  return 'choisir';
}

export async function collectionEnLigne(enLigne: SauvegardeEnLigne): Promise<Collection | string> {
  return importerSauvegarde(enLigne.code);
}

// ---------- Enregistrement automatique ----------
// Quelques secondes après le dernier changement (un combat, un booster… en déclenchent plusieurs).

export const DELAI_ENREGISTREMENT = 4000;
let minuteur: ReturnType<typeof setTimeout> | null = null;
let ecouteurs: ((etat: 'en-cours' | 'ok' | 'erreur') => void)[] = [];
export let derniereSauvegarde: number | null = null;

export function surEtatSauvegarde(f: (etat: 'en-cours' | 'ok' | 'erreur') => void) {
  ecouteurs.push(f);
  return () => { ecouteurs = ecouteurs.filter((x) => x !== f); };
}

export function programmerEnregistrement(c: Collection) {
  if (!compteActuel()) return;
  if (minuteur) clearTimeout(minuteur);
  minuteur = setTimeout(async () => {
    minuteur = null;
    ecouteurs.forEach((f) => f('en-cours'));
    const ok = (await ecrireEnLigne(c).catch(() => false)) === true;
    if (ok) derniereSauvegarde = Date.now();
    ecouteurs.forEach((f) => f(ok ? 'ok' : 'erreur'));
  }, DELAI_ENREGISTREMENT);
}

// ---------- « Bon retour » à l'ouverture du jeu (30/11/2026, écran : ecrans/retour.ts) ----------

// À appeler au démarrage, avant que les paramètres de l'adresse ne soient retirés.
export function ouvertureParLien(adresse = location.search): boolean {
  return /[?&](paiement|clan|parrain|de|code|invitation|salle)=/.test(adresse);
}

// Faut-il montrer « Bon retour » ? (sans affichage, pour les tests)
// premierJour (06/12/2026) : pas de rappel à chaque ouverture le premier jour de jeu (prise-en-main.ts).
export function doitAccueillirRetour(o: { coach: string | null; neuve: boolean; parLien: boolean; tuto: boolean; enLigne: boolean; hash: string; premierJour?: boolean }): boolean {
  if (!o.coach || o.neuve || o.parLien || o.tuto || o.enLigne || o.premierJour) return false;
  return ['', '#', '#menu', '#accueil'].includes(o.hash);
}
