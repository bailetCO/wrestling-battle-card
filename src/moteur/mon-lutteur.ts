// « Mon lutteur » dans le monde ouvert (Corentin, 10/12/2026). Règles sans affichage.
// Dans le monde, le personnage du joueur n'a pas de rareté : son NIVEAU fait sa puissance.
// - Il gagne de l'expérience : combat du monde qu'il lutte lui-même (gagné ou perdu), quête du jour, quête d'un
//   personnage, île finie (son pont est libre).
// - L'expérience donne des niveaux (1 à `niveauMax`) : il en faut un peu plus à chaque niveau.
// - Chaque niveau gagné donne des points, chaque île finie aussi ; le joueur les place lui-même sur la Force, la
//   Récupération ou l'Endurance, sans dépasser le plafond de chaque chiffre. Il n'y a pas assez de points pour tout
//   mettre au plafond : il choisit son style. Il peut reprendre tous ses points et les replacer quand il veut (`reprise`).
// - Ses chiffres dans le monde : ceux du niveau 1 + les gains de ses points (`pas` : tant de points pour tel gain). Ils ne dépendent ni de sa rareté ni de ses fusions.
// Hors du monde, rien ne change (carte Personnage, src/page/personnage.ts).
// L'expérience des îles n'est pas stockée : elle se déduit des ponts ouverts (une vieille sauvegarde en profite, et
// une île ne peut jamais compter deux fois). Tous les chiffres viennent de REGLES.monLutteur (config.ts).
import { REGLES } from './config';
import { pontLibre, type EtatPonts } from './ponts';

export type ReglesMonLutteur = typeof REGLES.monLutteur;
const M = REGLES.monLutteur;

export const STATS_LUTTEUR = ['force', 'recuperation', 'endurance'] as const;
export type StatLutteur = (typeof STATS_LUTTEUR)[number];
export type PointsLutteur = Record<StatLutteur, number>;
export type SourceExperience = Exclude<keyof ReglesMonLutteur['experience'], 'ileFinie'>;

/**
 * `xp` : l'expérience gagnée en combat et en quêtes (celle des îles se déduit des ponts) ; `points` : les points
 * placés et validés ; `annonce` : le dernier niveau annoncé au joueur (la fenêtre « Niveau ! » ne revient pas).
 */
export interface EtatMonLutteur { xp: number; points: PointsLutteur; annonce: number }
export const monLutteurNeuf = (): EtatMonLutteur => ({ xp: 0, points: { force: 0, recuperation: 0, endurance: 0 }, annonce: 1 });

const entier = (v: unknown, max: number): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);

/** Les îles finies : leur pont est libre (tous ses gardiens battus). */
export const ilesFinies = (ponts: EtatPonts | undefined, R: ReglesMonLutteur = M): number => R.iles.filter((p) => pontLibre(ponts, p)).length;

/** L'expérience qu'il faut pour passer du niveau `n` au niveau `n + 1` (0 au dernier niveau). */
export const experiencePourNiveau = (n: number, R: ReglesMonLutteur = M): number =>
  (n < 1 || n >= R.niveauMax ? 0 : R.courbe.premier + R.courbe.pas * (Math.floor(n) - 1));

/** Toute l'expérience qu'il faut, depuis zéro, pour atteindre le niveau `n`. */
export function experiencePourAtteindre(n: number, R: ReglesMonLutteur = M): number {
  let t = 0;
  for (let k = 1; k < Math.min(n, R.niveauMax); k++) t += experiencePourNiveau(k, R);
  return t;
}

/** Toute son expérience : combats et quêtes, plus celle des îles finies. */
export const experienceTotale = (e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): number =>
  (e?.xp ?? 0) + Math.max(0, iles) * R.experience.ileFinie;

/** Où il en est : son niveau, l'expérience faite dans ce niveau et celle qu'il faut pour le suivant (0 au maximum). */
export function progression(e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): { niveau: number; fait: number; aFaire: number; max: boolean } {
  let reste = experienceTotale(e, iles, R), niveau = 1;
  while (niveau < R.niveauMax && reste >= experiencePourNiveau(niveau, R)) { reste -= experiencePourNiveau(niveau, R); niveau++; }
  const max = niveau >= R.niveauMax;
  return { niveau, fait: max ? 0 : reste, aFaire: experiencePourNiveau(niveau, R), max };
}
export const niveauLutteur = (e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): number => progression(e, iles, R).niveau;

