// La ceinture arrière relevée sur les vidéos de Corentin (16/12/2026) : profil IMG_7710, face IMG_1113.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts.
import type { CorpsCle, PoseVideo } from '../../src/moteur/clips-releves';
import { cle, corps, mainsDeux, rond, table, type Effets, type Main, type Meneur, type Vu } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : les attentes sont raccourcies, le passage et la roulade à la vitesse réelle.
export const instant = {
  reussie: table([[2.1, 0], [2.5, 0.3], [3.3, 0.6], [4.5, 1.0], [5.0, 1.45], [5.7, 2.1], [6.5, 2.5], [7.3, 3.1], [7.7, 3.45], [9.3, 5.05], [10.2, 5.4], [11.2, 6.1]]),
  bloquee: table([[4.6, 1.0], [5.1, 1.45], [5.5, 1.85], [6.2, 2.55], [6.6, 2.9], [7.4, 3.4], [8.0, 4.0]]),
  ecrasee: table([[3.9, 1.0], [4.4, 1.45], [5.0, 2.05], [6.0, 3.0], [6.4, 3.3], [6.8, 3.65], [7.4, 3.95], [8.0, 4.5], [8.7, 4.8], [9.6, 5.7], [9.9, 6.0], [10.8, 6.6]]),
  contree: table([[3.2, 1.0], [3.9, 1.7], [4.5, 2.2], [5.1, 2.6], [7.4, 4.8], [7.8, 5.1], [8.6, 5.8]]),
};
const R = instant.reussie, B = instant.bloquee, E = instant.ecrasee, K = instant.contree;

// ---------- La roulade : celui qui ceinture s'assoit à côté de l'autre et le fait passer par-dessus lui ----------
// Les deux ont le même cap et roulent ensemble, le ventre de l'un contre le dos de l'autre : `roule` va de 0 (à plat ventre)
// à 180 (sur le dos) puis 360. `c` : le cap (0 : dos à la gauche de l'image, comme dans la réussie ; positif : vers sa gauche).
const rad = Math.PI / 180;
interface Place { x: number; z: number; c: number; vu: Vu }
/** Où est le bassin de celui qui est tenu : `cote` (vers la gauche), `haut` (vers la tête) et `avant` (devant le ventre) de celui qui ceinture. */
const contre = (p: Place, o: { cote?: number; haut?: number; avant: number }, c: number, vu: Vu): Place => {
  const r = (p.vu.roule ?? 0) * rad, d = p.vu.dos * rad, a = (p.c + 180) * rad;
  const x = (o.cote ?? 0) * Math.cos(r) + o.avant * Math.sin(r), k = -(o.cote ?? 0) * Math.sin(r) + o.avant * Math.cos(r), h = o.haut ?? 0;
  const y = h * Math.cos(d) - k * Math.sin(d), z = h * Math.sin(d) + k * Math.cos(d);
  return { x: p.x + x * Math.cos(a) + z * Math.sin(a), z: p.z - x * Math.sin(a) + z * Math.cos(a), c, vu: { ...vu, y: rond((p.vu.y ?? 0) + y) } };
};
/** Les deux corps posés dans le clip. `qui` : celui qui ceinture ; `tours` : le `tourne` de l'attaquant et du défenseur au cap 0. */
const placer = (qui: 'attaquant' | 'defenseur', tours: [number, number], t: number, T: Place, U: Place): PoseVideo => {
  const un = (p: Place, tour: number): CorpsCle => corps(rond(p.x), rond(p.z), { ...p.vu, tourne: tour + p.c });
  return qui === 'attaquant' ? cle(t, un(T, tours[0]), un(U, tours[1])) : cle(t, un(U, tours[0]), un(T, tours[1]));
};
/** Les poses de la roulade : [instant de la vidéo de la réussie, celui qui ceinture, celui qui est tenu]. */
const roulade = (): [number, Place, Place][] => {
  const s: [number, Place, Place][] = [], plus = (t: number, T: Place, o: Parameters<typeof contre>[1], c: number, vu: Vu) => s.push([t, T, contre(T, o, c, vu)]);
  const sol = () => { delete s.at(-1)![2].vu.y; }; // l'autre touche le tapis
  // Il s'assoit sur la hanche droite : les fesses au tapis, le buste droit, la jambe gauche tendue derrière lui, la poitrine
  // contre le flanc de l'autre ; puis il bascule en arrière et l'emmène.
  const bras = { bG: [75, 25, 0], bD: [75, 25, 0] };
  s.push([8.0, { x: 0.27, z: 0.76, c: 0, vu: { y: 0.11, dos: 38, buste: 26, tete: 0, roule: 74, local: true, G: [-5, 8, 0, 60], D: [145, 105, 30, -40], ...bras } },
    { x: 0.06, z: 0.8, c: 3, vu: { y: 0.3, dos: 96, buste: 24, tete: 0, roule: 36, local: true, G: [38, 46, 0, 4], D: [95, 88, 0, 12], bG: [120, 20, 10], bD: [25, 15, -15] } }]);
  s.push([8.1, { x: 0.26, z: 0.74, c: 0, vu: { y: 0.105, dos: 50, buste: 20, tete: 5, roule: 90, local: true, G: [13, 8, 0, 46], D: [115, 105, 30, -40], ...bras } },
    { x: 0.07, z: 0.73, c: 7, vu: { y: 0.26, dos: 96, buste: 16, tete: 2, roule: 62, local: true, G: [14, 6, 0, 6], D: [86, 112, 0, -6], bG: [135, 20, 10], bD: [25, 15, -15] } }]);
  s.push([8.2, { x: 0.26, z: 0.68, c: 0, vu: { y: 0.1, dos: 66, buste: 16, tete: 8, roule: 106, local: true, G: [30, 22, 0, 24], D: [85, 105, 30, -36], ...bras } },
    { x: 0.09, z: 0.65, c: 12, vu: { y: 0.23, dos: 93, buste: 12, tete: 4, roule: 92, local: true, G: [26, 12, 0, 14], D: [88, 108, 0, -4], bG: [150, 15, 10], bD: [25, 15, -15] } }]);
  plus(8.3, { x: 0.26, z: 0.62, c: 0, vu: { y: 0.09, dos: 82, buste: 14, tete: 10, roule: 125, local: true, G: [36, 45, 0, 22], D: [66, 95, 15, -10], ...bras } },
    { avant: 0.15, haut: 0.08 }, 18, { dos: 90, buste: 10, tete: 5, roule: 122, local: true, G: [54, 14, 0, 24], D: [90, 90, 0, -4], bG: [168, 8, 12], bD: [25, 15, -15] });
  // Sur le dos, l'autre couché sur lui, les jambes en l'air.
  plus(8.5, { x: 0.32, z: 0.54, c: 5, vu: { y: 0.08, dos: 90, buste: 12, tete: 10, roule: 178, local: true, G: [45, 75, 0, 30], D: [50, 85, 0, 35], bG: [75, 25, 0], bD: [75, 25, 0] } },
    { avant: 0.15, haut: 0.08 }, 36, { dos: 90, buste: 10, tete: 10, roule: 178, local: true, G: [84, 22, 0, 14], D: [76, 62, 0, 8], bG: [178, 8, 22], bD: [25, 15, -15] });
  plus(8.7, { x: 0.41, z: 0.42, c: 8, vu: { y: 0.085, dos: 90, buste: 10, tete: 5, roule: 208, local: true, G: [50, 85, 0, 25], D: [40, 80, 0, 25], bG: [75, 25, 0], bD: [75, 25, 0] } },
    { avant: 0.16, haut: 0.07 }, 28, { dos: 90, buste: 10, tete: 10, roule: 206, local: true, G: [80, 80, 0, 10], D: [70, 50, 0, 15], bG: [155, 40, 28], bD: [25, 15, -15] });
  plus(8.8, { x: 0.46, z: 0.37, c: 7, vu: { y: 0.09, dos: 89, buste: 11, tete: 3, roule: 242, local: true, G: [48, 88, 0, 22], D: [40, 80, 0, 22], bG: [75, 25, -10], bD: [75, 25, 0] } },
    { avant: 0.175, haut: 0.06 }, 20, { dos: 90, buste: 12, tete: 10, roule: 244, local: true, G: [78, 82, 0, 10], D: [70, 62, 0, 14], bG: [135, 38, 14], bD: [32, 48, -10] });
  // Le flanc de l'autre touche le tapis : celui qui ceinture continue de rouler et passe dans son dos, dessus.
  plus(8.9, { x: 0.5, z: 0.32, c: 6, vu: { y: 0.1, dos: 88, buste: 12, tete: 0, roule: 276, local: true, G: [45, 90, 0, 18], D: [40, 80, 0, 18], bG: [75, 25, -20], bD: [75, 25, 0] } },
    { avant: 0.155, haut: 0.06 }, 14, { dos: 90, buste: 14, tete: 10, roule: 285, local: true, G: [75, 85, 0, 10], D: [70, 75, 0, 12], bG: [115, 30, -10], bD: [40, 80, 0] }); sol();
  s.push([9.1, { x: 0.54, z: 0.26, c: -2, vu: { y: 0.22, dos: 80, buste: 12, tete: -5, roule: 325, local: true, G: [60, 90, 10, 25], D: [60, 90, 10, 20], bG: [65, 30, -15], bD: [60, 30, 0] } },
    { x: 0.7, z: 0.18, c: 8, vu: { dos: 88, buste: 8, tete: 10, roule: 325, local: true, G: [70, 100, 10, 12], D: [65, 95, 10, 12], bG: [135, 25, 0], bD: [100, 45, 5] } }]);
  // À genoux contre lui, la poitrine sur son dos, les bras toujours autour de la taille.
  s.push([9.4, { x: 0.54, z: 0.24, c: -12, vu: { dos: 62, buste: 22, tete: -10, roule: 360, G: [25, -82, 50, 20], D: [38, -80, 50, 22], bG: [30, 50, 0], bD: [30, 50, 0] } },
    { x: 0.66, z: 0.14, c: 5, vu: { dos: 84, buste: 18, tete: 10, roule: 360, G: [45, -85, 50, 12], D: [45, -85, 50, 12], bG: [30, 60, 15], bD: [30, 60, 10] } }]);
  s.push([10.2, { x: 0.54, z: 0.24, c: -12, vu: { dos: 64, buste: 22, tete: -10, roule: 360, G: [25, -82, 50, 20], D: [38, -80, 50, 22], bG: [30, 50, 0], bD: [30, 50, 0] } },
    { x: 0.66, z: 0.14, c: 5, vu: { dos: 86, buste: 18, tete: 10, roule: 360, G: [45, -85, 50, 12], D: [45, -85, 50, 12], bG: [30, 60, 15], bD: [30, 60, 10] } }]);
  // Il se redresse à genoux, les mains sur son dos : c'est gagné.
  s.push([11.2, { x: 0.54, z: 0.26, c: -12, vu: { dos: 28, buste: 14, tete: 0, roule: 360, G: [15, -84, 50, 18], D: [38, -82, 50, 20], bG: [35, 55, 5], bD: [35, 55, 5] } },
    { x: 0.66, z: 0.14, c: 5, vu: { dos: 86, buste: 18, tete: 10, roule: 360, G: [45, -85, 50, 12], D: [45, -85, 50, 12], bG: [30, 60, 15], bD: [30, 60, 10] } }]);
  return s;
};

