// Victoire, les bras levés : IMG_7719 (profil), IMG_1122 (de face), 16/12/2026.
// Il avance, lève les deux bras vers un côté du public, saute en se retournant vers l'autre, puis envoie un grand coup de
// poing de joie par-dessus la tête et finit les bras ouverts, tourné vers nous.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0, 0], [0.4, 0.35], [4.1, 4.05], [4.5, 4.55]]) };
const P: [number, number] = [1, 1], H: [number, number] = [90, 90]; // poings fermés ; coudes ouverts, mains vers le haut
// À partir du coup de poing (2,6 s), le bras droit est passé par le haut : ses angles comptent un demi-tour de plus
// ([-180 + a, -180 + b, 240 - e], vrille + 180 = la même pose que [a, b, e]).
const p = (t: number, x: number, z: number, v: Vu): PoseEcrite => seul(instant.reussie(t), corps(x, z, { poings: P, ...v }));
const reussie: PoseEcrite[] = [
  p(0, 0.1, 0, { dos: 12, tete: 25, tourne: 15, G: [-5, -12, 0, 5], D: [28, 18, -10, 5], bG: [0, 50, 15], bD: [20, 85, 15], vrilleBras: [0, 0] }),
  p(0.2, 0.08, 0.08, { dos: 12, tete: 28, tourne: 24, G: [5, -15, 0, 8], D: [22, 5, 0, 8], bG: [5, 35, 18], bD: [12, 50, 18], vrilleBras: [0, 0] }),
  p(0.4, 0.06, 0.15, { dos: 12, tete: 28, tourne: 46, G: [15, -10, 0, 14], D: [15, -8, 0, 14], bG: [5, 22, 20], bD: [8, 25, 22], vrilleBras: [10, 10] }),
  p(0.65, 0.03, 0.17, { dos: 14, tete: 22, tourne: 76, G: [22, -14, 0, 16], D: [22, -14, 0, 16], bG: [5, 30, 30], bD: [5, 30, 30], vrilleBras: [20, 20] }),
  p(0.8, 0.02, 0.17, { dos: 8, tete: 5, tourne: 90, G: [26, -14, 0, 17], D: [24, -14, 0, 17], bG: [10, 70, 55], bD: [10, 70, 55], vrilleBras: [55, 55] }),
  p(0.9, 0.01, 0.16, { dos: 0, tete: 0, tourne: 96, G: [18, -8, 0, 16], D: [16, -10, 0, 16], bG: [-10, 85, 100], bD: [-10, 85, 100], vrilleBras: H }),
  p(1.0, 0, 0.15, { dos: -4, tete: -8, tourne: 102, G: [6, 0, 5, 14], D: [4, -4, 5, 14], bG: [-24, 6, 150], bD: [-24, 26, 146], vrilleBras: H, inclineBuste: 4 }),
  p(1.15, 0, 0.14, { dos: -2, tete: -5, tourne: 125, tourneTete: 15, G: [18, 2, 0, 12], D: [-4, -14, 0, 14], bG: [-24, 31, 146], bD: [-24, 28, 148], vrilleBras: H, inclineBuste: 6 }),
  p(1.3, -0.02, 0.12, { dos: 2, tete: 0, tourne: 145, tourneTete: 12, G: [42, 0, 0, 14], D: [10, -42, 0, 18], bG: [-24, 48, 140], bD: [-24, 36, 146], vrilleBras: H, inclineBuste: 10 }),
  p(1.4, -0.03, 0.09, { dos: 2, tete: 0, tourne: 132, tourneTete: 5, G: [38, 0, 0, 14], D: [10, -40, 0, 18], bG: [-24, 61, 136], bD: [-24, 61, 136], vrilleBras: H, inclineBuste: 6 }),
  p(1.5, -0.04, 0.06, { dos: 0, tete: -2, tourne: 108, G: [12, -8, 10, 10], D: [0, -22, 15, 15], bG: [-24, 14, 155], bD: [-24, 21, 152], vrilleBras: H }),
  p(1.6, -0.03, 0.03, { dos: 0, tete: 0, tourne: 92, y: 0.66, G: [4, -14, 30, 6], D: [6, -10, 30, 6], bG: [-24, 38, 150], bD: [-24, 38, 150], vrilleBras: H }),
  p(1.7, 0.0, 0.0, { dos: 0, tete: 0, tourne: 82, y: 0.64, G: [16, -4, 25, 8], D: [-8, -32, 30, 8], bG: [-24, 44, 147], bD: [-24, 46, 147], vrilleBras: H }),
  p(1.82, 0.05, -0.04, { dos: 0, tete: -4, tourne: 72, G: [30, 8, 0, 14], D: [-18, -42, 5, 14], bG: [-24, 38, 146], bD: [-24, 56, 140], vrilleBras: H, tourneTete: -5 }),
  p(1.95, 0.1, -0.08, { dos: 2, tete: -8, tourne: 60, G: [38, 2, 0, 18], D: [-16, -50, 5, 14], bG: [-24, 24, 146], bD: [-24, 76, 132], vrilleBras: H, inclineBuste: -6 }),
  p(2.1, 0.17, -0.1, { dos: -2, tete: -6, tourne: 55, G: [26, 0, 0, 14], D: [10, -62, 10, 10], bG: [-17, 5, 115], bD: [0, 120, 126], vrilleBras: H, inclineBuste: -4 }),
  p(2.2, 0.22, -0.1, { dos: -6, tete: -4, tourne: 56, G: [8, -4, 0, 12], D: [28, -8, 0, 14], bG: [5, 18, 50], bD: [0, 132, 128], vrilleBras: [40, 100], inclineBuste: -6 }),
  p(2.4, 0.3, -0.07, { dos: -10, tete: -4, tourne: 62, G: [6, -18, 0, 18], D: [30, 0, 0, 18], bG: [5, 18, 28], bD: [0, 134, 136], vrilleBras: [10, 100], inclineBuste: -8 }),
  p(2.5, 0.33, -0.04, { dos: -6, tete: -4, tourne: 75, G: [6, -18, 5, 16], D: [20, 0, 5, 14], bG: [10, 40, 28], bD: [0, 85, 156], vrilleBras: [10, 90], inclineBuste: -14 }),
  p(2.6, 0.36, 0, { dos: 4, tete: -2, tourne: 95, G: [22, -20, 20, 12], D: [4, 2, 8, 6], bG: [15, 65, 25], bD: [0, 15, 186], vrilleBras: [10, 120], inclineBuste: -16 }),
  p(2.7, 0.38, 0.03, { dos: 14, tete: -10, tourne: 120, tourneTete: -15, G: [25, -18, 10, 8], D: [8, -8, 8, 6], bG: [0, 45, 25], bD: [-70, -55, 222], vrilleBras: [10, 170], inclineBuste: -4 }),
  p(2.8, 0.38, 0.05, { dos: 18, tete: -12, tourne: 140, tourneTete: -35, G: [32, -8, 0, 10], D: [14, -14, 0, 10], bG: [-15, 5, 28], bD: [-158, -145, 232], vrilleBras: [10, 180] }),
  p(3.0, 0.38, 0.03, { dos: 28, tete: -14, tourne: 155, tourneTete: -55, G: [52, -22, 0, 14], D: [38, -46, 0, 14], bG: [-25, 25, 32], bD: [-178, -116, 230], vrilleBras: [20, 112] }),
  p(3.15, 0.36, 0, { dos: 20, tete: -12, tourne: 142, tourneTete: -42, G: [50, -12, 5, 14], D: [20, -32, 0, 14], bG: [-15, 30, 30], bD: [-176, -138, 230], vrilleBras: [20, 140] }),
  p(3.35, 0.28, -0.05, { dos: 14, tete: -10, tourne: 122, tourneTete: -25, G: [42, 2, 0, 14], D: [6, -30, 0, 14], bG: [0, 22, 28], bD: [-172, -148, 222], vrilleBras: [10, 190] }),
  p(3.55, 0.19, -0.1, { dos: 6, tete: -6, tourne: 98, tourneTete: -8, G: [22, 0, 0, 16], D: [2, -12, 5, 18], bG: [8, 24, 28], bD: [-175, -165, 198], vrilleBras: [15, 200] }),
  p(3.75, 0.08, -0.14, { dos: 0, tete: -2, tourne: 76, tourneTete: 12, G: [6, -2, 0, 8], D: [4, -46, 15, 12], bG: [12, 35, 38], bD: [-180, -155, 192], vrilleBras: [20, 205] }),
  p(3.92, 0, -0.17, { dos: -2, tete: 0, tourne: 64, tourneTete: 20, G: [18, 8, 0, 10], D: [-16, -32, 0, 14], bG: [22, 45, 45], bD: [-185, -155, 192], vrilleBras: [20, 205] }),
  p(4.1, -0.04, -0.18, { dos: 0, tete: 0, tourne: 64, tourneTete: 22, G: [20, 2, 0, 11], D: [-16, -36, 0, 14], bG: [20, 42, 42], bD: [-185, -155, 195], vrilleBras: [20, 205] }),
  p(4.5, -0.04, -0.18, { dos: 1, tete: 1, tourne: 65, tourneTete: 22, G: [21, 0, 0, 11], D: [-15, -37, 0, 14], bG: [20, 44, 44], bD: [-185, -153, 193], vrilleBras: [20, 205] }),
];
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