/** Le plus de points qu'un chiffre peut recevoir avant son plafond. */
export const pointsMaxSur = (stat: StatLutteur, R: ReglesMonLutteur = M): number =>
  Math.max(0, Math.round((R.plafonds[stat] - R.depart[stat]) / R.pas[stat].gain)) * R.pas[stat].points;

/** Les points déjà posés vers le prochain gain de ce chiffre (0 : rien d'entamé), sur les points qu'il faut. */
export const versProchainGain = (stat: StatLutteur, points: number, R: ReglesMonLutteur = M): { faits: number; sur: number } =>
  ({ faits: Math.min(points, pointsMaxSur(stat, R)) % R.pas[stat].points, sur: R.pas[stat].points });

const somme = (p: PointsLutteur): number => STATS_LUTTEUR.reduce((t, s) => t + p[s], 0);

/** Tous les points reçus : ceux des niveaux gagnés, plus ceux des îles finies. */
export const pointsGagnes = (e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): number =>
  (niveauLutteur(e, iles, R) - 1) * R.pointsParNiveau + Math.max(0, iles) * R.pointsParIle;

/** Les points qu'il lui reste à placer (jamais plus que ce que les plafonds laissent encore placer). */
export function pointsAPlacer(e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): number {
  const places = e?.points ?? monLutteurNeuf().points;
  const libre = STATS_LUTTEUR.reduce((t, s) => t + Math.max(0, pointsMaxSur(s, R) - places[s]), 0);
  return Math.max(0, Math.min(libre, pointsGagnes(e, iles, R) - somme(places)));
}

/**
 * Ses chiffres avec ces points placés : ceux du niveau 1, plus un gain chaque fois que le nombre de points du pas est
 * atteint (des points entamés ne comptent pas encore), jamais au-dessus du plafond.
 */
export function statsAvec(points: PointsLutteur, R: ReglesMonLutteur = M): { force: number; recuperation: number; endurance: number } {
  const v = (s: StatLutteur) => Math.min(R.plafonds[s], R.depart[s] + Math.floor(Math.min(points[s], pointsMaxSur(s, R)) / R.pas[s].points) * R.pas[s].gain);
  return { force: Math.round(v('force')), recuperation: Math.round(v('recuperation') * 100) / 100, endurance: Math.round(v('endurance')) };
}
/** Ses chiffres dans le monde. */
export const statsMonLutteur = (e: EtatMonLutteur | undefined, R: ReglesMonLutteur = M) => statsAvec(e?.points ?? monLutteurNeuf().points, R);

/** Ce répartition est-elle permise ? null si oui, sinon la raison. `ajout` : les points à placer en plus. */
export function refusPoints(e: EtatMonLutteur | undefined, iles: number, ajout: PointsLutteur, R: ReglesMonLutteur = M): string | null {
  const places = e?.points ?? monLutteurNeuf().points;
  if (STATS_LUTTEUR.some((s) => !Number.isInteger(ajout[s]) || ajout[s] < 0)) return 'Répartition impossible.';
  if (somme(ajout) === 0) return 'Place au moins un point.';
  if (somme(ajout) > pointsAPlacer(e, iles, R)) return 'Tu n’as pas assez de points.';
  const trop = STATS_LUTTEUR.find((s) => places[s] + ajout[s] > pointsMaxSur(s, R));
  if (trop) return `${R.noms[trop]} : le plafond est atteint.`;
  return null;
}

/** Place et valide des points. Rend le nouvel état, ou la raison du refus. Les points validés restent placés. */
export function placerPoints(e: EtatMonLutteur | undefined, iles: number, ajout: PointsLutteur, R: ReglesMonLutteur = M): { etat: EtatMonLutteur; refus: string | null } {
  const s = e ?? monLutteurNeuf();
  const refus = refusPoints(s, iles, ajout, R);
  if (refus) return { etat: s, refus };
  const points = { ...s.points };
  for (const k of STATS_LUTTEUR) points[k] += ajout[k];
  return { etat: { ...s, points }, refus: null };
}

