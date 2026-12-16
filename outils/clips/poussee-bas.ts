// « Le tirage vers le bas », un des six gestes de « Poussée hors du cercle » (lot 1, 16/12/2026) : profil IMG_7715, face IMG_1118.
// Les mains derrière les bras de l'autre, il laisse tomber ses hanches et tire vers le bas en reculant : l'autre plonge, se
// rattrape d'un grand pas, la jambe arrière en l'air, et finit plié devant lui, presque front contre front.
// Repères : releve.ts ; les pas et les états : `marche` (poussee-tirer.ts).
import { marche, type Lutteur } from './poussee-tirer';
import { mainsDeux, table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[0.7, 0], [1.2, 0.45], [1.8, 0.9], [3.2, 2.3], [3.8, 2.8]]) };
const attaquant: Lutteur = {
  corps: [
    [0.9, { x: 0.05, z: 0.27, h: 0.48, dos: 26, buste: 12, tete: -18, bG: [64, 84, 12], bD: [64, 84, 12], mG: -20, mD: -20 }],
    [1.2, { x: 0.07, z: 0.39, h: 0.46, dos: 42, bG: [66, 84, 8], bD: [66, 84, 8], mG: -40, mD: -40 }],
    [1.75, { z: 0.38, h: 0.46, dos: 46 }],
    // Les hanches tombent et reculent, le buste plonge.
    [2.0, { z: 0.3, h: 0.43, dos: 60, tete: -12, bG: [75, 82, 10], bD: [75, 82, 10] }],
    [2.2, { z: 0.2, h: 0.36, dos: 72, tete: -14, bG: [58, 72, 10], bD: [58, 72, 10] }],
    // Accroupi, il tire encore, puis se relève en reculant.
    [2.4, { z: 0.1, h: 0.32, dos: 60, tete: -18, bG: [55, 80, 10], bD: [55, 80, 10] }],
    [2.6, { z: -0.02, h: 0.35, dos: 54, tete: -20, bG: [65, 85, 10], bD: [65, 85, 10] }],
    [2.8, { z: -0.13, h: 0.4, dos: 48 }],
    [3.0, { z: -0.19, h: 0.43, dos: 43, tete: -22, mG: -25, mD: -25, bG: [72, 86, 10], bD: [72, 86, 10] }],
    [3.25, { z: -0.22, h: 0.44, dos: 41 }],
    [3.8, { z: -0.22 }],
  ],
  G: [[0.75, 1.05, 0.2, 0.16], [1.8, 1.98, 0.23, 0.0], [2.56, 2.76, 0.22, -0.36]],
  D: [[1.05, 1.35, -0.11, 0.55], [1.94, 2.1, -0.12, 0.42], [2.34, 2.54, -0.12, 0.08], [2.8, 3.0, -0.1, -0.06]],
};
const defenseur: Lutteur = {
  corps: [
    [0.9, { x: -0.05, z: 1.12, h: 0.5, dos: 20, buste: 12, tete: -12, bG: [55, 80, 18], bD: [55, 80, 18], mG: -20, mD: -20 }],
    [1.2, { x: -0.06, z: 1.09, h: 0.49, dos: 32, bG: [52, 76, 25], bD: [52, 76, 25], mG: -40, mD: -40 }],
    [1.75, { z: 1.07, h: 0.49, dos: 34 }],
    // Les bras partent vers le bas, la tête et le dos suivent avec un petit retard.
    [2.0, { z: 1.05, h: 0.48, dos: 44, tete: -2 }],
    [2.2, { z: 0.97, h: 0.46, dos: 64, tete: 2, bG: [48, 62, 12], bD: [48, 62, 12] }],
    [2.4, { z: 0.85, h: 0.43, dos: 80, tete: -5, bG: [45, 62, 12], bD: [45, 62, 12] }],
    // Le grand pas du pied droit, la jambe gauche en l'air derrière.
    [2.6, { z: 0.69, h: 0.42, dos: 76, tete: -18, bG: [58, 72, 12], bD: [58, 72, 12] }],
    [2.8, { z: 0.58, h: 0.44, dos: 64, tete: -24, bG: [70, 82, 12], bD: [70, 82, 12] }],
    [3.0, { z: 0.49, h: 0.46, dos: 54, mG: -25, mD: -25, bG: [75, 88, 12], bD: [75, 88, 12] }],
    [3.25, { z: 0.47, h: 0.47, dos: 48, tete: -20 }],
    [3.8, { z: 0.46, dos: 46 }],
  ],
  G: [[0.8, 1.15, -0.2, 1.36], [1.9, 2.15, -0.2, 0.94], [2.46, 3.1, -0.19, 0.64, 0.18]],
  D: [[1.2, 1.5, 0.1, 1.04], [2.18, 2.48, 0.1, 0.52, 0.05]],
};
const reussie = marche(instant.reussie, attaquant, defenseur);
const deux = mainsDeux(instant);
export const mains: Main[] = [
  ...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 1.05, 99, -0.02),
  ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.6, 1.1, 99),
];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [1.45] }, vues: { reussie: [[-1, 9, 1.04]] } };
export const poses = { reussie };