/**
 * La même roulade faite par le défenseur : `quand` donne l'instant du clip pour chaque pose ; `demi` : un demi-tour sur le tapis
 * (contrée : ils regardent vers la gauche de l'image) ; `dz` : plus loin sur la ligne. Les deux mains du tenu vont au tapis.
 */
const rouladeDefenseur = (quand: [number, number][], demi: boolean, dz: number, dx = 0): PoseVideo[] => quand.map(([v, t]) => {
  const [, T, U] = roulade().find(([x]) => x === v)!, ici = (p: Place): Place => ({ ...p, x: (demi ? -1 : 1) * (p.x + dx), z: demi ? dz - p.z : dz + p.z });
  if (demi && v === 8.1) U.vu = { ...U.vu, y: rond((U.vu.y ?? 0) + 0.07), D: [100, 112, 0, -6] };
  // Écrasée : la jambe droite reste pliée sous l'autre, puis s'allonge au ras du tapis ; le pied gauche pousse.
  if (!demi && v === 8.1) { U.vu = { ...U.vu, y: rond((U.vu.y ?? 0) + 0.07) }; T.vu = { ...T.vu, y: 0.18, dos: 60, buste: 26, tete: -5, D: [58, 150, -60, -40], G: [40, 70, 0, 56] }; }
  if (!demi && v === 8.2) T.vu = { ...T.vu, y: 0.13, D: [54, 85, 0, -38], G: [42, 60, 0, 36] };
  if (v < 8.4) U.vu = { ...U.vu, buste: 10, bD: v < 8.15 ? [100, 30, 10] : [115, 25, -5] };
  return placer('defenseur', demi ? [0, -180] : [-180, 0], t, ici(T), ici(U));
});

