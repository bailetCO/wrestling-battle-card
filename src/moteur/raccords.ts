// D'un seul tenant (Corentin, 24/12/2026 : « l'enchaînement des prises ») : la garde, l'élan et la prise se suivent sans coupure visible.
// Ici, les nombres seulement (aucun affichage, aucune règle, aucun hasard), tirés de l'état du combat : l'invité en ligne voit la même chose.
// - L'attaquant tourne et avance peu à peu pendant son élan, pour finir exactement là où la scène filmée commence (`viserPrise`).
// - Le défenseur entre dans la prise en même temps que lui (`subirElan`), au lieu d'y être posé d'un coup au contact. Il fait la même
//   chose quelle que soit l'issue (elle n'est tirée qu'au contact), et devant une feinte comme devant la vraie double jambe.
// Chiffres : REGLES.combat3d.tapisLibre.raccords. Affichage : src/monde/scene-tapis-libre.ts et src/monde/fondus.ts.
import { REGLES } from './config';
import { arriveeChoisie } from './prises-choisies';
import { placeApresScene, type CorpsSol } from './sol-positions';
import { attaqueDe, autre, bassinsClip, chuteDe, clipPour, distance, distanceEntree, elanClip, horlogeScene, placesFin, type EtatTapis, type Qui, type Sol } from './tapis-libre';

const C = REGLES.combat3d.tapisLibre, K = C.raccords;
export const doux = (k: number): number => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };

/** L'attaque dont ce geste joue l'entrée : lui-même, ou celle qui suit le contrôle quand il entre dans les jambes. */
export const entreeDe = (id: string): string => { const X = C.reflexe.controles[id]; return X?.tenue ? X.suite : id; };

const angles = new Map<string, number>();
/** De combien la ligne entre les deux bassins est tournée, dans le clip, là où la scène de la prise `id` commence (radians). */
export function anglePrise(id: string): number {
  let a = angles.get(id);
  if (a === undefined) { const [p, q] = bassinsClip(clipPour(id, 'reussie'), 'reussie', elanClip(id)); a = Math.atan2(q.x - p.x, q.z - p.z); angles.set(id, a); }
  return a;
}

/** Pendant l'élan (`part`, de 0 à 1), ce qui s'ajoute à l'attaquant : `tourne` (radians) et `avance` (mètres vers l'autre). Les règles
 *  arrêtent les corps à la distance minimale ; certaines prises commencent plus près : l'image fait le reste du chemin. */
export function viserPrise(e: EtatTapis, id: string, part: number): { tourne: number; avance: number } {
  const k = doux(part), entree = distanceEntree(id);
  return { tourne: -anglePrise(id) * k, avance: k * Math.max(0, Math.min(distance(e), C.distance.minM) - entree) };
}

/** Le défenseur pendant l'élan de l'autre : le clip qu'il rejoint, sa seconde, de combien il est tourné, et en combien de temps (s). */
export interface Subi { clip: string; t: number; tourne: number; fondu: number }
/** `deja` : il est déjà entré dans cette prise. `null` : il reste en garde (il fait un geste, l'attaque est encore loin, ou elle ira dans le vide). */
export function subirElan(e: EtatTapis, j: Qui, deja: boolean): Subi | null {
  const g = e.l[autre(j)].geste; if (!g || e.l[j].geste) return null;
  // Une feinte commence comme une double jambe : il réagit comme si c'en était une (même durée, même avancée de l'autre), puis revient en garde.
  // Le Contrôle jambe est une vraie entrée dans les jambes : celle de la Single leg (Corentin, 25/12/2026).
  const feinte = g.id === 'feinte', id = feinte ? 'double-jambe' : entreeDe(g.id); if (!attaqueDe(id)) return null;
  const duree = feinte ? C.attaques[id].elanS * e.elan[autre(j)] * (e.mode === 'reflexe' ? C.reflexe.elan : 1) : g.duree, reste = Math.max(0, duree - g.age), part = Math.min(1, g.age / g.duree);
  let trop = distance(e) - distanceEntree(id), avance = g.avance ?? 0;
  if (feinte) { avance = Math.min(C.entree.vitesseMS, Math.max(-C.entree.vitesseMS, trop / duree)); trop -= avance * g.age; }
  // Il s'écarte assez pour que l'attaque tombe dans le vide : il revient en garde (avec un peu de marge : il n'hésite pas entre les deux).
  if ((!deja && trop > K.entreM) || trop - avance * reste > C.entree.margeM + (deja ? K.sortM : 0)) return null;
  if (feinte) return { clip: 'double-jambe', t: K.feinteS * Math.sin(Math.PI * part), tourne: 0, fondu: Math.max(K.fonduMinS, K.part * reste) };
  return { clip: clipPour(id, 'reussie'), t: elanClip(id) * part, tourne: -anglePrise(id) * doux(part), fondu: Math.max(K.fonduMinS, K.part * reste) };
}

/** La fin d'une prise qui met au sol : dès que celui du dessous est tombé, les deux corps partent vers leur position au sol, sans attendre
 *  la fin de la scène (les règles, elles, l'attendent : mêmes durées, mêmes points). Rend le sol tel qu'il sera, ou `null` : trop tôt, ou la
 *  scène ne finit pas au sol. `clip` : la prise que l'on voit (une finition a son propre instant, ou aucun : elle va alors au bout). */
export function arriveeSol(e: Pick<EtatTapis, 'phase' | 'scene' | 'solActif'>, clip = e.scene?.action ?? ''): (Pick<Sol, 'dessus'> & { corps: CorpsSol }) | null {
  const s = e.scene; if (e.phase !== 'scene' || !s || s.suite.type !== 'sol' || !e.solActif || s.hors) return null;
  const apres = arriveeChoisie(clip) ?? K.arrivee[`${clip}|${s.version}`], chute = chuteDe(s.action, s.version);
  if (apres === undefined || chute === null || horlogeScene(s.action, s.version, s.age, s.de, s.jusqua, s.lent !== false).tClip < chute + apres) return null;
  const { dessus, dos } = s.suite;
  return { dessus, corps: { pos: dos ? 'dos' : 'ventre', place: placeApresScene(s, dessus, placesFin(s)), mouv: null } };
}
