// Le combat « BD à glisser » du monde ouvert (Corentin, 11/12/2026) : ce qui ne dépend pas de l'affichage.
// Les règles du combat restent celles du combat de cartes (src/moteur/combat.ts, jouerTour) : ici, seulement le geste
// (glisser la case vers une famille), le thème d'habillage selon le lieu, et la « case » qui raconte un tour joué.
// Les chiffres et les textes : REGLES.combatBD (src/moteur/config.ts).

import { aPreparer, actionsDe, atoutBD, coutDuTour, peutJouerSpeciale, sourcesPreparationBD, specialeOuverte, comboPossible, estGrosseAttaque, estInterdite, toursDeRecharge, zoneEndurance } from './combat';
import { ACTIONS, REGLES } from './config';
import { choixCerveau, choixPossibles, type NiveauCerveau } from './cerveau';
import { reussit, type Hasard } from './hasard';
import type { StyleLutte } from './styles';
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
/** Le gros plan animé d'un tour (audit premium 7C) : la prise que TU as réussie, si elle est assez grosse pour son ralenti. */
export function grosPlanBD(c: CaseBD): Choix['action'] | null {
  const G = REGLES.combatBD.grosPlans;
  const a = c.choix[0].action;
  return c.points[0] >= G.seuil && c.points[0] > c.points[1] && G.actions.includes(a) ? a : null;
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

/** « une feinte ou une défense » : ce qui prépare la grosse attaque ou la spéciale de ce lutteur, en mots. */
function sourcesEnMots(l: EtatCombat['joueurs'][number], quoi: 'ouverture' | 'speciale'): string {
  const X = B.textes.blocages;
  return sourcesPreparationBD(l, quoi).map((s) => X.sources[s] ?? s).join(X.ou);
}

/** L'action spéciale de `j` à ce tour : null si elle est jouable sur au moins une action, sinon la légende courte qui
 *  dit pourquoi elle est fermée (à préparer, en recharge, trop tard). */
export function blocageSpecialeBD(e: EtatCombat, j: Joueur): string | null {
  const l = e.joueurs[j], X = B.textes.blocages, S = REGLES.speciale;
  if (!e.bd || actionsDe(l).some((a) => peutJouerSpeciale(e, j, a))) return null;
  if (!specialeOuverte(e, j)) {
    if (l.dernierSpecialTour !== null && e.tourGlobal - l.dernierSpecialTour <= S.toursRecharge) {
      const n = S.toursRecharge - (e.tourGlobal - l.dernierSpecialTour) + 1;
      return (n > 1 ? X.specialeRecharges : X.specialeRecharge).replace('{n}', String(n));
    }
    if (e.periode === 3 && e.tour > S.periode3DernierTour) return X.specialeTard;
  }
  if (!(l.specialePrete ?? 0)) return X.aPreparer.replace('{sources}', sourcesEnMots(l, 'speciale'));
  return null; // préparée, mais aucune action de sa famille n'est jouable : les cases grisées le disent déjà
}

/** La ligne qui dit l'atout de style de `j` (null : aucun). */
export const atoutEnMotsBD = (e: EtatCombat, j: Joueur): string | null => atoutBD(e.joueurs[j]).texte ?? null;

/** Pourquoi `j` ne peut pas jouer cette action à ce tour (null : elle est jouable). `texte` : la légende courte à
 *  écrire sur la case ; `signe` : le petit signe de l'étiquette. Ordre : verrou, recharge, à préparer, énergie. */
export function blocageBD(e: EtatCombat, j: Joueur, id: IdAction): { cause: 'verrou' | 'recharge' | 'aPreparer' | 'energie'; signe: string; texte: string } | null {
  const l = e.joueurs[j], X = B.textes.blocages;
  if (id === 'fuite') return null;
  const parRaison: Record<string, string> = { defenseRatee: X.defenseRatee, contreAdverse: X.contreAdverse };
  if (estInterdite(l, id)) return { cause: 'verrou', signe: '🔒', texte: parRaison[l.interdit?.raison ?? ''] ?? X.adverse };
  const n = toursDeRecharge(e, j, id);
  if (n > 0) return { cause: 'recharge', signe: '⏳', texte: (n > 1 ? X.recharges : X.recharge).replace('{n}', String(n)) };
  if (aPreparer(e, j, id)) return { cause: 'aPreparer', signe: '🔒', texte: X.aPreparer.replace('{sources}', sourcesEnMots(l, 'ouverture')) };
  if (coutDuTour(e, j, id) > l.endurance) return { cause: 'energie', signe: '⚡', texte: X.energie };
  return null;
}

/** Le choix de l'ordinateur en combat BD : celui de son cerveau, sauf quand il tient une grosse attaque ouverte ou une
 *  spéciale préparée, qu'il joue alors souvent (REGLES.combatBD.regles.ordi) : il se sert de ce qu'il a préparé. */
export function choixOrdiBD(e: EtatCombat, j: Joueur, hasard: Hasard, niveau: NiveauCerveau, style: StyleLutte | null = null): Choix {
  const prudent = choixCerveau(e, j, hasard, niveau, style);
  if (!e.bd) return prudent;
  const O = B.regles.ordi, possibles = choixPossibles(e, j);
  const pts = (c: Choix) => ACTIONS[c.action as IdAction].points;
  const meilleur = (l: Choix[]) => l.reduce((a, b) => (pts(b) > pts(a) ? b : a));
  const speciales = possibles.filter((c) => c.speciale);
  if (speciales.length && reussit(hasard, O.envieSpeciale)) return meilleur(speciales);
  const grosses = possibles.filter((c) => !c.speciale && rappelBD(e, j, c).ouverte);
  if (grosses.length && reussit(hasard, O.envieGrosse)) return meilleur(grosses);
  return prudent;
}
