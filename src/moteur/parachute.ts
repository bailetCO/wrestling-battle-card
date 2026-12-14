// Le parachute (Corentin, 14/12/2026 ; plan : docs/monde-ouvert/plan-5-idees-iphone.md). Règles sans affichage ;
// chiffres : REGLES.monde.parachute. Il prolonge Sauter et grimper (src/moteur/saut.ts), dont il reprend l'état « vol ».
// - En hauteur (le haut d'un sommet à sentier, le toit d'un gratte-ciel de New York), le joueur saute dans le vide :
//   tant qu'il tombe, ses pieds sont comptés au-dessus du sol qui est sous lui. À `hauteurMin` mètres ou plus, s'il a
//   le parachute, le gros bouton devient « Parachute ».
// - Ouvert : il plane. Il descend lentement (`descente`), le doigt le dirige (`vitesse`). Le bouton devient
//   « Redescendre » : il descend vite (`descenteRapide`) jusqu'au sol. Posé (sur le sol ou sur un toit), le parachute
//   se range : il remarche, court et saute normalement.
// - Sans parachute ouvert, il tombe ; de 6 m ou plus, il s'écrase au sol puis se relève (src/moteur/toits.ts).
// - En l'air, le cœur des sommets ne l'arrête plus (il passe au-dessus) ; la côte et les bords du lieu, si.
import { REGLES } from './config';
import { auSol, type Vertical } from './saut';
import type { Bord, Position } from './monde';
import type { Terrain } from './relief';
import type { Immeuble } from './ville';
import { pointSurToit } from './toits';

const P = () => REGLES.monde.parachute;

export type BoutonVol = 'parachute' | 'redescendre' | null;

/** Le vide sous le joueur en l'air (vérification de l'étape 4, 14/12/2026) : le haut d'un sommet est presque plat
 *  (sa pente part de zéro), si bien qu'un saut retombait souvent avant d'être à `hauteurMin` m au-dessus du sol, et
 *  le bouton n'apparaissait qu'une fois sur deux. On compte donc aussi le vide **devant** lui : `solIci` est le sol sous
 *  ses pieds, `solsDevant` le sol à quelques mètres devant (`REGLES.monde.parachute.regard`). Le vide est la plus
 *  grande des deux mesures : sa hauteur au-dessus du sol, ou la marche jusqu'au sol le plus bas devant lui. */
export function videSous(v: Vertical, solIci: number, solsDevant: readonly number[]): number {
  const bas = solsDevant.length ? Math.min(...solsDevant) : solIci;
  return Math.max(v.y, solIci + v.y - bas);
}

/** Le gros bouton pendant une chute ou un vol : « Parachute » (assez de vide sous lui, et le joueur l'a),
 *  « Redescendre » (en vol). `vide` : le vide mesuré par videSous (par défaut, sa hauteur au-dessus du sol). */
export function boutonVol(v: Vertical, aParachute: boolean, vide = v.y): BoutonVol {
  if (v.etat === 'vol') return v.rapide ? null : 'redescendre';
  return aParachute && v.etat === 'air' && vide >= P().hauteurMin ? 'parachute' : null;
}

/** Le bouton « Parachute » est touché : il s'ouvre (seulement quand le bouton est là). */
export function ouvrirParachute(v: Vertical, aParachute: boolean, vide = v.y): Vertical {
  if (boutonVol(v, aParachute, vide) !== 'parachute') return v;
  return { ...v, etat: 'vol', vy: -P().descente, grimpe: null, secondFait: true, rapide: false };
}

/** Le bouton « Redescendre » est touché : il descend vite jusqu'au sol. */
export const redescendre = (v: Vertical): Vertical => (v.etat === 'vol' ? { ...v, rapide: true, vy: -P().descenteRapide } : v);

/** Une image de vol. `sous` : le dessus le plus haut sous lui (0 : le sol ; un toit : sa hauteur). Posé, le parachute
 *  se range : il est au sol, ou perché sur le toit. `atterri` : il vient de se poser. */
export function avancerVol(v: Vertical, dt: number, sous = 0): { v: Vertical; atterri: boolean } {
  if (v.etat !== 'vol') return { v, atterri: false };
  const t = Math.min(Math.max(dt, 0), REGLES.monde.pasMax);
  const y = v.y - (v.rapide ? P().descenteRapide : P().descente) * t;
  if (y > sous) return { v: { ...v, y }, atterri: false };
  return { v: sous > 0 ? { etat: 'perche', y: sous, vy: 0, grimpe: null, secondFait: false } : auSol(), atterri: true };
}

/** En l'air (saut, chute, vol), la hauteur compte depuis le sol qui est sous lui : quand il passe au-dessus d'une pente
 *  qui descend, il se retrouve plus haut au-dessus d'elle (et l'inverse). `solAvant` / `solApres` : le sol du relief
 *  avant et après le déplacement de l'image. Au sol, perché ou en train de grimper, rien ne change. */
export function garderAltitude(v: Vertical, solAvant: number, solApres: number): Vertical {
  if (v.etat !== 'air' && v.etat !== 'vol') return v;
  return { ...v, y: v.y + solAvant - solApres };
}

/** La vitesse en vol, selon le glissement du doigt (`part` : 0 petit glissement, 1 grand glissement). */
export const vitesseVol = (part: number): number => P().vitesseMin + (P().vitesse - P().vitesseMin) * Math.min(1, Math.max(0, part));

// Les bords en l'air : le même terrain sans le cœur des sommets (on passe au-dessus). Gardé une fois par terrain.
const sansSommets = new WeakMap<Terrain, Terrain>();
/** Le bord du lieu en l'air : une île garde sa côte, mais plus ses sommets ; une salle garde ses murs. */
export function bordEnLAir(b: Bord): Bord {
  if (!b || !('contour' in b)) return b;
  let t = sansSommets.get(b);
  if (!t) { t = { ...b, reliefs: b.reliefs.filter((r) => r.type !== 'sommet') }; sansSommets.set(b, t); }
  return t;
}

/** New York : l'immeuble de l'ascenseur du toit (le plus haut près du repère), sa porte sur le trottoir, et le toit.
 *  null si aucun immeuble assez haut n'est assez près. */
export function toitNewYork(immeubles: readonly Pick<Immeuble, 'x' | 'z' | 'l' | 'p' | 'h'>[]): { immeuble: Pick<Immeuble, 'x' | 'z' | 'l' | 'p' | 'h'>; porte: Position; toit: Position & { y: number } } | null {
  const T = P().toit;
  let m: Pick<Immeuble, 'x' | 'z' | 'l' | 'p' | 'h'> | null = null;
  for (const b of immeubles) if (b.h >= T.hautMin && Math.hypot(b.x - T.x, b.z - T.z) <= T.rayon && (!m || b.h > m.h)) m = b;
  if (!m) return null;
  const porte = { x: m.x, z: m.z + m.p / 2 + T.recul + T.p / 2 };
  return { immeuble: m, porte, toit: pointSurToit(m, porte) }; // sur le toit, à côté de l'étage en retrait (src/moteur/toits.ts)
}

/** Le raccourci de test (Corentin, 14/12/2026) : le bouton qui emmène devant Darius, à New York, n'existe que pour
 *  le compte administrateur ou dans l'aperçu d'essai. Il rend l'endroit où aller (lieu et personnage), ou rien. */
export function raccourciDarius(admin: boolean, apercu: boolean): { lieu: string; objet: string } | null {
  return admin || apercu ? { lieu: P().raccourci.lieu, objet: P().toit.darius.id } : null;
}