const garde = DJ.reussie[0];
const reussie: PoseVideo[] = [
  garde,
  // Les mains sur les bras, tête contre tête.
  cle(R(2.5), corps(0, 0.36, { dos: 30, buste: 10, tete: -20, G: [-26, -46, 5, 12], D: [48, -4, 0, 10], bG: [78, 92, 14], bD: [78, 92, 14] }),
    corps(0, 1.08, { dos: 28, buste: 10, tete: -10, D: [20, -8, 0, 10], G: [-8, -28, 0, 10], bG: [76, 90, 16], bD: [76, 90, 16] })),
  cle(R(3.3), corps(0.01, 0.4, { dos: 28, buste: 10, tete: -20, G: [-24, -42, 5, 12], D: [46, -4, 0, 10], bG: [60, 85, 14], bD: [78, 92, 14] }),
    corps(0, 1.08, { dos: 34, buste: 12, tete: -15, D: [20, -10, 0, 10], G: [-10, -32, 0, 10], bG: [72, 88, 16], bD: [72, 88, 16] })),
  // Il tient le bras droit de l'autre : une main au poignet, l'autre au-dessus du coude.
  cle(R(4.0), corps(0.03, 0.42, { dos: 20, buste: 10, tete: -10, G: [-16, -36, 5, 12], D: [44, -2, 0, 10], bG: [62, 80, 12], bD: [20, 75, 5] }),
    corps(0, 1.1, { dos: 40, buste: 14, tete: -25, D: [22, -14, 0, 10], G: [-14, -34, 0, 10], bG: [60, 85, 14], bD: [48, 52, 12] })),
  cle(R(4.5), corps(0.05, 0.44, { dos: 20, buste: 10, tete: -10, G: [-16, -36, 5, 12], D: [44, 0, 0, 10], bG: [62, 80, 12], bD: [15, 70, 5] }),
    corps(0, 1.1, { dos: 40, buste: 14, tete: -25, D: [22, -14, 0, 10], G: [-14, -34, 0, 10], bG: [60, 85, 14], bD: [45, 50, 12] })),
  // Il tire ce bras, baisse ses hanches et entre du côté de la caméra.
  cle(R(4.8), corps(0.12, 0.56, { dos: 26, buste: 12, tete: -10, tourne: -10, G: [-22, -48, 12, 12], D: [56, -10, 0, 10], bG: [65, 85, 14], bD: [20, 65, 5] }),
    corps(-0.02, 1.08, { dos: 30, buste: 14, tete: -15, D: [22, -10, 0, 10], G: [-10, -30, 0, 10], bG: [50, 75, 18], bD: [25, 35, 5] })),
  cle(R(5.0), corps(0.22, 0.7, { dos: 28, buste: 12, tete: -10, tourne: -28, G: [10, -55, 20, 14], D: [58, -20, 5, 12], bG: [75, 92, 20], bD: [45, 75, 5] }),
    corps(-0.04, 1.05, { dos: 22, buste: 14, tete: -10, D: [20, -8, 0, 12], G: [-8, -26, 0, 10], bG: [35, 55, 30], bD: [5, 60, -15] })),
  // Le pied gauche passe derrière le pied droit de l'autre.
  cle(R(5.2), corps(0.28, 0.84, { dos: 24, buste: 10, tete: -5, tourne: -60, G: [42, -20, 10, 30], D: [40, -24, 5, 14], bG: [80, 95, 20], bD: [75, 90, 5] }),
    corps(-0.05, 1.02, { dos: 18, buste: 14, tete: -10, D: [16, -8, 0, 14], G: [-8, -24, 0, 10], bG: [25, 45, 35], bD: [5, 60, -15] })),
  cle(R(5.4), corps(0.24, 1.0, { dos: 22, buste: 10, tete: -5, tourne: -100, G: [32, -16, 5, 28], D: [30, -22, 5, 24], bG: [80, 95, 10], bD: [80, 95, 5] }),
    corps(-0.05, 0.98, { dos: 18, buste: 16, tete: -5, D: [18, -8, 0, 14], G: [-4, -22, 0, 12], bG: [20, 40, 35], bD: [5, 60, -15] })),
  // Dans son dos : la poitrine contre lui, les mains verrouillées sur le ventre.
  cle(R(5.7), corps(0.07, 1.13, { dos: 30, buste: 14, tete: -10, tourne: -150, G: [28, -26, 5, 14], D: [40, -14, 0, 16], bG: [70, 90, 0], bD: [70, 90, 0] }),
    corps(-0.02, 0.95, { dos: 20, buste: 16, tete: 0, D: [26, -10, 0, 14], G: [12, -20, 0, 16], bG: [25, 45, 40], bD: [12, 30, -10] })),
  cle(R(6.1), corps(0.04, 1.13, { dos: 32, buste: 14, tete: -10, tourne: -165, G: [28, -28, 5, 14], D: [42, -14, 0, 16], bG: [70, 90, 0], bD: [70, 90, 0] }),
    corps(-0.02, 0.95, { dos: 24, buste: 16, tete: 0, D: [28, -10, 0, 14], G: [14, -20, 0, 16], bG: [30, 50, 40], bD: [14, 32, -10] })),
  cle(R(6.5), corps(0.04, 1.13, { dos: 40, buste: 16, tete: -10, tourne: -165, G: [30, -28, 5, 14], D: [46, -14, 0, 16], bG: [60, 85, 0], bD: [60, 85, 0] }),
    corps(-0.02, 0.95, { dos: 34, buste: 18, tete: 5, D: [30, -12, 0, 14], G: [18, -20, 0, 16], bG: [35, 55, 35], bD: [10, 32, -10] })),
  // Il le plie en avant et se couche sur son dos, la tête à côté de la sienne : la main gauche de l'autre cherche le tapis.
  cle(R(6.9), corps(0.14, 1.1, { dos: 56, buste: 12, tete: -2, tourne: -160, G: [30, -24, 5, 14], D: [46, -14, 0, 16], bG: [40, 70, 0], bD: [40, 70, 0] }),
    corps(-0.04, 0.96, { dos: 68, buste: 26, tete: 10, D: [38, -20, 0, 14], G: [28, -22, 0, 16], bG: [35, 45, 25], bD: [-50, 35, -20] })),
  cle(R(7.3), corps(0.2, 1.06, { dos: 68, buste: 12, tete: -5, tourne: -157, G: [34, -26, 5, 14], D: [52, -16, 0, 16], bG: [30, 65, 0], bD: [30, 65, 0] }),
    corps(-0.05, 0.97, { dos: 84, buste: 28, tete: 8, D: [58, -34, 5, 14], G: [50, -36, 0, 16], bG: [20, 28, 8], bD: [-60, 25, -20] })),
  // Il s'accroupit à côté de lui, toujours collé, le genou droit vers le sol.
  cle(R(7.5), corps(0.22, 1.0, { dos: 66, buste: 16, tete: -6, tourne: -160, roule: 8, G: [34, -46, 12, 18], D: [66, -30, 10, 14], bG: [35, 65, 0], bD: [35, 65, 0] }),
    corps(-0.05, 0.96, { dos: 86, buste: 28, tete: 8, D: [60, -36, 6, 14], G: [52, -38, 0, 16], bG: [15, 22, 8], bD: [-65, 20, -20] })),
  cle(R(7.7), corps(0.22, 0.94, { dos: 52, buste: 18, tete: -4, tourne: -166, roule: 22, G: [36, -66, 25, 24], D: [78, -56, 25, 12], bG: [35, 65, 0], bD: [35, 65, 0] }),
    corps(-0.04, 0.94, { dos: 88, buste: 28, tete: 8, D: [62, -40, 8, 14], G: [54, -40, 5, 16], bG: [12, 18, 8], bD: [-70, 15, -20] })),
  cle(R(7.8), corps(0.23, 0.88, { y: 0.22, dos: 48, buste: 24, tete: 0, tourne: -172, roule: 40, local: true, G: [38, 60, 0, 34], D: [105, 130, 0, -10], bG: [75, 25, 0], bD: [75, 25, 0] }),
    corps(-0.02, 0.92, { dos: 88, buste: 24, tete: 8, D: [62, -40, 10, 14], G: [54, -40, 5, 16], bG: [12, 18, 8], bD: [-70, 15, -20] })),
  cle(R(7.9), corps(0.26, 0.81, { y: 0.15, dos: 40, buste: 28, tete: 0, tourne: -178, roule: 60, local: true, G: [11, 34, 0, 56], D: [135, 112, 20, -32], bG: [75, 25, 0], bD: [75, 25, 0] }),
    corps(0.02, 0.87, { dos: 90, buste: 20, tete: 4, roule: 14, D: [66, -46, 12, 14], G: [40, -56, 15, 12], bG: [15, 22, 8], bD: [-70, 15, -20] })),
  ...roulade().map(([t, T, U]) => placer('attaquant', [-180, 0], R(t), T, U)),
];

