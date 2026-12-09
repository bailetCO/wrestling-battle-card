// La Maman de Coco (Corentin, 10/12/2026). Règles sans affichage ; chiffres et textes : REGLES.mamanCoco.
// Chaque jour, elle cherche un des 7 objets perdus de son fils : un objet différent chaque jour de la semaine (ordre
// mélangé chaque semaine), caché dans une de ses 4 cachettes, tirée au hasard du jour parmi celles des lieux ouverts
// au joueur. Le joueur le ramasse (il va dans le Sac), puis le lui rapporte : des pièces, et une copie de l'objet
// rejoint sa collection. Les 7 objets de la semaine rendus : un booster en plus.
import { REGLES } from './config';
import { creerHasard } from './hasard';
import { ajouterAuSac, retirerDuSac, type EtatObjetsCollection } from './objets-collection';

const M = REGLES.mamanCoco;
export type ObjetCoco = (typeof M.ordre)[number];
export interface Cachette { lieu: string; x: number; z: number }
/** `jour` : la quête du jour ; `objet`, `cachette` : ce qui est cherché, et où ; `etat` : cherché, trouvé (dans le
 * Sac), rendu ; `semaine` et `rendus` : les objets rendus cette semaine. */
export interface EtatMaman { jour: string; objet: ObjetCoco; cachette: number; etat: 'cherche' | 'trouve' | 'rendu'; semaine: string; rendus: ObjetCoco[]; bonus?: boolean }

const OBJETS = M.ordre as readonly ObjetCoco[];
export const cachettesDe = (o: ObjetCoco): readonly Cachette[] => M.objets[o].cachettes;
/** L'élément du monde d'une cachette : « coco-<objet>-<n° de cachette> ». */
export const idCachette = (o: ObjetCoco, k: number): string => `coco-${o}-${k}`;
export const toutesLesCachettes = (): { id: string; objet: ObjetCoco; k: number; c: Cachette }[] =>
  OBJETS.flatMap((o) => cachettesDe(o).map((c, k) => ({ id: idCachette(o, k), objet: o, k, c })));

// Le numéro d'un jour (graine du hasard) et sa semaine (lundi → dimanche).
const graine = (txt: string) => [...txt].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const date = (jour: string) => new Date(`${jour}T12:00:00Z`);
export function semaineDe(jour: string): string {
  const d = date(jour), lundi = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 86_400_000);
  return lundi.toISOString().slice(0, 10);
}
/** L'objet cherché ce jour-là : les 7 objets mélangés pour la semaine, un par jour (lundi = le premier). */
export function objetDuJour(jour: string): ObjetCoco {
  const h = creerHasard(graine(`maman-${semaineDe(jour)}`)), liste = [...OBJETS];
  for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
  return liste[(date(jour).getUTCDay() + 6) % 7];
}
/** La cachette du jour : au hasard du jour parmi celles des lieux ouverts (sinon parmi toutes). */
export function cachetteDuJour(jour: string, ouvert: (lieu: string) => boolean): number {
  const o = objetDuJour(jour), ks = cachettesDe(o).map((c, k) => (ouvert(c.lieu) ? k : -1)).filter((k) => k >= 0);
  const choix = ks.length ? ks : cachettesDe(o).map((_, k) => k);
  return choix[Math.floor(creerHasard(graine(`cachette-${jour}`))() * choix.length)];
}

/** Lecture d'une sauvegarde : rien de connu → rien (la quête du jour sera tirée). */
export function lireMaman(x: unknown): EtatMaman | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const o = x as Record<string, unknown>;
  if (typeof o.jour !== 'string' || !OBJETS.includes(o.objet as ObjetCoco) || typeof o.semaine !== 'string') return undefined;
  const k = typeof o.cachette === 'number' ? Math.floor(o.cachette) : 0;
  return {
    jour: o.jour, objet: o.objet as ObjetCoco, cachette: Math.max(0, Math.min(cachettesDe(o.objet as ObjetCoco).length - 1, k)),
    etat: o.etat === 'trouve' || o.etat === 'rendu' ? o.etat : 'cherche', semaine: o.semaine,
    rendus: Array.isArray(o.rendus) ? [...new Set(o.rendus.filter((v): v is ObjetCoco => OBJETS.includes(v as ObjetCoco)))] : [], bonus: o.bonus === true || undefined,
  };
}

