// La simple jambe relevée sur les vidéos de Corentin (lot 1, 15/12/2026) : profil IMG_7709, face IMG_1112.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts.
// Dans la réussie et la bloquée, il prend la jambe droite du défenseur (côté caméra) ; dans l'écrasée et la contrée, la
// gauche. En jeu, les 4 versions ont le même début : l'écrasée et la contrée sont donc jouées en miroir (gauche et droite
// échangées), vues de profil c'est le même geste.
import type { CorpsCle, PoseVideo } from '../../src/moteur/config';
import { cle, corps, mainsDeux, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : les attentes sont raccourcies, la projection est à la vitesse réelle.
export const instant = {
  reussie: table([[2.1, 0], [2.5, 0.3], [3.2, 0.55], [4.4, 1.3], [5.6, 2.1], [6.4, 2.65], [7.2, 3.0], [8.0, 3.5], [8.6, 3.75], [9.6, 4.6], [10.2, 5.2], [11.0, 5.75], [11.6, 6.1]]),
  ecrasee: table([[3.0, 0.55], [4.0, 1.3], [5.0, 1.85], [5.5, 2.2], [6.6, 2.65], [7.4, 3.25], [8.8, 4.45], [9.2, 4.8]]),
  contree: table([[2.6, 0.55], [3.5, 1.3], [4.1, 1.75], [4.9, 2.3], [5.6, 2.85], [6.8, 4.3], [8.5, 6.0], [9.0, 6.45], [9.8, 6.95]]),
  bloquee: table([[2.5, 0.55], [3.2, 1.3], [4.4, 2.2], [5.0, 2.55], [5.8, 2.9], [7.0, 3.95], [7.5, 4.35]]),
};
const R = instant.reussie, E = instant.ecrasee, K = instant.contree, B = instant.bloquee;
export const passages: Record<string, { debut: number; fichier: string }> = { reussie: { debut: 2, fichier: 'reussie' }, ecrasee: { debut: 31, fichier: 'ecrasee' }, contree: { debut: 74, fichier: 'contree' }, bloquee: { debut: 17, fichier: 'bloquee' } };

const garde = DJ.reussie[0];
const reussie: PoseVideo[] = [
  garde,
  // Les mains sur les épaules, chacun pousse.
  cle(R(2.5), corps(0, 0.3, { dos: 34, buste: 10, tete: -25, G: [-28, -42, 0, 12], D: [42, 2, 0, 10], bG: [82, 95, 12], bD: [80, 95, 12] }),
    corps(0, 1.1, { dos: 28, buste: 10, tete: -10, D: [22, -8, 0, 10], G: [-8, -28, 0, 10], bG: [78, 92, 14], bD: [78, 92, 14] })),
  cle(R(3.2), corps(0.02, 0.36, { dos: 32, buste: 10, tete: -25, G: [-26, -48, 5, 12], D: [50, -4, 0, 10], bG: [80, 95, 14], bD: [76, 92, 14] }),
    corps(0, 1.08, { dos: 28, buste: 10, tete: -10, D: [20, -8, 0, 10], G: [-8, -28, 0, 10], bG: [75, 90, 16], bD: [75, 90, 16] })),
  // Il baisse son niveau et passe la tête sous le bras, du côté de la jambe qu'il prend.
  cle(R(3.6), corps(0.08, 0.5, { dos: 20, buste: 10, tete: -15, tourne: 12, G: [-18, -60, 15, 25], D: [78, -22, 0, 8], bG: [75, 105, 18], bD: [50, 75, 10] }),
    corps(-0.03, 1.08, { dos: 30, buste: 12, tete: 0, D: [18, -6, 0, 10], G: [-8, -28, 0, 10], bG: [55, 70, 20], bD: [60, 80, 30] })),
  // Le pas : genou droit vers le sol, la jambe gauche loin derrière.
  cle(R(4.0), corps(0.15, 0.66, { dos: 12, buste: 10, tete: -10, tourne: 20, G: [-48, -70, 25, 32], D: [62, -80, 45, 6], bG: [60, 85, 20], bD: [40, 70, 5] }),
    corps(-0.07, 1.08, { dos: 34, buste: 14, tete: 5, D: [16, -6, 0, 10], G: [-8, -28, 0, 10], bG: [45, 60, 20], bD: [50, 70, 35] })),
  // La tête contre la hanche, les deux bras autour de la cuisse.
  cle(R(4.4), corps(0.17, 0.8, { dos: 10, buste: 10, tete: -10, tourne: -4, G: [62, -58, 25, 34], D: [38, -86, 50, 5], bG: [50, 85, 10], bD: [50, 85, 5] }),
    corps(-0.1, 1.1, { dos: 42, buste: 16, tete: 5, D: [16, -6, 0, 8], G: [-10, -28, 0, 10], bG: [30, 45, 15], bD: [35, 50, 25] })),
  // Un pied posé devant, il se redresse.
  cle(R(5.0), corps(0.16, 0.86, { dos: 20, buste: 14, tete: -20, tourne: -16, G: [100, 4, 0, 14], D: [25, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.15, { dos: 56, buste: 14, tete: -5, D: [18, -4, 0, 8], G: [-16, -32, 5, 10], bG: [15, 30, 10], bD: [15, 30, 15] })),
  cle(R(5.6), corps(0.16, 0.84, { dos: 36, buste: 14, tete: -25, tourne: -16, G: [72, -8, 0, 12], D: [38, -55, 30, 10], bG: [45, 90, 5], bD: [45, 90, 5] }),
    corps(-0.1, 1.15, { dos: 54, buste: 14, tete: -15, D: [30, -12, 10, 8], G: [-14, -34, 5, 10], bG: [10, 30, 10], bD: [15, 30, 15] })),
  // Debout, la cuisse serrée contre lui : l'autre ne tient plus que sur un pied.
  cle(R(6.0), corps(0.15, 0.78, { dos: 42, buste: 12, tete: -30, tourne: -16, G: [45, -8, 0, 12], D: [32, -22, 0, 12], bG: [45, 90, 5], bD: [45, 90, 5] }),
    corps(-0.1, 1.15, { dos: 42, buste: 14, tete: -15, D: [52, 8, 20, 6], G: [-4, -24, 0, 8], bG: [15, 40, 10], bD: [20, 40, 15] })),
  cle(R(6.4), corps(0.15, 0.76, { dos: 26, buste: 14, tete: -25, tourne: -14, G: [30, -6, 0, 12], D: [24, -16, 0, 14], bG: [45, 95, 5], bD: [45, 95, 5] }),
    corps(-0.1, 1.15, { dos: 24, buste: 14, tete: -10, D: [72, 18, 20, 6], G: [4, -14, 0, 8], bG: [25, 55, 10], bD: [25, 55, 15] })),
  // Il recule et glisse ses mains jusqu'à la cheville.
  cle(R(7.2), corps(0.12, 0.62, { dos: 52, buste: 14, tete: -30, tourne: -6, G: [-2, -32, 0, 14], D: [42, -8, 0, 12], bG: [25, 60, 5], bD: [40, 75, 5] }),
    corps(-0.08, 1.17, { dos: 10, buste: 10, tete: 0, D: [78, 48, 10, 4], G: [8, -6, 0, 8], bG: [40, 70, 10], bD: [40, 65, 15] })),
  cle(R(7.6), corps(0.08, 0.6, { dos: 28, buste: 12, tete: -20, tourne: 8, G: [10, -22, 0, 14], D: [34, -4, 0, 12], bG: [0, 45, 10], bD: [40, 80, 5] }),
    corps(-0.04, 1.19, { dos: -2, buste: 8, tete: 5, D: [84, 72, 0, 2], G: [10, 0, 0, 8], bG: [50, 75, 10], bD: [45, 70, 15] })),
  // Le pied calé sur sa hanche.
  cle(R(8.0), corps(0.04, 0.66, { dos: 4, buste: 6, tete: -5, tourne: 15, G: [8, -10, 0, 12], D: [14, -4, 0, 12], bG: [-20, 40, 15], bD: [25, 60, 5] }),
    corps(0, 1.18, { dos: -6, buste: 6, tete: 5, tourne: 8, D: [88, 80, -10, 2], G: [8, 0, 0, 8], bG: [40, 70, 10], bD: [45, 75, 10] })),
  cle(R(8.6), corps(0, 0.72, { dos: 2, buste: 6, tete: -5, tourne: 30, G: [12, -8, 0, 12], D: [16, -6, 0, 12], bG: [-25, 45, 15], bD: [35, 65, 5] }),
    corps(0.04, 1.14, { dos: -2, buste: 6, tete: 5, tourne: 25, D: [88, 78, -10, 4], G: [4, -4, 0, 8], bG: [50, 80, 10], bD: [55, 85, 10] })),
  // Il avance en tournant, poitrine contre poitrine.
  cle(R(9.0), corps(-0.06, 0.8, { dos: 4, buste: 6, tete: 0, tourne: 48, G: [12, -10, 0, 12], D: [18, -6, 0, 14], bG: [-20, 50, 15], bD: [60, 90, 5] }),
    corps(0.1, 1.1, { dos: 0, buste: 8, tete: 5, tourne: 42, D: [86, 70, -10, 18], G: [2, -6, 0, 8], bG: [65, 95, 10], bD: [65, 95, 10] })),
  // La jambe droite passe derrière la jambe d'appui de l'autre.
  cle(R(9.3), corps(-0.12, 0.82, { dos: 8, buste: 6, tete: 0, tourne: 70, G: [16, -12, 0, 14], D: [12, -6, 0, 30], bG: [-5, 60, 15], bD: [70, 100, 10] }),
    corps(0.12, 1.06, { dos: -4, buste: 8, tete: 5, tourne: 62, D: [88, 68, -10, 26], G: [0, -8, 0, 6], bG: [70, 105, 10], bD: [70, 105, 10] })),
  cle(R(9.6), corps(-0.15, 0.93, { dos: 14, buste: 8, tete: 0, tourne: 92, G: [20, -14, 0, 16], D: [14, -4, 0, 34], bG: [20, 80, 15], bD: [65, 95, 10] }),
    corps(0.14, 1.0, { dos: -14, buste: 8, tete: 8, tourne: 94, D: [92, 72, -10, 34], G: [10, -10, 0, 6], bG: [75, 110, 10], bD: [75, 110, 10] })),
  // La bascule.
  cle(R(9.8), corps(-0.13, 1.08, { dos: 26, buste: 12, tete: 0, tourne: 118, G: [24, -14, 0, 18], D: [20, -10, 0, 20], bG: [30, 80, 15], bD: [60, 90, 10] }),
    corps(0.12, 0.92, { y: 0.4, dos: -32, buste: 10, tete: 12, tourne: 128, D: [98, 74, -20, 26], G: [66, 12, 0, 8], bG: [80, 110, 10], bD: [80, 110, 10] })),
  cle(R(10.0), corps(-0.08, 1.14, { dos: 38, buste: 16, tete: 0, tourne: 132, G: [30, -16, 0, 20], D: [20, -14, 0, 16], bG: [25, 60, 15], bD: [45, 75, 10] }),
    corps(0.1, 0.87, { y: 0.23, dos: -58, buste: 8, tete: 18, tourne: 142, local: true, D: [62, 12, -20, 12], G: [52, 25, -10, 14], bG: [80, 30, 10], bD: [80, 30, 10] })),
  // Le dos au tapis, les jambes en l'air contre lui.
  cle(R(10.2), corps(-0.08, 1.17, { dos: 46, buste: 20, tete: -5, tourne: 138, G: [32, -16, 0, 20], D: [22, -16, 0, 16], bG: [20, 50, 10], bD: [30, 55, 10] }),
    corps(0.1, 0.85, { dos: -84, buste: 4, tete: 22, tourne: 148, local: true, D: [62, 12, -20, 12], G: [58, 25, -10, 16], bG: [70, 50, 20], bD: [70, 50, 20] })),
  cle(R(10.6), corps(-0.08, 1.18, { dos: 42, buste: 18, tete: -5, tourne: 140, G: [32, -16, 0, 20], D: [22, -16, 0, 16], bG: [20, 50, 8], bD: [20, 50, 8] }),
    corps(0.1, 0.85, { dos: -90, buste: 0, tete: 18, tourne: 150, local: true, D: [68, 15, -20, 10], G: [64, 25, -10, 14], bG: [55, 70, 25], bD: [55, 70, 25] })),
  cle(R(11.0), corps(-0.08, 1.18, { dos: 32, buste: 14, tete: 0, tourne: 140, G: [26, -16, 0, 18], D: [20, -14, 0, 16], bG: [20, 50, 8], bD: [20, 50, 8] }),
    corps(0.1, 0.85, { dos: -90, buste: 0, tete: 15, tourne: 150, local: true, D: [74, 12, -20, 10], G: [70, 22, -10, 12], bG: [45, 90, 25], bD: [45, 90, 25] })),
  // Il se redresse : c'est gagné.
  cle(R(11.6), corps(-0.08, 1.18, { dos: 18, buste: 12, tete: 5, tourne: 140, G: [18, -12, 0, 16], D: [16, -12, 0, 14], bG: [25, 55, 8], bD: [25, 55, 8] }),
    corps(0.1, 0.85, { dos: -90, buste: 0, tete: 15, tourne: 150, local: true, D: [78, 10, -20, 10], G: [75, 20, -10, 12], bG: [40, 100, 25], bD: [40, 100, 25] })),
];

/** Les pièces d'un corps vu dans un miroir : gauche et droite échangées. */
const echange = (pieces: Record<string, number>): Record<string, number> =>
  Object.fromEntries(Object.entries(pieces).map(([n, v]) => [n.endsWith('Gauche') ? n.replace('Gauche', /jambe/i.test(n) ? 'Droite' : 'Droit') : n.replace(/Droite?$/, 'Gauche'), v]));
const rond = (n: number) => Math.round(n * 100) / 100;
/** Un corps vu dans un miroir : posé ailleurs, tourné et roulé dans l'autre sens (`tour` : les tours déjà faits). */
const miroir = (c: CorpsCle, bassin: [number, number], tour = 0): CorpsCle => {
  const { tourne, roule, ...reste } = c, t = rond(tour - (tourne ?? 0));
  return { ...reste, bassin: [rond(bassin[0]), rond(bassin[1])], ...(t ? { tourne: t } : {}), ...(roule ? { roule: -roule } : {}), pieces: echange(c.pieces) };
};
/** La même pose de l'autre côté de la ligne d'attaque. */
const autreCote = (p: PoseVideo): PoseVideo => ({ ...p, attaquant: miroir(p.attaquant, [-p.attaquant.bassin[0], p.attaquant.bassin[1]]), defenseur: miroir(p.defenseur, [-p.defenseur.bassin[0], p.defenseur.bassin[1]]) });

/** Un corps de la double jambe repris plus loin sur la ligne d'attaque. */
const decale = (c: CorpsCle, dz: number): CorpsCle => ({ ...c, bassin: [c.bassin[0], rond(c.bassin[1] + dz)] });
/** La pose `i` d'une version de la double jambe, décalée. */
const deDJ = (v: keyof typeof DJ, i: number, t: number, dzA: number, dzD = dzA): PoseVideo => cle(t, decale(DJ[v][i].attaquant, dzA), decale(DJ[v][i].defenseur, dzD));

// Écrasée : il garde la jambe, le défenseur jette l'autre en arrière et pèse sur lui, le couche, puis passe dans son dos.
const ecrasee: PoseVideo[] = [
  cle(E(5.0), corps(0.16, 0.84, { dos: 30, buste: 14, tete: -5, tourne: -16, G: [90, 2, 0, 14], D: [15, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.15, { dos: 48, buste: 14, tete: -10, D: [26, -12, 10, 8], G: [-20, -32, 5, 12], bG: [15, 40, 10], bD: [15, 40, 15] })),
  cle(E(5.5), corps(0.15, 0.82, { dos: 36, buste: 14, tete: -5, tourne: -18, G: [86, 0, 0, 14], D: [10, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.18, { dos: 60, buste: 8, tete: -20, D: [8, -42, 30, 8], G: [-44, -50, 10, 12], bG: [10, 40, 10], bD: [10, 40, 15] })),
  cle(E(6.6), corps(0.15, 0.79, { dos: 44, buste: 14, tete: 0, tourne: -18, G: [80, -5, 0, 14], D: [8, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.18, { dos: 66, buste: 6, tete: -20, D: [-5, -50, 30, 10], G: [-50, -56, 15, 12], bG: [10, 40, 10], bD: [10, 40, 15] })),
  cle(E(7.0), corps(0.11, 0.72, { dos: 72, buste: 12, tete: 0, tourne: -10, G: [35, -70, 40, 14], D: [10, -86, 50, 8], bG: [45, 60, 10], bD: [45, 60, 10] }),
    corps(-0.08, 1.2, { dos: 72, buste: 5, tete: -15, D: [-35, -55, 30, 12], G: [-50, -58, 25, 14], bG: [15, 50, 12], bD: [15, 50, 15] })),
  cle(E(7.4), corps(0.08, 0.68, { dos: 86, buste: 10, tete: -5, G: [8, -85, 50, 12], D: [10, -85, 50, 12], bG: [30, 35, 10], bD: [30, 35, 10] }),
    corps(-0.08, 1.22, { y: 0.42, dos: 76, buste: 5, tete: -15, D: [-48, -60, 30, 14], G: [-46, -58, 30, 14], bG: [15, 55, 15], bD: [15, 55, 15] })),
  // Le tour, comme dans la double jambe, mais par devant (côté caméra) : il passe dans son dos et se redresse.
  ...([[2, 7.9], [3, 8.2], [4, 8.5]] as const).map(([i, v]) => autreCote(deDJ('ecrasee', i, E(v), 0.06))),
  cle(E(8.8), autreCote(deDJ('ecrasee', 5, 0, 0.06)).attaquant, corps(0.22, 0.46, { dos: 44, buste: 18, tete: 0, tourne: 160, G: [5, -85, 50, 12], D: [5, -85, 50, 12], bG: [30, 60, 12], bD: [30, 60, 12] })),
  cle(E(9.2), autreCote(deDJ('ecrasee', 6, 0, 0.06)).attaquant, corps(0.2, 0.4, { dos: 24, buste: 14, tete: 5, tourne: 166, G: [5, -85, 50, 12], D: [5, -85, 50, 12], bG: [35, 60, 12], bD: [35, 60, 12] })),
];

// Bloquée : il arrache sa jambe vers l'arrière et l'écrase de la poitrine ; l'autre lâche, les deux reviennent en garde.
const bloquee: PoseVideo[] = [
  cle(B(3.5), corps(0.16, 0.82, { dos: 12, buste: 12, tete: -10, tourne: -16, G: [88, 0, 0, 16], D: [20, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.13, { dos: 52, buste: 14, tete: 0, D: [10, -12, 0, 8], G: [-18, -32, 5, 12], bG: [15, 35, 12], bD: [20, 40, 18] })),
  cle(B(3.8), corps(0.15, 0.82, { dos: 30, buste: 16, tete: -10, tourne: -18, G: [86, 0, 0, 16], D: [15, -86, 50, 5], bG: [55, 85, 8], bD: [55, 85, 8] }),
    corps(-0.1, 1.22, { dos: 60, buste: 8, tete: -10, D: [-42, -52, 20, 12], G: [-22, -40, 10, 12], bG: [10, 40, 12], bD: [15, 45, 18] })),
  cle(B(4.1), corps(0.16, 0.74, { dos: 62, buste: 16, tete: -5, G: [72, -10, 0, 16], D: [10, -86, 50, 8], bG: [55, 70, 10], bD: [55, 70, 10] }),
    corps(-0.08, 1.26, { y: 0.42, dos: 68, buste: 5, tete: -15, D: [-52, -60, 25, 14], G: [-36, -56, 25, 14], bG: [15, 50, 15], bD: [15, 50, 18] })),
  cle(B(4.4), corps(0.1, 0.66, { dos: 88, buste: 12, tete: 0, G: [20, -75, 45, 14], D: [10, -85, 50, 12], bG: [45, 65, 10], bD: [45, 65, 10] }),
    corps(-0.06, 1.27, { y: 0.35, dos: 76, buste: 6, tete: -5, D: [-60, -68, 30, 14], G: [-50, -66, 30, 16], bG: [10, 55, 15], bD: [10, 55, 15] })),
  deDJ('bloquee', 2, B(5.0), 0.06), deDJ('bloquee', 3, B(5.8), 0.06), 
  cle(B(6.2), corps(0.03, 0.48, { dos: 74, buste: 14, tete: -30, G: [52, -34, 20, 14], D: [30, -80, 50, 12], bG: [35, 45, 10], bD: [35, 45, 10] }),
    corps(-0.02, 1.3, { dos: 48, buste: 12, tete: -20, D: [10, -85, 50, 12], G: [30, -80, 45, 12], bG: [25, 45, 10], bD: [25, 45, 10] })),
  cle(B(6.6), corps(0, 0.3, { dos: 48, buste: 18, tete: -30, G: [66, -42, 25, 12], D: [78, -10, 0, 12], bG: [45, 65, 10], bD: [45, 65, 10] }),
    corps(0, 1.35, { dos: 46, buste: 14, tete: -30, D: [62, -14, 0, 12], G: [36, -46, 20, 12], bG: [30, 60, 10], bD: [30, 60, 10] })),
  deDJ('bloquee', 6, B(7.2), 0),
];

const TOUR = rond(2 * Math.PI);
/**
 * La fin de la contrée : le porté et la chute de la double jambe, rôles échangés (le défenseur porte l'attaquant), dans
 * un miroir placé entre eux. Le défenseur a déjà fait un tour complet (la roue).
 */
const porte = (i: number, t: number, milieu: number): PoseVideo => {
  const { attaquant: a, defenseur: d } = DJ.reussie[i];
  return cle(t, miroir(d, [d.bassin[0], milieu - d.bassin[1]]), miroir(a, [a.bassin[0], milieu - a.bassin[1]], TOUR));
};

/** Le porté, plus bas de `dy` : le défenseur a les jambes pliées (`vu`). */
const plusBas = (p: PoseVideo, dy: number, vu: Parameters<typeof corps>[2]): PoseVideo => ({ ...p, attaquant: { ...p.attaquant, y: rond((p.attaquant.y ?? 0) - dy) }, defenseur: corps(p.defenseur.bassin[0], p.defenseur.bassin[1], { ...vu, tourne: 360 }) });

// Contrée : debout sur un pied, il se dégage d'une roue, revient sous l'attaquant, le soulève et le projette.
const contree: PoseVideo[] = [
  cle(K(4.1), corps(0.16, 0.82, { dos: 30, buste: 14, tete: -5, tourne: -16, G: [86, 0, 0, 14], D: [12, -84, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.15, { dos: 52, buste: 14, tete: -10, D: [30, -20, 15, 8], G: [-36, -44, 5, 12], bG: [10, 35, 10], bD: [10, 35, 15] })),
  cle(K(4.5), corps(0.14, 0.76, { dos: 50, buste: 14, tete: -20, tourne: -14, G: [60, -8, 0, 12], D: [12, -42, 15, 14], bG: [45, 85, 5], bD: [45, 85, 5] }),
    corps(-0.1, 1.16, { dos: 32, buste: 12, tete: -5, D: [42, -5, 20, 6], G: [-8, -30, 5, 10], bG: [20, 45, 10], bD: [20, 45, 15] })),
  cle(K(4.9), corps(0.1, 0.66, { dos: 62, buste: 14, tete: -25, tourne: -6, G: [32, -6, 0, 12], D: [12, -18, 0, 14], bG: [35, 65, 5], bD: [35, 65, 5] }),
    corps(-0.08, 1.16, { dos: 10, buste: 12, tete: 0, D: [66, 25, 15, 4], G: [0, -18, 0, 8], bG: [35, 65, 10], bD: [35, 65, 15] })),
  // Il tient la jambe à la cheville, l'autre sautille.
  cle(K(5.3), corps(0.06, 0.6, { dos: 44, buste: 12, tete: -25, G: [28, -8, 0, 12], D: [18, -14, 0, 14], bG: [35, 70, 5], bD: [35, 70, 5] }),
    corps(-0.04, 1.2, { dos: 2, buste: 10, tete: 5, D: [86, 68, 0, 2], G: [6, -12, 0, 8], bG: [50, 80, 10], bD: [50, 80, 10] })),
  cle(K(5.6), corps(0.02, 0.58, { dos: 26, buste: 10, tete: -15, G: [28, -10, 0, 12], D: [20, -14, 0, 14], bG: [40, 80, 5], bD: [40, 80, 5] }),
    corps(0, 1.18, { dos: 0, buste: 4, tete: 5, tourne: 32, D: [88, 78, 0, 32], G: [10, -20, 5, 8], bG: [20, 70, 15], bD: [60, 90, 15] })),
  // Il pivote : la jambe tenue s'ouvre sur le côté, puis part derrière lui, la poitrine vers le sol.
  cle(K(5.7), corps(0.02, 0.63, { dos: 30, buste: 10, tete: -12, G: [27, -10, 0, 12], D: [20, -14, 0, 14], bG: [42, 80, 5], bD: [42, 80, 5] }),
    corps(0, 1.18, { dos: 14, buste: 4, tete: 2, tourne: 82, D: [6, 4, 10, 84], G: [10, -24, 8, 8], bG: [20, 60, 20], bD: [55, 80, 20] })),
  cle(K(5.8), corps(0, 0.61, { dos: 18, buste: 10, tete: -10, G: [26, -10, 0, 12], D: [20, -14, 0, 14], bG: [45, 80, 5], bD: [45, 80, 5] }),
    corps(0, 1.18, { dos: 42, buste: 5, tete: 0, tourne: 125, D: [-84, -90, 20, 52], G: [10, -30, 10, 8], bG: [20, 50, 20], bD: [50, 70, 20] })),
  cle(K(6.0), corps(0, 0.6, { dos: 10, buste: 8, tete: -5, G: [24, -10, 0, 12], D: [18, -14, 0, 14], bG: [50, 85, 5], bD: [50, 85, 5] }),
    corps(0, 1.25, { y: 0.52, dos: 92, buste: 8, tete: -10, tourne: 175, D: [-88, -92, 30, 8], G: [-42, -55, 30, 8], bG: [40, 50, 10], bD: [40, 50, 10] })),
  // La roue, en appui sur les mains.
  cle(K(6.2), corps(0, 0.58, { dos: 4, buste: 8, tete: -5, G: [20, -10, 0, 12], D: [16, -14, 0, 14], bG: [60, 90, 8], bD: [60, 90, 8] }),
    corps(0, 1.34, { y: 0.55, dos: 152, buste: 5, tete: -10, tourne: 215, local: true, D: [50, 10, -40, 12], G: [-10, 10, -40, 12], bG: [170, 5, 15], bD: [170, 5, 15] })),
  cle(K(6.4), corps(0, 0.59, { dos: 4, buste: 6, tete: 0, G: [20, -12, 0, 12], D: [16, -14, 0, 14], bG: [90, 105, 15], bD: [80, 95, 15] }),
    corps(0, 1.42, { y: 0.55, dos: 158, buste: 12, tete: -10, tourne: 310, local: true, D: [85, 30, -20, 12], G: [25, 15, -40, 12], bG: [170, 5, 15], bD: [170, 5, 15] })),
  cle(K(6.6), corps(0.01, 0.62, { dos: 10, buste: 8, tete: 5, G: [24, -12, 0, 12], D: [20, -14, 0, 14], bG: [95, 105, 15], bD: [85, 100, 15] }),
    corps(0.01, 1.5, { y: 0.46, dos: 104, buste: 10, tete: -20, tourne: 355, D: [28, -22, 0, 12], G: [-25, -65, 30, 14], bG: [15, 20, 15], bD: [15, 20, 15] })),
  // De retour sur ses pieds, il plonge sous les bras.
  cle(K(6.8), corps(0.02, 0.64, { dos: 14, buste: 10, tete: 5, G: [30, -12, 0, 12], D: [25, -16, 0, 14], bG: [85, 100, 15], bD: [80, 95, 15] }),
    corps(0.03, 1.46, { dos: 66, buste: 10, tete: -35, tourne: 360, D: [72, -12, 0, 12], G: [58, -42, 20, 12], bG: [35, 60, 12], bD: [35, 60, 12] })),
  cle(K(7.0), corps(0.01, 0.67, { dos: 16, buste: 12, tete: 5, G: [36, -14, 0, 12], D: [30, -18, 0, 14], bG: [80, 95, 18], bD: [78, 92, 18] }),
    corps(0.06, 1.36, { dos: 58, buste: 10, tete: -35, tourne: 360, D: [38, -52, 25, 12], G: [84, 4, 0, 12], bG: [50, 70, 12], bD: [50, 70, 12] })),
  cle(K(7.2), corps(-0.04, 0.72, { dos: 24, buste: 16, tete: 5, G: [40, -14, 0, 14], D: [34, -18, 0, 16], bG: [60, 70, 20], bD: [60, 70, 20] }),
    corps(0.12, 1.18, { dos: 46, buste: 10, tete: -25, tourne: 360, D: [22, -62, 30, 12], G: [86, 4, 0, 12], bG: [55, 80, 12], bD: [55, 80, 12] })),
  cle(K(7.4), corps(-0.09, 0.78, { dos: 44, buste: 18, tete: 0, G: [26, -12, 0, 12], D: [22, -14, 0, 14], bG: [30, 40, 15], bD: [30, 40, 15] }),
    corps(0.14, 1.06, { dos: 30, buste: 10, tete: -25, tourne: 360, D: [62, -36, 15, 12], G: [82, -4, 0, 14], bG: [50, 85, 8], bD: [50, 85, 8] })),
  porte(7, K(7.6), 1.86), 
  // Moins haut que dans la double jambe : il reste sur ses jambes pliées et plonge vers l'avant.
  plusBas(porte(8, K(7.9), 1.8), 0.1, { dos: 14, buste: 6, tete: -5, G: [40, -24, 0, 14], D: [52, -10, 0, 14], bG: [55, 115, 0], bD: [55, 115, 0] }),
  plusBas(porte(9, K(8.15), 1.72), 0.14, { dos: 10, buste: 8, tete: 0, G: [12, -66, 35, 14], D: [78, -2, 0, 14], bG: [55, 105, 10], bD: [55, 100, 5] }),
  porte(10, K(8.4), 1.64), porte(11, K(8.7), 1.58), porte(12, K(9.0), 1.56), porte(13, K(9.4), 1.56), porte(14, K(9.8), 1.56),
];

const deux = mainsDeux(instant);
const une = (ms: Main[], main: Main['main']) => ms.filter((m) => m.main === main);
export const mains: Main[] = [
  // Au départ, les mains sur les bras de l'autre (toutes les versions).
  ...[...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 2.2, 3.5), ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.4, 2.2, 3.7)].map(({ versions: _, ...m }) => m),
  // Réussie : la cuisse serrée, puis la cheville calée sur la hanche ; l'autre s'accroche à ses épaules.
  ...deux('reussie', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 4.2, 6.9),
  ...une(deux('reussie', 'attaquant', 'tibiaDroit', 'tibiaDroit', 0.85, 6.9, 10.3), 'Gauche'),
  ...une(deux('reussie', 'attaquant', 'tibiaDroit', 'tibiaDroit', 0.3, 6.9, 8.9), 'Droit'),
  ...une(deux('reussie', 'attaquant', 'buste', 'buste', 0.5, 9.0, 10.1), 'Droit'),
  ...deux('reussie', 'attaquant', 'tibiaDroit', 'tibiaGauche', 0.5, 10.4, 99),
  ...deux('reussie', 'defenseur', 'buste', 'buste', 0.7, 4.3, 7.0, 0.04),
  ...deux('reussie', 'defenseur', 'epaules', 'epaules', 0.5, 8.8, 10.1, 0.02),
  ...deux('ecrasee', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 4.0, 6.9),
  ...deux('ecrasee', 'attaquant', 'tapis', 'tapis', 0, 7.0, 99),
  ...deux('ecrasee', 'defenseur', 'buste', 'buste', 0.6, 4.0, 8.0, 0.04),
  ...deux('ecrasee', 'defenseur', 'bassin', 'buste', 0.4, 8.1, 99, 0.04),
  ...deux('bloquee', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 3.2, 4.0),
  ...deux('bloquee', 'attaquant', 'tapis', 'tapis', 0, 4.1, 6.3),
  ...deux('bloquee', 'defenseur', 'buste', 'buste', 0.7, 3.2, 5.9, 0.04),
  // Contrée : il tient la cheville jusqu'à la roue ; l'autre pose ses mains au tapis, puis lui prend les deux cuisses.
  ...deux('contree', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 3.5, 4.8),
  ...deux('contree', 'attaquant', 'tibiaDroit', 'tibiaDroit', 0.8, 4.8, 6.25),
  ...deux('contree', 'defenseur', 'buste', 'buste', 0.6, 3.5, 5.0, 0.04),
  ...deux('contree', 'defenseur', 'tapis', 'tapis', 0, 6.0, 6.75),
  ...deux('contree', 'attaquant', 'buste', 'buste', 0.4, 7.2, 8.2, 0.04),
  ...deux('contree', 'defenseur', 'cuisseDroit', 'cuisseGauche', 0.45, 7.1, 8.6),
  ...deux('contree', 'defenseur', 'bassin', 'bassin', 0.5, 8.7, 99, 0.04),
];
export const branche = Math.round(R(4.4) * 100) / 100;
export const poses = { reussie, bloquee, contree, ecrasee };
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'defenseur', contree: 'defenseur', ecrasee: 'defenseur' };
export const effets: Effets = { instants: { reussie: [1.3, 5.2], bloquee: [2.0], contree: [4.9, 6.18], ecrasee: [3.25] }, ralentis: { contree: [[3.1, 3.9, 0.6]] }, vues: { contree: [[3.3, 4.6, 1.25]] } };
