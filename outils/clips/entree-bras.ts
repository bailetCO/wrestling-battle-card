// Entrée : il arrive en petite course, freine face au public, lève les deux bras en V, les agite, puis relâche.
// Vidéo de profil et vidéo de face (passage « entree-bras »), relevées le 16/12/2026.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.3, 0], [4.2, 3.9]]) };
const i = instant.reussie;
// Bras sur les côtés : [0, pli du coude, hauteur], le coude ouvert (`vrilleBras` 90) : l'avant-bras monte.
const p = (t: number, x: number, z: number, v: Omit<Vu, 'dos'> & { dos?: number }) => seul(i(t), corps(x, z, { dos: 2, poings: [0.7, 0.7], vrilleBras: [0, 0], ...v }));
const V: [number, number] = [90, 90];
const reussie: PoseEcrite[] = [
  // La petite course : pied droit devant, puis il passe le gauche et freine, penché en arrière.
  p(0.3, 0.05, -0.75, { dos: 8, tourne: 0, G: [-14, -60, 20, 4], D: [40, -20, 0, 4], bG: [30, 70, 14], bD: [-26, 30, 16] }),
  p(0.4, 0.05, -0.58, { dos: 4, tourne: 0, G: [-36, -62, 24, 5], D: [38, 14, -8, 4], bG: [34, 66, 14], bD: [-34, 20, 18] }),
  p(0.5, 0.05, -0.43, { dos: 2, tourne: 2, G: [-14, -84, 24, 5], D: [20, -6, 0, 4], bG: [4, 50, 18], bD: [6, 74, 18] }),
  p(0.6, 0.04, -0.29, { dos: -2, tourne: 8, G: [16, -68, 16, 5], D: [4, -16, 0, 4], bG: [-34, 30, 26], bD: [40, 112, 18], tourneTete: 10 }),
  p(0.8, 0, -0.06, { dos: -23, tourne: 36, G: [38, 20, -4, 6], D: [2, -62, 14, 6], bG: [-4, 70, 56], bD: [8, 50, 40], vrilleBras: [-50, -20], tete: 2, tourneTete: 26 }),
  p(1.0, -0.02, 0.02, { dos: -6, tourne: 72, G: [20, -6, 0, 5], D: [2, -34, 6, 7], bG: [6, 88, 44], bD: [4, 46, 34], vrilleBras: [-40, -20], tourneTete: 30, inclineTete: 8 }),
  p(1.2, -0.05, 0.04, { dos: 6, tourne: 94, G: [32, -20, 0, 9], D: [28, -20, 0, 9], bG: [10, 96, 46], bD: [0, 46, 36], vrilleBras: [-30, 0], tourneTete: 34, tete: -6 }),
  // Les deux bras montent en V.
  p(1.3, -0.06, 0.02, { dos: 4, tourne: 94, G: [30, -22, 0, 14], D: [26, -22, 0, 15], bG: [4, 100, 74], bD: [4, 96, 76], vrilleBras: [50, 30], tourneTete: 30, tete: -6 }),
  p(1.4, -0.08, 0, { dos: 0, tourne: 94, G: [22, -18, 0, 16], D: [20, -14, 0, 18], bG: [-24, 36, 148], bD: [-24, 44, 148], vrilleBras: V, tourneTete: 24, tete: -8 }),
  p(1.5, -0.1, -0.04, { dos: -2, tourne: 95, G: [16, -14, 0, 14], D: [18, 0, 0, 24], bG: [-30, -30, 178], bD: [-30, -30, 180], vrilleBras: V, tourneTete: 22, tete: -10, inclineBuste: -6 }),
  p(1.6, -0.12, -0.09, { dos: -2, tourne: 93, G: [18, -16, 0, 12], D: [16, 0, 0, 26], bG: [-30, -15, 182], bD: [-30, -20, 182], vrilleBras: V, tourneTete: 4, tete: -8, inclineBuste: -8 }),
  // Il les agite : tendus, pliés près de la tête, tendus.
  p(1.7, -0.14, -0.1, { dos: -3, tourne: 90, G: [12, -10, 0, 10], D: [12, -4, 0, 14], bG: [-30, -30, 182], bD: [-30, -30, 182], vrilleBras: V, tourneTete: 8, tete: -10, inclineBuste: -4 }),
  p(1.8, -0.16, -0.11, { dos: -4, tourne: 88, G: [8, -6, 0, 9], D: [8, -4, 0, 10], bG: [-30, -30, 184], bD: [-30, -30, 184], vrilleBras: V, tourneTete: 12, tete: -12 }),
  p(1.9, -0.18, -0.12, { dos: -2, tourne: 82, G: [14, -14, 0, 10], D: [12, -14, 0, 11], bG: [-28, 25, 168], bD: [-28, 25, 168], vrilleBras: V, tourneTete: 8, tete: -8 }),
  p(2.0, -0.2, -0.13, { dos: 2, tourne: 76, G: [22, -20, 0, 14], D: [24, -18, 0, 15], bG: [-18, 120, 136], bD: [-18, 120, 138], vrilleBras: V, tourneTete: -6, tete: -4 }),
  p(2.1, -0.18, -0.12, { dos: 0, tourne: 62, G: [14, -18, 4, 14], D: [40, -26, 8, 18], bG: [-18, 56, 144], bD: [-18, 58, 148], vrilleBras: V, tourneTete: -8, tete: -8 }),
  p(2.2, -0.15, -0.09, { dos: -8, tourne: 58, G: [6, -8, 12, 16], D: [44, -16, 16, 22], bG: [-18, 10, 154], bD: [-18, -18, 154], vrilleBras: V, tourneTete: -14, tete: -12 }),
  p(2.3, -0.12, -0.05, { dos: -8, tourne: 54, G: [8, -6, 4, 16], D: [26, -14, 12, 20], bG: [24, 70, 96], bD: [0, 4, 108], vrilleBras: [50, 60], tourneTete: 6, tete: -8 }),
  // Il relâche, les bras retombent ; il reste campé face au public, en balançant les bras.
  p(2.4, -0.1, -0.02, { dos: -6, tourne: 58, G: [14, -4, 0, 16], D: [0, -18, 4, 18], bG: [30, 64, 52], bD: [0, 14, 78], vrilleBras: [0, 20], tourneTete: 20, tete: -4 }),
  p(2.6, -0.05, -0.02, { dos: 4, tourne: 66, G: [26, -12, 0, 12], D: [0, -36, 4, 18], bG: [4, 54, 42], bD: [-12, 20, 38], vrilleBras: [-40, -10], tourneTete: 18, tete: -2 }),
  p(2.8, 0, -0.02, { dos: 0, tourne: 72, G: [24, 4, 0, 16], D: [-8, -22, 4, 16], bG: [-16, 66, 42], bD: [-22, 32, 34], vrilleBras: [-45, -20], tourneTete: 12, tete: -4 }),
  p(3.0, 0.08, -0.08, { dos: 4, tourne: 78, G: [30, -2, 0, 18], D: [-16, -50, 10, 24], bG: [14, 66, 38], bD: [4, 14, 40], vrilleBras: [-20, 0], tourneTete: 26, tete: -4 }),
  p(3.2, 0.14, -0.1, { dos: 2, tourne: 74, G: [22, 0, 0, 16], D: [-10, -38, 8, 18], bG: [16, 24, 36], bD: [10, 76, 36], vrilleBras: [0, -60], tourneTete: 24, tete: -6 }),
  p(3.4, 0.17, -0.12, { dos: 4, tourne: 72, G: [28, -8, 0, 16], D: [0, -36, 4, 18], bG: [14, 74, 40], bD: [12, 94, 44], vrilleBras: [-55, -80], tourneTete: 18, tete: -4 }),
  p(3.6, 0.18, -0.12, { dos: 0, tourne: 72, G: [18, 0, 0, 16], D: [2, -16, 0, 16], bG: [8, 60, 36], bD: [8, 70, 38], vrilleBras: [-50, -60], tourneTete: 14, tete: -8 }),
  p(3.85, 0.18, -0.12, { dos: -2, tourne: 76, G: [14, 0, 0, 17], D: [4, -12, 0, 17], bG: [2, 60, 40], bD: [2, 62, 40], vrilleBras: [-60, -60], tourneTete: 10, tete: -10 }),
  p(4.2, 0.18, -0.12, { dos: -2, tourne: 78, G: [14, -1, 0, 17], D: [4, -13, 0, 17], bG: [2, 62, 40], bD: [2, 64, 40], vrilleBras: [-60, -60], tourneTete: 8, tete: -10 }),
];
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
