// Les objets à collectionner (Corentin, 10/12/2026). Règles sans affichage. Ils n'ont aucun effet en jeu : ils se
// collectionnent. Deux familles (Corentin, QCM du 10/12/2026), selon la catégorie de l'objet :
// - les objets ÉCHANGEABLES chez Ludo (catégories REGLES.brocanteur.accepte : Exploration, Combats) occupent les
//   places du Sac (REGLES.collectionObjets.sac au plus) ; un de plus envoie le plus ancien d'entre eux au coffre-fort
//   (Maison du lutteur), tout seul ;
// - les SOUVENIRS (les autres catégories : Quêtes des personnages, Événements) sont rangés à part, dans la vitrine du
//   Sac : ils ne prennent aucune place, n'ont pas de limite, ne partent jamais tout seuls au coffre ni chez Ludo.
// Les deux familles vivent dans la même liste `sac` de la sauvegarde (rien n'y est écrit de plus) : la catégorie se
// lit sur le nom de l'objet, donc une vieille sauvegarde est répartie toute seule, sans rien perdre.
// Un objet de quête (« perdu:… », à rapporter à quelqu'un) reste toujours dans le Sac : il ne part jamais au coffre.
import { REGLES } from './config';

const R = REGLES.collectionObjets;
/** `sac` : les objets portés, du plus ancien au plus récent ; `coffre` : combien de chaque objet au coffre-fort. */
/** `trouves` : les petits objets cachés déjà ramassés pendant la semaine `semaine` (son lundi) ; ils reviennent le lundi suivant. */
/** `combats` : les objets rares gagnés en combat (src/moteur/objets-rares.ts) : la semaine (son lundi) et combien, le dernier jour et combien ce jour-là. */
export interface EtatObjetsCollection { sac: string[]; coffre: Record<string, number>; trouves?: string[]; semaine?: string; combats?: { semaine: string; n: number; jour: string; duJour: number } }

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
  if (Array.isArray(o.trouves)) { const t = [...new Set(o.trouves.filter((v): v is string => typeof v === 'string' && R.caches.some((c) => c.id === v)))]; if (t.length) { e.trouves = t; if (typeof o.semaine === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.semaine)) e.semaine = o.semaine; } }
  const g = o.combats as Record<string, unknown> | undefined, date = /^\d{4}-\d{2}-\d{2}$/, nb = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  if (g && typeof g === 'object' && typeof g.semaine === 'string' && date.test(g.semaine)) e.combats = { semaine: g.semaine, n: nb(g.n), jour: typeof g.jour === 'string' && date.test(g.jour) ? g.jour : '', duJour: nb(g.duJour) };
  return e;
}

/** La catégorie d'un objet rare : une cachette → Exploration ; sinon le début de son nom de code ; sinon Exploration. */
export function categorieObjetRare(id: string): string {
  if (R.caches.some((c) => c.id === id)) return R.categorieCaches;
  return R.categories.find((c) => id.startsWith(c.prefixe))?.id ?? R.categorieCaches;
}
/** Un objet que Ludo accepte (Exploration, Combats) : il occupe une place du Sac. */
export const estEchangeable = (id: string): boolean => !estObjetQuete(id) && REGLES.brocanteur.accepte.includes(categorieObjetRare(id));
/** Un souvenir (Quêtes des personnages, Événements) : rangé à part, sans place, jamais échangé. */
export const estSouvenir = (id: string): boolean => !estObjetQuete(id) && !estEchangeable(id);

/** Tous les objets de collection portés dans le Sac, échangeables et souvenirs (l'objet de quête à part). */
export const collectionDuSac = (e: EtatObjetsCollection): string[] => e.sac.filter((id) => !estObjetQuete(id));
/** Les objets échangeables du Sac, du plus ancien au plus récent : eux seuls occupent ses places. */
export const echangeablesDuSac = (e: EtatObjetsCollection): string[] => e.sac.filter(estEchangeable);
/** La collection souvenir portée dans le Sac (sa vitrine), du plus ancien au plus récent. */
export const souvenirsDuSac = (e: EtatObjetsCollection): string[] => e.sac.filter(estSouvenir);

/** Combien d'objets de collection en tout (Sac + coffre), objets de quête à part. */
export const totalCollection = (e: EtatObjetsCollection): number => e.sac.filter((id) => !estObjetQuete(id)).length + Object.values(e.coffre).reduce((t, n) => t + n, 0);
/** Le Sac est plein quand ses places (objets échangeables seulement) sont toutes prises. */
export const sacPlein = (e: EtatObjetsCollection, max: number = R.sac): boolean => echangeablesDuSac(e).length >= max;

