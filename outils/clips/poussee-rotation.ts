// « La rotation », un des six gestes de « Poussée hors du cercle » (lot 1, 16/12/2026) : profil IMG_7715, face IMG_1118.
// Parmi les rotations filmées, celle de 9,0 à 10,8 s du passage : la plus entière et la mieux cadrée. Les bras tenus, il fait un
// grand pas sur sa gauche (vers la caméra), tourne autour de l'autre et l'emmène ; ils ont échangé leurs places.
// Repères : releve.ts ; les pas et les états : `marche` (poussee-tirer.ts).
import { marche, type Lutteur } from './poussee-tirer';
import { mainsDeux, table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[7.9, 0], [8.6, 0.65], [9.0, 0.95], [10.4, 2.35], [10.8, 2.75], [11.2, 3.1]]) };
const attaquant: Lutteur = {
  corps: [
    [8.2, { x: 0.05, z: 0.27, h: 0.48, dos: 28, buste: 12, tete: -20, bG: [60, 82, 12], bD: [60, 82, 12], mG: -20, mD: -20 }],
    [8.6, { x: 0.07, z: 0.38, h: 0.47, dos: 38, bG: [62, 82, 8], bD: [62, 82, 8], mG: -40, mD: -40 }],
    [8.95, { x: 0.08, z: 0.39, h: 0.46, dos: 38 }],
    // Le grand pas vers la gauche, les hanches basses.
    [9.2, { x: 0.23, z: 0.43, h: 0.42, dos: 46, tete: -12, tourne: -28 }],
    [9.4, { x: 0.37, z: 0.52, h: 0.42, dos: 45, tete: -8, tourne: -54 }],
    // Il tourne autour de l'autre, le dos à la caméra.
    [9.6, { x: 0.5, z: 0.72, h: 0.43, dos: 42, tourne: -90 }],
    [9.8, { x: 0.44, z: 0.98, h: 0.43, dos: 41, tete: -12, tourne: -124 }],
    [10.0, { x: 0.28, z: 1.14, h: 0.44, dos: 40, tete: -18, tourne: -152 }],
    [10.2, { x: 0.15, z: 1.24, h: 0.46, dos: 38, tourne: -168 }],
    [10.45, { x: 0.04, z: 1.3, h: 0.46, dos: 36, tourne: -178 }],
    [10.8, { x: -0.04, z: 1.34, h: 0.47, dos: 33, tourne: -180 }],
    [11.2, {}],
  ],
  G: [[7.95, 8.35, 0.2, 0.08], [9.0, 9.22, 0.47, 0.7], [9.58, 9.82, 0.31, 1.22, 0.05], [10.02, 10.2, 0, 1.42], [10.46, 10.64, -0.18, 1.44]],
  D: [[8.3, 8.6, -0.11, 0.54], [9.24, 9.56, 0.6, 0.62, 0.05], [9.82, 10.02, 0.41, 0.99, 0.05], [10.22, 10.44, 0.12, 1.14]],
};
const defenseur: Lutteur = {
  corps: [
    [8.2, { x: -0.05, z: 1.1, h: 0.49, dos: 22, buste: 12, tete: -15, bG: [55, 80, 18], bD: [55, 80, 18], mG: -20, mD: -20 }],
    [8.6, { x: -0.06, z: 1.01, h: 0.47, dos: 36, bG: [50, 75, 25], bD: [50, 75, 25], mG: -40, mD: -40 }],
    [8.95, { z: 1.02, h: 0.47, dos: 38 }],
    // Emmené, il pivote sur le pied droit avec un petit retard ; sa jambe gauche fait le tour.
    [9.2, { x: -0.11, z: 0.97, h: 0.47, dos: 40, tourne: -16 }],
    [9.4, { x: -0.15, z: 0.87, h: 0.47, dos: 42, tourne: -44 }],
    [9.6, { x: -0.15, z: 0.76, h: 0.47, dos: 40, tourne: -82 }],
    [9.8, { x: -0.12, z: 0.64, h: 0.46, dos: 40, tourne: -118 }],
    [10.0, { x: -0.06, z: 0.57, h: 0.45, dos: 44, tourne: -146 }],
    [10.2, { x: -0.01, z: 0.57, h: 0.45, dos: 44, tourne: -164 }],
    [10.45, { x: 0.03, z: 0.62, h: 0.46, dos: 42, tourne: -176 }],
    [10.8, { x: 0.05, z: 0.68, h: 0.47, dos: 38, tourne: -180 }],
    [11.2, {}],
  ],
  G: [[8.05, 8.4, -0.2, 1.25], [9.3, 9.52, -0.34, 0.74, 0.12], [9.54, 9.78, 0.06, 0.38, 0.12], [10.62, 10.82, 0.18, 0.52]],
  D: [[8.4, 8.7, 0.05, 0.9], [9.74, 9.96, -0.17, 0.74, 0.05]],
};
const reussie = marche(instant.reussie, attaquant, defenseur);
const deux = mainsDeux(instant);
export const mains: Main[] = [
  ...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 8.2, 99, -0.02),
  ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.6, 8.25, 99),
];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.04]] } };
export const poses = { reussie };
