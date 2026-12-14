// La pirogue sur l'eau (Corentin, 14/12/2026). Règles sans affichage ; chiffres : REGLES.monde.pirogue.
// - La pirogue ne va que sur l'eau : autour de chaque île de l'archipel, et à New York sur l'Hudson, l'East River et
//   la baie (le joueur à pied, lui, s'arrête au bord de l'eau). Sur la terre, elle ne roule pas.
// - On la met à l'eau près du rivage (`embarquer` mètres au plus) : le joueur passe alors sur l'eau.
// - Sur l'eau, elle reste entre `eau` et `large` mètres du rivage : assez loin pour voir l'île entière depuis la mer.
//   À New York, elle ne remonte pas les fleuves au-delà de la barrière du nord.
// - On n'en descend qu'au bord (`debarquer` mètres du rivage au plus), jamais au milieu de l'eau : le joueur
//   revient alors sur la plage ou sur le quai.
// - Les lacs de Central Park (14/12/2026) : on y met aussi la pirogue, depuis leur rive ; elle reste dans le lac et
//   on en redescend au bord, sur la rive.
// - Sur l'eau, la caméra se penche moins et reste plus près : on voit l'horizon et l'île, pas seulement l'eau.
import { REGLES } from './config';
import type { Bord, Position } from './monde';
import { distanceRivage, rivageProche, surTerre, type Terrain } from './relief';

const P = () => REGLES.monde.pirogue;

/** Le lieu a-t-il de l'eau où mettre la pirogue ? (une île ou New York : un terrain avec une côte) */
export const aDeLEau = (b: Bord): b is Terrain => !!b && 'contour' in b;

/** Peut-on mettre la pirogue à l'eau ici ? (près du rivage, ou déjà dans l'eau) */
export const peutEmbarquer = (t: Terrain, p: Position): boolean => distanceRivage(t, p.x, p.z) <= P().embarquer;

/** Peut-on descendre de la pirogue ici ? (près du rivage, jamais au large) */
export const peutDebarquer = (t: Terrain, p: Position): boolean => distanceRivage(t, p.x, p.z) >= -P().debarquer;

/** Garde la pirogue sur l'eau : entre `eau` et `large` mètres du rivage (et, à New York, sous la barrière du nord). */
export function tenirEnMer(t: Terrain, p: Position, nordMin?: number): Position {
  const { eau, large } = P();
  let { x, z } = p;
  for (let tour = 0; tour < 4; tour++) {
    if (nordMin !== undefined && z < nordMin) z = nordMin;
    const r = rivageProche(t, x, z), d = surTerre(t, x, z) ? r.d : -r.d; // positif sur la terre, négatif dans l'eau
    if (d <= -eau + 1e-6 && d >= -large - 1e-6) return { x, z };
    let nx = x - r.x, nz = z - r.z, n = Math.hypot(nx, nz);
    if (d > 0) { nx = -nx; nz = -nz; } // sur la terre : la direction du large est l'inverse
    if (n < 1e-9) return { x, z };
    const voulu = d > -eau ? eau : large;
    x = r.x + (nx / n) * voulu; z = r.z + (nz / n) * voulu;
  }
  return { x, z };
}

// Le bord « en mer » d'un terrain : le même terrain, marqué pour que les déplacements le tiennent sur l'eau.
const enMer = new WeakMap<Terrain, Map<string, Terrain>>();
/** Le bord du lieu pour la pirogue (le lieu `id` dit s'il a une limite au nord, comme New York). */
export function bordEnMer(b: Bord, id = ''): Bord {
  if (!aDeLEau(b)) return b;
  let m = enMer.get(b);
  if (!m) { m = new Map(); enMer.set(b, m); }
  let t = m.get(id);
  if (!t) { t = { ...b, enMer: { nordMin: P().nord[id] } }; m.set(id, t); }
  return t;
}

/** Le rayon du monde en boule sur la pirogue : il s'aplatit pour que l'île reste visible du large (un monde plat le reste). */
export const rayonEnPirogue = (rayon: number): number => (rayon > 0 ? Math.max(rayon, P().globe) : 0);

/** Un lac (rond) où mettre la pirogue : les lacs de Central Park, à New York. */
export interface LacPirogue { nom: string; x: number; z: number; r: number }
/** Les lacs d'un lieu (seul New York en a). */
export const lacsDuLieu = (id: string): readonly LacPirogue[] => (id === 'newyork' ? REGLES.monde.newYork.parc.lacs : []);
/** Le lac où l'on peut mettre la pirogue d'ici : sa rive est à `embarquer` m au plus (ou on est déjà dedans). */
export function lacProche(lacs: readonly LacPirogue[], p: Position): LacPirogue | null {
  let mieux: LacPirogue | null = null, dm = Infinity;
  for (const l of lacs) { const d = Math.hypot(p.x - l.x, p.z - l.z) - l.r; if (d <= P().embarquer && d < dm) { mieux = l; dm = d; } }
  return mieux;
}
/** Garde la pirogue dans le lac, à `bord` m de la rive au moins. */
export function tenirDansLac(l: LacPirogue, p: Position): Position {
  const max = Math.max(0, l.r - P().lacs.bord), dx = p.x - l.x, dz = p.z - l.z, d = Math.hypot(dx, dz);
  if (d <= max) return { x: p.x, z: p.z };
  if (d < 1e-9) return { x: l.x, z: l.z };
  return { x: l.x + (dx / d) * max, z: l.z + (dz / d) * max };
}
/** Peut-on descendre ici ? Seulement près de la rive du lac. */
export const peutDebarquerLac = (l: LacPirogue, p: Position): boolean => Math.hypot(p.x - l.x, p.z - l.z) >= l.r - P().lacs.debarquer;
/** Où se pose le joueur en descendant : sur la rive, juste hors de l'eau, du côté où il est. */
export function poseSurRive(l: LacPirogue, p: Position): Position {
  const dx = p.x - l.x, dz = p.z - l.z, d = Math.hypot(dx, dz) || 1, r = l.r + P().lacs.pied;
  return { x: l.x + (dx / d) * r, z: l.z + (dz / d) * r };
}
/** La caméra sur l'eau : moins penchée et plus près (sinon elle ne montre que l'eau). */
export const cameraEnPirogue = (tangage: number, zoom: number): { tangage: number; zoom: number } =>
  ({ tangage: Math.min(tangage, P().camera.tangage), zoom: Math.max(zoom, P().camera.zoom) });
