// Victoire, les deux poings au ciel : IMG_7719 (profil), IMG_1122 (de face), 16/12/2026.
// Il arme le poing droit au-dessus de la tête, plonge et frappe le tapis, se redresse d'un coup et lève les deux poings en V,
// puis pivote en les gardant hauts, le regard au ciel.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, rond, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0, 0], [2.9, 2.95], [3.4, 3.5]]) };
const P: [number, number] = [1, 1], H: [number, number] = [90, 90];
// À partir de la frappe, le bras droit est passé par le haut : ses angles comptent un demi-tour de plus
// ([-180 + a, -180 + b, 240 - e], vrille + 180 = la même pose que [a, b, e]).
const p = (t: number, x: number, z: number, v: Vu): PoseEcrite => seul(instant.reussie(t), corps(x, z, { poings: P, ...v }));
const reussie: PoseEcrite[] = [
  p(0, 0.12, 0, { dos: -3, tete: 0, tourne: 98, tourneTete: 28, G: [34, -42, 12, 16], D: [22, -10, 0, 14], bG: [15, 28, 82], bD: [0, 112, 98], vrilleBras: [60, 90] }),
  p(0.2, 0.06, 0, { dos: 4, tete: 2, tourne: 102, tourneTete: 26, G: [36, -10, 0, 18], D: [20, -28, 0, 14], bG: [30, 45, 48], bD: [0, 112, 66], vrilleBras: [40, 80] }),
  p(0.4, 0, 0, { dos: 0, tete: 0, tourne: 95, tourneTete: 24, G: [20, -4, 0, 18], D: [8, -14, 0, 14], bG: [2, 14, 28], bD: [0, 82, 142], vrilleBras: [15, 90] }),
  p(0.5, -0.02, 0, { dos: 8, tete: 8, tourne: 101, tourneTete: 18, G: [26, -6, 0, 20], D: [14, -18, 0, 16], bG: [-10, 2, 26], bD: [0, 68, 158], vrilleBras: [10, 95] }),
  p(0.6, -0.04, 0, { dos: 30, tete: 14, tourne: 114, tourneTete: 8, G: [34, -14, 0, 22], D: [28, -24, 0, 18], bG: [-35, -25, 28], bD: [-12, 62, 178], vrilleBras: [5, 110] }),
  p(0.7, -0.06, 0, { dos: 74, tete: 10, tourne: 134, G: [42, -16, 0, 22], D: [40, -22, 0, 20], bG: [-80, -65, 24], bD: [-85, -55, 222], vrilleBras: [5, 165] }),
  p(0.8, -0.08, 0.01, { dos: 94, tete: 10, tourne: 142, G: [54, -16, 0, 22], D: [50, -20, 0, 20], bG: [-118, -92, 20], bD: [-155, -125, 226], vrilleBras: [5, 180] }),
  p(0.9, -0.08, 0.02, { dos: 100, tete: 12, tourne: 144, G: [64, -22, 0, 22], D: [60, -24, 0, 20], bG: [-130, -104, 18], bD: [-172, -155, 226], vrilleBras: [5, 180] }),
  p(1.0, -0.08, 0.02, { dos: 98, tete: 8, tourne: 144, G: [62, -20, 0, 22], D: [58, -24, 0, 20], bG: [-122, -95, 18], bD: [-174, -160, 226], vrilleBras: [5, 180] }),
  p(1.1, -0.07, 0.02, { dos: 62, tete: 14, tourne: 138, G: [40, -12, 0, 22], D: [34, -26, 0, 18], bG: [-78, -52, 24], bD: [-172, -150, 226], vrilleBras: [10, 180] }),
  p(1.2, -0.05, 0.01, { dos: 34, tete: 16, tourne: 128, G: [36, -10, 0, 20], D: [20, -30, 0, 16], bG: [-25, 0, 26], bD: [-168, -140, 226], vrilleBras: [15, 180] }),
  p(1.3, -0.03, 0, { dos: 12, tete: 8, tourne: 112, G: [28, -6, 0, 18], D: [8, -30, 0, 16], bG: [15, 60, 30], bD: [-172, -128, 218], vrilleBras: [25, 190] }),
  p(1.4, -0.01, 0, { dos: 2, tete: 0, tourne: 96, G: [18, -6, 0, 18], D: [8, -22, 0, 17], bG: [12, 92, 56], bD: [-178, -98, 182], vrilleBras: [50, 225] }),
  p(1.5, 0, 0, { dos: -3, tete: -6, tourne: 84, G: [8, -10, 0, 17], D: [8, -12, 0, 18], bG: [-15, 67, 112], bD: [-194, -112, 130], vrilleBras: [90, 270] }),
  p(1.6, 0.01, 0, { dos: -6, tete: -8, tourne: 76, G: [2, -6, 0, 17], D: [4, -6, 0, 18], bG: [-24, -10, 164], bD: [-204, -182, 76], vrilleBras: [90, 270] }),
  p(1.8, 0.03, -0.01, { dos: -4, tete: -8, tourne: 74, G: [12, -12, 0, 16], D: [2, -10, 0, 18], bG: [-24, -8, 168], bD: [-204, -188, 70], vrilleBras: [90, 270] }),
  p(2.0, 0.06, -0.02, { dos: -5, tete: -10, tourne: 68, G: [14, 4, 0, 16], D: [-6, -18, 0, 18], bG: [-24, -8, 170], bD: [-204, -188, 68], vrilleBras: [90, 270], tourneTete: -5 }),
  p(2.2, 0.08, -0.04, { dos: -6, tete: -12, tourne: 56, G: [8, 0, 0, 15], D: [2, -16, 0, 16], bG: [-24, -12, 168], bD: [-204, -190, 70], vrilleBras: [90, 270], tourneTete: -14 }),
  p(2.4, 0.1, -0.06, { dos: -8, tete: -12, tourne: 44, G: [-2, -10, 0, 14], D: [26, 2, 0, 14], bG: [-24, -12, 170], bD: [-204, -190, 68], vrilleBras: [90, 270], tourneTete: -20 }),
  p(2.65, 0.1, -0.06, { dos: -7, tete: -15, tourne: 40, G: [-2, -14, 0, 14], D: [28, -2, 0, 14], bG: [-24, -14, 172], bD: [-204, -192, 67], vrilleBras: [90, 270], tourneTete: -20 }),
  p(2.9, 0.1, -0.05, { dos: -9, tete: -14, tourne: 44, G: [-4, -12, 0, 15], D: [22, 2, 0, 15], bG: [-24, -14, 168], bD: [-204, -192, 70], vrilleBras: [90, 270], tourneTete: -18 }),
  p(3.4, 0.1, -0.05, { dos: -8, tete: -16, tourne: 46, G: [-3, -13, 0, 15], D: [22, 1, 0, 15], bG: [-24, -16, 170], bD: [-204, -194, 68], vrilleBras: [90, 270], tourneTete: -18 }),
];
export const mains: Main[] = [{ qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: rond(instant.reussie(0.8)), a: rond(instant.reussie(1.08)), fondu: 0.08, versions: ['reussie'] }];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [0.91] } };
export const poses = { reussie };
