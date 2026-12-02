// Affichage des photos acceptées sur les cartes Personnage (étape 4, 30/11/2026).
// - Ma carte : la copie publique de ma photo (photosPubliques/<moi>), gardée aussi sur le téléphone
//   pour s'afficher tout de suite à l'ouverture, puis mise à jour depuis Firebase.
// - Adversaire en ligne : identifié par son compte dans la salle (la règle Firebase de la salle garantit
//   que c'est bien lui) ; lutteurs d'une guerre de clan : propriétaires envoyés par le serveur.
// Sans photo acceptée (ou retirée), la carte garde son illustration.

import { FIREBASE, connexion, sessionActuelle } from './firebase';
import { PHOTOS_CARTES } from './portrait';
import { ID_PERSONNAGE } from './personnage';
import { adresseImage, type FormatPhoto } from './photos';

export interface PhotoCarte { carte: string; vignette: string; pleine?: boolean } // pleine : image stylisée qui couvre toute la carte (02/12/2026)

// Traduit la fiche Firestore d'une copie publique en images à afficher (null si elle est abîmée).
export function lirePhotoPublique(f: Record<string, { stringValue?: string; bytesValue?: string; booleanValue?: boolean }> | undefined): PhotoCarte | null {
  if (!f?.carte?.bytesValue) return null;
  const format: FormatPhoto = f.format?.stringValue === 'jpeg' ? 'jpeg' : 'webp';
  const carte = adresseImage(format, f.carte.bytesValue);
  const p: PhotoCarte = { carte, vignette: f.presentation?.bytesValue ? adresseImage(format, f.presentation.bytesValue) : carte };
  if (f.pleine?.booleanValue === true) p.pleine = true;
  return p;
}

// Lit la photo publique d'un joueur : null s'il n'en a pas ; erreur si Firebase ne répond pas.
async function lireUne(uid: string): Promise<PhotoCarte | null> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/photosPubliques/${encodeURIComponent(uid)}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  return lirePhotoPublique(((await r.json()) as { fields?: Record<string, { stringValue?: string; bytesValue?: string; booleanValue?: boolean }> }).fields);
}

// Photo publique d'un joueur (null : pas de photo acceptée, ou illisible). Mémorisée pendant la partie.
const memoire = new Map<string, Promise<PhotoCarte | null>>();
export function photoDe(uid: string): Promise<PhotoCarte | null> {
  if (!memoire.has(uid)) memoire.set(uid, lireUne(uid).catch(() => { memoire.delete(uid); return null; }));
  return memoire.get(uid)!;
}

// Met (ou enlève) la photo du joueur `uid` sur la carte `idCarte`. Rend vrai si l'affichage a changé.
const proprietaires: Record<string, string> = {};
export async function appliquerPhoto(idCarte: string, uid: string | null | undefined): Promise<boolean> {
  const valide = !!uid && /^[A-Za-z0-9_-]{1,128}$/.test(uid);
  // Autre propriétaire (nouvel adversaire) : l'ancienne photo disparaît tout de suite.
  if (proprietaires[idCarte] !== (valide ? uid : '')) { delete PHOTOS_CARTES[idCarte]; proprietaires[idCarte] = valide ? uid! : ''; }
  const avant = PHOTOS_CARTES[idCarte]?.carte ?? null;
  const p = valide ? await photoDe(uid!) : null;
  if (proprietaires[idCarte] !== (valide ? uid : '')) return false; // un autre propriétaire est arrivé entre-temps
  if (p) PHOTOS_CARTES[idCarte] = p;
  else delete PHOTOS_CARTES[idCarte];
  return avant !== (p?.carte ?? null);
}

// Propriétaire d'un lutteur de la guerre : guerre-moi-<n> (mon clan) ou guerre-eux-<n> (clan adverse).
export function proprietaireGuerre(g: { uids: string[]; uidsEux?: string[] }, id: string): string | null {
  const m = /^guerre-(moi|eux)-(\d)$/.exec(id);
  if (!m) return null;
  return (m[1] === 'moi' ? g.uids : g.uidsEux ?? [])[Number(m[2])] ?? null;
}

// ---------- Ma carte ----------

const CLE = 'wbc-ma-photo';
function lireCache(uid: string): PhotoCarte | null {
  try {
    const x = JSON.parse(localStorage.getItem(CLE) ?? 'null') as (PhotoCarte & { uid: string }) | null;
    if (!(x && x.uid === uid && typeof x.carte === 'string' && x.carte.startsWith('data:image/'))) return null;
    const p: PhotoCarte = { carte: x.carte, vignette: typeof x.vignette === 'string' && x.vignette.startsWith('data:image/') ? x.vignette : x.carte };
    if (x.pleine === true) p.pleine = true;
    return p;
  } catch { return null; }
}
function ecrireCache(uid: string, p: PhotoCarte | null) {
  try {
    if (p) localStorage.setItem(CLE, JSON.stringify({ uid, ...p }));
    else localStorage.removeItem(CLE);
  } catch { /* plus de place ou navigation privée : la photo sera relue en ligne */ }
}

// Au démarrage : la photo gardée sur le téléphone tout de suite, puis la version en ligne.
// `apres` : appelé si l'affichage a changé (pour redessiner l'écran).
export async function chargerMaPhoto(apres?: () => void) {
  const s = sessionActuelle();
  if (!s?.compte) { if (PHOTOS_CARTES[ID_PERSONNAGE]) { delete PHOTOS_CARTES[ID_PERSONNAGE]; apres?.(); } return; }
  const cache = lireCache(s.uid);
  if (cache) PHOTOS_CARTES[ID_PERSONNAGE] = cache;
  else delete PHOTOS_CARTES[ID_PERSONNAGE];
  let p: PhotoCarte | null;
  try { p = await lireUne(s.uid); } catch { return; } // hors ligne : on garde la photo du téléphone
  if (sessionActuelle()?.uid !== s.uid) return;
  memoire.set(s.uid, Promise.resolve(p));
  ecrireCache(s.uid, p);
  if (await appliquerPhoto(ID_PERSONNAGE, s.uid) || !!cache !== !!p) apres?.();
}

// Après « Retirer ma photo » : la carte reprend son illustration tout de suite.
export function oublierMaPhoto() {
  const s = sessionActuelle();
  if (s) { memoire.delete(s.uid); ecrireCache(s.uid, null); }
  delete PHOTOS_CARTES[ID_PERSONNAGE];
}
