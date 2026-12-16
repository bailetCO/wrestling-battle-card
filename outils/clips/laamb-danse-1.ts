// Lutte sénégalaise, danse 1 (16/12/2026) : vidéo de profil et vidéo de face du rituel laamb.
// Il entre en dansant, la tête haute : un grand pas fléchi, une jambe lancée devant, il tourne sur lui-même et ouvre les bras face
// au public, puis se balance d'un appui sur l'autre en revenant de face, bras ouverts, la jambe gauche tendue devant.
// L'aide `danser` (bassin, appuis, direction des bras) est dans laamb-entree.ts.
import { danser, type Danse } from './laamb-entree';
import { table, type Effets, type Main, type Meneur } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.3, 0], [3.88, 3.58], [3.9, 4.05]]) };
const danse: Danse = {
  corps: [
    [0.3, { z: -0.6, h: 0.525, dos: -4, tete: -8, tourne: 35, regard: 10, pG: 0.8, pD: 0.8, bG: [-0.4, -0.85, 0.3, -0.1, -0.95, 0.2], bD: [0.55, -0.75, -0.1, 0.8, -0.55, 0] }],
    [0.4, { z: -0.55, dos: -8, tourne: 20, regard: 4, bG: [-0.1, -0.98, 0.2, 0.3, -0.95, 0.2], bD: [0.4, -0.88, 0, 0.75, -0.65, 0] }],
    // Le pas fléchi, le buste en arrière.
    [0.6, { z: -0.41, h: 0.46, dos: -14, tete: -14, tourne: -32, regard: -5, bG: [0.3, -0.95, 0.2, 0.75, -0.65, 0.1], bD: [0, -1, -0.2, 0.3, -0.9, -0.2] }],
    [0.8, { z: -0.31, h: 0.53, dos: -13, tourne: -58, regard: -8, bG: [0.5, -0.85, 0.1, 0.87, -0.5, 0], bD: [-0.3, -0.9, -0.2, 0.3, -0.95, 0] }],
    [1.0, { z: -0.21, h: 0.525, dos: -15, tourne: -60, bG: [0.35, -0.9, 0.1, 0.9, -0.4, 0], bD: [-0.2, -0.98, 0, 0.2, -0.97, 0] }],
    // Le tour, vers le public.
    [1.2, { z: -0.12, h: 0.515, dos: -8, tourne: -18, regard: 4, bG: [0.15, -0.98, 0.1, 0.6, -0.8, 0.1], bD: [0.1, -1, -0.2, 0.4, -0.9, 0] }],
    [1.4, { x: 0.03, z: -0.04, h: 0.5, dos: 0, tete: -10, tourne: 46, regard: 68, bG: [-0.4, -0.9, 0.1, -0.1, -1, 0.2], bD: [0.35, -0.92, 0, 0.1, -0.98, 0] }],
    [1.6, { x: 0.06, z: 0.01, h: 0.535, tourne: 84, regard: 88, bG: [-0.5, -0.85, 0.2, -0.72, -0.65, 0.25], bD: [0.45, -0.87, 0, 0.45, -0.85, 0.1] }],
    [1.8, { x: 0.07, z: 0.08, h: 0.48, tourne: 94, regard: 92, bG: [-0.82, -0.55, 0.1, -0.85, -0.5, 0.1], bD: [0.72, -0.68, 0, 0.7, -0.7, 0] }],
    // Il se balance vers la droite de l'image…
    [2.0, { x: 0.04, z: 0.09, h: 0.52, tourne: 112, regard: 112, bG: [-0.25, -0.95, -0.1, -0.3, -0.9, 0], bD: [0.2, -0.97, 0.1, 0.1, -1, 0.1] }],
    [2.2, { x: 0, z: 0.08, h: 0.495, tourne: 132, regard: 135, bG: [-0.2, -0.97, -0.2, -0.35, -0.9, -0.2], bD: [0.1, -1, 0.2, -0.25, -0.95, 0.1] }],
    [2.4, { x: -0.06, z: 0.05, h: 0.515, tourne: 146, regard: 152, bG: [-0.2, -0.95, -0.3, -0.3, -0.9, -0.3], bD: [0.15, -0.97, 0.15, -0.5, -0.85, 0.1] }],
    [2.6, { x: -0.08, z: 0.03, h: 0.48, dos: 3, tourne: 148, regard: 148, bG: [-0.35, -0.88, -0.3, -0.45, -0.85, -0.2], bD: [0.1, -1, 0.1, -0.6, -0.8, 0.1] }],
    // … puis revient face à nous, les bras qui s'ouvrent.
    [2.8, { x: -0.05, z: 0.01, h: 0.505, dos: 0, tourne: 134, regard: 122, inclineBuste: 3, bG: [-0.4, -0.85, -0.2, -0.55, -0.8, 0], bD: [0.2, -0.95, 0.1, -0.4, -0.85, 0.25] }],
    [3.0, { x: -0.03, z: -0.02, h: 0.525, tourne: 112, regard: 106, bG: [-0.4, -0.9, 0, -0.4, -0.9, 0.1], bD: [0.35, -0.92, 0.1, 0.05, -1, 0.2] }],
    [3.2, { x: -0.02, z: -0.04, h: 0.49, tourne: 96, regard: 92, bG: [-0.5, -0.85, 0, -0.45, -0.85, 0.2], bD: [0.2, -0.97, 0.1, -0.1, -1, 0.2] }],
    [3.4, { x: 0.05, z: -0.045, h: 0.52, tourne: 86, regard: 86, inclineBuste: 7, bG: [-0.65, -0.75, 0, -0.75, -0.6, 0.2], bD: [0.2, -0.97, 0.1, -0.05, -1, 0.1] }],
    [3.6, { x: 0.11, z: -0.06, h: 0.53, tourne: 86, regard: 88, bG: [-0.55, -0.83, 0.1, -0.6, -0.78, 0.3], bD: [0.25, -0.95, 0, 0.2, -0.97, 0.1] }],
    [3.75, { x: 0.16, z: -0.04, h: 0.5, tourne: 80, regard: 88, inclineBuste: 4, bG: [-0.75, -0.65, 0.2, -0.7, -0.6, 0.4], bD: [0.7, -0.7, 0, 0.7, -0.68, 0.1] }],
    [3.88, { x: 0.19, z: -0.05, h: 0.5, tete: -13, bG: [-0.95, -0.15, 0.2, -0.93, 0.12, 0.3], bD: [0.92, -0.32, 0, 0.95, -0.12, 0.1] }],
    [3.9, { h: 0.505 }],
  ],
  G: [[0.3, 0.48, 0.1, -0.22], [1.27, 1.5, 0.2, -0.22], [1.86, 2.02, 0.08, -0.08], [2.08, 2.34, -0.25, 0.01], [3.26, 3.54, 0.16, -0.23, 0.14], [3.62, 3.82, 0.36, -0.24, 0.06]],
  D: [[0.5, 1.15, -0.12, 0.09, 0.1], [1.42, 1.58, 0, 0.15], [1.68, 1.84, 0, 0.25], [2.64, 2.8, 0.12, 0.11], [3.02, 3.16, 0.15, 0.07]],
};
const reussie = danser(instant.reussie, danse, [0.12, -0.45], [-0.15, -0.63]);
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
