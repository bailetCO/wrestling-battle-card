// Le cerveau du lutteur dirigé par le jeu (Corentin, 10/12/2026). Aucun affichage ici.
// Dans le MONDE OUVERT seulement pour l'instant : les autres modes gardent l'ancien ordinateur (src/moteur/ia.ts).
//
// UN SEUL cerveau pour les trois niveaux. Il ne recopie pas les règles : il JOUE le tour à blanc avec le vrai moteur
// (`jouerTour`), pour chacune de ses actions face à chacune des actions possibles de l'adversaire, puis il note la
// situation obtenue (`valeurEtat`) : score, tours restants, écart de 10 points, périodes gagnées, endurance et
// zones, bonus en attente, combos prêts, passivité, Luttes d'affilée, prise de dos… Tout ce que le moteur sait
// faire (tombé, second souffle, bras tiré, sortie de zone, double endurance…), le cerveau le voit donc aussi.
//
// Il ne triche pas : aucun bonus de chiffres, et il ne connaît jamais l'action du joueur. Avec la Vision de jeu il
// reçoit, comme le joueur, 2 actions dont la vraie, sans savoir laquelle.
//
// Les niveaux : l'expert (quelques boss du monde) est le cerveau à pleine puissance ; le fort sait tout mais hésite
// parfois entre deux choix qui se valent presque ; le normal et le facile font des ERREURS DE DÉBUTANT (REGLES.cerveau.niveaux),
// chacune tirée au hasard à sa fréquence : attaquer fatigué, oublier un combo, laisser filer une avance, mal lire
// la Vision de jeu, gaspiller ou oublier l'action spéciale, s'entêter dans la même action. Le style (src/moteur/styles.ts) pèse sur les choix sans changer
// ce que le cerveau sait.

import { ACTIONS, REGLES } from './config';
import {
  aPreparer, actionsDe, estGrosseAttaque, toursDeRecharge, actionsHorsFuite, actionsJouables, chanceDosOrdi, comboPossible, coutDuTour, coutSpeciale, jouerTour, occasionDos, peutJouerSpeciale, seuilPrecision, seuilRouge, souffleDispo,
  toursPeriode,
} from './combat';
import { creerHasard, reussit, type Hasard } from './hasard';
import type { Niveau } from './ia';
import type { StyleLutte } from './styles';
import type { Choix, EtatCombat, EtatLutteur, Famille, Joueur } from './types';

const autre = (j: Joueur): Joueur => (j === 0 ? 1 : 0);
const sigmoide = (x: number) => 1 / (1 + Math.exp(-x));
const memeChoix = (a: Choix, b: Choix) => a.action === b.action && !!a.speciale === !!b.speciale;
const familleDe = (c: Choix): Famille | null => (c.action === 'lutte' || c.action === 'souffle' || c.action === 'fuite' ? null : ACTIONS[c.action].famille);

// Ce que le cerveau regarde pour cette décision. Une erreur de débutant éteint un de ces savoirs.
export interface Savoirs {
  endurance: boolean; // il regarde sa propre barre d'endurance (sinon : il attaque fatigué)
  contexte: boolean; // il gère le score : avance à défendre, retard à combler, fin de période (sinon : il laisse filer)
  combos: boolean; // il pense à ses combos (sinon : il les oublie)
}
export const TOUT_SAVOIR: Savoirs = { endurance: true, contexte: true, combos: true };

// Les niveaux du cerveau : les trois niveaux du jeu, plus l'expert (pleine puissance), qui n'existe que dans le monde ouvert.
export type NiveauCerveau = Niveau | 'expert';
export const NIVEAUX_CERVEAU: NiveauCerveau[] = ['facile', 'normal', 'fort', 'expert'];

type ReglageNiveau = (typeof REGLES.cerveau.niveaux)[NiveauCerveau];
const reglage = (niveau: NiveauCerveau): ReglageNiveau => REGLES.cerveau.niveaux[niveau];

