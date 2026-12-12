// Les règles du combat. Aucun affichage ici : ce fichier prend un état,
// les choix des deux joueurs, et renvoie le nouvel état avec un journal en français.

import { ACTIONS, ACTIONS_POUR_TOUS, BAT, REGLES, coutAction, trouverLutteur } from './config';
import { choisirParmi, reussit, type Hasard } from './hasard';
import type {
  Choix, DefLutteur, EtatCombat, EtatLutteur, Face, Famille, IdAction, Interdit, Joueur, OptionsTour,
} from './types';

type Resultat = 'gagne' | 'perd' | 'neutre' | 'rien';

const LES_DEUX: readonly Joueur[] = [0, 1];
const autre = (j: Joueur): Joueur => (j === 0 ? 1 : 0);

// ---------- Création ----------

export function creerLutteur(def: DefLutteur): EtatLutteur {
  return {
    def,
    endurance: def.enduranceMax,
    score: 0,
    prises: [],
    periodesGagnees: 0,
    bonusFeinte: 0,
    bonusEnchainement: false,
    malusPrecisionTours: 0,
    toursSansAttaque: 0,
    historique: [],
    toursSansEndurance: 0,
    dernierSpecialTour: null,
    reductionSpeciale: false,
    initiative: false,
    habitudes: [],
    derniereReussie: null,
    attaqueIncontrable: false,
    souffleUtilise: false,
  };
}

// Durée infinie (combat rapide et entre amis) : `rapide` est aussi vrai (récompenses du combat
// rapide), mais le combat ne s'arrête ni en fin de période ni à 10 points d'écart.
// `monde` : combat lancé depuis le monde ouvert (règle « Prendre le dos »). Éteint par défaut : l'état des autres combats ne change pas.
export function creerCombat(a: string | DefLutteur, b: string | DefLutteur, opts: { rapide?: boolean; enchainement?: boolean; infini?: boolean; epuisement?: number; monde?: boolean } = {}): EtatCombat {
  const defA = typeof a === 'string' ? trouverLutteur(a) : a;
  const defB = typeof b === 'string' ? trouverLutteur(b) : b;
  return {
    joueurs: [creerLutteur(defA), creerLutteur(defB)],
    periode: 1,
    tour: 1,
    tourGlobal: 1,
    dernierMarqueur: null,
    termine: false,
    vainqueur: null,
    finPar: null,
    journal: [],
    rapide: !!opts.rapide || !!opts.infini,
    enchainement: !!opts.enchainement,
    infini: !!opts.infini,
    epuisementDes: opts.infini ? opts.epuisement ?? REGLES.infini.debutEpuisement : undefined,
    mortSubite: false,
    ...(opts.monde ? { monde: true } : {}),
  };
}

// Nombre de tours d'une période : 10, ou 12 en mode Enchaînement (4 séquences de 3 actions).
export function toursPeriode(e: EtatCombat): number {
  return e.enchainement ? REGLES.enchainement.toursParPeriode : REGLES.toursParPeriode;
}

// Durée infinie : surcoût de fatigue de chaque action (+1 dès le tour 25, puis +1 tous les 10 tours).
export function surcoutFatigue(e: EtatCombat): number {
  const I = REGLES.infini;
  if (!e.infini || e.tourGlobal < I.debutSurcout) return 0;
  return 1 + Math.floor((e.tourGlobal - I.debutSurcout) / I.palier);
}

// Durée infinie : la fatigue a commencé (tour 20 et après).
export function enFatigue(e: EtatCombat): boolean {
  return !!e.infini && e.tourGlobal >= REGLES.infini.debutFatigue;
}

// Tous les combien de tours on récupère : 2, puis en durée infinie 3 dès le tour 20, 4 dès le 30…
export function intervalleRecuperation(e: EtatCombat): number {
  const base = REGLES.recuperationReguliere.tousLesTours;
  if (!enFatigue(e)) return base;
  const I = REGLES.infini;
  return base + 1 + Math.floor((e.tourGlobal - I.debutFatigue) / I.palier);
}

// Niveau de fatigue (0 = aucune) : il monte à chaque nouvel effet (tours 20, 25, 30, 35…).
export function niveauFatigue(e: EtatCombat): number {
  if (!enFatigue(e)) return 0;
  return 1 + Math.floor((e.tourGlobal - REGLES.infini.debutFatigue) / (REGLES.infini.palier / 2));
}

// ---------- Précision ----------

export function precisionDe(endurance: number): number {
  return (100 + endurance) / 200;
}

// Zones d'endurance (06/12/2026) : verte (100 %), orange, rouge. Les écouteurs font descendre la limite
// de la zone verte ; le casque relève la chance en zone rouge ; les chaussures, celle des attaques hors zone verte.
type ModPrecision = Pick<DefLutteur, 'bonusZoneRouge' | 'zoneVerteEnPlus'>;
export const seuilPrecision = (enduranceMax: number, mod?: Pick<DefLutteur, 'zoneVerteEnPlus'>) =>
  Math.max(REGLES.precision.zoneRouge, REGLES.precision.zoneVerte - (mod?.zoneVerteEnPlus ?? 0)) * enduranceMax;
export const seuilRouge = (enduranceMax: number) => REGLES.precision.zoneRouge * enduranceMax;
export type Zone = 'verte' | 'orange' | 'rouge';
export function zoneEndurance(endurance: number, enduranceMax: number, mod?: Pick<DefLutteur, 'zoneVerteEnPlus'>): Zone {
  if (endurance >= seuilPrecision(enduranceMax, mod) - 1e-9) return 'verte';
  return endurance >= seuilRouge(enduranceMax) - 1e-9 ? 'orange' : 'rouge';
}

// Chance de réussite selon la zone de l'endurance (précision = (100 + endurance) / 200).
export function chanceReussite(precision: number, enduranceMax: number, mod?: ModPrecision): number {
  const P = REGLES.precision;
  const zone = zoneEndurance(precision * 200 - 100, enduranceMax, mod);
  if (zone === 'verte') return 1;
  if (zone === 'orange') return P.chanceOrange;
  return Math.min(1, P.chanceRouge + (mod?.bonusZoneRouge ?? 0));
}

// Chaussures (05/12/2026) : chance de réussite des attaques en plus, jamais au-delà de 100 %.
export const avecChaussures = (chance: number, def: Pick<DefLutteur, 'precisionAttaque'>, famille: string | null) =>
  famille && (REGLES.objets.chaussuresFamilles as readonly string[]).includes(famille) && def.precisionAttaque ? Math.min(1, chance + def.precisionAttaque) : chance;

// Chance du tour pour une action : zone d'endurance, chaussures, puis malus (matraquage : −5 points).
export const chanceDuTour = (endurance: number, def: DefLutteur, famille: string | null, malus = 0) =>
  Math.max(0, avecChaussures(chanceReussite(precisionDe(endurance), def.enduranceMax, def), def, famille) - malus);

// ---------- Ce qu'un joueur peut faire ----------

// Baisse de coût d'une action ce tour-ci, grâce à l'action réussie au tour précédent
// (Bras tiré puis attaque, ou combo Simple jambe puis Double jambe ; non cumulable).
export function reductionCout(etat: EtatCombat, j: Joueur, id: IdAction): number {
  const avant = etat.joueurs[j].derniereReussie;
  const C = REGLES.combos.enchainementJambes;
  if (avant === C.avant && id === C.apres) return C.reductionCout;
  if (avant === 'bras_tire' && ACTIONS[id].famille === 'attaque') return REGLES.brasTire.reductionCout;
  return 0;
}

// Coût réel d'une action (non spéciale) pour ce tour.
export function coutDuTour(etat: EtatCombat, j: Joueur, id: IdAction): number {
  const l = etat.joueurs[j];
  if (id === 'fuite') return 0; // la Fuite stratégique ne coûte jamais rien
  // Tricotage : son combo réussi le rend plus cher jusqu'à la fin de la période.
  const base = coutAction(l.def, id) + (id === 'tricotage' ? l.surcoutTricotage ?? 0 : 0);
  // Baisses de coût (non cumulables) : Tirade de bras, Enchaînement aux jambes, ou le combo Esquive et relance.
  const r = Math.max(reductionCout(etat, j, id), ACTIONS[id].famille === 'attaque' ? l.rabaisAttaque ?? 0 : 0);
  let cout = r ? Math.max(REGLES.fusion.coutMinimum, base - r) : base;
  // Sortie de zone juste après un Tricotage réussi : 1 de moins par Tricotage réussi d'affilée, jusqu'à 0.
  if (id === 'sortie_zone' && l.derniereReussie === 'tricotage') cout = Math.max(0, cout - (l.tricotages ?? 0));
  // Action spéciale réussie au tour d'avant : cette action coûte la moitié.
  if (l.reductionSpeciale) cout *= REGLES.speciale.partCoutApresReussite;
  return cout + surcoutFatigue(etat);
}

// Toutes les actions d'un lutteur : les 4 de sa carte, puis les actions de base que tout le monde a.
export function actionsDe(l: Pick<EtatLutteur, 'def'>): IdAction[] {
  return [...l.def.actions, ...ACTIONS_POUR_TOUS.filter((a) => !l.def.actions.includes(a))];
}

// Une action que le lutteur ne peut pas jouer à ce tour (à cause de l'action adverse du tour d'avant).
export function estInterdite(l: Pick<EtatLutteur, 'interdit'>, id: IdAction): boolean {
  const i = l.interdit;
  if (!i) return false;
  const f = ACTIONS[id].famille;
  return !!i.actions?.includes(id) || !!i.familles?.includes(f) || (!!i.seulement && !i.seulement.includes(f));
}

// Les actions jouables sans compter la Fuite stratégique (l'ordinateur ne fuit jamais ; quand il ne reste qu'elle, on peut lutter).
export const actionsHorsFuite = (etat: EtatCombat, j: Joueur): IdAction[] => actionsJouables(etat, j).filter((a) => a !== 'fuite');

