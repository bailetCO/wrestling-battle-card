// Le brocanteur (Corentin, 09/12/2026). Règles sans affichage ; chiffres et textes : REGLES.brocanteur.
// Un marchand ambulant : il change d'étal chaque semaine (un lieu ouvert au joueur, tiré au hasard de la semaine).
// Quand le Sac du joueur est plein d'objets de collection (REGLES.collectionObjets.sac), il les échange tous contre
// quatre objets de lutteur de niveau III, un par emplacement (maillot, tête, outil, chaussures). Seuls les objets
// de collection du Sac partent : le coffre-fort, l'objet de quête et les objets déjà trouvés ne changent pas.
import { REGLES } from './config';
import { creerHasard } from './hasard';
import { semaineDe } from './maman-coco';
import { EMPLACEMENTS, EMPLACEMENT_DE, OBJETS_CLASSIQUES, lireObjet } from './objets';
import { collectionDuSac, estObjetQuete, type EtatObjetsCollection } from './objets-collection';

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

/** Combien d'objets de collection il manque dans le Sac pour l'échange (0 : prêt). */
export const manqueAuSac = (e: EtatObjetsCollection): number => Math.max(0, REGLES.collectionObjets.sac - collectionDuSac(e).length);

/**
 * L'échange : tous les objets de collection du Sac contre un objet de niveau III par emplacement (tirés au hasard
 * parmi les objets classiques). Le Sac ne garde que l'objet de quête ; le coffre-fort ne bouge pas.
 */
export function echanger(e: EtatObjetsCollection, hasard: () => number): { etat: EtatObjetsCollection; objets: string[] } | string {
  if (manqueAuSac(e) > 0) return texteBrocanteur(e);
  const objets = EMPLACEMENTS.map((emp) => {
    const choix = OBJETS_CLASSIQUES.filter((id) => { const o = lireObjet(id); return !!o && o.niveau === B.niveau && EMPLACEMENT_DE[o.sorte] === emp; });
    return choix[Math.floor(hasard() * choix.length)];
  });
  return { etat: { ...e, sac: e.sac.filter(estObjetQuete), coffre: { ...e.coffre } }, objets };
}

/** Ce qu'il dit, selon le Sac. */
export function texteBrocanteur(e: EtatObjetsCollection): string {
  const m = manqueAuSac(e);
  if (!m) return B.textes.pret;
  return `${B.textes.bonjour} ${m === 1 ? B.textes.manqueUn : B.textes.manque.replace('{n}', String(m))}`;
}