// Le niveau du cerveau pour un adversaire du monde ouvert. `qui` : comme pour son style (« toto », l'identifiant
// d'un gardien…). Les personnages de REGLES.cerveau.niveauExpert luttent en expert, quel que soit le niveau annoncé.
export const niveauCerveauMonde = (qui: string | null, niveau: NiveauCerveau): NiveauCerveau =>
  (qui !== null && REGLES.cerveau.niveauExpert.personnages.includes(qui) ? 'expert' : niveau);

// ---------- Noter une situation ----------

// Ce que valent, en points, les avantages qu'un lutteur a en réserve pour le tour suivant.
function reserve(e: EtatCombat, j: Joueur, s: Savoirs, niveau: NiveauCerveau): number {
  const R = REGLES.cerveau.reserve;
  const l = e.joueurs[j];
  let v = 0;
  if (l.bonusFeinte > 0) v += R.bonusFeinte;
  if (l.bonusEnchainement) v += R.bonusEnchainement;
  if (l.initiative) v += R.visionDeJeu;
  if (l.attaqueIncontrable) v += R.attaqueIncontrable;
  if (l.reductionSpeciale) v += R.demiCout;
  if (l.rabaisAttaque) v += R.rabaisAttaque;
  if (l.interdit) v -= R.actionBloquee;
  if (l.attaqueRatee) v -= R.attaqueRatee;
  if (l.malusPrecisionTours > 0) v -= R.malusPrecision;
  // Passivité : encore un tour sans attaque ni contre et l'adversaire marque.
  if (l.toursSansAttaque >= REGLES.pression.tours - 1) v -= R.menacePassivite;
  // Luttes d'affilée : à la 4e, l'adversaire peut tenter le tombé.
  if ((l.luttesDAffilee ?? 0) > 0) v -= R.lutteDAffilee * (l.luttesDAffilee ?? 0);
  // Deux actions réussies dont une attaque : une attaque réussie de plus et c'est le combo (tentative de tombé).
  const h = l.historique;
  if (s.combos && h.length >= 2 && h[h.length - 1].reussie && h[h.length - 2].reussie && (h[h.length - 1].attaque || h[h.length - 2].attaque)) v += R.comboTroisActions;
  // Un combo de deux actions est prêt (l'action d'avant a réussi, la suite est sur sa carte).
  if (s.combos && l.derniereReussie && l.endurance > 0) {
    for (const a of l.def.actions) if (comboPossible(e, j, a)) { v += R.comboPret; break; }
  }
  // Monde ouvert : l'occasion de prendre le dos (le bouton éphémère), selon la chance de la saisir.
  if (occasionDos(e) === j) v += REGLES.priseDeDos.points * (j === 1 ? chanceDosOrdi(niveau) : REGLES.cerveau.chanceDosJoueur);
  return v;
}

// Ce que vaut l'endurance d'un lutteur pour la fin de la période, en points : chaque point d'endurance compte, et
// sortir de la zone verte coûte (des actions ratées), plus encore dans le rouge ou à zéro (Lutte seulement).
function forme(l: EtatLutteur, part: number, poids: number): number {
  const F = REGLES.cerveau.forme;
  const max = l.def.enduranceMax;
  let v = l.endurance * F.parPoint * poids;
  if (l.endurance <= 0) v -= F.aZero;
  else if (l.endurance < seuilRouge(max)) v -= F.zoneRouge;
  else if (l.endurance < seuilPrecision(max, l.def)) v -= F.zoneOrange;
  return v * part;
}

// L'endurance qu'il aura au début de la période suivante (elle remonte à la pause).
const enduranceApresPause = (l: EtatLutteur) => Math.min(l.def.enduranceMax, l.endurance + l.def.recuperation * l.def.enduranceMax);

