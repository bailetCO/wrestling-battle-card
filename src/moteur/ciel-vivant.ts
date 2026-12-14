// Le ciel vivant du monde ouvert (Corentin, 10/12/2026) : soleil, lune, nuages, étoiles, mouettes. Règles sans
// affichage (le dessin : src/monde/ciel.ts). Chiffres : REGLES.monde.ciel.vivant.
//
// Le monde est dessiné « en boule » autour du joueur : l'horizon qu'on voit à l'écran est donc bien plus bas que le
// vrai horizon, et la caméra regarde vers le bas. Un soleil posé à sa vraie hauteur serait toujours hors de l'écran.
// Le ciel est donc rangé dans une « bande » : la part de ciel qu'on voit au-dessus de l'horizon de la boule. Chaque
// chose du ciel a un azimut (le vrai : le soleil est du côté d'où vient la lumière, à l'opposé des ombres) et une
// place dans la bande, de 0 (posée sur l'horizon) à 1 (en haut de la bande).
// Angles en radians. Azimut : 0 = vers le sud (+z), π/2 = vers l'est (+x), comme pour les personnages.
import { REGLES } from './config';

const V = REGLES.monde.ciel.vivant, S = REGLES.monde.camera.suivi3e;
const TOUR = Math.PI * 2;
const borne = (v: number) => Math.min(1, Math.max(0, v));
// Un nombre entre 0 et 1, toujours le même pour un même rang (pas de hasard : le ciel se rejoue à l'identique).
const part = (rang: number, sel: number) => { const v = Math.sin(rang * 127.1 + sel * 311.7) * 43758.5453; return v - Math.floor(v); };

/**
 * De combien l'horizon du monde en boule est sous l'horizontale, vu d'une caméra à la hauteur `hauteur`, reculée de
 * `recul` derrière le joueur (le centre de la boule), pour une boule de rayon `rayon` (0 : monde plat, horizon à 0).
 */
export function horizonGlobe(hauteur: number, recul: number, rayon: number): number {
  if (!(rayon > 0) || hauteur <= 0) return 0;
  const r = Math.max(0, recul);
  return Math.atan((-r + Math.sqrt(r * r + 2 * rayon * hauteur)) / rayon);
}

/**
 * La hauteur de la bande de ciel pour une boule de rayon `rayon` : ce qu'on voit du ciel avec la caméra de départ
 * (sans la pencher), jamais moins que `bandeMin`. Elle ne change pas quand le joueur penche la caméra.
 */
export function bandeCiel(rayon: number): number {
  const recul = S.distance * Math.cos(S.tangage), hauteur = S.hauteur + S.distance * Math.sin(S.tangage) * S.monte;
  // Le haut de l'écran : l'axe du regard (voir placeCameraSuivi) plus la moitié du champ.
  const demi = (REGLES.monde.camera.champ * Math.PI) / 360;
  const haut = Math.atan2(-hauteur, recul) + Math.atan((1 - 2 * S.piedsEcran) * Math.tan(demi)) + demi;
  return Math.max(V.bandeMin, (horizonGlobe(hauteur, recul, rayon) + haut) * V.partBande);
}

/** L'élévation (au-dessus de l'horizontale ; négative : en dessous) d'une chose rangée à `place` dans la bande. */
export const elevationCiel = (place: number, horizon: number, bande: number): number => -horizon + place * bande;

/** La place du soleil ou de la lune dans la bande, selon sa vraie hauteur (degrés) : bas sur l'horizon, haut à midi. */
export const placeAstre = (hauteurDegres: number): number => V.astre.bas + (V.astre.haut - V.astre.bas) * Math.sin((Math.min(90, Math.max(0, hauteurDegres)) * Math.PI) / 180);

/** L'azimut d'où vient la lumière (`vers` : la direction vers l'astre, celle des règles du ciel). */
export const azimutAstre = (vers: { x: number; z: number }): number => Math.atan2(vers.x, vers.z);

export interface Nuage { azimut: number; place: number; taille: number; forme: number }
/** Le nuage n° `rang` à l'instant `s` (secondes) : il dérive lentement autour du monde, chacun à son allure. */
export function nuage(rang: number, s: number): Nuage {
  const N = V.nuages;
  return {
    azimut: ((rang / N.nombre) * TOUR + part(rang, 1) * 0.5 + s * N.vitesse * (0.6 + 0.4 * part(rang, 2))) % TOUR,
    place: N.bas + (N.haut - N.bas) * part(rang, 3),
    taille: N.taille[0] + (N.taille[1] - N.taille[0]) * part(rang, 4),
    forme: Math.floor(part(rang, 5) * N.formes) % N.formes,
  };
}

export interface Mouette { azimut: number; place: number; cap: number; aile: number }
/**
 * La mouette n° `rang` à l'instant `s` : elle tourne en rond au loin, avec les autres (même centre, qui se déplace
 * très lentement), chacune sur son cercle. `cap` : où elle va, en tournant ; `aile` : de −1 (ailes baissées) à 1.
 */
export function mouette(rang: number, s: number): Mouette {
  const M = V.mouettes;
  const centre = M.azimut + s * M.derive, sens = rang % 2 ? -1 : 1;
  const phase = sens * (s / (M.periode * (0.8 + 0.4 * part(rang, 6)))) * TOUR + part(rang, 7) * TOUR;
  const rayon = M.rayon * (0.5 + 0.5 * part(rang, 8));
  return {
    azimut: centre + Math.cos(phase) * rayon,
    place: M.place + Math.sin(phase) * rayon * M.aplati + (part(rang, 9) - 0.5) * 0.1,
    cap: phase + (sens * Math.PI) / 2,
    aile: Math.sin(s * M.battement * TOUR + rang * 1.7),
  };
}

export interface Etoile { azimut: number; place: number; groupe: number }
/** L'étoile n° `rang` : fixe dans le ciel. `groupe` : celles d'un même groupe scintillent ensemble. */
export const etoile = (rang: number): Etoile => ({ azimut: part(rang, 10) * TOUR, place: 0.08 + 0.92 * part(rang, 11), groupe: rang % V.etoiles.groupes });
/** L'éclat des étoiles du groupe `groupe` à l'instant `s` (de `eclatMin` à 1), et 0 quand il fait jour (`lumiere` = 1). */
export function eclatEtoiles(groupe: number, s: number, lumiere: number): number {
  const E = V.etoiles, nuit = borne(1 - lumiere / E.jusqua);
  return nuit * nuit * (E.eclatMin + (1 - E.eclatMin) * (0.5 + 0.5 * Math.sin((s / E.periode) * TOUR + groupe * 2.1)));
}

/** Les mouettes dorment la nuit : visibles tant qu'il fait assez jour. */
export const mouettesVisibles = (lumiere: number): boolean => lumiere >= V.mouettes.jourMin;

/** Une couleur entre nuit, jour et lumière dorée (comme les teintes de la scène) : [rouge, vert, bleu] de 0 à 1.
 *  `matin` : la lumière dorée du matin, plus pâle et plus rose que celle du soir (audit 1C). */
export function teinteCiel(quoi: keyof typeof V.couleurs, lumiere: number, dore: number, matin = false): [number, number, number] {
  const C = V.couleurs[quoi], rvb = (h: number) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const n = rvb(C.nuit), j = rvb(C.jour), d = rvb(matin ? C.matin : C.dore), k = borne(lumiere), o = borne(dore) * V.partDore;
  return [0, 1, 2].map((i) => { const v = n[i] + (j[i] - n[i]) * k; return v + (d[i] - v) * o; }) as [number, number, number];
}
