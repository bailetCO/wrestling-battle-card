import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { corps, seul, table, rond, type Effets, type Main, type Meneur, type Vu } from './releve';

// Défaite à genoux (vidéos du 16/12/2026 : profil 7719, face 1122). À genoux face à la caméra, plié en deux, la main gauche au
// tapis, il le martèle du poing droit (quatre coups) ; il se redresse, lance les bras vers le ciel, la tête en arrière, en
// criant, puis s'effondre en avant, la tête entre les avant-bras.
export const solo = true;
export const instant = { reussie: table([[0, 0], [1.2, 0], [4.8, 3.6], [5.3, 4.2]]) };
const t = instant.reussie;

/** À genoux : les genoux restent à leur place, le bassin suit. `cuisse` : 0 droit sur les genoux, positif : assis vers les talons. Les bras sont comptés depuis le buste (bras, pli du coude, écart). */
const genoux = (cuisse: number, v: Omit<Vu, 'G' | 'D'> & { ecart?: number }) => {
  const R = Math.PI / 180, b = (a: number[]) => { const s = a[0] - v.dos - (v.buste ?? 0); return [s, s + a[1], a[2]]; };
  const j = [cuisse, -88, 145, v.ecart ?? 20];
  return corps(rond(0.053 * Math.sin(v.dos * R) - 0.202 * Math.sin(cuisse * R)), 0, { tourne: 90, poings: [1, 1], ...v, G: j, D: j, bG: b(v.bG), bD: b(v.bD) });
};
const APPUI = [104, 8, 34]; // le bras gauche, tendu jusqu'au tapis
/** Le poing droit levé, ou sur le tapis. */
const leve = (dos: number) => genoux(40, { dos: dos - 3, buste: 24, tete: 24, tourneBuste: -22, inclineBuste: -8, bG: APPUI, bD: [88, 116, 98] });
const tape = (dos: number) => genoux(46, { dos, buste: 30, tete: 24, bG: APPUI, bD: [98, 0, 20] });
const reussie: PoseEcrite[] = [
  seul(t(1.2), leve(50)),
  seul(t(1.39), tape(57)), seul(t(1.45), tape(57)),
  seul(t(1.62), leve(54)),
  seul(t(1.79), tape(59)), seul(t(1.85), tape(59)),
  seul(t(2.02), leve(54)),
  seul(t(2.19), tape(60)), seul(t(2.25), tape(60)),
  seul(t(2.42), leve(55)),
  seul(t(2.6), tape(59)),
  // Il se redresse et lance les bras vers le ciel.
  seul(t(2.8), genoux(30, { dos: 26, buste: 18, tete: 18, tourneBuste: -12, bG: [66, 14, 20], bD: [30, 44, 34], vrilleBras: [0, -50] })),
  seul(t(3), genoux(22, { dos: 4, buste: 4, tete: 6, bG: [16, 58, 36], bD: [12, 62, 38], vrilleBras: [-80, -85] })),
  seul(t(3.16), genoux(18, { dos: 2, buste: -2, tete: -4, bG: [8, 84, 52], bD: [8, 84, 52], vrilleBras: [-50, -50] })),
  seul(t(3.4), genoux(6, { dos: -4, buste: -10, tete: -38, bG: [172, 8, 42], bD: [172, 8, 42] })),
  seul(t(3.6), genoux(6, { dos: -5, buste: -12, tete: -40, bG: [150, 48, 58], bD: [140, 96, 62], vrilleBras: [-60, -75] })),
  seul(t(3.8), genoux(8, { dos: -4, buste: -12, tete: -38, bG: [142, 76, 62], bD: [142, 76, 62], vrilleBras: [-75, -75] })),
  // Il s'effondre.
  seul(t(4), genoux(24, { dos: 18, buste: 12, tete: 24, bG: [138, 82, 52], bD: [138, 82, 52], vrilleBras: [-65, -65] })),
  seul(t(4.1), genoux(36, { dos: 42, buste: 22, tete: 26, bG: [130, 84, 44], bD: [130, 84, 44], vrilleBras: [-55, -55] })),
  seul(t(4.2), genoux(46, { dos: 62, buste: 30, tete: 26, bG: [112, 70, 38], bD: [112, 70, 38], vrilleBras: [-40, -40] })),
  seul(t(4.4), genoux(58, { dos: 74, buste: 38, tete: 30, bG: [104, 52, 38], bD: [104, 56, 38], vrilleBras: [-35, -35] })),
  seul(t(4.6), genoux(60, { dos: 76, buste: 40, tete: 34, bG: [84, 76, 40], bD: [84, 80, 40], vrilleBras: [-35, -35] })),
  seul(t(5.3), genoux(60, { dos: 77, buste: 40, tete: 36, bG: [80, 78, 40], bD: [80, 82, 40], vrilleBras: [-35, -35] })),
];
const c = (v: number) => rond(t(v));
const coup = (v: number): Main => ({ qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: c(v - 0.13), a: c(v + 0.13), fondu: 0.08 });
export const mains: Main[] = [
  { qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 0, de: -1, a: c(2.75), fondu: 0.16 },
  ...[1.42, 1.82, 2.22, 2.6].map(coup),
];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [c(1.42), c(1.82), c(2.22), c(2.6), c(4.4)] } };
export const poses = { reussie };