// La note d'une situation pour le joueur `j` : sa chance estimée de gagner le combat, entre 0 et 1.
// `poidsEndurance` : le style du lutteur (un endurant tient plus à sa barre).
export function valeurEtat(e: EtatCombat, j: Joueur, s: Savoirs = TOUT_SAVOIR, niveau: NiveauCerveau = 'fort', poidsEndurance = 1): number {
  if (e.termine) return e.vainqueur === j ? 1 : 0;
  const C = REGLES.cerveau;
  const o = autre(j);
  const moi = e.joueurs[j], lui = e.joueurs[o];
  const T = toursPeriode(e);
  const restants = e.mortSubite ? 1 : Math.max(0, T - e.tour + 1); // tours encore à jouer dans la période
  const part = Math.min(1, restants / T);
  let d = moi.score - lui.score;
  d += (reserve(e, j, s, niveau) - reserve(e, o, s, niveau)) * Math.min(1, restants / 2);
  // Sans le savoir « endurance », il ne regarde pas sa propre barre (il voit quand même celle de l'adversaire).
  d += (s.endurance ? forme(moi, part, poidsEndurance) : 0) - forme(lui, part, 1);
  // Combat BD : une ouverture en main vaut des points à venir (la grosse attaque est prête), si elle peut servir.
  if (e.bd && restants > 0) {
    const vaut = (x: Joueur) => (e.joueurs[x].ouverture && actionsDe(e.joueurs[x]).some((a) => estGrosseAttaque(a) && toursDeRecharge(e, x, a) === 0)
      ? REGLES.combatBD.regles.ordi.ouvertureVaut : 0);
    d += vaut(j) - vaut(o);
  }
  const periodes = moi.periodesGagnees - lui.periodesGagnees;
  if (!s.contexte) {
    // Il compte les points sans regarder où en est le combat : un point vaut toujours pareil.
    const S = C.sansContexte;
    return Math.max(0.01, Math.min(0.99, 0.5 + d * S.parPoint + periodes * S.parPeriode));
  }
  // À égalité en fin de période : le dernier qui a marqué l'emporte le plus souvent.
  if (moi.score === lui.score && e.dernierMarqueur !== null) d += e.dernierMarqueur === j ? C.dernierMarqueur : -C.dernierMarqueur;
  // Chance de gagner la période : l'écart de points pèse d'autant plus qu'il reste peu de tours.
  const p = sigmoide(d / (C.ecartParTour * Math.sqrt(Math.max(restants, C.toursMin))));
  if (e.rapide) return p;
  // Chance de gagner une période suivante : celui qui aura le plus d'endurance après la pause part devant.
  const avenir = ((s.endurance ? enduranceApresPause(moi) * poidsEndurance : enduranceApresPause(lui)) - enduranceApresPause(lui)) * C.avenirParPoint;
  const q = sigmoide(avenir);
  if (periodes > 0) return p + (1 - p) * q; // il mène 1 période à 0
  if (periodes < 0) return p * q;
  if (moi.periodesGagnees > 0) return p; // 1 partout : cette période décide
  return p * (q + (1 - q) * q) + (1 - p) * q * q; // 0 partout
}

// ---------- Jouer le tour à blanc ----------

// Les choix possibles d'un lutteur à ce tour : ses actions, ses actions spéciales, le second souffle ; sans rien
// à jouer, la Lutte. La Fuite stratégique n'y est que si REGLES.cerveau.fuite l'autorise (éteint : il ne fuit jamais).
export function choixPossibles(e: EtatCombat, j: Joueur, fuite = false): Choix[] {
  const jouables = actionsHorsFuite(e, j);
  const liste: Choix[] = jouables.map((action) => ({ action, speciale: false }));
  // Combat BD : l'action spéciale se passe d'ouverture, même pour une grosse attaque « à préparer ».
  const aPreparerBD = e.bd && e.joueurs[j].endurance > 0 ? actionsDe(e.joueurs[j]).filter((a) => aPreparer(e, j, a)) : [];
  for (const action of [...jouables, ...aPreparerBD]) if (peutJouerSpeciale(e, j, action)) liste.push({ action, speciale: true });
  if (liste.length === 0) liste.push({ action: 'lutte' });
  if (souffleDispo(e, j)) liste.push({ action: 'souffle' });
  if (fuite && actionsJouables(e, j).includes('fuite')) liste.push({ action: 'fuite' });
  return liste;
}

