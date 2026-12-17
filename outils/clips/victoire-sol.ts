// Victoire au sol : IMG_7719 (profil), IMG_1122 (de face), 16/12/2026.
// Il se laisse descendre à genoux, pose les mains, s'étale en grand écart sur les avant-bras, puis ramène ses jambes et jaillit :
// un saut les bras en V, le genou gauche haut, avant de se recevoir les poings prêts.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0, 0], [2.8, 2.65], [3.4, 3.1], [5.3, 4.98], [5.7, 5.4]]) };
const P: [number, number] = [1, 1], O: [number, number] = [0.15, 0.15], H: [number, number] = [90, 90];
const p = (t: number, x: number, z: number, v: Vu): PoseEcrite => seul(instant.reussie(t), corps(x, z, { poings: P, ...v }));
const reussie: PoseEcrite[] = [
  p(0, 0, 0, { dos: 5, tete: 28, tourne: 92, G: [8, -4, 0, 8], D: [4, -8, 0, 12], bG: [12, 35, 35], bD: [5, 25, 18], vrilleBras: [10, 10] }),
  p(0.2, 0, 0, { dos: 7, tete: 28, tourne: 88, G: [8, -6, 0, 8], D: [6, -10, 0, 12], bG: [12, 30, 24], bD: [8, 25, 18], vrilleBras: [10, 10] }),
  p(0.4, 0, 0, { dos: 18, tete: 26, tourne: 82, G: [20, -14, 0, 9], D: [16, -18, 0, 12], bG: [12, 35, 20], bD: [12, 35, 20], vrilleBras: [15, 15] }),
  p(0.6, 0, 0.02, { dos: 38, tete: 20, tourne: 76, G: [48, -18, 0, 10], D: [44, -22, 0, 14], bG: [10, 55, 22], bD: [15, 45, 25], vrilleBras: [20, 20] }),
  p(0.8, 0, 0.04, { dos: 42, tete: 16, tourne: 70, G: [36, -72, 25, 8], D: [66, -18, 0, 20], bG: [12, 62, 22], bD: [20, 55, 30], vrilleBras: [25, 25], poings: O }),
  p(1.0, 0.02, 0.05, { dos: 38, tete: 22, tourne: 64, G: [18, -88, 55, 8], D: [74, -22, 0, 28], bG: [5, 55, 18], bD: [30, 55, 35], vrilleBras: [15, 25], poings: O }),
  p(1.2, 0.04, 0.05, { dos: 46, tete: 22, tourne: 66, G: [12, -92, 60, 10], D: [50, -70, 35, 24], bG: [15, 28, 15], bD: [20, 60, 35], vrilleBras: [5, 30], poings: O }),
  p(1.4, 0.06, 0.06, { dos: 66, tete: 18, tourne: 70, G: [10, -92, 60, 12], D: [20, -90, 60, 18], bG: [28, 32, 16], bD: [25, 60, 35], vrilleBras: [5, 30], poings: O }),
  p(1.6, 0.08, 0.08, { dos: 80, tete: 2, tourne: 66, G: [12, -92, 60, 10], D: [14, -90, 60, 14], bG: [18, 25, 14], bD: [32, 45, 34], vrilleBras: [5, 20], poings: O }),
  p(1.85, 0.08, 0.08, { dos: 78, tete: -2, tourne: 48, G: [6, -90, 60, 10], D: [12, -88, 60, 14], bG: [10, 22, 18], bD: [35, 48, 35], vrilleBras: [5, 20], poings: O }),
  p(2.2, 0.08, 0.06, { dos: 80, tete: 0, tourne: 36, G: [-4, -88, 60, 14], D: [14, -86, 60, 14], bG: [8, 20, 25], bD: [32, 48, 25], vrilleBras: [5, 10], poings: O }),
  p(2.4, 0.08, 0.04, { dos: 82, tete: -2, tourne: 26, G: [-22, -70, 45, 20], D: [0, -80, 55, 16], bG: [5, 18, 25], bD: [25, 48, 20], vrilleBras: [5, 10], poings: O }),
  p(2.6, 0.08, 0.02, { dos: 80, tete: -12, tourne: 16, G: [5, -48, 10, 52], D: [-42, -80, 45, 26], bG: [6, 66, 18], bD: [6, 66, 16], vrilleBras: [-25, -25], poings: O, inclineBuste: -6 }),
  p(2.8, 0.06, 0, { dos: 83, tete: -22, tourne: 10, G: [-58, -62, -20, 60], D: [-74, -82, 30, 40], bG: [-8, 60, 16], bD: [-8, 60, 16], vrilleBras: [-48, -48], poings: [0.8, 0.8], inclineBuste: -14, vrilleJambes: [40, 25] }),
  p(3.1, 0.06, 0, { dos: 85, tete: -18, tourne: 10, G: [-60, -64, -20, 62], D: [-76, -84, 30, 42], bG: [-8, 60, 16], bD: [-8, 60, 16], vrilleBras: [-48, -48], poings: [0.8, 0.8], inclineBuste: -14, vrilleJambes: [40, 25] }),
  p(3.4, 0.06, 0, { dos: 84, tete: -18, tourne: 12, G: [-60, -64, -20, 58], D: [-74, -84, 30, 40], bG: [-8, 60, 16], bD: [-8, 60, 16], vrilleBras: [-48, -48], poings: [0.8, 0.8], inclineBuste: -14, vrilleJambes: [40, 25] }),
  p(3.5, 0.06, 0.01, { dos: 84, tete: -16, tourne: 16, G: [-60, -70, 5, 50], D: [-45, -88, 40, 70], bG: [-8, 60, 16], bD: [-8, 60, 16], vrilleBras: [-48, -48], poings: [0.8, 0.8], inclineBuste: -12, vrilleJambes: [30, 15] }),
  p(3.6, 0.06, 0.02, { dos: 86, tete: -14, tourne: 22, G: [-58, -76, 25, 30], D: [50, -92, 45, 50], bG: [5, 85, 18], bD: [10, 90, 18], vrilleBras: [5, 5], poings: O, inclineBuste: -8, vrilleJambes: [10, 15] }),
  p(3.7, 0.06, 0.02, { dos: 88, tete: -12, tourne: 26, G: [14, -94, 30, 46], D: [44, -92, 50, 26], bG: [5, 55, 18], bD: [18, 80, 18], vrilleBras: [5, 8], poings: O }),
  p(3.8, 0.06, 0.03, { dos: 92, tete: -10, tourne: 30, G: [82, -30, 5, 26], D: [10, -92, 55, 12], bG: [5, 30, 20], bD: [28, 70, 20], vrilleBras: [5, 10], poings: O }),
  p(4.0, 0.06, 0.04, { dos: 104, tete: 0, tourne: 34, G: [36, -22, 5, 28], D: [42, -50, 10, 14], bG: [5, 12, 16], bD: [10, 22, 22], vrilleBras: [5, 10], poings: O }),
  p(4.2, 0.06, 0.04, { dos: 58, tete: 6, tourne: 38, G: [26, 2, 0, 34], D: [52, -34, 0, 20], bG: [12, 35, 10], bD: [10, 70, 30], vrilleBras: [5, 30] }),
  p(4.3, 0.06, 0.04, { dos: 34, tete: 4, tourne: 46, G: [16, 0, 0, 30], D: [26, -34, 0, 24], bG: [15, 70, 30], bD: [0, 90, 70], vrilleBras: [40, 60] }),
  p(4.4, 0.06, 0.03, { dos: 2, tete: -6, tourne: 62, tourneTete: 25, y: 0.57, G: [8, 4, 25, 24], D: [0, -12, 30, 18], bG: [8, 48, 85], bD: [-20, 75, 112], vrilleBras: [70, 85] }),
  p(4.5, 0.06, 0.03, { dos: -6, tete: -8, tourne: 76, tourneTete: 25, y: 0.71, G: [20, 10, 25, 32], D: [-4, -18, 35, 12], bG: [-24, 14, 138], bD: [-24, 41, 140], vrilleBras: H, inclineBuste: 4 }),
  p(4.6, 0.06, 0.03, { dos: -4, tete: -6, tourne: 82, tourneTete: 25, y: 0.73, G: [38, 20, 15, 36], D: [-4, -16, 30, 10], bG: [-24, 38, 145], bD: [-24, 42, 145], vrilleBras: H, inclineBuste: 4 }),
  p(4.7, 0.06, 0.03, { dos: -6, tete: -4, tourne: 84, tourneTete: 22, y: 0.66, G: [62, 40, -5, 38], D: [0, -12, 25, 10], bG: [-24, -10, 142], bD: [-24, 26, 158], vrilleBras: H, inclineBuste: 4 }),
  p(4.8, 0.06, 0.04, { dos: -6, tete: -4, tourne: 88, tourneTete: 20, G: [74, 4, 0, 36], D: [4, -10, 12, 8], bG: [-24, -10, 138], bD: [-24, 8, 160], vrilleBras: H, inclineBuste: 4 }),
  p(4.9, 0.07, 0.05, { dos: 0, tete: 0, tourne: 96, tourneTete: 18, G: [58, -36, 12, 30], D: [14, -12, 0, 10], bG: [-20, -6, 122], bD: [-24, 26, 138], vrilleBras: H }),
  p(5.0, 0.08, 0.06, { dos: 5, tete: 2, tourne: 110, tourneTete: 20, G: [46, -42, 10, 20], D: [26, -22, 0, 12], bG: [-1, 16, 92], bD: [-9, 86, 98], vrilleBras: [70, 70] }),
  p(5.1, 0.09, 0.06, { dos: 8, tete: 0, tourne: 114, tourneTete: 16, G: [44, -14, 0, 20], D: [26, -32, 0, 14], bG: [10, 45, 55], bD: [5, 90, 55], vrilleBras: [40, 50] }),
  p(5.2, 0.09, 0.06, { dos: 4, tete: 0, tourne: 102, tourneTete: 14, G: [38, -8, 0, 20], D: [20, -30, 0, 14], bG: [10, 40, 55], bD: [0, 105, 78], vrilleBras: [40, 75] }),
  p(5.3, 0.09, 0.06, { dos: 0, tete: -2, tourne: 90, tourneTete: 24, G: [26, -4, 0, 18], D: [14, -22, 0, 14], bG: [10, 35, 45], bD: [0, 112, 108], vrilleBras: [35, 90] }),
  p(5.7, 0.09, 0.06, { dos: 0, tete: -4, tourne: 86, tourneTete: 24, G: [24, -4, 0, 18], D: [14, -20, 0, 14], bG: [10, 38, 46], bD: [0, 106, 118], vrilleBras: [35, 90] }),
];
const i = instant.reussie;
export const mains: Main[] = [
  { qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 0, de: i(1.35), a: i(2.75), fondu: 0.16, versions: ['reussie'] },
  { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: i(1.6), a: i(2.75), fondu: 0.16, versions: ['reussie'] },
  { qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 0, de: i(3.45), a: i(4.12), fondu: 0.16, versions: ['reussie'] },
  { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: i(3.45), a: i(4.1), fondu: 0.16, versions: ['reussie'] },
];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
