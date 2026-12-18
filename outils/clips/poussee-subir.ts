// « Se faire pousser », un des six gestes de « Poussée hors du cercle » (lot 1, 16/12/2026) : profil IMG_7715, face IMG_1118.
// Ici c'est le défenseur (rouge) qui mène : il pousse la jambe loin derrière, l'attaquant recule à petits pas, puis les bras du
// rouge se tendent et l'envoient en arrière ; il se rattrape plus loin, en garde.
// Repères : releve.ts ; les pas et les états : `marche` (poussee-tirer.ts).
import { marche, type Lutteur } from './poussee-tirer';
import { mainsDeux, table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[0, 0], [0.5, 0.45], [1.0, 0.9], [1.8, 1.55], [2.0, 1.75], [2.6, 2.35], [3.2, 2.85], [3.5, 3.15]]) };
const attaquant: Lutteur = {
  corps: [
    [0.3, { x: 0.05, z: 0.28, h: 0.48, dos: 28, buste: 12, tete: -20, bG: [70, 86, 10], bD: [70, 86, 10] }],
    [0.6, { x: 0.07, z: 0.42, h: 0.46, dos: 40, bG: [60, 84, 8], bD: [60, 84, 8], mG: -40, mD: -40 }],
    // Il cède : le bassin recule, un pied après l'autre.
    [0.85, { z: 0.36, h: 0.46, dos: 42 }],
    [1.1, { z: 0.26, h: 0.46, dos: 38 }],
    [1.4, { z: 0.22, h: 0.45, dos: 40, tete: -15 }],
    [1.65, { z: 0.18, h: 0.45, dos: 38 }],
    [1.85, { z: 0.14, h: 0.45, dos: 32, tete: -18 }],
    [2.0, { z: 0.06, h: 0.46, dos: 22, tete: -10, bG: [45, 75, 14], bD: [45, 75, 14] }],
    // Éjecté : le buste part en arrière, les bras s'ouvrent.
    [2.15, { z: -0.07, h: 0.47, dos: 6, buste: 8, tete: 8, bG: [45, 65, 28], bD: [45, 65, 32], mG: 0, mD: 0 }],
    [2.35, { z: -0.24, h: 0.48, dos: -4, buste: 4, tete: 10, bG: [40, 62, 50], bD: [68, 82, 70] }],
    [2.6, { z: -0.34, h: 0.48, dos: 0, buste: 6, tete: 0, bG: [20, 50, 45], bD: [40, 60, 55] }],
    [2.85, { z: -0.35, h: 0.47, dos: 12, buste: 10, tete: -12, bG: [25, 70, 15], bD: [25, 70, 15] }],
    [3.2, { z: -0.31, h: 0.44, dos: 30, buste: 12, tete: -26, bG: [48, 82, 8], bD: [48, 82, 8] }],
    [3.5, {}],
  ],
  G: [[0.1, 0.45, 0.2, 0.12], [1.12, 1.35, 0.2, 0.02], [1.84, 2.02, 0.2, -0.2], [2.28, 2.5, 0.2, -0.6]],
  D: [[0.4, 0.65, -0.1, 0.58], [0.86, 1.08, -0.1, 0.3], [1.5, 1.74, -0.1, 0.22], [2.06, 2.26, -0.1, -0.14], [2.65, 2.9, -0.08, -0.18]],
};
const defenseur: Lutteur = {
  corps: [
    [0.3, { x: -0.04, z: 1.14, h: 0.49, dos: 20, buste: 12, tete: -15, bG: [65, 85, 10], bD: [65, 85, 10] }],
    [0.6, { x: -0.06, z: 1.01, h: 0.48, dos: 34, tete: -12, bG: [52, 78, 25], bD: [52, 78, 25], mG: -40, mD: -40 }],
    // Il pousse : tout le corps en ligne, de la jambe arrière aux mains.
    [0.85, { z: 0.97, h: 0.45, dos: 44, tete: -15 }],
    [1.1, { z: 0.88, h: 0.44, dos: 46 }],
    [1.4, { z: 0.85, h: 0.44, dos: 48 }],
    [1.65, { z: 0.8, h: 0.44, dos: 48 }],
    [1.85, { z: 0.74, h: 0.43, dos: 50, tete: -20 }],
    [2.0, { z: 0.67, h: 0.43, dos: 50, bG: [78, 95, 10], bD: [78, 95, 10] }],
    [2.15, { z: 0.63, h: 0.44, dos: 46, tete: -25, bG: [88, 92, 6], bD: [88, 92, 6], mG: 0, mD: 0 }],
    [2.35, { z: 0.62, h: 0.45, dos: 40, tete: -20, bG: [82, 88, 6], bD: [82, 88, 6] }],
    [2.6, { z: 0.66, h: 0.46, dos: 28, bG: [40, 55, 8], bD: [40, 55, 8] }],
    [2.9, { z: 0.69, h: 0.48, dos: 18, buste: 10, tete: -10, bG: [15, 45, 8], bD: [15, 45, 8] }],
    [3.2, { z: 0.69, h: 0.5, dos: 12, buste: 12, tete: -14, bG: [30, 78, 6], bD: [30, 78, 6] }],
    [3.5, {}],
  ],
  G: [[0.12, 0.38, -0.2, 1.26], [0.62, 0.86, -0.2, 1.16], [1.5, 1.75, -0.2, 0.98], [2.36, 2.6, -0.18, 0.84]],
  D: [[0.35, 0.6, 0.1, 0.92], [0.9, 1.12, 0.1, 0.7], [1.8, 2.02, 0.1, 0.52]],
};
const reussie = marche(instant.reussie, attaquant, defenseur);
const deux = mainsDeux(instant);
export const mains: Main[] = [
  ...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 0.35, 2.02, -0.02),
  // Il s'accroche à ses avant-bras, puis lâche.
  ...deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasGauche', 0.3, 1.88, 2.16),
  ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.6, 0.4, 1.95),
  ...deux('reussie', 'defenseur', 'buste', 'buste', 0.8, 1.9, 2.25),
];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'defenseur' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.04], [1.6, 9, 1.12]] } };
export const poses = { reussie };
