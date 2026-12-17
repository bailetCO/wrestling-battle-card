// Entrée : une roue, il se redresse, s'accroupit les bras levés, repart en arrière sur les mains (flip), se reçoit bas et
// finit en garde, poings devant, en sautillant. Vidéo de profil et vidéo de face (passage « entree-double-roue »), 16/12/2026.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.4, 0], [2.3, 1.9], [3, 2.45], [6.6, 6.05], [7, 6.45]]) };
const i = instant.reussie, TOUR = Math.round(200 * Math.PI) / 100;
// Pendant les acrobaties, les angles sont comptés depuis le corps (`local`).
const a = (t: number, x: number, z: number, v: Omit<Vu, 'local'>) => seul(i(t), corps(x, z, { ...v, local: true }));
const d = (t: number, x: number, z: number, v: Vu) => seul(i(t), corps(x, z, v));
// Après le flip, il a fait un tour complet en arrière.
const p = (t: number, x: number, z: number, v: Vu) => { const c = corps(x, z, v); return seul(i(t), { ...c, penche: Math.round((c.penche - TOUR) * 100) / 100 }); };
const GARDE = { poings: [1, 1] as [number, number], vrilleBras: [-60, -50] as [number, number] };
// En l'air, le moteur fait suivre la tête et les membres avec 0,07 s de retard : on les écrit en avance (un peu moins pendant
// la roue, déjà calée à l'œil), pour que les jambes passent en même temps que sur la vidéo.
const enAvance = (l: PoseEcrite[]): PoseEcrite[] => l.map((q, n) => {
  const s = l[n + 1]; if (q.attaquant.y === undefined || !s) return q;
  const k = Math.min(1, (q.t < 1.6 ? 0.03 : q.t < 3.4 ? 0.055 : 0.04) / (s.t - q.t)), a = q.attaquant.pieces, b = s.attaquant.pieces;
  return { ...q, attaquant: { ...q.attaquant, pieces: Object.fromEntries(Object.entries(a).map(([m, v]) => [m, /oing|pointe/.test(m) ? v : Math.round((v + ((b[m] ?? v) - v) * k) * 100) / 100])) } };
});
const reussie: PoseEcrite[] = enAvance([
  // Il plonge vers l'avant, la jambe gauche monte derrière.
  d(0.4, 0.08, -1.08, { dos: 50, tourne: -6, tete: -20, G: [-14, -36, 10, 4], D: [16, 2, 0, 4], bG: [100, 106, 14], bD: [70, 76, 12] }),
  d(0.6, 0.08, -1.02, { dos: 76, tourne: -8, tete: -24, G: [-36, -46, 20, 4], D: [20, -6, 0, 4], bG: [84, 88, 12], bD: [46, 50, 12] }),
  d(0.8, 0.08, -0.94, { dos: 108, tourne: -14, tete: -20, G: [-74, -84, 24, 6], D: [26, -30, 0, 6], bG: [52, 54, 12], bD: [12, 14, 12] }),
  // La roue : les deux mains au tapis, les jambes grandes ouvertes passent l'une après l'autre.
  a(0.9, 0.08, -0.84, { dos: 122, tourne: -24, y: 0.47, tete: -20, G: [-10, 10, 24, 8], D: [116, 22, 4, 8], bG: [150, 4, 14], bD: [126, 4, 14] }),
  a(1.0, 0.08, -0.74, { dos: 142, tourne: -44, y: 0.515, tete: -18, G: [-8, 12, 24, 10], D: [78, 22, 20, 20], bG: [156, 4, 16], bD: [140, 4, 16] }),
  a(1.1, 0.08, -0.67, { dos: 160, tourne: -66, y: 0.56, tete: -16, G: [-4, 12, 24, 8], D: [46, 24, 20, 52], bG: [170, 4, 18], bD: [164, 4, 18] }),
  a(1.2, 0.08, -0.61, { dos: 176, tourne: -82, y: 0.56, tete: -16, G: [2, 12, 22, 14], D: [24, 32, 20, 74], bG: [178, 4, 18], bD: [178, 4, 18] }),
  a(1.3, 0.07, -0.59, { dos: 180, tourne: -92, y: 0.56, tete: -16, G: [10, 16, 20, 40], D: [16, 44, 20, 66], bG: [180, 4, 18], bD: [180, 4, 18] }),
  a(1.4, 0.07, -0.56, { dos: 180, tourne: -104, y: 0.56, tete: -16, G: [26, 16, 16, 66], D: [8, 56, 20, 48], bG: [180, 4, 18], bD: [180, 4, 18] }),
  a(1.5, 0.07, -0.52, { dos: 178, tourne: -120, y: 0.56, tete: -16, G: [62, 18, 12, 62], D: [-2, 46, 20, 24], bG: [178, 4, 18], bD: [178, 4, 18] }),
  a(1.6, 0.07, -0.47, { dos: 168, tourne: -142, y: 0.55, tete: -18, G: [104, 26, 4, 34], D: [0, 34, 20, 10], bG: [170, 4, 16], bD: [172, 4, 16] }),
  a(1.7, 0.07, -0.4, { dos: 148, tourne: -162, y: 0.52, tete: -18, G: [126, 34, 0, 14], D: [16, 24, 20, 8], bG: [154, 4, 14], bD: [160, 6, 20] }),
  a(1.8, 0.08, -0.27, { dos: 124, tourne: -174, y: 0.46, tete: -18, G: [116, 26, 0, 10], D: [22, 24, 20, 8], bG: [130, 4, 10], bD: [160, 8, 40] }),
  a(1.9, 0.09, -0.21, { dos: 106, tourne: -180, y: 0.43, tete: -22, G: [112, 38, 0, 12], D: [70, 40, 14, 10], bG: [112, 4, 8], bD: [160, 10, 50] }),
  // Les pieds reçus, il se redresse, les bras s'ouvrent puis passent derrière.
  d(2.0, 0.1, -0.16, { dos: 86, tourne: -180, tete: -30, G: [18, -10, 0, 10], D: [2, -36, 8, 10], bG: [16, 20, 10], bD: [60, 66, 70] }),
  d(2.1, 0.1, -0.16, { dos: 56, tourne: -178, tete: -24, G: [26, -16, 0, 12], D: [18, -22, 0, 12], bG: [28, 30, 26], bD: [30, 36, 96] }),
  d(2.2, 0.1, -0.17, { dos: 40, tourne: -178, tete: -18, G: [30, -20, 0, 12], D: [28, -24, 0, 12], bG: [14, 18, 66], bD: [0, 6, 108] }),
  d(2.3, 0.1, -0.17, { dos: 36, tourne: -182, tete: -16, G: [32, -22, 0, 12], D: [32, -24, 0, 12], bG: [-26, -20, 72], bD: [-34, -28, 84] }),
  d(2.5, 0.1, -0.18, { dos: 50, tourne: -190, tete: -32, G: [44, -28, 0, 13], D: [44, -28, 0, 13], bG: [-84, -78, 46], bD: [-84, -78, 48] }),
  d(2.75, 0.1, -0.2, { dos: 36, tourne: -194, tete: -26, G: [50, -32, 0, 15], D: [50, -32, 0, 15], bG: [-20, -14, 22], bD: [-18, -12, 22] }),
  // Il s'accroupit et lance les bras vers le haut.
  d(3.0, 0.08, -0.24, { dos: 18, tourne: -200, tete: -22, G: [82, -38, 0, 20], D: [84, -38, 0, 20], bG: [34, 40, 22], bD: [34, 40, 22] }),
  d(3.1, 0.07, -0.26, { dos: 8, tourne: -204, tete: -24, G: [88, -38, 0, 22], D: [90, -38, 0, 22], bG: [70, 76, 22], bD: [72, 78, 24] }),
  d(3.2, 0.06, -0.28, { dos: -2, tourne: -208, tete: -26, G: [86, -36, 0, 22], D: [88, -36, 0, 22], bG: [112, 118, 22], bD: [116, 122, 24] }),
  d(3.3, 0.05, -0.3, { dos: -14, tourne: -214, tete: -28, G: [80, -32, 0, 22], D: [82, -32, 0, 22], bG: [140, 146, 26], bD: [164, 176, 34] }),
  // Le flip arrière : la main droite au tapis d'abord, puis la gauche, les jambes passent.
  a(3.4, 0.02, -0.32, { dos: -38, buste: -16, tourne: -218, y: 0.39, tete: -34, G: [30, 86, 4, 20], D: [28, 82, 4, 20], bG: [134, 6, 34], bD: [210, 4, 24] }),
  a(3.5, -0.02, -0.28, { dos: -68, buste: -34, tourne: -208, y: 0.43, tete: -34, G: [-24, 38, 34, 12], D: [-28, 34, 30, 12], bG: [184, 10, 26], bD: [242, 2, 6] }),
  a(3.6, -0.07, -0.2, { dos: -104, buste: -34, tourne: -196, y: 0.5, tete: -30, G: [-28, 66, 30, 10], D: [-22, 80, 30, 14], bG: [206, 6, 24], bD: [218, 4, 8] }),
  a(3.7, -0.12, -0.08, { dos: -132, buste: -26, tourne: -190, y: 0.53, tete: -26, G: [-20, 86, 28, 8], D: [-10, 96, 28, 14], bG: [202, 4, 16], bD: [206, 4, 12] }),
  a(3.8, -0.17, 0.02, { dos: -156, buste: -14, tourne: -184, y: 0.56, tete: -24, G: [-14, 84, 26, 8], D: [6, 100, 26, 14], bG: [190, 4, 14], bD: [194, 4, 14] }),
  a(3.9, -0.21, 0.1, { dos: -176, tourne: -180, y: 0.565, tete: -22, G: [0, 66, 24, 8], D: [8, 80, 24, 12], bG: [182, 4, 14], bD: [182, 4, 14] }),
  a(4.0, -0.24, 0.19, { dos: -198, tourne: -180, y: 0.555, tete: -20, G: [10, 34, 22, 8], D: [14, 40, 22, 10], bG: [164, 4, 14], bD: [164, 4, 14] }),
  a(4.1, -0.26, 0.26, { dos: -210, tourne: -180, y: 0.54, tete: -18, G: [30, 14, 20, 8], D: [26, 16, 20, 10], bG: [152, 4, 14], bD: [152, 4, 14] }),
  a(4.2, -0.27, 0.31, { dos: -216, tourne: -180, y: 0.52, tete: -18, G: [74, 12, 14, 8], D: [82, 14, 12, 8], bG: [144, 4, 14], bD: [144, 4, 14] }),
  a(4.3, -0.28, 0.4, { dos: -238, tourne: -180, y: 0.47, tete: -20, G: [98, 22, 4, 10], D: [104, 28, 0, 10], bG: [120, 4, 12], bD: [120, 4, 12] }),
  // Il se reçoit bas, se relève en se tournant vers le public, les bras devant.
  p(4.4, -0.28, 0.49, { dos: 92, tourne: -180, tete: -26, G: [50, -26, 0, 13], D: [48, -28, 0, 13], bG: [50, 52, 10], bD: [44, 46, 10] }),
  p(4.55, -0.28, 0.53, { dos: 80, tourne: -182, tete: -32, G: [64, -34, 0, 14], D: [62, -34, 0, 14], bG: [66, 70, 14], bD: [60, 66, 12] }),
  p(4.7, -0.26, 0.56, { dos: 50, tourne: -188, tete: -26, G: [54, -28, 0, 14], D: [52, -28, 0, 14], bG: [78, 88, 22], bD: [54, 86, 20], vrilleBras: [0, -30], poings: [0.8, 0.8] }),
  p(4.85, -0.23, 0.53, { dos: 32, tourne: -206, tete: -18, G: [38, -14, 0, 12], D: [32, -20, 0, 12], bG: [88, 96, 26], bD: [44, 110, 32], ...GARDE, vrilleBras: [-10, -50] }),
  p(5.0, -0.19, 0.47, { dos: 18, tourne: -234, tete: -10, G: [38, -30, 10, 20], D: [28, -12, 0, 12], bG: [66, 116, 44], bD: [34, 122, 40], ...GARDE, vrilleBras: [-30, -55] }),
  p(5.15, -0.17, 0.4, { dos: 14, tourne: -260, tete: -10, G: [38, 8, 0, 34], D: [38, -24, 0, 18], bG: [52, 92, 44], bD: [30, 126, 42], ...GARDE, vrilleBras: [-40, -55] }),
  // Il se campe en garde, très bas.
  p(5.3, -0.14, 0.31, { dos: 20, tourne: -276, tete: -16, G: [52, 4, 0, 36], D: [46, -42, 0, 28], bG: [42, 70, 44], bD: [30, 134, 40], ...GARDE }),
  p(5.45, -0.11, 0.18, { dos: 22, tourne: -284, tete: -18, G: [58, -8, 0, 26], D: [26, -56, 6, 36], bG: [32, 72, 46], bD: [32, 138, 38], ...GARDE }),
  p(5.6, -0.08, 0.02, { dos: 28, tourne: -292, tete: -22, G: [68, -10, 0, 18], D: [12, -70, 8, 30], bG: [40, 88, 46], bD: [32, 140, 36], ...GARDE }),
  // Il sautille : la jambe arrière se replace, il remonte puis redescend.
  p(5.8, -0.06, -0.13, { dos: 22, tourne: -308, tete: -16, G: [48, -6, 0, 12], D: [0, -58, 14, 0], bG: [58, 122, 40], bD: [38, 140, 34], ...GARDE }),
  p(6.0, -0.04, -0.23, { dos: 20, tourne: -320, tete: -16, G: [50, 2, 0, 12], D: [-12, -42, 8, -10], bG: [58, 112, 42], bD: [34, 142, 34], ...GARDE }),
  p(6.2, -0.02, -0.3, { dos: 26, tourne: -318, tete: -20, G: [60, 0, 0, 12], D: [-8, -52, 8, -6], bG: [52, 100, 44], bD: [32, 144, 34], ...GARDE }),
  p(6.4, -0.01, -0.33, { dos: 22, tourne: -314, tete: -17, G: [52, 0, 0, 12], D: [-8, -46, 8, 0], bG: [50, 100, 44], bD: [32, 144, 34], ...GARDE }),
  p(6.6, 0, -0.34, { dos: 32, tourne: -308, tete: -26, G: [72, -4, 0, 14], D: [4, -68, 8, 8], bG: [50, 106, 44], bD: [34, 142, 34], ...GARDE }),
  p(7.0, 0, -0.34, { dos: 32, tourne: -308, tete: -26, G: [72, -4, 0, 14], D: [4, -68, 8, 8], bG: [50, 106, 44], bD: [34, 142, 34], ...GARDE }),
]);
const sol = (main: Main['main'], de: number, a2: number): Main => ({ qui: 'attaquant', main, cible: 'tapis', part: 1, de: i(de), a: i(a2), fondu: 0.08 });
export const mains: Main[] = [sol('Droit', 0.78, 1.76), sol('Gauche', 0.94, 2.02), sol('Droit', 3.45, 4.42), sol('Gauche', 3.62, 4.42)];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 4.6, 1.16]] } };
export const poses = { reussie };
