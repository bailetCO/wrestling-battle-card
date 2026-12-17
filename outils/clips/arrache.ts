// L'arraché (bras-tête) relevé sur les vidéos de Corentin (lot 1, 16/12/2026) : profil IMG_7711, face IMG_1114.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts.
// Dans la réussie, la tête du défenseur est enfermée sous le bras droit de l'attaquant ; dans les trois autres vidéos, sous le
// gauche (côté caméra). En jeu, les 4 versions ont le même début : ces trois-là sont donc écrites comme sur leur vidéo, puis
// jouées en miroir (`autreCote`).
import type { PoseVideo } from '../../src/moteur/clips-releves';
import { autreCote, cle, corps, rond, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : les attentes sont raccourcies, la roulade est à la vitesse réelle.
export const instant = {
  reussie: table([[1.8, 0], [2.5, 0.45], [3.6, 0.8], [4.0, 1.0], [4.5, 1.35], [5.0, 1.7], [5.5, 2.0], [6.5, 2.4], [7.0, 2.8], [7.5, 3.25], [8.6, 4.35], [9.4, 5.1], [10.4, 6.0], [11.0, 6.7]]),
  bloquee: table([[1.2, 0], [5.2, 1.7], [5.4, 1.95], [7.0, 3.5], [7.8, 4.2], [8.2, 4.6]]),
  ecrasee: table([[1.2, 0], [5.2, 1.7], [5.5, 2.0], [7.3, 3.75], [7.8, 4.1], [8.8, 4.5], [9.8, 5.5], [10.4, 6.0]]),
  contree: table([[1.2, 0], [5.2, 1.7], [5.8, 2.05], [6.4, 2.5], [6.8, 2.85], [7.4, 3.4], [8.4, 4.4], [9.2, 5.0], [10.2, 5.8]]),
};
const R = instant.reussie, E = instant.ecrasee, K = instant.contree, B = instant.bloquee;

const garde = DJ.reussie[0];
const reussie: PoseVideo[] = [
  garde,
  // La saisie : sa main droite derrière la nuque, la gauche sur le poignet de l'autre.
  cle(R(2.5), corps(0.04, 0.42, { dos: 20, buste: 12, tete: -15, G: [2, -18, 0, 12], D: [34, 0, 0, 10], bG: [50, 75, 8], bD: [80, 100, 8] }),
    corps(-0.06, 0.98, { dos: 16, buste: 12, tete: 0, D: [20, -4, 0, 10], G: [0, -18, 0, 10], bG: [75, 90, 12], bD: [40, 70, 8] })),
  cle(R(3.6), corps(0.05, 0.42, { dos: 28, buste: 14, tete: -15, G: [4, -22, 0, 12], D: [36, -2, 0, 10], bG: [40, 60, 8], bD: [80, 105, 8] }),
    corps(-0.08, 0.98, { dos: 28, buste: 18, tete: 5, D: [22, -4, 0, 10], G: [-4, -22, 0, 10], bG: [70, 85, 14], bD: [35, 55, 8] })),
  // Il tire la tête vers le bas.
  cle(R(4.5), corps(0.06, 0.42, { dos: 40, buste: 22, tete: -5, G: [12, -22, 0, 12], D: [44, -12, 0, 12], bG: [35, 60, 8], bD: [60, 95, 15] }),
    corps(-0.12, 0.94, { dos: 55, buste: 28, tete: 10, D: [26, -8, 0, 10], G: [-12, -36, 5, 10], bG: [45, 60, 18], bD: [35, 55, 5] })),
  // La tête et le bras enfermés contre lui, sa tête posée sur le dos de l'autre.
  cle(R(5.0), corps(0.08, 0.44, { dos: 44, buste: 22, tete: 0, G: [18, -20, 0, 12], D: [46, -14, 0, 14], bG: [35, 100, 10], bD: [45, 110, 25] }),
    corps(-0.09, 0.9, { dos: 56, buste: 30, tete: 16, D: [24, -6, 0, 10], G: [-16, -36, 5, 10], bG: [45, 80, 10], bD: [20, 20, -5] })),
  cle(R(5.5), corps(0.08, 0.46, { dos: 44, buste: 22, tete: 0, G: [24, -18, 0, 12], D: [46, -14, 0, 14], bG: [35, 100, 10], bD: [40, 100, 20] }),
    corps(-0.08, 0.9, { dos: 56, buste: 30, tete: 18, D: [22, -4, 0, 10], G: [-16, -34, 5, 10], bG: [45, 80, 10], bD: [10, 15, -5] })),
  cle(R(6.5), corps(0.08, 0.5, { dos: 38, buste: 20, tete: 0, G: [32, -16, 0, 12], D: [50, -14, 0, 14], bG: [35, 100, 10], bD: [40, 100, 20] }),
    corps(-0.08, 0.9, { dos: 56, buste: 32, tete: 18, D: [22, -4, 0, 10], G: [-14, -32, 5, 10], bG: [45, 80, 10], bD: [10, 15, -5] })),
  // Il glisse ses hanches dessous et s'assoit.
  cle(R(7.0), corps(0.07, 0.56, { dos: 10, buste: 12, tete: 0, G: [74, -6, 0, 14], D: [78, -12, 0, 16], bG: [40, 115, 10], bD: [45, 110, 20] }),
    corps(-0.08, 0.88, { dos: 60, buste: 34, tete: 18, D: [20, -8, 0, 10], G: [-12, -32, 5, 10], bG: [45, 80, 10], bD: [10, 15, -5] })),
  cle(R(7.5), corps(0.06, 0.56, { dos: 0, buste: 22, tete: 8, tourne: -5, G: [118, -38, 0, 14], D: [120, -40, 0, 16], bG: [50, 125, 10], bD: [55, 120, 20] }),
    corps(-0.09, 0.84, { dos: 68, buste: 38, tete: 15, D: [10, -24, 10, 10], G: [-18, -42, 15, 10], bG: [45, 80, 10], bD: [0, 10, -5] })),
  // La roulade : le dos au tapis, l'autre culbute par-dessus (sa jambe gauche tendue, la droite pliée).
  cle(R(7.7), corps(0.06, 0.53, { dos: -38, buste: 18, tete: 8, tourne: -10, G: [146, -8, 0, 14], D: [148, -6, 0, 16], bG: [70, 130, 10], bD: [75, 130, 20] }),
    corps(-0.1, 0.68, { y: 0.47, dos: 84, buste: 38, tete: 5, tourne: -8, local: true, D: [70, 55, -10, 10], G: [32, 30, -20, 10], bG: [130, 20, 35], bD: [87, 10, 0] })),
  cle(R(7.9), corps(0.05, 0.5, { dos: -64, buste: 14, tete: 10, tourne: -14, G: [152, 28, 0, 14], D: [152, 30, 0, 16], bG: [80, 130, 10], bD: [85, 130, 20] }),
    corps(-0.1, 0.5, { y: 0.48, dos: 112, buste: 34, tete: 5, tourne: -12, local: true, D: [85, 70, -20, 10], G: [40, 20, -30, 10], bG: [130, 10, 40], bD: [76, 10, 0] })),
  cle(R(8.1), corps(0.04, 0.48, { dos: -84, buste: 6, tete: 10, tourne: -20, G: [146, 46, 0, 14], D: [148, 44, 0, 16], bG: [90, 130, 10], bD: [90, 130, 20] }),
    corps(-0.05, 0.22, { y: 0.45, dos: 156, buste: 30, tete: 5, tourne: -18, local: true, D: [112, 75, -20, 10], G: [84, 20, -30, 10], bG: [120, 10, 50], bD: [112, 10, 0] })),
  cle(R(8.2), corps(0.04, 0.48, { dos: -88, buste: 2, tete: 8, tourne: -21, G: [146, 48, 0, 14], D: [148, 46, 0, 16], bG: [90, 130, 10], bD: [90, 130, 20] }),
    corps(0.03, 0.07, { y: 0.36, dos: 192, buste: 26, tete: 5, tourne: -20, local: true, D: [122, 60, -20, 10], G: [100, 25, -30, 10], bG: [110, 10, 60], bD: [140, 10, 0] })),
  cle(R(8.3), corps(0.04, 0.48, { dos: -90, buste: 0, tete: 5, tourne: -22, G: [144, 50, 0, 14], D: [146, 48, 0, 16], bG: [90, 130, 10], bD: [90, 130, 20] }),
    corps(0.1, -0.03, { y: 0.25, dos: 226, buste: 18, tete: 5, tourne: -21, local: true, D: [110, 45, -20, 10], G: [98, 30, -30, 12], bG: [100, 10, 70], bD: [150, 10, 0] })),
  // Le rouge retombe sur le dos, tête contre tête.
  cle(R(8.5), corps(0.04, 0.51, { dos: -90, buste: 0, tete: 5, tourne: -22, G: [138, 54, 0, 14], D: [136, 54, 0, 16], bG: [90, 130, 10], bD: [90, 130, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [52, 30, -20, 12], G: [45, 25, -20, 14], bG: [85, 10, 80], bD: [138, 10, 0] })),
  cle(R(8.7), corps(0.03, 0.5, { dos: -88, buste: 0, tete: 5, tourne: -23, roule: -30, local: true, G: [35, 50, 0, 8], D: [25, 35, 10, 8], bG: [90, 50, 10], bD: [90, 50, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [14, 18, -10, 12], G: [12, 16, -10, 14], bG: [80, 10, 80], bD: [140, 10, 5] })),
  // Sans lâcher, il se retourne sur lui, à plat ventre, puis à genoux.
  cle(R(8.9), corps(0.0, 0.44, { dos: -80, buste: 5, tete: -10, tourne: -26, roule: -105, local: true, G: [8, 18, 0, 0], D: [5, 14, 10, 0], bG: [100, 40, 10], bD: [80, 40, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [20, 25, -10, 12], G: [14, 22, -10, 14], bG: [60, 10, 70], bD: [155, 10, 5] })),
  cle(R(9.1), corps(-0.04, 0.36, { dos: -72, buste: 8, tete: -15, tourne: -30, roule: -172, local: true, G: [0, 30, 20, 12], D: [4, 50, 20, 14], bG: [100, 30, 10], bD: [90, 40, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [28, 40, -5, 12], G: [18, 28, -5, 14], bG: [50, 20, 60], bD: [165, 15, 15] })),
  cle(R(9.4), corps(-0.1, 0.32, { dos: -84, buste: 6, tete: -15, tourne: -44, roule: -180, local: true, G: [76, 84, 40, 14], D: [94, 100, 40, 14], bG: [90, 30, 10], bD: [80, 40, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [34, 55, 0, 12], G: [22, 35, 0, 14], bG: [40, 30, 50], bD: [160, 15, 20] })),
  // Il tourne autour de la tête et finit en travers, poitrine sur poitrine.
  cle(R(9.7), corps(-0.17, 0.24, { dos: -82, buste: 8, tete: -15, tourne: -64, roule: -180, local: true, G: [86, 95, 40, 14], D: [94, 100, 40, 14], bG: [90, 30, 10], bD: [80, 40, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [36, 60, 0, 12], G: [24, 40, 0, 14], bG: [60, 15, 60], bD: [130, 20, 25] })),
  cle(R(10.0), corps(-0.2, 0.12, { dos: -80, buste: 10, tete: -15, tourne: -84, roule: -180, local: true, G: [100, 114, 40, 14], D: [100, 114, 40, 14], bG: [80, 30, 10], bD: [80, 40, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [38, 62, 0, 12], G: [26, 44, 0, 14], bG: [60, 30, 50], bD: [100, 30, 10] })),
  cle(R(10.4), corps(-0.17, -0.09, { dos: -82, buste: 12, tete: -20, tourne: -110, roule: -180, local: true, G: [116, 132, 40, 18], D: [116, 132, 40, 18], bG: [80, 30, 10], bD: [80, 40, 20] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [40, 65, 0, 12], G: [26, 46, 0, 14], bG: [60, 60, 20], bD: [80, 30, 10] })),
  // Il se redresse à côté de lui, un pied posé, et lui garde le bras.
  cle(R(11.0), corps(-0.2, -0.04, { dos: -30, buste: 22, tete: 5, tourne: -110, roule: -180, local: true, G: [28, 100, 40, 12], D: [122, 106, 0, 18], bG: [60, 40, 10], bD: [60, 50, 10] }),
    corps(0.16, -0.15, { dos: 270, buste: 0, tete: 5, tourne: -22, local: true, D: [40, 65, 0, 12], G: [26, 46, 0, 14], bG: [60, 60, 20], bD: [80, 30, 10] })),
];

// Les bras du rouge autour de la taille ; les mains du blanc sur ses poignets ; une main du blanc en appui sur sa cuisse.
const taille = { bG: [-28, 56, -10], bD: [-28, 56, -10] }, serre = { bG: [-45, 50, 0], bD: [-45, 50, 0] }, appui = [-55, -5, 0];

// Bloquée (écrite comme sur la vidéo, puis en miroir) : il pose le pied droit loin devant, très bas, sort la tête sous le bras en
// se tournant vers l'attaquant, passe dans son dos et s'écarte ; l'attaquant se retourne : les deux en garde, places échangées.
const bloquee: PoseVideo[] = [
  cle(B(5.4), corps(-0.08, 0.46, { dos: 44, buste: 22, G: [40, -12, 0, 12], D: [12, -22, 0, 14], bG: [45, 110, 25], bD: [-20, 40, 0] }),
    corps(0.12, 0.86, { dos: 54, buste: 28, tete: 14, tourne: 5, G: [5, -45, 15, 10], D: [45, -15, 0, 12], bG: [20, 25, 0], bD: [40, 90, 12] })),
  cle(B(5.55), corps(-0.08, 0.46, { dos: 46, buste: 22, G: [38, -12, 0, 12], D: [12, -22, 0, 14], bG: [45, 85, 50], bD: appui }),
    corps(0.18, 0.78, { dos: 42, buste: 24, tete: 14, tourne: 18, G: [-5, -70, 30, 12], D: [80, 2, 0, 15], bG: [30, 50, 5], bD: [50, 95, 15] })),
  cle(B(5.7), corps(-0.08, 0.47, { dos: 46, buste: 22, G: [36, -12, 0, 12], D: [12, -22, 0, 14], bG: [40, 60, 65], bD: appui }),
    corps(0.22, 0.71, { dos: 32, buste: 18, tete: 12, tourne: 45, G: [-10, -82, 50, 15], D: [92, -6, 0, 15], bG: [50, 70, 5], bD: [50, 90, 10] })),
  cle(B(5.9), corps(-0.08, 0.47, { dos: 47, buste: 22, G: [36, -12, 0, 12], D: [12, -22, 0, 14], bG: [10, 20, 70], bD: appui }),
    corps(0.28, 0.6, { dos: 28, buste: 18, tete: 10, tourne: 76, G: [10, -70, 30, 35], D: [82, -14, 0, 28], bG: [60, 80, 5], bD: [60, 85, 5] })),
  cle(B(6.1), corps(-0.08, 0.48, { dos: 47, buste: 22, G: [36, -12, 0, 12], D: [12, -22, 0, 14], bG: [-40, -30, 68], bD: appui }),
    corps(0.29, 0.45, { dos: 34, buste: 18, tete: 5, tourne: 98, G: [45, -32, 5, 28], D: [58, -32, 5, 22], bG: [60, 80, 5], bD: [60, 80, 5] })),
  cle(B(6.4), corps(-0.08, 0.5, { dos: 44, buste: 20, G: [32, -10, 0, 12], D: [10, -22, 0, 14], bG: [-40, -10, 50], bD: appui }),
    corps(0.27, 0.24, { dos: 34, buste: 16, tete: -5, tourne: 132, G: [44, -18, 0, 18], D: [30, -38, 5, 20], bG: [65, 85, 8], bD: [60, 80, 8] })),
  cle(B(6.6), corps(-0.07, 0.54, { dos: 30, buste: 14, tete: -5, tourne: 8, G: [26, -8, 0, 12], D: [6, -22, 0, 14], bG: [-10, 25, 25], bD: [-10, 40, 8] }),
    corps(0.25, 0.05, { dos: 28, buste: 14, tete: -15, tourne: 152, G: [44, -10, 0, 14], D: [16, -40, 5, 18], bG: [75, 88, 10], bD: [75, 88, 10] })),
  cle(B(6.8), corps(-0.05, 0.6, { dos: 14, buste: 10, tete: -5, tourne: 38, G: [24, -10, 0, 12], D: [10, -20, 0, 14], bG: [10, 60, 12], bD: [30, 80, 10] }),
    corps(0.2, -0.08, { dos: 24, buste: 14, tete: -22, tourne: 163, G: [42, -4, 0, 12], D: [6, -36, 0, 14], bG: [60, 88, 8], bD: [60, 88, 8] })),
  cle(B(7.05), corps(-0.03, 0.64, { dos: 14, buste: 12, tete: -10, tourne: 88, G: [30, -18, 0, 14], D: [28, -16, 0, 14], bG: [25, 80, 10], bD: [25, 80, 10] }),
    corps(0.13, -0.19, { dos: 24, buste: 14, tete: -24, tourne: 171, G: [38, -4, 0, 12], D: [2, -36, 0, 12], bG: [50, 90, 8], bD: [50, 90, 8] })),
  cle(B(7.35), corps(-0.01, 0.65, { dos: 24, buste: 14, tete: -22, tourne: 138, G: [18, -32, 0, 12], D: [46, -6, 0, 12], bG: [35, 90, 5], bD: [35, 90, 5] }),
    corps(0.06, -0.29, { dos: 24, buste: 14, tete: -27, tourne: 176, G: [36, -2, 0, 10], D: [-2, -38, 0, 10], bG: [42, 90, 5], bD: [42, 90, 5] })),
  ...[7.8, 8.2].map((v) => cle(B(v), corps(0, 0.64, { dos: 32, buste: 16, tete: -32, tourne: 180, G: [14, -42, 0, 10], D: [58, -6, 0, 10], bG: [48, 92, 5], bD: [44, 88, 5] }),
    corps(0, -0.38, { dos: 26, buste: 14, tete: -30, tourne: 180, D: [0, -40, 0, 10], G: [40, -4, 0, 10], bG: [46, 90, 5], bD: [42, 86, 5] }))),
].map(autreCote);

// Écrasée (idem, en miroir) : même sortie, mais il garde les bras autour de la taille, finit le tour dans son dos, le fait
// tomber sur les mains et l'écrase à plat ventre, couché sur lui.
const ecrasee: PoseVideo[] = [
  cle(E(5.5), corps(-0.08, 0.47, { dos: 46, buste: 22, G: [38, -12, 0, 12], D: [12, -22, 0, 14], bG: [45, 110, 25], bD: [-20, 40, 0] }),
    corps(0.14, 0.84, { dos: 50, buste: 26, tete: 14, tourne: 8, G: [-8, -56, 18, 10], D: [56, -8, 0, 12], bG: [20, 25, 0], bD: [40, 90, 12] })),
  cle(E(5.7), corps(-0.08, 0.48, { dos: 47, buste: 22, G: [36, -12, 0, 12], D: [12, -22, 0, 14], bG: [45, 85, 50], bD: appui }),
    corps(0.21, 0.75, { dos: 36, buste: 22, tete: 14, tourne: 28, G: [-18, -78, 40, 12], D: [88, 2, 0, 15], bG: [40, 60, 5], bD: [50, 95, 12] })),
  cle(E(5.85), corps(-0.08, 0.49, { dos: 48, buste: 22, G: [36, -12, 0, 12], D: [12, -22, 0, 14], bG: [40, 60, 65], bD: appui }),
    corps(0.25, 0.67, { dos: 32, buste: 18, tete: 12, tourne: 52, G: [-8, -80, 45, 24], D: [92, -8, 0, 18], bG: [50, 70, 5], bD: [55, 90, 10] })),
  cle(E(6.0), corps(-0.08, 0.51, { dos: 48, buste: 22, G: [34, -12, 0, 12], D: [10, -24, 0, 14], bG: [10, 20, 70], bD: appui }),
    corps(0.29, 0.56, { dos: 34, buste: 18, tete: 8, tourne: 82, G: [14, -66, 25, 36], D: [78, -18, 0, 20], bG: [60, 80, 5], bD: [60, 85, 5] })),
  cle(E(6.2), corps(-0.08, 0.56, { dos: 48, buste: 20, G: [42, -6, 0, 12], D: [4, -30, 5, 14], bG: [-40, -30, 68], bD: appui }),
    corps(0.31, 0.42, { dos: 42, buste: 18, tete: 5, tourne: 110, G: [48, -26, 0, 22], D: [52, -36, 5, 20], bG: [60, 82, 5], bD: [60, 82, 5] })),
  cle(E(6.4), corps(-0.08, 0.6, { dos: 48, buste: 20, G: [34, -10, 0, 14], D: [14, -22, 0, 16], bG: [-55, -35, 55], bD: appui }),
    corps(0.25, 0.36, { dos: 42, buste: 18, tete: 0, tourne: 136, G: [54, -18, 0, 16], D: [24, -46, 10, 18], ...taille })),
  cle(E(6.6), corps(-0.08, 0.61, { dos: 46, buste: 18, G: [30, -14, 0, 16], D: [22, -16, 0, 18], bG: [-60, 0, 30], bD: appui }),
    corps(0.08, 0.36, { dos: 38, buste: 16, tete: -5, tourne: 164, G: [40, -24, 0, 16], D: [34, -34, 5, 16], ...taille })),
  cle(E(6.8), corps(-0.08, 0.6, { dos: 45, buste: 16, tourne: 8, G: [28, -16, 0, 16], D: [26, -14, 0, 18], ...serre }),
    corps(-0.09, 0.38, { dos: 38, buste: 16, tete: -5, tourne: 188, G: [48, -14, 0, 16], D: [16, -42, 5, 16], ...taille })),
  cle(E(7.0), corps(-0.07, 0.58, { dos: 45, buste: 16, tourne: 28, G: [30, -16, 0, 18], D: [30, -16, 0, 18], ...serre }),
    corps(-0.18, 0.4, { dos: 38, buste: 16, tete: -5, tourne: 210, G: [34, -28, 5, 16], D: [40, -22, 0, 16], ...taille })),
  cle(E(7.3), corps(-0.05, 0.57, { dos: 46, buste: 18, tourne: 55, G: [40, -22, 0, 18], D: [36, -22, 0, 18], ...serre }),
    corps(-0.21, 0.47, { dos: 38, buste: 16, tete: -5, tourne: 237, G: [52, -18, 0, 16], D: [18, -46, 10, 16], ...taille })),
  cle(E(7.8), corps(-0.04, 0.57, { dos: 48, buste: 20, tourne: 78, G: [48, -24, 0, 18], D: [46, -26, 0, 18], ...serre }),
    corps(-0.23, 0.54, { dos: 38, buste: 18, tete: -5, tourne: 260, G: [58, -20, 0, 16], D: [14, -50, 10, 18], ...taille })),
  // Il le pousse vers l'avant : les mains, puis la poitrine au tapis.
  cle(E(8.8), corps(-0.03, 0.59, { dos: 54, buste: 22, tourne: 78, G: [56, -26, 0, 18], D: [56, -34, 5, 18], ...serre }),
    corps(-0.22, 0.56, { dos: 42, buste: 18, tete: -5, tourne: 260, G: [64, -24, 0, 16], D: [14, -54, 15, 18], ...taille })),
  cle(E(9.0), corps(0.0, 0.66, { dos: 68, buste: 18, tete: -10, tourne: 75, G: [50, -42, 10, 18], D: [40, -70, 30, 16], bG: [30, 35, 10], bD: [30, 35, 10] }),
    corps(-0.21, 0.61, { dos: 52, buste: 16, tete: -5, tourne: 257, G: [66, -36, 10, 16], D: [4, -60, 20, 18], ...taille })),
  cle(E(9.2), corps(0.04, 0.74, { dos: 82, buste: 10, tete: -15, tourne: 70, G: [25, -70, 40, 18], D: [10, -85, 50, 14], bG: [35, 45, 15], bD: [35, 45, 15] }),
    corps(-0.16, 0.66, { dos: 64, buste: 14, tete: 0, tourne: 251, G: [44, -60, 25, 16], D: [-15, -64, 30, 18], bG: [-24, 44, -8], bD: [-24, 44, -8] })),
  cle(E(9.45), corps(0.08, 0.82, { dos: 94, buste: 2, tete: -20, tourne: 64, local: true, G: [60, 78, 30, 20], D: [40, 45, 30, 12], bG: [60, 80, 65], bD: [60, 80, 65] }),
    corps(-0.08, 0.72, { y: 0.36, dos: 76, buste: 12, tete: 5, tourne: 242, G: [5, -66, 35, 18], D: [-40, -62, 35, 18], bG: [30, 70, 12], bD: [30, 70, 12] })),
  ...[9.8, 10.4].map((v) => cle(E(v), corps(0.1, 0.84, { dos: 96, buste: 0, tete: -22, tourne: 60, local: true, G: [38, 55, 30, 28], D: [6, 12, 30, 10], bG: [40, 95, 75], bD: [40, 95, 75] }),
    corps(-0.03, 0.73, { dos: 86, buste: 6, tete: 8, tourne: 232, G: [-38, -82, 45, 22], D: [-66, -76, 35, 18], bG: [30, 70, 20], bD: [30, 70, 20] }))),
].map(autreCote);

// Contrée (idem, en miroir) : l'attaquant se redresse, le défenseur plonge sous lui, lui prend les deux cuisses, le soulève,
// le renverse sur le côté (il se rattrape d'une main) et finit sur lui.
const enlace = { bG: [-32, 80, 64], bD: [22, 34, -26] }; // les deux bras derrière les cuisses : l'un passe par l'extérieur
const contree: PoseVideo[] = [
  cle(K(5.8), corps(-0.08, 0.54, { dos: 42, buste: 20, G: [46, -8, 0, 12], D: [2, -28, 5, 14], bG: [45, 110, 25], bD: [35, 95, 10] }),
    corps(0.1, 0.94, { dos: 56, buste: 28, tete: 12, G: [-8, -30, 5, 10], D: [26, -4, 0, 10], bG: [20, 25, 0], bD: [45, 80, 10] })),
  cle(K(6.4), corps(-0.08, 0.68, { dos: 10, buste: 12, tete: -5, G: [38, 0, 0, 12], D: [8, -14, 0, 14], bG: [40, 120, 25], bD: [40, 110, 10] }),
    corps(0.1, 1.01, { dos: 54, buste: 24, tete: 5, G: [-18, -36, 5, 10], D: [36, -2, 0, 10], bG: [25, 45, 10], bD: [45, 80, 15] })),
  cle(K(6.8), corps(-0.07, 0.72, { dos: -4, buste: 4, tete: 0, G: [24, 0, 0, 12], D: [4, -14, 0, 14], bG: [30, 80, 25], bD: [30, 80, 20] }),
    corps(0.07, 1.06, { dos: 44, buste: 16, tete: 0, G: [-30, -68, 25, 12], D: [80, -2, 0, 14], ...enlace })),
  cle(K(7.1), corps(-0.06, 0.73, { dos: -4, buste: 6, tete: 5, G: [22, 0, 0, 12], D: [6, -16, 0, 14], bG: [30, 60, 25], bD: [30, 60, 25] }),
    corps(0.07, 1.05, { dos: 46, buste: 14, tete: 0, G: [-34, -72, 25, 12], D: [84, -2, 0, 14], ...enlace })),
  cle(K(7.4), corps(-0.05, 0.73, { y: 0.57, dos: -14, buste: 6, tete: 5, roule: 6, G: [22, 5, 10, 12], D: [8, -10, 20, 14], bG: [40, 60, 25], bD: [40, 60, 25] }),
    corps(0.08, 1.03, { dos: 42, buste: 14, tete: -5, G: [-36, -60, 15, 12], D: [72, -6, 0, 14], ...enlace })),
  // Il le soulève et le renverse : la main au tapis d'abord, puis l'épaule, puis le dos.
  cle(K(7.6), corps(-0.04, 0.72, { y: 0.53, dos: -40, buste: 8, tete: 5, tourne: -12, roule: 28, local: true, G: [25, 25, -20, 12], D: [20, 30, -20, 14], bG: [0, 5, 60], bD: [70, 50, 20] }),
    corps(0.09, 1.0, { dos: 36, buste: 12, tete: -5, tourne: -3, G: [-24, -40, 8, 12], D: [48, -8, 0, 14], bG: [25, 65, 8], bD: [25, 65, 8] })),
  cle(K(7.7), corps(-0.02, 0.7, { y: 0.46, dos: -68, buste: 8, tete: 0, tourne: -24, roule: 56, local: true, G: [35, 30, -25, 12], D: [35, 30, -25, 14], bG: [0, 5, 85], bD: [80, 50, 20] }),
    corps(0.1, 0.98, { dos: 42, buste: 14, tete: -5, tourne: -5, G: [-18, -42, 8, 12], D: [54, -12, 0, 14], bG: [25, 65, 8], bD: [25, 65, 8] })),
  cle(K(7.8), corps(0.0, 0.67, { y: 0.36, dos: -88, buste: 6, tete: -5, tourne: -34, roule: 74, local: true, G: [45, 35, -25, 12], D: [50, 30, -25, 16], bG: [0, 5, 95], bD: [85, 50, 20] }),
    corps(0.12, 0.96, { dos: 48, buste: 16, tete: -5, tourne: -8, G: [-12, -44, 8, 14], D: [60, -16, 0, 14], bG: [25, 60, 8], bD: [25, 60, 8] })),
  cle(K(7.9), corps(0.0, 0.64, { y: 0.24, dos: -92, buste: 4, tete: 0, tourne: -38, roule: 60, local: true, G: [50, 45, -25, 14], D: [65, 30, -25, 18], bG: [5, 10, 95], bD: [85, 45, 25] }),
    corps(0.13, 0.94, { dos: 54, buste: 18, tete: 0, tourne: -10, G: [-6, -50, 10, 14], D: [66, -18, 0, 14], bG: [20, 50, 8], bD: [20, 50, 8] })),
  cle(K(8.05), corps(0.0, 0.62, { dos: -90, buste: 0, tete: 12, tourne: -40, roule: 30, local: true, G: [42, 60, -20, 18], D: [75, 25, -20, 20], bG: [50, 50, 90], bD: [100, 30, 45] }),
    corps(0.13, 0.91, { dos: 58, buste: 20, tete: 0, tourne: -12, G: [0, -55, 15, 14], D: [78, -18, 0, 14], bG: [20, 45, 8], bD: [20, 45, 8] })),
  cle(K(8.4), corps(-0.01, 0.6, { dos: -90, buste: 0, tete: 12, tourne: -36, roule: 4, local: true, G: [38, 70, -10, 22], D: [70, 26, -20, 28], bG: [70, 10, 80], bD: [80, 10, 80] }),
    corps(0.11, 0.87, { dos: 62, buste: 20, tete: -5, tourne: -16, G: [6, -60, 15, 14], D: [92, -22, 0, 14], bG: [20, 45, 8], bD: [20, 45, 8] })),
  // Il avance sur lui, une main sur sa poitrine, l'autre bras sous la jambe.
  cle(K(9.2), corps(-0.01, 0.6, { dos: -90, buste: 0, tete: 10, tourne: -34, local: true, G: [38, 75, -10, 22], D: [60, 30, -20, 34], bG: [72, 8, 85], bD: [72, 8, 85] }),
    corps(0.1, 0.79, { dos: 62, buste: 24, tete: -15, tourne: -20, G: [8, -66, 15, 14], D: [94, -24, 0, 14], bG: [25, 45, 8], bD: [25, 45, 8] })),
  ...[9.7, 10.2].map((v) => cle(K(v), corps(-0.01, 0.6, { dos: -90, buste: 0, tete: 10, tourne: -34, local: true, G: [38, 75, -10, 22], D: [v > 10 ? 46 : 52, 30, -20, 36], bG: [72, 8, 85], bD: [72, 8, 85] }),
    corps(0.08, 0.74, { dos: 62, buste: 24, tete: -16, tourne: -22, G: [10, -66, 15, 14], D: [92, -24, 0, 14], bG: [25, 45, 8], bD: [25, 45, 8] }))),
].map(autreCote);

type V = keyof typeof instant;
const TOUTES: V[] = ['reussie', 'bloquee', 'ecrasee', 'contree'];
/** Une main posée, en secondes de clip : la suivante commence avant la fin de la précédente, la main glisse sans lâcher. */
const tient = (versions: V[], qui: Main['qui'], main: Main['main'], cible: string, part: number, de: number, a: number, leve = 0, fondu = 0.2): Main =>
  ({ qui, main, cible, part, de: rond(de), a: rond(a), fondu, ...(leve ? { leve } : {}), versions });
export const mains: Main[] = [
  // Au départ (toutes les versions) : la main droite derrière la nuque, la gauche tient le bras droit ; l'autre lui tient le bras.
  tient(TOUTES, 'attaquant', 'Gauche', 'avantBrasDroit', 0.6, R(2.3), 1.5),
  tient(TOUTES, 'attaquant', 'Droit', 'tete', 0.6, R(2.3), 1.5),
  // La tête et le bras enfermés : le bras droit par-dessus la nuque, la main gauche sous la poitrine. Il ne lâche pas.
  tient(TOUTES, 'attaquant', 'Droit', 'brasGauche', 0.15, 1.2, 1.95, 0, 0.3),
  tient(TOUTES, 'attaquant', 'Gauche', 'buste', 0.6, 1.2, 1.95, 0, 0.3),
  tient(['reussie'], 'attaquant', 'Droit', 'brasGauche', 0.15, 1.65, R(7.9)),
  tient(['reussie'], 'attaquant', 'Gauche', 'buste', 0.6, 1.65, R(9.0)),
  tient(TOUTES, 'defenseur', 'Gauche', 'brasDroit', 0.6, R(2.2), 1.4),
  tient(TOUTES, 'defenseur', 'Gauche', 'bassin', 0, 1.1, 1.95, 0, 0.3),
  tient(TOUTES, 'defenseur', 'Droit', 'cuisseDroit', 0.75, 1.45, 1.95),
  tient(['reussie'], 'defenseur', 'Gauche', 'bassin', 0, 1.65, R(7.7)),
  tient(['reussie'], 'defenseur', 'Gauche', 'tapis', 0, R(7.5), R(9.9)),
  tient(['reussie'], 'defenseur', 'Gauche', 'cuisseGauche', 0.5, R(9.6), 9, 0.04, 0.3),
  tient(['reussie'], 'defenseur', 'Droit', 'brasDroit', 0.6, R(9.7), R(10.7), 0, 0.3),
  tient(['reussie'], 'defenseur', 'Droit', 'cuisseDroit', 0.8, R(10.4), 9, 0, 0.3),
  tient(['reussie'], 'defenseur', 'Droit', 'cuisseDroit', 0.75, 1.65, R(7.7)),
  tient(['reussie'], 'defenseur', 'Droit', 'bassin', 0.5, R(7.5), R(9.9), 0, 0.15),
  tient(['reussie'], 'attaquant', 'Droit', 'buste', 0.7, R(7.6), R(9.4)),
  tient(['reussie'], 'attaquant', 'Droit', 'epaules', 0.8, R(9.2), R(10.6), 0.03),
  tient(['reussie'], 'attaquant', 'Gauche', 'buste', 0.4, R(8.8), 9, 0, 0.3),
  tient(['reussie'], 'attaquant', 'Droit', 'avantBrasDroit', 0.5, R(10.4), 9, 0, 0.3),
  // Bloquée (côtés de la version en miroir) : le bras reste autour du cou, puis glisse sur son dos quand la tête sort ; l'autre
  // l'enlace un instant, puis s'écarte.
  tient(['bloquee'], 'attaquant', 'Droit', 'brasGauche', 0.15, 1.65, 2.05),
  tient(['bloquee'], 'attaquant', 'Droit', 'epaules', 0.6, 1.8, B(6.0)),
  tient(['bloquee'], 'attaquant', 'Droit', 'buste', 0.9, B(5.75), B(6.5)),
  tient(['bloquee'], 'attaquant', 'Gauche', 'buste', 0.6, 1.65, 2.2, 0, 0.25),
  tient(['bloquee'], 'defenseur', 'Gauche', 'bassin', 0, 1.65, B(5.75)),
  tient(['bloquee'], 'defenseur', 'Droit', 'cuisseDroit', 0.75, 1.65, B(5.6)),
  tient(['bloquee'], 'defenseur', 'Gauche', 'buste', 0.1, B(5.5), B(6.6)),
  tient(['bloquee'], 'defenseur', 'Droit', 'bassin', 0.7, B(5.4), B(6.6)),
  // Écrasée : pareil, puis les deux bras du rouge autour de la taille et les mains du blanc sur ses poignets.
  tient(['ecrasee'], 'attaquant', 'Droit', 'brasGauche', 0.15, 1.65, 2.1),
  tient(['ecrasee'], 'attaquant', 'Droit', 'epaules', 0.6, 1.85, E(6.1)),
  tient(['ecrasee'], 'attaquant', 'Droit', 'buste', 0.9, E(5.85), E(6.6)),
  tient(['ecrasee'], 'attaquant', 'Gauche', 'buste', 0.6, 1.65, 2.25, 0, 0.25),
  tient(['ecrasee'], 'attaquant', 'Gauche', 'avantBrasGauche', 0.8, E(6.9), E(9.0), 0, 0.3),
  tient(['ecrasee'], 'attaquant', 'Droit', 'avantBrasDroit', 0.8, E(6.9), E(9.0), 0, 0.3),
  tient(['ecrasee'], 'defenseur', 'Gauche', 'bassin', 0, 1.65, E(5.85)),
  tient(['ecrasee'], 'defenseur', 'Droit', 'cuisseDroit', 0.75, 1.65, E(5.75)),
  tient(['ecrasee'], 'defenseur', 'Gauche', 'buste', 0.1, E(5.6), E(6.5)),
  tient(['ecrasee'], 'defenseur', 'Gauche', 'bassin', 1, E(6.3), E(7.1)),
  tient(['ecrasee'], 'defenseur', 'Droit', 'bassin', 0.7, E(5.5), E(6.5)),
  tient(['ecrasee'], 'defenseur', 'Droit', 'bassin', 0, E(6.3), E(7.0)),
  tient(['ecrasee'], 'defenseur', 'Gauche', 'buste', 0.4, E(9.2), 9),
  tient(['ecrasee'], 'defenseur', 'Droit', 'buste', 0.4, E(9.2), 9),
  tient(['ecrasee'], 'attaquant', 'Gauche', 'tapis', 0, E(8.9), 9),
  tient(['ecrasee'], 'attaquant', 'Droit', 'tapis', 0, E(8.9), 9),
  // Contrée : les deux cuisses prises, il ne les lâche qu'au tapis ; le blanc se rattrape de la main droite.
  tient(['contree'], 'attaquant', 'Droit', 'brasGauche', 0.15, 1.65, K(6.5)),
  tient(['contree'], 'attaquant', 'Droit', 'epaules', 0.4, K(6.2), K(7.65), 0.02),
  tient(['contree'], 'attaquant', 'Droit', 'tapis', 0, K(7.48), 9),
  tient(['contree'], 'attaquant', 'Gauche', 'buste', 0.6, 1.65, K(6.5)),
  tient(['contree'], 'attaquant', 'Gauche', 'epaules', 0.9, K(6.2), K(8.1), 0.02),
  tient(['contree'], 'attaquant', 'Gauche', 'tapis', 0, K(8.0), 9),
  tient(['contree'], 'defenseur', 'Gauche', 'bassin', 0, 1.65, K(6.7)),
  tient(['contree'], 'defenseur', 'Droit', 'cuisseDroit', 0.75, 1.65, K(6.55)),
  tient(['contree'], 'defenseur', 'Droit', 'cuisseGauche', 0.4, K(7.4), K(8.5), 0, 0.2),
  tient(['contree'], 'defenseur', 'Gauche', 'cuisseDroit', 0.4, K(7.4), K(8.3), 0, 0.2),
  tient(['contree'], 'defenseur', 'Droit', 'cuisseGauche', 0.8, K(8.2), 9, 0, 0.3),
  tient(['contree'], 'defenseur', 'Gauche', 'buste', 0.4, K(8.1), 9, 0, 0.3),
];
export const branche = Math.round(R(5.0) * 100) / 100;
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'defenseur', contree: 'defenseur', ecrasee: 'defenseur' };
export const effets: Effets = { instants: { reussie: [1.55, 4.3], bloquee: [1.55], contree: [1.55, 4.1], ecrasee: [1.55, 5.25] }, vues: { reussie: [[3.6, 9, 1.25]], bloquee: [[3.1, 9, 1.12]] } };
export const poses = { reussie, bloquee, contree, ecrasee };
