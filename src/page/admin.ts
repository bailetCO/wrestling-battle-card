// Administrateur (30/11/2026, demande de Corentin) : bouton « Tableau de bord » visible seulement par un
// administrateur (document admins/<identifiant> dans Firebase), et liste des joueurs qui ont un compte.
// Les règles Firebase protègent les données : un joueur ordinaire ne peut lire ni la liste ni les photos.

import { FIREBASE, connexion, sessionActuelle } from './firebase';
import { estAdmin as adminParEmail } from './dev';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const CLE = 'wbc-admin'; // identifiant du compte administrateur reconnu sur ce téléphone

// Sans réseau : compte administrateur reconnu par son e-mail (comme « Créditer un joueur »), ou déjà
// reconnu sur ce téléphone.
export function adminConnu(): boolean {
  const s = sessionActuelle();
  if (!s?.compte) return false;
  if (adminParEmail()) return true;
  try { return localStorage.getItem(CLE) === s.uid; } catch { return false; }
}

// Vérifie en ligne (une fois par ouverture du jeu) et garde la réponse sur le téléphone.
export async function verifierAdmin(): Promise<boolean> {
  const s = sessionActuelle();
  if (!s?.compte) return false;
  const j = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/admins/${j.uid}`, { headers: { authorization: `Bearer ${j.jeton}` } }).catch(() => null);
  if (!r) return adminConnu(); // hors ligne : on garde l'avis précédent
  let oui = r.ok;
  // Administrateur reconnu par son e-mail mais sans fiche admins/<uid> : le serveur la crée (30/11/2026).
  if (!oui && adminParEmail()) oui = await creerFicheAdmin(j.jeton);
  try { if (oui) localStorage.setItem(CLE, j.uid); else if (localStorage.getItem(CLE) === j.uid) localStorage.removeItem(CLE); } catch { /* navigation privée */ }
  return oui;
}

async function creerFicheAdmin(jeton: string): Promise<boolean> {
  const r = await fetch(`https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net/crediter`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${jeton}` }, body: JSON.stringify({ data: { action: 'fiche-admin' } }),
  }).catch(() => null);
  return !!r?.ok;
}

// ---------- Joueurs avec un compte ----------

export interface JoueurCompte { uid: string; pseudo: string; cartes: number; victoires: number; etape: number; maj: number }
type Champs = Record<string, { stringValue?: string; integerValue?: string; timestampValue?: string }>;

export function lireJoueur(nom: string, f: Champs): JoueurCompte {
  return {
    uid: nom.split('/').pop() ?? '',
    pseudo: (f.coach?.stringValue ?? '').trim(),
    cartes: Number(f.cartes?.integerValue) || 0,
    victoires: Number(f.victoires?.integerValue) || 0,
    etape: Number(f.etape?.integerValue) || 0,
    maj: Date.parse(f.maj?.timestampValue ?? '') || 0,
  };
}

// Les joueurs qui ont créé un compte (sauvegarde en ligne), les plus récemment actifs d'abord.
// Seuls le pseudo et quelques chiffres sont lus (jamais la sauvegarde complète ni l'e-mail).
export async function lireJoueursAvecCompte(limite = 2000): Promise<JoueurCompte[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'comptes' }],
      select: { fields: ['coach', 'cartes', 'victoires', 'etape', 'maj'].map((fieldPath) => ({ fieldPath })) },
      limit: limite,
    } }),
  });
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  const liste = ((await r.json()) as { document?: { name: string; fields?: Champs } }[])
    .flatMap((x) => (x.document ? [lireJoueur(x.document.name, x.document.fields ?? {})] : []));
  return trierJoueurs(liste);
}

export const trierJoueurs = (l: JoueurCompte[]) => [...l].sort((a, b) => b.maj - a.maj);

// Filtre de la liste (recherche par pseudo, sans tenir compte des majuscules ni des accents).
const simple = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const filtrerJoueurs = (l: JoueurCompte[], recherche: string) => (recherche.trim() ? l.filter((j) => simple(j.pseudo).includes(simple(recherche.trim()))) : l);
