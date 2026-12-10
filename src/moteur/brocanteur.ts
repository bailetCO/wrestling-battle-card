// Le brocanteur (Corentin, 09/12/2026). Règles sans affichage ; chiffres et textes : REGLES.brocanteur.
// Un marchand ambulant : il change d'étal chaque semaine (un lieu ouvert au joueur, tiré au hasard de la semaine).
// L'échange (Corentin, QCM du 10/12/2026) : Ludo ne prend que les objets rares d'Exploration et de Combats
// (REGLES.brocanteur.accepte), REGLES.brocanteur.parCategorie de chaque, que le joueur choisit dans son Sac ou dans
// son coffre-fort (Ludo puise aussi dans le coffre : le joueur n'a pas à y reprendre ses objets). Seuls
// les objets choisis partent, contre quatre objets de lutteur de niveau III, un par emplacement (maillot, tête,
// outil, chaussures). Les souvenirs (Quêtes des personnages, Événements), les autres objets du Sac, le coffre-fort,
// l'objet de quête et les objets déjà trouvés ne changent pas.
import { REGLES } from './config';
import { creerHasard } from './hasard';
import { semaineDe } from './maman-coco';
import { EMPLACEMENTS, EMPLACEMENT_DE, OBJETS_CLASSIQUES, lireObjet } from './objets';
import { categorieObjetRare, echangeablesDuSac, estEchangeable, type EtatObjetsCollection } from './objets-collection';

const B = REGLES.brocanteur;
export interface Etal { lieu: string; x: number; z: number }
/** L'élément du monde d'un étal : « brocanteur-<n°> ». */
export const idEtal = (k: number): string => `${B.perso}-${k}`;
export const tousLesEtals = (): { id: string; k: number; e: Etal }[] => B.etals.map((e, k) => ({ id: idEtal(k), k, e }));
export const estEtal = (id: string): boolean => id.startsWith(`${B.perso}-`);

const graine = (txt: string) => [...txt].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** L'étal de la semaine : au hasard de la semaine parmi ceux des lieux ouverts au joueur (sinon parmi tous). */
export function etalDeLaSemaine(jour: string, ouvert: (lieu: string) => boolean): number {
  const ks = B.etals.map((e, k) => (ouvert(e.lieu) ? k : -1)).filter((k) => k >= 0);
  const choix = ks.length ? ks : B.etals.map((_, k) => k);
  return choix[Math.floor(creerHasard(graine(`brocanteur-${semaineDe(jour)}`))() * choix.length)];
}
/** Les étals à ne pas montrer : tous, sauf celui de la semaine. */
export const etalsACacher = (jour: string, ouvert: (lieu: string) => boolean): string[] => {
  const k = etalDeLaSemaine(jour, ouvert);
  return tousLesEtals().filter((x) => x.k !== k).map((x) => x.id);
};

const R = REGLES.collectionObjets;
const nomCategorie = (id: string): string => R.categories.find((c) => c.id === id)?.nom ?? id;
/** « d’Exploration », « de Combats ». */
const de = (nom: string): string => (/^[aeiouyéèêàh]/i.test(nom) ? `d’${nom}` : `de ${nom}`);
const remplir = (txt: string, v: Record<string, string | number> = {}): string =>
  Object.entries({ n: B.parCategorie, total: totalEchange(), ...v }).reduce((t, [k, x]) => t.split(`{${k}}`).join(String(x)), txt);

/** Combien d'objets Ludo demande en tout (4 d'Exploration + 4 de Combats = 8). */
export const totalEchange = (): number => B.accepte.length * B.parCategorie;

/** Un objet que Ludo peut prendre : son nom de code, d'où il vient, et sa place dans le Sac (`k`, objets du Sac seulement). */
export interface LotEchange { id: string; du: 'sac' | 'coffre'; k?: number }
/** Un objet choisi pour l'échange. Un simple nom de code : pris dans le Sac s'il y est, sinon dans le coffre-fort. */
export type ChoixEchange = string | { id: string; du: 'sac' | 'coffre' };

/**
 * Tout ce que Ludo peut prendre (Corentin, QCM du 10/12/2026 : « Ludo puise aussi dans le coffre-fort ») : les objets
 * échangeables du Sac (du plus ancien au plus récent), puis ceux du coffre-fort (au plus le nombre demandé par
 * catégorie pour chaque sorte : en montrer davantage ne servirait à rien). Les souvenirs n'en font jamais partie.
 */
