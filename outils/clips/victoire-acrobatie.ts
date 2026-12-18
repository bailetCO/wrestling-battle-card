// Victoire, la roue sans les mains : vidéos des victoires du partenaire en rouge (profil et de face), 16/12/2026.
// Bras gauche tendu devant, il plonge, lance la jambe droite et passe en roue aérienne, la tête en bas, sans appui. Il se
// reçoit bas, une main puis l'autre au tapis, se relève en riant et pose les deux mains sur la tête.
import type { CorpsCle, PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, rond, seul, table, type Effets, type Main, type Meneur, type Vu } from './releve';

export const solo = true;
export const instant = { reussie: table([[0.1, 0], [0.5, 0.4], [1.7, 1.6], [2.3, 2.0], [3.6, 3.3], [4.1, 3.8]]) };
const TOUR = 2 * Math.PI, rad = (d: number) => rond((d * Math.PI) / 180), O: [number, number] = [0.25, 0.25], H: [number, number] = [90, 90];
/** Avant l'envol : il penche de `dos` vers la droite de l'image, le corps tourné de `cap` (180 : il y fait face). */
const elan = (x: number, z: number, cap: number, v: Vu): CorpsCle => { const { tourne: _, ...c } = corps(x, z, { poings: O, ...v }); return { ...c, penche: rad(-v.dos), roule: rad(cap) }; };
/** La roue : `dos` descend de 0 à -270 dans le plan de l'image (angles comptés depuis le corps). */
const roue = (x: number, z: number, cap: number, v: Vu): CorpsCle => corps(x, z, { poings: O, ...v, roule: cap, local: true });
/** Après la réception : le tour est fait (-360). */
const apres = (x: number, z: number, v: Vu): CorpsCle => { const c = corps(x, z, { poings: O, ...v }); return { ...c, penche: rond(c.penche - TOUR) }; };
const p = (t: number, c: CorpsCle): PoseEcrite => seul(instant.reussie(t), c);
const reussie: PoseEcrite[] = [
  p(0.1, elan(0, 0.5, 162, { dos: 3, tete: 8, G: [14, 0, 0, 9], D: [-6, -12, 0, 10], bG: [35, 42, 14], bD: [-2, 6, 14] })),
  p(0.3, elan(0, 0.49, 164, { dos: 6, tete: 6, G: [18, 0, 0, 9], D: [-6, -16, 0, 10], bG: [78, 84, 12], bD: [-4, 4, 14] })),
  p(0.5, elan(0, 0.46, 166, { dos: 17, tete: 6, G: [30, -2, 0, 10], D: [2, -24, 0, 10], bG: [98, 116, 10], bD: [-8, 4, 15] })),
  p(0.6, elan(0, 0.43, 166, { dos: 30, tete: 6, G: [36, -6, 0, 10], D: [6, -28, 0, 10], bG: [86, 100, 10], bD: [-14, -4, 15] })),
  p(0.7, elan(0, 0.38, 162, { dos: 54, tete: 4, G: [44, -8, 0, 10], D: [12, -34, 0, 10], bG: [64, 78, 12], bD: [-34, -20, 18] })),
  p(0.8, elan(0, 0.33, 154, { dos: 80, tete: 0, G: [50, -12, 0, 12], D: [0, -44, 5, 12], bG: [36, 54, 16], bD: [-72, -60, 32] })),
  p(0.9, elan(0, 0.29, 146, { dos: 94, tete: 0, G: [26, -16, 0, 16], D: [-62, -72, 15, 18], bG: [12, 26, 24], bD: [-90, -84, 92] })),
  p(1.0, roue(0, 0.24, 130, { dos: -106, tete: 0, G: [104, 16, 0, 42], D: [-12, 22, 25, 34], bG: [92, 18, 38], bD: [-5, 18, 124] })),
  p(1.1, roue(0, 0.13, 110, { dos: -136, tete: 5, y: 0.68, G: [72, 48, 20, 52], D: [4, 46, 25, 38], bG: [78, 34, 48], bD: [22, 58, 112] })),
  p(1.2, roue(0, 0, 95, { dos: -170, tete: 5, y: 0.71, G: [38, 66, 20, 48], D: [32, 72, 20, 34], bG: [24, 30, 94], bD: [24, 60, 126] })),
  p(1.3, roue(-0.02, -0.13, 72, { dos: -200, tete: 5, y: 0.66, G: [14, 66, 20, 22], D: [76, 52, 5, 48], bG: [-6, 22, 94], bD: [62, 24, 110] })),
  p(1.4, roue(-0.04, -0.26, 42, { dos: -230, tete: 0, y: 0.48, G: [-4, 24, 30, 16], D: [98, 48, 5, 32], bG: [-16, 24, 80], bD: [118, 12, 52] })),
  p(1.5, roue(-0.06, -0.34, 16, { dos: -256, tete: -5, G: [2, 8, 25, 12], D: [124, 92, 0, 16], bG: [-18, 48, 48], bD: [106, 10, 30] })),
  p(1.6, apres(-0.08, -0.39, { dos: 92, tete: -10, tourne: 4, G: [-72, -64, 10, 10], D: [72, -34, 0, 14], bG: [-18, 24, 32], bD: [18, 26, 18] })),
  p(1.7, apres(-0.08, -0.42, { dos: 92, tete: -10, tourne: 6, G: [-62, -66, 15, 10], D: [82, -34, 0, 14], bG: [14, 24, 20], bD: [24, 30, 16] })),
  p(1.9, apres(-0.08, -0.46, { dos: 88, tete: -4, tourne: 8, G: [-36, -84, 40, 10], D: [84, -36, 0, 14], bG: [20, 24, 14], bD: [26, 30, 16] })),
  p(2.2, apres(-0.06, -0.5, { dos: 82, tete: 0, tourne: 10, G: [-12, -88, 50, 10], D: [78, -34, 0, 14], bG: [20, 26, 14], bD: [26, 32, 16] })),
  p(2.3, apres(-0.04, -0.51, { dos: 74, tete: 2, tourne: 12, G: [-10, -84, 48, 10], D: [72, -28, 0, 14], bG: [22, 34, 14], bD: [28, 42, 16] })),
  p(2.4, apres(0, -0.52, { dos: 58, tete: -4, tourne: 16, tourneTete: 8, G: [-4, -78, 42, 10], D: [62, -22, 0, 14], bG: [20, 46, 12], bD: [26, 56, 15], vrilleBras: [-10, -10] })),
  p(2.5, apres(0.04, -0.52, { dos: 44, tete: -14, tourne: 26, tourneTete: 24, G: [8, -72, 34, 10], D: [54, -18, 0, 14], bG: [14, 62, 10], bD: [20, 68, 14], vrilleBras: [-25, -25] })),
  p(2.6, apres(0.08, -0.51, { dos: 34, tete: -18, tourne: 38, tourneTete: 26, G: [28, -52, 18, 10], D: [42, -24, 0, 14], bG: [8, 74, 12], bD: [12, 78, 15], vrilleBras: [-35, -35] })),
  p(2.7, apres(0.13, -0.49, { dos: 21, tete: -20, tourne: 50, tourneTete: 22, G: [38, -10, 0, 10], D: [24, -30, 0, 13], bG: [4, 84, 18], bD: [6, 84, 18], vrilleBras: [-42, -42] })),
  p(2.8, apres(0.18, -0.47, { dos: 8, tete: -22, tourne: 62, tourneTete: 20, G: [18, -2, 0, 9], D: [8, -28, 0, 12], bG: [0, 90, 24], bD: [0, 88, 24], vrilleBras: [-46, -46] })),
  p(3.0, apres(0.24, -0.45, { dos: 4, tete: -18, tourne: 74, tourneTete: 24, G: [12, -10, 0, 8], D: [14, -44, 14, 11], bG: [0, 98, 32], bD: [0, 92, 32], vrilleBras: [-42, -42] })),
  p(3.1, apres(0.25, -0.44, { dos: 2, tete: -16, tourne: 84, tourneTete: 24, G: [10, -10, 0, 9], D: [22, -34, 12, 14], bG: [12, 108, 40], bD: [12, 106, 40], vrilleBras: [-15, -15] })),
  p(3.2, apres(0.25, -0.42, { dos: 2, tete: -14, tourne: 92, tourneTete: 24, G: [10, -12, 0, 12], D: [14, -18, 0, 18], bG: [8, 136, 50], bD: [8, 136, 50], vrilleBras: [28, 28] })),
  p(3.3, apres(0.25, -0.4, { dos: 0, tete: -10, tourne: 98, tourneTete: 24, G: [8, -8, 0, 15], D: [8, -10, 0, 18], bG: [-14, 112, 100], bD: [-14, 112, 100], vrilleBras: [80, 80] })),
  p(3.42, apres(0.25, -0.38, { dos: -3, tete: -8, tourne: 104, tourneTete: 24, G: [6, -6, 0, 16], D: [2, -8, 0, 18], bG: [-38, 92, 136], bD: [-38, 92, 136], vrilleBras: [88, 88] })),
  p(3.6, apres(0.25, -0.37, { dos: -5, tete: -12, tourne: 117, tourneTete: 20, G: [5, -6, 0, 16], D: [2, -8, 0, 18], bG: [-42, 94, 140], bD: [-42, 94, 140], vrilleBras: [88, 88] })),
  p(4.1, apres(0.25, -0.37, { dos: -3, tete: -6, tourne: 121, tourneTete: 14, G: [5, -7, 0, 16], D: [2, -9, 0, 18], bG: [-40, 95, 137], bD: [-40, 95, 137], vrilleBras: [88, 88] })),
];
const i = instant.reussie, tapis = (main: Main['main'], de: number, a: number): Main => ({ qui: 'attaquant', main, cible: 'tapis', part: 0, de: i(de), a: i(a), fondu: 0.1, versions: ['reussie'] });
export const mains: Main[] = [tapis('Droit', 1.38, 2.32), tapis('Gauche', 1.65, 2.32)];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [rond(i(1.46))] }, vues: { reussie: [[0.6, 1.6, 1.15]] } };
export const poses = { reussie };