/** Une pose de la réussie, reprise à un autre instant (`v` : son instant dans la vidéo de la réussie). */
const deR = (v: number, t: number): PoseVideo => ({ ...reussie.find((p) => p.t === Math.round(R(v) * 100) / 100)!, t: rond(t) });

// Bloquée : même entrée, mais il se baisse, passe la tête sous le bras et se retourne : les deux sont de nouveau face à face.
const bloquee: PoseVideo[] = [
  deR(4.8, B(4.95)), deR(5.0, B(5.1)), deR(5.2, B(5.3)),
  cle(B(5.5), corps(0.24, 1.02, { dos: 20, buste: 12, tete: -5, tourne: -105, G: [34, -22, 6, 28], D: [32, -26, 6, 24], bG: [75, 92, 10], bD: [70, 90, 5] }),
    corps(-0.06, 0.96, { dos: 28, buste: 20, tete: 5, tourne: -8, D: [22, -8, 0, 16], G: [4, -24, 0, 18], bG: [30, 55, 45], bD: [10, 45, -10] })),
  cle(B(5.65), corps(0.22, 1.1, { dos: 18, buste: 12, tete: 5, tourne: -122, G: [36, -24, 6, 24], D: [38, -26, 6, 22], bG: [55, 80, 10], bD: [55, 85, 10] }),
    corps(-0.12, 0.88, { dos: 48, buste: 20, tete: 5, tourne: -42, D: [42, -14, 0, 16], G: [24, -26, 0, 18], bG: [70, 95, 5], bD: [35, 60, -5] })),
  cle(B(5.8), corps(0.19, 1.17, { dos: 20, buste: 12, tete: 5, tourne: -142, G: [28, -32, 6, 22], D: [46, -22, 5, 18], bG: [45, 70, 10], bD: [45, 75, 10] }),
    corps(-0.2, 0.8, { dos: 58, buste: 18, tete: -5, tourne: -88, D: [48, -14, 0, 14], G: [36, -26, 0, 16], bG: [60, 80, 5], bD: [50, 75, 0] })),
  cle(B(5.95), corps(0.16, 1.21, { dos: 22, buste: 14, tete: 5, tourne: -158, G: [18, -38, 6, 20], D: [52, -20, 0, 16], bG: [45, 72, 12], bD: [45, 72, 12] }),
    corps(-0.2, 0.72, { dos: 62, buste: 16, tete: -15, tourne: -130, D: [50, -14, 0, 12], G: [20, -50, 20, 14], bG: [50, 78, 20], bD: [50, 78, 20] })),
  cle(B(6.2), corps(0.12, 1.27, { dos: 28, buste: 16, tete: 0, tourne: -170, G: [10, -40, 6, 16], D: [54, -14, 0, 14], bG: [50, 75, 18], bD: [50, 75, 18] }),
    corps(-0.1, 0.65, { dos: 62, buste: 12, tete: -25, tourne: -165, D: [56, -10, 0, 12], G: [0, -42, 10, 14], bG: [50, 78, 18], bD: [50, 78, 18] })),
  // Bas sur les jambes, ils se tiennent par les bras.
  cle(B(6.6), corps(0.08, 1.37, { dos: 40, buste: 16, tete: -15, tourne: -178, G: [14, -40, 5, 14], D: [58, -8, 0, 12], bG: [50, 72, 14], bD: [50, 72, 14] }),
    corps(-0.03, 0.56, { dos: 54, buste: 12, tete: -40, tourne: -180, D: [58, -8, 0, 12], G: [4, -40, 5, 14], bG: [55, 80, 14], bD: [55, 80, 14] })),
  cle(B(7.4), corps(0.05, 1.39, { dos: 40, buste: 16, tete: -15, tourne: -180, G: [14, -40, 5, 14], D: [56, -8, 0, 12], bG: [50, 75, 14], bD: [50, 75, 14] }),
    corps(0, 0.54, { dos: 44, buste: 12, tete: -32, tourne: -180, D: [50, -8, 0, 12], G: [8, -36, 5, 14], bG: [50, 80, 14], bD: [50, 80, 14] })),
  // Ils se lâchent : retour en garde (les places sont échangées, comme sur la vidéo).
  cle(B(8.0), corps(0, 1.4, { dos: 18, buste: 12, tete: -20, tourne: -180, G: [0, -35, 0, 10], D: [42, 5, 0, 10], bG: [30, 85, 5], bD: [30, 85, 5] }),
    corps(0, 0.32, { dos: 18, buste: 12, tete: -20, tourne: -180, D: [34, 2, 0, 10], G: [-4, -35, 0, 10], bG: [30, 80, 5], bD: [30, 80, 5] })),
];

