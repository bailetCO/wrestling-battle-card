// Préparation d'une photo choisie sur le téléphone (étape 1, 30/11/2026) : recadrée au format des
// illustrations du jeu (3:2), réduite et allégée jusqu'à passer sous REGLES.photos.poidsMax.
// Format webp si le navigateur sait le fabriquer, sinon jpeg (anciens iPhone).
// Les règles (cadrage, vérifications) sont dans photos.ts.

import { REGLES } from '../moteur';
import { cadrage, type ImagePhoto } from './photos';
import { styliserCarte } from './photos-style';

const enBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((ok) => c.toBlob(ok, type, q));

// Rend l'image prête à envoyer, ou une phrase d'erreur.
// `zone` : partie de la photo choisie par le joueur (recadrage à la main, 1er/12/2026) ; sinon automatique.
export async function preparerImage(fichier: File, largeur: number, hauteur: number, zone?: { x: number; y: number; l: number; h: number }): Promise<ImagePhoto | string> {
  const P = REGLES.photos;
  if (!fichier.type.startsWith('image/')) return 'Ce fichier n\'est pas une photo.';
  if (fichier.size > P.poidsFichierMax) return 'Cette photo est trop lourde. Choisis-en une autre.';
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(fichier, { imageOrientation: 'from-image' });
  } catch {
    return 'Cette photo n\'a pas pu être lue (format non reconnu). Essaie une photo en JPEG ou PNG.';
  }
  const z = zone && zone.l > 0 && zone.h > 0 ? zone : cadrage(image.width, image.height, largeur, hauteur);
  const toile = document.createElement('canvas');
  toile.width = largeur;
  toile.height = hauteur;
  const ctx = toile.getContext('2d');
  if (!ctx) return 'Ton navigateur ne sait pas préparer la photo.';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, z.x, z.y, z.l, z.h, 0, 0, largeur, hauteur);
  image.close();
  // Filtre « style carte » (30/11/2026) : toujours appliqué, l'aperçu le montre avant l'envoi.
  const pixels = ctx.getImageData(0, 0, largeur, hauteur);
  styliserCarte(pixels.data, largeur, hauteur);
  ctx.putImageData(pixels, 0, 0);
  for (const q of P.qualite) {
    let b = await enBlob(toile, 'image/webp', q);
    if (!b || b.type !== 'image/webp') b = await enBlob(toile, 'image/jpeg', q);
    if (!b) break;
    if (b.size <= P.poidsMax) return { octets: new Uint8Array(await b.arrayBuffer()), format: b.type === 'image/webp' ? 'webp' : 'jpeg' };
  }
  return 'Cette photo est trop lourde, même allégée. Essaie une autre photo.';
}