/**
 * Met un objet dans le Sac. Un objet échangeable dans un Sac plein (`max` objets échangeables) : le plus ancien objet
 * échangeable part au coffre (`versCoffre`). Un souvenir ou un objet de quête ne prend pas de place, ne pousse rien
 * et ne va jamais tout seul au coffre.
 */
export function ajouterAuSac(e: EtatObjetsCollection, id: string, max: number = R.sac): { etat: EtatObjetsCollection; versCoffre: string[] } {
  const sac = [...e.sac], coffre = { ...e.coffre }, versCoffre: string[] = [];
  if (estEchangeable(id)) while (sac.filter(estEchangeable).length >= max) {
    const x = sac.splice(sac.findIndex(estEchangeable), 1)[0];
    coffre[x] = (coffre[x] ?? 0) + 1; versCoffre.push(x);
  }
  sac.push(id);
  return { etat: { ...e, sac, coffre }, versCoffre };
}

/** Retire un objet du Sac (le premier trouvé) ; rien s'il n'y est pas. */
export function retirerDuSac(e: EtatObjetsCollection, id: string): EtatObjetsCollection | null {
  const k = e.sac.indexOf(id);
  return k < 0 ? null : { ...e, sac: e.sac.filter((_, i) => i !== k), coffre: { ...e.coffre } };
}

/** Dépose au coffre tous les objets de collection du Sac (les objets de quête restent dans le Sac). */
export function toutDeposer(e: EtatObjetsCollection): EtatObjetsCollection {
  const coffre = { ...e.coffre };
  for (const x of e.sac) if (!estObjetQuete(x)) coffre[x] = (coffre[x] ?? 0) + 1;
  return { ...e, sac: e.sac.filter(estObjetQuete), coffre };
}

/** Reprend un objet du coffre-fort dans le Sac ; rien s'il n'y est pas, ou (objet échangeable) si le Sac est plein. Un souvenir se reprend toujours. */
export function reprendreDuCoffre(e: EtatObjetsCollection, id: string, max: number = R.sac): EtatObjetsCollection | null {
  if (!(e.coffre[id] > 0) || (estEchangeable(id) && sacPlein(e, max))) return null;
  const coffre = { ...e.coffre };
  if (--coffre[id] <= 0) delete coffre[id];
  return { ...e, sac: [...e.sac, id], coffre };
}

// Les petits objets cachés sur la carte (REGLES.collectionObjets.caches) : à ramasser une fois par semaine chacun
// (ils reviennent tous le lundi). `semaine` : le lundi de la semaine en cours (semaineDe, src/moteur/maman-coco.ts).
export const objetsCaches = (): readonly { id: string; lieu: string; x: number; z: number }[] => R.caches;
export const estObjetCache = (id: string): boolean => R.caches.some((c) => c.id === id);
const trouvesCetteSemaine = (e: EtatObjetsCollection | undefined, semaine: string): string[] => (e && e.semaine === semaine ? (e.trouves ?? []).filter(estObjetCache) : []);
/** Ceux à ne plus montrer : déjà ramassés cette semaine. */
export const cachesACacher = (e: EtatObjetsCollection | undefined, semaine: string): string[] => trouvesCetteSemaine(e, semaine);
/** Ramasser un objet caché : il rejoint le Sac (ou pousse le plus ancien au coffre), une fois par semaine. */
export function ramasserCache(e: EtatObjetsCollection, id: string, semaine: string): { etat: EtatObjetsCollection; versCoffre: string[] } | string {
  const deja = trouvesCetteSemaine(e, semaine);
  if (!estObjetCache(id) || deja.includes(id)) return 'Il n’y a rien à ramasser ici.';
  const r = ajouterAuSac(e, id);
  return { etat: { ...r.etat, trouves: [...deja, id], semaine }, versCoffre: r.versCoffre };
}

// Les cachettes de montagne réservées aux objets rares (Corentin, 10/12/2026 ; REGLES.collectionObjets.cachettesRares) :
// sur les sommets, à mi-pente de leurs sentiers, ou derrière eux. Pour l'instant, seulement des emplacements.
export const cachettesRares = (lieu?: string): readonly { lieu: string; sommet: string; endroit: 'sommet' | 'replat' | 'derriere'; x: number; z: number }[] =>
  (lieu ? R.cachettesRares.filter((c) => c.lieu === lieu) : R.cachettesRares);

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