// Écrasée : ceinturé, il s'assoit, se retourne sous l'attaquant, remonte en le ceinturant à son tour, tourne côté caméra,
// puis fait la même roulade et finit dans son dos. (`tourne` et `roule` se compensent : il bascule le dos vers l'attaquant.)
const ecrasee: PoseVideo[] = [
  deR(4.8, E(4.2)), deR(5.0, E(4.4)), deR(5.2, E(4.6)), deR(5.4, E(4.8)),
  cle(E(5.0), corps(0.12, 1.12, { dos: 32, buste: 16, tete: -5, tourne: -152, G: [30, -28, 5, 14], D: [42, -18, 0, 16], bG: [70, 90, 0], bD: [70, 90, 0] }),
    corps(-0.02, 0.92, { dos: 8, buste: 14, tete: 0, tourne: 40, roule: -40, D: [48, -22, 0, 14], G: [40, -28, 0, 16], bG: [35, 60, 30], bD: [10, 40, -10] })),
  cle(E(5.2), corps(0.1, 1.12, { dos: 34, buste: 18, tete: 0, tourne: -165, G: [32, -32, 5, 14], D: [46, -20, 0, 16], bG: [60, 90, 5], bD: [60, 90, 5] }),
    corps(-0.02, 0.84, { dos: 4, buste: 12, tete: 5, tourne: 130, roule: -125, local: true, D: [86, 98, 0, 14], G: [80, 95, 0, 18], bG: [30, 30, 30], bD: [40, 40, -10] })),
  // Retenu par la poitrine, il descend presque assis, le dos contre les cuisses de l'attaquant, une jambe tendue devant lui.
  cle(E(5.3), corps(0.1, 1.12, { dos: 34, buste: 20, tete: 2, tourne: -167, G: [33, -33, 5, 14], D: [47, -21, 0, 16], bG: [60, 90, 5], bD: [60, 90, 5] }),
    corps(-0.03, 0.78, { y: 0.25, dos: 18, buste: 10, tete: 5, tourne: 180, roule: -156, local: true, D: [60, 120, 10, 16], G: [90, 66, 0, -5], bG: [20, 30, 25], bD: [110, 40, 0] })),
  cle(E(5.4), corps(0.1, 1.12, { dos: 32, buste: 18, tete: 5, tourne: -168, G: [33, -33, 5, 14], D: [47, -21, 0, 16], bG: [45, 80, 10], bD: [45, 80, 10] }),
    corps(-0.03, 0.74, { y: 0.19, dos: 32, buste: 8, tete: 5, tourne: 180, roule: -122, local: true, D: [20, 110, 20, 14], G: [62, 42, 0, -10], bG: [20, 20, 25], bD: [100, 30, -10] })),
  // Il se retourne au ras du tapis et pose les mains.
  cle(E(5.5), corps(0.1, 1.12, { dos: 32, buste: 16, tete: 5, tourne: -169, G: [32, -32, 5, 14], D: [46, -20, 0, 16], bG: [42, 75, 10], bD: [42, 75, 10] }),
    corps(-0.03, 0.69, { y: 0.17, dos: 46, buste: 8, tete: 0, tourne: 180, roule: -82, local: true, D: [30, 110, 20, 4], G: [0, 15, 0, 0], bG: [60, 10, 10], bD: [90, 20, 10] })),
  cle(E(5.6), corps(0.1, 1.1, { dos: 40, buste: 20, tete: 2, tourne: -170, G: [30, -30, 5, 14], D: [44, -18, 0, 16], bG: [40, 70, 10], bD: [40, 70, 10] }),
    corps(-0.03, 0.64, { y: 0.25, dos: 60, buste: 8, tete: -5, tourne: 180, roule: -44, local: true, D: [58, 108, 10, -4], G: [2, 35, 0, 4], bG: [80, 10, 15], bD: [80, 20, 10] })),
  cle(E(5.7), corps(0.1, 1.1, { dos: 45, buste: 22, tete: -2, tourne: -171, G: [29, -29, 5, 14], D: [43, -16, 0, 16], bG: [38, 68, 10], bD: [38, 68, 10] }),
    corps(-0.03, 0.58, { y: 0.31, dos: 72, buste: 10, tete: -10, tourne: 180, roule: -16, local: true, D: [62, 95, 10, 4], G: [52, 62, 20, 10], bG: [85, 10, 15], bD: [85, 15, 10] })),
  // Les mains au tapis, la poitrine tournée vers l'attaquant.
  cle(E(5.8), corps(0.1, 1.1, { dos: 46, buste: 22, tete: 0, tourne: -172, G: [28, -28, 5, 14], D: [42, -14, 0, 16], bG: [35, 65, 10], bD: [35, 65, 10] }),
    corps(-0.04, 0.54, { dos: 82, buste: 12, tete: -15, tourne: 180, D: [66, -58, 20, 14], G: [-4, -72, 30, 18], bG: [10, 15, 15], bD: [10, 15, 15] })),
  cle(E(6.0), corps(0.09, 1.11, { dos: 39, buste: 20, tete: 0, tourne: -174, G: [28, -28, 5, 14], D: [42, -14, 0, 16], bG: [35, 65, 10], bD: [35, 65, 10] }),
    corps(-0.02, 0.5, { dos: 78, buste: 8, tete: -10, tourne: 178, D: [56, -38, 8, 14], G: [-18, -46, 10, 18], bG: [20, 40, 18], bD: [10, 20, 15] })),
  // Il remonte, la tête contre le flanc, et prend la taille.
  cle(E(6.2), corps(0.07, 1.12, { dos: 28, buste: 16, tete: 2, tourne: -175, G: [26, -28, 5, 14], D: [38, -16, 0, 16], bG: [45, 75, 10], bD: [50, 80, 10] }),
    corps(0.04, 0.6, { dos: 66, buste: 8, tete: -8, tourne: 176, D: [52, -24, 4, 14], G: [-8, -42, 8, 18], bG: [40, 55, 40], bD: [40, 60, 0] })),
  cle(E(6.4), corps(0.04, 1.12, { dos: 22, buste: 14, tete: 5, tourne: -176, G: [22, -26, 5, 14], D: [34, -16, 0, 16], bG: [50, 80, 10], bD: [60, 100, 5] }),
    corps(0.15, 0.76, { dos: 48, buste: 12, tete: 5, tourne: 166, D: [42, -20, 0, 14], G: [8, -34, 5, 16], bG: [70, 100, 10], bD: [70, 90, 0] })),
  cle(E(6.6), corps(0.01, 1.12, { dos: 18, buste: 12, tete: 5, tourne: -176, G: [22, -24, 5, 14], D: [32, -16, 0, 16], bG: [50, 85, 10], bD: [60, 110, 5] }),
    corps(0.26, 0.86, { dos: 36, buste: 14, tete: 5, tourne: 130, D: [30, -38, 10, 18], G: [60, -8, 0, 26], bG: [70, 110, 5], bD: [70, 100, 0] })),
  // Il tourne côté caméra, la poitrine contre son flanc, bas sur les jambes, les bras autour de la taille ; l'autre lui tient la tête.
  cle(E(6.8), corps(-0.02, 1.11, { dos: 18, buste: 12, tete: 5, tourne: -176, G: [22, -24, 5, 14], D: [30, -18, 0, 14], bG: [50, 90, 10], bD: [60, 110, 5] }),
    corps(0.27, 0.95, { dos: 28, buste: 14, tete: 5, tourne: 90, D: [58, -34, 8, 34], G: [58, -30, 6, 40], bG: [75, 110, 5], bD: [75, 110, 5] })),
  cle(E(7.2), corps(-0.03, 1.1, { dos: 24, buste: 14, tete: 5, tourne: -178, G: [26, -28, 5, 14], D: [36, -20, 0, 14], bG: [50, 90, 10], bD: [60, 110, 5] }),
    corps(0.26, 0.94, { dos: 30, buste: 14, tete: 5, tourne: 78, D: [60, -40, 10, 32], G: [60, -24, 6, 44], bG: [75, 110, 5], bD: [75, 110, 5] })),
  // Le genou droit au tapis, la jambe gauche tendue derrière l'attaquant : il s'assoit et l'emmène.
  cle(E(7.6), corps(-0.04, 1.07, { dos: 42, buste: 16, tete: 0, tourne: -180, G: [36, -34, 5, 14], D: [50, -26, 0, 14], bG: [45, 70, 10], bD: [55, 90, 5] }),
    corps(0.27, 0.92, { dos: 32, buste: 18, tete: 5, tourne: 64, roule: 8, D: [12, -85, 40, 18], G: [42, -8, 0, 54], bG: [75, 110, 5], bD: [75, 110, 5] })),
  cle(E(7.8), corps(-0.04, 1.0, { dos: 62, buste: 18, tete: -10, tourne: -180, G: [30, -60, 25, 14], D: [44, -56, 20, 14], bG: [35, 45, 12], bD: [40, 50, 15] }),
    corps(0.28, 0.89, { y: 0.24, dos: 34, buste: 28, tete: 2, tourne: 58, roule: 18, local: true, D: [50, 130, 30, 4], G: [10, 6, 0, 56], bG: [85, 20, 0], bD: [85, 20, 0] })),
  // Assis contre lui, accroché à sa taille ; l'attaquant est à quatre pattes, les mains au tapis.
  ...([
    [8.05, 0.99, 0.9, 0.19, 60, 46, [-10, 5, 0, 66], [90, 150, -40, -40]], [8.35, 0.97, 0.88, 0.19, 60, 50, [42, 62, 0, 68], [90, 150, -40, -40]],
    [8.62, 0.95, 0.87, 0.175, 46, 50, [52, 110, 0, 66], [66, 150, -55, -40]], [8.74, 0.93, 0.86, 0.175, 24, 48, [45, 95, 0, 62], [60, 150, -60, -40]],
  ] as [number, number, number, number, number, number, number[], number[]][]).map(([v, zA, zD, y, c, dos, G, D]) => cle(E(v),
    corps(0.02, zA, { ...(c < 30 ? { y: 0.33 } : {}), dos: 76, buste: 14, tete: -10, tourne: -180, G: [18, -84, 50, 12], D: [22, -84, 50, 12], bG: [20, 30, 15], bD: [20, 30, 15] }),
    corps(c < 30 ? 0.37 : 0.42, zD, { y, dos, buste: 22, tete: -5, tourne: c, roule: 78 - c, local: true, D, G, bG: [85, 20, 0], bD: [85, 20, 0] }))),
  ...rouladeDefenseur([[8.1, E(8.89)], [8.2, E(8.98)], [8.3, E(9.06)], [8.5, E(9.22)], [8.7, E(9.4)], [8.8, E(9.5)], [8.9, E(9.6)], [9.1, E(9.8)], [9.4, E(10.1)], [10.2, E(10.3)], [11.2, E(10.8)]], false, 0.12, 0.04),
];