// Ce que l'adversaire joue d'habitude : chaque choix possible pèse d'autant plus que sa famille revient souvent dans
// ses dernières actions (les habitudes, visibles de tous). `lecture` à 0 : tous les choix pèsent pareil.
function poidsAdverses(e: EtatCombat, o: Joueur, adverses: Choix[], lecture: number): number[] {
  const A = REGLES.cerveau.adversaire;
  const hab = e.joueurs[o].habitudes;
  const w = adverses.map((c) => {
    if (c.action === 'souffle') return e.joueurs[o].endurance <= 0 ? A.souffleAZero : A.souffle;
    const f = familleDe(c);
    const n = f ? hab.filter((x) => x === f).length : 0;
    return (c.speciale ? A.speciale : 1) * (1 + n * lecture);
  });
  const total = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / total);
}

interface Tableau { miens: Choix[]; adverses: Choix[]; notes: number[][] }

// Le tableau des notes : pour chaque choix du cerveau (ligne) et chaque choix adverse (colonne), la note moyenne
// de la situation après le tour, joué `echantillons` fois avec le vrai moteur (les mêmes tirages pour toutes les cases).
function tableau(
  e: EtatCombat, j: Joueur, miens: Choix[], adverses: Choix[], graine: number, echantillons: number, s: Savoirs, niveau: NiveauCerveau, poidsEndurance: number, profondeur = 1,
): Tableau {
  const base: EtatCombat = { ...e, journal: [] };
  const notes = miens.map((m) => adverses.map((a) => {
    let total = 0;
    for (let k = 0; k < echantillons; k++) {
      const apres = j === 0 ? jouerTour(base, m, a, creerHasard(graine + k)) : jouerTour(base, a, m, creerHasard(graine + k));
      total += profondeur > 1 && !apres.termine ? valeurSuite(apres, j, graine + 7919 * (k + 1), s, niveau, poidsEndurance) : valeurEtat(apres, j, s, niveau, poidsEndurance);
    }
    return total / echantillons;
  }));
  return { miens, adverses, notes };
}

// Lire un tour plus loin : la note d'une situation devient ce que vaut le tour SUIVANT quand les deux jouent bien
// (chaque paire de choix jouée une fois à blanc, puis le meilleur mélange des deux côtés).
function valeurSuite(e: EtatCombat, j: Joueur, graine: number, s: Savoirs, niveau: NiveauCerveau, poidsEndurance: number): number {
  const t = tableau(e, j, choixPossibles(e, j), choixPossibles(e, autre(j)), graine, 1, s, niveau, poidsEndurance);
  const eq = equilibre(t.notes, REGLES.cerveau.toursEquilibreSuite);
  let v = 0;
  for (let i = 0; i < eq.lignes.length; i++) if (eq.lignes[i] > 0) for (let k = 0; k < eq.colonnes.length; k++) v += eq.lignes[i] * eq.colonnes[k] * t.notes[i][k];
  return v;
}

// La meilleure façon de mélanger ses choix quand l'adversaire fait de même (jeu à somme nulle, joué « à blanc »
// des deux côtés `tours` fois : chacun répond à la moyenne de ce que l'autre a joué jusque-là).
export function equilibre(notes: number[][], tours: number): { lignes: number[]; colonnes: number[] } {
  const n = notes.length, m = notes[0].length;
  const cl = new Array<number>(n).fill(0), cc = new Array<number>(m).fill(0);
  const sl = new Array<number>(n).fill(0), sc = new Array<number>(m).fill(0); // sommes des notes face aux choix passés
  let i = 0, k = 0;
  for (let t = 0; t < tours; t++) {
    cl[i]++; cc[k]++;
    for (let a = 0; a < n; a++) sl[a] += notes[a][k];
    for (let b = 0; b < m; b++) sc[b] += notes[i][b];
    i = 0; for (let a = 1; a < n; a++) if (sl[a] > sl[i]) i = a;
    k = 0; for (let b = 1; b < m; b++) if (sc[b] < sc[k]) k = b;
  }
  return { lignes: cl.map((x) => x / tours), colonnes: cc.map((x) => x / tours) };
}

// ---------- Les erreurs de débutant ----------

