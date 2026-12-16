// Le tour de hanche relevé sur la vidéo de Corentin (lot 1, 16/12/2026) : profil IMG_7712 ; pas de vidéo de face.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts. Les places et les rotations sont déduites des pieds posés sur l'herbe et de ce qui cache quoi.
// Presque toutes les poses sont en angles comptés depuis le corps (`local`) : relues et resserrées après relecture (contacts, mains).
// Au sol, ils roulent vers la caméra sur la vidéo : les deux corps sont ramenés ensemble au milieu du tapis, pour rester à l'écran.
import type { PoseVideo } from '../../src/moteur/clips-releves';
import { cle, corps, mainsDeux, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : les attentes sont raccourcies, la projection est à la vitesse réelle.
export const instant = {
  reussie: table([[0, 0], [1.2, 0], [2.2, 0.35], [2.9, 0.7], [3.3, 0.9], [4.0, 1.2], [4.7, 1.55], [5.4, 2.2], [6.2, 2.7], [8.0, 4.5], [8.4, 4.9], [8.8, 5.3]]),
  // Bloquée : la prise dure, il lance l'entrée, l'autre se dégage et ils se séparent.
  bloquee: table([[3.2, 1.2], [3.4, 1.4], [3.6, 1.62], [4.4, 2.42], [4.8, 2.85], [5.2, 3.3]]),
  // Écrasée : l'entrée, une attente raccourcie, puis l'autre le contourne et l'emporte en arrière.
  ecrasee: table([[4.0, 1.2], [4.4, 1.6], [4.8, 2.0], [5.0, 2.15], [5.2, 2.35], [7.4, 4.55], [8.0, 5.1]]),
  // Contrée : l'entrée, il le ceinture, le soulève et se renverse en arrière avec lui.
  contree: table([[13.4, 1.2], [13.7, 1.5], [14.0, 1.8], [14.4, 2.1], [14.9, 2.45], [15.2, 2.75], [17.4, 4.95], [17.9, 5.4], [18.4, 5.85]]),
};
const R = instant.reussie, B = instant.bloquee, E = instant.ecrasee, K = instant.contree;

const garde = DJ.reussie[0];
const reussie: PoseVideo[] = [
  garde,
  // Le contact : une main sur la nuque, l'autre sur le bras.
  cle(R(2.2), corps(0.06, 0.39, { dos: 43, buste: 5, tete: -20, tourne: 4, G: [-3, -33, 0, 20], D: [34, 14, 0, 10], bG: [40, 112, 5], bD: [93, 117, 5] }),
    corps(-0.04, 0.99, { dos: 34, buste: 14, tete: -6, tourne: 13, roule: 2, G: [-10, -10, 0, 24], D: [29, 7, 0, 24], bG: [12, 140, 2], bD: [-2, 92, 33] })),
  // La main gauche passe sous le bras droit de l'autre.
  cle(R(2.9), corps(0.05, 0.48, { dos: 42, buste: -3, tete: -37, tourne: 9, roule: -2, G: [28, -44, 0, 28], D: [54, 19, 0, 19], bG: [42, 101, 6], bD: [84, 153, 17] }),
    corps(-0.12, 1, { dos: 31, buste: 17, tete: 2, tourne: 1, G: [-24, -25, 0, 23], D: [25, 23, 0, 25], bG: [12, 140, 2], bD: [3, 41, 17] })),
  cle(R(3.3), corps(0.04, 0.5, { dos: 35, buste: -9, tete: -36, tourne: 9, roule: -1, local: true, G: [51, 57, 0, 21], D: [72, 18, 0, 11], bG: [92, 50, -42], bD: [116, 149, -46] }),
    corps(-0.07, 0.99, { dos: 27, buste: 8, tete: -2, tourne: 5, roule: -1, local: true, G: [13, 0, 0, 16], D: [49, 3, 0, 15], bG: [60, 128, 2], bD: [105, 6, 50] })),
  // La tête et le bras sont pris, les mains jointes dans le dos.
  cle(R(4), corps(0, 0.49, { dos: 37, buste: -9, tete: -27, tourne: 9, roule: -1, local: true, G: [44, 38, 0, 21], D: [67, 11, 0, 6], bG: [81, 76, -43], bD: [86, 119, -39] }),
    corps(-0.03, 0.99, { dos: 31, buste: 4, tete: -9, roule: -1, local: true, G: [15, 2, 0, 18], D: [57, 3, 0, 15], bG: [86, 95, -43], bD: [91, 76, -6] })),
  // L'entrée : il pivote sur le pied droit, le gauche passe derrière.
  cle(R(4.7), corps(-0.07, 0.58, { dos: 19, buste: -3, tete: -13, tourne: 34, local: true, G: [44, 58, 0, 31], D: [71, 59, 0, 7], bG: [78, 50, -47], bD: [89, 145, -39] }),
    corps(-0.06, 1.02, { dos: 36, buste: -2, tete: -26, tourne: 2, roule: 1, local: true, G: [22, 5, 0, 18], D: [56, 1, 0, 17], bG: [86, 109, -50], bD: [94, 63, -5] })),
  cle(R(4.9), corps(-0.13, 0.65, { dos: -5, buste: 10, tete: 18, tourne: 61, local: true, G: [37, 101, 0, 32], D: [20, 68, 0, 3], bG: [80, 18, -45], bD: [81, 149, -34] }),
    corps(-0.04, 1.02, { dos: 35, buste: -6, tete: -28, tourne: 9, roule: 5, local: true, G: [32, 7, 0, 20], D: [54, 0, 0, 20], bG: [84, 125, -50], bD: [120, 5, -7] })),
  cle(R(5), corps(-0.05, 0.65, { dos: -10, buste: 11, tete: 22, tourne: 75, roule: -5, local: true, G: [27, 112, 0, 17], D: [-16, 42, 0, 6], bG: [80, 12, -50], bD: [81, 149, -4] }),
    corps(-0.05, 1.03, { dos: 35, buste: -12, tete: -34, tourne: 6, roule: 6, local: true, G: [35, 2, 0, 19], D: [55, 0, 0, 19], bG: [73, 105, -50], bD: [119, 0, 0] })),
  cle(R(5.2), corps(0, 0.64, { dos: 12, buste: 32, tete: -8, tourne: 136, roule: 9, local: true, G: [14, 54, 0, -3], D: [15, 31, 0, 5], bG: [-25, 0, -45], bD: [154, 149, 99] }),
    corps(-0.05, 0.96, { dos: 48, buste: -16, tete: -13, tourne: -5, roule: 9, local: true, G: [42, 3, 0, 13], D: [76, 18, 0, 10], bG: [110, 36, -50], bD: [92, 83, -42] })),
  // Dos tourné, les hanches sous celles de l'autre.
  cle(R(5.4), corps(0.01, 0.64, { dos: 29, buste: 22, tete: -10, tourne: 152, roule: -3, local: true, G: [15, 27, 0, 1], D: [56, 45, 0, 3], bG: [-24, 0, -41], bD: [156, 149, 99] }),
    corps(-0.03, 0.93, { dos: 47, buste: -11, tete: -3, tourne: -4, roule: 14, local: true, G: [42, 7, 0, 16], D: [75, 36, 0, 2], bG: [121, 18, -49], bD: [86, 94, -46] })),
  cle(R(5.8), corps(0.04, 0.66, { dos: 52, buste: 23, tete: -9, tourne: 170, roule: -13, local: true, G: [51, 20, 0, 8], D: [82, 46, 0, 0], bG: [-35, 49, -42], bD: [174, 149, 99] }),
    corps(0, 0.89, { dos: 46, buste: 3, tete: 5, tourne: -6, roule: 20, local: true, G: [43, 9, 0, 19], D: [63, 24, 0, -3], bG: [131, 18, -48], bD: [80, 92, -49] })),
  cle(R(6.2), corps(0.03, 0.67, { dos: 59, buste: 23, tete: -7, tourne: 187, roule: -16, local: true, G: [66, 39, 0, 14], D: [94, 58, 0, -1], bG: [-35, 41, -41], bD: [171, 149, 99] }),
    corps(0.02, 0.88, { dos: 39, buste: 16, tete: 12, tourne: -3, roule: 20, local: true, G: [40, 17, 0, 20], D: [52, 18, 0, -2], bG: [114, 31, -48], bD: [71, 85, -50] })),
  // Il plonge et pousse sur ses jambes : l'autre décolle, couché sur son dos.
  cle(R(6.4), corps(-0.01, 0.73, { dos: 67, buste: 37, tete: -6, tourne: 224, roule: -5, local: true, G: [91, 32, 0, 25], D: [95, 47, 0, 2], bG: [-35, 27, -50], bD: [178, 135, 99] }),
    corps(0.01, 0.83, { y: 0.62, dos: 59, buste: 24, tete: 13, tourne: -5, roule: 21, local: true, G: [53, 29, -25, 24], D: [57, 2, -25, 10], bG: [72, 108, -50], bD: [65, 21, -48] })),
  cle(R(6.6), corps(0.08, 0.62, { dos: 93, buste: 26, tete: -12, tourne: 234, roule: 4, local: true, G: [115, 28, 0, 17], D: [118, 27, 0, 7], bG: [-35, 41, -38], bD: [168, 149, 92] }),
    corps(0.05, 0.73, { y: 0.67, dos: 82, buste: 15, tete: 14, tourne: -10, roule: 17, local: true, G: [60, 67, -25, 30], D: [83, 72, -25, 16], bG: [69, 96, -39], bD: [56, 31, -41] })),
  cle(R(6.8), corps(0.19, 0.63, { dos: 81, buste: 55, tete: -3, tourne: 264, roule: 25, local: true, G: [127, 25, 0, 0], D: [123, 0, 0, 22], bG: [0, 30, -50], bD: [115, 149, 50] }),
    corps(0.08, 0.56, { y: 0.63, dos: 116, buste: 24, tete: 13, tourne: 6, roule: 17, local: true, G: [53, 51, -25, 43], D: [73, 85, -25, 3], bG: [49, 93, -45], bD: [38, 38, -25] })),
  cle(R(6.9), corps(0.18, 0.58, { dos: 72, buste: 54, tete: 1, tourne: 279, roule: 17, local: true, G: [126, 34, 0, 0], D: [104, 0, 0, 12], bG: [35, 10, -49], bD: [65, 146, 15] }),
    corps(0.11, 0.45, { y: 0.57, dos: 144, buste: 27, tete: 8, tourne: 4, roule: 13, local: true, G: [70, 51, -25, 33], D: [72, 81, -25, -2], bG: [47, 149, -50], bD: [67, 5, -16] })),
  cle(R(7), corps(0.24, 0.53, { dos: 58, buste: 48, tete: 4, tourne: 289, roule: 14, local: true, G: [128, 40, 0, -4], D: [92, 1, 0, 14], bG: [55, 0, -46], bD: [39, 112, -9] }),
    corps(0.09, 0.35, { y: 0.52, dos: 171, buste: 29, tete: 6, roule: 11, local: true, G: [87, 52, -25, 19], D: [79, 83, -25, -7], bG: [26, 85, -24], bD: [62, 30, 0] })),
  cle(R(7.2), corps(0.29, 0.42, { dos: 48, buste: 47, tete: 3, tourne: 286, roule: 12, local: true, G: [133, 47, 0, 18], D: [98, 0, 0, 20], bG: [66, 0, -50], bD: [72, 137, -48] }),
    corps(0.02, 0.14, { y: 0.33, dos: 212, buste: 44, tete: -7, tourne: 2, roule: 4, local: true, G: [106, 30, -25, 15], D: [131, 121, -25, 4], bG: [31, 85, -14], bD: [81, 48, -1] })),
  // Le dos au tapis ; il tombe avec lui.
  cle(R(7.4), corps(0.15, 0.39, { dos: 2, buste: 48, tete: 8, tourne: 334, roule: 15, local: true, G: [124, 37, 0, 22], D: [110, 144, 0, -7], bG: [-24, 72, -40], bD: [29, 149, -50] }),
    corps(0.02, 0.14, { dos: 265, buste: 35, tete: 1, tourne: 6, roule: 14, local: true, G: [106, 21, 0, 12], D: [96, 112, 0, -3], bG: [69, 129, 16], bD: [105, 66, 28] })),
  cle(R(7.6), corps(0.11, 0.31, { dos: -8, buste: 39, tete: 9, tourne: 360, roule: 12, local: true, G: [118, 34, 0, 4], D: [112, 143, 0, -18], bG: [-35, 77, -31], bD: [-10, 106, -26] }),
    corps(-0.09, 0.06, { dos: 270, tete: 6, tourne: 15, roule: 2, local: true, G: [84, 95, 0, 14], D: [47, 142, 0, -14], bG: [78, 142, 11], bD: [81, 53, 17] })),
  // Il passe la jambe gauche et s'assoit contre lui, la tête serrée sous le bras.
  cle(R(7.8), corps(0.07, 0.25, { dos: -19, buste: 37, tete: 3, tourne: 377, roule: 11, local: true, G: [123, 111, 0, -9], D: [127, 97, 0, 5], bG: [-35, 83, -41], bD: [-14, 116, -26] }),
    corps(-0.13, 0.05, { dos: 265, buste: 8, tete: 12, tourne: 17, local: true, G: [78, 106, 0, 14], D: [65, 143, 0, -12], bG: [12, 121, 83], bD: [52, 75, 18] })),
  cle(R(8), corps(0.05, 0.22, { dos: -25, buste: 16, tourne: 381, roule: 21, local: true, G: [126, 81, 0, 42], D: [91, 54, 0, 19], bG: [-35, 59, -42], bD: [-18, 145, -22] }),
    corps(-0.22, 0.1, { dos: 266, buste: 21, tete: 25, tourne: 20, roule: -3, local: true, G: [73, 106, 0, 17], D: [57, 143, 0, -17], bG: [17, 144, 99], bD: [9, 98, 32] })),
  cle(R(8.4), corps(0.06, 0.22, { dos: -29, buste: 17, tete: 1, tourne: 385, roule: 14, local: true, G: [125, 92, 0, 50], D: [91, 56, 0, 15], bG: [-35, 59, -42], bD: [-16, 145, -21] }),
    corps(-0.23, 0.09, { dos: 262, buste: 23, tete: 25, tourne: 22, local: true, G: [65, 108, 0, 11], D: [44, 143, 0, -19], bG: [14, 145, 99], bD: [-5, 106, 38] })),
];

// Bloquée : il pivote à moitié, l'autre se dégage ; les deux reviennent en garde, personne ne marque.
const bloquee: PoseVideo[] = [
  // Il lance l'entrée : le pivot commence.
  cle(B(3.4), corps(-0.08, 0.57, { dos: 19, buste: -3, tete: -13, tourne: 25, local: true, G: [43, 58, 0, 31], D: [71, 58, 0, 6], bG: [76, 56, -39], bD: [76, 112, -27] }),
    corps(-0.05, 1.03, { dos: 36, buste: -2, tete: -26, tourne: 1, roule: 1, local: true, G: [21, 5, 0, 19], D: [57, 1, 0, 17], bG: [83, 104, -41], bD: [99, 54, -7] })),
  cle(B(3.6), corps(-0.11, 0.58, { dos: 16, buste: 4, tete: 8, tourne: 49, roule: -6, local: true, G: [45, 57, 0, 32], D: [68, 59, 0, 6], bG: [90, 35, -43], bD: [83, 126, -23] }),
    corps(-0.02, 1.03, { dos: 36, buste: -2, tete: -26, tourne: 2, roule: 3, local: true, G: [22, 5, 0, 19], D: [57, 1, 0, 18], bG: [85, 116, -45], bD: [108, 34, -8] })),
  // L'autre recule le bassin et le repousse des deux mains : la tête sort.
  cle(B(3.8), corps(-0.24, 0.63, { dos: 2, buste: 15, tete: 18, tourne: 77, roule: -8, local: true, G: [38, 101, 0, 32], D: [21, 69, 0, 3], bG: [89, 17, -41], bD: [86, 146, -36] }),
    corps(-0.04, 1.03, { dos: 47, buste: -5, tete: 7, tourne: 12, roule: 6, local: true, G: [37, 4, 0, 19], D: [61, 0, 0, 26], bG: [106, 139, -47], bD: [138, 0, -16] })),
  // Les bras dans le vide, penché en avant ; l'autre se redresse.
  cle(B(4), corps(-0.06, 0.63, { dos: 66, buste: -15, tete: -41, tourne: 79, roule: -6, local: true, G: [127, 106, 0, 43], D: [81, 49, 0, 11], bG: [87, 7, -43], bD: [34, 120, -8] }),
    corps(-0.18, 1.12, { dos: 43, buste: -6, tete: -45, tourne: -11, roule: -4, local: true, G: [47, 35, 0, 41], D: [77, 3, 0, 35], bG: [108, 20, -42], bD: [122, 0, 7] })),
  // Ils se séparent.
  cle(B(4.2), corps(0.06, 0.56, { dos: 59, buste: -10, tete: -35, tourne: 42, roule: -1, local: true, G: [125, 89, 0, 31], D: [90, 30, 0, 27], bG: [88, 0, -50], bD: [34, 141, -15] }),
    corps(-0.12, 1.16, { dos: 51, buste: -8, tete: -45, tourne: -23, roule: -4, local: true, G: [47, 24, 0, 40], D: [71, 19, 0, 47], bG: [108, 20, -37], bD: [128, 1, -5] })),
  cle(B(4.4), corps(0, 0.4, { dos: 59, buste: -9, tete: -25, tourne: 16, roule: 2, local: true, G: [85, 58, 0, 13], D: [133, 57, 0, 20], bG: [114, 25, -37], bD: [85, 111, -33] }),
    corps(-0.21, 1.41, { dos: 50, buste: -7, tete: -38, tourne: -25, roule: -10, local: true, G: [78, 6, 0, 23], D: [79, 29, 0, 30], bG: [108, 20, -37], bD: [128, 1, -5] })),
  // Les deux en garde.
  cle(B(4.8), corps(0.02, 0.35, { dos: 54, buste: -15, tete: -28, tourne: 5, roule: 1, local: true, G: [63, 49, 0, 13], D: [126, 58, 0, 17], bG: [93, 56, -33], bD: [82, 92, -39] }),
    corps(-0.23, 1.61, { dos: 41, buste: -1, tete: -17, tourne: -11, roule: -1, local: true, G: [89, 31, 0, 9], D: [69, 41, 0, 23], bG: [79, 61, -28], bD: [102, 0, -11] })),
  cle(B(5.2), corps(0.02, 0.35, { dos: 52, buste: -17, tete: -28, tourne: 5, roule: 1, local: true, G: [68, 60, 0, 13], D: [125, 58, 0, 19], bG: [87, 66, -38], bD: [81, 90, -38] }),
    corps(-0.21, 1.57, { dos: 30, buste: 4, tete: -1, tourne: -11, roule: -1, local: true, G: [71, 33, 0, 10], D: [49, 42, 0, 21], bG: [59, 78, -31], bD: [88, 0, -14] })),
];

// Écrasée : l'autre ne décolle pas ; il passe devant, s'assoit en arrière avec lui et finit dessus.
const ecrasee: PoseVideo[] = [
  // L'entrée, comme dans la réussie : il pivote et tourne le dos.
  cle(E(4.4), corps(-0.08, 0.66, { dos: -11, buste: 10, tete: 22, tourne: 73, roule: -12, local: true, G: [27, 111, 0, 18], D: [-15, 42, 0, 7], bG: [82, 8, -44], bD: [66, 135, -20] }),
    corps(-0.02, 1.03, { dos: 35, buste: -11, tete: -34, tourne: 7, roule: 8, local: true, G: [36, 1, 0, 19], D: [56, 0, 0, 19], bG: [76, 120, -48], bD: [120, 0, -8] })),
  cle(E(4.6), corps(-0.05, 0.62, { dos: 12, buste: 35, tete: -8, tourne: 131, roule: 11, local: true, G: [14, 54, 0, -3], D: [16, 28, 0, 5], bG: [-35, 0, -51], bD: [171, 132, 99] }),
    corps(-0.03, 0.98, { dos: 49, buste: -17, tete: -15, tourne: -7, roule: 7, local: true, G: [41, 3, 0, 14], D: [78, 18, 0, 9], bG: [92, 64, -47], bD: [124, 13, -23] })),
  cle(E(4.8), corps(-0.07, 0.64, { dos: 31, buste: 25, tete: -10, tourne: 160, roule: -1, local: true, G: [16, 26, 0, 3], D: [54, 43, 0, 2], bG: [-35, 0, -50], bD: [178, 122, 99] }),
    corps(0.01, 0.94, { dos: 47, buste: -10, tete: -3, tourne: -3, roule: 12, local: true, G: [42, 7, 0, 16], D: [77, 37, 0, 1], bG: [90, 65, -45], bD: [129, 0, -26] })),
  // L'autre fléchit les jambes : il ne décolle pas.
  cle(E(5), corps(-0.07, 0.64, { dos: 52, buste: 14, tete: -9, tourne: 171, roule: -7, local: true, G: [46, 26, 0, 9], D: [80, 47, 0, 2], bG: [-35, 6, -50], bD: [178, 115, 99] }),
    corps(0.05, 0.9, { dos: 42, buste: 3, tete: 5, tourne: -3, roule: 19, local: true, G: [43, 9, 0, 19], D: [60, 23, 0, 1], bG: [85, 68, -44], bD: [65, 90, -49] })),
  // Le pied droit passe devant les jambes de l'attaquant ; il le ceinture sur le côté.
  cle(E(5.2), corps(-0.21, 0.69, { dos: 47, buste: 12, tete: -11, tourne: 179, local: true, G: [98, 81, 0, 32], D: [117, 108, 0, 44], bG: [-35, 0, -51], bD: [168, 113, 99] }),
    corps(0.07, 0.91, { dos: 39, buste: 18, tete: -24, tourne: 40, roule: -5, local: true, G: [77, 63, 0, 21], D: [106, 85, 0, 13], bG: [57, 121, -47], bD: [78, 86, -49] })),
  cle(E(5.4), corps(-0.18, 0.72, { dos: 49, buste: 13, tete: -9, tourne: 182, roule: 9, local: true, G: [96, 72, 0, 20], D: [93, 89, 0, 30], bG: [-34, 8, -51], bD: [168, 126, 98] }),
    corps(0.09, 0.83, { dos: 7, buste: 38, tete: 21, tourne: 71, roule: -19, local: true, G: [58, 99, 0, 37], D: [88, 65, 0, 4], bG: [55, 130, -50], bD: [70, 106, -50] })),
  cle(E(5.6), corps(-0.11, 0.76, { dos: 59, buste: 17, tete: -11, tourne: 185, roule: 17, local: true, G: [87, 25, 0, 11], D: [122, 95, 0, 19], bG: [-30, 11, -51], bD: [171, 134, 85] }),
    corps(0.14, 0.78, { dos: -17, buste: 45, tete: 24, tourne: 93, roule: -31, local: true, G: [51, 120, 0, 40], D: [72, 64, 0, 11], bG: [53, 143, -50], bD: [62, 101, -50] })),
  // Il s'assoit en arrière et l'emporte.
  cle(E(5.8), corps(-0.03, 0.75, { dos: 60, buste: 13, tete: -8, tourne: 189, roule: 23, local: true, G: [80, 14, 0, 7], D: [122, 96, 0, 14], bG: [-24, 15, -51], bD: [175, 149, 71] }),
    corps(0.18, 0.77, { dos: -31, buste: 38, tete: 21, tourne: 118, roule: -45, local: true, G: [59, 127, 0, 27], D: [85, 67, 0, 24], bG: [51, 138, -51], bD: [63, 106, -50] })),
  cle(E(6), corps(0, 0.72, { y: 0.38, dos: 66, buste: 10, tete: -10, tourne: 193, roule: 32, local: true, G: [77, 22, -25, 16], D: [116, 102, -25, 6], bG: [-27, 10, -51], bD: [175, 149, 73] }),
    corps(0.21, 0.74, { dos: -39, buste: 21, tete: -35, tourne: 146, roule: -54, local: true, G: [99, 99, 0, 20], D: [109, 66, 0, 33], bG: [39, 113, -50], bD: [58, 114, -50] })),
  cle(E(6.2), corps(-0.04, 0.69, { y: 0.25, dos: 69, buste: 27, tete: -7, tourne: 188, roule: 69, local: true, G: [78, 20, -25, 19], D: [126, 113, -25, -4], bG: [-34, 0, -51], bD: [159, 141, 99] }),
    corps(0.15, 0.68, { dos: -66, tete: -42, tourne: 162, roule: -21, local: true, G: [51, 69, 0, -1], D: [77, 92, 0, 9], bG: [41, 0, -35], bD: [16, 126, -21] })),
  // L'attaquant roule par-dessus lui, les jambes en l'air.
  cle(E(6.4), corps(0.05, 0.62, { y: 0.25, dos: 70, buste: 12, tete: 2, tourne: 179, roule: 122, local: true, G: [120, 49, -25, 33], D: [127, 129, -25, -9], bG: [-35, 0, -51], bD: [120, 149, 60] }),
    corps(0.05, 0.58, { dos: -94, buste: 8, tete: -21, tourne: 183, roule: 11, local: true, G: [36, 25, 0, 23], D: [58, 92, 0, 14], bG: [44, 0, -34], bD: [25, 121, -50] })),
  cle(E(6.6), corps(0.1, 0.49, { dos: 80, buste: 12, tete: -15, tourne: 178, roule: 194, local: true, G: [125, 44, 0, 30], D: [92, 58, 0, -3], bG: [-3, 24, -51], bD: [178, 150, 61] }),
    corps(-0.08, 0.72, { dos: -97, buste: -3, tete: -31, tourne: 185, roule: 93, local: true, G: [17, 45, 0, 10], D: [76, 136, 0, 2], bG: [104, 52, -26], bD: [70, 102, -49] })),
  // L'autre suit et se retourne sur lui.
  cle(E(6.8), corps(0.17, 0.48, { dos: 97, buste: 5, tete: -38, tourne: 182, roule: 221, local: true, G: [130, 42, 0, 61], D: [111, 86, 0, 3], bG: [-35, 36, -40], bD: [178, 149, 81] }),
    corps(-0.08, 0.76, { dos: -82, buste: 4, tete: -37, tourne: 173, roule: 141, local: true, G: [-15, 58, -50, 35], D: [27, 143, -50, 35], bG: [139, 16, -24], bD: [102, 123, -50] })),
  cle(E(7), corps(0.15, 0.43, { dos: 88, buste: -8, tete: -46, tourne: 195, roule: 247, local: true, G: [127, 68, 0, 34], D: [101, 42, 0, -33], bG: [-34, 35, -32], bD: [178, 150, 93] }),
    corps(-0.02, 0.79, { dos: -75, buste: 12, tete: -44, tourne: 171, roule: 174, local: true, G: [3, 25, -55, 27], D: [105, 134, -55, 24], bG: [143, 31, -10], bD: [98, 145, -50] })),
  // À plat ventre en travers sur lui : il contrôle.
  cle(E(7.4), corps(0.12, 0.5, { dos: 81, buste: -2, tete: -38, tourne: 205, roule: 258, local: true, G: [126, 118, 0, 18], D: [88, 61, 0, -28], bG: [-34, 39, -40], bD: [175, 149, 88] }),
    corps(0, 0.79, { dos: -84, buste: 5, tete: 5, tourne: 169, roule: 184, local: true, G: [49, 46, -55, 24], D: [108, 128, -55, 19], bG: [104, 105, -39], bD: [64, 145, -50] })),
  cle(E(8), corps(0.1, 0.53, { dos: 81, buste: 10, tete: -12, tourne: 206, roule: 262, local: true, G: [130, 128, 0, 9], D: [68, 85, 0, -19], bG: [-34, 50, -50], bD: [117, 0, -48] }),
    corps(0, 0.79, { dos: -79, buste: 11, tete: 20, tourne: 169, roule: 180, local: true, G: [46, 48, -55, 26], D: [105, 129, -55, 14], bG: [100, 103, -31], bD: [74, 136, -50] })),
];

// Contrée : il le ceinture, le soulève, se renverse en arrière et finit dessus.
const contree: PoseVideo[] = [
  // L'entrée, comme dans la réussie : il pivote et tourne le dos.
  cle(K(13.7), corps(-0.08, 0.66, { dos: -11, buste: 10, tete: 22, tourne: 67, roule: -10, local: true, G: [27, 111, 0, 18], D: [-15, 42, 0, 7], bG: [81, 10, -42], bD: [63, 130, -19] }),
    corps(-0.02, 1.03, { dos: 35, buste: -11, tete: -34, tourne: 6, roule: 7, local: true, G: [36, 1, 0, 19], D: [56, 0, 0, 19], bG: [76, 116, -46], bD: [120, 0, -6] })),
  cle(K(14), corps(-0.03, 0.61, { dos: 12, buste: 32, tete: -8, tourne: 133, roule: 11, local: true, G: [13, 54, 0, -3], D: [15, 30, 0, 5], bG: [-33, 0, -51], bD: [172, 121, 99] }),
    corps(-0.04, 0.98, { dos: 48, buste: -17, tete: -13, tourne: -5, roule: 10, local: true, G: [42, 3, 0, 12], D: [77, 18, 0, 11], bG: [109, 41, -42], bD: [128, 4, -16] })),
  cle(K(14.4), corps(-0.05, 0.65, { dos: 51, buste: 15, tete: -9, tourne: 165, roule: -7, local: true, G: [46, 25, 0, 8], D: [81, 46, 0, 2], bG: [-35, 7, -50], bD: [178, 118, 99] }),
    corps(0.05, 0.94, { dos: 43, buste: 3, tete: 6, tourne: -3, roule: 19, local: true, G: [43, 9, 0, 19], D: [60, 23, 0, 0], bG: [92, 58, -45], bD: [69, 98, -49] })),
  // L'autre passe le pied droit devant lui et le ceinture.
  cle(K(14.9), corps(-0.03, 0.78, { dos: 48, buste: 8, tete: -10, tourne: 185, roule: 7, local: true, G: [69, 21, 0, 22], D: [82, 73, 0, -1], bG: [-34, 8, -51], bD: [170, 125, 99] }),
    corps(0.22, 0.92, { dos: 8, buste: 32, tete: 15, tourne: 62, roule: -20, local: true, G: [58, 22, 0, 32], D: [74, 37, 0, 5], bG: [56, 137, -50], bD: [70, 98, -50] })),
  cle(K(15.2), corps(-0.04, 0.72, { dos: 40, buste: 13, tete: -3, tourne: 186, roule: 13, local: true, G: [52, 13, 0, 20], D: [91, 105, 0, -1], bG: [-34, 6, -51], bD: [160, 137, 87] }),
    corps(0.22, 0.82, { dos: -11, buste: 46, tete: 13, tourne: 94, roule: -32, local: true, G: [25, 43, 0, 34], D: [58, 52, 0, 13], bG: [49, 114, -50], bD: [67, 110, -50] })),
  // Il se redresse et le soulève.
  cle(K(15.4), corps(-0.06, 0.77, { y: 0.57, dos: 46, buste: 8, tete: 1, tourne: 190, roule: 16, local: true, G: [64, 17, -25, 24], D: [89, 78, -25, 4], bG: [-31, 10, -51], bD: [173, 142, 75] }),
    corps(0.2, 0.83, { dos: -20, buste: 40, tete: 19, tourne: 114, roule: -40, local: true, G: [23, 45, 0, 16], D: [48, 46, 0, 33], bG: [52, 113, -50], bD: [72, 110, -50] })),
  cle(K(15.6), corps(-0.08, 0.78, { y: 0.57, dos: 52, buste: 13, tete: 2, tourne: 191, roule: 32, local: true, G: [76, 23, -25, 30], D: [104, 87, -25, -1], bG: [-34, 9, -50], bD: [154, 149, 99] }),
    corps(0.19, 0.83, { dos: -23, buste: 30, tete: 18, tourne: 144, roule: -68, local: true, G: [29, 49, 0, 3], D: [64, 48, 0, 46], bG: [49, 114, -50], bD: [69, 98, -46] })),
  cle(K(15.8), corps(-0.11, 0.78, { y: 0.59, dos: 67, buste: 14, tete: -2, tourne: 186, roule: 48, local: true, G: [81, 42, -25, 27], D: [94, 72, -25, -1], bG: [-35, 0, -50], bD: [147, 149, 99] }),
    corps(0.17, 0.83, { dos: -35, buste: 29, tete: 13, tourne: 163, roule: -92, local: true, G: [34, 47, 0, -13], D: [85, 40, 0, 52], bG: [54, 128, -48], bD: [73, 84, -49] })),
  // Il se renverse en arrière, l'attaquant couché sur lui.
  cle(K(16), corps(0.02, 0.86, { y: 0.63, dos: 63, buste: 7, tete: -20, tourne: 192, roule: 85, local: true, G: [30, 40, -25, 13], D: [105, 54, -25, -1], bG: [-35, -1, -51], bD: [135, 149, 99] }),
    corps(0.21, 0.83, { dos: -52, buste: 26, tete: 6, tourne: 161, roule: -92, local: true, G: [42, 49, 0, -26], D: [108, 35, 0, 52], bG: [35, 149, -30], bD: [80, 23, -51] })),
  cle(K(16.2), corps(0.04, 0.86, { y: 0.62, dos: 71, buste: 1, tete: -17, tourne: 191, roule: 100, local: true, G: [25, 50, -25, -4], D: [102, 52, -25, 9], bG: [-35, 30, -40], bD: [105, 149, 92] }),
    corps(0.18, 0.83, { dos: -63, buste: 25, tete: -5, tourne: 158, roule: -92, local: true, G: [39, 49, 0, -41], D: [132, 37, 0, 51], bG: [20, 147, -38], bD: [87, 1, -52] })),
  cle(K(16.4), corps(0.08, 0.86, { y: 0.57, dos: 74, buste: 10, tete: -21, tourne: 188, roule: 118, local: true, G: [26, 74, -25, -16], D: [83, 0, -25, 30], bG: [-35, 27, -40], bD: [106, 149, 99] }),
    corps(0.16, 0.82, { dos: -74, buste: 29, tete: -3, tourne: 155, roule: -80, local: true, G: [30, 54, 0, -44], D: [144, 30, 0, 48], bG: [-12, 121, -30], bD: [74, 0, -51] })),
  cle(K(16.6), corps(0.1, 0.85, { y: 0.45, dos: 69, buste: 13, tete: -33, tourne: 185, roule: 138, local: true, G: [21, 92, -25, -18], D: [76, 23, -25, 29], bG: [-35, 47, -37], bD: [121, 149, 99] }),
    corps(0.05, 0.83, { dos: -97, buste: 35, tete: 10, tourne: 139, roule: -64, local: true, G: [-13, 85, 0, -44], D: [145, -1, 0, 30], bG: [-24, 139, -42], bD: [64, 0, -51] })),
  // Ils tombent ; l'attaquant roule de l'autre côté.
  cle(K(16.8), corps(0.13, 0.83, { y: 0.27, dos: 78, buste: 17, tete: -10, tourne: 175, roule: 158, local: true, G: [17, 111, -25, -7], D: [61, 115, -25, 13], bG: [-35, 30, -46], bD: [123, 149, 84] }),
    corps(-0.01, 0.83, { dos: -104, buste: -2, tete: 6, tourne: 172, roule: -13, local: true, G: [40, 120, 0, -17], D: [85, 75, 0, 20], bG: [-30, 128, -43], bD: [-27, 0, -23] })),
  cle(K(17), corps(0.14, 0.77, { dos: 80, buste: 17, tete: -9, tourne: 168, roule: 177, local: true, G: [48, 122, 0, 23], D: [71, 80, 0, 6], bG: [-35, 34, -50], bD: [135, 149, 52] }),
    corps(-0.06, 0.76, { dos: -101, buste: -6, tete: -17, tourne: 177, roule: 53, local: true, G: [45, 141, 0, 21], D: [42, 80, 0, 12], bG: [-18, 109, -30], bD: [-34, 0, -33] })),
  // L'autre se retourne et passe dessus.
  cle(K(17.2), corps(0.16, 0.73, { dos: 88, buste: 19, tete: -6, tourne: 154, roule: 211, local: true, G: [82, 140, -50, 59], D: [111, 64, -50, -1], bG: [-35, 45, -50], bD: [178, 149, 64] }),
    corps(-0.08, 0.86, { dos: -87, buste: 9, tete: -28, tourne: 177, roule: 122, local: true, G: [-13, 77, 0, 22], D: [56, 80, 0, 16], bG: [79, 57, -50], bD: [-34, 0, -33] })),
  cle(K(17.4), corps(0.16, 0.73, { dos: 101, buste: 12, tete: -24, tourne: 181, roule: 245, local: true, G: [30, 138, -50, 28], D: [141, 51, -50, -43], bG: [-35, 51, -41], bD: [178, 149, 99] }),
    corps(-0.05, 0.92, { dos: -77, buste: 3, tete: -42, tourne: 174, roule: 153, local: true, G: [-21, 59, 0, 48], D: [93, 143, 0, 7], bG: [94, 61, -39], bD: [67, 87, -36] })),
  // À genoux, la poitrine sur lui : il contrôle.
  cle(K(17.9), corps(0.14, 0.75, { dos: 89, buste: -1, tete: -40, tourne: 195, roule: 255, local: true, G: [24, 100, -50, 7], D: [110, 52, -50, -43], bG: [-35, 128, -51], bD: [178, 149, 96] }),
    corps(0, 1.02, { dos: -79, buste: 5, tete: -47, tourne: 174, roule: 185, local: true, G: [95, 112, -55, 27], D: [115, 139, -55, -4], bG: [106, 82, -43], bD: [93, 76, -18] })),
  cle(K(18.4), corps(0.14, 0.75, { dos: 89, buste: -1, tete: -40, tourne: 195, roule: 255, local: true, G: [24, 100, -50, 7], D: [110, 52, -50, -43], bG: [-35, 128, -51], bD: [178, 149, 96] }),
    corps(0, 1.02, { dos: -71, buste: 3, tete: -49, tourne: 176, roule: 190, local: true, G: [94, 126, -55, 25], D: [105, 141, -55, 1], bG: [100, 67, -42], bD: [82, 79, -12] })),
];

const deux = mainsDeux(instant);
const une = (v: keyof typeof instant, qui: Main['qui'], main: Main['main'], cible: string, part: number, de: number, a: number, leve = 0) => deux(v, qui, cible, cible, part, de, a, leve).filter((m) => m.main === main);
const commun = (ms: Main[]) => ms.map(({ versions: _, ...m }) => m);
// La prise (la tête et le bras serrés, l'autre aux épaules) : elle commence au même instant du clip dans les 4 versions, pour
// un début identique ; chaque main tient jusqu'à l'instant donné (vidéo) : droite et gauche de l'attaquant, puis du défenseur.
const prise = (v: keyof typeof instant, aD: number, aG: number, dD: number, dG: number): Main[] => [
  ...une(v, 'attaquant', 'Droit', 'epaules', 0.65, 0, aD, 0.06).map((m) => ({ ...m, de: 0.85 })), ...une(v, 'attaquant', 'Gauche', 'epaules', 0.1, 0, aG).map((m) => ({ ...m, de: 0.8 })),
  ...une(v, 'defenseur', 'Droit', 'epaules', 0.9, 0, dD, 0.02).map((m) => ({ ...m, de: 0.94 })), ...une(v, 'defenseur', 'Gauche', 'epaules', 0.1, 0, dG, 0.02).map((m) => ({ ...m, de: 0.85 })),
];
export const mains: Main[] = [
  // Au départ, la main droite sur la nuque ; la gauche au bras, puis sous l'aisselle (toutes les versions).
  ...commun([...une('reussie', 'attaquant', 'Droit', 'tete', 0.2, 1.8, 3.6), ...une('reussie', 'attaquant', 'Gauche', 'brasDroit', 0.7, 1.6, 2.6), ...une('reussie', 'defenseur', 'Droit', 'brasGauche', 0.8, 1.6, 2.7)]),
  // Réussie : la tête et le bras serrés du début à la fin ; l'autre s'accroche à ses épaules.
  ...prise('reussie', 5.1, 5.15, 99, 7.1),
  ...une('reussie', 'attaquant', 'Droit', 'epaules', 0.2, 4.95, 6.5, 0.06),
  ...une('reussie', 'attaquant', 'Droit', 'tete', 0.1, 6.35, 99),
  ...une('reussie', 'attaquant', 'Gauche', 'brasDroit', 0.5, 4.85, 99),
  // Bloquée : la tête tenue jusqu'à ce que l'autre sorte ; l'autre repousse des deux mains.
  ...prise('bloquee', 3.9, 3.9, 3.85, 3.85),
  ...une('bloquee', 'defenseur', 'Droit', 'buste', 0.8, 3.75, 4.3),
  ...une('bloquee', 'defenseur', 'Gauche', 'brasDroit', 0.2, 3.75, 4.15),
  // Écrasée : il garde la tête serrée ; l'autre le ceinture jusqu'au bout.
  ...prise('ecrasee', 4.75, 4.6, 4.95, 5.2),
  ...une('ecrasee', 'attaquant', 'Droit', 'epaules', 0.2, 4.6, 6.3, 0.06),
  ...une('ecrasee', 'attaquant', 'Droit', 'tete', 0.1, 6.15, 7.4),
  ...une('ecrasee', 'attaquant', 'Droit', 'tapis', 0, 7.75, 99),
  ...une('ecrasee', 'attaquant', 'Gauche', 'brasDroit', 0.5, 4.45, 6.7),
  ...une('ecrasee', 'attaquant', 'Gauche', 'avantBrasDroit', 0.3, 6.55, 99),
  ...une('ecrasee', 'defenseur', 'Droit', 'buste', 0.2, 4.8, 7.0),
  ...une('ecrasee', 'defenseur', 'Droit', 'bassin', 0.5, 6.85, 99),
  ...une('ecrasee', 'defenseur', 'Gauche', 'bassin', 0.1, 5.1, 6.6),
  ...une('ecrasee', 'defenseur', 'Gauche', 'epaules', 0.5, 6.5, 99),
  // Contrée : pareil, les deux bras autour de la taille pour le soulever.
  ...prise('contree', 14.0, 13.8, 14.2, 14.8),
  ...une('contree', 'attaquant', 'Droit', 'epaules', 0.2, 13.85, 15.6, 0.06),
  ...une('contree', 'attaquant', 'Droit', 'tete', 0.1, 15.45, 17.3),
  ...une('contree', 'attaquant', 'Droit', 'epaules', 0.5, 17.15, 99),
  ...une('contree', 'attaquant', 'Gauche', 'brasDroit', 0.5, 13.65, 16.1),
  ...une('contree', 'attaquant', 'Gauche', 'avantBrasGauche', 0.6, 15.95, 17.3),
  ...une('contree', 'attaquant', 'Gauche', 'brasDroit', 0.9, 17.15, 99),
  ...une('contree', 'defenseur', 'Droit', 'buste', 0.2, 14.2, 16.75),
  ...une('contree', 'defenseur', 'Droit', 'tapis', 0, 16.7, 17.15),
  ...une('contree', 'defenseur', 'Droit', 'epaules', 0.9, 17.15, 99),
  ...une('contree', 'defenseur', 'Gauche', 'bassin', 0.3, 14.6, 17.1),
  ...une('contree', 'defenseur', 'Gauche', 'epaules', 0.6, 16.95, 99),
];
export const branche = Math.round(R(4.0) * 100) / 100;
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'defenseur', ecrasee: 'defenseur', contree: 'defenseur' };
export const effets: Effets = {
  instants: { reussie: [1.0, 3.9], bloquee: [1.0, 2.0], ecrasee: [1.0, 3.45, 3.75], contree: [1.0, 2.8, 4.45] },
};
export const poses = { reussie, bloquee, ecrasee, contree };
