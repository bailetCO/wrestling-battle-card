// « Tourner » en garde (lot 1, 16/12/2026), d'après la vidéo des poussées : profil IMG_7715 (40 à 41,5 s), face IMG_1118.
// Ils tournent l'un autour de l'autre à petits pas, toujours face à face, la garde serrée : trois pas d'un côté, trois de l'autre.
import { marche, type Etat, type Lutteur, type Pas } from './poussee-tirer';
import { base, CENTRE, ECART, GARDE, ouvertes, PIEDS } from './garde-base';
import { table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[0, 0], [5.6, 5.6]]) };
const DEG = Math.PI / 180;
/** Les angles (degrés) autour du centre, pas après pas : [départ du pas, angle d'arrivée]. Négatif : le bleu vient vers la caméra. */
const PAS: [number, number][] = [[0.35, -20], [0.95, -40], [1.55, -60], [2.75, -40], [3.35, -20], [3.95, 0]];
/** Un point du départ, tourné autour du centre. */
const tour = (x: number, z: number, a: number): [number, number] => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG), d = z - CENTRE; return [x * c + d * s, CENTRE - x * s + d * c]; };
const lutteur = (z0: number, s: 1 | -1): Lutteur => {
  const c: [number, Partial<Etat>][] = [], G: Pas[] = [], D: Pas[] = []; let a = 0;
  const ici = (angle: number) => { const [x, z] = tour(0, z0, angle); return { x, z, tourne: angle }; };
  for (const [t, v] of PAS) {
    const pose = (liste: Pas[], p: readonly number[], de: number) => { const [x, z] = tour(s * p[0], z0 + s * p[1], v); liste.push([de, de + 0.27, x, z, 0.035]); };
    // Chacun part vers sa gauche quand l'angle descend : le pied de ce côté s'ouvre le premier, l'autre le rejoint.
    if (v < a) { pose(G, PIEDS.G, t); pose(D, PIEDS.D, t + 0.25); } else { pose(D, PIEDS.D, t); pose(G, PIEDS.G, t + 0.25); }
    c.push([t - 0.04, { ...ici(a), mG: GARDE.mG, mD: GARDE.mD, h: GARDE.h - 0.012 }], [t + 0.26, { ...ici((a + v) / 2), h: GARDE.h + 0.004 }], [t + 0.48, { ...ici(v), h: GARDE.h - 0.01 }]);
    a = v;
  }
  return { corps: [...c, [5, { ...ici(a), h: GARDE.h }], [5.6, {}]], G, D };
};
const reussie = ouvertes(marche(instant.reussie, lutteur(0, 1), lutteur(ECART, -1), base));
export const mains: Main[] = [];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.2]] } };
export const poses = { reussie };
