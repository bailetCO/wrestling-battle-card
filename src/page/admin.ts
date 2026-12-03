// Administrateur (30/11/2026, demande de Corentin) : bouton « Tableau de bord » et « Créditer un joueur »
// visibles seulement par l'administrateur (double vérification ci-dessous), et liste des joueurs qui ont un compte.
// Les règles Firebase protègent les données : un joueur ordinaire ne peut lire ni la liste ni les photos.

import { FIREBASE, connexion, sessionActuelle } from './firebase';
import { estAdmin as adminParEmail } from './dev';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const CLE = 'wbc-admin'; // identifiant du compte administrateur reconnu sur ce téléphone

// Rôle administrateur (double vérification, 30/11/2026, choix de Corentin) : e-mail vérifié reconnu
// (comme avant pour « Créditer un joueur ») ET fiche admins/<identifiant> dans Firebase, créée à la main
// dans la console, avec un champ « email » égal à cet e-mail. Le serveur et les règles Firestore font la
// même double vérification : ce qui suit sert seulement à afficher (ou non) les outils d'administration.

// Sans réseau : e-mail reconnu et fiche déjà vérifiée sur ce téléphone pour ce compte.
export function adminConnu(): boolean {
  const s = sessionActuelle();
  if (!s?.compte || !adminParEmail()) return false;
  try { return localStorage.getItem(CLE) === s.uid; } catch { return false; }
}

// E-mail reconnu mais fiche absente ou incomplète : le profil explique comment la créer.
export const ficheAdminManquante = () => adminParEmail() && !adminConnu();

export interface FicheAdminLue { email?: { stringValue?: string } }
export const ficheCorrespond = (fiche: FicheAdminLue | undefined, email: string | undefined) =>
  !!email && (fiche?.email?.stringValue ?? '').trim().toLowerCase() === email.trim().toLowerCase();

// Vérifie en ligne (une fois par ouverture du jeu) et garde la réponse sur le téléphone.
export async function verifierAdmin(): Promise<boolean> {
  const s = sessionActuelle();
  if (!s?.compte || !adminParEmail()) { try { localStorage.removeItem(CLE); } catch { /* rien */ } return false; }
  const j = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/admins/${j.uid}`, { headers: { authorization: `Bearer ${j.jeton}` } }).catch(() => null);
  if (!r) return adminConnu(); // hors ligne : on garde l'avis précédent
  const fiche = r.ok ? ((await r.json().catch(() => ({}))) as { fields?: FicheAdminLue }).fields : undefined;
  const oui = ficheCorrespond(fiche, j.compte?.email);
  try { if (oui) localStorage.setItem(CLE, j.uid); else localStorage.removeItem(CLE); } catch { /* navigation privée */ }
  return oui;
}

// ---------- Joueurs avec un compte ----------

export interface JoueurCompte { uid: string; pseudo: string; cartes: number; victoires: number; etape: number; maj: number }
type Champs = Record<string, { stringValue?: string; integerValue?: string; timestampValue?: string; doubleValue?: number }>;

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

// ---------- Championnat par équipe : rencontres parfaites répétées (0.70.2, faille T4) ----------
// Le serveur compte, pour chaque joueur, les rencontres gagnées 5/5 de suite (alertes/<joueur>). À partir
// de PARFAITES_ALERTE, le tableau de bord le signale : un tricheur peut calculer une suite gagnante.
export const PARFAITES_ALERTE = 3; // même chiffre que functions/src/clans-regles.ts
export interface AlerteParfaites { uid: string; deSuite: number; total: number; derniere: number }
export async function lireAlertesParfaites(): Promise<AlerteParfaites[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'alertes' }],
      where: { fieldFilter: { field: { fieldPath: 'parfaitesDeSuite' }, op: 'GREATER_THAN_OR_EQUAL', value: { integerValue: String(PARFAITES_ALERTE) } } },
      limit: 100,
    } }),
  });
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  const n = (f: Champs | undefined, k: string) => Number(f?.[k]?.integerValue ?? f?.[k]?.doubleValue ?? 0);
  return ((await r.json()) as { document?: { name: string; fields?: Champs } }[])
    .flatMap((x) => (x.document ? [{ uid: x.document.name.split('/').pop() ?? '', deSuite: n(x.document.fields, 'parfaitesDeSuite'), total: n(x.document.fields, 'parfaites'), derniere: n(x.document.fields, 'derniere') }] : []))
    .sort((a, b) => b.deSuite - a.deSuite);
}
