// Le Tapis Libre dans le monde (D1, Corentin, 22/12/2026 : les combats principaux du monde passent au tapis). Règles seulement,
// sans affichage ; tous les chiffres : REGLES.combat3d.tapisLibre.monde.
// - Quels combats du monde se jouent sur le tapis (étape 1 : le seul combat de Cocoach au bunker ; les autres restent en combat BD).
// - Le petit avantage plafonné du niveau de Mon lutteur (réponse 2 a), dans ces combats seulement : ses atouts sur le tapis
//   (src/moteur/tapis-libre.ts : une attaque réussit selon l'attaque de l'un divisée par la défense de l'autre ; 1 : neutre).
// - La force de Cocoach au bunker, imposée par la mission : ses règles et son niveau du tapis.
import { REGLES } from './config';
import type { Atouts, Mode } from './tapis-libre';

/** Les réglages (REGLES.combat3d.tapisLibre.monde), avec des chiffres ouverts pour les essais. */
export interface ReglesTapisMonde {
  combats: readonly string[];
  folk: readonly string[];
  niveauParBD: Record<string, number>;
  revancheJamais: readonly string[];
  secours: string;
  coachSecours: string;
  modeleParPerso: Record<string, string>;
  monLutteur: { parNiveau: number; plafond: number };
  cocoach: { mode: Mode; epreuve: number; champion: number; gradeChampion: number };
  textes: { avantage: string; sansAvantage: string };
}
const W: ReglesTapisMonde = REGLES.combat3d.tapisLibre.monde;

/** Ce combat du monde (le nom de REGLES.combatBD.adversaires : 'cocoach'…) se joue-t-il sur le Tapis Libre ? */
export const surTapisMonde = (combat: string, R: ReglesTapisMonde = W): boolean => R.combats.includes(combat);
/** Le combat de ce gardien de pont se joue-t-il sur le tapis ? Pas celui qui fait choisir une carte de l'équipe (Cocoach, devant la
 *  Route des Nations) : ce choix n'aurait aucun effet sur le tapis, il reste en combat BD (réunion 6 de la nuit du 23/12/2026,
 *  règle de Corentin « Le plus prudent »). */
export const gardienSurTapis = (g: { equipe?: boolean }, R: ReglesTapisMonde = W): boolean => surTapisMonde('gardien', R) && !g.equipe;

/** L'avantage du niveau de Mon lutteur, en part (0,05 = +5 %) : +`parNiveau` par niveau au-dessus du 1, au plus `plafond`. */
export function avantageMonLutteur(niveau: number, R: ReglesTapisMonde = W): number {
  if (!Number.isFinite(niveau)) return 0;
  const brut = (Math.floor(niveau) - 1) * R.monLutteur.parNiveau;
  // Arrondi au millième : 20 × 0,005 donne exactement 0,1 (pas 0,10000000000000002).
  return Math.round(Math.min(R.monLutteur.plafond, Math.max(0, brut)) * 1000) / 1000;
}

/** Les atouts de Mon lutteur sur le tapis, dans un combat du monde : l'attaque et la défense montent ensemble. */
export function atoutsMonLutteur(niveau: number, R: ReglesTapisMonde = W): Atouts {
  const a = 1 + avantageMonLutteur(niveau, R);
  return { attaque: a, defense: a };
}

/** Un pourcentage à la française : 0,055 → « 5,5 ». */
const pourcent = (x: number): string => String(Math.round(x * 1000) / 10).replace('.', ',');

/** La phrase de la carte d'accueil du tapis : le niveau de Mon lutteur et ce qu'il lui donne. */
export function phraseAvantage(niveau: number, R: ReglesTapisMonde = W): string {
  const n = Number.isFinite(niveau) ? Math.max(1, Math.floor(niveau)) : 1, a = avantageMonLutteur(n, R);
  return (a > 0 ? R.textes.avantage.replace('{p}', pourcent(a)) : R.textes.sansAvantage.replace('{pas}', pourcent(R.monLutteur.parNiveau)).replace('{max}', pourcent(R.monLutteur.plafond)))
    .replace('{n}', String(n));
}

/** Cocoach au bunker : ses règles et son niveau du tapis (0 à 2), imposés par la mission (son grade : 3 = l'épreuve, 4 = le champion). */
export function reglageCocoachTapis(grade: number, R: ReglesTapisMonde = W): { mode: Mode; niveau: number } {
  return { mode: R.cocoach.mode, niveau: grade >= R.cocoach.gradeChampion ? R.cocoach.champion : R.cocoach.epreuve };
}

// ---------- Étape 2 : les grands adversaires du monde ----------
/** Les règles d'un combat du monde sur le tapis : Folkstyle aux USA (arènes de New York, duels des missions), lutte libre ailleurs. */
export const modeTapisMonde = (combat: string, R: ReglesTapisMonde = W): Mode => (R.folk.includes(combat) ? 'folk' : 'libre');

/** Le niveau du tapis (0 à 2) d'un adversaire du monde, d'après le niveau de l'ordinateur de son combat BD (inconnu : le milieu). */
export function niveauTapisDeBD(niveau: string | null | undefined, R: ReglesTapisMonde = W): number {
  const n = niveau != null ? R.niveauParBD[niveau] : undefined;
  return n === undefined ? 1 : Math.max(0, Math.min(2, n));
}

/** Pas de revanche du tout (même perdu) : un combat par jour ou par semaine (Toto, Île des Lutteurs), comme le combat BD. */
export const revancheTapisMonde = (combat: string, R: ReglesTapisMonde = W): 'defaite' | 'jamais' => (R.revancheJamais.includes(combat) ? 'jamais' : 'defaite');

/**
 * Le modèle 3D de l'adversaire sur le tapis : celui de son personnage du monde (`prevu`, voir modelePrevu), s'il est rangé dans
 * le jeu et détaillé (`detailles`) ; sinon le lutteur générique. Les modèles allégés (Tengiz, Pedro) sont articulés eux aussi : les
 * allumer est un choix de Corentin (docs/monde-ouvert/modeles-3d-adversaires.md).
 */
export function modeleAdversaireTapis(prevu: string | null, ranges: readonly string[], detailles: readonly string[], R: ReglesTapisMonde = W): string {
  return prevu && ranges.includes(prevu) && detailles.includes(prevu) ? prevu : R.secours;
}
/** Le modèle prévu sur le tapis pour un personnage : celui des mêmes personnes sous un autre nom (Enzo, Cocoach à New York), sinon
 *  celui du monde (`duMonde`, voir modelePrevu). */
export const modelePrevuTapis = (perso: string | null, duMonde: (id: string) => string | null, R: ReglesTapisMonde = W): string | null =>
  perso ? R.modeleParPerso[perso] ?? duMonde(perso) : null;
/** Le coach du bord du tapis : Cocoach, sauf quand c'est lui l'adversaire (alors un autre coach). */
export const coachTapisMonde = (adversaire: string, R: ReglesTapisMonde = W): string => (adversaire === 'cocoach' ? R.coachSecours : 'cocoach');