export interface Erreurs { attaquerFatigue: boolean; oublierCombo: boolean; laisserFilerAvance: boolean; gaspillerSpeciale: boolean; oublierSpeciale: boolean; seRepeter: boolean }
export const SANS_ERREUR: Erreurs = { attaquerFatigue: false, oublierCombo: false, laisserFilerAvance: false, gaspillerSpeciale: false, oublierSpeciale: false, seRepeter: false };

const estAttaque = (c: Choix) => familleDe(c) === 'attaque';

// Tire les erreurs de cette décision, chacune à la fréquence de son niveau. Une erreur n'est tirée que dans la
// situation où elle a un sens (être fatigué, avoir un combo prêt, mener, pouvoir jouer son action spéciale).
export function tirerErreurs(e: EtatCombat, j: Joueur, hasard: Hasard, niveau: NiveauCerveau): Erreurs {
  const E = reglage(niveau).erreurs;
  const l = e.joueurs[j];
  const jouables = choixPossibles(e, j);
  const fatigue = l.endurance < seuilPrecision(l.def.enduranceMax, l.def) && jouables.some(estAttaque);
  const combo = actionsHorsFuite(e, j).some((a) => comboPossible(e, j, a) !== null);
  const mene = l.score > e.joueurs[autre(j)].score && jouables.some(estAttaque);
  const dernier = e.derniersChoix?.[j];
  const repetable = !!dernier && !!familleDe(dernier) && jouables.some((c) => c.action === dernier.action && !c.speciale);
  const speciale = actionsHorsFuite(e, j).some((a) => peutJouerSpeciale(e, j, a));
  return {
    attaquerFatigue: fatigue && E.attaquerFatigue > 0 && reussit(hasard, E.attaquerFatigue),
    oublierCombo: combo && E.oublierCombo > 0 && reussit(hasard, E.oublierCombo),
    laisserFilerAvance: mene && E.laisserFilerAvance > 0 && reussit(hasard, E.laisserFilerAvance),
    gaspillerSpeciale: speciale && E.gaspillerSpeciale > 0 && reussit(hasard, E.gaspillerSpeciale),
    oublierSpeciale: speciale && E.oublierSpeciale > 0 && reussit(hasard, E.oublierSpeciale),
    seRepeter: repetable && E.seRepeter > 0 && reussit(hasard, E.seRepeter),
  };
}

const savoirsAvec = (x: Erreurs): Savoirs => ({ endurance: !x.attaquerFatigue, contexte: !x.laisserFilerAvance, combos: !x.oublierCombo });

// ---------- Choisir ----------

export interface Reflexion {
  choix: Choix; erreurs: Erreurs;
  miens: Choix[]; valeurs: number[]; // chaque choix possible et sa note (pour les tests et les mesures)
}

// Tire un choix : le meilleur, ou parfois un voisin presque aussi bon (`hesitation` : plus elle est grande, plus il
// s'écarte du meilleur ; à 0, toujours le meilleur). Les notes sont comparées « en cotes » : un écart compte autant
// quand le combat est presque gagné ou presque perdu qu'à égalité (sinon il jouerait n'importe quoi dès qu'il est mal).
const cote = (v: number) => Math.log(Math.max(1e-6, v) / Math.max(1e-6, 1 - v));
function tirerSelon(valeurs: number[], hesitation: number, hasard: Hasard): number {
  let best = 0;
  for (let i = 1; i < valeurs.length; i++) if (valeurs[i] > valeurs[best]) best = i;
  if (hesitation <= 0 || valeurs.length === 1) return best;
  const w = valeurs.map((v) => Math.exp((cote(v) - cote(valeurs[best])) / hesitation));
  let x = hasard() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; }
  return best;
}

// Le poids du style sur un choix : un petit plus (ou moins) selon sa famille, son action spéciale, son combo.
function biaisStyle(e: EtatCombat, j: Joueur, c: Choix, style: StyleLutte | null): number {
  if (!style) return 0;
  const S = REGLES.cerveau.styles[style];
  const f = familleDe(c);
  let b = f ? S.familles[f] ?? 0 : 0;
  if (c.speciale) b += S.speciale ?? 0;
  if (f && c.action !== 'lutte' && c.action !== 'souffle' && comboPossible(e, j, c.action)) b += S.combo ?? 0;
  return b * REGLES.cerveau.uniteStyle;
}

