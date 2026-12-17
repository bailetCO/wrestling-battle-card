// « Repousser l'adversaire », un des six gestes de « Poussée hors du cercle » (lot 1, 16/12/2026) : profil IMG_7715, face IMG_1118.
// Les mains sur les épaules, l'autre pousse fort, tout son poids devant ; il tend les bras d'un coup et le renvoie.
// Repères : releve.ts ; les pas et les états : `marche` (poussee-tirer.ts).
import { marche, type Lutteur } from './poussee-tirer';
import { mainsDeux, table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[2.9, 0], [3.4, 0.45], [3.8, 0.8], [4.2, 1.15], [5.4, 2.35], [5.8, 2.75]]) };
const attaquant: Lutteur = {
  corps: [
    [3.2, { x: 0.05, z: 0.27, h: 0.48, dos: 30, buste: 12, tete: -20, bG: [75, 90, 10], bD: [75, 90, 10] }],
    [3.6, { x: 0.07, z: 0.4, h: 0.47, dos: 38, bG: [70, 88, 10], bD: [70, 88, 10], mG: -35, mD: -35 }],
    [3.85, { z: 0.36, h: 0.46, dos: 38 }],
    // Il encaisse : les jambes plient, les bras plient.
    [4.15, { z: 0.32, h: 0.45, dos: 30, tete: -18, bG: [55, 110, 15], bD: [55, 110, 15] }],
    // Il repousse : jambe arrière tendue, bras tendus.
    [4.4, { z: 0.37, h: 0.48, dos: 26, buste: 12, tete: -15, bG: [88, 92, 8], bD: [88, 92, 8] }],
    [4.6, { z: 0.37, h: 0.48, dos: 18, buste: 8, tete: -10, bG: [112, 125, 8], bD: [112, 125, 8], mG: 0, mD: 0 }],
    [4.8, { z: 0.35, h: 0.48, dos: 8, buste: 8, bG: [120, 165, 12], bD: [120, 165, 12] }],
    // Retour en garde.
    [5.1, { z: 0.3, h: 0.47, dos: 10, bG: [45, 95, 12], bD: [45, 95, 12] }],
    [5.4, { z: 0.27, h: 0.47, dos: 18, buste: 12, tete: -22, bG: [32, 85, 6], bD: [32, 85, 6] }],
    [5.8, {}],
  ],
  G: [[3.0, 3.35, 0.2, 0.06], [5.12, 5.36, 0.18, 0.08]],
  D: [[3.3, 3.6, -0.11, 0.56], [4.82, 5.06, -0.09, 0.44]],
};
const defenseur: Lutteur = {
  corps: [
    [3.2, { x: -0.03, z: 1.18, h: 0.5, dos: 14, buste: 10, tete: -10, bG: [35, 70, 8], bD: [35, 70, 8] }],
    [3.6, { x: -0.06, z: 1.02, h: 0.48, dos: 30, buste: 12, tete: -10, bG: [55, 80, 25], bD: [55, 80, 25], mG: -40, mD: -40 }],
    // Il pousse de tout son poids, la jambe arrière loin derrière.
    [3.85, { z: 0.94, h: 0.45, dos: 44 }],
    [4.15, { z: 0.86, h: 0.43, dos: 50, tete: -15 }],
    // Renvoyé : les épaules partent d'abord, puis le bassin et les pieds ; les bras restent devant, vides.
    [4.35, { z: 0.95, h: 0.45, dos: 34, tete: -5, bG: [50, 68, 18], bD: [50, 68, 18] }],
    [4.5, { z: 1.1, h: 0.47, dos: 22, tete: 5, bG: [58, 74, 16], bD: [58, 74, 16], mG: -25, mD: -25 }],
    [4.65, { z: 1.22, h: 0.5, dos: 20, tete: 0, bG: [54, 68, 14], bD: [54, 68, 14] }],
    [4.85, { z: 1.34, h: 0.49, dos: 24, buste: 14, tete: -5, bG: [35, 60, 10], bD: [35, 60, 10], mG: 0, mD: 0 }],
    [5.1, { z: 1.39, h: 0.49, dos: 20, tete: -10, bG: [20, 50, 8], bD: [20, 50, 8] }],
    [5.4, { z: 1.4, h: 0.48, dos: 18, buste: 12, tete: -18, bG: [28, 75, 6], bD: [28, 75, 6] }],
    [5.8, {}],
  ],
  G: [[3.0, 3.35, -0.2, 1.3], [3.6, 3.85, -0.2, 1.16], [4.56, 4.8, -0.2, 1.62], [5.0, 5.2, -0.2, 1.5]],
  D: [[3.35, 3.65, 0.1, 0.96], [4.35, 4.58, 0.1, 1.26], [4.78, 5.0, 0.1, 1.28]],
};
const reussie = marche(instant.reussie, attaquant, defenseur);
const deux = mainsDeux(instant);
export const mains: Main[] = [
  ...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.25, 3.3, 4.52),
  ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.6, 3.45, 4.28),
  // Repoussé, ses mains glissent le long des bras de l'autre, puis lâchent.
  ...deux('reussie', 'defenseur', 'avantBrasDroit', 'avantBrasGauche', 0.3, 4.14, 4.5, -0.02),
];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.04], [1.2, 9, 1.14]] } };
export const poses = { reussie };
