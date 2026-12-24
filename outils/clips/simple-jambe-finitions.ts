// Les deux autres finitions de la simple jambe (WBC-ANIM, étape 2 ; Corentin, 23/12/2026 : « la simple jambe à trois finitions »).
// La première, « Faucher », est la prise relevée sur ses vidéos (simple-jambe.ts). Celles-ci sont composées ici, sans vidéo : le même
// début (jusqu'à la jambe levée ou au genou), les mêmes secondes de clip (durée, choc de la chute) et presque les mêmes places à la fin.
// Les règles ne connaissent que « simple-jambe » : ce ne sont que trois façons de la montrer.
// - « Tourner » : la cuisse serrée, il recule en tournant et pèse de l'épaule ; l'autre s'assoit, puis bascule sur le dos ;
// - « Renverser » : il repasse dessous, prend l'autre jambe, coupe l'angle, le soulève et tombe avec lui.
// Les poses s'écrivent dans le repère des deux corps (l'attaquant regarde l'autre), puis `ensemble` tourne et place le tout.
import type { PoseVideo } from '../../src/moteur/clips-releves';
import { cle, corps, rond, type Effets, type Main, type Meneur, type Vu } from './releve';
import { poses as SJ, mains as mainsSJ, branche as brancheSJ, troncVivant } from './simple-jambe';

/** Un corps : à côté (`x`, vers la gauche de l'attaquant) et devant (`z`) le milieu des deux, et comment il se tient. */
interface Place extends Vu { x: number; z: number }
/** Les deux corps au même instant, tournés de `angle` degrés autour de leur milieu (`mx`, `mz`). */
function ensemble(t: number, [mx, mz]: [number, number], angle: number, a: Place, d: Place): PoseVideo {
  const r = (angle * Math.PI) / 180, un = ({ x, z, ...vu }: Place) => corps(rond(mx + x * Math.cos(r) + z * Math.sin(r)), rond(mz - x * Math.sin(r) + z * Math.cos(r)), { ...vu, tourne: (vu.tourne ?? 0) + angle });
  return cle(t, un(a), un(d));
}
/** La réussie de la simple jambe, jusqu'à la seconde `t`. */
const debut = (t: number) => SJ.reussie.filter((p) => p.t <= t + 1e-9);
/** Une main posée (secondes de clip). */
const pose = (qui: Main['qui'], main: Main['main'], cible: string, part: number, de: number, a: number, leve = 0): Main => ({ qui, main, cible, part, de, a, fondu: 0.16, ...(leve ? { leve } : {}) });
/** Les mains du début (la garde, puis la saisie), coupées à la seconde `t`. */
const mainsDebut = (t: number): Main[] => mainsSJ.filter((m) => !m.versions || m.versions.includes('reussie')).filter((m) => m.de < t - 0.3).map(({ versions: _, ...m }) => ({ ...m, a: Math.min(m.a, t) }));

