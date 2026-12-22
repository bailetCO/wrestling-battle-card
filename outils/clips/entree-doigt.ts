// Entrée : il arrive en courant, lève les deux bras en V face au public, puis un seul, l'index vers le ciel, en pivotant.
// Vidéo de profil et vidéo de face (passage « entree-doigt »), relevées le 16/12/2026.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.1, 0], [3.4, 3.3], [3.9, 3.8]]) };
const i = instant.reussie;
// Bras sur les côtés : [0, pli du coude, hauteur], le coude ouvert (`vrilleBras` 90) : l'avant-bras monte.
const p = (t: number, x: number, z: number, v: Omit<Vu, 'dos'> & { dos?: number }) => seul(i(t), corps(x, z + 0.2, { dos: 2, poings: [0.7, 0.7], index: [0, 0], vrilleBras: [0, 0], ...v }));
const V: [number, number] = [90, 90];
// L'index droit vers le ciel.
const DOIGT = { poings: [0.6, 1] as [number, number], index: [0, 1] as [number, number] };
const reussie: PoseEcrite[] = [
  // Il court : grande foulée du pied droit, le bras gauche devant.
  p(0.1, 0.26, -0.86, { dos: 4, tourne: -34, G: [-34, -54, 24, 6], D: [56, 24, -12, 4], bG: [70, 80, 12], bD: [-14, 0, 24] }),
  p(0.2, 0.25, -0.74, { dos: 4, tourne: -30, G: [-44, -60, 26, 6], D: [56, 2, 0, 4], bG: [54, 74, 14], bD: [-20, 4, 32] }),
  p(0.3, 0.22, -0.62, { dos: 2, tourne: -20, G: [-40, -70, 26, 6], D: [28, -4, 0, 4], bG: [34, 62, 24], bD: [-16, 8, 42] }),
  p(0.4, 0.18, -0.5, { dos: -4, tourne: -4, G: [12, -20, 0, 4], D: [-2, -52, 18, 4], bG: [14, 66, 40], bD: [4, 30, 52], vrilleBras: [-20, 0], tete: -4 }),
  p(0.5, 0.12, -0.4, { dos: -8, tourne: 8, G: [8, -6, 0, 5], D: [26, -22, 0, 8], bG: [14, 92, 62], bD: [30, 66, 66], vrilleBras: [-20, 10], tete: -4, tourneTete: 10 }),
  // Il plante les pieds en se tournant vers le public, les bras montent.
  p(0.6, 0.06, -0.3, { dos: -14, tourne: 24, G: [12, 0, 0, 12], D: [40, 10, -6, 12], bG: [24, 110, 80], bD: [20, 104, 84], vrilleBras: [30, 50], tourneTete: 24 }),
  p(0.7, 0.01, -0.22, { dos: -12, tourne: 44, G: [26, 6, 0, 16], D: [30, 2, 0, 24], bG: [14, 110, 88], bD: [0, 100, 100], vrilleBras: [60, 80], tourneTete: 24 }),
  p(0.8, -0.05, -0.16, { dos: -6, tourne: 62, G: [40, 0, 0, 16], D: [20, -18, 0, 26], bG: [-14, 70, 136], bD: [-20, 70, 138], vrilleBras: V, tourneTete: 14, tete: -2 }),
  p(0.9, -0.1, -0.14, { dos: -4, tourne: 74, G: [30, 4, 0, 16], D: [6, -20, 0, 24], bG: [-56, -56, 166], bD: [-50, -40, 168], vrilleBras: V, tourneTete: 10, tete: -6 }),
  p(1.0, -0.15, -0.13, { dos: -4, tourne: 84, G: [22, -2, 0, 18], D: [8, -14, 0, 20], bG: [-56, -56, 168], bD: [-54, -54, 170], vrilleBras: V, tourneTete: 4, tete: -8 }),
  p(1.2, -0.25, -0.16, { dos: -2, tourne: 92, G: [8, -20, 0, 22], D: [20, -8, 0, 19], bG: [-32, 15, 166], bD: [-32, 15, 168], vrilleBras: V, tete: -6 }),
  p(1.3, -0.3, -0.2, { dos: -2, tourne: 92, G: [0, -28, 4, 22], D: [26, 0, 0, 20], bG: [-48, -36, 162], bD: [-32, -15, 176], vrilleBras: V, poings: [0.7, 1], index: [0, 0.6], tete: -6 }),
  // Le bras gauche retombe ; le droit reste tendu, l'index vers le ciel.
  p(1.4, -0.35, -0.25, { dos: -2, tourne: 90, G: [-6, -34, 6, 18], D: [26, 4, 0, 22], bG: [-16, 6, 122], bD: [-32, -20, 178], vrilleBras: [60, 90], ...DOIGT, tete: -6 }),
  p(1.5, -0.39, -0.28, { dos: -2, tourne: 84, G: [-4, -32, 6, 18], D: [26, 2, 0, 20], bG: [44, 70, 70], bD: [-32, -30, 182], vrilleBras: [20, 90], ...DOIGT, tete: -6, tourneTete: -6 }),
  p(1.6, -0.42, -0.3, { dos: -2, tourne: 76, G: [-4, -30, 6, 16], D: [28, 4, 0, 18], bG: [40, 54, 42], bD: [-32, -30, 184], vrilleBras: [0, 90], ...DOIGT, tete: -8, tourneTete: 8 }),
  p(1.8, -0.4, -0.3, { dos: 0, tourne: 66, G: [-14, -34, 6, 12], D: [34, 2, 0, 14], bG: [6, 34, 30], bD: [-30, -20, 184], vrilleBras: [-20, 90], ...DOIGT, tete: -8, tourneTete: 16 }),
  p(2.0, -0.35, -0.3, { dos: 2, tourne: 66, G: [-16, -38, 8, 10], D: [32, 0, 0, 12], bG: [10, 34, 30], bD: [-28, -2, 176], vrilleBras: [-20, 90], ...DOIGT, tete: -6, tourneTete: 14 }),
  // Il pivote en avançant le pied gauche, toujours le doigt levé.
  p(2.2, -0.25, -0.28, { dos: 0, tourne: 82, G: [-8, -56, 14, 10], D: [16, -4, 0, 8], bG: [6, 24, 28], bD: [-26, -18, 198], vrilleBras: [-10, 90], ...DOIGT, tete: -6, tourneTete: 6 }),
  p(2.4, -0.15, -0.27, { dos: 0, tourne: 86, G: [28, -26, 6, 14], D: [4, -12, 0, 8], bG: [2, 20, 26], bD: [-26, -20, 200], vrilleBras: [-10, 90], ...DOIGT, tete: -8, tourneTete: 4 }),
  p(2.6, -0.02, -0.32, { dos: -2, tourne: 76, G: [28, 8, -4, 14], D: [-8, -24, 4, 14], bG: [4, 24, 28], bD: [-26, -22, 200], vrilleBras: [-10, 90], ...DOIGT, tete: -8, tourneTete: 10 }),
  p(2.8, 0.1, -0.36, { dos: -2, tourne: 62, G: [22, -2, 0, 14], D: [-10, -34, 6, 16], bG: [14, 28, 34], bD: [-26, -22, 200], vrilleBras: [0, 90], ...DOIGT, tete: -8, tourneTete: 20 }),
  p(3.0, 0.18, -0.36, { dos: 0, tourne: 50, G: [20, -8, 0, 14], D: [6, -30, 4, 18], bG: [18, 24, 56], bD: [-26, -22, 200], vrilleBras: [0, 90], ...DOIGT, tete: -6, tourneTete: 28 }),
  p(3.2, 0.25, -0.34, { dos: -2, tourne: 54, G: [14, -4, 0, 15], D: [8, -8, 0, 18], bG: [16, 22, 54], bD: [-26, -22, 200], vrilleBras: [0, 90], ...DOIGT, tete: -8, tourneTete: 24 }),
  p(3.4, 0.26, -0.32, { dos: -4, tourne: 68, G: [12, -4, 0, 15], D: [8, -8, 0, 17], bG: [8, 18, 44], bD: [-26, -10, 188], vrilleBras: [0, 90], ...DOIGT, tete: -10, tourneTete: 14 }),
  p(3.6, 0.26, -0.32, { dos: -4, tourne: 74, G: [11, -5, 0, 16], D: [8, -8, 0, 17], bG: [6, 20, 42], bD: [-26, -18, 194], vrilleBras: [0, 90], ...DOIGT, tete: -12, tourneTete: 10 }),
  p(3.9, 0.26, -0.32, { dos: -4, tourne: 76, G: [11, -5, 0, 16], D: [8, -8, 0, 17], bG: [6, 20, 42], bD: [-26, -18, 194], vrilleBras: [0, 90], ...DOIGT, tete: -12, tourneTete: 8 }),
];
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
