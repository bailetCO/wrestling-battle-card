// Ce qui sert à relever une prise sur une vidéo (lot 1) : les poses en degrés deviennent des poses du jeu. Une prise par
// fichier (outils/clips/<prise>.ts) ; outils/clips/ecrire.ts les écrit dans config.ts.
//   x : vers la gauche de l'attaquant (vers la caméra) ; z : 0 au départ de l'attaquant, vers le défenseur.
//   G / D : jambe gauche / droite [cuisse, tibia, pointe du pied vers le bas, écart] : 0 = vertical, positif = vers l'avant.
//   bG / bD : bras [bras, avant-bras, écart], mêmes repères. `local` : angles comptés depuis le corps (couché ou roulé).
import type { CorpsCle, PoseVideo } from '../../src/moteur/config';

export interface Vu { dos: number; buste?: number; tete?: number; tourne?: number; roule?: number; y?: number; G: number[]; D: number[]; bG: number[]; bD: number[]; local?: boolean }
const r = (d: number) => Math.round((d * Math.PI / 180) * 100) / 100;
export function corps(x: number, z: number, v: Vu): CorpsCle {
  const B = v.buste ?? 0, p = v.dos, pieces: Record<string, number> = { tete: r(v.tete ?? 0), buste: r(B) };
  for (const [c, J, j, b] of [['Gauche', 'Gauche', v.G, v.bG], ['Droit', 'Droite', v.D, v.bD]] as const) {
    const [cu, ti, pi = 0, ej = 0] = j, [br, av, eb = 0] = b;
    pieces['jambe' + J] = r(v.local ? cu : cu + p);
    pieces['tibia' + c] = r(v.local ? ti : Math.max(0, cu - ti));
    pieces['pied' + c] = r(v.local ? pi : -ti - pi);
    pieces['ecarteJambe' + J] = r(ej);
    pieces['bras' + c] = r(v.local ? br : br + p + B);
    pieces['avantBras' + c] = r(v.local ? av : Math.max(0, av - br));
    pieces['ecarteBras' + c] = r(eb - 30); // au repos, les bras des modèles sont déjà écartés de 30°
  }
  return { bassin: [x, z], ...(v.y === undefined ? {} : { y: v.y }), penche: r(p), ...(v.tourne ? { tourne: r(v.tourne) } : {}), ...(v.roule ? { roule: r(v.roule) } : {}), pieces };
}
export const cle = (t: number, attaquant: CorpsCle, defenseur: CorpsCle): PoseVideo => ({ t: Math.round(t * 100) / 100, attaquant, defenseur });

// Les mains posées : sur l'autre, ou à plat sur le tapis (`tapis`). Instants de la vidéo, changés en instants du clip.
export interface Main { qui: 'attaquant' | 'defenseur'; main: 'Gauche' | 'Droit'; cible: string; part: number; de: number; a: number; fondu: number; leve?: number; versions?: string[] }
/** Les deux mains d'un lutteur sur l'autre, pendant une version (instants de la vidéo). */
export const mainsDeux = <V extends string>(instant: Record<V, (v: number) => number>) => (v: V, qui: Main['qui'], g: string, d: string, part: number, de: number, a: number, leve = 0): Main[] =>
  ([['Gauche', g], ['Droit', d]] as const).map(([main, cible]) => ({ qui, main, cible, part, de: Math.round(instant[v](de) * 100) / 100, a: a > 90 ? 9 : Math.round(instant[v](a) * 100) / 100, fondu: 0.16, ...(leve ? { leve } : {}), versions: [v] }));

/** L'instant du clip pour un instant de la vidéo (secondes depuis le début du passage), par des repères [vidéo, clip]. */
export const table = (paires: [number, number][]) => (v: number): number => {
  const k = paires.findIndex(([x]) => x >= v), i = Math.max(1, k < 0 ? paires.length - 1 : k);
  const [a, x] = paires[i - 1], [b, y] = paires[i];
  return x + ((v - a) * (y - x)) / (b - a);
};
type ParVersion<T> = Partial<Record<'reussie' | 'bloquee' | 'contree' | 'ecrasee', T>>;
/** Celui des deux qui pousse l'autre quand les corps se touchent. */
export type Meneur = ParVersion<'attaquant' | 'defenseur'>;
/** En secondes de clip : les impacts, les ralentis [début, fin, vitesse], les vues élargies [début, fin, largeur]. */
export interface Effets { instants: ParVersion<number[]>; ralentis?: ParVersion<[number, number, number][]>; vues?: ParVersion<[number, number, number][]> }
/** Une prise relevée (outils/clips/<prise>.ts). */
export interface Prise { branche: number; mains: Main[]; meneur: Meneur; effets: Effets; poses: { reussie: PoseVideo[] } & ParVersion<PoseVideo[]> }