// Combat BD : une grosse attaque (coût de base REGLES.combatBD.regles.grosseAttaqueCout ou plus) demande une ouverture
// (feinte ou défense réussie au tour d'avant). Un combo s'en passe ; l'action spéciale aussi (peutJouerSpeciale).
export function estGrosseAttaque(id: IdAction): boolean {
  return id !== 'fuite' && ACTIONS[id].famille === 'attaque' && ACTIONS[id].cout >= REGLES.combatBD.regles.grosseAttaqueCout;
}
export function aPreparer(etat: EtatCombat, j: Joueur, id: IdAction): boolean {
  return !!etat.bd && estGrosseAttaque(id) && !etat.joueurs[j].ouverture && comboPossible(etat, j, id) === null;
}
// L'endurance qui sert aux comparaisons entre les deux lutteurs : en points dans le jeu de cartes ; en combat BD, la part
// qu'il reste à chacun de sa propre réserve (Corentin, 12/12/2026), pour qu'un lutteur à petite réserve ne soit pas
// désavantagé d'office.
export function enduranceComparee(e: EtatCombat, endDebut: [number, number]): [number, number] {
  if (!e.bd) return endDebut;
  return [endDebut[0] / e.joueurs[0].def.enduranceMax, endDebut[1] / e.joueurs[1].def.enduranceMax];
}

// Combat BD : met un combat aux règles BD (à appeler sur un combat tout juste créé). Chaque lutteur y reçoit le
// « coup de base » (REGLES.combatBD.regles.actionPourTous), pour que personne ne reste sans attaque libre.
// `styles` : le style de lutte de chacun (son atout) ; absent : aucun atout.
export function activerReglesBD(etat: EtatCombat, styles: [string | null, string | null] = [null, null]): EtatCombat {
  const base = REGLES.combatBD.regles.actionPourTous as IdAction;
  const pret = (l: EtatLutteur, style: string | null): EtatLutteur => ({
    ...l, ...(style ? { styleBD: style } : {}),
    def: l.def.actions.includes(base) ? l.def : { ...l.def, actions: [base, ...l.def.actions] },
  });
  return { ...etat, bd: true, joueurs: [pret(etat.joueurs[0], styles[0]), pret(etat.joueurs[1], styles[1])] };
}
// Combat BD : l'atout de style d'un lutteur (objet vide : aucun).
export function atoutBD(l: Pick<EtatLutteur, 'styleBD'>): (typeof REGLES.combatBD.regles.atouts)[string] | Record<string, never> {
  return (l.styleBD ? REGLES.combatBD.regles.atouts[l.styleBD] : undefined) ?? {};
}
// Combat BD : ce qui, réussi, prépare la grosse attaque (`quoi` : 'ouverture') ou l'action spéciale ('speciale') de ce
// lutteur : des familles, et « petiteAttaque » pour l'atout du finisseur.
export function sourcesPreparationBD(l: Pick<EtatLutteur, 'styleBD'>, quoi: 'ouverture' | 'speciale'): string[] {
  const B = REGLES.combatBD.regles, d = atoutBD(l).declencheur;
  const base = quoi === 'ouverture' ? B.ouvertureApres : B.specialeApres;
  return d && !base.includes(d) ? [...base, d] : [...base];
}
// Combat BD : les tours d'attente qu'une action impose après usage (0 : aucune).
export function rechargeDe(id: IdAction): number {
  const B = REGLES.combatBD.regles, a = ACTIONS[id];
  if (id === 'fuite') return 0;
  return B.recharges.find((r) => a.cout >= r.coutMin)?.tours ?? 0;
}
// Combat BD : les tours qu'il reste à attendre avant de rejouer cette action (0 : libre).
export function toursDeRecharge(etat: EtatCombat, j: Joueur, id: IdAction): number {
  return etat.bd ? etat.joueurs[j].recharges?.[id] ?? 0 : 0;
}

export function actionsJouables(etat: EtatCombat, j: Joueur): IdAction[] {
  const l = etat.joueurs[j];
  if (l.endurance <= 0) return [];
  return actionsDe(l).filter((id) => !estInterdite(l, id) && !aPreparer(etat, j, id) && toursDeRecharge(etat, j, id) === 0 && coutDuTour(etat, j, id) <= l.endurance);
}

// Nom du combo que déclencherait cette action ce tour-ci (si elle réussit), sinon null.
export function comboPossible(etat: EtatCombat, j: Joueur, id: IdAction): string | null {
  const avant = etat.joueurs[j].derniereReussie;
  const C = REGLES.combos;
  const f = ACTIONS[id].famille;
  if (id === 'fuite') return null;
  if (avant === C.passageDansLeDos.avant && id === C.passageDansLeDos.apres) return 'Passage arrière amenée au sol';
  if (avant === C.enchainementJambes.avant && id === C.enchainementJambes.apres) return 'Enchaînement aux jambes';
  if (avant === C.brasRouleProjection.avant && id === C.brasRouleProjection.apres) return 'Bras roulé puis 1 jambe 2 jambe';
  if (avant === C.niveauDouble.avant && id === C.niveauDouble.apres) return 'Changement de niveau puis Double jambe';
  if (avant === C.paradeHanche.avant && id === C.paradeHanche.apres) return 'Parade puis Tour de hanche';
  if (avant === C.feinteSimple.avant && id === C.feinteSimple.apres) return 'Feinte puis Simple jambe';
  if (avant === C.sortieSortie.avant && id === C.sortieSortie.apres) return 'Double sortie de zone';
  if (avant === 'tricotage' && id === 'tricotage') return 'Tricotage';
  if (avant === C.contreTemps.avant && f === 'attaque') return 'Contre-temps';
  if (avant === C.esquiveContre.avant && f === 'contre') return 'Esquive et relance';
  if (avant && ACTIONS[avant].famille === C.feinteContre.avantFamille && f === 'contre') return 'Feinte et contre';
  return null;
}

// Second souffle pris hors d'un tour (combat au chrono : le lutteur a soufflé sans être dérangé).
export function soufflerHorsTour(etat: EtatCombat, j: Joueur): EtatCombat {
  const e = structuredClone(etat);
  const l = e.joueurs[j];
  if (l.souffleUtilise) return e;
  l.endurance = Math.min(l.def.enduranceMax, l.endurance + REGLES.souffle.gain);
  l.souffleUtilise = true;
  e.journal.push(`${l.def.nom} reprend son souffle : +${REGLES.souffle.gain} d'endurance.`);
  return e;
}

// Second souffle : une fois par combat, sous le seuil d'endurance.
export function souffleDispo(etat: EtatCombat, j: Joueur): boolean {
  const l = etat.joueurs[j];
  return !l.souffleUtilise && l.endurance < REGLES.souffle.seuil;
}

export function multiplicateurSpeciale(etat: EtatCombat, j: Joueur): number {
  const S = REGLES.speciale;
  const l = etat.joueurs[j];
  let m: number;
  if (etat.periode === 1) m = etat.tour <= S.periode1DernierTourReduit ? S.coutReduit : S.coutPlein;
  else if (etat.periode === 2) m = l.endurance > S.periode2SeuilEndurance * l.def.enduranceMax ? S.coutReduit : S.coutPlein;
  else m = S.coutPlein;
  return m;
}

export function coutSpeciale(etat: EtatCombat, j: Joueur, id: IdAction): number {
  // Action spéciale réussie au tour d'avant : l'action de ce tour, même spéciale, coûte la moitié.
  const part = etat.joueurs[j].reductionSpeciale ? REGLES.speciale.partCoutApresReussite : 1;
  return coutAction(etat.joueurs[j].def, id) * multiplicateurSpeciale(etat, j) * part + surcoutFatigue(etat);
}

export function specialeOuverte(etat: EtatCombat, j: Joueur): boolean {
  const S = REGLES.speciale;
  const l = etat.joueurs[j];
  if (etat.tour < S.premierTour) return false;
  if (etat.periode === 3 && etat.tour > S.periode3DernierTour) return false;
  if (l.dernierSpecialTour !== null && etat.tourGlobal - l.dernierSpecialTour <= S.toursRecharge) return false;
  return true;
}

export function peutJouerSpeciale(etat: EtatCombat, j: Joueur, id: IdAction): boolean {
  const l = etat.joueurs[j];
  return (
    l.def.actions.includes(id) && id !== 'fuite' && !estInterdite(l, id) &&
    toursDeRecharge(etat, j, id) === 0 &&
    (!etat.bd || (l.specialePrete ?? 0) > 0) &&
    ACTIONS[id].famille === l.def.familleSpeciale &&
    specialeOuverte(etat, j) &&
    coutSpeciale(etat, j, id) <= l.endurance
  );
}

// Initiative : le joueur voit 2 actions de l'adversaire, dont la vraie, dans un ordre au hasard.
export function apercuInitiative(
  etat: EtatCombat, j: Joueur, actionAdverse: IdAction | 'lutte' | 'souffle', hasard: Hasard,
): (IdAction | 'lutte' | 'souffle')[] | null {
  if (!etat.joueurs[j].initiative) return null;
  const leurres = etat.joueurs[autre(j)].def.actions.filter((a) => a !== actionAdverse);
  if (leurres.length === 0) return [actionAdverse];
  const leurre = choisirParmi(hasard, leurres);
  return reussit(hasard, 0.5) ? [actionAdverse, leurre] : [leurre, actionAdverse];
}

// ---------- Outils internes ----------

function log(e: EtatCombat, texte: string) {
  e.journal.push(texte);
}

function nomChoix(l: EtatLutteur, c: Choix): string {
  if (c.action === 'lutte') return `${l.def.nom} (Lutte)`;
  if (c.action === 'souffle') return `${l.def.nom} (Souffler)`;
  return `${l.def.nom} (${ACTIONS[c.action].nom}${c.speciale ? ' spéciale' : ''})`;
}

function marquer(e: EtatCombat, j: Joueur, points: number, raison: string) {
  if (points <= 0) return;
  if (e.bd) points = Math.min(points, REGLES.combatBD.regles.maxPointsAction); // combat BD : jamais plus de 8 points d'un coup
  const l = e.joueurs[j];
  l.score += points;
  l.prises.push(points);
  e.dernierMarqueur = j;
  log(e, `${l.def.nom} marque ${points} point${points > 1 ? 's' : ''} (${raison}).`);
}

function retirerEndurance(l: EtatLutteur, quantite: number) {
  l.endurance = Math.max(0, l.endurance - quantite);
}

function ajouterEndurance(l: EtatLutteur, quantite: number) {
  l.endurance = Math.min(l.def.enduranceMax, l.endurance + quantite);
}

