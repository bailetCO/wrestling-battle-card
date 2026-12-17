// « Le soulevé » (lot 2, 16/12/2026) : il se baisse, prend l'autre sous les cuisses, le charge sur son épaule et le pose sur le dos,
// sans jamais tomber lui-même (règle de Corentin : l'attaquant ne touche pas le dos au sol en premier). C'est la fin de la simple
// jambe contrée, relevée sur la vidéo (profil IMG_7709, face IMG_1112), jouée depuis la garde avec les rôles échangés.
import type { CorpsCle, PoseVideo } from '../../src/moteur/clips-releves';
import { poses as SJ, mains as mainsSJ } from './simple-jambe';
import { poses as DJ } from './double-jambe';
import { cle, rond, table, type Effets, type Main, type Meneur } from './releve';

/** Le soulevé commence à `DE` secondes de la contrée ; ici, il part 0,5 s après la garde. */
const DE = 4.5, A = 0.5, MILIEU = 1.71;
export const instant = { reussie: table([[0, 0], [3.4, 3.4]]) };
/** Un corps vu depuis l'autre bout du tapis (un demi-tour autour du milieu), ses tours complets enlevés. */
const enFace = (c: CorpsCle): CorpsCle => {
  const { tourne, ...reste } = c, t = rond((tourne ?? 0) > Math.PI ? (tourne ?? 0) - 2 * Math.PI : tourne ?? 0);
  return { ...reste, bassin: [rond(-c.bassin[0]), rond(MILIEU - c.bassin[1])], ...(t ? { tourne: t } : {}) };
};
const suite = (SJ.contree as PoseVideo[]).filter((p) => p.t >= DE - 1e-6).map((p) => cle(p.t - DE + A, enFace(p.defenseur), enFace(p.attaquant)));
const reussie: PoseVideo[] = [DJ.reussie[0], ...suite, { ...suite.at(-1)!, t: rond(suite.at(-1)!.t + 0.35) }];
export const mains: Main[] = mainsSJ.filter((m) => m.versions?.includes('contree') && m.a > DE + 0.3).map((m) => ({ ...m, qui: m.qui === 'attaquant' ? 'defenseur' as const : 'attaquant' as const, de: rond(Math.max(0.1, m.de - DE + A)), a: m.a > 8 ? 9 : rond(m.a - DE + A), versions: ['reussie'] }));
export const branche = 0.9;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [0.9, 2.18] } };
export const poses = { reussie };
