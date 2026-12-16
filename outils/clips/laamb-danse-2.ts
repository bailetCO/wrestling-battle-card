// Lutte sénégalaise, danse 2 (16/12/2026) : vidéo de profil et vidéo de face du rituel laamb.
// Il avance vers le public, les bras qui s'ouvrent et montent, le genou droit lancé sur le côté ; bien campé sur ses appuis larges,
// il brandit le poing, fouette vers le bas en travers, remonte, fouette de l'autre côté, puis recule et ramène la main à la bouche.
// L'aide `danser` (bassin, appuis, direction des bras) est dans laamb-entree.ts. La branche qu'il tient n'est pas montrée.
import { danser, type Danse } from './laamb-entree';
import { table, type Effets, type Main, type Meneur } from './releve';

export const solo = true;
export const instant = { reussie: table([[0, 0], [4.6, 4.6], [4.7, 5.05]]) };
const danse: Danse = {
  corps: [
    [0, { x: 0, z: -0.08, h: 0.53, tete: -4, tourne: 84, regard: 82, pG: 0.4, pD: 0.4, bG: [-0.55, -0.83, 0.1, -0.55, -0.8, 0.25], bD: [0.35, -0.92, 0, 0.28, -0.95, 0.1] }],
    [0.2, { x: 0.25, z: -0.05, h: 0.53, bG: [-0.95, -0.25, 0.1, -1, 0, 0.1], bD: [0.92, -0.38, 0, 0.95, -0.3, 0.1] }],
    // Les bras montent, le genou droit part sur le côté.
    [0.4, { x: 0.5, z: -0.03, h: 0.51, tourne: 80, pG: 0.4, pD: 0.7, bG: [-0.85, 0.52, 0, -0.25, 0.96, 0], bD: [0.85, 0.5, 0, 0.52, 0.85, 0] }],
    [0.6, { x: 0.72, z: -0.04, h: 0.485, inclineBuste: -4, bG: [-0.92, 0.35, 0.1, -0.85, 0.5, 0.1], bD: [0.5, 0.85, 0, 0.3, 0.95, 0] }],
    [0.8, { x: 0.82, z: -0.05, h: 0.47, inclineBuste: -6, bG: [-0.97, 0.1, 0.1, -0.9, 0.3, 0.2], bD: [0.78, 0.62, 0, 0.72, 0.68, 0] }],
    [1.0, { x: 0.88, z: 0, h: 0.49, tourne: 82, bG: [-1, 0, 0.1, -1, 0, 0.2], bD: [0.95, 0.25, 0, 0.88, 0.45, 0] }],
    [1.2, { z: 0.07, h: 0.48, dos: 3, inclineBuste: 0, tourne: 86, bG: [-0.6, -0.78, 0.1, -0.42, -0.9, 0.1], bD: [0.75, -0.55, 0.3, 0.25, 0.93, 0.25], pG: 0.8, pD: 0.8 }],
    [1.4, { z: 0.05, h: 0.5, bG: [-0.3, -0.95, 0, -0.2, -0.97, 0.1], bD: [0.6, 0.2, 0.77, -0.86, 0.48, 0.12], pD: 1 }],
    // Le poing brandi, campé sur ses appuis.
    [1.6, { z: 0.06, h: 0.48, dos: 5, bG: [-0.4, -0.9, 0.1, -0.3, -0.95, 0.1], bD: [0.65, 0.75, 0, 0.47, 0.88, 0] }],
    [1.7, { h: 0.495 }],
    [1.8, { z: 0.04, h: 0.452, dos: 8, tete: -10, bG: [-0.35, -0.93, 0, -0.15, -0.97, 0.1], bD: [0.55, 0.83, 0, 0.42, 0.9, 0] }],
    [1.9, { h: 0.478 }],
    [2.0, { z: -0.02, h: 0.45, inclineBuste: -3, bD: [0.48, 0.87, 0, 0.36, 0.93, 0] }],
    [2.1, { h: 0.477 }],
    [2.2, { z: -0.04, h: 0.455, inclineBuste: -6, tete: -6, bD: [0.65, 0.75, -0.1, 0.2, 0.96, -0.1] }],
    // Il fouette vers le bas, en travers.
    [2.3, { tourneBuste: 10, bD: [0.2, 0.55, 0.8, 0, 0.5, 0.86] }],
    [2.4, { x: 0.85, z: -0.05, h: 0.45, dos: 14, tourneBuste: 24, bG: [-0.35, -0.92, -0.1, -0.1, -0.97, 0.2], bD: [-0.6, -0.45, 0.66, -0.55, -0.78, 0.3] }],
    [2.6, { z: -0.06, h: 0.44, tourneBuste: 30, inclineBuste: -4, bD: [-0.6, -0.05, 0.8, -0.85, -0.25, 0.45] }],
    [2.8, { z: -0.05, h: 0.46, dos: 10, tourneBuste: 22, bD: [-0.72, 0.2, 0.66, -0.2, 0.95, 0.25] }],
    [2.9, { tourneBuste: 18, bD: [-0.6, 0.6, 0.55, 0.1, 0.98, 0.15] }],
    // Puis de l'autre côté, jusque derrière lui.
    [3.0, { z: -0.02, h: 0.44, dos: 13, tourneBuste: 6, inclineBuste: 0, bG: [-0.25, -0.95, 0.1, 0, -0.98, 0.2], bD: [0.45, -0.3, 0.84, 0.6, -0.65, 0.45] }],
    [3.1, { tourneBuste: -4, bD: [0.75, -0.55, 0.2, 0.75, -0.6, -0.2] }],
    [3.2, { z: -0.04, h: 0.45, dos: 12, tourneBuste: -12, bG: [-0.4, -0.9, 0.1, 0, -0.98, 0.2], bD: [0.65, -0.45, -0.6, 0.45, -0.35, -0.82] }],
    [3.4, { x: 0.88, z: 0.01, h: 0.49, dos: 4, tourneBuste: -20, bG: [-0.3, -0.95, 0.1, -0.05, -1, 0.2], bD: [0.6, 0.12, -0.8, 0.35, 0.1, -0.93] }],
    [3.6, { z: 0.01, h: 0.5, dos: 2, tourneBuste: -15, bG: [-0.4, -0.88, 0.2, 0.3, -0.9, 0.3], bD: [0.85, 0, -0.5, 0.65, 0.06, -0.75] }],
    [3.8, { x: 0.86, z: 0.04, h: 0.5, dos: 0, tourneBuste: -5, bG: [-0.35, -0.93, 0.1, 0, -0.97, 0.25], bD: [0.75, -0.6, -0.2, 0.88, -0.45, 0.1] }],
    // La main revient devant le ventre, puis à la bouche.
    [4.0, { x: 0.7, z: 0.05, h: 0.5, tourneBuste: 8, bD: [0.4, -0.75, 0.55, -0.6, -0.25, 0.76] }],
    [4.2, { x: 0.5, z: 0.06, h: 0.525, tourneBuste: 3, tete: -6, bG: [-0.35, -0.93, 0.1, -0.1, -0.97, 0.25], bD: [0.6, 0.1, 0.8, -0.9, 0.3, 0.25] }],
    [4.4, { x: 0.32, z: 0.02, h: 0.515, tourneBuste: 0, regard: 78, bD: [0.68, 0.14, 0.7, -0.9, 0.34, 0.2] }],
    [4.6, { x: 0.22, z: 0.02, h: 0.53, tete: -7 }],
    [4.7, { h: 0.525 }],
  ],
  G: [[0.14, 0.38, 0.72, -0.21], [0.48, 0.66, 0.94, -0.2], [1.06, 1.2, 0.98, -0.2], [3.22, 3.42, 1.02, -0.25, 0.06], [3.82, 3.98, 0.74, -0.16], [4.02, 4.34, 0.18, -0.1, 0.08]],
  D: [[0.06, 0.26, 0.24, 0.06], [0.42, 1.0, 0.84, 0.32, 0.15], [1.3, 1.45, 0.85, 0.28], [2.24, 2.38, 0.76, 0.21], [3.25, 3.45, 0.86, 0.27], [3.95, 4.15, 0.55, 0.25], [4.38, 4.58, 0.26, 0.2]],
};
const reussie = danser(instant.reussie, danse, [0.28, -0.28], [-0.02, 0.02]);
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