// Contrée : quand l'attaquant avance, le défenseur passe le premier, sous son bras droit, le ceinture et fait la roulade.
const contree: PoseVideo[] = [
  cle(K(3.5), corps(0.05, 0.6, { dos: 26, buste: 12, tete: -10, G: [26, -26, 5, 12], D: [30, -18, 0, 10], bG: [55, 70, 12], bD: [15, 60, 5] }),
    corps(-0.03, 1.1, { dos: 40, buste: 14, tete: -20, D: [26, -14, 0, 10], G: [-12, -36, 0, 10], bG: [50, 75, 14], bD: [45, 60, 12] })),
  cle(K(3.7), corps(0.07, 0.7, { dos: 24, buste: 12, tete: -5, G: [28, -22, 5, 12], D: [38, -14, 0, 10], bG: [30, 50, 15], bD: [20, 60, 25] }),
    corps(-0.16, 1.1, { dos: 38, buste: 14, tete: -10, tourne: -18, D: [52, -18, 0, 12], G: [-4, -50, 10, 12], bG: [50, 80, 15], bD: [65, 88, 5] })),
  cle(K(3.9), corps(0.07, 0.74, { dos: 20, buste: 12, tete: 0, G: [24, -20, 5, 12], D: [32, -14, 0, 10], bG: [20, 60, 15], bD: [20, 70, 45] }),
    corps(-0.26, 0.98, { dos: 34, buste: 14, tete: -10, tourne: -62, D: [34, -20, 5, 12], G: [10, -62, 30, 18], bG: [60, 85, 10], bD: [75, 92, 5] })),
  cle(K(4.1), corps(0.06, 0.75, { dos: 26, buste: 14, tete: 0, G: [28, -22, 5, 12], D: [32, -18, 0, 10], bG: [20, 70, 12], bD: [25, 80, 45] }),
    corps(-0.29, 0.73, { dos: 30, buste: 14, tete: -10, tourne: -112, D: [32, -24, 5, 16], G: [30, -40, 20, 18], bG: [70, 92, 5], bD: [75, 92, 5] })),
  cle(K(4.3), corps(0.04, 0.76, { dos: 34, buste: 16, tete: 0, G: [36, -22, 5, 12], D: [42, -18, 0, 12], bG: [5, 80, -15], bD: [10, 85, 5] }),
    corps(-0.14, 0.6, { dos: 32, buste: 14, tete: -10, tourne: -152, D: [40, -14, 5, 14], G: [8, -28, 5, 20], bG: [70, 92, 0], bD: [70, 92, 0] })),
  cle(K(4.7), corps(0.02, 0.78, { dos: 38, buste: 16, tete: 0, G: [42, -24, 5, 12], D: [46, -20, 0, 12], bG: [-10, 75, -20], bD: [-10, 75, -15] }),
    corps(-0.08, 0.6, { dos: 36, buste: 14, tete: -10, tourne: -165, D: [44, -14, 5, 14], G: [2, -34, 5, 22], bG: [65, 90, 0], bD: [65, 90, 0] })),
  cle(K(5.1), corps(0.02, 0.84, { dos: 46, buste: 16, tete: -5, G: [52, -30, 5, 12], D: [56, -26, 5, 12], bG: [-5, 70, -18], bD: [-5, 70, -12] }),
    corps(-0.12, 0.66, { dos: 40, buste: 14, tete: -10, tourne: -165, D: [58, -20, 5, 14], G: [-8, -42, 5, 26], bG: [60, 88, 0], bD: [60, 88, 0] })),
  // Il descend à son côté et s'assoit, comme dans la réussie ; l'attaquant plie, les genoux puis la main droite au tapis.
  cle(K(5.3), corps(0.0, 0.93, { dos: 54, buste: 16, tete: -12, G: [62, -50, 18, 12], D: [64, -46, 18, 12], bG: [0, 80, -10], bD: [20, 60, 5] }),
    corps(-0.22, 0.84, { dos: 50, buste: 18, tete: -4, tourne: -166, roule: 22, G: [36, -66, 25, 24], D: [78, -56, 25, 12], bG: [55, 80, 0], bD: [55, 80, 0] })),
  cle(K(5.45), corps(-0.01, 0.99, { dos: 58, buste: 16, tete: -15, G: [42, -76, 35, 12], D: [50, -70, 30, 12], bG: [0, 80, -10], bD: [40, 50, 10] }),
    corps(-0.24, 0.9, { y: 0.22, dos: 48, buste: 22, tete: 0, tourne: -172, roule: 40, local: true, G: [38, 60, 0, 34], D: [105, 130, 0, -10], bG: [80, 25, 0], bD: [80, 25, 0] })),
  cle(K(5.6), corps(-0.03, 1.04, { dos: 68, buste: 14, tete: -15, G: [28, -82, 45, 12], D: [32, -82, 45, 12], bG: [0, 80, -10], bD: [35, 45, 12] }),
    corps(-0.27, 0.97, { y: 0.15, dos: 40, buste: 26, tete: 0, tourne: -178, roule: 60, local: true, G: [6, 26, 0, 44], D: [135, 112, 20, -32], bG: [80, 25, 0], bD: [80, 25, 0] })),
  cle(K(5.7), corps(-0.05, 1.04, { y: 0.35, dos: 82, buste: 14, tete: -10, roule: 24, local: true, G: [50, 70, 10, 6], D: [78, 100, 20, 8], bG: [30, 85, -15], bD: [100, 20, 10] }),
    corps(-0.28, 1.02, { y: 0.115, dos: 38, buste: 24, tete: 0, tourne: -180, roule: 74, local: true, G: [-5, 8, 0, 60], D: [145, 105, 30, -40], bG: [80, 25, 0], bD: [80, 25, 0] })),
  ...rouladeDefenseur([[8.1, K(5.82)], [8.2, K(5.96)], [8.3, K(6.1)], [8.5, K(6.4)], [8.7, K(6.65)], [8.8, K(6.78)], [8.9, K(6.9)], [9.1, K(7.1)], [9.4, K(7.4)]], true, 1.78),
  // L'attaquant se retrouve assis, appuyé sur une main ; le défenseur se redresse sur un genou, les mains sur lui : c'est gagné.
  cle(K(7.8), corps(-0.66, 1.7, { y: 0.085, dos: 30, buste: 18, tete: 0, tourne: -30, roule: 360, local: true, G: [160, 62, 0, 18], D: [164, 76, 0, 16], bG: [10, 5, 25], bD: [70, 30, 5] }),
    corps(-0.56, 1.46, { dos: 36, buste: 16, tete: -5, tourne: -192, roule: 360, G: [8, -84, 50, 14], D: [84, -6, 0, 16], bG: [60, 80, 5], bD: [60, 80, 5] })),
  cle(K(8.6), corps(-0.66, 1.7, { y: 0.085, dos: 20, buste: 18, tete: 5, tourne: -30, roule: 360, local: true, G: [150, 62, 0, 18], D: [154, 76, 0, 16], bG: [0, 5, 25], bD: [70, 30, 5] }),
    corps(-0.56, 1.45, { dos: 20, buste: 12, tete: 5, tourne: -192, roule: 360, G: [6, -84, 50, 14], D: [86, -2, 0, 16], bG: [50, 70, 5], bD: [50, 70, 5] })),
];

