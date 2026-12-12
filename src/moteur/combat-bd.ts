// Le combat « BD à glisser » du monde ouvert (Corentin, 11/12/2026) : ce qui ne dépend pas de l'affichage.
// Les règles du combat restent celles du combat de cartes (src/moteur/combat.ts, jouerTour) : ici, seulement le geste
// (glisser la case vers une famille), le thème d'habillage selon le lieu, et la « case » qui raconte un tour joué.
// Les chiffres et les textes : REGLES.combatBD (src/moteur/config.ts).

import { aPreparer, actionsDe, coutDuTour, comboPossible, estGrosseAttaque, estInterdite, toursDeRecharge, zoneEndurance } from './combat';
import { REGLES } from './config';
import type { Choix, EtatCombat, IdAction, Joueur } from './types';

const B = REGLES.combatBD;
export type FamilleBD = 'attaque' | 'defense' | 'feinte' | 'contre';
export type DirectionBD = 'haut' | 'bas' | 'gauche' | 'droite';

/** La direction qui choisit chaque famille (la même partout : le geste ne change pas d'un lieu à l'autre). */
export const directionDeFamille = (f: FamilleBD): DirectionBD => B.directions[f];
/** La famille choisie par un glissé de (dx, dy) pixels (y vers le bas). Trop court : null. */
export function familleDuGlisse(dx: number, dy: number): FamilleBD | null {
  if (Math.hypot(dx, dy) < B.glisseMinPx) return null;
  const d: DirectionBD = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'droite' : 'gauche') : dy > 0 ? 'bas' : 'haut';
  return (Object.keys(B.directions) as FamilleBD[]).find((f) => B.directions[f] === d) ?? null;
}

export type CadreBD = 'salle' | 'arene' | 'dehors';
/** L'habillage du combat : celui du lieu s'il en a un, sinon celui du cadre (arène, dehors…), sinon celui du jeu. */
export function themeCombatBD(lieu: string | null, cadre: CadreBD | null = null): string {
  const parLieu = B.themeParLieu as Record<string, string>, parCadre = B.themeParCadre as Record<string, string>;
  const t = (lieu && parLieu[lieu]) || (cadre && parCadre[cadre]) || B.themeDefaut;
  return t in B.themes ? t : B.themeDefaut;
}

/** Combien de secondes pour choisir : 0 = pas de mèche (contre l'ordinateur, on prend son temps). */
export const mecheBD = (enLigne: boolean): number => (enLigne ? B.mecheLigneS : B.mecheOrdiS);

/** Une case de la planche : un tour joué, raconté. */
export interface CaseBD {
  periode: number;
  tour: number;
  choix: [Choix, Choix]; // ce que chacun a réellement joué
  points: [number, number]; // les points marqués par chacun pendant ce tour
  score: [number, number]; // le score de la période après le tour (avant sa remise à zéro si elle finit là)
  textes: string[]; // les lignes du journal écrites pendant ce tour
  finPeriode: boolean;
}
/** La case du tour qui vient d'être joué : `avant` et `apres` sont l'état du combat autour de jouerTour. */
export function caseDuTour(avant: EtatCombat, apres: EtatCombat): CaseBD {
  const textes = apres.journal.slice(avant.journal.length);
  const finPeriode = apres.termine || apres.periode !== avant.periode;
  // Les points du tour se lisent dans le journal quand la période finit (le score est remis à zéro) : « … : 4 - 2. »
  let score: [number, number] = [apres.joueurs[0].score, apres.joueurs[1].score];
  if (finPeriode) {
    const m = textes.map((l) => l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/)).find(Boolean);
    if (m) score = [Number(m[1]), Number(m[2])];
  }
  const gain = (j: Joueur) => Math.max(0, score[j] - avant.joueurs[j].score);
  return {
    periode: avant.periode, tour: avant.tour, choix: apres.derniersChoix ?? [{ action: 'lutte' }, { action: 'lutte' }],
    points: [gain(0), gain(1)], score, textes, finPeriode,
  };
}
/** Le grand mot de la case, vu par `moi` : j'ai marqué, j'ai encaissé, ou rien ne s'est passé. */
export function onomatopeeBD(c: CaseBD, moi: Joueur): { mot: string; ton: 'marque' | 'encaisse' | 'rien' } {
  const adv: Joueur = moi === 0 ? 1 : 0;
  if (c.points[moi] > 0 && c.points[moi] >= c.points[adv]) return { mot: `${B.textes.marque} +${c.points[moi]}`, ton: 'marque' };
  if (c.points[adv] > 0) return { mot: `${B.textes.encaisse} +${c.points[adv]}`, ton: 'encaisse' };
  return { mot: B.textes.rien, ton: 'rien' };
}

