import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, type Effets, type Main, type Meneur } from './releve';

// Défaite sur le dos (vidéos du 16/12/2026 : profil 7719, face 1122). Les jambes lâchent : il s'accroupit, la main droite au tapis,
// s'assoit, roule en arrière, les jambes montent et retombent : en étoile. Puis il relève le buste, les mains derrière la tête,
// les claque au tapis, les ramène sur son visage, les rejette encore et reste là, vidé.
// Tourné vers la droite de l'image (180), un peu vers la caméra.
export const solo = true;
export const instant = { reussie: table([[0, 0], [2.6, 2.6], [4.1, 3], [7, 5.9], [8, 6.4]]) };
const t = instant.reussie;

const COUCHE = { dos: -90, local: true, vrilleJambes: [25, 25] as [number, number], poings: [0.6, 0.6] as [number, number] };
const reussie: PoseEcrite[] = [
  seul(t(0), corps(0, 0, { dos: 6, buste: 10, tete: 30, tourne: 140, G: [22, -14, 0, 8], D: [20, -18, 0, 10], bG: [12, 30, 22], bD: [2, 14, 22], poings: [0.6, 0.6] })),
  seul(t(0.4), corps(0, 0.02, { dos: 18, buste: 16, tete: 30, tourne: 145, G: [38, -24, 0, 8], D: [34, -22, 0, 10], bG: [18, 40, 18], bD: [4, 20, 18], poings: [0.6, 0.6] })),
  seul(t(0.6), corps(0, 0.06, { dos: 36, buste: 24, tete: 12, inclineBuste: 5, tourne: 150, G: [78, -36, 0, 14], D: [76, -36, 0, 16], bG: [34, 50, 18], bD: [-4, 4, 20], poings: [0.6, 0.2] })),
  seul(t(0.8), corps(0, 0.1, { dos: 42, buste: 32, tete: 0, inclineBuste: 10, tourne: 154, G: [112, -44, 0, 18], D: [112, -38, 0, 20], bG: [62, 70, 20], bD: [-10, -4, 26], poings: [0.6, 0] })),
  seul(t(1), corps(0, 0.13, { dos: 16, buste: 38, tete: -6, inclineBuste: 20, tourne: 160, G: [136, -40, 0, 16], D: [126, 20, 0, 22], bG: [72, 84, 14], bD: [-14, -8, 28], vrilleBras: [-55, 0], poings: [0.6, 0] })),
  seul(t(1.2), corps(0, 0.12, { dos: -20, buste: 26, tete: 8, inclineBuste: 12, tourne: 165, G: [138, -18, 0, 10], D: [92, 82, -72, 28], bG: [72, 122, 16], bD: [-34, -22, 28], vrilleBras: [-85, 0], poings: [0.6, 0] })),
  seul(t(1.4), corps(0, 0.12, { dos: -54, buste: 16, tete: 20, tourne: 170, G: [142, 24, -10, 12], D: [92, 86, -78, 30], bG: [86, 138, 18], bD: [-34, 50, 28], vrilleBras: [-75, 0], poings: [0.6, 0.6] })),
  seul(t(1.6), corps(0, 0.1, { dos: -74, buste: 18, tete: 24, tourne: 172, G: [140, 84, -70, 16], D: [102, 94, -90, 32], bG: [120, 130, 45], bD: [-24, 60, 40], poings: [0.6, 0.6] })),
  seul(t(1.8), corps(0, 0.08, { ...COUCHE, dos: -84, buste: 8, tete: 10, tourne: 173, G: [48, 14, -6, 20], D: [26, 4, -6, 34], bG: [30, 20, 84], bD: [24, 30, 78] })),
  seul(t(2), corps(0, 0.06, { ...COUCHE, tete: -6, tourne: 173, G: [38, 6, -6, 22], D: [18, 4, -6, 36], bG: [4, 8, 98], bD: [2, 14, 110] })),
  seul(t(2.2), corps(0, 0.06, { ...COUCHE, tete: -8, tourne: 173, G: [4, 4, -6, 22], D: [0, 2, -6, 36], bG: [0, 6, 100], bD: [0, 12, 116] })),
  seul(t(4.1), corps(0, 0.06, { ...COUCHE, tete: -8, tourne: 173, G: [2, 4, -6, 22], D: [0, 2, -6, 36], bG: [0, 6, 100], bD: [0, 12, 116] })),
  // Il relève le buste, les mains derrière la tête.
  seul(t(4.4), corps(0, 0.06, { ...COUCHE, buste: 12, tete: 10, tourne: 172, G: [2, 4, -6, 22], D: [0, 2, -6, 36], bG: [40, 50, 100], bD: [40, 60, 100], vrilleBras: [-10, -10] })),
  seul(t(4.6), corps(0, 0.06, { ...COUCHE, buste: 34, tete: 18, tourne: 170, G: [2, 4, -6, 20], D: [0, 2, -6, 36], bG: [136, 62, 40], bD: [136, 62, 40], vrilleBras: [-60, -60] })),
  seul(t(4.8), corps(0, 0.06, { ...COUCHE, buste: 38, tete: 18, tourne: 168, G: [2, 4, -6, 18], D: [0, 2, -6, 36], bG: [130, 98, 48], bD: [130, 98, 48], vrilleBras: [-80, -80] })),
  seul(t(4.97), corps(0, 0.06, { ...COUCHE, buste: 32, tete: 14, tourne: 167, G: [6, 12, -6, 16], D: [0, 2, -6, 36], bG: [-38, 0, 44], bD: [-38, 0, 44] })),
  seul(t(5.06), corps(0, 0.06, { ...COUCHE, buste: 32, tete: 14, tourne: 167, G: [6, 12, -6, 16], D: [0, 2, -6, 36], bG: [-38, 0, 44], bD: [-38, 0, 44] })),
  seul(t(5.2), corps(0, 0.06, { ...COUCHE, buste: 24, tete: 8, tourne: 166, G: [34, 58, -6, 12], D: [2, 4, -6, 36], bG: [0, 88, 40], bD: [0, 92, 34] })),
  seul(t(5.4), corps(0, 0.06, { ...COUCHE, buste: 10, tete: -2, tourne: 166, G: [34, 62, -6, 8], D: [12, 20, -6, 34], bG: [10, 86, 38], bD: [10, 90, 30] })),
  // Les mains sur le visage, puis rejetées.
  seul(t(5.6), corps(0, 0.06, { ...COUCHE, buste: 4, tete: 2, tourne: 166, G: [10, 18, -6, 8], D: [2, 4, -6, 36], bG: [74, 98, 20], bD: [74, 98, 20], vrilleBras: [-45, -45] })),
  seul(t(5.8), corps(0, 0.06, { ...COUCHE, tete: 2, tourne: 166, G: [2, 4, -6, 8], D: [0, 2, -6, 36], bG: [66, 116, 22], bD: [74, 108, 20], vrilleBras: [-55, -55] })),
  seul(t(5.97), corps(0, 0.06, { ...COUCHE, tete: -10, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [-24, 0, 62], bD: [-24, 0, 62] })),
  seul(t(6.06), corps(0, 0.06, { ...COUCHE, tete: -10, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [-24, 0, 62], bD: [-24, 0, 62] })),
  seul(t(6.25), corps(0, 0.06, { ...COUCHE, tete: -10, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [2, 84, 42], bD: [2, 88, 36] })),
  seul(t(6.4), corps(0, 0.06, { ...COUCHE, tete: -10, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [2, 74, 40], bD: [2, 78, 34] })),
  seul(t(6.54), corps(0, 0.06, { ...COUCHE, tete: -10, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [0, 24, 34], bD: [0, 24, 32] })),
  seul(t(6.75), corps(0, 0.06, { ...COUCHE, tete: -10, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [0, 16, 36], bD: [0, 16, 34] })),
  seul(t(8), corps(0, 0.06, { ...COUCHE, tete: -14, tourne: 166, G: [0, 2, -6, 8], D: [0, 2, -6, 36], bG: [0, 14, 38], bD: [0, 14, 36] })),
];
const tape = (de: number, a: number): Main[] => (['Gauche', 'Droit'] as const).map((main) => ({ qui: 'attaquant', main, cible: 'tapis', part: 0, de: Math.round(t(de) * 100) / 100, a: Math.round(t(a) * 100) / 100, fondu: 0.08 }));
export const mains: Main[] = [{ qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: 0.66, a: 1.42, fondu: 0.16 }, ...tape(4.88, 5.16), ...tape(5.88, 6.16)];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [t(1.85), t(6)].map((x) => Math.round(x * 100) / 100) }, vues: { reussie: [[0.9, 9, 1.18]] } };
export const poses = { reussie };
