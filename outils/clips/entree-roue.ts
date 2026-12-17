// Entrée : il arrive par une roue, se reçoit accroupi bras ouverts, repart en arrière sur les mains (flip), se relève
// face au public et prend la garde, poings devant. Vidéo de profil et vidéo de face (passage « entree-roue »), 16/12/2026.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.3, 0], [4, 3.7], [4.4, 4.1]]) };
const i = instant.reussie, TOUR = Math.round(200 * Math.PI) / 100;
// Pendant les acrobaties, les angles sont comptés depuis le corps (`local`).
const a = (t: number, x: number, z: number, v: Omit<Vu, 'local'>) => seul(i(t), corps(x, z, { ...v, local: true }));
// Après le flip, il a fait un tour complet en arrière.
const p = (t: number, x: number, z: number, v: Omit<Vu, 'dos'> & { dos: number }) => { const c = corps(x, z, v); return seul(i(t), { ...c, penche: Math.round((c.penche - TOUR) * 100) / 100 }); };
const POINGS = { poings: [1, 1] as [number, number] };
// En l'air, le moteur fait suivre la tête et les membres avec 0,07 s de retard : on les écrit en avance d'autant, pour que les
// jambes passent en même temps que sur la vidéo.
const enAvance = (l: PoseEcrite[]): PoseEcrite[] => l.map((q, n) => {
  const s = l[n + 1]; if (q.attaquant.y === undefined || !s) return q;
  const k = Math.min(1, (q.t < 1.4 ? 0.07 : 0.05) / (s.t - q.t)), a = q.attaquant.pieces, b = s.attaquant.pieces;
  return { ...q, attaquant: { ...q.attaquant, pieces: Object.fromEntries(Object.entries(a).map(([m, v]) => [m, /oing|pointe/.test(m) ? v : Math.round((v + ((b[m] ?? v) - v) * k) * 100) / 100])) } };
});
const reussie: PoseEcrite[] = enAvance([
  // La roue : déjà renversé, les jambes ouvertes passent au-dessus, puis se plient vers le tapis.
  a(0.3, 0.14, -0.74, { dos: 172, tourne: 180, y: 0.55, tete: -20, G: [0, 14, 20, 26], D: [-18, 20, 20, 30], bG: [180, 4, 14], bD: [180, 4, 14] }),
  a(0.4, 0.14, -0.7, { dos: 172, tourne: 180, y: 0.56, tete: -20, G: [14, 14, 20, 26], D: [-8, 16, 20, 28], bG: [178, 4, 14], bD: [178, 4, 14] }),
  a(0.5, 0.13, -0.65, { dos: 168, tourne: 180, y: 0.55, tete: -20, G: [38, 12, 20, 22], D: [4, 12, 20, 24], bG: [174, 4, 14], bD: [174, 4, 14] }),
  a(0.6, 0.12, -0.6, { dos: 158, tourne: 180, y: 0.54, tete: -18, G: [68, 14, 10, 16], D: [26, 14, 14, 18], bG: [160, 4, 12], bD: [160, 6, 16] }),
  a(0.7, 0.11, -0.5, { dos: 138, tourne: 180, y: 0.52, tete: -18, G: [80, 22, 6, 12], D: [64, 10, 8, 14], bG: [142, 4, 8], bD: [130, 10, 40] }),
  a(0.8, 0.1, -0.36, { dos: 108, tourne: 176, y: 0.44, tete: -20, G: [104, 36, 0, 14], D: [86, 20, 0, 14], bG: [108, 4, 6], bD: [96, 10, 74] }),
  // Il se reçoit accroupi, les bras ouverts.
  corpsA(0.9, 0.08, -0.22, { dos: 64, tourne: 160, tete: -34, G: [66, -44, 0, 18], D: [70, -42, 0, 20], bG: [8, 12, 12], bD: [46, 56, 84] }),
  corpsA(1.0, 0.05, -0.2, { dos: 24, tourne: 140, tete: -14, G: [88, -40, 0, 22], D: [90, -38, 0, 22], bG: [62, 68, 30], bD: [132, 152, 42] }),
  corpsA(1.1, 0.02, -0.22, { dos: -4, tourne: 132, tete: -20, G: [84, -36, 0, 22], D: [86, -34, 0, 22], bG: [168, 172, 74], bD: [176, 184, 56] }),
  // Le flip arrière : il bascule, la main droite au tapis d'abord, puis la gauche, les jambes passent.
  a(1.2, 0, -0.2, { dos: -38, buste: -16, tourne: 138, y: 0.39, tete: -34, G: [30, 86, 4, 18], D: [28, 82, 4, 18], bG: [140, 10, 34], bD: [214, 4, 26] }),
  a(1.3, -0.03, -0.14, { dos: -68, buste: -34, tourne: 152, y: 0.415, tete: -34, G: [-22, 32, 40, 10], D: [-24, 34, 40, 12], bG: [186, 10, 26], bD: [244, 2, 6] }),
  a(1.4, -0.08, -0.03, { dos: -112, buste: -32, tourne: 166, y: 0.505, tete: -30, G: [-16, 78, 30, 8], D: [-26, 92, 30, 12], bG: [206, 6, 22], bD: [216, 4, 10] }),
  a(1.5, -0.14, 0.08, { dos: -154, buste: -14, tourne: 176, y: 0.57, tete: -24, G: [-32, 44, 24, 8], D: [-26, 66, 24, 12], bG: [190, 4, 14], bD: [194, 4, 14] }),
  a(1.6, -0.19, 0.13, { dos: -180, tourne: 180, y: 0.57, tete: -22, G: [-6, 30, 24, 8], D: [2, 20, 24, 12], bG: [180, 4, 14], bD: [180, 4, 14] }),
  a(1.7, -0.24, 0.2, { dos: -200, tourne: 180, y: 0.545, tete: -20, G: [36, 26, 18, 8], D: [22, 20, 18, 10], bG: [162, 4, 14], bD: [162, 4, 14] }),
  a(1.8, -0.28, 0.27, { dos: -208, tourne: 180, y: 0.525, tete: -18, G: [92, 16, 10, 8], D: [100, 22, 10, 8], bG: [152, 4, 14], bD: [152, 4, 14] }),
  a(1.9, -0.31, 0.36, { dos: -240, tourne: 180, y: 0.46, tete: -20, G: [96, 22, 4, 10], D: [104, 30, 0, 10], bG: [118, 4, 12], bD: [118, 4, 12] }),
  // Les pieds reçus, il se relève en se tournant vers le public.
  p(2.0, -0.34, 0.42, { dos: 78, tourne: 174, tete: -30, G: [62, -32, 0, 14], D: [58, -38, 0, 14], bG: [24, 28, 10], bD: [20, 24, 10] }),
  p(2.1, -0.36, 0.45, { dos: 54, tourne: 154, tete: -24, G: [56, -28, 0, 14], D: [50, -32, 0, 14], bG: [44, 50, 28], bD: [40, 56, 8] }),
  p(2.2, -0.38, 0.45, { dos: 30, tourne: 128, tete: -10, G: [36, -18, 0, 12], D: [30, -18, 0, 12], bG: [32, 40, 40], bD: [44, 86, 12], vrilleBras: [0, -40] }),
  p(2.3, -0.39, 0.45, { dos: 14, tourne: 108, tete: -6, G: [24, -10, 0, 12], D: [20, -12, 0, 12], bG: [14, 30, 42], bD: [36, 96, 34], vrilleBras: [0, -60] }),
  p(2.4, -0.4, 0.45, { dos: 4, tourne: 92, tete: -4, G: [14, -6, 0, 20], D: [12, -8, 0, 16], bG: [4, 22, 34], bD: [18, 80, 44], vrilleBras: [0, -50], ...POINGS }),
  // Il se campe bas, les pieds écartés, les poings montent.
  p(2.55, -0.4, 0.43, { dos: 6, tourne: 86, tete: -6, G: [34, 0, 0, 32], D: [32, -24, 0, 28], bG: [12, 30, 38], bD: [10, 40, 62], vrilleBras: [0, -10], ...POINGS }),
  p(2.7, -0.38, 0.4, { dos: 22, tourne: 80, tete: -12, G: [56, -8, 0, 36], D: [50, -48, 0, 33], bG: [40, 70, 40], bD: [10, 60, 64], vrilleBras: [-10, -10], ...POINGS }),
  p(2.85, -0.34, 0.36, { dos: 24, tourne: 76, tete: -14, G: [50, -10, 0, 28], D: [26, -54, 6, 34], bG: [46, 92, 46], bD: [16, 100, 50], vrilleBras: [-60, -50], ...POINGS }),
  p(3.0, -0.28, 0.28, { dos: 18, tourne: 72, tete: -14, G: [48, -14, 0, 20], D: [6, -52, 8, 34], bG: [50, 100, 46], bD: [30, 138, 36], vrilleBras: [-60, -50], ...POINGS }),
  p(3.2, -0.2, 0.16, { dos: 10, tourne: 68, tete: -8, G: [34, -14, 0, 10], D: [12, -38, 8, 16], bG: [50, 100, 42], bD: [28, 142, 34], vrilleBras: [-60, -50], ...POINGS }),
  p(3.4, -0.12, 0.06, { dos: 14, tourne: 64, tete: -12, G: [42, 8, 0, 12], D: [-4, -34, 8, 16], bG: [54, 106, 42], bD: [32, 146, 34], vrilleBras: [-60, -50], ...POINGS }),
  p(3.6, -0.08, 0.02, { dos: 32, tourne: 62, tete: -26, G: [72, -4, 0, 18], D: [14, -74, 8, 26], bG: [54, 100, 44], bD: [34, 144, 36], vrilleBras: [-60, -50], ...POINGS }),
  p(3.8, -0.08, 0.02, { dos: 34, tourne: 62, tete: -28, G: [72, -4, 0, 18], D: [14, -74, 8, 26], bG: [50, 94, 46], bD: [32, 140, 38], vrilleBras: [-60, -50], ...POINGS }),
  p(4.0, -0.08, 0.02, { dos: 30, tourne: 64, tete: -26, G: [72, -4, 0, 18], D: [14, -74, 8, 26], bG: [50, 98, 44], bD: [32, 144, 36], vrilleBras: [-60, -50], ...POINGS }),
  p(4.4, -0.08, 0.02, { dos: 30, tourne: 64, tete: -26, G: [72, -4, 0, 18], D: [14, -74, 8, 26], bG: [50, 98, 44], bD: [32, 144, 36], vrilleBras: [-60, -50], ...POINGS }),
]);
/** Une pose écrite en angles absolus, avant le flip. */
function corpsA(t: number, x: number, z: number, v: Vu) { return seul(i(t), corps(x, z, v)); }
const sol = (main: Main['main'], de: number, a2: number): Main => ({ qui: 'attaquant', main, cible: 'tapis', part: 1, de: Math.max(0, i(de)), a: i(a2), fondu: 0.08 });
export const mains: Main[] = [sol('Gauche', 0.3, 0.92), sol('Droit', 0.3, 0.66), sol('Droit', 1.27, 2), sol('Gauche', 1.42, 2)];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 2.6, 1.14]] } };
export const poses = { reussie };
