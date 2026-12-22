// Le bras roulé relevé sur la vidéo de Corentin (lot 1, 16/12/2026) : profil IMG_7713, pas de vidéo de face.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts.
// Les 4 versions prennent le même bras (le droit du défenseur, côté caméra) par-dessus l'épaule droite de l'attaquant, qui
// pivote toujours vers la caméra : rien n'est joué en miroir. Sans vue de face, les `x` sont déduits de ce qui cache quoi.
import type { CorpsCle, PoseVideo } from '../../src/moteur/clips-releves';
import { cle, corps, mainsDeux, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : les attentes sont raccourcies, la projection est à la vitesse réelle.
export const instant = {
  reussie: table([[2.2, 0], [2.6, 0.25], [3.0, 0.5], [3.4, 0.8], [5.5, 1.15], [5.8, 1.3], [6.2, 1.7], [6.4, 1.9], [7.0, 2.2], [7.4, 2.55], [9.0, 4.15], [9.4, 4.5], [11.6, 6.6]]),
  bloquee: table([[2.0, 0], [4.7, 1.7], [5.8, 2.8], [6.6, 3.6]]),
  ecrasee: table([[1.5, 0], [5.95, 1.7], [7.6, 3.35], [8.4, 4.15]]),
  contree: table([[1.5, 0], [6.1, 1.7], [9.0, 4.6], [9.5, 5.1]]),
};
const R = instant.reussie, B = instant.bloquee, E = instant.ecrasee, K = instant.contree;

type Bras = [number, number, number];
/** Remplace les bras d'un corps : [bras, avant-bras, écart] comptés depuis son buste. Écart au-delà de 90° : le coude plie vers le
 *  bas (bras levé devant, avant-bras pendant), ce qu'il faut pour passer par-dessus une épaule. */
const bras = (c: CorpsCle, gauche?: Bras, droit?: Bras): CorpsCle => {
  const r = (d: number) => Math.round((d * Math.PI / 180) * 100) / 100, un = (cote: string, b?: Bras) => (b ? { ['bras' + cote]: r(b[0]), ['avantBras' + cote]: r(b[1]), ['ecarteBras' + cote]: r(b[2]) } : {});
  return { ...c, pieces: { ...c.pieces, ...un('Gauche', gauche), ...un('Droit', droit) } };
};
/** Le défenseur : son bras droit passe par-dessus l'épaule droite de l'attaquant, l'avant-bras rabattu sur sa poitrine (puis, dans
 *  l'écrasée et la contrée, glisse autour de sa taille). */
const pris = (droit: Bras, c: CorpsCle, gauche?: Bras): CorpsCle => bras(c, gauche, droit);
/** L'attaquant serre ce bras : la main gauche sur l'avant-bras, devant son sternum ; la droite près de l'épaule de l'autre. */
const serre = (gauche: Bras, c: CorpsCle, droit?: Bras): CorpsCle => bras(c, gauche, droit);

const garde = DJ.reussie[0];
const reussie: PoseVideo[] = [
  garde,
  // Les mains se cherchent, il prend les poignets.
  cle(R(2.6), corps(0, 0.4, { dos: 36, buste: 10, tete: -30, G: [-26, -36, 0, 14], D: [46, 2, 0, 12], bG: [62, 80, 8], bD: [66, 82, 8] }),
    corps(0, 1.1, { dos: 34, buste: 12, tete: -20, D: [10, -8, 0, 10], G: [-12, -30, 0, 10], bG: [50, 85, 12], bD: [35, 60, 12] })),
  // Il entre, le pied droit devant.
  cle(R(3.0), corps(0.02, 0.54, { dos: 34, buste: 10, tete: -25, tourne: 14, G: [-32, -46, 5, 16], D: [62, 2, 0, 12], bG: [55, 85, 10], bD: [60, 80, 10] }),
    corps(-0.02, 1.1, { dos: 38, buste: 12, tete: -15, D: [14, -10, 0, 10], G: [-14, -32, 0, 10], bG: [55, 75, 12], bD: [45, 60, 14] })),
  // Au corps à corps : la tête côté caméra, la manche droite dans la main gauche.
  cle(R(3.4), serre([45, 92, -58], corps(0.06, 0.7, { dos: 22, buste: 10, tete: -5, tourne: 48, G: [-2, -28, 0, 32], D: [46, 0, 0, 30], bG: [35, 85, 10], bD: [60, 90, 20] })),
    corps(-0.04, 1.1, { dos: 42, buste: 12, tete: -5, D: [18, -12, 0, 10], G: [-18, -34, 0, 10], bG: [50, 70, 18], bD: [50, 80, 10] })),
  // Son bras droit passe sous l'aisselle et remonte : le bras du défenseur est pris.
  cle(R(5.5), serre([42, 65, -57], corps(0.07, 0.72, { dos: 22, buste: 8, tete: 6, tourne: 52, G: [6, -14, 0, 30], D: [30, -6, 0, 28], bG: [35, 100, -5], bD: [25, 130, 5] })),
    pris([72, 38, -8], corps(-0.04, 1.1, { dos: 36, buste: 12, tete: -5, D: [16, -10, 0, 10], G: [-16, -32, 0, 10], bG: [35, 60, 14], bD: [70, 85, 0] }))),
  cle(R(5.8), serre([40, 72, -59], corps(0.06, 0.74, { dos: 20, buste: 8, tete: 5, tourne: 64, G: [8, -10, 0, 28], D: [24, -8, 0, 22], bG: [45, 110, -5], bD: [30, 140, 5] })),
    pris([82, 18, -7], corps(-0.04, 1.1, { dos: 32, buste: 12, tete: -5, D: [16, -8, 0, 10], G: [-16, -30, 0, 10], bG: [30, 55, 14], bD: [80, 95, 0] }))),
  // Le pivot : le pied gauche passe derrière, son dos vient contre la poitrine de l'autre.
  cle(R(6.0), serre([0, 85, -120], corps(0.04, 0.83, { dos: 10, buste: 6, tete: 0, tourne: 104, G: [22, -30, 20, 16], D: [28, -14, 0, 10], bG: [34, 112, -28], bD: [28, 97, -30] })),
    pris([18, 95, 70], corps(-0.03, 1.1, { dos: 24, buste: 10, tete: -10, tourne: 6, D: [14, -8, 0, 10], G: [-14, -26, 0, 10], bG: [25, 50, 14], bD: [85, 105, 0] }))),
  cle(R(6.2), serre([-38, 92, -193], corps(-0.02, 0.9, { dos: 10, buste: 6, tete: 8, tourne: 142, G: [44, -44, 20, 10], D: [50, -26, 0, 8], bG: [38, 112, -34], bD: [42, 118, -26] }), [100, 146, -32]),
    pris([-61, 60, 149], corps(0.06, 1.1, { dos: 28, buste: 14, tete: -15, tourne: 16, D: [12, -8, 0, 10], G: [-14, -26, 0, 10], bG: [20, 45, 14], bD: [90, 110, 0] }))),
  // Dos contre poitrine, les hanches dessous, le bras serré sur son épaule droite.
  cle(R(6.4), serre([-32, 106, -194], corps(-0.04, 0.92, { dos: 12, buste: 8, tete: 10, tourne: 172, G: [46, -50, 25, 10], D: [54, -30, 0, 8], bG: [45, 100, -39], bD: [38, 140, -35] })),
    pris([-52, 50, 160], corps(0.1, 1.1, { dos: 33, buste: 14, tete: -16, tourne: 26, D: [16, -14, 0, 10], G: [-14, -30, 0, 10], bG: [15, 40, 14], bD: [95, 115, 0] }))),
  cle(R(7.0), serre([-30, 116, -200], corps(-0.04, 0.92, { dos: 12, buste: 10, tete: 10, tourne: 176, G: [48, -54, 28, 10], D: [56, -34, 0, 8], bG: [46, 95, -39], bD: [37, 140, -35] })),
    pris([-54, 47, 160], corps(0.1, 1.1, { dos: 34, buste: 14, tete: -16, tourne: 28, D: [18, -14, 0, 10], G: [-14, -30, 0, 10], bG: [10, 35, 14], bD: [95, 115, 0] }))),
  // Il se laisse tomber à genoux : l'autre est tiré sur son dos.
  cle(R(7.4), serre([-34, 114, -194], corps(-0.04, 0.92, { dos: 16, buste: 8, tete: 18, tourne: 177, G: [50, -78, 45, 10], D: [76, -62, 35, 8], bG: [52, 92, -42], bD: [36, 142, -34] })),
    pris([-66, 24, 162], corps(0.1, 1.09, { dos: 47, buste: 14, tete: -20, tourne: 28, D: [26, -22, 0, 10], G: [-14, -42, 8, 10], bG: [5, 30, 14], bD: [90, 110, 0] }))),
  cle(R(7.6), serre([-40, 110, -188], corps(-0.04, 0.93, { dos: 20, buste: 8, tete: 22, tourne: 180, G: [40, -86, 60, 10], D: [42, -86, 60, 8], bG: [50, 82, -43], bD: [24, 130, -30] })),
    pris([-60, 30, 164], corps(0.1, 1.1, { dos: 53, buste: 16, tete: -20, tourne: 26, D: [26, -16, 5, 14], G: [-28, -42, 15, 12], bG: [0, 25, 14], bD: [85, 105, 0] }))),
  cle(R(7.8), serre([-64, 106, -182], corps(-0.02, 0.94, { dos: 42, buste: 12, tete: 26, tourne: 180, G: [52, -88, 110, 10], D: [54, -88, 110, 8], bG: [30, 58, -42], bD: [6, 114, -33] })),
    pris([-86, 8, 169], corps(0.08, 1.06, { dos: 64, buste: 16, tete: -14, tourne: 18, D: [42, -22, 10, 22], G: [-40, -60, 25, 14], bG: [0, 20, 14], bD: [70, 90, 0] }))),
  // Il s'enroule vers l'avant, l'autre bascule par-dessus son épaule.
  cle(R(8.0), serre([-26, 118, -205], corps(0, 0.95, { dos: 52, buste: 26, tete: 25, tourne: 180, G: [62, -90, 160, 10], D: [64, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-92, 18, 171], corps(0.06, 0.9, { y: 0.4, dos: 80, buste: 16, tete: 5, tourne: 8, local: true, D: [98, 90, -20, 36], G: [80, 70, -20, 34], bG: [60, 40, 14], bD: [0, 0, 0] }))),
  cle(R(8.1), serre([-30, 120, -206], corps(0, 0.95, { dos: 57, buste: 34, tete: 65, tourne: 182, G: [60, -90, 160, 10], D: [62, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-90, 22, 176], corps(0.06, 0.85, { y: 0.39, dos: 90, buste: 30, tete: 20, local: true, D: [84, 102, -20, 38], G: [74, 92, -20, 36], bG: [60, 40, 14], bD: [0, 0, 0] }))),
  cle(R(8.2), serre([-30, 118, -205], corps(0, 0.95, { dos: 58, buste: 37, tete: 65, tourne: 184, G: [59, -90, 160, 10], D: [61, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-85, 25, 180], corps(0.07, 0.8, { y: 0.39, dos: 96, buste: 40, tete: 30, tourne: -3, local: true, D: [70, 110, -20, 38], G: [64, 102, -20, 36], bG: [50, 40, 14], bD: [0, 0, 0] }))),
  cle(R(8.3), serre([-22, 90, -178], corps(0, 0.95, { dos: 58, buste: 38, tete: 65, tourne: 186, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-81, 23, 184], corps(0.09, 0.75, { y: 0.39, dos: 102, buste: 48, tete: 36, tourne: -8, local: true, D: [78, 116, -20, 36], G: [50, 84, -20, 34], bG: [45, 40, 16], bD: [0, 0, 0] }))),
  cle(R(8.4), serre([-18, 72, -164], corps(0, 0.95, { dos: 58, buste: 38, tete: 65, tourne: 187, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-54, 42, 188], corps(0.12, 0.68, { y: 0.39, dos: 120, buste: 46, tete: 48, tourne: -15, local: true, D: [100, 132, -20, 26], G: [18, 30, -30, 24], bG: [40, 40, 18], bD: [0, 0, 0] }))),
  cle(R(8.5), serre([-22, 80, -166], corps(0, 0.95, { dos: 58, buste: 38, tete: 65, tourne: 188, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-30, 48, 188], corps(0.17, 0.6, { y: 0.31, dos: 151, buste: 46, tete: 46, tourne: -26, local: true, D: [112, 135, -20, 14], G: [4, 10, -30, 10], bG: [40, 40, 20], bD: [0, 0, 0] }))),
  cle(R(8.6), serre([-40, 98, -188], corps(0, 0.95, { dos: 58, buste: 38, tete: 65, tourne: 188, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([-18, 38, 184], corps(0.23, 0.51, { y: 0.22, dos: 186, buste: 42, tete: 34, tourne: -34, local: true, D: [112, 132, -20, 16], G: [8, 8, -30, 12], bG: [45, 50, 25], bD: [0, 0, 0] }))),
  // Le dos au tapis, la tête contre lui ; les jambes retombent.
  cle(R(8.8), serre([-43, 105, -198], corps(0, 0.95, { dos: 58, buste: 38, tete: 65, tourne: 188, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([12, 34, 178], corps(0.3, 0.42, { dos: 258, buste: 12, tete: 18, tourne: -38, local: true, D: [80, 105, -20, 22], G: [2, 5, -20, 12], bG: [110, 30, 25], bD: [0, 0, 0] }))),
  cle(R(9.0), serre([-43, 105, -198], corps(0, 0.95, { dos: 57, buste: 36, tete: 65, tourne: 189, G: [59, -90, 160, 10], D: [61, -90, 160, 8], bG: [25, 120, -15], bD: [25, 120, -10] })),
    pris([6, 33, 168], corps(0.3, 0.39, { dos: 270, buste: 2, tete: 15, tourne: -38, local: true, D: [62, 90, 0, 24], G: [10, 5, -20, 14], bG: [70, 25, 25], bD: [0, 0, 0] }))),
  // Il se redresse en gardant le bras, passe le sien par-dessus la tête de l'autre.
  cle(R(9.4), serre([-80, 64, -187], corps(0.02, 0.93, { dos: 56, buste: 16, tete: 5, tourne: 192, G: [64, -90, 160, 10], D: [66, -90, 160, 8], bG: [50, 85, 0], bD: [55, 90, 5] })),
    pris([-4, 40, 165], corps(0.3, 0.37, { dos: 270, buste: 0, tete: 15, tourne: -36, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [160, 15, 0] }))),
  cle(R(9.8), serre([-89, 63, -197], corps(0.12, 0.87, { dos: 46, buste: 14, tete: 5, tourne: 205, G: [36, -84, 120, 14], D: [38, -84, 120, 10], bG: [50, 100, 0], bD: [60, 75, 5] })),
    pris([-25, 22, 155], corps(0.3, 0.36, { dos: 270, buste: 0, tete: 12, tourne: -35, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [150, 15, 0] }))),
  // Il tourne autour de l'épaule, le dos à la caméra.
  cle(R(10.2), serre([-60, 60, -150], corps(0.26, 0.79, { dos: 46, buste: 14, tete: 5, tourne: 255, G: [22, -50, 30, 52], D: [36, -84, 60, 14], bG: [45, 110, 0], bD: [40, 50, 10] })),
    pris([30, 70, 85], corps(0.3, 0.36, { dos: 270, buste: 0, tete: 10, tourne: -35, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [140, 20, 0] }))),
  cle(R(10.4), serre([-20, 75, -95], corps(0.34, 0.74, { dos: 18, buste: 12, tete: 0, tourne: 284, G: [118, 40, 0, 38], D: [122, 44, 0, 6], bG: [35, 105, 0], bD: [20, 30, 15] })),
    pris([56, 88, 42], corps(0.3, 0.36, { dos: 270, buste: 0, tete: 10, tourne: -35, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [140, 20, 0] }))),
  // Il s'assoit contre elle.
  cle(R(10.6), serre([8, 88, -55], corps(0.37, 0.7, { dos: 4, buste: 10, tete: 0, tourne: 308, G: [146, 60, 0, 26], D: [146, 62, 0, 10], bG: [30, 100, 0], bD: [0, 10, 20] })),
    pris([78, 104, 0], corps(0.3, 0.36, { dos: 270, buste: 0, tete: 10, tourne: -35, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [130, 20, 0] }))),
  cle(R(11.0), serre([18, 98, -38], corps(0.38, 0.67, { dos: -4, buste: 8, tete: 5, tourne: 345, G: [150, 60, 0, 24], D: [144, 64, 0, 10], bG: [15, 90, 5], bD: [-20, -8, 25] })),
    pris([80, 96, -14], corps(0.3, 0.36, { dos: 270, buste: 0, tete: 10, tourne: -35, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [130, 20, 0] }))),
  // Assis contre son épaule, le bras toujours serré : il contrôle.
  cle(R(11.5), serre([18, 98, -38], corps(0.38, 0.67, { dos: -8, buste: 8, tete: 5, tourne: 352, G: [150, 60, 0, 28], D: [92, 87, -75, 8], bG: [15, 90, 5], bD: [-20, -8, 25] })),
    pris([80, 94, -12], corps(0.3, 0.36, { dos: 270, buste: 0, tete: 10, tourne: -35, local: true, D: [58, 85, 0, 26], G: [8, 6, -20, 14], bG: [0, 8, 28], bD: [130, 20, 0] }))),
];
// Il arrache son bras, repousse l'autre dans le dos : séparés, ils se remettent en garde.
const bloquee: PoseVideo[] = [
  cle(B(4.9), serre([-33, 104, -195], corps(-0.02, 0.88, { dos: 20, buste: 8, tete: 8, tourne: 150, G: [30, -44, 15, 10], D: [42, -24, 0, 8], bG: [45, 112, -30], bD: [42, 120, -26] }), [100, 148, -8]),
    pris([-58, 62, 152], corps(0.05, 1.13, { dos: 20, buste: 14, tete: -12, tourne: 14, D: [12, -8, 0, 10], G: [-16, -28, 0, 10], bG: [60, 70, 0], bD: [85, 100, 0] }))),
  // Le bras sort par-dessus la tête, la main gauche pousse dans le dos.
  cle(B(5.0), serre([-28, 108, -180], corps(0.02, 0.84, { dos: 24, buste: 10, tete: -4, tourne: 152, G: [12, -38, 10, 10], D: [32, -20, 0, 8], bG: [55, 130, -15], bD: [50, 130, -15] }), [80, 146, -30]),
    pris([2, 66, 150], corps(0.02, 1.16, { dos: 2, buste: 4, tete: -5, tourne: -14, D: [18, -6, 0, 12], G: [-14, -32, 5, 12], bG: [70, 76, 10], bD: [140, 195, 15] }))),
  cle(B(5.1), serre([-10, 110, -140], corps(0.02, 0.77, { dos: 26, buste: 10, tete: -6, tourne: 152, G: [-4, -40, 15, 10], D: [28, -14, 0, 10], bG: [55, 130, -10], bD: [50, 130, -10] }), [66, 146, -42]),
    pris([20, 14, 118], corps(-0.03, 1.16, { dos: -11, buste: 0, tete: -5, tourne: -44, D: [36, 6, 0, 12], G: [-14, -34, 0, 12], bG: [72, 78, 35], bD: [130, 150, 50] }))),
  cle(B(5.2), serre([28, 114, -108], corps(0.02, 0.69, { dos: 18, buste: 8, tete: -6, tourne: 142, G: [-12, -50, 20, 12], D: [26, -8, 0, 10], bG: [55, 135, 0], bD: [50, 130, 0] }), [66, 142, -60]),
    pris([42, 10, 80], corps(-0.02, 1.21, { dos: -10, buste: 2, tete: -5, tourne: -62, D: [26, -20, 10, 24], G: [6, -12, 0, 18], bG: [70, 76, 45], bD: [70, 80, 75] }))),
  cle(B(5.3), serre([76, 138, -76], corps(0.03, 0.6, { dos: 10, buste: 6, tete: -4, tourne: 116, G: [4, -50, 20, 14], D: [18, -12, 0, 14], bG: [62, 150, 0], bD: [50, 130, 0] }), [70, 136, -70]),
    pris([45, 12, 52], corps(-0.01, 1.29, { dos: 0, buste: 4, tete: -5, tourne: -60, D: [4, -26, 15, 30], G: [14, -6, 0, 20], bG: [70, 76, 40], bD: [20, 40, 55] }))),
  // Il se retourne face à lui ; l'autre est déjà reculé, le pied gauche devant.
  cle(B(5.4), serre([92, 140, -76], corps(0.04, 0.52, { dos: 6, buste: 6, tete: -2, tourne: 86, G: [18, -22, 10, 18], D: [16, -10, 0, 18], bG: [62, 150, 0], bD: [45, 110, 5] }), [66, 130, -70]),
    pris([30, 20, 8], corps(0, 1.36, { dos: 6, buste: 6, tete: -8, tourne: -46, D: [-14, -34, 5, 26], G: [24, -2, 0, 18], bG: [70, 76, 25], bD: [25, 50, 30] }))),
  cle(B(5.5), serre([86, 128, -70], corps(0.05, 0.45, { dos: 10, buste: 8, tete: -6, tourne: 58, G: [2, -18, 0, 34], D: [28, -8, 0, 18], bG: [60, 140, 0], bD: [50, 95, 5] }), [62, 110, -64]),
    pris([45, 35, -15], corps(0, 1.4, { dos: 12, buste: 8, tete: -14, tourne: -36, D: [-20, -36, 0, 22], G: [32, 0, 0, 16], bG: [70, 78, 15], bD: [25, 60, 15] }))),
  cle(B(5.65), corps(0.03, 0.37, { dos: 20, buste: 10, tete: -16, tourne: 34, G: [-18, -32, 0, 28], D: [42, 0, 0, 14], bG: [62, 115, 2], bD: [58, 85, 6] }),
    corps(0, 1.41, { dos: 20, buste: 10, tete: -18, tourne: -28, D: [-20, -36, 0, 20], G: [36, 2, 0, 14], bG: [66, 78, 10], bD: [35, 70, 10] })),
  // Retour en garde.
  cle(B(5.9), corps(0, 0.31, { dos: 34, buste: 10, tete: -28, tourne: 14, G: [-26, -38, 0, 18], D: [52, 6, 0, 12], bG: [64, 92, 6], bD: [64, 86, 8] }),
    corps(0, 1.41, { dos: 28, buste: 18, tete: -22, tourne: -18, D: [-20, -38, 0, 16], G: [40, 4, 0, 12], bG: [33, 83, 2], bD: [33, 83, 2] })),
  cle(B(6.5), corps(0, 0.3, { dos: 38, buste: 12, tete: -32, tourne: 8, G: [-26, -40, 0, 16], D: [54, 4, 0, 12], bG: [62, 88, 6], bD: [64, 84, 8] }),
    corps(0, 1.41, { dos: 36, buste: 20, tete: -28, tourne: -14, D: [-22, -40, 0, 16], G: [44, 4, 0, 12], bG: [32, 84, 2], bD: [32, 84, 2] })),
];

// Il passe derrière, côté caméra, ceinture la taille et tire l'autre au tapis.
const ecrasee: PoseVideo[] = [
  cle(E(6.15), serre([-35, 102, -194], corps(-0.03, 0.93, { dos: 12, buste: 8, tete: 8, tourne: 168, G: [40, -36, 10, 10], D: [48, -24, 0, 8], bG: [45, 105, -36], bD: [40, 132, -30] }), [105, 146, -6]),
    pris([-55, 50, 158], corps(0.11, 1.15, { dos: 36, buste: 14, tete: 4, tourne: 24, D: [32, -6, 10, 24], G: [-14, -36, 8, 10], bG: [50, 80, -5], bD: [90, 110, 0] }), [68, 60, -68])),
  // Le grand pas du pied droit, les hanches descendent.
  cle(E(6.35), serre([-30, 100, -190], corps(-0.04, 0.96, { dos: 16, buste: 10, tete: 4, tourne: 178, G: [36, -40, 10, 10], D: [48, -28, 0, 8], bG: [46, 95, -39], bD: [40, 135, -30] }), [72, 142, -28]),
    pris([-44, 26, 170], corps(0.21, 1.18, { dos: 45, buste: 12, tete: 6, tourne: 28, D: [36, 2, 0, 42], G: [-10, -54, 20, 12], bG: [60, 100, -10], bD: [80, 110, -10] }), [80, 80, -68])),
  cle(E(6.55), serre([12, 82, -105], corps(-0.05, 1.0, { dos: 26, buste: 10, tete: -6, tourne: 180, G: [44, -46, 15, 10], D: [58, -32, 0, 8], bG: [60, 95, -10], bD: [45, 85, 10] }), [40, 96, -44]),
    pris([-60, 12, 184], corps(0.23, 1.2, { dos: 44, buste: 12, tete: -2, tourne: 32, D: [50, -6, 0, 42], G: [12, -74, 40, 12], bG: [60, 110, -10], bD: [65, 110, -10] }), [77, 82, -66])),
  cle(E(6.75), serre([60, 70, -45], corps(-0.05, 1.05, { dos: 36, buste: 12, tete: -10, tourne: 180, G: [56, -58, 30, 10], D: [72, -46, 10, 8], bG: [75, 95, 0], bD: [50, 85, 10] }), [34, 88, -46]),
    pris([-70, 14, 179], corps(0.21, 1.25, { dos: 42, buste: 14, tete: 0, tourne: 34, D: [64, -8, 0, 40], G: [18, -80, 60, 12], bG: [60, 110, -10], bD: [55, 105, -10] }), [80, 50, -55])),
  // Les genoux touchent : il le tire en arrière sur ses cuisses.
  cle(E(6.95), serre([122, 30, -28], corps(-0.05, 1.1, { dos: 50, buste: 14, tete: -14, tourne: 180, G: [50, -84, 80, 10], D: [62, -76, 50, 8], bG: [66, 90, 2], bD: [34, 84, -12] }), [36, 84, -46]),
    pris([-86, 8, 177], corps(0.18, 1.27, { dos: 42, buste: 14, tete: -2, tourne: 32, D: [74, -26, 20, 32], G: [14, -88, 110, 12], bG: [55, 105, -10], bD: [50, 100, -10] }), [84, 20, -44])),
  cle(E(7.15), serre([152, 8, -28], corps(-0.05, 1.14, { dos: 70, buste: 20, tete: -12, tourne: 180, G: [58, -88, 130, 10], D: [64, -86, 110, 8], bG: [70, 72, 2], bD: [12, 92, -22] }), [30, 110, -56]),
    pris([-76, 18, 179], corps(0.17, 1.31, { dos: 50, buste: 16, tete: 0, tourne: 30, D: [62, -70, 80, 22], G: [16, -90, 150, 12], bG: [45, 95, -10], bD: [45, 95, -10] }), [66, 32, -28])),
  // À genoux, plié sous lui, le bras gauche tendu devant ; l'autre couché sur son dos.
  cle(E(7.4), serre([160, 4, -27], corps(-0.05, 1.16, { dos: 77, buste: 22, tete: 6, tourne: 180, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [66, 66, 2], bD: [4, 92, -24] }), [18, 128, -62]),
    pris([-57, 30, 179], corps(0.16, 1.37, { dos: 58, buste: 18, tete: 0, tourne: 28, D: [52, -86, 150, 20], G: [38, -90, 160, 12], bG: [40, 90, -10], bD: [40, 90, -10] }), [69, 52, -30])),
  cle(E(7.8), serre([160, 4, -27], corps(-0.05, 1.16, { dos: 77, buste: 22, tete: 8, tourne: 180, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [66, 66, 2], bD: [4, 92, -24] }), [18, 128, -62]),
    pris([-56, 31, 179], corps(0.16, 1.38, { dos: 62, buste: 18, tete: 2, tourne: 27, D: [52, -86, 150, 20], G: [38, -90, 160, 12], bG: [40, 90, -10], bD: [40, 90, -10] }), [70, 74, -33])),
  cle(E(8.3), serre([160, 4, -27], corps(-0.05, 1.16, { dos: 77, buste: 22, tete: 8, tourne: 180, G: [58, -90, 160, 10], D: [60, -90, 160, 8], bG: [66, 66, 2], bD: [4, 92, -24] }), [18, 128, -62]),
    pris([-58, 30, 178], corps(0.16, 1.38, { dos: 55, buste: 18, tete: -2, tourne: 27, D: [52, -86, 150, 20], G: [38, -90, 160, 12], bG: [40, 90, -10], bD: [40, 90, -10] }), [72, 110, -38])),
];

// Il ceinture, passe la jambe droite devant, cambre et projette l'autre par-dessus lui ; il se retourne et finit dessus.
const contree: PoseVideo[] = [
  cle(K(6.4), serre([-33, 106, -195], corps(-0.04, 0.92, { dos: 14, buste: 10, tete: 12, tourne: 172, G: [52, -52, 22, 10], D: [58, -36, 0, 8], bG: [45, 100, -39], bD: [38, 140, -35] }), [104, 146, 20]),
    pris([-60, 44, 158], corps(0.1, 1.1, { dos: 32, buste: 14, tete: -16, tourne: 28, D: [14, -8, 0, 12], G: [-14, -26, 0, 10], bG: [30, 60, 5], bD: [95, 115, 0] }), [73, 21, -34])),
  cle(K(6.6), serre([-30, 108, -190], corps(-0.03, 0.93, { dos: 26, buste: 12, tete: 6, tourne: 178, G: [44, -34, 5, 10], D: [48, -26, 0, 8], bG: [50, 95, -30], bD: [45, 125, -25] }), [60, 146, -62]),
    pris([-98, 14, 153], corps(0.13, 1.05, { dos: 20, buste: 12, tete: -10, tourne: 46, D: [34, -16, 10, 20], G: [4, -26, 0, 16], bG: [60, 100, -5], bD: [35, 65, 15] }), [72, 16, -38])),
  cle(K(6.75), serre([2, 94, -135], corps(-0.02, 0.95, { dos: 30, buste: 12, tete: 0, tourne: 180, G: [42, -32, 5, 10], D: [46, -24, 0, 8], bG: [50, 90, -15], bD: [45, 110, -10] }), [34, 124, -62]),
    pris([-118, 10, 153], corps(0.17, 1.03, { dos: 10, buste: 10, tete: -4, tourne: 68, D: [44, -22, 5, 26], G: [32, -32, 0, 20], bG: [60, 110, 0], bD: [60, 110, 0] }), [70, 10, -45])),
  // De côté, les jambes écartées autour des siennes.
  cle(K(6.9), serre([42, 78, -62], corps(-0.03, 0.97, { dos: 32, buste: 12, tete: 0, tourne: 180, G: [40, -32, 5, 10], D: [46, -26, 0, 8], bG: [50, 85, 0], bD: [45, 100, 0] }), [22, 108, -62]),
    pris([-120, 16, 150], corps(0.19, 1.0, { dos: 2, buste: 8, tete: 0, tourne: 90, D: [54, -36, 0, 24], G: [54, -36, 0, 20], bG: [60, 110, 0], bD: [60, 110, 0] }), [66, 8, -50])),
  cle(K(7.1), serre([56, 62, -46], corps(-0.03, 1.0, { dos: 38, buste: 12, tete: 0, tourne: 180, G: [42, -34, 5, 10], D: [48, -30, 0, 8], bG: [50, 80, 5], bD: [40, 80, 5] }), [24, 96, -60]),
    pris([-120, 12, 155], corps(0.21, 1.0, { dos: -12, buste: 8, tete: 0, tourne: 180, roule: -90, local: true, D: [60, 100, 0, 28], G: [60, 100, 0, 14], bG: [65, 50, 0], bD: [65, 50, 0] }), [66, 7, -45])),
  // Les hanches dessous, il se penche et le soulève.
  cle(K(7.3), corps(-0.02, 1.04, { dos: 52, buste: 14, tete: -4, tourne: 180, roule: 10, local: true, G: [82, 60, 0, 10], D: [84, 56, 0, 8], bG: [60, 40, 10], bD: [50, 40, 10] }),
    pris([-122, 9, 161], corps(0.19, 1.0, { dos: -30, buste: 8, tete: 0, tourne: 180, roule: -86, local: true, D: [62, 102, 0, 54], G: [52, 100, 0, -4], bG: [65, 50, 0], bD: [65, 50, 0] }), [64, 8, -37])),
  cle(K(7.45), corps(-0.01, 1.1, { y: 0.46, dos: 66, buste: 10, tete: 0, tourne: 180, roule: 30, local: true, G: [22, 30, -20, 12], D: [108, 66, 0, 20], bG: [60, 50, 20], bD: [50, 40, 10] }),
    pris([-132, 4, 160], corps(0.15, 1.0, { dos: -45, buste: 6, tete: 0, tourne: 180, roule: -78, local: true, D: [50, 92, 0, 70], G: [38, 90, 0, -22], bG: [65, 50, 0], bD: [65, 50, 0] }), [53, 9, -32])),
  cle(K(7.6), corps(0, 1.12, { y: 0.5, dos: 82, buste: 4, tete: 0, tourne: 180, roule: 78, local: true, G: [10, 20, -20, 14], D: [40, 30, -10, 40], bG: [60, 60, 30], bD: [50, 40, 10] }),
    pris([-122, 66, 150], corps(0.08, 1.0, { dos: -58, buste: 2, tete: 0, tourne: 180, roule: -58, local: true, D: [42, 84, 0, 70], G: [18, 80, 0, -28], bG: [65, 50, 0], bD: [65, 50, 0] }), [45, 7, -31])),
  cle(K(7.7), corps(0, 1.1, { y: 0.48, dos: 88, buste: 0, tete: 0, tourne: 180, roule: 112, local: true, G: [22, 25, -20, 14], D: [0, 40, -10, 50], bG: [70, 50, 30], bD: [50, 40, 10] }),
    pris([-112, 82, 160], corps(0.05, 1.01, { dos: -69, buste: -2, tete: 0, tourne: 180, roule: -40, local: true, D: [43, 100, 0, 56], G: [14, 96, 0, -25], bG: [65, 50, 0], bD: [65, 50, 0] }), [49, 5, -27])),
  cle(K(7.8), corps(0, 1.06, { y: 0.45, dos: 93, buste: 2, tete: 0, tourne: 180, roule: 146, local: true, G: [42, 35, -20, 14], D: [-14, 60, -10, 40], bG: [95, 30, 25], bD: [34, 60, 0] }),
    pris([-104, 88, 164], corps(0.03, 1.02, { dos: -76, buste: -4, tete: 0, tourne: 180, roule: -25, local: true, D: [48, 112, 0, 42], G: [15, 112, 0, -14], bG: [65, 50, 0], bD: [65, 50, 0] }), [51, 8, -23])),
  // Pont : tous les deux sur le dos, l'autre par-dessus, les jambes en l'air.
  cle(K(7.9), corps(0.01, 1.01, { y: 0.32, dos: 93, buste: 4, tete: 0, tourne: 180, roule: 168, local: true, G: [68, 50, -20, 14], D: [12, 50, -20, 8], bG: [125, 20, 25], bD: [16, 62, 0] }),
    pris([-96, 90, 166], corps(0.01, 1.02, { dos: -84, buste: -4, tete: 0, tourne: 180, roule: -12, local: true, D: [34, 108, 0, 34], G: [22, 108, 0, 20], bG: [65, 50, 0], bD: [65, 50, 0] }), [50, 14, -23])),
  cle(K(8.0), corps(0.03, 0.95, { y: 0.23, dos: 92, buste: 6, tete: 5, tourne: 181, roule: 188, local: true, G: [86, 45, -20, 14], D: [40, 60, -20, 8], bG: [150, 12, 20], bD: [10, 60, 0] }),
    pris([-90, 88, 168], corps(0, 1.02, { dos: -90, buste: 0, tete: 5, tourne: 180, roule: -4, local: true, D: [32, 100, 0, 34], G: [32, 100, 0, 32], bG: [65, 50, 0], bD: [65, 50, 0] }), [36, 50, -23])),
  // L'attaquant roule vers la caméra et tombe sur le côté gauche.
  cle(K(8.15), corps(0.1, 0.87, { y: 0.16, dos: 90, buste: 8, tete: 8, tourne: 184, roule: 218, local: true, G: [95, 40, -20, 10], D: [70, 50, -20, 10], bG: [158, 12, 10], bD: [14, 55, 0] }),
    pris([-72, 74, 180], corps(-0.02, 1.02, { dos: -90, buste: 4, tete: 5, tourne: 180, roule: 6, local: true, D: [42, 100, 0, 32], G: [42, 100, 0, 30], bG: [65, 50, 0], bD: [65, 50, 0] }), [22, 90, -18])),
  cle(K(8.3), corps(0.2, 0.79, { dos: 90, buste: 8, tete: 8, tourne: 190, roule: 250, local: true, G: [104, 42, -10, 4], D: [92, 50, -10, 8], bG: [160, 12, 0], bD: [20, 45, 0] }),
    pris([-57, 40, 186], corps(-0.03, 1.01, { dos: -90, buste: 4, tete: 0, tourne: 180, roule: 44, local: true, D: [52, 90, -20, 16], G: [46, 95, -20, 14], bG: [65, 50, 0], bD: [65, 50, 0] }), [42, 70, 10])),
  // Le défenseur se retourne sur lui sans lâcher la taille.
  cle(K(8.45), corps(0.23, 0.74, { dos: 90, buste: 10, tete: 10, tourne: 194, roule: 266, local: true, G: [110, 42, -10, 0], D: [98, 36, -10, 4], bG: [160, 12, 0], bD: [26, 32, -6] }),
    pris([-46, 46, 148], corps(0.0, 1.01, { dos: -88, buste: 4, tete: 0, tourne: 180, roule: 96, local: true, D: [40, 85, -30, 14], G: [36, 95, -30, 12], bG: [60, 50, 0], bD: [60, 50, 0] }), [97, 34, -32])),
  cle(K(8.6), corps(0.23, 0.71, { dos: 90, buste: 10, tete: 10, tourne: 196, roule: 270, local: true, G: [112, 42, 0, 0], D: [90, 40, 0, -10], bG: [160, 12, 0], bD: [26, 25, 0] }),
    pris([-26, 120, 104], corps(0.13, 1.0, { dos: -82, buste: 4, tete: -12, tourne: 180, roule: 146, local: true, D: [56, 92, -50, 14], G: [44, 100, -50, 14], bG: [60, 50, 0], bD: [60, 50, 0] }), [102, 26, -42])),
  // À genoux derrière, couché sur ses côtes : il contrôle.
  cle(K(8.8), corps(0.23, 0.7, { dos: 90, buste: 10, tete: 10, tourne: 196, roule: 270, local: true, G: [112, 42, 0, 0], D: [84, 48, 0, -18], bG: [160, 12, 0], bD: [20, 25, 0] }),
    pris([-29, 110, 95], corps(0.16, 0.96, { dos: -73, buste: 8, tete: -24, tourne: 180, roule: 178, local: true, D: [48, 70, -70, 16], G: [42, 74, -70, 14], bG: [60, 50, 0], bD: [60, 50, 0] }), [95, 14, -55])),
  cle(K(9.15), corps(0.23, 0.7, { dos: 90, buste: 10, tete: 10, tourne: 196, roule: 270, local: true, G: [112, 42, 0, 0], D: [84, 48, 0, -18], bG: [160, 12, 0], bD: [20, 25, 0] }),
    pris([-30, 118, 88], corps(0.16, 0.96, { dos: -73, buste: 8, tete: -24, tourne: 180, roule: 178, local: true, D: [48, 70, -70, 16], G: [42, 74, -70, 14], bG: [60, 50, 0], bD: [60, 50, 0] }), [96, 12, -56])),
  // Il se redresse, la main sur sa hanche.
  cle(K(9.4), corps(0.23, 0.7, { dos: 90, buste: 10, tete: 10, tourne: 196, roule: 270, local: true, G: [112, 42, 0, 0], D: [83, 50, 0, -18], bG: [160, 12, 0], bD: [20, 25, 0] }),
    pris([-33, 138, 89], corps(0.14, 1.03, { dos: -52, buste: 14, tete: -16, tourne: 180, roule: 180, local: true, D: [98, 144, -70, 16], G: [94, 146, -70, 14], bG: [60, 50, 0], bD: [60, 50, 0] }), [66, 46, -24])),
];
const deux = mainsDeux(instant);
const une = (ms: Main[], main: Main['main']) => ms.filter((m) => m.main === main);
const toutes = (ms: Main[]): Main[] => ms.map(({ versions: _, ...m }) => m);
export const mains: Main[] = [
  // Au départ, les mains sur les avant-bras de l'autre (toutes les versions).
  ...toutes(deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasGauche', 0.4, 2.5, 3.2)),
  // La main droite, d'abord dans son dos, revient sous l'aisselle ; la gauche tient l'avant-bras (écrite dans les poses : `serre`).
  ...toutes(une(deux('reussie', 'attaquant', 'buste', 'buste', 0.6, 3.2, 4.9), 'Droit')),
  // Du pivot à la chute, la main droite garde le haut du bras ; assis, la gauche garde l'avant-bras, la droite s'appuie derrière.
  ...toutes(une(deux('reussie', 'attaquant', 'brasDroit', 'brasDroit', 0.15, 4.4, 9.6), 'Droit')),
  ...une(deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.7, 10.8, 99), 'Gauche'),
  ...une(deux('reussie', 'attaquant', 'buste', 'buste', 0.8, 10.6, 99), 'Droit'),
  // Le défenseur, le bras gauche autour de la taille, puis posé au tapis.
  ...toutes(une(deux('reussie', 'defenseur', 'buste', 'buste', 0.35, 3.4, 7.7), 'Gauche')),
  ...une(deux('reussie', 'defenseur', 'tapis', 'tapis', 0, 9.1, 99), 'Gauche'),
  // Bloquée : la main gauche pousse dans le dos.
  ...une(deux('bloquee', 'defenseur', 'buste', 'buste', 0.75, 4.9, 5.15), 'Gauche'),
  // Écrasée : la main gauche posée loin devant. (Les bras autour de la taille, écrasée et contrée : écrits dans les poses.)
  ...une(deux('ecrasee', 'attaquant', 'tapis', 'tapis', 0, 7.0, 99), 'Gauche'),
  ...une(deux('ecrasee', 'defenseur', 'buste', 'buste', 0.15, 7.2, 99), 'Gauche'),
];
export const branche = Math.round(R(6.2) * 100) / 100;
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'defenseur', ecrasee: 'defenseur', contree: 'defenseur' };
export const effets: Effets = { instants: { reussie: [0.8, 3.95], bloquee: [2.05], ecrasee: [2.75], contree: [3.95] }, vues: { reussie: [[3.3, 7.5, 1.3]], bloquee: [[1.75, 4.5, 1.22]] } };
export const poses = { reussie, bloquee, ecrasee, contree };
