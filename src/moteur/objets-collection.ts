// Les objets à collectionner (Corentin, 10/12/2026). Règles sans affichage. Ils n'ont aucun effet en jeu : ils se
// collectionnent. Le Sac en garde REGLES.collectionObjets.sac au plus ; un objet de plus envoie le plus ancien au
// coffre-fort (Maison du lutteur), tout seul. Un objet de quête (« perdu:… », à rapporter à quelqu'un) reste
// toujours dans le Sac : il ne part jamais au coffre.
import { REGLES } from './config';

const R = REGLES.collectionObjets;
/** `sac` : les objets portés, du plus ancien au plus récent ; `coffre` : combien de chaque objet au coffre-fort. */
export interface EtatObjetsCollection { sac: string[]; coffre: Record<string, number> }

export const nouveauxObjetsCollection = (): EtatObjetsCollection => ({ sac: [], coffre: {} });
export const estObjetQuete = (id: string): boolean => id.startsWith('perdu:');

/** Lecture d'une sauvegarde : des noms, des nombres entiers positifs. */
export function lireObjetsCollection(x: unknown): EtatObjetsCollection {
  const e = nouveauxObjetsCollection();
  if (!x || typeof x !== 'object') return e;
  const o = x as Record<string, unknown>;
  if (Array.isArray(o.sac)) e.sac = o.sac.filter((v): v is string => typeof v === 'string' && v.length > 0 && v.length < 60);
  if (o.coffre && typeof o.coffre === 'object') {
    for (const [k, v] of Object.entries(o.coffre as Record<string, unknown>)) if (typeof v === 'number' && Number.isFinite(v) && v >= 1) e.coffre[k] = Math.floor(v);
  }
  return e;
}

/** Combien d'objets de collection en tout (Sac + coffre), objets de quête à part. */
export const totalCollection = (e: EtatObjetsCollection): number => e.sac.filter((id) => !estObjetQuete(id)).length + Object.values(e.coffre).reduce((t, n) => t + n, 0);
export const sacPlein = (e: EtatObjetsCollection, max: number = R.sac): boolean => e.sac.length >= max;

/**
 * Met un objet dans le Sac. Plein : le plus ancien objet de collection part au coffre (`versCoffre`). Si le Sac
 * n'est plein que d'objets de quête, c'est le nouvel objet qui va au coffre (un objet de quête ne s'y range pas).
 */
export function ajouterAuSac(e: EtatObjetsCollection, id: string, max: number = R.sac): { etat: EtatObjetsCollection; versCoffre: string[] } {
  const sac = [...e.sac], coffre = { ...e.coffre }, versCoffre: string[] = [];
  const auCoffre = (x: string) => { coffre[x] = (coffre[x] ?? 0) + 1; versCoffre.push(x); };
  while (sac.length >= max) {
    const k = sac.findIndex((x) => !estObjetQuete(x));
    if (k < 0) break;
    auCoffre(sac.splice(k, 1)[0]);
  }
  if (sac.length < max || estObjetQuete(id)) sac.push(id);
  else auCoffre(id);
  return { etat: { sac, coffre }, versCoffre };
}

/** Retire un objet du Sac (le premier trouvé) ; rien s'il n'y est pas. */
export function retirerDuSac(e: EtatObjetsCollection, id: string): EtatObjetsCollection | null {
  const k = e.sac.indexOf(id);
  return k < 0 ? null : { sac: e.sac.filter((_, i) => i !== k), coffre: { ...e.coffre } };
}

/** Dépose au coffre tous les objets de collection du Sac (les objets de quête restent dans le Sac). */
export function toutDeposer(e: EtatObjetsCollection): EtatObjetsCollection {
  const coffre = { ...e.coffre };
  for (const x of e.sac) if (!estObjetQuete(x)) coffre[x] = (coffre[x] ?? 0) + 1;
  return { sac: e.sac.filter(estObjetQuete), coffre };
}

/** Le nom d'un objet de collection (ou d'un objet de quête : « perdu:corde » → le nom de l'objet de Coco). */
export function nomObjetCollection(id: string): string {
  const base = estObjetQuete(id) ? `coco-${id.slice(6)}` : id;
  return (R.noms as Record<string, string>)[base] ?? base;
}

/** L'icône d'un objet de collection (ou de l'objet de quête correspondant). */
export function iconeObjetCollection(id: string): string {
  const base = estObjetQuete(id) ? `coco-${id.slice(6)}` : id;
  return (R.icones as Record<string, string>)[base] ?? 'cadeau';
}
