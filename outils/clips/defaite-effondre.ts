import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, rond, type Effets, type Main, type Meneur } from './releve';

// Défaite effondrée (vidéos du 16/12/2026 : profil 7719, face 1122). Plié à genoux, il se redresse, pose la main droite et le pied
// gauche, s'assoit en tournant, bascule sur le dos : les jambes montent puis claquent au tapis, en étoile. Il tend un bras vers
// le ciel, puis les deux, et les laisse retomber. Les longues attentes couché sont raccourcies.
export const solo = true;
export const instant = { reussie: table([[0, 0], [3.2, 3.2], [5.3, 3.5], [6, 4.2], [6.4, 4.35], [7.1, 5.05], [8.15, 5.5], [8.8, 6.15], [9.4, 6.65]]) };
const t = instant.reussie;

const P: [number, number] = [0.7, 0.7], OUVERT: [number, number] = [0.15, 0.15];
const COUCHE = { dos: -90, tete: -8, tourne: 168, local: true, poings: P, vrilleJambes: [20, 25] as [number, number] };
const ETOILE = { G: [2, 4, -6, 10], D: [0, 2, -6, 42] };
const reussie: PoseEcrite[] = [
  seul(t(0), corps(-0.1, 0, { dos: 56, buste: 22, tete: 18, tourne: 90, poings: [1, 1], G: [40, -88, 145, 20], D: [40, -88, 145, 20], bG: [26, 32, 26], bD: [20, 26, 26] })),
  seul(t(0.2), corps(-0.05, 0, { dos: 24, buste: 16, tete: 10, tourne: 90, poings: [1, 1], G: [28, -88, 145, 18], D: [28, -88, 145, 18], bG: [20, 34, 20], bD: [14, 22, 22] })),
  seul(t(0.4), corps(0, 0, { dos: 5, buste: 8, tete: -14, tourne: 90, poings: [1, 1], G: [14, -88, 145, 8], D: [14, -88, 145, 8], bG: [4, 58, 22], bD: [2, 14, 24], vrilleBras: [-35, 0] })),
  seul(t(0.5), corps(-0.01, 0, { dos: 14, buste: 14, tete: -26, inclineBuste: 11, tourne: 90, poings: [1, 1], G: [36, -106, 138, 24], D: [20, -88, 145, 8], bG: [5, 51, 28], bD: [2, 9, 24], vrilleBras: [-30, 0] })),
  seul(t(0.6), corps(-0.03, 0, { dos: 22, buste: 16, tete: -36, inclineBuste: 26, tourne: 90, poings: [1, 1], G: [66, -104, 90, 40], D: [30, -88, 145, 8], bG: [6, 44, 34], bD: [2, 4, 24], vrilleBras: [-25, 0] })),
  seul(t(0.7), corps(-0.05, 0, { dos: 25, buste: 17, tete: -42, inclineBuste: 33, inclineTete: -12, tourne: 91, poings: [1, 1], G: [96, -44, 20, 44], D: [35, -88, 145, 7], bG: [15, 52, 36], bD: [1, 3, 22], vrilleBras: [-45, 0] })),
  seul(t(0.8), corps(-0.06, 0, { dos: 27, buste: 18, tete: -45, inclineBuste: 37, inclineTete: -16, tourne: 92, poings: [1, 1], G: [116, -6, 0, 42], D: [38, -88, 145, 6], bG: [24, 66, 38], bD: [0, 2, 22], vrilleBras: [-65, 0] })),
  seul(t(1), corps(-0.06, 0, { dos: 23, buste: 22, tete: -44, inclineBuste: 38, inclineTete: -16, tourneTete: -14, tourne: 104, poings: [1, 1], G: [126, -14, 0, 36], D: [60, -106, 112, 14], bG: [32, 84, 36], bD: [0, 2, 22], vrilleJambes: [0, 20], vrilleBras: [-80, 0] })),
  seul(t(1.1), corps(-0.05, 0.01, { dos: 14, buste: 26, tete: -36, inclineBuste: 34, inclineTete: -10, tourneTete: -24, tourne: 120, poings: [1, 1], G: [136, -20, 0, 28], D: [84, -36, 10, 22], bG: [40, 94, 34], bD: [-6, -2, 28], vrilleJambes: [0, 70], vrilleBras: [-85, 0] })),
  seul(t(1.2), corps(-0.03, 0.02, { dos: 8, buste: 33, tete: -24, inclineBuste: 28, tourneTete: -26, tourne: 136, poings: [1, 1], G: [144, -24, 0, 20], D: [92, 32, -30, 28], bG: [48, 104, 32], bD: [-16, -10, 28], vrilleJambes: [0, 60], vrilleBras: [-88, 0] })),
  seul(t(1.4), corps(0, 0.04, { dos: -18, buste: 18, tete: 4, inclineBuste: 12, tourne: 156, poings: [1, 1], G: [142, -16, 0, 12], D: [92, 80, -70, 32], bG: [60, 114, 28], bD: [-34, -20, 28], vrilleBras: [-85, 0] })),
  seul(t(1.6), corps(0, 0.06, { dos: -40, buste: 18, tete: 14, tourne: 164, poings: [1, 0.7], G: [144, 26, -10, 12], D: [98, 78, -70, 34], bG: [84, 128, 20], bD: [-32, 50, 28], vrilleBras: [-70, 0] })),
  seul(t(1.8), corps(0, 0.06, { dos: -60, buste: 22, tete: 22, tourne: 167, poings: P, G: [146, 74, -60, 14], D: [114, 82, -70, 34], bG: [118, 138, 30], bD: [-26, 54, 34] })),
  seul(t(2), corps(0, 0.07, { ...COUCHE, dos: -76, buste: 18, tete: 18, G: [62, 24, -6, 18], D: [42, 14, -6, 38], bG: [64, 30, 66], bD: [10, 70, 42] })),
  seul(t(2.2), corps(0, 0.07, { ...COUCHE, tete: 0, G: [76, 26, -10, 18], D: [56, 18, -10, 40], bG: [12, 14, 92], bD: [10, 26, 88] })),
  seul(t(2.4), corps(0, 0.07, { ...COUCHE, tete: -4, G: [88, 24, -10, 18], D: [66, 10, -10, 40], bG: [0, 6, 98], bD: [0, 8, 108] })),
  seul(t(2.6), corps(0, 0.07, { ...COUCHE, tete: -6, G: [80, 20, -10, 18], D: [56, 8, -10, 40], bG: [0, 6, 98], bD: [0, 8, 110] })),
  seul(t(2.8), corps(0, 0.07, { ...COUCHE, G: [50, 8, -10, 16], D: [12, 6, -8, 42], bG: [0, 6, 98], bD: [0, 8, 110] })),
  seul(t(3), corps(0, 0.07, { ...COUCHE, G: [14, 4, -8, 12], D: [0, 2, -6, 42], bG: [0, 6, 98], bD: [0, 8, 110] })),
  seul(t(3.1), corps(0, 0.07, { ...COUCHE, ...ETOILE, bG: [0, 6, 98], bD: [0, 8, 110] })),
  seul(t(5.3), corps(0, 0.07, { ...COUCHE, ...ETOILE, bG: [0, 6, 98], bD: [4, 12, 108], poings: [0.7, 0.4] })),
  // Un bras vers le ciel, puis les deux.
  seul(t(5.6), corps(0, 0.07, { ...COUCHE, ...ETOILE, bG: [0, 6, 98], bD: [116, 4, 24], poings: [0.7, 0.15] })),
  seul(t(6), corps(0, 0.07, { ...COUCHE, ...ETOILE, bG: [0, 6, 98], bD: [94, 4, 26], poings: [0.5, 0.15] })),
  seul(t(6.4), corps(0, 0.07, { ...COUCHE, ...ETOILE, tete: -6, bG: [6, 10, 96], bD: [92, 3, 25], poings: [0.4, 0.15] })),
  seul(t(6.8), corps(0, 0.07, { ...COUCHE, ...ETOILE, tete: -4, bG: [72, 14, 56], bD: [92, 3, 25], poings: OUVERT })),
  seul(t(7.1), corps(0, 0.07, { ...COUCHE, ...ETOILE, buste: 2, tete: -4, bG: [94, 4, 24], bD: [93, 3, 22], poings: OUVERT })),
  seul(t(8.15), corps(0, 0.07, { ...COUCHE, ...ETOILE, buste: 3, tete: -4, bG: [94, 10, 22], bD: [94, 10, 20], poings: OUVERT, vrilleBras: [-20, -20] })),
  // Il les laisse retomber.
  seul(t(8.4), corps(0, 0.07, { ...COUCHE, ...ETOILE, tete: -8, bG: [84, 34, 36], bD: [84, 34, 34], poings: [0.4, 0.4], vrilleBras: [-25, -25] })),
  seul(t(8.6), corps(0, 0.07, { ...COUCHE, ...ETOILE, tete: -12, bG: [56, 44, 68], bD: [56, 50, 66], poings: [0.5, 0.5] })),
  seul(t(8.8), corps(0, 0.07, { ...COUCHE, ...ETOILE, tete: -14, bG: [0, 6, 96], bD: [0, 8, 104], poings: [0.6, 0.6] })),
  seul(t(9.4), corps(0, 0.07, { ...COUCHE, ...ETOILE, tete: -18, bG: [0, 6, 96], bD: [0, 8, 104], poings: [0.6, 0.6] })),
];
const c = (v: number) => rond(t(v));
export const mains: Main[] = [
  ...(['Gauche', 'Droit'] as const).map((main): Main => ({ qui: 'attaquant', main, cible: 'tapis', part: 0, de: -1, a: 0.14, fondu: 0.1 })),
  { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: 0.46, a: 1.56, fondu: 0.16 },
];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [c(2.2), c(3), c(8.8)] }, vues: { reussie: [[1.3, 9, 1.2]] } };
export const poses = { reussie };