// Le choix secret du cerveau. `vues` : avec la Vision de jeu, les 2 actions montrées (dont la vraie, sans savoir
// laquelle) ; il ne garde alors que les choix adverses qui correspondent.
export function reflechir(
  e: EtatCombat, j: Joueur, hasard: Hasard, niveau: NiveauCerveau, style: StyleLutte | null = null, vues: readonly Choix['action'][] | null = null, erreursImposees?: Erreurs,
): Reflexion {
  const C = REGLES.cerveau;
  const N = reglage(niveau);
  const o = autre(j);
  const erreurs = erreursImposees ?? tirerErreurs(e, j, hasard, niveau);
  const s = savoirsAvec(erreurs);
  let miens = choixPossibles(e, j, C.fuite);
  // Il s'entête : il refait la même action qu'au tour d'avant, sans réfléchir (un joueur attentif le lit vite).
  if (erreurs.seRepeter) {
    const pareil = miens.filter((c) => c.action === e.derniersChoix?.[j]?.action && !c.speciale);
    if (pareil.length) return { choix: pareil[0], erreurs, miens: pareil, valeurs: [0] };
  }
  // Il gaspille son action spéciale : il la joue dès qu'il peut, sans regarder si c'est le moment.
  if (erreurs.gaspillerSpeciale) {
    const speciales = miens.filter((c) => c.speciale);
    if (speciales.length) miens = speciales;
  }
  // Il oublie qu'il a une action spéciale : elle ne lui vient pas à l'esprit ce tour-ci.
  else if (erreurs.oublierSpeciale) {
    const sans = miens.filter((c) => !c.speciale);
    if (sans.length) miens = sans;
  }
  // Il oublie son combo : l'action qui le terminerait ne lui vient pas à l'esprit.
  if (erreurs.oublierCombo) {
    const sans = miens.filter((c) => !familleDe(c) || !comboPossible(e, j, c.action as never));
    if (sans.length) miens = sans;
  }
  // Il attaque fatigué : il ne regarde pas sa barre, il ne pense qu'à attaquer (ni défense, ni second souffle).
  // Il laisse filer son avance : au lieu de la gérer, il continue d'attaquer comme si de rien n'était.
  if (erreurs.attaquerFatigue || erreurs.laisserFilerAvance) {
    const attaques = miens.filter(estAttaque);
    if (attaques.length) miens = attaques;
  }

  let adverses = choixPossibles(e, o);
  if (vues) {
    const vus = adverses.filter((c) => vues.includes(c.action));
    if (vus.length) adverses = vus;
  }
  if (miens.length === 1) return { choix: miens[0], erreurs, miens, valeurs: [0] };
  const poidsEnd = style ? C.styles[style].endurance ?? 1 : 1;
  const graine = Math.floor(hasard() * 4294967296);
  const t = tableau(e, j, miens, adverses, graine, N.echantillons, s, niveau, poidsEnd, N.profondeur ?? 1);
  // Ce que l'adversaire va jouer, selon le cerveau : un mélange de ses habitudes et de son meilleur jeu.
  const habitudes = poidsAdverses(e, o, adverses, N.lectureHabitudes);
  const eq = N.partEquilibre > 0 && !vues ? equilibre(t.notes, C.toursEquilibre) : null;
  const prevu = habitudes.map((h, k) => (eq ? (1 - N.partEquilibre) * h + N.partEquilibre * eq.colonnes[k] : h));
  let valeurs = t.notes.map((ligne) => ligne.reduce((somme, v, k) => somme + v * prevu[k], 0));
  // L'adversaire a la Vision de jeu : il verra mon action parmi 2 de ma carte. Le cerveau en tient compte : il
  // note chaque choix face à la meilleure réponse de l'adversaire aux 2 actions qu'il verrait.
  if (N.saitEtreVu && !vues && e.joueurs[o].initiative) valeurs = valeursVu(e, j, t, valeurs);
  // Le style : un plus ou un moins sur la cote de chaque choix.
  if (style) valeurs = valeurs.map((v, i) => sigmoide(cote(v) + biaisStyle(e, j, miens[i], style)));
  const i = tirerSelon(valeurs, vues ? 0 : N.hesitation, hasard);
  return { choix: miens[i], erreurs, miens, valeurs };
}

