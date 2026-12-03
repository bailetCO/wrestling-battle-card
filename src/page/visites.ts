// Visites (02/12/2026, demande de Corentin) : mesure d'audience anonyme, pour l'administrateur.
// Chaque appareil (navigateur) reçoit un numéro tiré au hasard, gardé dans le navigateur ; il ne dit
// rien de la personne et n'est relié ni au pseudo, ni au compte, ni aux statistiques de jeu.
// À la première ouverture du jeu de la journée (jour UTC), l'appareil crée une seule fiche
// visites/<jour>/appareils/<numéro> ({ premiere, quand }) ; la toute première fois, aussi
// appareils/<numéro> ({ jour, quand }). Sans compte, mais avec la session invisible de l'appareil
// (0.70.2, faille T10 : avant, n'importe qui pouvait écrire sans session) : les règles Firebase acceptent
// ces créations (une fois chacune, le jour même) et seul un administrateur peut les lire.
// Tout le monde est compté (choix de Corentin) : mesure d'audience anonyme (pas de consentement
// demandé, mais mention dans « Confidentialité »).

import { REGLES } from '../moteur';
import { FIREBASE, connexion } from './firebase';

const CLE_APPAREIL = 'wbc-appareil';
const CLE_JOUR = 'wbc-visite-jour';
const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const BASE = `https://firestore.googleapis.com/v1/${DOCS}`;

export const jourUTC = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const numeroValide = (n: unknown): n is string => typeof n === 'string' && /^[a-z0-9]{20}$/.test(n);
export function nouveauNumero(hasard: () => number = Math.random): string {
  let n = '';
  while (n.length < 20) n += Math.floor(hasard() * 36).toString(36);
  return n;
}

const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } };

// Une création, refusée sans bruit si la fiche existe déjà (le serveur garde la première).
// En-têtes avec le jeton de la session invisible de l'appareil (T10).
async function entetes(): Promise<Record<string, string>> {
  const s = await connexion();
  return { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` };
}

async function creer(chemin: string, fields: Record<string, unknown>): Promise<boolean> {
  const r = await fetch(`${BASE}:commit`, {
    method: 'POST', headers: await entetes(),
    body: JSON.stringify({ writes: [{ update: { name: `${DOCS}/${chemin}`, fields }, currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'quand', setToServerValue: 'REQUEST_TIME' }] }] }),
  });
  return r.ok || r.status === 409 || r.status === 400; // déjà là : rien à refaire
}

// Au lancement du jeu : note la visite du jour (une fois par jour et par appareil).
export async function noterVisite(maintenant = Date.now()) {
  const jour = jourUTC(maintenant);
  if (lire(CLE_JOUR) === jour) return;
  let numero = lire(CLE_APPAREIL);
  const premiere = !numeroValide(numero);
  if (!numeroValide(numero)) { numero = nouveauNumero(); ecrire(CLE_APPAREIL, numero); }
  try {
    if (premiere) await creer(`appareils/${numero}`, { jour: { stringValue: jour } });
    if (await creer(`visites/${jour}/appareils/${numero}`, { premiere: { booleanValue: premiere } })) ecrire(CLE_JOUR, jour);
  } catch { /* pas de réseau : on réessaiera au prochain lancement */ }
}

// ---------- Lecture (administrateur) ----------

export interface JourVisites { jour: string; visiteurs: number; nouveaux: number }

async function compter(s: { jeton: string }, parent: string, collection: string, nouveaux = false): Promise<number> {
  const q = { structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: {
    from: [{ collectionId: collection }],
    ...(nouveaux ? { where: { fieldFilter: { field: { fieldPath: 'premiere' }, op: 'EQUAL', value: { booleanValue: true } } } } : {}),
  } } };
  const r = await fetch(`https://firestore.googleapis.com/v1/${parent}:runAggregationQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  const rep = (await r.json()) as { result?: { aggregateFields?: { n?: { integerValue?: string } } } }[];
  return Number(rep[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
}

// Les `jours` derniers jours (du plus ancien au plus récent) et le total des appareils.
export async function lireVisites(jours = 30, maintenant = Date.now()): Promise<{ parJour: JourVisites[]; total: number }> {
  const s = await connexion();
  const liste = Array.from({ length: jours }, (_, i) => jourUTC(maintenant - (jours - 1 - i) * 86_400_000));
  const parJour = await Promise.all(liste.map(async (jour) => {
    const parent = `${DOCS}/visites/${jour}`;
    const [visiteurs, nouveaux] = await Promise.all([compter(s, parent, 'appareils'), compter(s, parent, 'appareils', true)]);
    return { jour, visiteurs, nouveaux };
  }));
  return { parJour, total: await compter(s, DOCS, 'appareils') };
}

// Résumé affiché : aujourd'hui, hier, 7 et 30 derniers jours (visiteurs = somme des visiteurs par jour :
// un appareil venu 3 jours compte 3 fois ; nouveaux = appareils venus pour la première fois).
export function resumeVisites(parJour: JourVisites[]) {
  const somme = (l: JourVisites[], k: 'visiteurs' | 'nouveaux') => l.reduce((t, x) => t + x[k], 0);
  const n = parJour.length;
  return {
    aujourdhui: parJour[n - 1] ?? { jour: '', visiteurs: 0, nouveaux: 0 },
    hier: parJour[n - 2] ?? { jour: '', visiteurs: 0, nouveaux: 0 },
    semaine: { visites: somme(parJour.slice(-7), 'visiteurs'), nouveaux: somme(parJour.slice(-7), 'nouveaux') },
    mois: { visites: somme(parJour.slice(-30), 'visiteurs'), nouveaux: somme(parJour.slice(-30), 'nouveaux') },
  };
}

// ---------- Joueurs en ligne (02/12/2026, demande de Corentin) ----------
// Tant que le jeu est ouvert et affiché, l'appareil écrit toutes les REGLES.presence.intervalleS secondes
// presences/<numéro> = { vu: heure du serveur, combat: en combat en ligne ? }. L'administrateur compte
// ceux vus depuis REGLES.presence.actifMin minutes. Même numéro au hasard que les visites.


async function signaler(numero: string, combat: boolean) {
  const h = await entetes().catch(() => null);
  if (!h) return; // pas de session (hors ligne) : rien à écrire
  await fetch(`${BASE}:commit`, {
    method: 'POST', headers: h,
    body: JSON.stringify({ writes: [{ update: { name: `${DOCS}/presences/${numero}`, fields: { combat: { booleanValue: combat } } }, updateTransforms: [{ fieldPath: 'vu', setToServerValue: 'REQUEST_TIME' }] }] }),
  }).catch(() => undefined);
}

let minuteur: ReturnType<typeof setInterval> | null = null;
export function demarrerPresence(enCombatLigne: () => boolean, aussi?: () => void) {
  const tic = () => {
    if (document.hidden) return;
    const numero = lire(CLE_APPAREIL);
    if (numeroValide(numero)) void signaler(numero, enCombatLigne());
    aussi?.(); // ma fiche « joueurs en ligne » visible (02/12/2026)
  };
  if (minuteur) clearInterval(minuteur);
  minuteur = setInterval(tic, REGLES.presence.intervalleS * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); });
  setTimeout(tic, 3000); // après la visite du jour (qui crée le numéro)
}

// Administrateur : joueurs actifs ces dernières minutes, dont en combat en ligne.
export async function lireEnLigne(maintenant = Date.now()): Promise<{ joueurs: number; enCombat: number }> {
  const s = await connexion();
  const depuis = new Date(maintenant - REGLES.presence.actifMin * 60_000).toISOString();
  const q = { structuredQuery: { from: [{ collectionId: 'presences' }], select: { fields: [{ fieldPath: 'combat' }] },
    where: { fieldFilter: { field: { fieldPath: 'vu' }, op: 'GREATER_THAN', value: { timestampValue: depuis } } }, limit: 5000 } };
  const r = await fetch(`${BASE}:runQuery`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(q) });
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  const lignes = ((await r.json()) as { document?: { fields?: { combat?: { booleanValue?: boolean } } } }[]).filter((l) => l.document);
  return { joueurs: lignes.length, enCombat: lignes.filter((l) => l.document!.fields?.combat?.booleanValue).length };
}