// ---------- Les bras qui enlacent ----------
// Les mains du moteur se posent sur le côté le plus proche ; pour faire vraiment le tour de l'autre (une main de chaque côté, jointes
// devant le ventre), les angles des bras sont calculés pose par pose : [bras, avant-bras, écart], comptés depuis le buste.
type Bras = Record<string, [number, number, number]>;
// <bras>
const BRAS: Partial<Record<'reussie' | 'bloquee' | 'ecrasee' | 'contree', { A?: { G?: Bras; D?: Bras }; D?: { G?: Bras; D?: Bras } }>> = {
  reussie: {
    D: {
      D: { '1.82': [59, 0, -23], '2.1': [59, 0, -23], '2.3': [59, 0, -23], '2.5': [59, 0, -23], '2.8': [59, 0, -23], '3.1': [59, 0, -23], '3.28': [59, 0, -23], '3.45': [59, 0, -23], '3.55': [57, 0, -23], '3.65': [57, 0, -23] },
    },
    A: {
      G: { '1.64': [102, 1, -40], '1.82': [97, 0, -36], '2.1': [102, 5, -26], '2.3': [96, 20, -19], '2.5': [104, 26, -23], '2.8': [123, 0, 20], '3.1': [101, 137, -31], '3.28': [103, 140, -28], '3.45': [25, 120, 46], '3.55': [56, 101, -2], '3.65': [84, 99, -32], '3.75': [105, 73, -32], '3.85': [116, 45, -32], '3.95': [118, 42, -33], '4.05': [64, 76, -26], '4.25': [62, 77, -25], '4.45': [52, 80, 1], '4.55': [53, 76, -19], '4.65': [70, 30, -29], '4.85': [73, 28, -30], '5.09': [71, 28, -29], '5.4': [72, 29, -30], '6.1': [86, 3, -12] },
      D: { '1.82': [53, 87, -20], '2.1': [63, 94, -26], '2.3': [73, 77, -30], '2.5': [88, 54, -11], '2.8': [101, 4, -31], '3.1': [93, 0, -38], '3.28': [91, 0, -45], '3.45': [76, 0, -42], '3.55': [70, 0, -29], '3.65': [78, 4, -30], '3.75': [72, 38, -27], '3.85': [75, 41, -12], '3.95': [74, 39, -6], '4.05': [51, 70, -19], '4.25': [53, 66, -20], '4.45': [70, 32, -29], '4.55': [64, 50, -21], '4.65': [44, 95, -3], '4.85': [-38, 140, 62], '5.09': [-38, 140, 62], '5.4': [-38, 140, 62], '6.1': [61, 53, -9] },
    },
  },
  ecrasee: {
    D: {
      D: { '1.85': [59, 0, -23], '2.05': [59, 0, -23], '2.24': [59, 0, -23], '3.3': [89, 81, -12], '3.47': [101, 42, -15], '3.65': [111, 15, -35], '3.85': [105, 9, -44], '4.13': [100, 4, -45], '4.32': [101, 1, -32], '4.52': [114, 5, -36], '4.65': [117, 5, -40], '4.77': [99, 0, -39], '4.84': [86, 0, -29], '5.08': [53, 72, -20], '5.16': [53, 71, -20], '5.32': [54, 69, -21], '5.5': [70, 32, -29], '5.6': [64, 50, -21], '5.9': [-38, 140, 62], '6.13': [-38, 140, 62], '6.27': [-38, 140, 62], '6.6': [61, 53, -10] },
      G: { '3.3': [150, 0, -21], '3.47': [140, 0, 1], '3.65': [145, 0, 32], '3.85': [144, 0, 49], '4.13': [144, 0, 49], '4.32': [101, 122, -32], '4.52': [121, 84, 12], '4.65': [122, 89, 15], '4.77': [83, 91, 29], '4.84': [97, 46, 26], '4.99': [80, 49, -31], '5.08': [68, 21, -30], '5.16': [61, 81, -25], '5.32': [62, 80, -26], '5.5': [52, 80, 1], '5.6': [53, 76, -18], '5.9': [73, 28, -30], '6.13': [71, 28, -29], '6.27': [72, 32, -29], '6.6': [85, 5, -12] },
    },
    A: {
      G: { '1.65': [103, 0, -40], '1.85': [98, 0, -39], '2.05': [120, 1, -6], '2.24': [116, 0, 4], '3.3': [91, 4, -35], '3.47': [91, 5, -40], '3.65': [88, 2, -37], '3.85': [91, 6, -32], '4.13': [116, 19, -32] },
      D: { '1.65': [59, 107, -24], '1.85': [57, 94, -15], '2.05': [96, 49, -16], '2.24': [98, 35, -22], '3.3': [73, 111, -30], '3.47': [58, 109, -23], '3.65': [54, 101, -21], '3.85': [66, 83, -27], '4.13': [95, 103, -32] },
    },
  },
  contree: {
    A: {
      G: { '1.87': [-15, 105, -8], '2.03': [-15, 105, -8], '2.33': [-15, 105, -8], '2.6': [-15, 105, -8], '2.79': [-15, 105, -8], '2.93': [-15, 105, -8], '3.08': [-10, 105, -8], '3.17': [-10, 105, -8], '3.29': [-10, 105, -8], '3.42': [10, 115, -10], '3.56': [10, 115, -10], '3.84': [10, 115, -10], '4.08': [10, 115, -10], '4.21': [10, 115, -10], '4.32': [55, 75, -6] },
      D: { '1.87': [-15, 105, -8], '2.03': [-15, 105, -8], '2.33': [-15, 105, -8], '2.6': [-15, 105, -8], '3.84': [10, 115, -10], '4.08': [10, 115, -10], '4.21': [10, 115, -10] },
    },
    D: {
      G: { '1.7': [140, 2, 1], '1.87': [89, 104, -2], '2.03': [61, 59, -20], '2.33': [71, 57, -15], '2.6': [91, 33, 7], '2.79': [100, 51, 23], '2.93': [96, 37, -2], '3.08': [96, 37, -2], '3.17': [103, 38, 5], '3.29': [92, 45, -8], '3.42': [76, 58, -20], '3.56': [64, 68, -27], '3.84': [64, 73, -26], '4.08': [57, 82, 1], '4.21': [56, 77, -14], '4.32': [69, 36, -28], '4.51': [74, 26, -30], '4.8': [75, 27, -30] },
      D: { '1.7': [78, 66, -29], '1.87': [82, 35, -31], '2.03': [66, 43, -27], '2.33': [66, 52, -26], '2.6': [80, 38, -30], '2.79': [120, 2, -31], '2.93': [106, 0, -10], '3.08': [97, 0, -14], '3.17': [102, 1, -22], '3.29': [96, 3, -12], '3.42': [52, 76, -20], '3.56': [49, 77, -18], '3.84': [52, 71, -20], '4.08': [74, 33, -30], '4.21': [70, 45, -23], '4.32': [44, 100, -7], '4.51': [-37, 140, 62], '4.8': [-37, 140, 62] },
    },
  },
};
// </bras>
const enlacer = (v: keyof typeof BRAS, ps: PoseVideo[]): PoseVideo[] => ps.map((p) => {
  const un = (c: CorpsCle, b?: { G?: Bras; D?: Bras }): CorpsCle => {
    const pieces = { ...c.pieces };
    for (const [m, cote] of [['G', 'Gauche'], ['D', 'Droit']] as const) {
      const a = b?.[m]?.[String(p.t)];
      if (a) [pieces['bras' + cote], pieces['avantBras' + cote], pieces['ecarteBras' + cote]] = [a[0], a[1], a[2] - 30].map((d) => rond(d * rad));
    }
    return { ...c, pieces };
  };
  return { ...p, attaquant: un(p.attaquant, BRAS[v]?.A), defenseur: un(p.defenseur, BRAS[v]?.D) };
});

