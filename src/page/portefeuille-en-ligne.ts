// Portefeuille en ligne (étape 8a, 29/11/2026) : lecture du portefeuille du joueur connecté, et appel
// de la fonction du serveur « crediter » (administrateur seulement).

import { FIREBASE, connexion } from './firebase';
import { depuisFirestore, type Portefeuille } from './portefeuille';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

// null : pas de vrai compte connecté, ou pas encore de portefeuille.
export async function lirePortefeuille(): Promise<Portefeuille | null> {
  const s = await connexion();
  if (!s.compte) return null;
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}/portefeuilles/${s.uid}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Lecture du portefeuille refusée (${r.status})`);
  return depuisFirestore(((await r.json()) as { fields?: Record<string, never> }).fields);
}

export interface DemandeAdmin { email: string; pieces: number; passJours: number; motif: string }
// Fiche d'un joueur (04/12/2026) : n'importe quel cadeau d'événement, au joueur désigné par son uid.
export interface OffreAdmin { uid: string; cadeau: string; quantite: number; carte: string; motif: string }

// Appelle la fonction « crediter » du serveur (protocole des fonctions « callable » de Firebase).
export async function crediterJoueur(d: DemandeAdmin | OffreAdmin): Promise<{ pieces: number; passJours: number; passJusqua: string }> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/crediter`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ data: d }),
    });
  } catch {
    throw new Error('Impossible de joindre le serveur : pas de réseau, ou le serveur n\'est pas encore en ligne (voir firebase/LISEZ-MOI.md).');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: { pieces: number; passJours: number; passJusqua: string }; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Le serveur n\'est pas encore en ligne (étape 8a à mettre en ligne).' : `Erreur ${r.status}`));
  return rep.result;
}