/** L'humeur de l'avatar hologramme d'un joueur. */
export type HumeurBD = 'neutre' | 'joyeux' | 'enerve' | 'fatigue' | 'triste';
/**
 * L'humeur de l'avatar de `j` : `derniere` est la case du tour qui vient d'être joué (null : aucun tour encore).
 * Combat fini : le vainqueur est joyeux, le perdant triste. Sinon, dans l'ordre : il vient de marquer (joyeux),
 * d'encaisser (énervé), il est en zone rouge (fatigué), il est mené de `ecartTriste` points ou plus (triste).
 */
export function humeurBD(e: EtatCombat, j: Joueur, derniere: CaseBD | null): HumeurBD {
  const adv: Joueur = j === 0 ? 1 : 0, l = e.joueurs[j];
  if (e.termine) return e.vainqueur === j ? 'joyeux' : e.vainqueur === adv ? 'triste' : 'neutre';
  if (derniere && derniere.points[j] > 0 && derniere.points[j] >= derniere.points[adv]) return 'joyeux';
  if (derniere && derniere.points[adv] > 0) return 'enerve';
  if (zoneEndurance(l.endurance, l.def.enduranceMax, l.def) === 'rouge') return 'fatigue';
  if (e.joueurs[adv].score - l.score >= B.humeur.ecartTriste) return 'triste';
  return 'neutre';
}

/** Ce qu'il faut rappeler sur une action proposée à `j` : le combo qu'elle déclencherait, si elle est jouée en
 *  spéciale, et si c'est une grosse attaque rendue jouable par l'ouverture du tour d'avant. */
export function rappelBD(e: EtatCombat, j: Joueur, c: Choix): { combo: string | null; speciale: boolean; ouverte: boolean } {
  if (c.action === 'lutte' || c.action === 'souffle') return { combo: null, speciale: false, ouverte: false };
  const combo = comboPossible(e, j, c.action);
  const ouverte = !!e.bd && !c.speciale && !combo && !!e.joueurs[j].ouverture && estGrosseAttaque(c.action);
  return { combo, speciale: !!c.speciale, ouverte };
}

/** Ce qui est fermé à `j` à ce tour : les familles verrouillées, les grosses attaques qui attendent une ouverture,
 *  et les actions en recharge (avec les tours qu'il reste à attendre). */
export function verrousBD(e: EtatCombat, j: Joueur): { familles: FamilleBD[]; aPreparer: IdAction[]; recharges: { action: IdAction; tours: number }[] } {
  const l = e.joueurs[j], i = l.interdit;
  const familles = (['attaque', 'defense', 'contre', 'feinte'] as FamilleBD[])
    .filter((f) => !!i && (!!i.familles?.includes(f) || (!!i.seulement && !i.seulement.includes(f))));
  const libres = actionsDe(l).filter((a) => a !== 'fuite' && !estInterdite(l, a));
  const recharges = libres.map((a) => ({ action: a, tours: toursDeRecharge(e, j, a) })).filter((r) => r.tours > 0);
  return { familles, aPreparer: libres.filter((a) => toursDeRecharge(e, j, a) === 0 && aPreparer(e, j, a)), recharges };
}

/** Pourquoi `j` ne peut pas jouer cette action à ce tour (null : elle est jouable). `texte` : la légende courte à
 *  écrire sur la case ; `signe` : le petit signe de l'étiquette. Ordre : verrou, recharge, à préparer, énergie. */
export function blocageBD(e: EtatCombat, j: Joueur, id: IdAction): { cause: 'verrou' | 'recharge' | 'aPreparer' | 'energie'; signe: string; texte: string } | null {
  const l = e.joueurs[j], X = B.textes.blocages;
  if (id === 'fuite') return null;
  if (estInterdite(l, id)) return { cause: 'verrou', signe: '🔒', texte: X[l.interdit?.raison as keyof typeof X] ?? X.adverse };
  const n = toursDeRecharge(e, j, id);
  if (n > 0) return { cause: 'recharge', signe: '⏳', texte: (n > 1 ? X.recharges : X.recharge).replace('{n}', String(n)) };
  if (aPreparer(e, j, id)) return { cause: 'aPreparer', signe: '🔒', texte: X.aPreparer };
  if (coutDuTour(e, j, id) > l.endurance) return { cause: 'energie', signe: '⚡', texte: X.energie };
  return null;
}
