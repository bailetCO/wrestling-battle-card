// Filtre « style carte » sur les illustrations des cartes Personnage (30/11/2026, demande de Corentin) :
// l'illustration choisie à la création et celles de ses raretés suivantes prennent le style dessiné, comme
// les photos envoyées (photos-style.ts). Seulement les cartes Personnage (la mienne, l'adversaire en
// ligne, les lutteurs d'un clan) : les autres cartes du jeu gardent leur illustration (on verra après le
// lancement officiel). Une photo acceptée garde son image telle quelle (déjà stylisée à l'envoi).
//
// Fonctionnement : la première fois qu'une illustration est montrée sur une carte Personnage, elle est
// d'abord affichée normale, stylisée dans le téléphone (environ 0,3 s), puis remplacée à l'écran. Le
// résultat est gardé pour la partie.

import { REGLES } from '../moteur';
import { styliserCarte } from './photos-style';

// Identifiants des cartes Personnage connues du jeu (remplis par personnage.ts).
export const CARTES_STYLE_CARTE = new Set<string>();

const pretes = new Map<string, string>(); // adresse de l'illustration → image stylisée (adresse locale)
const enCours = new Set<string>();

// L'image stylisée si elle est prête ; sinon null, et la fabrication est lancée.
export function illustrationStylisee(url: string): string | null {
  const ok = pretes.get(url);
  if (ok) return ok;
  if (!enCours.has(url) && typeof document !== 'undefined') { enCours.add(url); void fabriquer(url); }
  return null;
}

// Préparation à l'avance (30/11/2026, demande de Corentin) : au lancement du jeu (pendant l'écran de
// chargement) pour ma carte, et dès qu'une carte adverse est connue (avant le combat), toutes ses
// illustrations sont stylisées une par une : elles s'affichent ensuite directement au style dessiné.
const file: string[] = [];
let occupe = false;
export function prechargerStyle(urls: (string | undefined)[]) {
  if (typeof document === 'undefined') return;
  for (const u of urls) if (u && !pretes.has(u) && !file.includes(u)) file.push(u);
  void suivant();
}
async function suivant() {
  if (occupe) return;
  occupe = true;
  while (file.length) {
    const u = file.shift()!;
    if (!pretes.has(u) && !enCours.has(u)) { enCours.add(u); await fabriquer(u); }
    await new Promise((ok) => setTimeout(ok, 30)); // laisse l'écran respirer entre deux images
  }
  occupe = false;
}

// Attribut à poser sur l'image : elle sera remplacée dès que la version stylisée est prête.
export const marqueStyle = (url: string) => ` data-style-carte="${url.replace(/"/g, '&quot;')}"`;

async function fabriquer(url: string) {
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const l = img.naturalWidth, h = img.naturalHeight;
    if (!l || !h) return;
    const toile = document.createElement('canvas');
    toile.width = l; toile.height = h;
    const ctx = toile.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, l, h);
    // Lissage proportionnel à la taille : une petite vignette ne doit pas devenir floue.
    const R = REGLES.photos.style;
    styliserCarte(pixels.data, l, h, { ...R, lissage: Math.max(1, Math.round((R.lissage * l) / REGLES.photos.largeur)) });
    ctx.putImageData(pixels, 0, 0);
    const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, 'image/webp', 0.85));
    if (!blob) return;
    const local = URL.createObjectURL(blob);
    pretes.set(url, local);
    document.querySelectorAll<HTMLImageElement>('img[data-style-carte]').forEach((i) => {
      if (i.dataset.styleCarte === url) { i.src = local; delete i.dataset.styleCarte; }
    });
  } catch {
    // Image illisible : la carte garde son illustration normale.
  } finally {
    enCours.delete(url);
  }
}
