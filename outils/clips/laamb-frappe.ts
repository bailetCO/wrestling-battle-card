// Lutte sénégalaise, la frappe au sol (16/12/2026) : vidéo de profil et vidéo de face du rituel laamb.
// Il lance le bras, jette la branche, puis avance à grands pas en levant les deux bras, plonge frapper le sol du poing droit, l'autre
// bras haut derrière lui, et se redresse fièrement face au public. La branche n'est pas montrée.
// L'aide `danser` (bassin, appuis, direction des bras) est dans laamb-entree.ts.
import { danser, type Danse } from './laamb-entree';
import { table, type Effets, type Main, type Meneur } from './releve';

export const solo = true;
export const instant = { reussie: table([[0, 0], [3.06, 3.06], [3.1, 3.6]]) };
const danse: Danse = {
  corps: [
    [0, { x: 0, z: -0.11, h: 0.52, tete: -2, tourne: 88, regard: 84, pG: 0.8, pD: 0.8, bG: [-0.2, -0.97, 0.05, -0.05, -0.98, 0.2], bD: [0.8, 0.35, 0.45, -0.75, 0.5, 0.4] }],
    [0.1, { h: 0.525, bD: [0.75, 0.6, 0.25, -0.2, 0.97, 0.1] }],
    [0.2, { z: -0.12, h: 0.53, inclineBuste: -5, bG: [-0.2, -0.97, 0.1, -0.1, -0.95, 0.3], bD: [0.65, 0.75, 0, 0.25, 0.97, 0] }],
    [0.4, { z: -0.14, h: 0.52, inclineBuste: -7, tourne: 78, bD: [0.85, 0.5, 0, 0.45, 0.88, 0] }],
    [0.6, { x: 0.02, z: -0.12, h: 0.515, inclineBuste: -5, tourne: 73, bG: [-0.35, -0.92, 0.1, 0.4, -0.85, 0.3], bD: [0.7, -0.7, -0.1, 0.6, -0.8, 0] }],
    // Il prend la branche et la jette.
    [0.8, { x: 0.04, z: -0.06, h: 0.525, inclineBuste: 0, tourne: 82, bG: [-0.5, -0.5, 0.7, 0.3, 0.8, 0.5], bD: [0.25, -0.97, 0, 0.05, -1, 0.1] }],
    [1.0, { x: 0.08, z: -0.02, h: 0.505, tourne: 92, bG: [-0.88, 0.3, 0.35, 0, 0.4, 0.9], bD: [0.3, -0.95, 0, 0, -1, 0.1] }],
    [1.1, { tourne: 90, bG: [-0.85, 0.5, 0.15, -0.85, 0.52, 0.15] }],
    [1.2, { x: 0.22, z: 0, h: 0.525, tourne: 86, bG: [-0.98, 0.1, 0.15, -0.97, 0.2, 0.1], bD: [0.4, -0.9, 0, 0.2, -0.97, 0.1], pG: 0.4 }],
    // Il avance, les deux bras montent.
    [1.4, { x: 0.42, z: 0, h: 0.5, tourne: 86, bG: [-0.5, -0.86, 0.1, -0.42, -0.88, 0.2], bD: [0.6, -0.8, 0, 0.5, -0.85, 0.1], pG: 1, pD: 1 }],
    [1.5, { h: 0.5, tete: -6, bG: [-0.9, -0.4, 0.1, -0.95, -0.2, 0.1], bD: [0.95, -0.2, 0, 1, 0.1, 0] }],
    [1.6, { x: 0.63, z: -0.01, h: 0.515, tourne: 78, inclineBuste: -3, bG: [-0.95, 0.25, 0, -0.4, 0.9, 0], bD: [0.95, 0.2, 0, 0.3, 0.95, 0] }],
    [1.7, { tete: -9, bG: [-0.9, 0.4, 0, -0.25, 0.97, 0], bD: [0.75, 0.65, 0, 0.05, 1, 0] }],
    [1.8, { x: 0.8, z: -0.01, h: 0.51, tourne: 73, bG: [-0.9, 0.4, 0, -0.75, 0.6, 0], bD: [0.6, 0.8, 0, -0.05, 1, 0] }],
    [1.9, { tourneBuste: -4, bG: [-0.98, -0.15, 0.1, -0.98, -0.15, 0.15], bD: [0.65, 0.75, 0, 0.4, 0.9, 0] }],
    [2.0, { x: 0.96, z: 0.01, h: 0.53, tete: -2, tourne: 78, tourneBuste: -8, inclineBuste: 0, bG: [-0.45, -0.88, 0.1, 0, -0.98, 0.2], bD: [0.75, 0.65, -0.1, 0.2, 0.97, -0.1] }],
    [2.12, { x: 1.03, z: 0.03, h: 0.54, tete: 6, bG: [-0.3, -0.85, -0.4, 0.1, -0.5, -0.85], bD: [0.65, 0.75, -0.1, -0.1, 0.99, -0.1] }],
    // Il plonge : le poing frappe le sol.
    [2.2, { x: 1.07, z: 0.05, h: 0.515, dos: 14, buste: 6, tete: 10, tourne: 86, tourneBuste: 0, bD: [0.8, 0.6, 0.1, -0.3, 0.94, 0.1] }],
    [2.3, { x: 1.06, h: 0.455, dos: 48, buste: 10, tete: 4, tourneBuste: 10, bG: [-0.35, -0.4, -0.85, 0.2, 0, -0.95], bD: [0.8, -0.15, 0.58, 0.45, -0.3, 0.84] }],
    [2.4, { x: 1.04, z: 0.06, h: 0.4, dos: 74, buste: 14, tete: 0, tourneBuste: 20, bG: [-0.45, 0.4, -0.8, 0.5, 0.2, -0.85], bD: [0.3, -0.7, 0.65, -0.3, -0.85, 0.4] }],
    [2.52, { x: 1.03, h: 0.365, dos: 84, buste: 16, tourneBuste: 24, bG: [-0.45, 0.6, -0.65, 0.6, 0, -0.8], bD: [0.05, -0.98, 0.15, -0.1, -0.98, 0.15] }],
    [2.62, { h: 0.37, dos: 82, tete: -6 }],
    // Il se redresse, fier.
    [2.7, { x: 1.05, h: 0.4, dos: 66, buste: 12, tete: -16, tourneBuste: 18, bG: [-0.25, -0.2, -0.95, 0.25, 0, -0.95], bD: [0.1, -0.97, 0.2, -0.2, -0.93, 0.3] }],
    [2.8, { x: 1.1, z: 0.05, h: 0.455, dos: 40, buste: 8, tete: -26, tourneBuste: 10, bG: [-0.3, -0.75, -0.6, 0.1, -0.9, -0.35], bD: [0.15, -0.98, 0.1, -0.2, -0.95, 0.2] }],
    [2.9, { x: 1.16, h: 0.495, dos: 17, buste: 3, tete: -20, tourneBuste: 4, bG: [-0.25, -0.95, -0.2, 0.05, -0.97, 0.1], bD: [0.28, -0.95, 0.1, -0.3, -0.92, 0.25] }],
    [3.0, { x: 1.2, z: 0.06, h: 0.525, dos: 2, buste: 0, tete: -10, tourneBuste: 0, regard: 78, bG: [-0.45, -0.88, 0, 0.05, -0.97, 0.2], bD: [0.5, -0.85, 0, -0.1, -0.96, 0.25] }],
    [3.06, { h: 0.535, dos: -4, bG: [-0.5, -0.86, 0, -0.2, -0.95, 0.22], bD: [0.58, -0.8, 0, 0.35, -0.88, 0.25] }],
    [3.1, { h: 0.53, dos: -4, tete: -8, bG: [-0.55, -0.82, 0, -0.4, -0.88, 0.2], bD: [0.65, -0.74, 0, 0.66, -0.68, 0.25] }],
  ],
  G: [[0.68, 1.0, -0.1, -0.2, 0.05], [1.0, 1.36, 0.7, -0.22, 0.06], [2.04, 2.34, 1.22, -0.14, 0.08]],
  D: [[0.24, 0.42, 0.05, 0.24, 0.06], [0.44, 0.62, 0.14, 0.17], [1.44, 2.0, 1.12, 0.23, 0.08], [2.18, 2.32, 1.18, 0.26]],
};
const reussie = danser(instant.reussie, danse, [0.12, -0.25], [-0.02, 0.12]);
export const mains: Main[] = [{ qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 1, de: 2.46, a: 2.66, fondu: 0.08 }];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [2.52] } };
export const poses = { reussie };