// ---------- « Tourner » ----------
const T0 = 2.38;
// L'épaule mène le tour ; l'autre cherche l'équilibre du buste, puis s'enroule en s'asseyant. (Les deux listes de chiffres, après les
// poses, s'ajoutent au tronc de l'attaquant puis du défenseur : voir `plus` dans simple-jambe.ts.)
const tourner = troncVivant([
  ...debut(T0),
  // La cuisse serrée contre la poitrine, la tête dedans ; l'autre recule en sautillant sur un pied.
  ensemble(2.8, [0.02, 1.0], -8, { x: 0.12, z: -0.2, dos: 34, buste: 14, tete: -25, tourne: -6, G: [46, -14, 0, 14], D: [22, -30, 0, 14], bG: [45, 92, 5], bD: [45, 92, 5] },
    { x: -0.1, z: 0.2, dos: 20, buste: 14, tete: 0, D: [74, 8, 20, 6], G: [6, -16, 0, 8], bG: [30, 60, 10], bD: [30, 60, 15] }),
  ensemble(3.25, [0.02, 1.08], -4, { x: 0.1, z: -0.2, dos: 38, buste: 14, tete: -20, tourne: -4, G: [36, -26, 0, 14], D: [52, -12, 0, 14], bG: [48, 95, 5], bD: [48, 95, 5] },
    { x: -0.08, z: 0.2, dos: 12, buste: 14, tete: 4, D: [82, 14, 20, 6], G: [10, -14, 0, 8], bG: [36, 66, 10], bD: [36, 66, 15] }),
  // Il descend d'un cran : l'épaule pèse sur la cuisse.
  ensemble(3.65, [0.01, 1.1], 10, { x: 0.08, z: -0.2, dos: 50, buste: 16, tete: -20, tourne: 6, G: [60, -28, 0, 16], D: [46, -34, 0, 16], bG: [50, 95, 5], bD: [50, 95, 5] },
    { x: -0.06, z: 0.2, dos: 6, buste: 14, tete: 8, D: [84, 20, 15, 8], G: [16, -18, 0, 8], bG: [44, 74, 10], bD: [44, 74, 15] }),
  // Il recule la jambe gauche et tourne : l'autre ne peut plus suivre, son genou plie.
  ensemble(4.05, [0.0, 1.08], 40, { x: 0.06, z: -0.2, dos: 60, buste: 16, tete: -15, tourne: 10, G: [22, -44, 0, 20], D: [70, -18, 0, 16], bG: [52, 90, 5], bD: [52, 90, 5] },
    { x: -0.05, z: 0.2, dos: -4, buste: 14, tete: 12, D: [80, 24, 10, 12], G: [34, -26, 0, 10], bG: [55, 85, 10], bD: [50, 80, 20] }),
  ensemble(4.45, [0.01, 1.06], 74, { x: 0.05, z: -0.2, dos: 66, buste: 16, tete: -15, tourne: 10, G: [58, -30, 0, 20], D: [40, -46, 0, 18], bG: [52, 86, 5], bD: [52, 86, 5] },
    { x: -0.04, z: 0.2, y: 0.36, dos: -16, buste: 16, tete: 16, D: [74, 26, 5, 16], G: [66, -22, 0, 12], bG: [20, 50, 20], bD: [50, 80, 25] }),
  // Assis : la main derrière ne le retient pas.
  ensemble(4.8, [0.01, 1.04], 104, { x: 0.04, z: -0.2, dos: 68, buste: 16, tete: -10, tourne: 8, G: [40, -52, 0, 20], D: [60, -34, 0, 18], bG: [50, 80, 5], bD: [50, 80, 5] },
    { x: -0.02, z: 0.2, y: 0.17, dos: -34, buste: 18, tete: 20, D: [78, 24, 0, 18], G: [86, 4, 0, 14], bG: [-40, -20, 25], bD: [60, 90, 25] }),
  // Le dos au tapis, lui sur la cuisse.
  ensemble(5.2, [0.01, 1.02], 124, { x: 0.03, z: -0.2, dos: 56, buste: 18, tete: -15, tourne: 6, G: [30, -46, 0, 18], D: [58, -22, 0, 18], bG: [46, 74, 8], bD: [46, 74, 8] },
    { x: 0, z: 0.2, dos: -84, buste: 4, tete: 22, local: true, D: [66, 30, -10, 16], G: [44, 60, 0, 18], bG: [70, 40, 30], bD: [70, 40, 30] }),
  ensemble(5.6, [0.01, 1.02], 131, { x: 0.02, z: -0.2, dos: 46, buste: 16, tete: -12, tourne: 2, G: [32, -30, 0, 18], D: [44, -18, 0, 16], bG: [44, 70, 8], bD: [44, 70, 8] },
    { x: 0, z: 0.2, dos: -90, buste: 0, tete: 16, local: true, D: [60, 34, -10, 14], G: [38, 66, 0, 16], bG: [55, 80, 30], bD: [55, 80, 30] }),
  ensemble(6.1, [0.01, 1.02], 132, { x: 0.02, z: -0.2, dos: 32, buste: 14, tete: -4, G: [26, -18, 0, 18], D: [30, -14, 0, 16], bG: [44, 70, 8], bD: [44, 70, 8] },
    { x: 0, z: 0.2, dos: -90, buste: 0, tete: 14, local: true, D: [66, 26, -10, 14], G: [40, 66, 0, 20], bG: [48, 90, 30], bD: [48, 90, 30] }),
], [
  [2.36, 0, 0, 0, 0, 0, 0, 0], [2.58, 0, 5, 6, 3, -3, 0, 0], [2.8, 0, -2, 10, 5, 0, -4, 3], [3.02, 0, 4, 4, 0, -3, 0, 0], [3.25, -2, -5, 8, 3, 4, -4, 3], [3.45, 0, 2, 6, 2, -2, 0, 3], [3.65, -3, -3, 8, 2, 3, -4, 3], [3.85, -3, -5, 10, 2, 4, -6, 3], [4.05, 0, -3, 10, 2, 2, -6, 0],
  [4.25, 0, -5, 10, 0, 4, -6, 0], [4.45, 0, -4, 8, 2, 3, -4, 0], [4.8, -2, -5, 5, 2, 4, 0, 0], [5.0, 0, -2, 3, 0, 2, 0, 0], [5.2, 0, 3, 2, 0, 0, 0, 0], [5.35, 0, 7, 0, 0, -4, 0, 0], [5.6, 0, 0, -4, -2, 0, 3, 0], [5.85, 0, 2, 3, 2, 0, 0, 0], [6.1, 0, 0, 0, 0, 0, 0, 0],
], [
  [2.36, 0, 0, 0, 0, 0, 0, 0], [2.58, -2, 4, -6, -6, 0, 0, 4], [2.8, 0, 6, 5, -3, -3, 0, 0], [3.02, -3, 0, -8, -8, 0, 0, 5], [3.25, -2, 4, 5, -4, -3, 0, 0], [3.45, -4, -2, -10, -8, 0, 4, 5], [3.65, -2, 4, 4, -3, -3, 0, 0], [3.85, -3, 0, -12, -7, 0, 8, 4], [4.05, 0, 4, -14, -5, 0, 8, 0],
  [4.25, 0, 7, -10, 0, 2, 6, 0], [4.45, 0, 8, -10, 2, 3, 6, 0], [4.8, 0, 8, -6, 4, 5, 0, 0], [5.0, 0, 7, 0, 4, 6, 0, 0], [5.2, 0, 2, 3, 3, -4, 0, 0], [5.35, 0, 6, 0, 0, 6, 0, 0], [5.6, 0, 0, 6, 3, -3, 5, 0], [5.85, 0, 2, -4, -2, 3, 0, 0], [6.1, 0, 0, 0, 0, 0, 0, 0],
]);
const mainsTourner: Main[] = [
  ...mainsDebut(T0),
  pose('attaquant', 'Gauche', 'cuisseDroit', 0.7, T0 - 0.1, 9), pose('attaquant', 'Droit', 'cuisseDroit', 0.55, T0 - 0.1, 9),
  pose('defenseur', 'Gauche', 'buste', 0.8, T0 - 0.1, 4.3, 0.03), pose('defenseur', 'Droit', 'buste', 0.8, T0 - 0.1, 4.6, 0.03),
  pose('defenseur', 'Gauche', 'tapis', 0, 4.55, 5.1),
];

