// Victoire à quatre pattes puis les coups de poing : IMG_7719 (profil), IMG_1122 (de face), 16/12/2026.
// Il tombe à quatre pattes, cherche le public du regard, tend le bras droit vers lui et le ramène au tapis. Il se relève d'un
// coup, les bras en V, envoie un direct du droit sur le côté, puis se retourne et pointe le poing gauche vers nous.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
// Les attentes à quatre pattes sont raccourcies ; les coups gardent leur vraie vitesse.
export const instant = { reussie: table([[0, 0], [1.2, 1.1], [2.2, 1.6], [2.7, 2.0], [3.1, 2.3], [3.4, 2.58], [3.7, 2.8], [4.1, 3.15], [4.5, 3.4], [7.5, 6.4], [8, 6.9]]) };
const P: [number, number] = [1, 1], O: [number, number] = [0.1, 0.1], H: [number, number] = [90, 90];
// À partir du direct du droit (5,9 s), le bras droit est passé par le haut : ses angles comptent un demi-tour de plus
// ([-180 + a, -180 + b, 240 - e], vrille + 180 = la même pose que [a, b, e]).
const p = (t: number, x: number, z: number, v: Vu): PoseEcrite => seul(instant.reussie(t), corps(x, z, { poings: P, ...v }));
const reussie: PoseEcrite[] = [
  p(0, -0.12, 0.08, { dos: 8, tete: 28, tourne: 80, G: [6, -26, 8, 8], D: [12, 2, 0, 8], bG: [-5, 12, 18], bD: [5, 18, 22], vrilleBras: [10, 10] }),
  p(0.2, -0.08, 0.05, { dos: 12, tete: 26, tourne: 82, G: [26, -16, 8, 9], D: [4, -12, 0, 10], bG: [15, 45, 18], bD: [2, 18, 22], vrilleBras: [10, 10] }),
  p(0.4, -0.05, 0.02, { dos: 18, tete: 24, tourne: 82, G: [28, -4, 0, 10], D: [2, -26, 0, 12], bG: [25, 72, 16], bD: [0, 25, 24], vrilleBras: [0, 10] }),
  p(0.6, -0.04, 0, { dos: 34, tete: 18, tourne: 78, G: [48, -8, 0, 10], D: [10, -44, 10, 12], bG: [22, 72, 16], bD: [10, 40, 26], vrilleBras: [0, 15] }),
  p(0.8, -0.03, -0.02, { dos: 52, tete: 12, tourne: 70, G: [66, -8, 0, 10], D: [14, -66, 35, 12], bG: [18, 68, 16], bD: [22, 50, 28], vrilleBras: [0, 20], poings: O }),
  p(1.0, -0.02, -0.04, { dos: 70, tete: 6, tourne: 60, G: [70, -32, 5, 12], D: [16, -84, 55, 12], bG: [22, 45, 14], bD: [30, 45, 32], vrilleBras: [0, 20], poings: O }),
  p(1.2, 0, -0.05, { dos: 80, tete: 0, tourne: 40, G: [52, -66, 15, 12], D: [16, -90, 60, 12], bG: [18, 26, 14], bD: [32, 42, 32], vrilleBras: [0, 15], poings: O }),
  p(1.5, 0, -0.06, { dos: 80, tete: 0, tourne: 38, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [22, 28, 26], bD: [36, 46, 44], vrilleBras: [0, 15], poings: O }),
  p(2.2, 0, -0.06, { dos: 74, tete: 4, tourne: 40, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [26, 32, 26], bD: [36, 46, 44], vrilleBras: [0, 15], poings: O }),
  p(2.4, 0, -0.07, { dos: 66, tete: -18, tourne: 44, tourneTete: 54, tourneBuste: 10, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [34, 44, 24], bD: [38, 46, 46], vrilleBras: [0, 15], poings: O }),
  p(2.6, 0, -0.08, { dos: 64, tete: -22, tourne: 46, tourneTete: 68, tourneBuste: 14, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [38, 50, 22], bD: [38, 46, 48], vrilleBras: [0, 15], poings: O }),
  p(2.8, 0, -0.07, { dos: 68, tete: -14, tourne: 44, tourneTete: 25, tourneBuste: 4, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [30, 36, 24], bD: [38, 46, 48], vrilleBras: [0, 15], poings: O }),
  p(3.0, 0, -0.07, { dos: 68, tete: -12, tourne: 42, tourneTete: -15, tourneBuste: -2, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [26, 30, 26], bD: [38, 44, 38], vrilleBras: [0, 15], poings: O }),
  p(3.2, 0, -0.07, { dos: 66, tete: -14, tourne: 40, tourneTete: -35, tourneBuste: -8, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [24, 28, 26], bD: [68, 48, 48], vrilleBras: [0, 10], poings: O }),
  p(3.3, 0, -0.07, { dos: 64, tete: -16, tourne: 40, tourneTete: -42, tourneBuste: -12, inclineBuste: -4, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [22, 26, 27], bD: [95, 92, 52], vrilleBras: [0, 10], poings: O }),
  p(3.45, 0, -0.07, { dos: 62, tete: -18, tourne: 40, tourneTete: -48, tourneBuste: -16, inclineBuste: -7, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [20, 24, 28], bD: [122, 126, 52], vrilleBras: [0, 10], poings: O, index: [0, 0.6] }),
  p(3.7, 0, -0.07, { dos: 63, tete: -16, tourne: 40, tourneTete: -46, tourneBuste: -15, inclineBuste: -6, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [20, 24, 28], bD: [118, 122, 52], vrilleBras: [0, 10], poings: O, index: [0, 0.6] }),
  p(3.9, 0, -0.07, { dos: 66, tete: -10, tourne: 40, tourneTete: -30, tourneBuste: -10, inclineBuste: -3, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [22, 26, 27], bD: [94, 92, 50], vrilleBras: [0, 10], poings: O }),
  p(4.0, 0, -0.07, { dos: 70, tete: -4, tourne: 40, tourneTete: -20, tourneBuste: -5, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [24, 28, 26], bD: [66, 50, 46], vrilleBras: [0, 10], poings: [0.1, 0.7] }),
  p(4.1, 0, -0.07, { dos: 74, tete: 0, tourne: 40, tourneTete: -12, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [24, 28, 26], bD: [46, 42, 50], vrilleBras: [0, 12], poings: P }),
  p(4.4, 0, -0.07, { dos: 76, tete: 2, tourne: 40, G: [44, -91, 60, 24], D: [42, -91, 60, 24], bG: [24, 30, 26], bD: [38, 44, 46], vrilleBras: [0, 12] }),
  p(4.5, 0, -0.07, { dos: 76, tete: 0, tourne: 46, G: [44, -84, 45, 22], D: [32, -91, 60, 18], bG: [20, 28, 18], bD: [34, 40, 38], vrilleBras: [0, 12] }),
  p(4.6, 0, -0.08, { dos: 68, tete: -10, tourne: 58, tourneTete: 18, G: [72, -58, 15, 24], D: [24, -90, 60, 14], bG: [20, 28, 10], bD: [24, 32, 30], vrilleBras: [0, 12] }),
  p(4.7, 0, -0.1, { dos: 38, tete: -4, tourne: 76, tourneTete: 26, G: [84, -12, 5, 24], D: [8, -88, 55, 12], bG: [38, 72, 8], bD: [12, 36, 28], vrilleBras: [-35, 15] }),
  p(4.8, 0, -0.1, { dos: 18, tete: -2, tourne: 88, tourneTete: 24, G: [72, -12, 0, 24], D: [2, -84, 50, 12], bG: [58, 118, 14], bD: [-5, 18, 52], vrilleBras: [-45, 30] }),
  p(4.9, 0, -0.1, { dos: 4, tete: -2, tourne: 84, tourneTete: 22, G: [56, -16, 0, 20], D: [8, -74, 35, 12], bG: [15, 81, 112], bD: [-13, -1, 108], vrilleBras: [60, 80] }),
  p(5.0, 0, -0.08, { dos: -3, tete: -4, tourne: 80, tourneTete: 18, G: [32, -6, 0, 18], D: [24, -62, 20, 14], bG: [-24, -12, 148], bD: [-24, -10, 138], vrilleBras: H }),
  p(5.1, 0, -0.06, { dos: -3, tete: -4, tourne: 82, tourneTete: 18, G: [22, -10, 0, 20], D: [32, -26, 0, 16], bG: [-24, 20, 148], bD: [-24, 24, 150], vrilleBras: H }),
  p(5.2, 0, -0.04, { dos: -4, tete: -4, tourne: 92, tourneTete: 18, G: [30, -14, 0, 20], D: [16, -18, 0, 20], bG: [-24, -6, 148], bD: [-24, 18, 162], vrilleBras: H }),
  p(5.3, 0, -0.01, { dos: -2, tete: 0, tourne: 102, tourneTete: 14, G: [36, -16, 0, 18], D: [18, -26, 0, 18], bG: [-24, 48, 142], bD: [-24, 64, 142], vrilleBras: H }),
  p(5.4, 0, 0.01, { dos: -4, tete: -2, tourne: 118, tourneTete: 8, G: [36, -6, 0, 14], D: [8, -32, 0, 14], bG: [-24, -2, 150], bD: [-24, 6, 168], vrilleBras: H }),
  p(5.55, 0, 0.03, { dos: -4, tete: -2, tourne: 134, tourneTete: 5, G: [34, -2, 0, 16], D: [-2, -34, 0, 16], bG: [-24, 6, 156], bD: [-24, 10, 168], vrilleBras: H }),
  p(5.7, 0, 0.03, { dos: 0, tete: 0, tourne: 145, G: [42, -8, 0, 18], D: [6, -44, 0, 18], bG: [-24, 18, 138], bD: [-24, 34, 162], vrilleBras: H }),
  p(5.8, 0, 0.02, { dos: 4, tete: 0, tourne: 154, G: [46, -16, 0, 20], D: [12, -52, 5, 18], bG: [-1, 12, 92], bD: [-24, 56, 156], vrilleBras: H }),
  p(5.9, 0, 0, { dos: 6, tete: 0, tourne: 165, G: [38, -28, 0, 20], D: [42, -52, 15, 16], bG: [28, 45, 42], bD: [-24, 58, 158], vrilleBras: [40, 95] }),
  p(6.0, 0.02, -0.04, { dos: 10, tete: -4, tourne: 174, G: [22, -36, 0, 22], D: [46, -2, 5, 18], bG: [18, 80, 22], bD: [-12, 42, 180], vrilleBras: [10, 115] }),
  p(6.1, 0.04, -0.07, { dos: 14, tete: -8, tourne: 186, tourneTete: -8, G: [8, -38, 0, 22], D: [46, 2, 0, 18], bG: [-8, 52, 24], bD: [-72, -66, 226], vrilleBras: [10, 165] }),
  p(6.2, 0.05, -0.08, { dos: 12, tete: -6, tourne: 198, tourneTete: -16, G: [4, -38, 0, 22], D: [44, 0, 0, 18], bG: [-38, 18, 30], bD: [-104, -102, 228], vrilleBras: [15, 180] }),
  p(6.35, 0.05, -0.08, { dos: 11, tete: -6, tourne: 200, tourneTete: -18, G: [4, -38, 0, 22], D: [44, 0, 0, 18], bG: [-40, 18, 30], bD: [-94, -92, 228], vrilleBras: [15, 180] }),
  p(6.5, 0.05, -0.07, { dos: 9, tete: -6, tourne: 192, tourneTete: -22, G: [5, -38, 0, 22], D: [40, 2, 0, 18], bG: [-15, 55, 26], bD: [-92, -88, 228], vrilleBras: [15, 180] }),
  p(6.6, 0.05, -0.04, { dos: 5, tete: -4, tourne: 168, tourneTete: -38, G: [4, -38, 0, 20], D: [36, 6, 0, 16], bG: [20, 112, 22], bD: [-102, -66, 232], vrilleBras: [20, 165] }),
  p(6.7, 0.05, 0, { dos: 2, tete: -2, tourne: 132, tourneTete: -32, G: [2, -40, 0, 14], D: [32, 4, 0, 10], bG: [30, 138, 34], bD: [-135, -98, 232], vrilleBras: [30, 160] }),
  p(6.8, 0.05, 0.03, { dos: 0, tete: 0, tourne: 98, tourneTete: -10, G: [10, -42, 5, 10], D: [20, -2, 0, 6], bG: [62, 152, 42], bD: [-168, -145, 226], vrilleBras: [30, 175] }),
  p(6.9, 0.05, 0.06, { dos: -2, tete: 2, tourne: 76, tourneTete: 10, G: [10, -36, 0, 14], D: [26, -6, 0, 14], bG: [122, 126, 14], bD: [-180, -166, 212], vrilleBras: [0, 185] }),
  p(7.0, 0.05, 0.08, { dos: -2, tete: 2, tourne: 68, tourneTete: 18, G: [14, -32, 0, 15], D: [22, -4, 0, 18], bG: [112, 115, 18], bD: [-192, -172, 200], vrilleBras: [0, 190] }),
  p(7.1, 0.05, 0.1, { dos: 2, tete: 0, tourne: 64, tourneTete: 22, G: [36, -56, 12, 12], D: [28, -22, 0, 16], bG: [104, 107, 15], bD: [-194, -168, 198], vrilleBras: [0, 185] }),
  p(7.2, 0.06, 0.1, { dos: 3, tete: 0, tourne: 60, tourneTete: 25, G: [46, -28, 10, 12], D: [24, -30, 0, 16], bG: [98, 101, 17], bD: [-196, -164, 198], vrilleBras: [0, 180] }),
  p(7.3, 0.08, 0.1, { dos: 2, tete: 0, tourne: 55, tourneTete: 30, G: [38, 2, 0, 14], D: [10, -30, 0, 15], bG: [96, 98, 20], bD: [-198, -160, 198], vrilleBras: [0, 175] }),
  p(7.5, 0.12, 0.08, { dos: 2, tete: 0, tourne: 50, tourneTete: 35, G: [30, -2, 0, 16], D: [4, -36, 0, 16], bG: [96, 98, 22], bD: [-202, -156, 198], vrilleBras: [0, 170] }),
  p(8, 0.12, 0.08, { dos: 3, tete: 0, tourne: 50, tourneTete: 35, G: [32, -4, 0, 16], D: [5, -37, 0, 16], bG: [95, 97, 22], bD: [-202, -154, 198], vrilleBras: [0, 170] }),
];
const i = instant.reussie, tapis = (main: Main['main'], de: number, a: number): Main => ({ qui: 'attaquant', main, cible: 'tapis', part: 0, de: i(de), a: i(a), fondu: 0.14, versions: ['reussie'] });
export const mains: Main[] = [tapis('Gauche', 1.05, 2.35), tapis('Gauche', 2.75, 4.72), tapis('Droit', 1.05, 3.1), tapis('Droit', 4.05, 4.72)];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[2.2, 3.4, 1.1]] } };
export const poses = { reussie };
