// La sensation de vitesse d'un geste du Tapis Libre (essai n° 3, Corentin, 23/12/2026) : les nombres. Quand un corps va-t-il assez vite
// pour laisser une traînée ou s'étirer, et avec quelle force ? Aucun affichage ici (il est dans src/monde/vitesse-geste.ts), et aucune
// règle du combat ne le lit. Chiffres : REGLES.combat3d.tapisLibre.vitesseGeste. Rien n'est créé à chaque image : tout est rangé dans
// des objets gardés. Les résultats ne dépendent pas du nombre d'images par seconde du téléphone.
import { REGLES } from './config';
import type { EtatTapis, Qui } from './tapis-libre';

const V = REGLES.combat3d.tapisLibre.vitesseGeste;
/** Les deux rendus en essai (« normal » : aucun des deux). */
export type EffetVitesse = 'trainee' | 'etirement';
export const EFFETS_VITESSE: readonly EffetVitesse[] = ['trainee', 'etirement'];
/** Lit un effet écrit quelque part (adresse, appareil) : tout autre mot veut dire normal (`null`). */
export const lireEffetVitesse = (mot: string | null | undefined): EffetVitesse | null => EFFETS_VITESSE.find((x) => x === mot) ?? null;
/** L'effet d'après, quand on appuie sur le réglage : normal, traînée, étirement, puis normal de nouveau. */
export const effetSuivant = (e: EffetVitesse | null): EffetVitesse | null => (e === null ? EFFETS_VITESSE[0] : EFFETS_VITESSE[EFFETS_VITESSE.indexOf(e) + 1] ?? null);

/** La part de l'effet à cette vitesse (m/s) : 0 sous le seuil, 1 à pleine vitesse, une montée douce entre les deux. */
export function partDeVitesse(ms: number): number {
  const k = Math.min(1, Math.max(0, (ms - V.seuilMS) / (V.pleinMS - V.seuilMS)));
  return k * k * (3 - 2 * k);
}

/** Un lutteur peut-il montrer l'effet maintenant ? Seulement pendant un geste (attaque, défense, pré-action), une prise ou un retournement
 *  au sol : jamais en garde, en marchant, ni quand il se relève ou va à sa marque. */
export function enGesteRapide(e: EtatTapis, j: Qui): boolean {
  if (e.phase === 'debout') return e.l[j].geste !== null;
  const mouv = e.sol?.corps?.mouv;
  return e.phase === 'scene' || (e.phase === 'sol' && !!mouv && mouv.type !== 'lever');
}

/** Ce qu'on garde des points suivis d'un lutteur (mains, pieds, tête, bassin…) d'une image à l'autre. */
export interface SuiviVitesse {
  /** Des places ont déjà été lues. */ vu: boolean;
  /** La dernière place de chaque point (x, y, z, en mètres) et sa vitesse lissée (x, y, z, en m/s). */ places: Float64Array; vitesses: Float64Array;
  /** La force de l'effet pour tout le corps (0 : rien ; 1 : plein) : celle du point le plus rapide. */ force: number;
  /** L'étirement du corps : sa direction, et sa longueur (0 à 1) est sa force. */ etire: [number, number, number];
}
export const suiviNeuf = (points: number): SuiviVitesse => ({ vu: false, places: new Float64Array(points * 3), vitesses: new Float64Array(points * 3), force: 0, etire: [0, 0, 0] });
export function oublierSuivi(s: SuiviVitesse): void { s.vu = false; s.vitesses.fill(0); s.force = 0; s.etire.fill(0); }
export const forceEtirement = (s: SuiviVitesse): number => Math.hypot(s.etire[0], s.etire[1], s.etire[2]);
/** Rien à montrer et rien qui s'éteint : l'affichage peut ne rien faire du tout (en garde, en marche). */
export const auRepos = (s: SuiviVitesse, actif: boolean): boolean => !actif && s.force <= 0 && forceEtirement(s) < 1e-3;

/** Une image de plus : `places` (x, y, z de chaque point, en mètres), `dt` secondes après la précédente. `actif` : l'effet est permis
 *  (`enGesteRapide`). `force` monte tout de suite et retombe en `retombeS`. L'étirement suit la vitesse du tronc (les `tronc` premiers
 *  points, en moyenne) : comme un ressort sans rebond, il repasse par zéro avant de changer de direction, sans jamais sauter.
 *  Rend faux si les corps ont sauté d'un coup (nouveau combat, replacement) : ce n'est pas de la vitesse, le passé est oublié. */
export function suivre(s: SuiviVitesse, places: ArrayLike<number>, dt: number, actif: boolean): boolean {
  if (dt <= 0) return true; // pause : rien ne bouge
  const n = s.places.length, lisse = 1 - Math.exp(-dt / V.lissageS), sautMax = Math.max(V.sautM, V.sautMS * dt), v = s.vitesses;
  let saute = false, haut = 0;
  if (s.vu) for (let i = 0; i < n && !saute; i += 3) saute = Math.hypot(places[i] - s.places[i], places[i + 1] - s.places[i + 1], places[i + 2] - s.places[i + 2]) > sautMax;
  if (saute) oublierSuivi(s);
  for (let i = 0; i < n; i++) { if (s.vu) v[i] += ((places[i] - s.places[i]) / dt - v[i]) * lisse; s.places[i] = places[i]; }
  s.vu = true;
  for (let i = 0; i < n; i += 3) haut = Math.max(haut, Math.hypot(v[i], v[i + 1], v[i + 2]));
  s.force = Math.max(actif ? partDeVitesse(haut) : 0, s.force - dt / V.retombeS, 0);
  const T = V.etirement.tronc; let x = 0, y = 0, z = 0;
  for (let i = 0; i < T * 3; i += 3) { x += v[i] / T; y += v[i + 1] / T; z += v[i + 2] / T; }
  const ms = Math.hypot(x, y, z), but = actif && ms > 0 ? partDeVitesse(ms) / ms : 0, suit = 1 - Math.exp(-dt / V.etirement.suitS);
  s.etire[0] += (x * but - s.etire[0]) * suit; s.etire[1] += (y * but - s.etire[1]) * suit; s.etire[2] += (z * but - s.etire[2]) * suit;
  return !saute;
}

/** La pose d'il y a `poseS` secondes, entre deux images gardées : `ages` (secondes, de la plus récente à la plus ancienne, `n` gardées).
 *  Range dans `r` le rang de la plus jeune des deux, celui de la plus vieille, et le mélange `k` (0 : la jeune ; 1 : la vieille). Si
 *  aucune n'est assez ancienne, la plus vieille gardée. */
export function poseAvant(ages: ArrayLike<number>, n: number, r: { jeune: number; vieille: number; k: number }): void {
  let i = 0; while (i < n - 1 && ages[i] < V.trainee.poseS) i++;
  r.vieille = i; r.jeune = Math.max(0, i - 1);
  const ecart = ages[r.vieille] - ages[r.jeune];
  r.k = ecart > 0 ? Math.min(1, (V.trainee.poseS - ages[r.jeune]) / ecart) : 1;
}
