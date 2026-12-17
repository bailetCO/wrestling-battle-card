// « Avancer et reculer » en garde (lot 1, 16/12/2026), d'après les pas d'approche de la vidéo des poussées : profil IMG_7715
// (27 à 29 s), face IMG_1118. Pas chassés : le pied du sens de la marche part le premier, l'autre suit, jamais croisés. Le bleu
// avance de deux pas, le rouge recule ; puis le rouge avance et le bleu recule. Ils finissent à leur place, en garde.
import { marche, type Etat, type Lutteur, type Pas } from './poussee-tirer';
import { base, ECART, GARDE, ouvertes, PIEDS } from './garde-base';
import { table, type Effets, type Main, type Meneur } from './releve';

export const instant = { reussie: table([[0, 0], [5, 5]]) };
/** Les quatre pas chassés : [départ, sens du monde (1 : vers le rouge)], et la longueur d'un pas. */
const CHASSES = [[0.35, 1], [1.15, 1], [2.4, -1], [3.2, -1]] as const, PAS = 0.2;
const lutteur = (z0: number, s: 1 | -1): Lutteur => {
  const c: [number, Partial<Etat>][] = [], G: Pas[] = [], D: Pas[] = []; let z = z0;
  // Celui qui recule part un rien après : il réagit.
  for (const [t0, sens] of CHASSES) {
    const avance = sens === s, t = t0 + (avance ? 0 : 0.08), v = z + sens * PAS;
    const pose = (liste: Pas[], p: readonly number[], de: number) => liste.push([de, de + 0.26, s * p[0], v + s * p[1], 0.035]);
    if (avance) { pose(D, PIEDS.D, t); pose(G, PIEDS.G, t + 0.24); } else { pose(G, PIEDS.G, t); pose(D, PIEDS.D, t + 0.24); }
    c.push([t - 0.1, { z, mG: GARDE.mG, mD: GARDE.mD, h: GARDE.h - 0.012, dos: GARDE.dos + 1 }], [t + 0.25, { z: z + sens * PAS * 0.55, h: GARDE.h + 0.004, dos: GARDE.dos + (avance ? 4 : -3), tete: GARDE.tete - (avance ? 4 : -2) }], [t + 0.56, { z: v, h: GARDE.h - 0.01, dos: GARDE.dos + 1, tete: GARDE.tete }]);
    z = v;
  }
  return { corps: [...c, [4.4, { z, h: GARDE.h, dos: GARDE.dos }], [5, {}]], G, D };
};
const reussie = ouvertes(marche(instant.reussie, lutteur(0, 1), lutteur(ECART, -1), base));
export const mains: Main[] = [];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.28]] } };
export const poses = { reussie };