// Valeur d'une attaque, bonus compris. Un contre renvoie cette valeur (bonus de l'attaquant compris,
// sans que l'attaquant perde son bonus de feinte : son attaque n'a pas réussi).
function valeurAttaque(e: EtatCombat, j: Joueur, id: IdAction, endDebut: [number, number]): number {
  const l = e.joueurs[j];
  let pts = ACTIONS[id].points + pointsCombo(l, id);
  if (l.bonusFeinte > 0) pts += REGLES.bonusFeinte;
  if (l.bonusEnchainement) pts += REGLES.speciale.bonusEnchainementFeinte;
  const ec = enduranceComparee(e, endDebut);
  if (ec[j] >= 2 * ec[autre(j)]) pts += REGLES.bonusDoubleEndurance;
  return pts;
}

// Points de combo d'une attaque, selon l'action réussie au tour précédent.
export function pointsCombo(l: EtatLutteur, id: IdAction): number {
  const C = REGLES.combos;
  if (l.derniereReussie === C.passageDansLeDos.avant && id === C.passageDansLeDos.apres) return C.passageDansLeDos.points;
  if (l.derniereReussie === C.enchainementJambes.avant && id === C.enchainementJambes.apres) return C.enchainementJambes.points;
  if (l.derniereReussie === C.feinteSimple.avant && id === C.feinteSimple.apres) return C.feinteSimple.points;
  if (l.derniereReussie === C.sortieSortie.avant && id === C.sortieSortie.apres) return C.sortieSortie.points;
  return 0;
}

function perteDesequilibre(points: number): number {
  for (const palier of REGLES.desequilibre) if (points >= palier.pointsMin) return palier.perte;
  return 0;
}

function valider(e: EtatCombat, j: Joueur, c: Choix, sequence = false): Choix {
  const l = e.joueurs[j];
  // Mode Enchaînement : la séquence a été choisie d'avance. Une action devenue impossible
  // (plus assez d'endurance, spéciale plus disponible, souffle déjà pris) est remplacée.
  if (sequence) {
    const jouables = actionsJouables(e, j);
    if (c.action === 'souffle' && !souffleDispo(e, j)) return { action: 'lutte' };
    const a = c.action;
    if (a === 'lutte') return { action: 'lutte' };
    if (a !== 'souffle') {
      if (c.speciale && !peutJouerSpeciale(e, j, a)) c = { action: a };
      if (!c.speciale && !jouables.includes(a)) return { action: 'lutte' };
    }
  }
  if (c.action === 'souffle') {
    if (!souffleDispo(e, j)) throw new Error(`${l.def.nom} ne peut pas souffler maintenant.`);
    return { action: 'souffle' };
  }
  const jouables = actionsJouables(e, j);
  // Lutte : quand il ne reste rien à jouer, ou rien d'autre que la Fuite stratégique.
  if (jouables.length === 0 || (c.action !== 'fuite' && actionsHorsFuite(e, j).length === 0)) return { action: 'lutte' };
  if (c.action === 'lutte') throw new Error(`${l.def.nom} a encore des actions jouables : Lutte n'est pas autorisée.`);
  // Combat BD : une grosse attaque « à préparer » reste jouable en action spéciale (elle se passe d'ouverture).
  const specialeSansOuverture = !!c.speciale && aPreparer(e, j, c.action) && peutJouerSpeciale(e, j, c.action);
  if (!jouables.includes(c.action) && !specialeSansOuverture) throw new Error(`${l.def.nom} ne peut pas jouer ${c.action}.`);
  if (c.speciale && !peutJouerSpeciale(e, j, c.action)) {
    throw new Error(`${l.def.nom} ne peut pas jouer ${c.action} en action spéciale maintenant.`);
  }
  return { action: c.action, speciale: !!c.speciale };
}

// Compare deux actions qui ont toutes les deux passé leur tirage de précision.
// Situations du tour qui changent le duel « contre contre attaque ».
export interface OptionsDuel {
  incontrable?: [boolean, boolean]; // Changement de niveau au tour précédent : l'attaque ne peut pas être contrée
  // Même famille (26/11/2026) : un combo ou une attaque spéciale n'est pas bloqué par l'égalité de famille.
  priorite?: [boolean, boolean];
  chances?: [number, number]; // chance de réussite du tour (départage de deux priorités)
  actions?: [IdAction | null, IdAction | null]; // les actions jouées (le Matraquage l'emporte sur le Tricotage)
}

// Pourquoi un duel de même famille a été gagné (pour le journal).
export type RaisonMemeFamille = 'priorite' | 'precision' | 'force' | 'endurance' | 'defenses' | 'matraquage';

function duel(
  e: EtatCombat, f: [Famille, Famille], endDebut: [number, number], speciale: [boolean, boolean],
  opts: OptionsDuel = {},
): { res: [Resultat, Resultat]; raison?: RaisonMemeFamille } {
  const [f0, f1] = f;
  // Contre spécial : bat toujours une attaque ou une feinte.
  for (const c of LES_DEUX) {
    const a = autre(c);
    if (speciale[c] && f[c] === 'contre' && (f[a] === 'attaque' || f[a] === 'feinte')) {
      const res: [Resultat, Resultat] = ['perd', 'perd'];
      res[c] = 'gagne';
      return { res };
    }
  }
  if (f0 === f1 && f0 === 'defense') return { res: ['neutre', 'neutre'], raison: 'defenses' }; // 28/11/2026 : personne n'attaque
  if (f0 === f1) {
    const gagne = (j: Joueur, raison: RaisonMemeFamille): { res: [Resultat, Resultat]; raison: RaisonMemeFamille } =>
      ({ res: j === 0 ? ['gagne', 'perd'] : ['perd', 'gagne'], raison });
    // Le Matraquage l'emporte toujours sur le Tricotage (09/12/2026).
    const [a0, a1] = opts.actions ?? [null, null];
    if (a0 === 'matraquage' && a1 === 'tricotage') return gagne(0, 'matraquage');
    if (a1 === 'matraquage' && a0 === 'tricotage') return gagne(1, 'matraquage');
    // Combo ou attaque spéciale : prioritaire. Deux priorités : la meilleure chance de réussite du
    // tour, puis la plus grande force ; sinon, la règle habituelle.
    const [p0, p1] = opts.priorite ?? [false, false];
    if (p0 !== p1) return gagne(p0 ? 0 : 1, 'priorite');
    if (p0 && p1) {
      const [c0, c1] = opts.chances ?? [0, 0];
      if (c0 !== c1) return gagne(c0 > c1 ? 0 : 1, 'precision');
      const [F0, F1] = [e.joueurs[0].def.force, e.joueurs[1].def.force];
      if (F0 !== F1) return gagne(F0 > F1 ? 0 : 1, 'force');
    }
    // Le plus frais : au moins 10 % d'endurance de plus (09/12/2026 ; avant : 2 fois plus).
    if (e.bd) {
      // Combat BD : on compare l'énergie perdue par chacun, en % de sa propre réserve.
      const perdu = (j: Joueur) => 1 - endDebut[j] / e.joueurs[j].def.enduranceMax;
      const ecart = REGLES.combatBD.regles.ecartFraisPoints / 100 - 1e-9;
      if (endDebut[0] > 0 && perdu(1) - perdu(0) >= ecart) return gagne(0, 'endurance');
      if (endDebut[1] > 0 && perdu(0) - perdu(1) >= ecart) return gagne(1, 'endurance');
      return { res: ['neutre', 'neutre'] };
    }
    const frais = 1 + REGLES.memeFamille.ecartFrais;
    if (endDebut[0] > 0 && endDebut[0] >= frais * endDebut[1]) return gagne(0, 'endurance');
    if (endDebut[1] > 0 && endDebut[1] >= frais * endDebut[0]) return gagne(1, 'endurance');
    return { res: ['neutre', 'neutre'] };
  }
  for (const c of LES_DEUX) {
    const a = autre(c);
    if (f[c] === 'contre' && f[a] === 'attaque') {
      // Depuis le 25/11/2026 (soir) : le contre qui passe son tirage de précision prend l'attaque,
      // sans condition d'endurance ni de force. Seule exception : l'attaque préparée par un
      // Changement de niveau, impossible à contrer.
      const res: [Resultat, Resultat] = ['perd', 'perd'];
      res[opts.incontrable?.[a] ? a : c] = 'gagne';
      return { res };
    }
  }
  if (BAT[f0].includes(f1)) return { res: ['gagne', 'perd'] };
  return { res: ['perd', 'gagne'] };
}

const LIBELLE: Record<Famille, string> = {
  attaque: 'l\'attaque', defense: 'la défense', contre: 'le contre', feinte: 'la feinte',
};
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// Phrase qui explique pourquoi un duel a été gagné (pour le journal).
function expliquerDuel(
  e: EtatCombat, f: [Famille, Famille], res: [Resultat, Resultat], spe: [boolean, boolean], opts: OptionsDuel = {},
  raison?: RaisonMemeFamille,
): string {
  const g: Joueur = res[0] === 'gagne' ? 0 : 1;
  const p = autre(g);
  const nomG = e.joueurs[g].def.nom;
  const nomP = e.joueurs[p].def.nom;
  if (spe[g] && f[g] === 'contre' && (f[p] === 'attaque' || f[p] === 'feinte')) {
    return `Le contre spécial de ${nomG} prend ${LIBELLE[f[p]]} de ${nomP} à contretemps.`;
  }
  if (f[g] === f[p]) {
    const quoi = spe[g] && f[g] === 'attaque' ? 'son attaque spéciale' : 'son combo';
    if (raison === 'priorite') return `Même famille, mais ${nomG} enchaîne ${quoi} : pas de blocage, ${LIBELLE[f[g]]} l'emporte.`;
    if (raison === 'precision') return `Priorité des deux côtés : ${nomG} a la meilleure chance de réussite, ${LIBELLE[f[g]]} l'emporte.`;
    if (raison === 'force') return `Priorité des deux côtés et même chance de réussite : ${nomG} est plus fort, ${LIBELLE[f[g]]} l'emporte.`;
    if (raison === 'matraquage') return `Le matraquage de ${nomG} l'emporte sur le tricotage de ${nomP}.`;
    if (e.bd) return `${nomG} est plus frais (${REGLES.combatBD.regles.ecartFraisPoints} points d'énergie perdue en moins) : ${LIBELLE[f[g]]} l'emporte.`;
    return `${nomG} est plus frais (au moins 10 % d'endurance de plus) : ${LIBELLE[f[g]]} l'emporte.`;
  }
  if (f[g] === 'contre' && f[p] === 'attaque') return `Le contre de ${nomG} prend l'attaque de ${nomP} et la renvoie.`;
  if (f[g] === 'attaque' && f[p] === 'contre' && opts.incontrable?.[g]) {
    return `${nomG} a changé de niveau : son attaque ne peut pas être contrée.`;
  }
  return `${maj(LIBELLE[f[g]])} de ${nomG} l'emporte sur ${LIBELLE[f[p]]} de ${nomP}.`;
}

