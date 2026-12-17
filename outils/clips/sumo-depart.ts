// Sumo : le départ (tachi-ai). Accroupi, il descend les mains au tapis, puis jaillit vers la caméra et s'arrête bas.
// Vidéo de profil IMG_7720, de face IMG_1123, 16/12/2026. Il regarde la caméra (tourne 90) : `dos` penche vers elle.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.8, 0], [1.6, 0.8], [3.3, 1.2], [5.4, 3.3], [5.9, 3.8]]) };
const i = (v: number) => Math.round(instant.reussie(v) * 100) / 100;
const reussie: PoseEcrite[] = [
  // Il descend accroupi, les mains aux hanches, puis devant lui.
  seul(instant.reussie(0.8), corps(-0.78, 0, { dos: 12, buste: 12, tete: -16, tourne: 90, local: true, G: [61, 58, 0, 43], D: [61, 58, 0, 43], vrilleJambes: [22, 22], bG: [-74, 141, 71], bD: [-74, 141, 71], vrilleBras: [-46, -46], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(1.2), corps(-0.81, 0, { dos: 14, buste: 12, tete: -18, tourne: 90, local: true, G: [85, 73, 0, 45], D: [85, 73, 0, 45], vrilleJambes: [9, 9], bG: [-73, 144, 72], bD: [-73, 144, 72], vrilleBras: [-45, -45], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(1.6), corps(-0.83, 0, { dos: 18, buste: 14, tete: -22, tourne: 90, local: true, G: [105, 82, 0, 45], D: [105, 82, 0, 45], vrilleJambes: [0, 0], bG: [28, 142, 89], bD: [28, 142, 89], vrilleBras: [-83, -83], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(3.3), corps(-0.85, 0, { dos: 26, buste: 18, tete: -32, tourne: 90, local: true, G: [115, 78, 0, 45], D: [115, 78, 0, 45], vrilleJambes: [4, 4], bG: [49, 122, 78], bD: [49, 122, 78], vrilleBras: [-85, -85], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  // Les mains descendent au tapis.
  seul(instant.reussie(3.5), corps(-0.86, 0, { dos: 38, buste: 24, tete: -44, tourne: 90, local: true, G: [133, 78, 0, 45], D: [133, 78, 0, 45], vrilleJambes: [3, 3], bG: [51, 92, 62], bD: [51, 92, 62], vrilleBras: [-82, -82], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(3.7), corps(-0.88, 0, { dos: 46, buste: 29, tete: -74, tourne: 90, local: true, G: [152, 79, 0, 46], D: [152, 79, 0, 46], vrilleJambes: [4, 4], bG: [61, 3, -1], bD: [61, 3, -1], vrilleBras: [-47, -47], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(3.88), corps(-0.87, 0, { dos: 45, buste: 28, tete: -73, tourne: 90, local: true, G: [151, 81, 0, 46], D: [151, 81, 0, 46], vrilleJambes: [1, 1], bG: [58, 3, -1], bD: [58, 3, -1], vrilleBras: [-45, -45], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  // Il jaillit : pied droit, pied gauche, droit, gauche.
  seul(instant.reussie(4), corps(-0.78, 0, { dos: 46, buste: 24, tete: -50, tourne: 90, local: true, G: [123, 79, 0, 46], D: [129, 82, 0, 36], vrilleJambes: [3, -6], bG: [44, 95, 62], bD: [44, 95, 62], vrilleBras: [-60, -60], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.1), corps(-0.65, 0, { dos: 40, buste: 18, tete: -42, tourne: 90, local: true, G: [81, 72, 0, 44], D: [124, 86, 0, 29], vrilleJambes: [7, -9], bG: [40, 98, 62], bD: [40, 98, 62], vrilleBras: [-59, -59], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.2), corps(-0.49, 0, { dos: 33, buste: 14, tete: -34, tourne: 90, local: true, G: [34, 58, -20, 42], D: [105, 58, 0, 25], vrilleJambes: [24, 7], bG: [40, 103, 61], bD: [40, 103, 61], vrilleBras: [-60, -60], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.3), corps(-0.32, 0, { dos: 26, buste: 13, tete: -28, tourne: 90, local: true, G: [29, 80, -25, 49], D: [79, 38, 0, 22], vrilleJambes: [18, 17], bG: [40, 106, 61], bD: [39, 103, 60], vrilleBras: [-62, -62], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.4), corps(-0.16, 0, { dos: 26, buste: 13, tete: -28, tourne: 90, local: true, G: [82, 116, -10, 45], D: [77, 78, 0, 29], vrilleJambes: [-22, 5], bG: [40, 109, 62], bD: [39, 103, 60], vrilleBras: [-62, -62], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.5), corps(-0.01, 0, { dos: 28, buste: 14, tete: -30, tourne: 90, local: true, G: [108, 102, 5, 28], D: [50, 78, 0, 36], vrilleJambes: [-16, 13], bG: [44, 105, 60], bD: [42, 100, 59], vrilleBras: [-65, -62], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.6), corps(0.13, 0, { dos: 31, buste: 15, tete: -33, tourne: 90, local: true, G: [100, 71, 0, 28], D: [20, 70, -20, 41], vrilleJambes: [0, 29], bG: [43, 102, 59], bD: [41, 99, 59], vrilleBras: [-65, -63], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.7), corps(0.25, 0, { dos: 33, buste: 16, tete: -45, tourne: 90, local: true, G: [89, 86, 0, 32], D: [67, 110, -8, 48], vrilleJambes: [-2, -4], bG: [43, 91, 55], bD: [44, 99, 59], vrilleBras: [-66, -63], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.8), corps(0.36, 0, { dos: 34, buste: 16, tete: -46, tourne: 90, local: true, G: [67, 86, 0, 39], D: [115, 105, 5, 28], vrilleJambes: [4, -14], bG: [44, 91, 55], bD: [45, 95, 57], vrilleBras: [-66, -63], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(4.9), corps(0.46, 0, { dos: 35, buste: 17, tete: -47, tourne: 90, local: true, G: [52, 88, -20, 50], D: [109, 76, 0, 31], vrilleJambes: [11, 3], bG: [46, 85, 53], bD: [44, 96, 58], vrilleBras: [-66, -63], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(5), corps(0.55, 0, { dos: 36, buste: 18, tete: -49, tourne: 90, local: true, G: [110, 113, -5, 41], D: [104, 90, 0, 38], vrilleJambes: [-27, 0], bG: [47, 86, 54], bD: [46, 96, 58], vrilleBras: [-64, -63], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(5.1), corps(0.62, 0, { dos: 38, buste: 19, tete: -51, tourne: 90, local: true, G: [128, 81, 5, 35], D: [94, 94, 0, 44], vrilleJambes: [-6, 2], bG: [47, 87, 55], bD: [45, 97, 59], vrilleBras: [-65, -63], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  // Il freine, les bras devant, et reste bas.
  seul(instant.reussie(5.2), corps(0.67, 0, { dos: 41, buste: 21, tete: -55, tourne: 90, local: true, G: [117, 56, 0, 34], D: [87, 96, 0, 50], vrilleJambes: [11, 5], bG: [51, 80, 53], bD: [47, 102, 60], vrilleBras: [-66, -66], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(5.35), corps(0.69, 0, { dos: 43, buste: 22, tete: -57, tourne: 90, local: true, G: [126, 67, 0, 35], D: [87, 99, 0, 54], vrilleJambes: [3, 5], bG: [55, 74, 50], bD: [55, 91, 56], vrilleBras: [-66, -66], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
  seul(instant.reussie(5.9), corps(0.685, 0, { dos: 40, buste: 20, tete: -54, tourne: 90, local: true, G: [120, 63, 0, 35], D: [83, 97, 0, 53], vrilleJambes: [6, 7], bG: [52, 75, 50], bD: [53, 95, 57], vrilleBras: [-66, -66], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.2, 0.2] })),
];
export const mains: Main[] = [{ qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 1, de: i(3.66), a: i(4.0), fondu: 0.12 },
  { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 1, de: i(3.66), a: i(4.0), fondu: 0.12 },];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
