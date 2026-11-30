// Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026, demande de Corentin).
// - Seuls les joueurs connectés à un vrai compte (Google ou e-mail) peuvent envoyer une photo.
// - Une ou deux images : la carte, et en option la présentation (petits cadres). Avec une seule
//   image, elle sert pour les deux.
// - Le joueur certifie que c'est lui et accepte qu'elle soit vue ; moins de 15 ans : un parent est d'accord.
// - La photo part « en attente » dans Firebase (photos/<joueur>) : Corentin l'accepte ou la refuse
//   (étape 2). Tant qu'elle n'est pas acceptée, personne d'autre ne la voit et la carte garde son
//   illustration.
// Le traitement de l'image (recadrage, allègement) est dans photos-image.ts (il a besoin du navigateur).

import { REGLES } from '../moteur';
import { FIREBASE, connexion } from './firebase';

export type FormatPhoto = 'webp' | 'jpeg';
export type StatutPhoto = 'attente' | 'acceptee' | 'refusee';
export interface ImagePhoto { octets: Uint8Array; format: FormatPhoto }

export interface EnvoiPhoto {
  compte: boolean; // connecté à un vrai compte
  accord: boolean; // « c'est moi, et j'accepte qu'elle soit vue »
  age15: boolean;
  parent: boolean; // moins de 15 ans : un parent est d'accord
  carte: ImagePhoto | null;
  presentation?: ImagePhoto | null;
}

// Ce qui empêche l'envoi (null : tout est bon). Les mêmes règles sont vérifiées par Firebase.
export function verifierEnvoi(e: EnvoiPhoto): string | null {
  const P = REGLES.photos;
  if (!e.compte) return 'Connecte-toi à ton compte (Mon compte) pour envoyer une photo.';
  if (!e.carte) return 'Choisis une photo.';
  for (const i of [e.carte, e.presentation]) {
    if (!i) continue;
    if (!i.octets.length) return 'Cette photo n\'a pas pu être lue. Essaie une autre photo.';
    if (i.octets.length > P.poidsMax) return 'Cette photo est trop lourde, même allégée. Essaie une autre photo.';
  }
  if (e.presentation && e.presentation.format !== e.carte.format) return 'Les deux photos doivent être du même format. Choisis-les à nouveau.';
  if (!e.accord) return 'Coche la case : c\'est toi sur la photo et tu acceptes qu\'elle soit vue.';
  if (!e.age15 && !e.parent) return 'Tu as moins de 15 ans : il faut l\'accord d\'un parent.';
  return null;
}

// La partie de l'image d'origine à garder pour obtenir le format voulu (largeur × hauteur cible) :
// toute la largeur ou toute la hauteur, centrée de côté, et plutôt en haut pour une photo en hauteur
// (REGLES.photos.cadrageVertical), pour garder la tête.
export function cadrage(largeur: number, hauteur: number, cibleL: number, cibleH: number, vertical = REGLES.photos.cadrageVertical) {
  const ratio = cibleL / cibleH;
  if (largeur / hauteur > ratio) {
    const sl = Math.round(hauteur * ratio);
    return { x: Math.round((largeur - sl) / 2), y: 0, l: sl, h: hauteur };
  }
  const sh = Math.round(largeur / ratio);
  return { x: 0, y: Math.round((hauteur - sh) * vertical), l: largeur, h: sh };
}

// ---------- Octets ↔ texte (base64), pour Firestore et l'affichage ----------

export function versBase64(o: Uint8Array): string {
  let s = '';
  for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode(...o.subarray(i, i + 0x8000));
  return btoa(s);
}
export const adresseImage = (format: FormatPhoto, base64: string) => `data:image/${format === 'jpeg' ? 'jpeg' : 'webp'};base64,${base64}`;

// ---------- Firebase ----------

const DOC = () => `projects/${FIREBASE.projectId}/databases/(default)/documents/photos`;

export interface MaPhoto { statut: StatutPhoto; carte: string; presentation: string | null; envoye: number }

// Envoie la photo (remplace la précédente, toujours « en attente »). Rend null si c'est fait, sinon la raison.
export async function envoyerPhoto(e: EnvoiPhoto, pseudo: string): Promise<string | null> {
  const erreur = verifierEnvoi(e);
  if (erreur) return erreur;
  const s = await connexion();
  if (!s.compte) return verifierEnvoi({ ...e, compte: false });
  const champs: Record<string, unknown> = {
    uid: { stringValue: s.uid },
    carte: { bytesValue: versBase64(e.carte!.octets) },
    format: { stringValue: e.carte!.format },
    statut: { stringValue: 'attente' },
    accord: { booleanValue: true },
    age15: { booleanValue: e.age15 },
    parent: { booleanValue: e.parent },
    pseudo: { stringValue: (pseudo || 'Coach').slice(0, 16) },
  };
  if (e.presentation) champs.presentation = { bytesValue: versBase64(e.presentation.octets) };
  const corps = { writes: [{ update: { name: `${DOC()}/${s.uid}`, fields: champs }, updateTransforms: [{ fieldPath: 'envoye', setToServerValue: 'REQUEST_TIME' }] }] };
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOC().replace(/\/photos$/, '')}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(corps),
  }).catch(() => null);
  if (!r) return 'Pas de connexion internet. Réessaie dans un moment.';
  if (r.ok) return null;
  // Refus de Firebase : le plus souvent, un envoi il y a moins d'une minute.
  return r.status === 403 ? `Attends ${REGLES.photos.delaiEnvoi} secondes entre deux envois, puis réessaie.` : 'L\'envoi n\'a pas marché. Réessaie dans un moment.';
}

// La photo envoyée par le joueur (n'importe quel statut), ou null s'il n'en a pas (ou pas de compte).
export async function lireMaPhoto(): Promise<MaPhoto | null> {
  const s = await connexion();
  if (!s.compte) return null;
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOC()}/${s.uid}`, { headers: { authorization: `Bearer ${s.jeton}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Lecture refusée (${r.status})`);
  return lirePhoto(((await r.json()) as { fields?: Record<string, Record<string, string>> }).fields ?? {});
}

// Traduit une fiche Firestore en photo lisible (null si elle est abîmée).
export function lirePhoto(f: Record<string, Record<string, string>>): MaPhoto | null {
  const format: FormatPhoto = f.format?.stringValue === 'jpeg' ? 'jpeg' : 'webp';
  const statut = f.statut?.stringValue;
  if (!f.carte?.bytesValue || !(statut === 'attente' || statut === 'acceptee' || statut === 'refusee')) return null;
  return {
    statut,
    carte: adresseImage(format, f.carte.bytesValue),
    presentation: f.presentation?.bytesValue ? adresseImage(format, f.presentation.bytesValue) : null,
    envoye: Date.parse(f.envoye?.timestampValue ?? '') || 0,
  };
}

// Retire la photo (en attente ou acceptée) : la carte reprend son illustration.
export async function retirerPhoto(): Promise<boolean> {
  const s = await connexion();
  if (!s.compte) return false;
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOC()}/${s.uid}`, { method: 'DELETE', headers: { authorization: `Bearer ${s.jeton}` } }).catch(() => null);
  return !!r?.ok;
}
