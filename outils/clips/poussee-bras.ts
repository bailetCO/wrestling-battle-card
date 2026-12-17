// « La tirade de bras », un des six gestes de « Poussée hors du cercle » (lot 1, 16/12/2026) : profil IMG_7715, face IMG_1118.
// Le rouge pousse ; il lui prend le bras droit à deux mains (poignet et biceps), le tire devant lui et le laisse passer : l'autre,
// emporté par sa poussée, file derrière lui. Il se retourne, en garde. Filmée deux fois : ici la première (1,4 à 4,6 s).
// Repères : releve.ts ; les pas et les états : `marche` (poussee-tirer.ts).
import { marche, type Lutteur } from './poussee-tirer';
import { mainsDeux, table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[1.0, 0], [1.6, 0.5], [2.3, 0.95], [4.4, 3.05], [4.8, 3.4]]) };
const attaquant: Lutteur = {
  corps: [
    [1.4, { x: 0.06, z: 0.28, h: 0.47, dos: 36, buste: 14, tete: -24, bG: [60, 90, 10], bD: [60, 90, 10], mG: -20, mD: -20 }],
    [1.8, { x: 0.08, z: 0.37, h: 0.46, dos: 46, bG: [58, 95, 12], bD: [58, 95, 12], mG: -40, mD: -40 }],
    [2.2, { z: 0.35, h: 0.46, dos: 42 }],
    // Il prend le bras et recule d'un pas.
    [2.45, { x: 0.1, z: 0.3, h: 0.45, dos: 38, bG: [55, 95, 5], bD: [60, 95, 0] }],
    [2.65, { x: 0.14, z: 0.24, h: 0.43, dos: 42, tourne: -14, bG: [45, 75, -5], bD: [55, 80, 0] }],
    // Il tire vers le bas, le buste plonge du côté du bras.
    [2.85, { x: 0.18, z: 0.18, h: 0.41, dos: 50, tourne: -24, tete: -18, bG: [35, 55, 0], bD: [75, 85, 12] }],
    [3.05, { x: 0.2, z: 0.17, h: 0.41, dos: 54, tourne: -30, bG: [8, 32, 12], bD: [65, 75, 40], mG: 0 }],
    // L'autre passe : il avance dans l'autre sens, côté caméra.
    [3.25, { x: 0.2, z: 0.25, h: 0.42, dos: 48, tourne: -38, bG: [0, 35, 12], bD: [28, 38, 70] }],
    [3.45, { x: 0.2, z: 0.45, h: 0.45, dos: 34, tourne: -46, bG: [15, 60, 12], bD: [5, 25, 45], mD: -20 }],
    [3.65, { x: 0.2, z: 0.69, h: 0.47, dos: 18, buste: 10, tete: -5, tourne: -72, bG: [20, 70, 12], bD: [0, 30, 25], mD: 0 }],
    // Il se retourne vers lui, en garde.
    [3.85, { x: 0.16, z: 0.9, h: 0.49, dos: 10, tourne: -108, bD: [20, 60, 15] }],
    [4.05, { x: 0.1, z: 1.06, h: 0.48, dos: 14, tete: -12, tourne: -142, bG: [25, 80, 8], bD: [25, 80, 8] }],
    [4.25, { x: 0.02, z: 1.16, h: 0.46, dos: 22, tete: -20, tourne: -168 }],
    [4.5, { x: 0, z: 1.19, h: 0.46, dos: 24, buste: 12, tete: -25, tourne: -180, bG: [32, 85, 5], bD: [32, 85, 5] }],
    [4.8, {}],
  ],
  G: [[1.05, 1.45, 0.22, 0.1], [2.36, 2.58, 0.24, -0.04], [3.06, 3.32, 0.33, 0.56], [3.56, 3.8, 0.28, 1.12], [4.02, 4.22, -0.1, 1.36], [4.4, 4.6, -0.12, 1.02]],
  D: [[1.45, 1.75, -0.1, 0.54], [2.56, 2.82, 0.06, 0.3], [3.33, 3.58, 0.15, 0.8], [3.8, 4.02, 0.16, 1.04], [4.22, 4.42, 0.1, 1.36]],
};
const defenseur: Lutteur = {
  corps: [
    [1.4, { x: -0.05, z: 1.1, h: 0.48, dos: 28, buste: 12, tete: -15, bG: [60, 82, 15], bD: [60, 82, 15], mG: -20, mD: -20 }],
    [1.8, { x: -0.06, z: 1.0, h: 0.46, dos: 44, bG: [55, 80, 22], bD: [55, 80, 22], mG: -40, mD: -40 }],
    // Il pousse fort, la jambe gauche loin derrière.
    [2.2, { z: 0.93, h: 0.44, dos: 50, tete: -20 }],
    [2.45, { z: 0.89, h: 0.44, dos: 50 }],
    // Le bras droit part, le corps suit : il trébuche vers l'avant et passe à côté.
    [2.65, { x: -0.1, z: 0.8, h: 0.45, dos: 50, tete: -10, tourne: 8, bG: [45, 70, 15], bD: [52, 62, -30], mD: 0 }],
    [2.85, { x: -0.14, z: 0.69, h: 0.46, dos: 54, tourne: 14, bG: [22, 48, 15], bD: [50, 56, -38], mG: -10 }],
    [3.05, { x: -0.16, z: 0.57, h: 0.46, dos: 60, tete: -5, tourne: 14, bG: [-25, 0, 15], bD: [48, 54, -36], mG: 0 }],
    [3.25, { x: -0.16, z: 0.45, h: 0.46, dos: 60, tourne: 8, bG: [-35, -10, 20], bD: [42, 50, -28] }],
    [3.45, { x: -0.16, z: 0.32, h: 0.47, dos: 56, tourne: -6, bG: [-15, 15, 20], bD: [30, 44, -8] }],
    [3.65, { x: -0.13, z: 0.2, h: 0.48, dos: 48, tourne: -36, bG: [5, 35, 20], bD: [10, 35, 10] }],
    // Il se retourne à son tour.
    [3.85, { x: -0.07, z: 0.1, h: 0.49, dos: 36, tete: -8, tourne: -78, bG: [20, 50, 15], bD: [15, 45, 12] }],
    [4.05, { x: 0, z: 0.04, h: 0.48, dos: 26, tourne: -122, bG: [25, 65, 10], bD: [25, 65, 10] }],
    [4.25, { x: 0.03, z: 0.02, h: 0.47, dos: 22, tete: -18, tourne: -156 }],
    [4.5, { x: 0.04, z: 0.03, h: 0.47, dos: 20, buste: 12, tete: -24, tourne: -180, bG: [30, 80, 5], bD: [30, 80, 5] }],
    [4.8, {}],
  ],
  G: [[1.1, 1.5, -0.2, 1.22], [2.5, 2.78, -0.24, 0.56, 0.07], [3.18, 3.4, -0.24, 0.1, 0.05], [3.66, 3.88, 0.02, -0.12], [4.28, 4.46, 0.16, -0.1]],
  D: [[1.5, 1.8, 0.08, 0.88], [2.84, 3.14, -0.1, 0.38, 0.07], [3.42, 3.64, -0.06, 0.2], [3.92, 4.14, -0.1, 0.16]],
};
const reussie = marche(instant.reussie, attaquant, defenseur);
const deux = mainsDeux(instant);
const une = (ms: Main[], main: Main['main']) => ms.filter((m) => m.main === main);
export const mains: Main[] = [
  // Au départ il contrôle les avant-bras ; l'autre pose ses mains sur ses épaules.
  ...une(deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 1.35, 2.5), 'Droit'),
  ...une(deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.5, 1.45, 2.62), 'Droit'),
  ...une(deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.5, 1.45, 2.85), 'Gauche'),
  // Les deux mains sur le bras droit : la gauche vers le poignet (elle lâche la première), la droite passée par-dessus le coude, jusqu'au passage.
  ...une(deux('reussie', 'attaquant', 'brasDroit', 'brasDroit', 0.7, 1.4, 2.5), 'Gauche'),
  ...une(deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.6, 2.36, 2.88), 'Gauche'),
  ...une(deux('reussie', 'attaquant', 'brasDroit', 'brasDroit', 0.85, 2.36, 3.4, 0.05), 'Droit'),
];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.04]] } };
export const poses = { reussie };