// Attaque spéciale plus forte que l'adversaire : elle peut percer une défense ou un
// contre (non spéciaux). Chance = sa précision, (100 + endurance) ÷ 200 (09/12/2026 ; avant : 1 − force adverse ÷ force).
export const chancePercee = (endurance: number) => precisionDe(endurance);
function tenterPercee(
  e: EtatCombat, choix: [Choix, Choix], fam: [Famille | null, Famille | null], hasard: Hasard, endDebut: [number, number],
): Joueur | null {
  for (const j of LES_DEUX) {
    const o = autre(j);
    if (!choix[j].speciale || fam[j] !== 'attaque') continue;
    if (fam[o] !== 'defense' && fam[o] !== 'contre') return null;
    if (choix[o].speciale) return null;
    const fj = e.joueurs[j].def.force;
    const fo = e.joueurs[o].def.force;
    if (fj <= fo) return null;
    const chance = chancePercee(endDebut[j]);
    if (reussit(hasard, chance)) {
      log(e, `${e.joueurs[j].def.nom} est plus fort : son attaque spéciale perce ${LIBELLE[fam[o]!]} de ${e.joueurs[o].def.nom} (${Math.round(chance * 100)} % de chances).`);
      return j;
    }
    log(e, `${e.joueurs[j].def.nom} tente de percer ${LIBELLE[fam[o]!]} en force, sans succès (${Math.round(chance * 100)} % de chances).`);
    return null;
  }
  return null;
}

// Utilisé par l'ordinateur « fort » pour prévoir l'issue d'un duel (aucun hasard, aucun effet).
export function comparerFamilles(
  e: EtatCombat, f: [Famille, Famille], endurances: [number, number], speciale: [boolean, boolean],
): 'gagne' | 'perd' | 'neutre' {
  const J = e.joueurs;
  const r = duel(e, f, endurances, speciale, { incontrable: [J[0].attaqueIncontrable, J[1].attaqueIncontrable] }).res[0];
  return r === 'gagne' ? 'gagne' : r === 'perd' ? 'perd' : 'neutre';
}

function tenterTombe(
  e: EtatCombat, j: Joueur, endDebut: [number, number], hasard: Hasard, options: OptionsTour, chanceFixe?: number,
): boolean {
  const o = autre(j);
  const T = REGLES.tombe;
  // `chanceFixe` : la chance propre à une prise (Ceinture arrière 1/10, German suplex 3/10), au lieu de l'endurance.
  const chance = chanceFixe
    ?? ((ec) => (ec[j] > ec[o] ? T.plusEndurance : ec[j] === ec[o] ? T.egalite : T.moinsEndurance))(enduranceComparee(e, endDebut));
  const nom = e.joueurs[j].def.nom;
  const nomAdv = e.joueurs[o].def.nom;
  if (!reussit(hasard, chance) || options.rateTout === j) {
    log(e, `${nom} tente un tombé, sans succès.`);
    return false;
  }
  const choixDefenseur: Face = options.choisirFace?.(o, e) ?? (reussit(hasard, 0.5) ? 'pile' : 'face');
  const piece: Face = reussit(hasard, 0.5) ? 'pile' : 'face';
  if (choixDefenseur === piece) {
    log(e, `${nom} tente un tombé ! ${nomAdv} annonce ${choixDefenseur}, la pièce tombe sur ${piece} : il s'en sort.`);
    return false;
  }
  log(e, `${nom} tente un tombé ! ${nomAdv} annonce ${choixDefenseur}, la pièce tombe sur ${piece} : TOMBÉ.`);
  return true;
}

function finirCombat(e: EtatCombat, vainqueur: Joueur, par: 'periodes' | 'tombe') {
  e.termine = true;
  e.vainqueur = vainqueur;
  e.finPar = par;
  log(e, `Fin du combat : victoire de ${e.joueurs[vainqueur].def.nom}${par === 'tombe' ? ' par tombé' : ''}.`);
}

// Gagnant d'une période terminée à égalité de points ou non.
export function gagnantPeriode(e: EtatCombat, hasard: Hasard, rateTout?: Joueur): Joueur {
  const [a, b] = e.joueurs;
  if (a.score !== b.score) return a.score > b.score ? 0 : 1;
  // Premier combat d'un débutant : une période à égalité revient au joueur, jamais à l'ordinateur.
  if (rateTout !== undefined) return rateTout === 0 ? 1 : 0;
  // 1. Le plus de prises de la plus haute valeur, puis de la suivante, etc.
  const valeurs = [...new Set([...a.prises, ...b.prises])].sort((x, y) => y - x);
  for (const v of valeurs) {
    const na = a.prises.filter((p) => p === v).length;
    const nb = b.prises.filter((p) => p === v).length;
    if (na !== nb) return na > nb ? 0 : 1;
  }
  // 2. Le dernier à avoir marqué.
  if (e.dernierMarqueur !== null) return e.dernierMarqueur;
  // 3. Personne n'a marqué (0-0) : le lutteur avec le plus d'endurance ; à endurance égale, au hasard.
  if (a.endurance !== b.endurance) return a.endurance > b.endurance ? 0 : 1;
  return reussit(hasard, 0.5) ? 0 : 1;
}

function finirPeriode(e: EtatCombat, g: Joueur, raison: string) {
  const l = e.joueurs[g];
  l.periodesGagnees++;
  log(e, `Période ${e.periode} gagnée par ${l.def.nom} (${raison}) : ${e.joueurs[0].score} - ${e.joueurs[1].score}.`);
  if (l.periodesGagnees >= REGLES.periodesPourGagner) {
    finirCombat(e, g, 'periodes');
    return;
  }
  e.periode++;
  e.tour = 1;
  e.dernierMarqueur = null;
  for (const x of e.joueurs) {
    x.score = 0;
    x.prises = [];
    x.bonusFeinte = 0;
    x.bonusEnchainement = false;
    x.malusPrecisionTours = 0;
    x.toursSansAttaque = 0;
    x.historique = [];
    x.initiative = false;
    x.toursSansEndurance = 0;
    x.derniereReussie = null;
    x.attaqueIncontrable = false;
    x.interdit = undefined;
    x.ouverture = 0;
    x.specialePrete = 0;
    x.recharges = undefined;
    x.attaqueRatee = false;
    x.rabaisAttaque = 0;
    x.luttesDAffilee = 0;
    x.fuitesPeriode = 0;
    x.tricotages = 0;
    x.surcoutTricotage = 0; // le Tricotage revient à son coût de départ à chaque période
    ajouterEndurance(x, x.def.recuperation * x.def.enduranceMax);
  }
}

// Écart de 10 points (supériorité technique) : la période s'arrête (le combat, en combat rapide). Jamais en durée
// infinie. Rend vrai si elle vient de s'arrêter. Sert à la fin de chaque tour et à la prise de dos (monde ouvert).
function finParEcart(e: EtatCombat): boolean {
  const ecart = e.joueurs[0].score - e.joueurs[1].score;
  if (e.infini || Math.abs(ecart) < REGLES.ecartSuperiorite) return false;
  const meneur: Joueur = ecart > 0 ? 0 : 1;
  if (e.rapide) {
    log(e, `Supériorité technique (${e.joueurs[0].score} - ${e.joueurs[1].score}).`);
    finirCombat(e, meneur, 'periodes');
  } else finirPeriode(e, meneur, 'supériorité technique');
  return true;
}

// Combat rapide : une seule période, puis mort subite en cas d'égalité.
function finTourRapide(e: EtatCombat, ecart: number, hasard: Hasard, rateTout?: Joueur): EtatCombat {
  const meneur: Joueur = ecart > 0 ? 0 : 1;
  if (finParEcart(e)) {
    // supériorité technique : le combat est fini
  } else if (e.mortSubite && ecart !== 0) {
    log(e, `Mort subite : ${e.joueurs[meneur].def.nom} marque le premier.`);
    finirCombat(e, meneur, 'periodes');
  } else if (e.mortSubite && e.tour >= toursPeriode(e) + REGLES.rapide.mortSubiteMax) {
    const g = gagnantPeriode(e, hasard, rateTout);
    log(e, `Toujours personne en mort subite : ${e.joueurs[g].def.nom} l'emporte au départage.`);
    finirCombat(e, g, 'periodes');
  } else if (!e.mortSubite && e.tour >= toursPeriode(e)) {
    if (ecart !== 0) {
      log(e, `Fin de la période : ${e.joueurs[0].score} - ${e.joueurs[1].score}.`);
      finirCombat(e, meneur, 'periodes');
    } else {
      e.mortSubite = true;
      log(e, `Égalité ${e.joueurs[0].score} - ${e.joueurs[1].score} : mort subite, le premier qui marque gagne !`);
      e.tour++;
    }
  } else {
    e.tour++;
  }
  return e;
}

// ---------- Prendre le dos (monde ouvert seulement, 10/12/2026) ----------

// Le joueur qui peut prendre le dos maintenant, ou null. L'occasion naît d'une attaque aux jambes esquivée, dans un
// combat du monde ; elle ne vaut que jusqu'au tour suivant, et pas si ce tour a fini la période ou le combat.
export function occasionDos(e: EtatCombat): Joueur | null {
  const o = e.occasionDos;
  return o && e.monde && !e.termine && !e.mortSubite && o.periode === e.periode ? o.joueur : null;
}

// Le joueur `j` saisit l'occasion, `delaiMs` millisecondes après qu'elle lui a été montrée. À temps
// (REGLES.priseDeDos.dureeMs) : il marque ; trop tard : rien. Dans les deux cas l'occasion est passée.
// Sans occasion pour lui, l'état est rendu tel quel. Si ces points font 10 d'écart, la période s'arrête tout de
// suite (réponse de Corentin, 10/12/2026), par la même règle qu'en fin de tour (finParEcart).
export function prendreLeDos(etat: EtatCombat, j: Joueur, delaiMs: number): EtatCombat {
  if (occasionDos(etat) !== j) return etat;
  const e: EtatCombat = structuredClone(etat);
  delete e.occasionDos;
  const P = REGLES.priseDeDos;
  if (!(delaiMs >= 0 && delaiMs <= P.dureeMs)) return e;
  log(e, `${e.joueurs[j].def.nom} passe dans le dos de ${e.joueurs[autre(j)].def.nom} après son esquive.`);
  marquer(e, j, P.points, 'Prise de dos');
  finParEcart(e);
  return e;
}

