// Préparation des images (navigateur seulement). Les règles (cadrage, vérifications) sont dans photos.ts.
// - preparerOriginal : la photo du joueur, envoyée telle quelle (02/12/2026, demande de Corentin) : ni filtre
//   ni recadrage ; seulement réduite (grand côté ≤ REGLES.photos.original.coteMax) et allégée pour tenir
//   dans une fiche Firebase. Corentin la télécharge pour la transformer en illustration.
// - preparerPleine : l'image stylisée déposée par Corentin, sans recadrage (elle couvre toute la carte, comme
//   les cartes de la série Noël), réduite pour tenir dans REGLES.photos.pleine et allégée (REGLES.photos.poidsMax).
// - preparerImage : une image recadrée au format 3:2 (plus utilisée pour les photos des joueurs).
// Format webp si le navigateur sait le fabriquer, sinon jpeg (anciens iPhone) ; les originales en jpeg.

import { REGLES } from '../moteur';
import { cadrage, tailleReduite, type ImagePhoto } from './photos';

const enBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((ok) => c.toBlob(ok, type, q));

async function lire(fichier: File): Promise<ImageBitmap | string> {
  const P = REGLES.photos;
  if (!fichier.type.startsWith('image/')) return 'Ce fichier n\'est pas une photo.';
  if (fichier.size > P.poidsFichierMax) return 'Cette photo est trop lourde. Choisis-en une autre.';
  try {
    return await createImageBitmap(fichier, { imageOrientation: 'from-image' });
  } catch {
    return 'Cette photo n\'a pas pu être lue (format non reconnu). Essaie une photo en JPEG ou PNG.';
  }
}

// La photo entière, réduite si besoin, en jpeg sous le poids maximal (sinon un peu plus petite).
export async function preparerOriginal(fichier: File): Promise<ImagePhoto | string> {
  const O = REGLES.photos.original;
  const image = await lire(fichier);
  if (typeof image === 'string') return image;
  try {
    for (const cote of [O.coteMax, ...O.cotesSecours]) {
      const t = tailleReduite(image.width, image.height, cote);
      const toile = document.createElement('canvas');
      toile.width = t.l;
      toile.height = t.h;
      const ctx = toile.getContext('2d');
      if (!ctx) return 'Ton navigateur ne sait pas préparer la photo.';
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, t.l, t.h);
      for (const q of O.qualite) {
        const b = await enBlob(toile, 'image/jpeg', q);
        if (!b) break;
        if (b.size <= O.poidsMax) return { octets: new Uint8Array(await b.arrayBuffer()), format: 'jpeg' };
      }
    }
    return 'Cette photo est trop lourde, même allégée. Essaie une autre photo.';
  } finally {
    image.close();
  }
}

// L'image entière, réduite pour tenir dans le cadre de la carte, sous le poids maximal.
export async function preparerPleine(fichier: File): Promise<ImagePhoto | string> {
  const P = REGLES.photos;
  const image = await lire(fichier);
  if (typeof image === 'string') return image;
  const k = Math.min(1, P.pleine.largeur / image.width, P.pleine.hauteur / image.height);
  const toile = document.createElement('canvas');
  toile.width = Math.max(1, Math.round(image.width * k));
  toile.height = Math.max(1, Math.round(image.height * k));
  const ctx = toile.getContext('2d');
  if (!ctx) { image.close(); return 'Ton navigateur ne sait pas préparer l\'image.'; }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, toile.width, toile.height);
  image.close();
  for (const q of P.qualite) {
    let b = await enBlob(toile, 'image/webp', q);
    if (!b || b.type !== 'image/webp') b = await enBlob(toile, 'image/jpeg', q);
    if (!b) break;
    if (b.size <= P.poidsMax) return { octets: new Uint8Array(await b.arrayBuffer()), format: b.type === 'image/webp' ? 'webp' : 'jpeg' };
  }
  return 'Cette image est trop lourde, même allégée. Essaie une autre image.';
}

// Rend l'image recadrée prête à envoyer, ou une phrase d'erreur.
// `zone` : partie de l'image choisie à la main (recadreur) ; sinon automatique.
export async function preparerImage(fichier: File, largeur: number, hauteur: number, zone?: { x: number; y: number; l: number; h: number }): Promise<ImagePhoto | string> {
  const P = REGLES.photos;
  const image = await lire(fichier);
  if (typeof image === 'string') return image;
  const z = zone && zone.l > 0 && zone.h > 0 ? zone : cadrage(image.width, image.height, largeur, hauteur);
  const toile = document.createElement('canvas');
  toile.width = largeur;
  toile.height = hauteur;
  const ctx = toile.getContext('2d');
  if (!ctx) { image.close(); return 'Ton navigateur ne sait pas préparer la photo.'; }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, z.x, z.y, z.l, z.h, 0, 0, largeur, hauteur);
  image.close();
  for (const q of P.qualite) {
    let b = await enBlob(toile, 'image/webp', q);
    if (!b || b.type !== 'image/webp') b = await enBlob(toile, 'image/jpeg', q);
    if (!b) break;
    if (b.size <= P.poidsMax) return { octets: new Uint8Array(await b.arrayBuffer()), format: b.type === 'image/webp' ? 'webp' : 'jpeg' };
  }
  return 'Cette image est trop lourde, même allégée. Essaie une autre image.';
}
