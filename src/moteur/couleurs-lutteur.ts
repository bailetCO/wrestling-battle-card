// Mon lutteur, étape 4 (essai du 18/12/2026) : le teint et les couleurs du lutteur en 3D. Les modèles n'ont qu'une
// texture : chaque pixel est rangé dans une zone (singlet, bande, chaussures, peau) d'après sa couleur d'origine, puis
// repeint dans la couleur choisie en gardant ses ombres. Règles sans affichage ; chiffres : REGLES.primeTime.lutteur.couleurs.
import { REGLES } from './config';

export type ZoneCouleur = 'singlet' | 'bande' | 'chaussures' | 'peau';
/** Le choix du joueur : un identifiant de la palette (ou des teints pour la peau) par zone ; absent : la couleur d'origine. */
export type CouleursLutteur = Partial<Record<ZoneCouleur, string>>;

const C = () => REGLES.primeTime.lutteur.couleurs;
const ZONES: readonly ZoneCouleur[] = ['singlet', 'bande', 'chaussures', 'peau'];

/** Rouge, vert, bleu (0 à 255) → teinte (degrés), saturation et clarté (0 à 1). */
export function versTsl(r: number, g: number, b: number): [number, number, number] {
  const R = r / 255, G = g / 255, B = b / 255, max = Math.max(R, G, B), min = Math.min(R, G, B), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, s, l];
}

/** Teinte (degrés), saturation et clarté → rouge, vert, bleu (0 à 255). */
export function versRvb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

const dans = ([a, b]: [number, number], x: number) => x >= a && x <= b;
/** La zone d'un pixel d'après sa couleur d'origine (la teinte des chaussures passe le 360 : 345 à 372 = 345 à 12). */
export function zoneDuPixel(r: number, g: number, b: number): ZoneCouleur | null {
  const [h, s, l] = versTsl(r, g, b);
  for (const z of ZONES) {
    const Z = C().zones[z];
    const teinte = dans(Z.teinte, h) || (Z.teinte[1] > 360 && h <= Z.teinte[1] - 360);
    if (teinte && dans(Z.saturation, s) && dans(Z.clarte, l)) return z;
  }
  return null;
}

/** La couleur (hex) choisie pour une zone, ou null (couleur d'origine). */
export function hexDeZone(choix: CouleursLutteur, z: ZoneCouleur): string | null {
  const id = choix[z];
  if (!id) return null;
  return (z === 'peau' ? C().teints : C().palette).find((c) => c.id === id)?.hex ?? null;
}

/** Repeint un pixel de la zone `z` dans la couleur `hex`, en gardant ses ombres (clarté relative à la référence). */
export function repeindre(r: number, g: number, b: number, z: ZoneCouleur, hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16), [h2, s2, l2] = versTsl(n >> 16, (n >> 8) & 255, n & 255);
  const l = versTsl(r, g, b)[2], l3 = Math.max(0, Math.min(1, l2 * (l / C().zones[z].reference)));
  return versRvb(h2, s2, l3);
}

/** Repeint une image entière (RVBA, comme un ImageData) selon le choix ; rend le nombre de pixels changés. */
export function repeindreImage(data: Uint8ClampedArray, choix: CouleursLutteur): number {
  const cibles = Object.fromEntries(ZONES.map((z) => [z, hexDeZone(choix, z)])) as Record<ZoneCouleur, string | null>;
  if (!ZONES.some((z) => cibles[z])) return 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    const z = zoneDuPixel(data[i], data[i + 1], data[i + 2]);
    const hex = z && cibles[z];
    if (!hex) continue;
    const [r, g, b] = repeindre(data[i], data[i + 1], data[i + 2], z!, hex);
    data[i] = r; data[i + 1] = g; data[i + 2] = b; n++;
  }
  return n;
}

/** Relecture de la sauvegarde : seulement des zones connues et des identifiants de la palette (ou des teints). */
export function lireCouleursLutteur(x: unknown): CouleursLutteur {
  const o: CouleursLutteur = {};
  if (!x || typeof x !== 'object') return o;
  for (const z of ZONES) {
    const v = (x as Record<string, unknown>)[z];
    if (typeof v === 'string' && (z === 'peau' ? C().teints : C().palette).some((c) => c.id === v)) o[z] = v;
  }
  return o;
}