// Sa chance de la saisir, selon son niveau (l'expert, monde ouvert : REGLES.cerveau.niveauExpert.chanceDos).
export const chanceDosOrdi = (niveau: 'facile' | 'normal' | 'fort' | 'expert'): number =>
  (niveau === 'expert' ? REGLES.cerveau.niveauExpert.chanceDos : REGLES.priseDeDos.chanceOrdi[niveau]) ?? 0;

// L'adversaire dirigé par l'ordinateur saisit-il l'occasion ? Selon son niveau (REGLES.priseDeDos.chanceOrdi) ;
// aucun tirage quand il n'a pas l'occasion ou que sa chance est à 0 (niveau facile).
export function ordiPrendLeDos(e: EtatCombat, j: Joueur, hasard: Hasard, niveau: 'facile' | 'normal' | 'fort' | 'expert'): boolean {
  const chance = chanceDosOrdi(niveau);
  return occasionDos(e) === j && chance > 0 && reussit(hasard, chance);
}

// ---------- Combat au chrono (tapis 3D, 10/12/2026) : ce qui se passe en dehors d'un tour ----------

// Des points marqués hors d'un échange (sortie de zone à pied). Si ces points font 10 d'écart, la période s'arrête.
export function pointHorsTour(etat: EtatCombat, j: Joueur, points: number, raison: string): EtatCombat {
  if (etat.termine) return etat;
  const e: EtatCombat = structuredClone(etat);
  marquer(e, j, points, raison);
  finParEcart(e);
  return e;
}

// La période s'arrête parce que le temps est écoulé : même départage qu'en fin de période de cartes.
export function finirPeriodeAuTemps(etat: EtatCombat, hasard: Hasard): EtatCombat {
  if (etat.termine) return etat;
  const e: EtatCombat = structuredClone(etat);
  finirPeriode(e, gagnantPeriode(e, hasard), 'temps écoulé');
  return e;
}

// ---------- Le tour ----------

