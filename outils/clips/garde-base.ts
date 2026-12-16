// « La garde » immobile (lot 1, 16/12/2026), décrite par Corentin : face à face, la jambe avant fléchie, la jambe arrière prête à
// pousser, le dos bien penché, les deux bras repliés devant soi, mains ouvertes à hauteur du bassin, paumes vers le sol, la tête qui regarde l'adversaire.
// Posture vérifiée sur IMG_7717 (16 s). Elle tourne en boucle : la dernière pose est la première. Ils respirent, c'est tout.
// Ce fichier porte aussi ce que les déplacements en garde partagent : la pose de départ et les places des pieds.
import { jambes, marche, type Etat, type Lutteur } from './poussee-tirer';
import { cle, corps, rond, table, type Effets, type Main, type Meneur } from './releve';
import type { PoseVideo } from '../../src/moteur/clips-releves';

/** La distance entre les deux bassins, et le centre du face à face. */
export const ECART = 1.25, CENTRE = ECART / 2;
/** Les chevilles, depuis le bassin : [vers sa gauche, vers l'avant]. La gauche est derrière, la droite devant. */
export const PIEDS = { G: [0.12, -0.23], D: [-0.1, 0.17] } as const;
/** Le corps en garde (degrés, comme dans releve.ts). */
export const GARDE = { h: 0.465, dos: 44, buste: 18, tete: -52, bG: [-6, 47, 0], bD: [2, 55, 0], mG: -58, mD: -50 };
const pose = (x: number, z: number, face: number) => {
  const s = face ? -1 : 1, c = corps(x, z, { ...GARDE, G: [0, 0], D: [0, 0] });
  const pied = (p: readonly number[]) => [x + s * p[0], 0.092, z + s * p[1]];
  return { ...c, pieces: { ...jambes(c, GARDE.h, face, { Gauche: pied(PIEDS.G), Droit: pied(PIEDS.D) }), mainGauche: rond(GARDE.mG * Math.PI / 180), mainDroite: rond(GARDE.mD * Math.PI / 180) } };
};
export const base: PoseVideo = cle(0, pose(0, 0, 0), pose(0, ECART, Math.PI));
// Les paumes regardent le sol, un peu vers les jambes de l'autre (Corentin, 16/12/2026) : l'avant-bras tourne, la main finit le tour.
const RENTRE = -0.22, TOUR = { avantBras: 2.3, main: -0.42 };
/** Les mains restent ouvertes, les doigts à peine pliés ; les avant-bras devant soi, les coudes serrés. */
export const ouvertes = (poses: PoseVideo[]): PoseVideo[] => poses.map((p) => {
  const o = { poingGauche: 0.12, poingDroit: 0.12, vrilleBrasGauche: RENTRE, vrilleBrasDroit: RENTRE, vrilleAvantBrasGauche: TOUR.avantBras, vrilleAvantBrasDroit: TOUR.avantBras, vrilleMainGauche: TOUR.main, vrilleMainDroite: TOUR.main };
  return { ...p, attaquant: { ...p.attaquant, pieces: { ...p.attaquant.pieces, ...o } }, defenseur: { ...p.defenseur, pieces: { ...p.defenseur.pieces, ...o } } };
});

export const instant = { reussie: table([[0, 0], [4, 4]]) };
/** Une respiration : le corps descend un peu sur la jambe avant, les mains bougent à peine, puis il revient. */
const souffle = (z: number, s: number, temps: number[]): Lutteur => {
  const e = (k: number): Partial<Etat> => ({ z: z + s * 0.018 * k, h: GARDE.h - 0.012 * k, dos: GARDE.dos + 2.5 * k, mG: GARDE.mG, mD: GARDE.mD, buste: GARDE.buste + 1.5 * k, tete: GARDE.tete - 3 * k, bG: [GARDE.bG[0] + 4 * k, GARDE.bG[1] - 5 * k, GARDE.bG[2]], bD: [GARDE.bD[0] + 3 * k, GARDE.bD[1] - 4 * k, GARDE.bD[2]] });
  return { corps: temps.map((t, i) => [t, e(i === temps.length - 1 ? 0 : i % 2 ? 0 : 1)]), G: [], D: [] };
};
const reussie = ouvertes(marche(instant.reussie, souffle(0, 1, [1, 2, 3, 4]), souffle(ECART, -1, [1.3, 2.3, 3.2, 4]), base));
export const mains: Main[] = [];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.2]] } };
export const poses = { reussie };
