// Le métro de New York (Corentin, 11/12/2026) : une ligne, six stations numérotées, gratuite. Règles sans affichage ;
// chiffres et textes dans REGLES.monde.newYork.metro. On descend l'escalier d'une station : dedans, la contrôleuse
// demande où aller (une roulette, un seul bouton). Une station s'ouvre quand le joueur y est descendu une fois.
import { REGLES } from './config';
import type { Ville } from './ville';

const M = REGLES.monde.newYork.metro;
/** Une entrée de métro dans la rue : son numéro sur la ligne, sa place, sa gare (le lieu où l'on descend), sa couleur. */
export interface StationMetro { id: string; nom: string; numero: number; gare: string; x: number; z: number; couleur: number }

/** Les stations de la ville, du nord au sud : chacune au coin sud-est du pâté de son arène (ou de la tour). */
export function stationsMetro(v: Ville): StationMetro[] {
  const T = REGLES.tour.place, Q = REGLES.monde.newYork.quartiers;
  return M.stations.flatMap((s, i) => {
    const pate = s.tour ? v.pates.find((p) => T.x >= p.x1 && T.x <= p.x2 && T.z >= p.z1 && T.z <= p.z2) : v.pates.find((p) => p.arene === s.arene);
    if (!pate) return [];
    const couleur = Q.find((q) => q.arene.id === s.arene)?.toit ?? M.gare.couleurTour;
    return [{ id: s.id, nom: s.nom, numero: i + 1, gare: s.gare, x: pate.x2 - M.retrait - M.l / 2, z: pate.z2 - M.retrait - M.p / 2, couleur }];
  });
}
export const estStation = (id: string | null | undefined): boolean => M.stations.some((s) => s.id === id);
/** La station dont ce lieu est la gare (null : ce n'est pas une gare). */
export const stationDeGare = (lieu: string | null | undefined): string | null => M.stations.find((s) => s.gare === lieu)?.id ?? null;
/** Lecture d'une sauvegarde : les stations connues, sans doublon. */
export const lireMetro = (x: unknown): string[] => (Array.isArray(x) ? [...new Set(x.filter((i): i is string => typeof i === 'string' && estStation(i)))] : []);
/** Le joueur descend dans une station : elle est ajoutée à son plan. */
export function visiterStation(e: readonly string[] | undefined, id: string): { etat: string[]; nouvelle: boolean } {
  const etat = lireMetro(e ?? []);
  return !estStation(id) || etat.includes(id) ? { etat, nouvelle: false } : { etat: [...etat, id], nouvelle: true };
}
/** Une ligne de la roulette : une station, ouverte ou non, et celle où l'on est. */
export interface CranRoulette { id: string; nom: string; numero: number; ouverte: boolean; ici: boolean }
const dire = (t: string, v: Record<string, string | number>) => Object.entries(v).reduce((s, [k, x]) => s.replace(`{${k}}`, String(x)), t);
/**
 * Ce que dit la contrôleuse de la station `id` : sa phrase, la roulette (toutes les stations, dans l'ordre de la ligne)
 * et le cran proposé d'abord (la station ouverte la plus proche ; null : aucune autre station sur le plan).
 */
export function guichetMetro(e: readonly string[] | undefined, id: string, nouvelle = false): { texte: string; roulette: CranRoulette[]; choisie: string | null } {
  const ouvertes = new Set(lireMetro(e ?? [])), X = M.textes, ici = M.stations.findIndex((s) => s.id === id);
  const roulette = M.stations.map((s, i) => ({ id: s.id, nom: s.nom, numero: i + 1, ouverte: ouvertes.has(s.id), ici: s.id === id }));
  const possibles = roulette.filter((c) => c.ouverte && !c.ici).sort((a, b) => Math.abs(a.numero - 1 - ici) - Math.abs(b.numero - 1 - ici));
  const texte = possibles.length ? dire(X.question, { n: ouvertes.size, total: M.stations.length }) + (nouvelle ? X.nouvelle : '') : X.seule;
  return { texte, roulette, choisie: possibles[0]?.id ?? null };
}
/** Peut-on partir de `de` vers `vers` ? Il faut une autre station, déjà sur le plan. */
export const trajetPermis = (e: readonly string[] | undefined, de: string, vers: string): boolean => de !== vers && estStation(de) && lireMetro(e ?? []).includes(vers);
/** L'écran du trajet : « Prochain arrêt : … ». */
export const texteTrajet = (vers: string): string => dire(M.textes.trajet, { nom: M.stations.find((s) => s.id === vers)?.nom ?? '' });