// ---------- « Renverser » ----------
const R0 = 1.7;
// Il pousse d'une épaule puis de l'autre, la poitrine sort quand il soulève ; l'autre pèse du buste, puis s'enroule dans la chute.
const renverser = troncVivant([
  ...debut(R0),
  // Il pousse sur ses jambes : l'autre recule à cloche-pied.
  ensemble(2.1, [0.02, 1.02], -6, { x: 0.12, z: -0.19, dos: 40, buste: 14, tete: -25, tourne: -8, G: [58, -24, 0, 14], D: [20, -56, 0, 12], bG: [48, 92, 5], bD: [48, 92, 5] },
    { x: -0.1, z: 0.19, dos: 40, buste: 14, tete: -10, D: [40, -4, 15, 8], G: [-10, -28, 0, 10], bG: [15, 35, 10], bD: [15, 35, 15] }),
  ensemble(2.5, [0.02, 1.12], -4, { x: 0.12, z: -0.19, dos: 44, buste: 14, tete: -25, tourne: -6, G: [20, -46, 0, 14], D: [66, -14, 0, 14], bG: [48, 92, 5], bD: [48, 92, 5] },
    { x: -0.1, z: 0.19, dos: 26, buste: 14, tete: -5, D: [58, 6, 20, 6], G: [2, -20, 0, 8], bG: [22, 48, 10], bD: [22, 48, 15] }),
  // Il repasse dessous : le genou s'approche du tapis, la main droite cherche l'autre jambe.
  ensemble(2.95, [0.02, 1.2], 4, { x: 0.08, z: -0.19, dos: 44, buste: 16, tete: -25, G: [84, -8, 0, 14], D: [10, -74, 30, 12], bG: [48, 90, 5], bD: [30, 50, 20] },
    { x: -0.07, z: 0.19, dos: 24, buste: 14, tete: 0, D: [56, 0, 15, 8], G: [4, -18, 0, 10], bG: [24, 50, 10], bD: [24, 50, 15] }),
  // Les deux jambes : il coupe l'angle.
  ensemble(3.4, [0.02, 1.22], 22, { x: 0.02, z: -0.19, dos: 42, buste: 14, tete: -28, G: [60, -40, 0, 16], D: [76, -12, 0, 16], bG: [50, 84, 8], bD: [50, 84, 8] },
    { x: -0.03, z: 0.18, dos: 16, buste: 14, tete: 4, D: [44, 6, 0, 10], G: [16, -12, 0, 10], bG: [30, 56, 10], bD: [30, 56, 15] }),
  // Il se relève avec lui.
  ensemble(3.85, [0.02, 1.18], 47, { x: 0, z: -0.17, dos: 32, buste: 10, tete: -25, G: [56, -10, 0, 16], D: [34, -26, 0, 16], bG: [55, 95, 8], bD: [55, 95, 8] },
    { x: 0, z: 0.17, y: 0.62, dos: 2, buste: 16, tete: 6, D: [72, 0, 0, 14], G: [62, -8, 0, 14], bG: [40, 66, 12], bD: [40, 66, 15] }),
  ensemble(4.3, [0.02, 1.11], 79, { x: 0, z: -0.18, dos: 24, buste: 8, tete: -20, G: [26, -18, 0, 16], D: [44, -8, 0, 16], bG: [62, 104, 8], bD: [62, 104, 8] },
    { x: 0, z: 0.18, y: 0.68, dos: -28, buste: 14, tete: 14, local: true, D: [88, 66, 0, 34], G: [84, 62, 0, 34], bG: [70, 40, 15], bD: [70, 40, 18] }),
  // Il plonge avec lui.
  ensemble(4.75, [0.02, 1.06], 108, { x: 0, z: -0.18, dos: 44, buste: 12, tete: -15, G: [62, -18, 0, 16], D: [16, -50, 0, 16], bG: [52, 84, 8], bD: [52, 84, 8] },
    { x: 0, z: 0.18, y: 0.46, dos: -58, buste: 12, tete: 24, local: true, D: [76, 66, 0, 38], G: [72, 62, 0, 38], bG: [95, 25, 20], bD: [95, 25, 20] }),
  ensemble(5.2, [0.01, 1.02], 125, { x: 0, z: -0.19, dos: 54, buste: 26, tete: -8, G: [66, -30, 20, 14], D: [20, -80, 50, 12], bG: [44, 60, 12], bD: [44, 60, 12] },
    { x: 0, z: 0.19, dos: -86, buste: 4, tete: 24, local: true, D: [60, 75, -10, 22], G: [58, 75, -10, 22], bG: [85, 40, 35], bD: [85, 40, 35] }),
  // La poitrine sur le ventre, les genoux au tapis : il ne bouge plus.
  ensemble(5.6, [0.01, 1.02], 131, { x: 0, z: -0.19, dos: 63, buste: 30, tete: -10, G: [46, -60, 40, 14], D: [25, -78, 50, 14], bG: [35, 50, 10], bD: [35, 50, 8] },
    { x: 0, z: 0.19, dos: -90, buste: 0, tete: 16, local: true, D: [54, 92, 0, 16], G: [50, 88, 0, 16], bG: [60, 80, 35], bD: [60, 80, 35] }),
  ensemble(6.1, [0.01, 1.02], 132, { x: 0, z: -0.19, dos: 66, buste: 30, tete: -12, G: [45, -60, 40, 14], D: [25, -78, 50, 14], bG: [35, 50, 10], bD: [35, 50, 8] },
    { x: 0, z: 0.19, dos: -90, buste: 0, tete: 14, local: true, D: [55, 95, 0, 14], G: [50, 90, 0, 14], bG: [50, 95, 35], bD: [50, 95, 35] }),
], [
  [1.7, 0, 0, 0, 0, 0, 0, 0], [1.9, 0, 0, 5, 2, -2, 0, 0], [2.1, 0, -3, 6, 2, 0, -4, 3], [2.3, 0, 2, 3, 0, -2, 0, 0], [2.5, 0, -2, 10, 4, 0, -4, 3], [2.72, 0, 5, 4, 0, -4, 0, 0], [2.95, -2, -2, 8, 0, 2, 0, 0], [3.18, -6, -8, 8, 0, 5, -4, 0], [3.4, -6, -8, 5, 0, 5, 0, 0],
  [3.62, -6, -6, 3, 0, 4, 0, 0], [3.85, -6, -10, 0, 0, 5, 0, 0], [4.08, -4, -9, 5, -3, 4, 0, 0], [4.3, 0, -6, 10, -4, 2, -4, 0], [4.52, 0, 2, 10, 0, 0, -4, 0], [4.75, 0, 2, 5, 2, 0, 0, 0], [5.0, 0, 2, 2, 0, 0, 0, 0], [5.2, 0, 4, 0, 0, 0, 0, 0], [5.35, 0, 6, 0, 0, -4, 0, 0],
  [5.6, 0, 0, -5, -3, 0, 4, 0], [5.85, 0, 2, 4, 2, 0, 0, 0], [6.1, 0, 0, 0, 0, 0, 0, 0],
], [
  [1.7, 0, 0, 0, 0, 0, 0, 0], [1.9, 0, 2, 4, 3, -3, 0, 0], [2.1, -2, 0, -4, -4, 0, 0, 3], [2.3, -2, 5, 5, -5, -3, 0, 3], [2.5, 0, 0, -8, -7, 0, 0, 5], [2.72, 0, 6, 5, -4, -4, 0, 0], [2.95, 0, 3, -4, 2, -4, 0, 0], [3.18, -3, 2, 6, 3, -4, 0, 0], [3.4, -4, 0, -5, -4, -2, 4, 0],
  [3.62, -3, 3, 3, 0, -4, 0, 0], [3.85, -2, 6, -4, 3, -3, 4, 0], [4.08, 0, 6, 7, 6, 4, 0, 0], [4.3, 0, 9, 10, 7, 6, -4, 0], [4.52, 0, 12, 5, 3, 6, 0, 0], [4.75, 0, 11, 0, 0, 6, 0, 0], [5.0, 0, 10, 0, 2, 8, 0, 0], [5.2, 0, 2, 0, 0, -4, 0, 0], [5.35, 0, 5, 0, 0, 6, 0, 0],
  [5.6, 0, 0, 5, 3, -3, 4, 0], [5.85, 0, 2, -5, -2, 3, 0, 0], [6.1, 0, 0, 0, 0, 0, 0, 0],
]);
const mainsRenverser: Main[] = [
  ...mainsDebut(R0 + 0.3),
  pose('attaquant', 'Gauche', 'cuisseDroit', 0.65, R0 + 0.1, 5.05),
  pose('attaquant', 'Droit', 'cuisseDroit', 0.6, R0 + 0.1, 2.75), pose('attaquant', 'Droit', 'cuisseGauche', 0.6, 2.85, 5.05),
  pose('defenseur', 'Gauche', 'buste', 0.8, R0 + 0.1, 4.6, 0.03), pose('defenseur', 'Droit', 'buste', 0.8, R0 + 0.1, 4.6, 0.03),
  pose('attaquant', 'Gauche', 'buste', 0.5, 5.3, 9, 0.03), pose('attaquant', 'Droit', 'buste', 0.5, 5.3, 9, 0.03),
];

const meneur: Meneur = { reussie: 'attaquant' }, branche = brancheSJ;
export const TOURNER = { branche, meneur, mains: mainsTourner, poses: { reussie: tourner }, effets: { instants: { reussie: [1.3, 5.2] } } as Effets };
export const RENVERSER = { branche, meneur, mains: mainsRenverser, poses: { reussie: renverser }, effets: { instants: { reussie: [1.3, 5.2] } } as Effets };
