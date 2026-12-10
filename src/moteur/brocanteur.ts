// Le brocanteur (Corentin, 09/12/2026). Règles sans affichage ; chiffres et textes : REGLES.brocanteur.
// Un marchand ambulant : il change d'étal chaque semaine (un lieu ouvert au joueur, tiré au hasard de la semaine).
// L'échange (Corentin, QCM du 10/12/2026) : Ludo ne prend que les objets rares d'Exploration et de Combats
// (REGLES.brocanteur.accepte), REGLES.brocanteur.parCategorie de chaque, que le joueur choisit dans son Sac. Seuls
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

export interface CompteEchange { id: string; nom: string; ou: string; objets: string[]; faut: number; manque: number }
/** Pour chaque catégorie que Ludo accepte : les objets du Sac (du plus ancien au plus récent), combien il en faut, combien il en manque. */
export function compteEchange(e: EtatObjetsCollection): CompteEchange[] {
  const sac = echangeablesDuSac(e);
  return B.accepte.map((id) => {
    const objets = sac.filter((x) => categorieObjetRare(x) === id);
    return { id, nom: nomCategorie(id), ou: R.categories.find((c) => c.id === id)?.ou ?? '', objets, faut: B.parCategorie, manque: Math.max(0, B.parCategorie - objets.length) };
  });
}
/** Combien d'objets il manque en tout dans le Sac pour l'échange, toutes catégories acceptées réunies (0 : prêt). */
export const manqueAuSac = (e: EtatObjetsCollection): number => compteEchange(e).reduce((t, c) => t + c.manque, 0);
/** La progression écrite : « Exploration 3 / 4 · Combats 1 / 4 ». */
export const progressionEchange = (e: EtatObjetsCollection): string => compteEchange(e).map((c) => `${c.nom} ${Math.min(c.objets.length, c.faut)} / ${c.faut}`).join(' · ');
/** Ce qu'il manque, en mots : « 1 objet d’Exploration et 3 de Combats » (vide : rien ne manque). */
export function manqueEnMots(e: EtatObjetsCollection): string {
  const m = compteEchange(e).filter((c) => c.manque > 0);
  return m.map((c, i) => `${c.manque}${i ? '' : ` objet${c.manque > 1 ? 's' : ''}`} ${de(c.nom)}`).join(' et ');
}

/**
 * Un choix est bon quand il compte exactement le nombre demandé d'objets de chaque catégorie acceptée, tous pris
 * dans le Sac (deux fois le même objet : il en faut deux dans le Sac), et rien d'autre.
 */
export function choixValide(e: EtatObjetsCollection, choix: readonly string[]): boolean {
  if (choix.length !== totalEchange()) return false;
  const reste = [...echangeablesDuSac(e)];
  for (const id of choix) { const k = reste.indexOf(id); if (k < 0) return false; reste.splice(k, 1); }
  return B.accepte.every((cat) => choix.filter((id) => categorieObjetRare(id) === cat).length === B.parCategorie);
}

/**
 * « Choisir pour moi » : dans chaque catégorie, d'abord les doubles (on garde l'exemplaire le plus récent de chaque
 * sorte), puis les plus anciens. Rend les places dans `e.sac` des objets proposés (au plus le nombre demandé par
 * catégorie ; moins si le Sac n'en a pas assez).
 */
export function choisirPourMoi(e: EtatObjetsCollection): number[] {
  const places: number[] = [];
  for (const cat of B.accepte) {
    const ici = e.sac.map((id, k) => ({ id, k })).filter((x) => estEchangeable(x.id) && categorieObjetRare(x.id) === cat);
    const doubles = ici.filter((x) => ici.some((y) => y.id === x.id && y.k > x.k));
    const autres = ici.filter((x) => !doubles.includes(x));
    places.push(...[...doubles, ...autres].slice(0, B.parCategorie).map((x) => x.k));
  }
  return places.sort((a, b) => a - b);
}

/**
 * L'échange : les objets choisis (4 d'Exploration et 4 de Combats, pris dans le Sac) contre un objet de niveau III
 * par emplacement (tirés au hasard parmi les objets classiques). Seuls les objets choisis quittent le Sac (le plus
 * ancien exemplaire de chacun) ; tout le reste (autres objets, souvenirs, objet de quête, coffre-fort) ne bouge pas.
 * Choix refusé : la phrase de Ludo.
 */
export function echanger(e: EtatObjetsCollection, choix: readonly string[], hasard: () => number): { etat: EtatObjetsCollection; objets: string[] } | string {
  if (manqueAuSac(e) > 0) return texteBrocanteur(e);
  if (!choixValide(e, choix)) return remplir(B.textes.refus);
  const sac = [...e.sac];
  for (const id of choix) sac.splice(sac.indexOf(id), 1);
  const objets = EMPLACEMENTS.map((emp) => {
    const possibles = OBJETS_CLASSIQUES.filter((id) => { const o = lireObjet(id); return !!o && o.niveau === B.niveau && EMPLACEMENT_DE[o.sorte] === emp; });
    return possibles[Math.floor(hasard() * possibles.length)];
  });
  return { etat: { ...e, sac, coffre: { ...e.coffre } }, objets };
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