// L'adversaire voit mon action et un leurre (une autre action de ma carte), sans savoir laquelle est la vraie : il
// joue au mieux contre les deux. La note de chaque choix est la moyenne sur les leurres possibles.
function valeursVu(e: EtatCombat, j: Joueur, t: Tableau, sansVision: number[]): number[] {
  const carte = e.joueurs[j].def.actions;
  const ligneDe = (action: Choix['action']) => t.miens.findIndex((c) => c.action === action && !c.speciale);
  const part = REGLES.cerveau.partAdversaireQuiVoit;
  return t.miens.map((c, i) => {
    const leurres = carte.filter((a) => a !== c.action);
    if (leurres.length === 0) return sansVision[i];
    // L'adversaire voit l'action, pas si elle est spéciale : il raisonne sur l'action normale.
    const vraie = ligneDe(c.action) >= 0 ? ligneDe(c.action) : i;
    let total = 0;
    for (const leurre of leurres) {
      const fausse = ligneDe(leurre); // un leurre que je ne peux pas jouer ne trompe personne
      let pire = 0, notePire = Infinity;
      for (let k = 0; k < t.adverses.length; k++) {
        const vu = fausse >= 0 ? (t.notes[vraie][k] + t.notes[fausse][k]) / 2 : t.notes[vraie][k];
        if (vu < notePire) { notePire = vu; pire = k; }
      }
      total += t.notes[i][pire];
    }
    // L'adversaire ne lit pas toujours parfaitement : une part « il répond au mieux », le reste comme sans Vision.
    return part * (total / leurres.length) + (1 - part) * sansVision[i];
  });
}

// Le choix secret du lutteur dirigé par le jeu (monde ouvert).
export function choixCerveau(e: EtatCombat, j: Joueur, hasard: Hasard, niveau: NiveauCerveau, style: StyleLutte | null = null): Choix {
  return reflechir(e, j, hasard, niveau, style).choix;
}

// Avec la Vision de jeu : il voit 2 actions de l'adversaire (dont la vraie) et peut changer la sienne.
// Les erreurs de débutant : ne pas regarder (il garde son action), ou croire que la première montrée est la vraie.
export function reactionCerveau(
  e: EtatCombat, j: Joueur, choixActuel: Choix, vues: readonly Choix['action'][], hasard: Hasard, niveau: NiveauCerveau, style: StyleLutte | null = null,
): Choix {
  const V = reglage(niveau).vision;
  if (choixActuel.action === 'lutte' || vues.length === 0) return choixActuel;
  if (V.ignorer > 0 && reussit(hasard, V.ignorer)) return choixActuel;
  const cru = V.croireLaPremiere > 0 && reussit(hasard, V.croireLaPremiere) ? [vues[0]] : vues;
  // (Ses erreurs de ce tour sont celles de la Vision de jeu, ci-dessus : pas d'autre erreur tirée ici.)
  const r = reflechir(e, j, hasard, niveau, style, cru, SANS_ERREUR);
  // Il ne change que si c'est nettement mieux (sinon il garde son idée).
  const i = r.miens.findIndex((c) => memeChoix(c, choixActuel));
  const best = Math.max(...r.valeurs);
  if (i >= 0 && cote(r.valeurs[i]) >= cote(best) - REGLES.cerveau.margeChangement) return choixActuel;
  return r.choix;
}

// Coût d'un choix (pour les tests et les mesures).
export function coutChoix(e: EtatCombat, j: Joueur, c: Choix): number {
  if (c.action === 'lutte' || c.action === 'souffle') return 0;
  return c.speciale ? coutSpeciale(e, j, c.action) : coutDuTour(e, j, c.action);
}