/**
 * La quête du jour : la même toute la journée ; un nouveau jour en tire une nouvelle (un objet trouvé mais pas rendu
 * la veille reste à rendre : il est dans le Sac, la quête de la veille continue jusqu'à ce qu'il soit rendu).
 * Nouvelle semaine : les objets rendus repartent de zéro.
 */
export function queteMaman(e: EtatMaman | undefined, jour: string, ouvert: (lieu: string) => boolean): EtatMaman {
  if (e && (e.jour === jour || e.etat === 'trouve')) return e;
  const semaine = semaineDe(jour), memeSemaine = e?.semaine === semaine;
  return { jour, objet: objetDuJour(jour), cachette: cachetteDuJour(jour, ouvert), etat: 'cherche', semaine, rendus: memeSemaine ? e!.rendus : [], bonus: memeSemaine ? e!.bonus : undefined };
}

/** L'élément du monde à montrer (l'objet caché du jour) ; rien s'il est déjà trouvé ou rendu. */
export const cachetteVisible = (e: EtatMaman | undefined): string | null => (e?.etat === 'cherche' ? idCachette(e.objet, e.cachette) : null);
/** Les cachettes à ne pas montrer : toutes, sauf celle du jour (si l'objet n'est pas encore trouvé). */
export const cachettesACacher = (e: EtatMaman | undefined): string[] => toutesLesCachettes().map((x) => x.id).filter((id) => id !== cachetteVisible(e));
export const objetQuete = (o: ObjetCoco): string => `perdu:${o}`;

/** Ramasser l'objet du jour : il va dans le Sac (objet de quête). */
export function ramasser(e: EtatMaman, sac: EtatObjetsCollection, id: string): { maman: EtatMaman; sac: EtatObjetsCollection; versCoffre: string[] } | string {
  if (e.etat !== 'cherche' || cachetteVisible(e) !== id) return 'Il n’y a rien à ramasser ici.';
  const r = ajouterAuSac(sac, objetQuete(e.objet));
  return { maman: { ...e, etat: 'trouve' }, sac: r.etat, versCoffre: r.versCoffre };
}

/**
 * Rendre l'objet à la Maman de Coco : il quitte le Sac ; elle donne `pieces`, et une copie de l'objet (« coco-… »)
 * rejoint la collection (le Sac, ou le coffre s'il est plein). Les 7 de la semaine : `booster` (une seule fois).
 */
export function rendre(e: EtatMaman, sac: EtatObjetsCollection): { maman: EtatMaman; sac: EtatObjetsCollection; pieces: number; souvenir: string; versCoffre: string[]; booster: typeof M.semaine.booster | null } | string {
  if (e.etat !== 'trouve') return e.etat === 'rendu' ? M.textes.fait : M.textes.cherche;
  const sans = retirerDuSac(sac, objetQuete(e.objet));
  if (!sans) return M.textes.cherche;
  const souvenir = `coco-${e.objet}`, r = ajouterAuSac(sans, souvenir);
  const rendus = e.rendus.includes(e.objet) ? e.rendus : [...e.rendus, e.objet];
  const complet = rendus.length >= OBJETS.length && !e.bonus;
  return { maman: { ...e, etat: 'rendu', rendus, bonus: complet || e.bonus }, sac: r.etat, pieces: M.pieces, souvenir, versCoffre: r.versCoffre, booster: complet ? M.semaine.booster : null };
}

/** Ce qu'elle dit, selon l'état de la quête. */
export function texteMaman(e: EtatMaman): string {
  if (e.etat === 'rendu') return M.textes.fait;
  if (e.etat === 'trouve') return M.textes.trouve;
  return `${M.textes.bonjour} Aujourd’hui, il a perdu ${M.objets[e.objet].nom}. ${M.objets[e.objet].demande}`;
}
