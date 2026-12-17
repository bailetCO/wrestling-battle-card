// Le sprawl relevé sur les vidéos de Corentin (lot 1, 16/12/2026) : profil IMG_7714, face IMG_1117.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts.
// Une défense : c'est le défenseur du clip (rouge) qui plonge dans les jambes, et l'attaquant (blanc, la carte Sprawl) qui
// jette ses hanches en arrière.
import type { PoseVideo } from '../../src/moteur/clips-releves';
import { cle, corps, mainsDeux, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : la garde est raccourcie, l'action est à la vitesse réelle.
export const instant = {
  reussie: table([[0.4, 0], [1.2, 0.5], [2.6, 1.0], [3.0, 1.35], [3.6, 1.95], [4.0, 2.35], [4.4, 2.6], [5.0, 3.2], [5.6, 3.8], [6.2, 4.5]]),
  bloquee: table([[0.8, 0], [1.9, 0.5], [2.8, 1.0], [3.2, 1.4], [4.0, 2.2], [4.8, 3.0], [5.6, 3.8], [6.2, 4.4]]),
  ecrasee: table([[0.2, 0], [1.3, 0.5], [2.2, 1.0], [2.6, 1.35], [3.2, 1.95], [4.8, 3.55], [5.2, 3.9], [5.8, 4.5]]),
  contree: table([[0.4, 0], [1.1, 0.5], [1.3, 1.0], [1.8, 1.5], [2.4, 2.1], [2.7, 2.35], [3.8, 3.45], [4.2, 3.8], [4.8, 4.4]]),
};
const R = instant.reussie, B = instant.bloquee, E = instant.ecrasee, K = instant.contree;
export const passages: Record<string, { debut: number; fichier: string }> = { reussie: { debut: 15.5, fichier: 'reussie' }, ecrasee: { debut: 30.5, fichier: 'ecrasee' }, contree: { debut: 73.5, fichier: 'contree' }, bloquee: { debut: 23.5, fichier: 'bloquee' } };

const garde = DJ.reussie[0];
/** Le rouge à plat ventre : le genou droit replié sous lui, la jambe gauche allongée, les bras tendus devant. */
const aPlat = (x: number, z: number, tete = -10) => corps(x, z, { dos: 94, buste: 0, tete, G: [-84, -88, 50, 8], D: [72, -88, 50, 34], bG: [78, 84, 0], bD: [78, 84, 0] });
const reussie: PoseVideo[] = [
  garde,
  // Les mains sur les bras de l'autre, tête contre tête, chacun pousse.
  cle(R(1.2), corps(0, 0.35, { dos: 34, buste: 10, tete: -25, G: [-28, -42, 0, 12], D: [40, 0, 0, 10], bG: [72, 98, 14], bD: [72, 98, 14] }),
    corps(0, 1.07, { dos: 30, buste: 10, tete: -10, D: [24, -8, 0, 10], G: [-8, -28, 0, 10], bG: [68, 96, 16], bD: [68, 96, 16] })),
  cle(R(2.6), corps(0.02, 0.36, { dos: 36, buste: 10, tete: -25, G: [-30, -46, 5, 12], D: [42, -2, 0, 10], bG: [70, 98, 16], bD: [70, 98, 16] }),
    corps(0, 1.07, { dos: 32, buste: 10, tete: -8, D: [26, -8, 0, 10], G: [-10, -30, 0, 10], bG: [66, 96, 18], bD: [66, 96, 18] })),
  // Le rouge baisse son niveau sur la jambe droite.
  cle(R(2.8), corps(0.03, 0.33, { dos: 34, buste: 10, tete: -20, G: [-28, -46, 5, 12], D: [38, -2, 0, 10], bG: [45, 95, 16], bD: [45, 95, 16] }),
    corps(-0.04, 1.02, { dos: 34, buste: 12, tete: -5, D: [62, -12, 0, 10], G: [-22, -54, 10, 10], bG: [55, 85, 16], bD: [40, 85, 14] })),
  // Il lâche d'une main (la droite) et descend ; la gauche tient toujours le bras du blanc.
  cle(R(3.0), corps(0.05, 0.3, { dos: 32, buste: 12, tete: -14, G: [-26, -46, 5, 12], D: [38, -4, 0, 10], bG: [35, 85, 14], bD: [35, 85, 14] }),
    corps(-0.09, 0.88, { dos: 28, buste: 12, tete: -10, D: [88, -22, 5, 10], G: [-36, -68, 25, 10], bG: [70, 105, 14], bD: [45, 72, 12] })),
  // Le plongeon : le bras droit entre les jambes du blanc, la tête contre sa hanche ; l'autre jambe poussée loin derrière.
  cle(R(3.2), corps(0.07, 0.24, { dos: 38, buste: 14, tete: -10, G: [-26, -46, 5, 14], D: [38, -10, 0, 10], bG: [25, 75, 14], bD: [25, 75, 14] }),
    corps(-0.14, 0.68, { dos: 32, buste: 12, tete: -8, D: [88, -50, 30, 12], G: [-58, -74, 35, 10], bG: [60, 130, 12], bD: [45, 95, 12] })),
  cle(R(3.4), corps(0.09, 0.19, { dos: 54, buste: 14, tete: -14, G: [-12, -36, 5, 16], D: [14, -34, 10, 12], bG: [5, 55, 14], bD: [5, 55, 14] }),
    corps(-0.15, 0.63, { dos: 44, buste: 12, tete: -8, D: [72, -84, 50, 16], G: [-72, -80, 40, 10], bG: [40, 100, 0], bD: [45, 95, 12] })),
  // Le sprawl : il jette ses hanches et ses jambes en arrière, la poitrine sur le dos du rouge.
  cle(R(3.6), corps(0.08, 0.16, { dos: 74, buste: 10, tete: -16, G: [-32, -46, 20, 20], D: [-34, -62, 30, 18], bG: [0, 60, 20], bD: [0, 55, 14] }),
    corps(-0.12, 0.69, { dos: 72, buste: 6, tete: -10, D: [72, -88, 50, 24], G: [-80, -86, 45, 9], bG: [56, 70, 6], bD: [56, 70, 8] })),
  cle(R(3.8), corps(0.06, 0.18, { dos: 90, buste: 6, tete: -18, G: [-52, -58, 25, 22], D: [-52, -62, 25, 20], bG: [-5, 60, 26], bD: [0, 60, 14] }), aPlat(-0.08, 0.75)),
  cle(R(4.2), corps(0.06, 0.2, { dos: 92, buste: 6, tete: -20, G: [-54, -60, 25, 22], D: [-52, -62, 25, 20], bG: [-5, 60, 26], bD: [0, 60, 14] }), aPlat(-0.08, 0.75)),
  // Les mains sur son dos, il saute sur le côté (vers la caméra)…
  cle(R(4.4), corps(0.18, 0.18, { dos: 84, buste: 12, tete: -14, tourne: -24, G: [-28, -50, 20, 18], D: [-22, -48, 20, 14], bG: [5, 50, 14], bD: [15, 45, 14] }), aPlat(-0.08, 0.75)),
  cle(R(4.6), corps(0.34, 0.31, { dos: 76, buste: 14, tete: -6, tourne: -62, G: [5, -40, 15, 16], D: [5, -45, 15, 12], bG: [10, 30, 12], bD: [15, 30, 12] }), aPlat(-0.08, 0.75)),
  // … et passe derrière lui, sans lâcher son dos.
  cle(R(4.8), corps(0.34, 0.54, { dos: 80, buste: 14, tete: -2, tourne: -112, G: [15, -36, 10, 16], D: [34, -18, 5, 14], bG: [25, 45, 14], bD: [5, 50, 14] }), aPlat(-0.08, 0.75)),
  cle(R(5.0), corps(0.22, 0.74, { dos: 84, buste: 14, tete: -2, tourne: -148, G: [-22, -54, 20, 14], D: [56, -18, 5, 20], bG: [15, 35, 34], bD: [-10, 60, 20] }), aPlat(-0.08, 0.75)),
  // Couché sur son dos, un pied calé, l'autre jambe loin derrière : un bras par-dessus, jusqu'au tapis, une main sur
  // l'épaule, il l'enlace.
  cle(R(5.4), corps(0.06, 0.86, { dos: 90, buste: 10, tete: -10, tourne: -174, G: [-58, -68, 25, 6], D: [72, -24, 5, 28], bG: [5, 12, 42], bD: [-20, 60, 24] }), aPlat(-0.08, 0.75, -5)),
  cle(R(6.2), corps(0.05, 0.87, { dos: 92, buste: 10, tete: -8, tourne: -179, G: [-60, -70, 25, 6], D: [74, -24, 5, 28], bG: [5, 12, 42], bD: [-20, 60, 24] }), aPlat(-0.08, 0.75, -2)),
];

/** Une pose de la réussie (la garde poussée, le plongeon, le début du sprawl), à un autre instant (du clip). */
const comme = (i: number, t: number): PoseVideo => ({ ...reussie[i], t: Math.round(t * 100) / 100 });

// Bloquée : le même sprawl, mais le rouge garde son genou sous lui ; le blanc le repousse des bras tendus, il recule, et
// les deux reviennent en garde.
const bloquee: PoseVideo[] = [
  comme(2, 1), comme(3, B(2.95)), comme(4, B(3.1)), comme(5, B(3.27)), comme(6, B(3.45)),
  cle(B(3.65), corps(0.06, 0.16, { dos: 78, buste: 10, tete: -20, G: [-34, -46, 20, 20], D: [-40, -60, 30, 18], bG: [10, 70, 20], bD: [10, 60, 14] }),
    corps(-0.11, 0.7, { dos: 76, buste: 4, tete: -10, D: [58, -88, 50, 20], G: [-68, -76, 40, 9], bG: [25, 78, 8], bD: [15, 75, 14] })),
  cle(B(4.0), corps(0.05, 0.12, { dos: 80, buste: 10, tete: -26, G: [-36, -48, 20, 20], D: [-34, -56, 25, 18], bG: [35, 75, 16], bD: [35, 70, 14] }),
    corps(-0.09, 0.76, { dos: 80, buste: 4, tete: -16, D: [56, -86, 50, 20], G: [-66, -74, 40, 9], bG: [10, 70, 12], bD: [5, 70, 14] })),
  // Les bras tendus, il le repousse : le rouge se relève sur ses appuis, les deux mains encore au tapis.
  cle(B(4.2), corps(0.04, 0.09, { dos: 64, buste: 10, tete: -28, G: [-14, -44, 10, 18], D: [20, -40, 10, 14], bG: [60, 72, 8], bD: [60, 72, 8] }),
    corps(-0.06, 0.83, { dos: 70, buste: 6, tete: -24, D: [84, -34, 20, 14], G: [-50, -68, 35, 10], bG: [10, 16, 14], bD: [4, 10, 14] })),
  // Il lâche et recule ; le rouge quitte le tapis, accroupi, les mains devant.
  cle(B(4.4), corps(0.06, 0.0, { dos: 48, buste: 12, tete: -26, G: [8, -46, 10, 16], D: [52, -24, 0, 12], bG: [58, 84, 10], bD: [58, 84, 10] }),
    corps(-0.04, 0.9, { dos: 60, buste: 10, tete: -26, D: [84, -20, 5, 12], G: [-42, -66, 30, 10], bG: [35, 60, 10], bD: [35, 60, 10] })),
  cle(B(4.8), corps(0.04, 0.06, { dos: 34, buste: 12, tete: -26, G: [16, -52, 10, 14], D: [70, -10, 0, 12], bG: [50, 92, 8], bD: [50, 92, 8] }),
    corps(-0.02, 1.04, { dos: 48, buste: 14, tete: -26, D: [46, -16, 0, 10], G: [10, -40, 5, 10], bG: [50, 85, 8], bD: [50, 85, 8] })),
  cle(B(5.5), corps(0, 0.08, { dos: 24, buste: 12, tete: -25, G: [0, -38, 0, 10], D: [46, 2, 0, 10], bG: [35, 88, 5], bD: [35, 88, 5] }),
    corps(0, 1.22, { dos: 24, buste: 12, tete: -25, D: [42, 0, 0, 10], G: [0, -40, 0, 10], bG: [30, 80, 5], bD: [30, 80, 5] })),
  cle(B(6.2), garde.attaquant, garde.defenseur),
];

// Écrasée : le sprawl ne l'arrête pas. Le rouge pousse sur ses jambes, passe la tête sous le bras droit du blanc, tourne
// autour de lui (côté opposé à la caméra) et finit dans son dos ; le blanc est à quatre pattes.
const ecrasee: PoseVideo[] = [
  comme(2, 1), comme(3, E(2.42)), comme(4, E(2.6)), comme(5, E(2.78)), comme(6, E(2.95)),
  cle(E(3.2), corps(0.08, 0.16, { dos: 80, buste: 10, tete: -18, G: [-34, -46, 20, 20], D: [-38, -60, 30, 18], bG: [10, 70, 20], bD: [30, 65, 14] }),
    corps(-0.12, 0.7, { dos: 74, buste: 4, tete: -10, D: [62, -86, 50, 20], G: [-72, -78, 45, 9], bG: [60, 100, 10], bD: [20, 28, 10] })),
  cle(E(3.4), corps(0.09, 0.17, { dos: 84, buste: 10, tete: -18, G: [-40, -50, 20, 20], D: [-36, -54, 25, 18], bG: [20, 70, 18], bD: [50, 85, 24] }),
    corps(-0.18, 0.68, { dos: 70, buste: 4, tete: -10, tourne: -8, D: [62, -78, 45, 20], G: [-64, -74, 45, 9], bG: [80, 115, 14], bD: [10, 20, 10] })),
  // La main droite au tapis, il lève le bras droit du blanc…
  cle(E(3.6), corps(0.1, 0.17, { dos: 84, buste: 10, tete: -14, G: [-38, -50, 20, 20], D: [-34, -52, 25, 18], bG: [30, 65, 14], bD: [125, 160, 40] }),
    corps(-0.25, 0.63, { dos: 66, buste: 4, tete: 0, tourne: -24, roule: 24, D: [66, -66, 35, 18], G: [-56, -72, 40, 10], bG: [110, 170, 10], bD: [5, 8, 10] })),
  // … et passe la tête dessous, en pivotant autour de sa main.
  cle(E(3.8), corps(0.11, 0.17, { dos: 87, buste: 10, tete: -10, G: [-38, -52, 20, 20], D: [-34, -56, 25, 18], bG: [40, 55, 14], bD: [180, 212, 38] }),
    corps(-0.31, 0.53, { dos: 68, buste: 4, tete: -8, tourne: -50, roule: 36, D: [70, -58, 30, 16], G: [-56, -70, 35, 12], bG: [130, 180, 10], bD: [-5, 0, 6] })),
  cle(E(4.0), corps(0.13, 0.18, { dos: 88, buste: 10, tete: -10, G: [-36, -60, 25, 18], D: [-28, -62, 25, 16], bG: [52, 55, 14], bD: [172, 205, 46] }),
    corps(-0.34, 0.38, { dos: 66, buste: 4, tete: -10, tourne: -82, roule: 32, D: [74, -50, 25, 18], G: [-52, -66, 30, 14], bG: [130, 180, 14], bD: [0, 5, 8] })),
  // Le blanc tombe sur les mains et les genoux ; le rouge est déjà derrière.
  cle(E(4.2), corps(0.14, 0.19, { dos: 82, buste: 10, tete: -10, G: [-12, -72, 40, 16], D: [-4, -76, 45, 14], bG: [54, 56, 14], bD: [95, 105, 40] }),
    corps(-0.33, 0.16, { dos: 60, buste: 6, tete: -8, tourne: -116, roule: 10, D: [68, -36, 15, 18], G: [-30, -60, 25, 14], bG: [80, 95, 20], bD: [30, 60, 10] })),
  cle(E(4.4), corps(0.12, 0.2, { dos: 88, buste: 10, tete: -14, G: [6, -86, 50, 14], D: [8, -86, 50, 14], bG: [54, 56, 14], bD: [54, 56, 14] }),
    corps(-0.27, 0, { dos: 64, buste: 8, tete: -8, tourne: -144, D: [60, -28, 10, 18], G: [-14, -56, 25, 14], bG: [55, 75, 10], bD: [30, 60, 10] })),
  cle(E(4.6), corps(0.11, 0.21, { dos: 92, buste: 10, tete: -18, G: [10, -86, 50, 14], D: [10, -86, 50, 14], bG: [54, 56, 14], bD: [54, 56, 14] }),
    corps(-0.18, -0.08, { dos: 74, buste: 10, tete: -6, tourne: -162, D: [56, -30, 10, 18], G: [-8, -58, 25, 14], bG: [35, 55, 20], bD: [25, 50, 14] })),
  // Dans son dos, la poitrine contre lui, les bras autour de la taille : il contrôle.
  cle(E(4.9), corps(0.1, 0.21, { dos: 94, buste: 10, tete: -22, G: [12, -86, 50, 14], D: [12, -86, 50, 14], bG: [54, 56, 14], bD: [54, 56, 14] }),
    corps(-0.08, -0.06, { dos: 80, buste: 12, tete: -12, tourne: -176, D: [78, -26, 5, 24], G: [12, -84, 50, 14], bG: [25, 30, 30], bD: [25, 30, 18] })),
  cle(E(5.8), corps(0.1, 0.21, { dos: 94, buste: 10, tete: -26, G: [12, -86, 50, 14], D: [12, -86, 50, 14], bG: [54, 56, 14], bD: [54, 56, 14] }),
    corps(-0.06, -0.06, { dos: 80, buste: 12, tete: -16, tourne: -178, D: [80, -26, 5, 24], G: [14, -84, 50, 14], bG: [25, 30, 30], bD: [25, 30, 18] })),
];

// Contrée : le rouge feinte le plongeon ; le blanc sprawle dans le vide et s'aplatit ; le rouge passe par-dessus lui d'une
// roue et retombe dans son dos.
const etale = corps(0.05, 0.3, { dos: 90, buste: 0, tete: -22, local: true, G: [4, 6, -45, 12], D: [0, 3, -50, 7], bG: [95, 100, 78], bD: [95, 100, 78] });
const contree: PoseVideo[] = [
  comme(2, 1),
  // La feinte : il plie les jambes, les mains en avant, sans partir.
  cle(K(1.6), corps(0.02, 0.32, { dos: 34, buste: 12, tete: -20, G: [-28, -46, 5, 12], D: [40, -2, 0, 10], bG: [55, 88, 12], bD: [55, 88, 12] }),
    corps(0, 1.1, { dos: 48, buste: 14, tete: -25, D: [64, -8, 0, 10], G: [-14, -50, 10, 10], bG: [40, 75, 10], bD: [40, 75, 10] })),
  cle(K(1.8), corps(0.03, 0.31, { dos: 54, buste: 14, tete: -18, G: [-24, -48, 10, 14], D: [38, -16, 0, 12], bG: [48, 72, 12], bD: [48, 72, 12] }),
    corps(0, 1.12, { dos: 46, buste: 12, tete: -25, D: [60, -8, 0, 10], G: [-14, -48, 10, 10], bG: [40, 70, 10], bD: [40, 70, 10] })),
  // Le sprawl dans le vide.
  cle(K(2.0), corps(0.04, 0.3, { dos: 84, buste: 8, tete: -18, G: [-36, -54, 25, 20], D: [-28, -72, 30, 16], bG: [52, 50, 14], bD: [52, 50, 14] }),
    corps(0, 1.14, { dos: 38, buste: 10, tete: -20, D: [48, -8, 0, 10], G: [-16, -40, 5, 10], bG: [35, 60, 15], bD: [20, 45, 20] })),
  cle(K(2.2), corps(0.05, 0.3, { dos: 90, buste: 0, tete: -22, G: [-82, -90, 35, 16], D: [-84, -92, 40, 10], bG: [10, 100, 68], bD: [10, 100, 68] }),
    corps(0, 1.16, { dos: 24, buste: 8, tete: -18, D: [36, -4, 0, 10], G: [-6, -34, 0, 10], bG: [70, 90, 25], bD: [-75, -80, 30] })),
  // Un petit saut, les pieds joints, les bras ouverts pour l'élan.
  cle(K(2.4), etale, corps(0, 1.12, { dos: 12, buste: 6, tete: -10, D: [16, -18, 0, 8], G: [8, -24, 0, 8], bG: [90, 115, 25], bD: [-88, -92, 30] })),
  cle(K(2.6), etale, corps(-0.02, 1.1, { dos: 30, buste: 8, tete: -10, tourne: 6, D: [42, -4, 0, 10], G: [-6, -38, 5, 10], bG: [85, 105, 30], bD: [-80, -85, 30] })),
  // La roue par-dessus lui : la main droite au tapis, à côté de son épaule, le bras gauche ouvert ; la jambe gauche part
  // la première.
  cle(K(2.8), etale, corps(-0.08, 1.0, { dos: 66, buste: 14, tete: -10, tourne: 12, D: [50, -14, 0, 10], G: [-26, -44, 15, 10], bG: [45, 60, 40], bD: [10, 15, 14] })),
  cle(K(3.0), etale, corps(-0.17, 0.88, { y: 0.43, dos: 100, buste: 10, tete: 0, tourne: 22, D: [10, -14, 0, 10], G: [-100, -118, 40, 10], bG: [40, 40, 84], bD: [5, 5, -6] })),
  cle(K(3.1), etale, corps(-0.14, 0.79, { y: 0.45, dos: 126, buste: 6, tete: 5, tourne: 55, local: true, D: [70, 20, -30, 18], G: [-6, 18, -40, 22], bG: [80, 15, 88], bD: [150, 5, 22] })),
  cle(K(3.2), etale, corps(-0.1, 0.65, { y: 0.49, dos: 146, buste: 4, tete: 0, tourne: 98, local: true, D: [38, 30, -30, 32], G: [-2, 18, -40, 34], bG: [80, 15, 88], bD: [155, 5, 30] })),
  cle(K(3.3), etale, corps(-0.08, 0.53, { y: 0.47, dos: 156, buste: 4, tete: -12, tourne: 126, local: true, D: [12, 22, -30, 42], G: [2, 18, -40, 40], bG: [90, 20, 80], bD: [150, 25, 28] })),
  // Son épaule et sa poitrine roulent sur le dos du blanc.
  cle(K(3.4), etale, corps(-0.06, 0.44, { y: 0.43, dos: 152, buste: 4, tete: -22, tourne: 140, local: true, D: [30, 22, -30, 46], G: [2, 20, -40, 36], bG: [90, 40, 45], bD: [130, 50, 24] })),
  cle(K(3.5), etale, corps(-0.03, 0.36, { y: 0.38, dos: 138, buste: 6, tete: -24, tourne: 150, local: true, D: [64, 24, -30, 36], G: [2, 20, -40, 32], bG: [80, 50, 40], bD: [110, 60, 24] })),
  cle(K(3.6), etale, corps(0, 0.3, { y: 0.33, dos: 124, buste: 6, tete: -24, tourne: 160, local: true, D: [92, 22, -20, 30], G: [16, 14, -40, 32], bG: [60, 70, 34], bD: [70, 70, 28] })),
  cle(K(3.7), etale, corps(0.01, 0.26, { y: 0.31, dos: 110, buste: 6, tete: -28, tourne: 166, D: [30, -70, 35, 30], G: [-40, -72, 35, 32], bG: [-40, 15, 26], bD: [-40, 25, 30] })),
  // La poitrine écrasée sur le haut de son dos, un genou de chaque côté.
  cle(K(3.85), etale, corps(0.03, 0.24, { dos: 101, buste: 5, tete: -34, tourne: 168, D: [10, -84, 70, 31], G: [4, -84, 70, 31], bG: [-62, 2, 24], bD: [-62, 10, 26] })),
  cle(K(4.2), etale, corps(0.03, 0.23, { dos: 102, buste: 5, tete: -38, tourne: 170, D: [10, -84, 70, 31], G: [8, -84, 70, 31], bG: [-62, 2, 24], bD: [-62, 10, 26] })),
  cle(K(4.8), etale, corps(0.03, 0.23, { dos: 101, buste: 5, tete: -38, tourne: 170, D: [10, -84, 70, 31], G: [8, -84, 70, 31], bG: [-62, 2, 24], bD: [-62, 10, 26] })),
];

const deux = mainsDeux(instant);
const une = (ms: Main[], main: Main['main']) => ms.filter((m) => m.main === main);
type V = keyof typeof instant;
/** Une main posée (instants de la vidéo). Deux prises qui se suivent se chevauchent un peu : la main ne lâche jamais. */
const tient = (v: V, qui: Main['qui'], main: Main['main'], cible: string, part: number, de: number, a: number, leve = 0): Main[] => une(deux(v, qui, cible, cible, part, de, a, leve), main);
/** Au départ, les mains sur les bras de l'autre : la même prise dans toutes les versions, gardée jusqu'à l'instant `a`. */
const depart = (v: V, qui: Main['qui'], main: Main['main'], a: number): Main[] =>
  tient(v, qui, main, main === 'Gauche' ? 'brasDroit' : 'brasGauche', qui === 'attaquant' ? 0.4 : 0.5, 0, a).map((m) => ({ ...m, de: 0.31 }));
export const mains: Main[] = [
  // Réussie : le blanc garde ses mains sur les épaules, puis le dos du rouge ; celui-ci ne lâche que la main droite pour
  // passer le bras entre les jambes, puis ses deux mains finissent au tapis.
  ...depart('reussie', 'attaquant', 'Gauche', 3.1), ...depart('reussie', 'attaquant', 'Droit', 3.1),
  ...tient('reussie', 'attaquant', 'Gauche', 'brasDroit', 0.1, 2.9, 3.7), ...tient('reussie', 'attaquant', 'Droit', 'brasGauche', 0.1, 2.9, 4.6),
  ...tient('reussie', 'attaquant', 'Gauche', 'buste', 0.6, 3.5, 4.9),
  ...tient('reussie', 'attaquant', 'Droit', 'buste', 0.5, 4.4, 5.1), ...tient('reussie', 'attaquant', 'Droit', 'brasDroit', 0.1, 4.9, 99),
  ...tient('reussie', 'attaquant', 'Gauche', 'brasGauche', 0.05, 4.7, 5.35), ...tient('reussie', 'attaquant', 'Gauche', 'tapis', 0, 5.15, 99),
  ...depart('reussie', 'defenseur', 'Droit', 2.85), ...depart('reussie', 'defenseur', 'Gauche', 3.0),
  ...tient('reussie', 'defenseur', 'Gauche', 'brasDroit', 0.8, 2.85, 3.35), ...tient('reussie', 'defenseur', 'Gauche', 'cuisseDroit', 0.5, 3.2, 3.6),
  ...deux('reussie', 'defenseur', 'tapis', 'tapis', 0, 3.5, 99),
  // Bloquée : il le repousse des deux mains jusqu'au bout des bras ; l'autre se relève en appui sur les siennes.
  ...depart('bloquee', 'attaquant', 'Gauche', 3.1), ...depart('bloquee', 'attaquant', 'Droit', 3.1),
  ...tient('bloquee', 'attaquant', 'Gauche', 'brasDroit', 0.1, 2.92, 4.42), ...tient('bloquee', 'attaquant', 'Droit', 'brasGauche', 0.1, 2.92, 4.42),
  ...depart('bloquee', 'defenseur', 'Droit', 2.97), ...depart('bloquee', 'defenseur', 'Gauche', 3.1),
  ...tient('bloquee', 'defenseur', 'Gauche', 'brasDroit', 0.8, 2.94, 3.55),
  ...deux('bloquee', 'defenseur', 'tapis', 'tapis', 0, 3.5, 4.42),
  // Écrasée : le rouge garde le bras droit du blanc, le lève, sort dessous en appui sur la main droite, puis le ceinture.
  ...depart('ecrasee', 'attaquant', 'Gauche', 2.6), ...depart('ecrasee', 'attaquant', 'Droit', 2.6),
  ...tient('ecrasee', 'attaquant', 'Gauche', 'brasDroit', 0.1, 2.4, 3.7), ...tient('ecrasee', 'attaquant', 'Droit', 'brasGauche', 0.1, 2.4, 3.4),
  ...tient('ecrasee', 'attaquant', 'Gauche', 'tapis', 0, 3.72, 99), ...tient('ecrasee', 'attaquant', 'Droit', 'tapis', 0, 4.1, 99),
  ...depart('ecrasee', 'defenseur', 'Droit', 2.47), ...depart('ecrasee', 'defenseur', 'Gauche', 2.6),
  ...tient('ecrasee', 'defenseur', 'Gauche', 'brasDroit', 0.8, 2.44, 3.7), ...tient('ecrasee', 'defenseur', 'Gauche', 'avantBrasDroit', 0.6, 3.5, 4.08),
  ...tient('ecrasee', 'defenseur', 'Gauche', 'buste', 0.3, 4.15, 4.6), ...tient('ecrasee', 'defenseur', 'Droit', 'bassin', 0.2, 4.2, 4.8),
  ...tient('ecrasee', 'defenseur', 'Droit', 'tapis', 0, 3.14, 4.15),
  ...tient('ecrasee', 'defenseur', 'Gauche', 'cuisseGauche', 0.05, 4.4, 99), ...tient('ecrasee', 'defenseur', 'Droit', 'cuisseDroit', 0.1, 4.6, 99),
  // Contrée : la roue en appui sur la main droite, la gauche vient sur le dos du blanc, puis contre ses flancs.
  ...(['attaquant', 'defenseur'] as const).flatMap((q) => [...depart('contree', q, 'Gauche', 1.4), ...depart('contree', q, 'Droit', 1.4)]),
  ...deux('contree', 'attaquant', 'tapis', 'tapis', 0, 1.95, 99),
  ...tient('contree', 'defenseur', 'Droit', 'tapis', 0, 2.85, 99),
  ...tient('contree', 'defenseur', 'Gauche', 'buste', 0.5, 3.3, 3.75), ...tient('contree', 'defenseur', 'Gauche', 'tapis', 0, 3.65, 99),
];
export const branche = 0.95;
export const poses = { reussie, bloquee, contree, ecrasee };
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'attaquant', contree: 'defenseur', ecrasee: 'defenseur' };
export const effets: Effets = { instants: { reussie: [2.15], bloquee: [1.85], contree: [1.95, 3.5], ecrasee: [1.95] }, vues: { reussie: [[1.6, 3.1, 1.12]], contree: [[1.4, 4.4, 1.25]], bloquee: [[1.5, 3.3, 1.2]], ecrasee: [[1.5, 2.6, 1.08]] } };
