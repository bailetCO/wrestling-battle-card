// Sumo : les poussées (tsuppari). Accroupi, mains au tapis, il se relève et avance en poussant des paumes l'une après l'autre.
// Vidéo de profil IMG_7720, de face IMG_1123, 16/12/2026. Il regarde la caméra (tourne 90) : `dos` penche vers elle.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.4, 0], [1, 0.6], [2.3, 0.9], [4.65, 3.25], [5.1, 3.7]]) };
const i = (v: number) => Math.round(instant.reussie(v) * 100) / 100;
const reussie: PoseEcrite[] = [
  // Il descend accroupi, les mains aux hanches, puis devant lui.
  seul(instant.reussie(0.4), corps(-0.78, 0, { dos: 12, buste: 12, tete: -16, tourne: 90, local: true, G: [61, 58, 0, 43], D: [61, 58, 0, 43], vrilleJambes: [22, 22], bG: [-74, 141, 71], bD: [-74, 141, 71], vrilleBras: [-46, -46], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(0.8), corps(-0.82, 0, { dos: 16, buste: 13, tete: -20, tourne: 90, local: true, G: [95, 78, 0, 45], D: [95, 78, 0, 45], vrilleJambes: [4, 4], bG: [45, 141, 94], bD: [45, 141, 94], vrilleBras: [-79, -79], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(1.2), corps(-0.84, 0, { dos: 20, buste: 14, tete: -24, tourne: 90, local: true, G: [107, 79, 0, 45], D: [107, 79, 0, 45], vrilleJambes: [2, 2], bG: [45, 144, 94], bD: [45, 144, 94], vrilleBras: [-81, -81], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(2.3), corps(-0.86, 0, { dos: 30, buste: 18, tete: -35, tourne: 90, local: true, G: [124, 78, 0, 45], D: [124, 78, 0, 45], vrilleJambes: [3, 3], bG: [46, 113, 75], bD: [46, 113, 75], vrilleBras: [-81, -81], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  // Les mains au tapis.
  seul(instant.reussie(2.6), corps(-0.87, 0, { dos: 42, buste: 26, tete: -48, tourne: 90, local: true, G: [139, 76, 0, 45], D: [139, 76, 0, 45], vrilleJambes: [5, 5], bG: [50, 68, 51], bD: [50, 68, 51], vrilleBras: [-80, -80], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(2.8), corps(-0.88, 0, { dos: 46, buste: 29, tete: -74, tourne: 90, local: true, G: [152, 79, 0, 46], D: [152, 79, 0, 46], vrilleJambes: [4, 4], bG: [61, 3, -1], bD: [61, 3, -1], vrilleBras: [-46, -46], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  seul(instant.reussie(3), corps(-0.87, 0, { dos: 45, buste: 28, tete: -73, tourne: 90, local: true, G: [151, 81, 0, 46], D: [151, 81, 0, 46], vrilleJambes: [1, 1], bG: [58, 3, -1], bD: [58, 3, -1], vrilleBras: [-45, -45], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0.7, 0.7] })),
  // Il se relève en avançant : pied gauche, pied droit…
  seul(instant.reussie(3.1), corps(-0.78, 0, { dos: 38, buste: 22, tete: -42, tourne: 90, local: true, G: [130, 90, 0, 38], D: [121, 85, 0, 46], vrilleJambes: [-11, -3], bG: [32, 90, 64], bD: [32, 90, 64], vrilleBras: [-64, -64], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.2), corps(-0.68, 0, { dos: 26, buste: 16, tete: -30, tourne: 90, local: true, G: [115, 91, 4, 32], D: [77, 79, 0, 45], vrilleJambes: [-13, 3], bG: [11, 108, 53], bD: [13, 114, 53], vrilleBras: [-52, -52], tourneBuste: 0, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.3), corps(-0.59, 0, { dos: 17, buste: 12, tete: -20, tourne: 90, local: true, G: [92, 65, 4, 29], D: [38, 67, 0, 45], vrilleJambes: [3, 15], bG: [-20, 130, 53], bD: [16, 136, 64], vrilleBras: [-62, -42], tourneBuste: 7, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  // La paume droite, la gauche, la droite, la gauche, la droite.
  seul(instant.reussie(3.4), corps(-0.5, 0, { dos: 12, buste: 10, tete: -14, tourne: 90, local: true, G: [70, 49, 0, 29], D: [5, 50, 0, 40], vrilleJambes: [9, 30], bG: [-24, 130, 57], bD: [63, 87, 56], vrilleBras: [-69, -26], tourneBuste: 14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.5), corps(-0.41, 0, { dos: 10, buste: 9, tete: -12, tourne: 90, local: true, G: [63, 66, 0, 33], D: [13, 76, -15, 47], vrilleJambes: [5, 21], bG: [-20, 144, 63], bD: [10, 143, 67], vrilleBras: [-60, -44], tourneBuste: 5, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.6), corps(-0.31, 0, { dos: 9, buste: 8, tete: -11, tourne: 90, local: true, G: [44, 68, 0, 37], D: [51, 96, 0, 42], vrilleJambes: [9, -1], bG: [5, 144, 66], bD: [11, 144, 65], vrilleBras: [-45, -55], tourneBuste: -4, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.7), corps(-0.22, 0, { dos: 9, buste: 8, tete: -11, tourne: 90, local: true, G: [21, 60, 0, 39], D: [69, 81, 4, 34], vrilleJambes: [19, -1], bG: [64, 88, 48], bD: [-19, 144, 62], vrilleBras: [-36, -66], tourneBuste: -10, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.8), corps(-0.12, 0, { dos: 10, buste: 8, tete: -12, tourne: 90, local: true, G: [14, 70, -18, 46], D: [57, 72, 0, 34], vrilleJambes: [21, 6], bG: [87, 67, 53], bD: [-28, 130, 58], vrilleBras: [-39, -68], tourneBuste: -14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(3.9), corps(-0.02, 0, { dos: 10, buste: 8, tete: -12, tourne: 90, local: true, G: [68, 103, 0, 42], D: [36, 71, 0, 38], vrilleJambes: [-16, 12], bG: [11, 144, 65], bD: [11, 143, 67], vrilleBras: [-53, -48], tourneBuste: 2, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4), corps(0.08, 0, { dos: 11, buste: 8, tete: -13, tourne: 90, local: true, G: [76, 61, 4, 30], D: [8, 55, 0, 38], vrilleJambes: [4, 28], bG: [-27, 130, 58], bD: [87, 63, 61], vrilleBras: [-69, -30], tourneBuste: 14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4.1), corps(0.18, 0, { dos: 10, buste: 8, tete: -12, tourne: 90, local: true, G: [67, 64, 0, 32], D: [-13, 47, -18, 38], vrilleJambes: [4, 40], bG: [-11, 144, 63], bD: [66, 88, 47], vrilleBras: [-65, -37], tourneBuste: 9, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4.2), corps(0.28, 0, { dos: 9, buste: 8, tete: -11, tourne: 90, local: true, G: [50, 68, 0, 36], D: [26, 88, -5, 50], vrilleJambes: [7, 10], bG: [16, 143, 67], bD: [13, 144, 68], vrilleBras: [-52, -47], tourneBuste: 2, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4.3), corps(0.38, 0, { dos: 9, buste: 8, tete: -11, tourne: 90, local: true, G: [26, 62, 0, 38], D: [70, 90, 4, 35], vrilleJambes: [17, -6], bG: [65, 88, 47], bD: [-19, 144, 62], vrilleBras: [-37, -65], tourneBuste: -9, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4.4), corps(0.48, 0, { dos: 10, buste: 8, tete: -12, tourne: 90, local: true, G: [11, 64, -15, 43], D: [65, 70, 0, 32], vrilleJambes: [24, 4], bG: [87, 67, 53], bD: [-28, 130, 58], vrilleBras: [-39, -68], tourneBuste: -14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4.5), corps(0.57, 0, { dos: 10, buste: 8, tete: -12, tourne: 90, local: true, G: [68, 103, 0, 42], D: [51, 74, 0, 36], vrilleJambes: [-16, 6], bG: [11, 144, 65], bD: [28, 133, 68], vrilleBras: [-53, -47], tourneBuste: 2, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(4.6), corps(0.65, 0, { dos: 12, buste: 9, tete: -14, tourne: 90, local: true, G: [82, 67, 4, 30], D: [36, 73, 0, 40], vrilleJambes: [0, 13], bG: [-25, 130, 57], bD: [89, 63, 61], vrilleBras: [-69, -31], tourneBuste: 14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  // Il tient la dernière poussée, paume droite devant.
  seul(instant.reussie(4.7), corps(0.7, 0, { dos: 14, buste: 9, tete: -16, tourne: 90, local: true, G: [77, 55, 0, 30], D: [24, 66, 0, 40], vrilleJambes: [6, 20], bG: [-23, 130, 57], bD: [96, 55, 60], vrilleBras: [-69, -33], tourneBuste: 14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
  seul(instant.reussie(5.1), corps(0.7, 0, { dos: 13, buste: 9, tete: -15, tourne: 90, local: true, G: [76, 55, 0, 30], D: [22, 66, 0, 40], vrilleJambes: [6, 20], bG: [-24, 130, 57], bD: [95, 55, 60], vrilleBras: [-69, -32], tourneBuste: 14, inclineBuste: 0, tourneTete: -12, inclineTete: 0, poings: [0, 0] })),
];
export const mains: Main[] = [{ qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 1, de: i(2.7), a: i(3.12), fondu: 0.12 },
  { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 1, de: i(2.7), a: i(3.12), fondu: 0.12 },];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
