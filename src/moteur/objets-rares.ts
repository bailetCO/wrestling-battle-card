// Les catégories des objets rares (Corentin, 10/12/2026). Règles sans affichage ; chiffres, noms et textes :
// REGLES.collectionObjets (`categories`, `gains`) et REGLES.brocanteur.textes (les tuyaux de Ludo).
// Chaque objet rare a une catégorie : l'activité qui permet de le gagner (Exploration, Combats, Quêtes des
// personnages, Événements). Elle se lit sur le nom de code de l'objet : rien n'est écrit dans la sauvegarde, donc les
// objets déjà possédés retrouvent leur catégorie tout seuls. Une nouvelle cachette (REGLES.collectionObjets.caches)
// se range dans Exploration sans autre réglage.
// Ce fichier donne aussi les objets rares des combats et des événements (les cachettes : objets-collection.ts ;
// les souvenirs de la Maman de Coco : maman-coco.ts).
import { REGLES } from './config';
import { semaineDe } from './maman-coco';
import { ajouterAuSac, collectionDuSac, estObjetCache, type EtatObjetsCollection } from './objets-collection';

const R = REGLES.collectionObjets, G = R.gains, B = REGLES.brocanteur;
export interface CategorieObjetRare { id: string; nom: string; ou: string }
/** Les catégories, dans l'ordre où le Sac les range. */
export const categoriesObjetsRares = (): readonly CategorieObjetRare[] => R.categories;

/** La catégorie d'un objet rare : une cachette → Exploration ; sinon le début de son nom de code ; sinon Exploration. */
export function categorieObjetRare(id: string): string {
  if (estObjetCache(id)) return R.categorieCaches;
  return R.categories.find((c) => id.startsWith(c.prefixe))?.id ?? R.categorieCaches;
}

export interface RangCategorie extends CategorieObjetRare { objets: string[] }
/** Le Sac rangé par catégorie (toutes les catégories, même vides ; l'objet de quête n'en fait pas partie). */
export function sacParCategorie(e: EtatObjetsCollection): RangCategorie[] {
  const rares = collectionDuSac(e);
  return R.categories.map((c) => ({ id: c.id, nom: c.nom, ou: c.ou, objets: rares.filter((x) => categorieObjetRare(x) === c.id) }));
}
/** Les catégories dont le Sac n'a aucun objet. */
export const categoriesManquantes = (e: EtatObjetsCollection): CategorieObjetRare[] => sacParCategorie(e).filter((c) => !c.objets.length);

/**
 * Le tuyau de Ludo : les catégories absentes du Sac et où chercher la première ; Sac déjà varié : où chercher la
 * catégorie la moins fournie.
 */
export function tuyauBrocanteur(e: EtatObjetsCollection): string {
  const rangs = sacParCategorie(e), manque = rangs.filter((c) => !c.objets.length);
  if (manque.length) return B.textes.tuyauManque.replace('{categories}', manque.map((c) => c.nom).join(', ')).replace('{ou}', manque[0].ou);
  const moins = rangs.reduce((a, c) => (c.objets.length < a.objets.length ? c : a));
  return B.textes.tuyauVarie.replace('{ou}', moins.ou);
}

export interface GainObjetRare { etat: EtatObjetsCollection; objet: string; versCoffre: string[] }
const combatsDe = (e: EtatObjetsCollection, jour: string) => {
  const semaine = semaineDe(jour), c = e.combats?.semaine === semaine ? e.combats : { semaine, n: 0, jour: '', duJour: 0 };
  return c.jour === jour ? c : { ...c, jour, duJour: 0 };
};
/** Combien d'objets rares de combat il reste à gagner aujourd'hui (limite du jour et de la semaine). */
export function combatsRaresRestants(e: EtatObjetsCollection, jour: string): number {
  const c = combatsDe(e, jour);
  return Math.max(0, Math.min(G.combats.parJour - c.duJour, G.combats.parSemaine - c.n));
}
/**
 * Une victoire contre un lutteur du monde : un objet rare de la catégorie Combats (au hasard), tant que la limite
 * du jour et celle de la semaine ne sont pas atteintes. null : rien à gagner cette fois.
 */
export function gagnerObjetRareCombat(e: EtatObjetsCollection, jour: string, hasard: () => number): GainObjetRare | null {
  if (combatsRaresRestants(e, jour) <= 0) return null;
  const c = combatsDe(e, jour), objet = G.combats.objets[Math.floor(hasard() * G.combats.objets.length)];
  const r = ajouterAuSac(e, objet);
  return { etat: { ...r.etat, combats: { ...c, n: c.n + 1, duJour: c.duJour + 1 } }, objet, versCoffre: r.versCoffre };
}

export type SourceEvenement = keyof typeof G.evenements;
/**
 * Un événement terminé (le duel de Toto joué, le Coureur battu partout, le bunker de Coco trouvé) : son objet rare.
 * Pas de limite ici : chacun de ces événements ne se termine qu'une fois (par semaine, par événement, ou à vie).
 */
export function gagnerObjetRareEvenement(e: EtatObjetsCollection, source: SourceEvenement): GainObjetRare {
  const objet = G.evenements[source], r = ajouterAuSac(e, objet);
  return { etat: r.etat, objet, versCoffre: r.versCoffre };
}