export function lotsEchange(e: EtatObjetsCollection): LotEchange[] {
  const sac: LotEchange[] = e.sac.map((id, k) => ({ id, du: 'sac' as const, k })).filter((x) => estEchangeable(x.id));
  const coffre: LotEchange[] = Object.entries(e.coffre).filter(([id, n]) => estEchangeable(id) && n > 0)
    .flatMap(([id, n]) => Array.from({ length: Math.min(n, B.parCategorie) }, () => ({ id, du: 'coffre' as const })));
  return [...sac, ...coffre];
}

export interface CompteEchange { id: string; nom: string; ou: string; objets: string[]; auCoffre: number; faut: number; manque: number }
/**
 * Pour chaque catégorie que Ludo accepte : les objets qu'il peut prendre, Sac puis coffre-fort (`auCoffre` : combien
 * viennent du coffre), combien il en faut, combien il en manque.
 */
export function compteEchange(e: EtatObjetsCollection): CompteEchange[] {
  const sac = echangeablesDuSac(e);
  const coffre = Object.entries(e.coffre).filter(([id, n]) => estEchangeable(id) && n > 0).flatMap(([id, n]) => Array.from({ length: n }, () => id));
  return B.accepte.map((id) => {
    const auSac = sac.filter((x) => categorieObjetRare(x) === id), auCoffre = coffre.filter((x) => categorieObjetRare(x) === id);
    const objets = [...auSac, ...auCoffre];
    return { id, nom: nomCategorie(id), ou: R.categories.find((c) => c.id === id)?.ou ?? '', objets, auCoffre: auCoffre.length, faut: B.parCategorie, manque: Math.max(0, B.parCategorie - objets.length) };
  });
}
/** Combien d'objets il manque en tout (Sac et coffre-fort réunis) pour l'échange, toutes catégories acceptées réunies (0 : prêt). */
export const manqueAuSac = (e: EtatObjetsCollection): number => compteEchange(e).reduce((t, c) => t + c.manque, 0);
/** La progression écrite, Sac et coffre-fort réunis : « Exploration 3 / 4 · Combats 1 / 4 ». */
export const progressionEchange = (e: EtatObjetsCollection): string => compteEchange(e).map((c) => `${c.nom} ${Math.min(c.objets.length, c.faut)} / ${c.faut}`).join(' · ');
/** Ce qu'il manque, en mots : « 1 objet d’Exploration et 3 de Combats » (vide : rien ne manque). */
export function manqueEnMots(e: EtatObjetsCollection): string {
  const m = compteEchange(e).filter((c) => c.manque > 0);
  return m.map((c, i) => `${c.manque}${i ? '' : ` objet${c.manque > 1 ? 's' : ''}`} ${de(c.nom)}`).join(' et ');
}

/**
 * D'où vient chaque objet d'un choix : l'endroit demandé, ou, pour un simple nom de code, le Sac s'il y est, sinon le
 * coffre-fort. null : un objet manque à l'endroit voulu (deux fois le même objet : il en faut deux), ou n'est pas échangeable.
 */
export function provenanceChoix(e: EtatObjetsCollection, choix: readonly ChoixEchange[]): { id: string; du: 'sac' | 'coffre' }[] | null {
  const sac = [...echangeablesDuSac(e)], coffre: Record<string, number> = { ...e.coffre };
  const prendre = (id: string, du: 'sac' | 'coffre'): boolean => {
    if (!estEchangeable(id)) return false;
    if (du === 'sac') { const k = sac.indexOf(id); if (k < 0) return false; sac.splice(k, 1); return true; }
    if (!(coffre[id] > 0)) return false;
    coffre[id]--; return true;
  };
  const r: ({ id: string; du: 'sac' | 'coffre' } | null)[] = choix.map(() => null);
  // D'abord les objets dont l'endroit est dit, puis les simples noms (Sac d'abord, coffre ensuite).
  for (const [i, c] of choix.entries()) if (typeof c !== 'string') { if (!prendre(c.id, c.du)) return null; r[i] = { id: c.id, du: c.du }; }
  for (const [i, c] of choix.entries()) if (typeof c === 'string') { const du = prendre(c, 'sac') ? 'sac' : prendre(c, 'coffre') ? 'coffre' : null; if (!du) return null; r[i] = { id: c, du }; }
  return r as { id: string; du: 'sac' | 'coffre' }[];
}

/**
 * Un choix est bon quand il compte exactement le nombre demandé d'objets de chaque catégorie acceptée, tous pris
 * dans le Sac ou dans le coffre-fort (deux fois le même objet : il en faut deux), et rien d'autre.
 */