/** Reprendre tous ses points (seulement si `reprise` est permis). */
export function reprendrePoints(e: EtatMonLutteur | undefined, R: ReglesMonLutteur = M): { etat: EtatMonLutteur; refus: string | null } {
  const s = e ?? monLutteurNeuf();
  if (!R.reprise) return { etat: s, refus: 'Les points validés restent placés.' };
  return { etat: { ...s, points: monLutteurNeuf().points }, refus: null };
}

/** Il gagne de l'expérience. Rend le nouvel état, ce qu'il a gagné, et les niveaux passés. */
export function gagnerExperience(e: EtatMonLutteur | undefined, source: SourceExperience, iles = 0, R: ReglesMonLutteur = M): { etat: EtatMonLutteur; gain: number; avant: number; apres: number } {
  const s = e ?? monLutteurNeuf();
  const avant = niveauLutteur(s, iles, R);
  // Au niveau maximum, l'expérience ne monte plus.
  const gain = avant >= R.niveauMax ? 0 : Math.max(0, Math.floor(R.experience[source] ?? 0));
  const etat = gain ? { ...s, xp: s.xp + gain } : s;
  return { etat, gain, avant, apres: niveauLutteur(etat, iles, R) };
}

/**
 * Il gagne une quantité d'expérience donnée (cartes à niveaux, 10/12/2026 : sa part d'un combat du monde, qu'il ait
 * lutté ou regardé du bord du tapis). Rien au niveau maximum.
 */
export function ajouterExperience(e: EtatMonLutteur | undefined, quantite: number, iles = 0, R: ReglesMonLutteur = M): { etat: EtatMonLutteur; gain: number; avant: number; apres: number } {
  const s = e ?? monLutteurNeuf();
  const avant = niveauLutteur(s, iles, R);
  const gain = avant >= R.niveauMax ? 0 : Math.max(0, Math.floor(quantite));
  const etat = gain ? { ...s, xp: s.xp + gain } : s;
  return { etat, gain, avant, apres: niveauLutteur(etat, iles, R) };
}

/** Un niveau (ou plusieurs) reste-t-il à annoncer ? Rend ce niveau, sinon null. */
export const niveauAAnnoncer = (e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): number | null => {
  const n = niveauLutteur(e, iles, R);
  return n > Math.max(1, e?.annonce ?? 1) ? n : null;
};
/** Le niveau est annoncé : la fenêtre ne revient pas. */
export const noterAnnonce = (e: EtatMonLutteur | undefined, iles = 0, R: ReglesMonLutteur = M): EtatMonLutteur => ({ ...(e ?? monLutteurNeuf()), annonce: niveauLutteur(e, iles, R) });

/** Les galons de son cadre : un de plus tous les `galonTousLes` niveaux. */
export const galons = (niveau: number, R: ReglesMonLutteur = M): number => Math.floor(Math.max(0, niveau) / R.galonTousLes);

/**
 * Lecture d'une sauvegarde : valeurs sûres. Une vieille sauvegarde (rien) : niveau 1, aucun point. Des points au-delà
 * du plafond ou de ce que le niveau donne sont ramenés à ce qui est permis (dans l'ordre Force, Récupération,
 * Endurance). Ce que cette version ne connaît pas dans l'état est gardé tel quel.
 */
export function lireMonLutteur(x: unknown, iles = 0, R: ReglesMonLutteur = M): EtatMonLutteur {
  const b = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const p = (b.points && typeof b.points === 'object' ? b.points : {}) as Record<string, unknown>;
  const e: EtatMonLutteur = { ...(b as object), xp: entier(b.xp, experiencePourAtteindre(R.niveauMax, R)), points: { force: 0, recuperation: 0, endurance: 0 }, annonce: 1 };
  let reste = pointsGagnes(e, iles, R);
  for (const s of STATS_LUTTEUR) {
    e.points[s] = Math.min(entier(p[s], pointsMaxSur(s, R)), reste);
    reste -= e.points[s];
  }
  e.annonce = Math.max(1, Math.min(niveauLutteur(e, iles, R), entier(b.annonce, R.niveauMax)));
  return e;
}