const deux = mainsDeux(instant);
const une = (ms: Main[], main: Main['main']) => ms.filter((m) => m.main === main);
export const mains: Main[] = [
  // Au départ, les mains sur les bras de l'autre, puis le bras droit tenu au poignet et au-dessus du coude (toutes les versions).
  ...[...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 2.2, 3.5), ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.4, 2.2, 3.5),
    ...deux('reussie', 'attaquant', 'brasDroit', 'avantBrasDroit', 0.8, 3.5, 4.8), ...une(deux('reussie', 'defenseur', 'brasDroit', 'brasDroit', 0.4, 3.5, 4.8), 'Gauche')].map(({ versions: _, ...m }) => m),
  // Réussie : les bras autour de la taille, les mains verrouillées sur le ventre, jusqu'à la fin de la roulade.
  ...deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.9, 5.45, 6.8),
  ...une(deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.9, 6.7, 7.95), 'Droit'),
  ...une(deux('reussie', 'attaquant', 'buste', 'buste', 0.3, 7.35, 8.15), 'Gauche'),
  ...une(deux('reussie', 'defenseur', 'tapis', 'tapis', 0, 7.2, 8.3), 'Gauche'),
  // Bloquée : il l'enlace, l'autre lui échappe ; puis ils se tiennent les bras.
  ...une(deux('bloquee', 'attaquant', 'buste', 'buste', 0.4, 5.0, 5.6), 'Gauche'),
  ...une(deux('bloquee', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.85, 5.1, 5.6), 'Droit'),
  ...une(deux('bloquee', 'attaquant', 'epaules', 'epaules', 0.15, 5.5, 6.5), 'Gauche'),
  ...une(deux('bloquee', 'attaquant', 'brasGauche', 'brasGauche', 0.6, 5.55, 6.5), 'Droit'),
  ...deux('bloquee', 'attaquant', 'brasDroit', 'brasGauche', 0.7, 6.35, 7.5),
  ...une(deux('bloquee', 'defenseur', 'bassin', 'bassin', 0, 5.78, 6.25), 'Gauche'),
  ...une(deux('bloquee', 'defenseur', 'buste', 'buste', 0.1, 5.74, 6.25), 'Droit'),
  ...deux('bloquee', 'defenseur', 'avantBrasDroit', 'avantBrasGauche', 0.3, 6.1, 7.5),
  // Écrasée : l'attaquant le tient par la tête et les épaules, le défenseur pose ses mains, puis lui prend la taille.
  ...deux('ecrasee', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.9, 4.75, 5.28),
  ...deux('ecrasee', 'attaquant', 'buste', 'buste', 0.9, 5.14, 5.5),
  ...deux('ecrasee', 'attaquant', 'epaules', 'epaules', 0.35, 5.35, 6.35, 0.02),
  ...deux('ecrasee', 'attaquant', 'tapis', 'tapis', 0, 7.9, 8.95),
  ...une(deux('ecrasee', 'defenseur', 'buste', 'buste', 0.3, 6.3, 7.85), 'Gauche'),
  ...une(deux('ecrasee', 'defenseur', 'buste', 'buste', 0, 7.7, 8.8, 0.04), 'Gauche'),
  ...une(deux('ecrasee', 'defenseur', 'tapis', 'tapis', 0, 5.45, 6.05), 'Gauche'),
  ...une(deux('ecrasee', 'defenseur', 'tapis', 'tapis', 0, 5.55, 6.05), 'Droit'),
  // Contrée : ses deux bras autour de la taille ; l'attaquant s'accroche à ses poignets, puis tombe sur les mains.
  ...une(deux('contree', 'attaquant', 'avantBrasGauche', 'avantBrasGauche', 0.8, 4.1, 5.35), 'Gauche'),
  ...une(deux('contree', 'attaquant', 'avantBrasDroit', 'avantBrasDroit', 0.8, 4.1, 5.15), 'Droit'),
  ...deux('contree', 'defenseur', 'avantBrasGauche', 'avantBrasDroit', 0.9, 4.2, 5.3),
  ...une(deux('contree', 'defenseur', 'bassin', 'bassin', 0.6, 5.25, 6.05, 0.03), 'Gauche'),
  ...une(deux('contree', 'attaquant', 'tapis', 'tapis', 0, 5.4, 6.2), 'Droit'),
  ...une(deux('contree', 'attaquant', 'tapis', 'tapis', 0, 7.65, 99), 'Gauche'),
  ...deux('contree', 'defenseur', 'epaules', 'epaules', 0.3, 7.6, 99),
];
export const branche = R(4.5);
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'defenseur', ecrasee: 'defenseur', contree: 'defenseur' };
export const effets: Effets = { instants: { reussie: [2.1, 4.65], bloquee: [2.0], contree: [2.05, 4.3], ecrasee: [3.5, 5.7] }, ralentis: { contree: [[1.4, 2.0, 0.6]] }, vues: { reussie: [[3.8, 9, 1.2]], ecrasee: [[4.9, 9, 1.22]] } };
export const poses = { reussie: enlacer('reussie', reussie), bloquee: enlacer('bloquee', bloquee), ecrasee: enlacer('ecrasee', ecrasee), contree: enlacer('contree', contree) };