export function jouerTour(
  etat: EtatCombat, choixA: Choix, choixB: Choix, hasard: Hasard, options: OptionsTour = {},
): EtatCombat {
  if (etat.termine) throw new Error('Le combat est terminé.');
  const e: EtatCombat = structuredClone(etat);
  delete e.occasionDos; // l'occasion de prendre le dos ne dure pas jusqu'au tour suivant
  const J = e.joueurs;
  const choix: [Choix, Choix] = [valider(e, 0, choixA, options.sequence), valider(e, 1, choixB, options.sequence)];
  for (const j of LES_DEUX) {
    const voulu = [choixA, choixB][j];
    if (options.sequence && voulu.action !== choix[j].action && choix[j].action === 'lutte') {
      log(e, `${J[j].def.nom} n'a plus de quoi jouer ce qu'il avait prévu : il lutte.`);
    }
  }
  e.derniersChoix = [choix[0], choix[1]];
  const endDebut: [number, number] = [J[0].endurance, J[1].endurance];
  // La Fuite stratégique n'entre dans aucun duel (elle évite tout) : comme Lutte et Souffler, elle n'a pas de famille ici.
  const sansFamille = (a: Choix['action']): a is 'lutte' | 'souffle' | 'fuite' => a === 'lutte' || a === 'souffle' || a === 'fuite';
  const fuit: [boolean, boolean] = [choix[0].action === 'fuite', choix[1].action === 'fuite'];
  const fam = choix.map((c) => (sansFamille(c.action) ? null : ACTIONS[c.action].famille)) as [
    Famille | null, Famille | null,
  ];
  // Le combo que chaque action terminerait si elle réussit (avant que le tour ne change quoi que ce soit).
  const comboDebut = choix.map((c, j) => (sansFamille(c.action) ? null : comboPossible(e, j as Joueur, c.action))) as [string | null, string | null];

  log(e, `${e.infini ? 'Tour' : `${e.mortSubite ? 'Mort subite' : `Période ${e.periode}`}, tour`} ${e.tour} : ${nomChoix(J[0], choix[0])} contre ${nomChoix(J[1], choix[1])}.`);
  // Habitudes : les familles d'actions jouées récemment.
  for (const j of LES_DEUX) {
    const f = fam[j];
    if (!f || options.sansReponse === j) continue;
    J[j].habitudes.push(f);
    if (J[j].habitudes.length > REGLES.ia.fort.memoireHabitudes) J[j].habitudes.shift();
  }

  // 1. Paiement de l'endurance.
  for (const j of LES_DEUX) {
    const c = choix[j];
    if (c.action === 'lutte' || c.action === 'souffle' || options.sansReponse === j) continue;
    const cout = c.speciale ? coutSpeciale(e, j, c.action) : coutDuTour(e, j, c.action);
    if (c.speciale) J[j].dernierSpecialTour = e.tourGlobal;
    J[j].reductionSpeciale = false; // le demi-coût d'après une action spéciale réussie vient de servir
    retirerEndurance(J[j], cout);
  }

  // 2. Tirage de précision, avant de comparer les familles.
  const passe: [boolean, boolean] = [false, false];
  const chances: [number, number] = [0, 0]; // chance de réussite du tour (départage des priorités)
  for (const j of LES_DEUX) {
    const id = choix[j].action;
    if (options.annulee === j) {
      log(e, `L'action de ${J[j].def.nom} est annulée : sa chaîne est brisée.`);
      continue;
    }
    if (options.sansReponse === j) {
      log(e, `${J[j].def.nom} ne répond pas à temps.`);
      continue;
    }
    if (sansFamille(id)) continue;
    // Raffut adverse réussi plus tôt : cette attaque échoue.
    if (fam[j] === 'attaque' && J[j].attaqueRatee) {
      J[j].attaqueRatee = false;
      log(e, `${J[j].def.nom} est encore gêné par le raffut : son attaque échoue.`);
      continue;
    }
    // Actions qui ne peuvent pas rater : attaque juste après un sprawl réussi (combo Contre-temps),
    // Tour de hanche avec plus de force que l'adversaire.
    if (fam[j] === 'attaque' && J[j].derniereReussie === REGLES.combos.contreTemps.avant) {
      passe[j] = true;
      chances[j] = 1;
      log(e, `Combo « Contre-temps » : après son sprawl, ${J[j].def.nom} attaque sans pouvoir rater.`);
      continue;
    }
    if (id === 'tour_hanche' && J[j].def.force > J[autre(j)].def.force) {
      passe[j] = true;
      chances[j] = 1;
      log(e, `${J[j].def.nom} est plus fort : son tour de hanche ne peut pas rater.`);
      continue;
    }
    const malus = fam[j] === 'attaque' && J[j].malusPrecisionTours > 0 ? REGLES.matraquage.malusPrecision : 0;
    chances[j] = chanceDuTour(endDebut[j], J[j].def, fam[j], malus);
    passe[j] = reussit(hasard, chances[j]);
    if (!passe[j]) log(e, `${J[j].def.nom} rate son action (${Math.round(chances[j] * 100)} % de réussite) : action dans le vent.`);
  }
  if (options.rateTout !== undefined && passe[options.rateTout]) { passe[options.rateTout] = false; chances[options.rateTout] = 0; log(e, `${J[options.rateTout].def.nom} rate son action : action dans le vent.`); }
  for (const l of J) if (l.malusPrecisionTours > 0) l.malusPrecisionTours--;
  // Maillot (06/12/2026) : une action qui passe son tirage de précision rend un peu d'endurance.
  for (const j of LES_DEUX) {
    const gain = passe[j] ? J[j].def.enduranceRendue?.[choix[j].action as IdAction] : 0;
    if (gain) ajouterEndurance(J[j], gain);
  }

  // 3. Comparaison des familles.
  let res: [Resultat, Resultat] = ['rien', 'rien'];
  const spe: [boolean, boolean] = [!!choix[0].speciale, !!choix[1].speciale];
  const percee = passe[0] && passe[1] ? tenterPercee(e, choix, fam, hasard, endDebut) : null;
  if (percee !== null) {
    res[percee] = 'gagne';
    res[autre(percee)] = 'perd';
  } else if (passe[0] && passe[1]) {
    // Priorité en cas de même famille : l'action qui termine un combo, ou une attaque spéciale.
    const prioritaire = (j: Joueur) => {
      if (sansFamille(choix[j].action)) return false;
      return comboDebut[j] !== null || (spe[j] && fam[j] === 'attaque');
    };
    const opts: OptionsDuel = {
      incontrable: [J[0].attaqueIncontrable, J[1].attaqueIncontrable], priorite: [prioritaire(0), prioritaire(1)], chances,
      actions: [choix[0].action as IdAction, choix[1].action as IdAction],
    };
    const d = duel(e, [fam[0]!, fam[1]!], endDebut, spe, opts);
    res = d.res;
    if (d.raison === 'defenses') log(e, 'Deux défenses : personne n\'attaque, personne ne marque.');
    else if (res[0] === 'neutre' && e.bd) log(e, `Même famille et personne n'est plus frais (moins de ${REGLES.combatBD.regles.ecartFraisPoints} points d'écart d'énergie perdue) : personne ne marque.`);
    else if (res[0] === 'neutre') log(e, 'Même famille et personne n\'est plus frais (au moins 10 % d\'endurance de plus) : personne ne marque.');
    else log(e, expliquerDuel(e, [fam[0]!, fam[1]!], res, spe, opts, d.raison));
    // Sortie de zone : un contre normal ne la prend qu'une fois sur 2.
    for (const c of LES_DEUX) {
      const a = autre(c);
      if (res[c] === 'gagne' && fam[c] === 'contre' && !spe[c] && choix[a].action === 'sortie_zone'
        && !reussit(hasard, REGLES.sortieZone.chanceContre)) {
        res[c] = 'perd';
        res[a] = 'gagne';
        log(e, `${J[a].def.nom} pousse ${J[c].def.nom} hors de la zone avant que le contre ne prenne.`);
      }
    }
    // German suplex : une défense (non spéciale) ne le bloque que si le défenseur n'a pas moins d'endurance que l'attaquant.
    for (const c of LES_DEUX) {
      const a = autre(c);
      if (res[c] === 'gagne' && fam[c] === 'defense' && !spe[c] && choix[a].action === 'german_suplex' && enduranceComparee(e, endDebut)[c] < enduranceComparee(e, endDebut)[a]) {
        res[c] = 'perd';
        res[a] = 'gagne';
        log(e, `${J[c].def.nom} a moins d'endurance que ${J[a].def.nom} : sa défense ne tient pas face au german suplex.`);
      }
    }
  } else {
    for (const j of LES_DEUX) if (passe[j]) res[j] = 'gagne';
  }
  // Feinte face à une attaque (09/12/2026) : si l'attaque rate, la feinte est validée (elle compte pour le combo).
  // Fuite stratégique : elle évite tout, l'action adverse part dans le vide.
  if (fuit[0] || fuit[1]) {
    for (const j of LES_DEUX) if (fuit[j]) log(e, `${J[j].def.nom} prend la fuite : il évite tout.`);
    res = ['rien', 'rien'];
  }
  // Parade : 1 point dès qu'elle réussit, quoi que joue l'adversaire (sauf deux défenses : il ne se passe rien).
  for (const j of LES_DEUX) {
    const o = autre(j);
    // Combat BD (Corentin, 12/12/2026) : l'action qui perd le duel ne marque rien et n'applique aucun effet.
    if (e.bd && res[j] === 'perd') continue;
    if (choix[j].action === 'parade' && !spe[j] && passe[j] && options.annulee !== j && !fuit[o] && !(passe[o] && fam[o] === 'defense')) {
      marquer(e, j, ACTIONS.parade.points, 'Parade');
    }
  }

  // 4. Effets.
  const bonusSuivant: [boolean, boolean] = [false, false];
  const bonusUtilise: [boolean, boolean] = [false, false]; // bonus de feinte servi ce tour
  const enchainementSuivant: [boolean, boolean] = [false, false];
  const initiativeSuivante: [boolean, boolean] = [false, false];
  const incontrableSuivant: [boolean, boolean] = [false, false];
  const interditSuivant: [Interdit | undefined, Interdit | undefined] = [undefined, undefined];
  const interdire = (qui: Joueur, i: Interdit) => {
    const a = interditSuivant[qui] ?? {};
    interditSuivant[qui] = {
      actions: [...(a.actions ?? []), ...(i.actions ?? [])], familles: [...(a.familles ?? []), ...(i.familles ?? [])],
      ...(i.seulement ?? a.seulement ? { seulement: i.seulement ?? a.seulement } : {}),
      ...(i.raison ?? a.raison ? { raison: i.raison ?? a.raison } : {}),
    };
  };
  const rabaisSuivant: [number, number] = [0, 0];
  const tombe = new Set<Joueur>();
  const tombeFixe: [number | null, number | null] = [null, null]; // tentative de tombé à chance propre (Ceinture arrière, German suplex)
  let periodePerdue: Joueur | null = null; // Fuite stratégique : 4e de la période
  let matchPerdu: Joueur | null = null; // Fuite stratégique : 8e du combat
  let finPeriodeCombo = false; // combo Bras roulé puis 1 jambe 2 jambe

  for (const j of LES_DEUX) {
    const o = autre(j);
    const l = J[j];
    const adv = J[o];
    const c = choix[j];
    if (options.annulee === j) continue; // action annulée (chaîne brisée) : aucun effet

    if (c.action === 'lutte') {
      const L = REGLES.lutte;
      if (reussit(hasard, L.chance) && options.rateTout !== j) {
        const pts = reussit(hasard, L.chanceUnPoint) ? L.pointsMin : L.pointsMax;
        marquer(e, j, pts, 'Lutte');
      } else {
        log(e, `${l.def.nom} lutte sans résultat.`);
      }
      // Au 4e tour de Lutte d'affilée, l'adversaire peut le faire tomber (mêmes chances qu'un combo).
      l.luttesDAffilee = (l.luttesDAffilee ?? 0) + 1;
      if (l.luttesDAffilee >= L.toursAvantTombe && options.rateTout !== o) {
        log(e, `${l.def.nom} lutte depuis ${l.luttesDAffilee} tours : ${adv.def.nom} peut le faire tomber.`);
        tombe.add(o);
      }
      continue;
    }
    if (c.action === 'fuite') {
      const F = REGLES.fuite;
      l.fuitesPeriode = (l.fuitesPeriode ?? 0) + 1;
      l.fuitesCombat = (l.fuitesCombat ?? 0) + 1;
      if (l.fuitesCombat >= F.matchPerdu) {
        log(e, `${l.def.nom} a fui ${l.fuitesCombat} fois dans le combat : l'arbitre le disqualifie.`);
        matchPerdu = j;
      } else if (l.fuitesPeriode >= F.periodePerdue) {
        log(e, `${l.def.nom} a fui ${l.fuitesPeriode} fois dans la période : il la perd.`);
        periodePerdue = j;
      } else if (l.fuitesPeriode === F.avertissement) {
        log(e, `Avertissement de l'arbitre : à la prochaine fuite, ${l.def.nom} perd la période.`);
      } else if (l.fuitesPeriode === F.point) {
        // 2e fuite de la période : le fuyard perd 1 point (jamais sous 0).
        const perdu = Math.min(l.score, F.pointsPerdus);
        l.score -= perdu;
        log(e, perdu > 0
          ? `${l.def.nom} fuit encore : l'arbitre lui retire ${perdu} point.`
          : `${l.def.nom} fuit encore : l'arbitre le rappelle à l'ordre (il n'a pas de point à perdre).`);
      }
      continue;
    }
    if (c.action === 'souffle') {
      const S = REGLES.souffle;
      ajouterEndurance(l, S.gain);
      l.souffleUtilise = true;
      log(e, `${l.def.nom} reprend son souffle : +${S.gain} d'endurance.`);
      if (fam[o] === 'attaque') marquer(e, o, S.penalite, `${l.def.nom} souffle pendant l'attaque`);
      continue;
    }
    if (res[j] !== 'gagne') continue;

    const a = ACTIONS[c.action];
    const actionAdv = choix[o].action;
    const opposee = passe[o] && !sansFamille(actionAdv) ? ACTIONS[actionAdv] : null;
    let speDeclenchee = !!c.speciale;

    switch (a.famille) {
      case 'attaque': {
        if (l.bonusFeinte > 0) bonusUtilise[j] = true;
        const C = REGLES.combos;
        const combo = comboDebut[j];
        if (combo === 'Passage arrière amenée au sol') {
          log(e, `Combo « ${combo} » : ${l.def.nom} enchaîne matraquage et ceinture arrière (+${C.passageDansLeDos.points}).`);
        } else if (combo === 'Enchaînement aux jambes') {
          log(e, `Combo « ${combo} » : ${l.def.nom} passe de la simple à la double jambe (+${C.enchainementJambes.points}).`);
        } else if (combo === 'Feinte puis Simple jambe') {
          log(e, `Combo « ${combo} » : ${l.def.nom} feinte puis plonge sur la jambe (+${C.feinteSimple.points}).`);
        } else if (combo === 'Double sortie de zone') {
          log(e, `Combo « ${combo} » : ${l.def.nom} pousse encore son adversaire hors de la zone, averti pour passivité (+${C.sortieSortie.points}).`);
        }
        if (combo === 'Bras roulé puis 1 jambe 2 jambe') {
          // Le combo vaut 10 points en tout, et la période se termine.
          log(e, `Combo « ${combo} » : ${l.def.nom} projette son adversaire, ${C.brasRouleProjection.points} points et fin de la période !`);
          marquer(e, j, C.brasRouleProjection.points, combo);
          finPeriodeCombo = true;
        } else {
          // Combat BD : la grosse attaque réussie sur une ouverture marque un bonus ; jamais plus de `maxPointsAction`.
          const surOuverture = !!e.bd && estGrosseAttaque(a.id) && (l.ouverture ?? 0) > 0;
          const brut = valeurAttaque(e, j, a.id, endDebut) + (surOuverture ? REGLES.combatBD.regles.bonusOuverture : 0);
          marquer(e, j, e.bd ? Math.min(brut, REGLES.combatBD.regles.maxPointsAction) : brut,
            `${a.nom}${l.bonusFeinte > 0 ? ' + bonus de feinte' : ''}${surOuverture ? ' + bonus d\'ouverture' : ''}`);
        }
        if (a.id === 'attaque_base') {
          retirerEndurance(adv, REGLES.attaqueBase.perteEnduranceAdverse);
          log(e, `L'attaque de ${l.def.nom} fatigue ${adv.def.nom} : −${REGLES.attaqueBase.perteEnduranceAdverse} d'endurance.`);
        }
        if (a.id === 'tour_hanche') {
          retirerEndurance(adv, REGLES.tourHanche.perteEnduranceAdverse);
          log(e, `${adv.def.nom} est étourdi par le tour de hanche : −${REGLES.tourHanche.perteEnduranceAdverse} d'endurance.`);
        }
        if (a.id === 'bras_roule' && zoneEndurance(adv.endurance, adv.def.enduranceMax, adv.def) === 'rouge' && reussit(hasard, REGLES.brasRoule.chance)) {
          marquer(e, j, REGLES.brasRoule.points, `${a.nom} : ${adv.def.nom} est dans le rouge`);
        }
        if (a.id === 'grande_projection' && fam[o] === 'feinte') {
          marquer(e, j, REGLES.unDeuxJambes.pointsSurFeinte, `${a.nom} sur une feinte : enchaînement au sol`);
        }
        if (a.id === 'simple_jambe') {
          interdire(o, { actions: ['matraquage'] });
          log(e, `${adv.def.nom} ne pourra pas matraquer au prochain tour.`);
        }
        if (a.id === 'ceinture_arriere') {
          interdire(o, { familles: ['contre'] });
          log(e, `${adv.def.nom} ne pourra pas contrer au prochain tour.`);
          tombeFixe[j] = REGLES.ceintureArriere.chanceTombe;
        }
        if (a.id === 'german_suplex') tombeFixe[j] = REGLES.germanSuplex.chanceTombe;
        if (combo === 'Changement de niveau puis Double jambe') {
          // Fatigue l'adversaire : 2 d'endurance, puis le double à chaque nouveau combo du combat (2, 4, 8, puis 8).
          const perte = Math.min(C.niveauDouble.perteMax, C.niveauDouble.perte * 2 ** (l.combosNiveauDouble ?? 0));
          l.combosNiveauDouble = (l.combosNiveauDouble ?? 0) + 1;
          retirerEndurance(adv, perte);
          log(e, `Combo « ${combo} » : ${l.def.nom} épuise son adversaire, −${perte} d'endurance.`);
        }
        if (combo === 'Parade puis Tour de hanche') {
          interdire(o, { seulement: [...C.paradeHanche.seulement] });
          log(e, `Combo « ${combo} » : ${l.def.nom} enchaîne ; au prochain tour, son adversaire ne pourra que défendre ou feinter.`);
        }
        if (c.speciale) tombe.add(j);
        break;
      }

      case 'defense': {
        const bloque = opposee?.famille === 'attaque';
        if (c.speciale) marquer(e, j, REGLES.speciale.pointsDefense, `${a.nom} spéciale : renversement`);
        else if (a.points > 0 && bloque && a.id !== 'parade') { // (la Parade a déjà marqué son point)
          // Sprawl : 4 points quand il stoppe une Double jambe ou l'attaque qui terminait un combo, mais il lui coûte 2 d'endurance.
          const surDouble = opposee!.id === 'double_jambe';
          const gros = a.id === 'sprawl' && (surDouble || comboDebut[o] !== null);
          const enPlus = gros ? REGLES.sprawlSurDoubleJambe : 0;
          marquer(e, j, a.points + enPlus, `${a.nom}${gros ? (surDouble ? ' sur la double jambe' : ' sur un combo') : ''}`);
          if (gros) {
            retirerEndurance(l, REGLES.sprawlPerteEndurance);
            log(e, `Ce gros sprawl coûte ${REGLES.sprawlPerteEndurance} d'endurance à ${l.def.nom}.`);
          }
        }
        if (bloque && a.id === 'parade') {
          retirerEndurance(adv, REGLES.parade.perteAttaquant);
          log(e, `La parade de ${l.def.nom} fatigue ${adv.def.nom} : −${REGLES.parade.perteAttaquant} d'endurance.`);
        }
        if (bloque && REGLES.grossesAttaques.includes(opposee!.id)) {
          retirerEndurance(adv, REGLES.grosseAttaqueBloquee.perte);
          log(e, `${adv.def.nom} s'épuise sur sa grosse attaque bloquée : −${REGLES.grosseAttaqueBloquee.perte} d'endurance.`);
        }
        if (a.id === 'esquive') {
          // L'esquive ne fait pas récupérer, mais peut donner l'initiative quand elle évite une attaque.
          const vision = bloque && reussit(hasard, REGLES.esquive.chanceInitiative);
          if (vision) {
            initiativeSuivante[j] = true;
            log(e, `${l.def.nom} esquive et gagne la Vision de jeu pour le prochain tour.`);
          }
          if (bloque) {
            interdire(o, { actions: ['parade', 'defense'] });
            log(e, `${adv.def.nom} ne pourra ni parer ni défendre au prochain tour.`);
          }
          // Monde ouvert seulement : une attaque aux jambes esquivée laisse une occasion de prendre le dos, si
          // l'esquive a donné la Vision de jeu (le tirage ci-dessus ; `condition` « toujours » : à chaque fois).
          const PD = REGLES.priseDeDos;
          if (bloque && e.monde && PD.actif && PD.attaques.includes(opposee!.id) && (vision || PD.condition === 'toujours')) {
            e.occasionDos = { joueur: j, periode: e.periode };
          }
        } else {
          const R = REGLES.recuperationDefense;
          const taux = l.endurance < l.def.enduranceMax / 2 ? R.sousMoitie : R.auDessus;
          ajouterEndurance(l, taux * l.def.enduranceMax);
          log(e, `${l.def.nom} récupère ${Math.round(taux * 100)} % d'endurance.`);
        }
        break;
      }

      case 'contre': {
        const ench = l.bonusEnchainement ? REGLES.speciale.bonusEnchainementFeinte : 0;
        const bf = l.bonusFeinte > 0 ? REGLES.bonusFeinte : 0; // bonus de feinte : sert aussi au contre
        if (bf) bonusUtilise[j] = true;
        const extras = `${ench ? ' + enchaînement' : ''}${bf ? ' + bonus de feinte' : ''}`;
        if (opposee?.famille === 'attaque') {
          const v = valeurAttaque(e, o, opposee.id, endDebut);
          // La Relance (non spéciale) ne renvoie que la moitié des points (arrondie au-dessus).
          const moitie = a.id === 'relance' && !c.speciale;
          const EC = REGLES.combos.esquiveContre, FC = REGLES.combos.feinteContre;
          const avant = l.derniereReussie;
          const feinteAvant = !!avant && ACTIONS[avant].famille === FC.avantFamille;
          const combo = avant === EC.avant ? EC.points : feinteAvant ? FC.points : 0;
          if (avant === EC.avant) {
            log(e, `Combo « Esquive et relance » : ${l.def.nom} prend l'attaque à contretemps (+${combo}), sa prochaine attaque coûtera ${EC.rabaisAttaque} de moins.`);
            rabaisSuivant[j] = EC.rabaisAttaque;
          }
          else if (combo) log(e, `Combo « Feinte et contre » : ${l.def.nom} a trompé son adversaire, puis prend son attaque (+${combo}).`);
          const renvoi = (moitie ? Math.ceil(v * REGLES.relance.partRenvoyee) : v) + combo;
          marquer(e, j, renvoi + ench + bf, `${a.nom} : ${moitie ? 'la moitié des points' : 'points'} de l'attaque renvoyés${extras}`);
          const perte = REGLES.grossesAttaques.includes(opposee.id) ? REGLES.grosseAttaqueContree : perteDesequilibre(v);
          retirerEndurance(adv, perte * adv.def.enduranceMax);
          log(e, `${adv.def.nom} est déséquilibré et perd ${Math.round(perte * 100)} % d'endurance.`);
          if (a.id === 'cravate' && REGLES.attaquesAuxJambes.includes(opposee.id)) {
            retirerEndurance(adv, REGLES.cravate.perteEndurance);
            log(e, `${l.def.nom} raffute sur l'attaque aux jambes : ${adv.def.nom} perd ${REGLES.cravate.perteEndurance} d'endurance de plus.`);
          }
          if (a.id === 'cravate') {
            if (reussit(hasard, REGLES.cravate.chanceDos)) marquer(e, j, REGLES.cravate.pointsDos, `${a.nom} : passage dans le dos`);
            if (reussit(hasard, REGLES.cravate.chanceAttaqueRatee)) {
              adv.attaqueRatee = true;
              log(e, `${adv.def.nom} est sonné par le raffut : sa prochaine attaque échouera.`);
            }
          }
        } else if (a.id === 'relance' && c.speciale) {
          // Relance spéciale sans point à renvoyer : amenée au sol (2) puis sortie (1), à coup sûr.
          marquer(e, j, REGLES.relance.pointsSpecialeSansRenvoi + ench + bf, `${a.nom} spéciale : amenée au sol puis sortie${extras}`);
        } else if (a.id === 'relance' && opposee?.famille === 'defense') {
          marquer(e, j, REGLES.relance.pointsSurDefense + ench + bf, `${a.nom} : la défense est surprise${extras}`);
        } else if (c.speciale && opposee?.famille === 'defense') {
          marquer(e, j, REGLES.speciale.pointsContreSurDefense + ench + bf, `${a.nom} spécial : amenée au sol${extras}`);
        } else if (ench || bf) {
          marquer(e, j, ench + bf, `${a.nom} réussi :${extras.slice(2)}`);
        }
        // Combat BD : ce blocage est remplacé par le verrou « contre réussi = pas de défense en face » (un seul verrou à la fois).
        if (a.id === 'contre' && !e.bd) {
          interdire(o, { actions: ['contre', 'relance'] });
          log(e, `${adv.def.nom} ne pourra ni contrer ni relancer au prochain tour.`);
        }
        if (c.speciale) {
          const famAdv = fam[o];
          if (famAdv === 'attaque' || famAdv === 'feinte') tombe.add(j);
          else {
            speDeclenchee = false;
            log(e, `Le contre spécial de ${l.def.nom} ne se déclenche que face à une attaque ou une feinte : pas de tentative de tombé.`);
          }
        }
        break;
      }

      case 'feinte':
        if (c.speciale) {
          marquer(e, j, REGLES.speciale.pointsFeinte, `${a.nom} spéciale : l'adversaire glisse`);
          enchainementSuivant[j] = true;
          log(e, `${l.def.nom} pourra enchaîner : +${REGLES.speciale.bonusEnchainementFeinte} si son attaque ou son contre réussit au prochain tour.`);
        } else if (a.id === 'changement_niveau') {
          incontrableSuivant[j] = true;
          initiativeSuivante[j] = true;
          log(e, `${l.def.nom} change de niveau : son attaque du prochain tour ne pourra pas être contrée, et il gagne la Vision de jeu.`);
        } else bonusSuivant[j] = true;
        if (a.id === 'tricotage') {
          // Chaque Tricotage réussi d'affilée use un peu plus le tricoteur ; le 2e d'affilée (et les suivants) marque.
          const T = REGLES.tricotage, n = (l.tricotages ?? 0) + 1;
          const perte = T.pertes[Math.min(n, T.pertes.length) - 1];
          retirerEndurance(l, perte);
          log(e, `${l.def.nom} tricote : −${perte} d'endurance pour lui.`);
          if (comboDebut[j] === 'Tricotage') {
            log(e, `Combo « Tricotage » : ${l.def.nom} tricote encore (+${T.points}).`);
            marquer(e, j, T.points, 'combo Tricotage');
            l.surcoutTricotage = (l.surcoutTricotage ?? 0) + T.surcout;
          }
        }
        if (a.id === 'matraquage') {
          retirerEndurance(adv, REGLES.matraquage.perteEndurance * adv.def.enduranceMax);
          adv.malusPrecisionTours = REGLES.matraquage.tours;
          log(e, `${adv.def.nom} perd 5 % d'endurance et 5 % de précision sur ses attaques pendant 2 tours.`);
        }
        if (opposee?.famille === 'defense') {
          retirerEndurance(adv, REGLES.feinteSurDefense.perteEndurance * adv.def.enduranceMax);
          log(e, `${adv.def.nom} perd 10 % d'endurance sur la feinte.`);
          if (reussit(hasard, REGLES.feinteSurDefense.chanceInitiative)) {
            initiativeSuivante[j] = true;
            log(e, `${l.def.nom} gagne la Vision de jeu pour le prochain tour.`);
          }
        }
        break;
    }
    if (speDeclenchee) l.reductionSpeciale = true;
  }

  // 5. Combo : 3 actions réussies d'affilée dont au moins 2 attaques.
  for (const j of LES_DEUX) {
    const l = J[j];
    l.historique.push({ reussie: res[j] === 'gagne', attaque: res[j] === 'gagne' && fam[j] === 'attaque' });
    if (l.historique.length > REGLES.combo.actions) l.historique.shift();
    const h = l.historique;
    if (
      h.length === REGLES.combo.actions &&
      h.every((x) => x.reussie) &&
      h.filter((x) => x.attaque).length >= REGLES.combo.attaquesMin
    ) {
      log(e, `Combo pour ${l.def.nom} !`);
      tombe.add(j);
      l.historique = [];
    }
  }

  // 6. Pression : 3 tours d'affilée sans attaque ni contre.
  for (const j of LES_DEUX) {
    const l = J[j];
    if (fam[j] === 'attaque' || fam[j] === 'contre') {
      l.toursSansAttaque = 0;
    } else if (++l.toursSansAttaque >= REGLES.pression.tours) {
      log(e, `Pénalité de passivité pour ${l.def.nom}.`);
      if (options.rateTout !== autre(j)) marquer(e, autre(j), REGLES.pression.points, 'passivité adverse');
      l.toursSansAttaque = 0;
    }
  }

  // 7. Tentatives de tombé.
  for (const j of LES_DEUX) {
    const tente = tombe.has(j) ? tenterTombe(e, j, endDebut, hasard, options)
      : tombeFixe[j] !== null ? tenterTombe(e, j, endDebut, hasard, options, tombeFixe[j]!) : false;
    if (tente) {
      finirCombat(e, j, 'tombe');
      return e;
    }
  }

  // 8. Épuisement : 3 tours à 0 d'endurance = tombé. En durée infinie (plus de récupération),
  // 3 tours sans pouvoir payer aucune action comptent aussi, sinon le combat ne finirait jamais.
  for (const j of LES_DEUX) {
    const l = J[j];
    const aBout = l.endurance <= 0
      || (!!e.infini && e.tourGlobal >= (e.epuisementDes ?? REGLES.infini.debutEpuisement) && actionsHorsFuite(e, j).length === 0);
    l.toursSansEndurance = aBout ? l.toursSansEndurance + 1 : 0;
    // Hors durée infinie (09/12/2026) : plus de tombé automatique ; au 4e tour de Lutte, l'adversaire tente le tombé.
    if (e.infini && l.toursSansEndurance >= REGLES.toursSansEnduranceAvantTombe && options.rateTout !== autre(j)) {
      log(e, `${l.def.nom} est épuisé depuis 3 tours et se fait tomber.`);
      finirCombat(e, autre(j), 'tombe');
      return e;
    }
  }

  // 8 bis. Récupération régulière : tous les 2 tours, part × récupération × barre d'endurance,
  // avec la précision du lutteur comme chance de réussite.
  const RR = REGLES.recuperationReguliere;
  const intervalle = intervalleRecuperation(e);
  if (e.tour % intervalle === 0) {
    for (const j of LES_DEUX) {
      const l = J[j];
      if (l.endurance <= 0) continue;
      if (reussit(hasard, chanceReussite(precisionDe(l.endurance), l.def.enduranceMax, l.def))) {
        const gain = RR.part * l.def.recuperation * l.def.enduranceMax;
        ajouterEndurance(l, gain);
        log(e, `${l.def.nom} récupère ${Math.round(gain * 10) / 10} d'endurance (tous les ${intervalle} tours).`);
      }
    }
  }

  // Combat BD : préparations (ouverture, spéciale) et verrous du tour suivant (REGLES.combatBD.regles).
  const ouvertureSuivante: [boolean, boolean] = [false, false], specialeSuivante: [boolean, boolean] = [false, false];
  if (e.bd) {
    const B = REGLES.combatBD.regles;
    for (const j of LES_DEUX) {
      const f = fam[j];
      if (!f) continue;
      const o = autre(j);
      if (res[j] === 'gagne') {
        // Ce que cette réussite est, pour les préparations : sa famille, et « petiteAttaque » pour une attaque de petit coût.
        const id = choix[j].action as IdAction;
        const quoi = [f as string, ...(f === 'attaque' && !estGrosseAttaque(id) ? ['petiteAttaque'] : [])];
        const prepare = (cible: 'ouverture' | 'speciale') => sourcesPreparationBD(J[j], cible).some((x) => quoi.includes(x) && !(x === 'attaque'));
        if (prepare('ouverture')) {
          ouvertureSuivante[j] = true;
          if (actionsDe(J[j]).some(estGrosseAttaque)) log(e, `${J[j].def.nom} a trouvé l'ouverture : ses grosses attaques sont prêtes au prochain tour.`);
        }
        if (prepare('speciale')) {
          specialeSuivante[j] = true;
          log(e, `${J[j].def.nom} a préparé son action spéciale.`);
        }
      }
      // Un seul verrou à la fois : celui du combat BD ne s'ajoute pas à un blocage déjà posé par une action.
      if (res[j] === 'perd' && f === 'defense' && !interditSuivant[j]) {
        interdire(j, { familles: [B.verrouDefenseRatee as Famille], raison: 'defenseRatee' });
        log(e, `Défense ratée : ${J[j].def.nom} ne pourra pas jouer de ${B.verrouDefenseRatee} au prochain tour.`);
      }
      if (res[j] === 'gagne' && f === 'contre' && !interditSuivant[o]) {
        interdire(o, { familles: [B.verrouContreReussi as Famille], raison: 'contreAdverse' });
        log(e, `Contre réussi : ${J[o].def.nom} ne pourra pas jouer de ${B.verrouContreReussi === 'defense' ? 'défense' : B.verrouContreReussi} au prochain tour.`);
      }
    }
  }

  // 9. Préparation du tour suivant.
  for (const j of LES_DEUX) {
    // Bonus de feinte : relancé pour 2 tours par une feinte réussie, retiré une fois servi, sinon un tour de moins.
    J[j].bonusFeinte = bonusSuivant[j] ? REGLES.toursBonusFeinte : bonusUtilise[j] ? 0 : Math.max(0, J[j].bonusFeinte - 1);
    J[j].bonusEnchainement = enchainementSuivant[j];
    J[j].initiative = initiativeSuivante[j];
    J[j].attaqueIncontrable = incontrableSuivant[j];
    J[j].interdit = interditSuivant[j];
    if (e.bd) {
      const duree = REGLES.combatBD.regles.ouvertureTours + (atoutBD(J[j]).dureeEnPlus ?? 0);
      J[j].ouverture = ouvertureSuivante[j] ? duree : Math.max(0, (J[j].ouverture ?? 0) - 1);
      // La spéciale jouée consomme sa préparation.
      J[j].specialePrete = specialeSuivante[j] ? duree : choix[j].speciale ? 0 : Math.max(0, (J[j].specialePrete ?? 0) - 1);
    }
    if (e.bd) {
      // Recharges : un tour de moins pour celles qui courent, puis celle de l'action qui vient d'être jouée.
      const r: Partial<Record<IdAction, number>> = {};
      // Atouts : la feinte réussie du rusé enlève des tours en plus ; les recharges de l'endurant sont plus courtes.
      const A = atoutBD(J[j]), joue = choix[j].action;
      const enMoins = 1 + (res[j] === 'gagne' && !sansFamille(joue) && ACTIONS[joue].famille === 'feinte' ? A.feinteRecharge ?? 0 : 0);
      for (const [k, n] of Object.entries(J[j].recharges ?? {})) if (n! > enMoins) r[k as IdAction] = n! - enMoins;
      if (!sansFamille(joue) && options.sansReponse !== j) {
        const court = A.rechargeEnMoins ?? 0;
        const n = Math.max(0, rechargeDe(joue) - court);
        if (n > 0) r[joue] = n;
        const nf = Math.max(0, (REGLES.combatBD.regles.rechargeFamille[ACTIONS[joue].famille] ?? 0) - court);
        if (nf > 0) for (const a of actionsDe(J[j])) if (a !== 'fuite' && ACTIONS[a].famille === ACTIONS[joue].famille) r[a] = Math.max(r[a] ?? 0, nf);
      }
      J[j].recharges = r;
    }
    J[j].rabaisAttaque = rabaisSuivant[j];
    const id = choix[j].action;
    const reussie = res[j] === 'gagne' && !sansFamille(id);
    J[j].derniereReussie = reussie ? id as IdAction : null;
    J[j].tricotages = reussie && id === 'tricotage' ? (J[j].tricotages ?? 0) + 1 : 0;
    if (id !== 'lutte') J[j].luttesDAffilee = 0;
  }
  e.tourGlobal++;

  const ecart = J[0].score - J[1].score;
  if (e.termine) return e;
  // Fuite stratégique : 8 dans le combat = combat perdu ; 4 dans la période = période perdue (le combat, s'il n'y en a qu'une).
  const fautif = matchPerdu ?? periodePerdue;
  if (fautif !== null) {
    if (matchPerdu !== null || e.rapide) finirCombat(e, autre(fautif), 'periodes');
    else finirPeriode(e, autre(fautif), 'fuites répétées de son adversaire');
    return e;
  }
  // Combo Bras roulé puis 1 jambe 2 jambe : la période se termine tout de suite (pas en durée infinie).
  if (finPeriodeCombo && !e.infini) {
    const g = gagnantPeriode(e, hasard, options.rateTout);
    if (e.rapide) { log(e, `Fin de la période sur le combo : ${J[0].score} - ${J[1].score}.`); finirCombat(e, g, 'periodes'); }
    else finirPeriode(e, g, 'combo');
    return e;
  }
  if (e.infini) {
    // Durée infinie : le combat continue jusqu'au tombé (combo, action spéciale, épuisement) ou l'abandon.
    e.tour++;
    return e;
  }
  if (e.rapide) return finTourRapide(e, ecart, hasard, options.rateTout);
  if (finParEcart(e)) {
    // supériorité technique : la période est finie
  } else if (e.tour >= toursPeriode(e)) {
    finirPeriode(e, gagnantPeriode(e, hasard, options.rateTout), 'fin de la période');
  } else {
    e.tour++;
  }
  return e;
}
