// Le métro de New York (Corentin, 11/12/2026) : une ligne, six stations, gratuite. Règles sans affichage ; chiffres et
// textes dans REGLES.monde.newYork.metro. Une station s'ouvre quand le joueur y est passé à pied ; d'une station, on
// va à la prochaine station ouverte vers le nord ou vers le sud (jamais plus de deux choix).
import { REGLES } from './config';
import type { Position } from './monde';
import type { Ville } from './ville';

const M = REGLES.monde.newYork.metro;
/** Une bouche de métro : où elle est posée, et où le joueur arrive quand il en sort. */
export interface StationMetro { id: string; nom: string; x: number; z: number; arrivee: Position }

/** Les stations de la ville, du nord au sud : chacune au coin sud-est du pâté de son arène (ou de la tour), sur le trottoir. */
export function stationsMetro(v: Ville): StationMetro[] {
  const T = REGLES.tour.place;
  return M.stations.flatMap((s) => {
    const pate = s.tour ? v.pates.find((p) => T.x >= p.x1 && T.x <= p.x2 && T.z >= p.z1 && T.z <= p.z2) : v.pates.find((p) => p.arene === s.arene);
    if (!pate) return [];
    const x = pate.x2 - M.retrait, z = pate.z2 - M.retrait;
    return [{ id: s.id, nom: s.nom, x, z, arrivee: { x: pate.x2 + M.sortie, z: pate.z2 + M.sortie } }];
  });
}
export const estStation = (id: string | null | undefined): boolean => M.stations.some((s) => s.id === id);
/** Lecture d'une sauvegarde : les stations connues, sans doublon. */
export const lireMetro = (x: unknown): string[] => (Array.isArray(x) ? [...new Set(x.filter((i): i is string => typeof i === 'string' && estStation(i)))] : []);
/** Le joueur passe à pied devant une station : elle est ajoutée à son plan. */
export function visiterStation(e: readonly string[] | undefined, id: string): { etat: string[]; nouvelle: boolean } {
  const etat = lireMetro(e ?? []);
  return !estStation(id) || etat.includes(id) ? { etat, nouvelle: false } : { etat: [...etat, id], nouvelle: true };
}
/** D'une station : la prochaine station ouverte vers le nord et vers le sud (null : aucune). */
export function correspondances(e: readonly string[] | undefined, id: string): { nord: string | null; sud: string | null } {
  const ordre = M.stations.map((s) => s.id), i = ordre.indexOf(id), ouvertes = new Set(lireMetro(e ?? []));
  if (i < 0) return { nord: null, sud: null };
  return { nord: ordre.slice(0, i).reverse().find((s) => ouvertes.has(s)) ?? null, sud: ordre.slice(i + 1).find((s) => ouvertes.has(s)) ?? null };
}
const dire = (t: string, v: Record<string, string | number>) => Object.entries(v).reduce((s, [k, x]) => s.replace(`{${k}}`, String(x)), t);
const nomDe = (id: string): string => M.stations.find((s) => s.id === id)?.nom ?? '';
/** Ce que montre la bouche de métro : son texte et ses choix (deux au plus), une fois la station ajoutée au plan. */
export function fenetreStation(e: readonly string[] | undefined, id: string, nouvelle = false): { texte: string; choix: { nom: string; vers: string }[] } {
  const X = M.textes, c = correspondances(e, id), n = lireMetro(e ?? []).length;
  const choix = [...(c.nord ? [{ nom: dire(X.nord, { nom: nomDe(c.nord) }), vers: c.nord }] : []), ...(c.sud ? [{ nom: dire(X.sud, { nom: nomDe(c.sud) }), vers: c.sud }] : [])];
  return { texte: dire(X.station, { nom: nomDe(id), ligne: M.nom, n, total: M.stations.length }) + (nouvelle ? X.nouvelle : '') + (choix.length ? '' : X.seule), choix };
}
