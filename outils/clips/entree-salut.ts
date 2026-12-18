// Entrée : il arrive en marchant, se tourne vers le public, lève le bras droit et salue d'un côté puis de l'autre.
// Vidéo de profil et vidéo de face (passage « entree-salut »), relevées le 16/12/2026. Les pauses du salut sont raccourcies.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.4, 0], [2.8, 2.4], [3.3, 2.65], [4, 3.35], [4.5, 3.6], [5.2, 4.3], [5.7, 4.6], [7, 5.9], [7.5, 6.4]]) };
const i = instant.reussie;
const p = (t: number, x: number, z: number, v: Omit<Vu, 'dos'> & { dos?: number }) => seul(i(t), corps(x, z, { dos: 2, poings: [0.6, 0.1], ...v }));
const reussie: PoseEcrite[] = [
  // Il marche : pied droit devant, puis gauche, puis droit.
  p(0.4, 0, -0.67, { tourne: 4, tete: 8, G: [12, -32, 10, 4], D: [2, -8, 0, 3], bG: [-18, -8, 12], bD: [14, 34, 10] }),
  p(0.6, 0, -0.55, { tourne: 4, tete: 8, G: [30, 14, -12, 4], D: [-20, -42, 10, 3], bG: [-26, -12, 12], bD: [22, 46, 10] }),
  p(0.8, 0, -0.42, { tourne: 4, tete: 6, G: [8, -4, 0, 4], D: [2, -58, 22, 3], bG: [-4, 12, 12], bD: [8, 26, 10] }),
  p(1.0, 0, -0.29, { tourne: 6, tete: 2, G: [-4, -12, 0, 4], D: [32, 4, -4, 4], bG: [20, 46, 10], bD: [-10, 2, 12] }),
  p(1.2, 0, -0.17, { tourne: 14, tete: 0, G: [-20, -34, 6, 5], D: [30, 4, 0, 5], bG: [24, 50, 8], bD: [-14, -4, 18], tourneTete: 10 }),
  // Il se tourne vers le public, le bras droit part sur le côté et monte.
  p(1.4, 0.02, -0.06, { tourne: 44, tete: -4, G: [4, -40, 10, 8], D: [10, -10, 0, 6], bG: [8, 24, 12], bD: [40, 44, 58], tourneTete: 22 }),
  p(1.6, 0.04, 0, { tourne: 62, tete: -6, G: [12, 0, 0, 4], D: [-4, -14, 4, 4], bG: [8, 18, 16], bD: [106, 110, 42], tourneTete: 18 }),
  p(1.8, 0.05, 0.01, { tourne: 68, tete: -8, G: [14, -2, 0, 3], D: [-8, -20, 6, 4], bG: [10, 20, 16], bD: [154, 160, 8], tourneTete: 14 }),
  p(2.0, 0.06, 0.01, { tourne: 74, tete: -8, G: [12, -2, 0, 4], D: [-6, -14, 4, 6], bG: [12, 24, 16], bD: [168, 174, 2], tourneTete: 12 }),
  p(2.2, 0.06, 0.01, { tourne: 84, tete: -8, G: [10, 0, 0, 5], D: [-4, -10, 2, 6], bG: [10, 24, 16], bD: [166, 174, 2], tourneTete: 6 }),
  // Vers la droite de l'image.
  p(2.4, 0.06, 0.02, { tourne: 102, tete: -8, G: [6, -6, 0, 8], D: [2, -6, 0, 6], bG: [8, 18, 14], bD: [166, 174, 0], tourneTete: 12 }),
  p(2.8, 0.06, 0, { tourne: 122, tete: -8, G: [12, 0, 0, 6], D: [-4, -12, 0, 8], bG: [4, 14, 14], bD: [164, 170, -6], tourneTete: 12 }),
  p(3.3, 0.06, -0.02, { tourne: 124, tete: -8, G: [14, 0, 0, 6], D: [-4, -12, 0, 8], bG: [2, 12, 14], bD: [164, 172, -6], tourneTete: 8 }),
  // Puis de l'autre côté.
  p(3.6, 0.06, 0, { tourne: 88, tete: -6, G: [10, -8, 0, 8], D: [2, -8, 0, 6], bG: [10, 26, 14], bD: [168, 180, 2] }),
  p(4.0, 0.06, -0.01, { tourne: 48, tete: -6, G: [8, -8, 0, 8], D: [4, -10, 0, 8], bG: [12, 24, 18], bD: [160, 188, 4], tourneTete: -4 }),
  p(4.5, 0.06, 0, { tourne: 50, tete: -8, G: [6, -6, 0, 8], D: [2, -8, 0, 8], bG: [10, 22, 16], bD: [172, 188, -2], tourneTete: 4 }),
  // Une deuxième fois vers la droite.
  p(4.8, 0.06, 0.01, { tourne: 88, tete: -8, G: [10, -4, 0, 7], D: [0, -10, 0, 6], bG: [10, 22, 14], bD: [168, 176, 2], tourneTete: 8 }),
  p(5.2, 0.06, 0, { tourne: 120, tete: -8, G: [14, -2, 0, 6], D: [-6, -14, 2, 8], bG: [4, 14, 14], bD: [164, 170, -6], tourneTete: 12 }),
  p(5.7, 0.06, -0.02, { tourne: 124, tete: -10, G: [14, 0, 0, 6], D: [-4, -12, 0, 8], bG: [2, 12, 14], bD: [162, 168, -8], tourneTete: 8 }),
  p(6.0, 0.06, -0.01, { tourne: 106, tete: -6, G: [18, -6, 0, 6], D: [0, -12, 0, 8], bG: [4, 18, 14], bD: [168, 178, -2], tourneTete: 6 }),
  // Il revient de face et baisse le bras.
  p(6.4, 0.06, 0, { tourne: 72, tete: -4, G: [8, -6, 0, 8], D: [4, -8, 0, 8], bG: [14, 24, 20], bD: [158, 186, 10], tourneTete: 4 }),
  p(6.6, 0.06, 0, { tourne: 74, tete: -2, G: [8, -6, 0, 8], D: [2, -8, 0, 8], bG: [16, 26, 20], bD: [92, 172, 46], tourneTete: 4 }),
  p(6.8, 0.06, 0, { tourne: 84, tete: 10, G: [8, -6, 0, 9], D: [2, -8, 0, 9], bG: [12, 24, 20], bD: [16, 50, 26], tourneTete: 4 }),
  p(7.0, 0.06, 0, { tourne: 90, tete: 14, G: [5, -5, 0, 10], D: [5, -5, 0, 10], bG: [6, 16, 20], bD: [6, 18, 20] }),
  p(7.2, 0.06, 0, { tourne: 90, tete: -4, G: [5, -5, 0, 10], D: [5, -5, 0, 10], bG: [4, 14, 21], bD: [4, 14, 21] }),
  p(7.5, 0.06, 0, { tourne: 90, tete: -8, G: [5, -5, 0, 10], D: [5, -5, 0, 10], bG: [4, 14, 22], bD: [4, 14, 22] }),
];
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