export function choixValide(e: EtatObjetsCollection, choix: readonly ChoixEchange[]): boolean {
  if (choix.length !== totalEchange()) return false;
  const p = provenanceChoix(e, choix);
  return !!p && B.accepte.every((cat) => p.filter((x) => categorieObjetRare(x.id) === cat).length === B.parCategorie);
}

/**
 * « Choisir pour moi » : dans chaque catégorie, d'abord les objets du coffre-fort (ils ne servent à rien d'autre),
 * puis les doubles du Sac (on garde l'exemplaire le plus récent de chaque sorte), puis les plus anciens du Sac.
 * Rend les places dans `lotsEchange(e)` des objets proposés (au plus le nombre demandé par catégorie ; moins s'il
 * n'y en a pas assez).
 */
export function choisirPourMoi(e: EtatObjetsCollection): number[] {
  const lots = lotsEchange(e).map((x, n) => ({ ...x, n })), places: number[] = [];
  for (const cat of B.accepte) {
    const ici = lots.filter((x) => categorieObjetRare(x.id) === cat);
    const coffre = ici.filter((x) => x.du === 'coffre'), sac = ici.filter((x) => x.du === 'sac');
    const doubles = sac.filter((x) => sac.some((y) => y.id === x.id && y.n > x.n));
    const autres = sac.filter((x) => !doubles.includes(x));
    places.push(...[...coffre, ...doubles, ...autres].slice(0, B.parCategorie).map((x) => x.n));
  }
  return places.sort((a, b) => a - b);
}

/**
 * L'échange : les objets choisis (4 d'Exploration et 4 de Combats, pris dans le Sac ou dans le coffre-fort) contre un
 * objet de niveau III par emplacement (tirés au hasard parmi les objets classiques). Seuls les objets choisis partent :
 * du Sac s'ils y ont été choisis (le plus ancien exemplaire), sinon du coffre-fort. Tout le reste (autres objets,
 * souvenirs du Sac et du coffre, objet de quête) ne bouge pas. Choix refusé : la phrase de Ludo.
 */
export function echanger(e: EtatObjetsCollection, choix: readonly ChoixEchange[], hasard: () => number): { etat: EtatObjetsCollection; objets: string[] } | string {
  if (manqueAuSac(e) > 0) return texteBrocanteur(e);
  const p = choixValide(e, choix) ? provenanceChoix(e, choix) : null;
  if (!p) return remplir(B.textes.refus);
  const sac = [...e.sac], coffre = { ...e.coffre };
  for (const x of p) {
    if (x.du === 'sac') sac.splice(sac.indexOf(x.id), 1);
    else if (--coffre[x.id] <= 0) delete coffre[x.id];
  }
  const objets = EMPLACEMENTS.map((emp) => {
    const possibles = OBJETS_CLASSIQUES.filter((id) => { const o = lireObjet(id); return !!o && o.niveau === B.niveau && EMPLACEMENT_DE[o.sorte] === emp; });
    return possibles[Math.floor(hasard() * possibles.length)];
  });
  return { etat: { ...e, sac, coffre }, objets };
}

/** Un texte de Ludo (REGLES.brocanteur.textes), ses chiffres remplis. */
export const texteLudo = (cle: keyof typeof B.textes, v: Record<string, string | number> = {}): string => remplir(B.textes[cle], v);

/** Ce qu'il dit, selon le Sac : ce qu'il prend, et ce qu'il manque par catégorie (ou : prêt). */
export function texteBrocanteur(e: EtatObjetsCollection): string {
  if (!manqueAuSac(e)) return remplir(B.textes.pret);
  return `${B.textes.bonjour} ${remplir(B.textes.regle)} ${remplir(B.textes.manque, { manque: manqueEnMots(e) })}`;
}

/**
 * Le tuyau de Ludo : ce qu'il ne prend pas et pourquoi (les souvenirs), puis où chercher la catégorie la plus en
 * retard (à égalité : la première), avec ce qu'il en manque. Rien ne manque : il invite à choisir.
 */
export function tuyauBrocanteur(e: EtatObjetsCollection): string {
  const retard = compteEchange(e).reduce((a, c) => (c.manque > a.manque ? c : a));
  if (!retard.manque) return `${B.textes.tuyauRefus} ${remplir(B.textes.tuyauPret)}`;
  return `${B.textes.tuyauRefus} ${remplir(B.textes.tuyauManque, { manque: `${retard.manque} objet${retard.manque > 1 ? 's' : ''} ${de(retard.nom)}`, ou: retard.ou })}`;
}
