import { conseilDuCoach } from '../../moteur/conseil-coach';
import { defiToto, totoDefie } from '../../moteur/toto';
import { ficheStyle, styleAdversaireMonde } from '../../moteur/styles';
import { niveauCerveauMonde } from '../../moteur/cerveau';
import type { CombatMonde } from '../../moteur/monde';
import { abandonClasseOrdi } from './abandon-classe';
import { marquerClasseOrdi } from '../abandon-memoire';
import { enPriseEnMain } from '../prise-en-main';
import { avecBonusEquipe, coachDe, monBonusEquipe } from '../mon-equipe';
import { adversaireRejeu } from '../personnage-quetes';
import { noterDebutCombat } from './quitter-combat';
import { ouvrirCocoachTapis } from './cocoach-tapis';
import { lancerAreneTapis, lancerDuelTapis, lancerFantomeTapis, lancerGardienTapis, lancerRivalTapis, lancerTotoTapis } from './monde-tapis';
import { gardienSurTapis, surTapisMonde } from '../../moteur/tapis-monde';
import { ecranBD } from './combat-bd';
import { ecranTapis } from './combat-tapis';
import { ID_PERSONNAGE, enregistrerFiche } from '../personnage';
import { defCombattantMonde, lutteurParDefaut } from '../equipe-monde';
import { galonCombat, noterCombatGalon } from './mon-lutteur';
import { monUid, personnagesDuJour, piocheOrdi, tirer } from '../adversaires-ordi';
import { appliquerPhoto } from '../photos-cartes';
import { NOM_MATCH, type CleMatch } from '../tournoi';
import { dessinArbitre, imageArbitre } from '../arbitre';
import { evenementsDuTour, type EvenementTour } from '../evenements';
import { DEFIS, prochainDefi } from '../challenges';
import { moisUTC } from '../classement';
import { niveauOrdiRecherche } from '../recherche';
import { dessinLancement } from '../arbitre';
import { idCarteCreateur } from '../createurs';
import { ETIQUETTE_RESULTAT, resultatsDuTour, type ResultatAction } from '../resultats';
import { boutonSon, brancherBoutonSon } from './reglages-son';
import { boutonReactions, brancherReactions } from './reactions-combat';
import { jouer, vibrer } from '../son';
import { impact } from '../or-email';
import { coupMarque, delaiImpact, ligneRegle, totauxDuTour, type CoupMarque } from '../arene-or-email';
// Écran de combat : boutons, récapitulatif, mode Enchaînement, déroulé d'un tour et fenêtres.

import { PRESENTATION_COCOACH } from '../portrait';
import { fonctionVisible } from '../menu';
import { defiCoureur, defiRival, rivalPresent, gardienDe, fantomesDeLaSemaine, lundiDe, palierIle, refusIle, choixOrdinateur, sequenceOrdinateur, seuilPrecision, seuilRouge, zoneEndurance, chanceDuTour, ACTIONS, ACTIONS_POUR_TOUS, LUTTEURS, REGLES, ID_RIVAL, COCOACH_RIVAL, autoOuvert, bonusAutoExpert, creerCombat, chanceFortAuto, combatAuto, avecBonus, actionsJouables, estInterdite, chanceReussite, coutSpeciale, nomLocal, peutJouerSpeciale, precisionDe, trouverLutteur, souffleDispo, comboPossible, coutDuTour, pointsCombo, surcoutFatigue, intervalleRecuperation, niveauFatigue, toursPeriode, actionsAjoutables, speciaux, souffleAjoutable, validerSequence, apercuSequence, enduranceApres, coutALaPlace, TAILLE_SEQUENCE, niveauCarte, coutAction, palierMalik, defMalik, avecGrade, avecDeck, duelTraces, pasDe, REGLES as R_, type Choix, type DefLutteur, type Sequence, type EtatCombat, type EtatLutteur, type Face, type IdAction, type Joueur, type Niveau } from '../../moteur';
import { Partie, premierCombatCarriere, type TourJoue, type SequenceJouee } from '../partie';
import { EFFET_SPECIALE, ICONE, effetAction } from '../textes';
import { NOM_RARETE, activerReflets, carteHTML, faceCarte } from '../carte';
import { puissanceDe } from './filtres';
import { chronoDebutant, niveauCompte, defJouee, defJoueeAvec, defPossede, possede, styleDe, sauver } from '../collection';
import { compterAuto, defRenforcee, refusAuto, renfortDe, type ModeAuto } from '../auto';
import { jourDe } from '../club';
import { PAR_NATION, adversairesDe, etapeArene } from '../arene';
import { defRival, etoilesRival, niveauOrdiRival } from '../rival';
import { type IdTuto } from '../tutos';
import { ecranFinLigne, majStatutLigne } from './amis';
import { ecranArene } from './carriere';
import { defiAvis, refusAvisRecherche } from '../../moteur';
import { commencerTour, defiArene, defiHabitantTour, defiTour, duelTourDisponible, enduranceDepart, tourNeuve, type ModeTour } from '../../moteur';
import { ActionJouee, S, adv, app, echap, etatEnCours, famille, fmt, legendeFamille, libelleAction, moiNom, niveauOrdi, nouvelleGraine, pastilleNiveau, pct, vignette } from './commun';
import { ecranFin } from './fin';
import { arreterChrono, chrono } from './chrono';
import { gagnerTout, outilsTestVisibles } from '../test';
import { chargementAvantCombat } from '../chargement';
import { montrerAvantMatch } from './avant-match';
import { finCombatTournoi } from './tournois';
import { combatNoelEnCours, etapeCombatNoel } from './tournoi-noel';
import { combatChampionnatEnCours, etapeCombatChampionnat } from './championnat';
import { bulleCoach, ecranFinTutoriel, etapeGuidee, guiderBoutons } from './tutoriel';
import { bulleConseil, tourGuideEssai } from './tutos-courts';
import { icone } from './icones';

// ---------- Combat automatique ----------

export const quetesLigneComptees = new Set<string>(); // combats en ligne déjà comptés pour les quêtes // combat interclub de la saison sportive // le combat en cours (ou qui vient de finir) a été joué en automatique
export const autoDispo = () => autoOuvert(niveauCompte(S.collection));

// Bouton « Combat auto » à côté d'un bouton de combat (Carrière et tournois seulement, 28/11/2026) :
// actif à partir du niveau de compte 3, contre un adversaire déjà battu à la main dans ce mode, pas
// bloqué par une défaite en auto, et dans la limite de 5 combats auto par jour pour ce duo.
export function boutonAuto(attribut: string, valeur: string, mode: ModeAuto, moi: string, adversaire: string): string {
  if (!autoDispo()) return `<button class="secondaire bouton-auto" disabled>${icone('cadenas')} Combat auto · niveau ${R_.auto.niveauCompteMin}</button>`;
  const refus = refusAuto(S.collection, mode, moi, adversaire, jourDe());
  return refus
    ? `<button class="secondaire bouton-auto" disabled>${icone('cadenas')} Auto : ${refus}</button>`
    : `<button class="secondaire bouton-auto" ${attribut}${valeur ? `="${valeur}"` : ''}>${icone('puissance')} Combat auto</button>`;
}

// Mode du combat en cours pour l'auto : Carrière, tournoi, ou aucun (pas d'auto).
export const modeAutoEnCours = (): ModeAuto | null => (S.enTournoi !== null ? 'tournoi' : S.areneCtx && S.partie && !S.partie.etat.rapide ? 'carriere' : null);

export function texteAuto(): string {
  const p = Math.round(chanceFortAuto(niveauCompte(S.collection)) * 100);
  const expert = S.partie && bonusAutoExpert(niveauCompte(S.collection), S.partie.niveau) ? ', avec le bonus de niveau 10+' : '';
  return `${icone('puissance')} Combat joué en automatique${expert} (${p === 0 ? 'comme l\'ordinateur normal' : p === 100 ? 'comme l\'ordinateur fort' : `fort ${p} % du temps, normal sinon`}).`;
}

// Lance l'écran de combat, ou joue tout le combat d'un coup et montre directement la fin.
export function demarrer(auto: boolean) {
  noterDebutCombat(); // pour « Quitter le combat ? » (audit B5)
  // Combat au chrono sur le tapis 3D (REGLES.combatChrono.ecran.adversaires) : même préparation, un autre écran.
  if (bdPret) { const q = bdPret; bdPret = null; tapisPret = null; return ecranBD(q.qui, () => ecranCombat(), q.perso); }
  if (tapisPret) { const t = tapisPret; tapisPret = null; return ecranTapis(t.qui, t.perso, () => ecranCombat()); }
  // Combat auto : Carrière et tournois seulement, aux conditions de boutonAuto.
  const mode = modeAutoEnCours();
  const moi = S.partie?.idHumain ?? '';
  const lui = S.partie?.idOrdi ?? '';
  S.combatEnAuto = auto && autoDispo() && !!S.partie && !!mode && !refusAuto(S.collection, mode, moi, lui, jourDe());
  if (!S.combatEnAuto || !S.partie) return ecranCombat();
  compterAuto(S.collection, moi, lui, jourDe());
  // Au-dessus du niveau 10, l'auto gagne environ 3 fois sur 4 contre l'ordinateur.
  const bonus = bonusAutoExpert(niveauCompte(S.collection), S.partie.niveau);
  if (bonus) {
    const [moi, lui] = S.partie.etat.joueurs;
    S.partie.etat = creerCombat(avecBonus(moi.def, bonus), lui.def, { rapide: S.partie.etat.rapide });
  }
  const r = combatAuto(S.partie.etat, S.partie.hasard.graine, [{ chanceFort: chanceFortAuto(niveauCompte(S.collection)) }, { niveau: S.partie.niveau }]);
  S.partie.etat = r.etat;
  S.tours = r.tours.map((t) => ({ avant: t.avant, choixHumain: t.choix[0], choixOrdi: t.choix[1], ordiAChange: false, lignes: t.lignes }));
  for (const t of S.tours) for (const l of t.lignes) {
    const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
    if (m) S.scoresPeriodes.push([Number(m[1]), Number(m[2])]);
  }
  ecranCombat();
}


// ---------- Écran 2 : le combat ----------

// Bonus et états d'un lutteur (29/11/2026, demande de Corentin) : petites pastilles posées sur le haut de
// la zone d'illustration (elles ne prennent pas de place) ; un appui affiche l'effet en clair.
const pastilleBonus = (ico: string, texte: string, classe = '') =>
  `<button type="button" class="pastille-bonus ${classe}" data-bonus="${echap(texte)}" aria-label="${echap(texte)}" title="${echap(texte)}">${ico}</button>`;

export function badges(e: EtatCombat, j: Joueur): string {
  const l = e.joueurs[j];
  const b: [string, string][] = [];
  if (l.initiative) b.push(['👁', 'Vision de jeu']);
  if (l.bonusFeinte > 0) b.push([`+${REGLES.bonusFeinte}`, `Feinte : +${REGLES.bonusFeinte} sur la prochaine attaque ou le prochain contre réussi (${l.bonusFeinte} tour${l.bonusFeinte > 1 ? 's' : ''})`]);
  if (l.bonusEnchainement) b.push(['⛓', `Enchaînement : +${REGLES.speciale.bonusEnchainementFeinte} si l'attaque ou le contre réussit`]);
  if (l.malusPrecisionTours > 0) b.push(['−5%', `Matraqué : −5 % de précision sur les attaques (${l.malusPrecisionTours} tour${l.malusPrecisionTours > 1 ? 's' : ''})`]);
  if (l.attaqueIncontrable) b.push(['⚡', 'Attaque incontrable : la prochaine attaque ne peut pas être contrée']);

  if (l.derniereReussie === 'bras_tire') b.push([`−${REGLES.brasTire.reductionCout}`, `Tirade de bras : la prochaine attaque coûte ${REGLES.brasTire.reductionCout} d'endurance de moins`]);
  let serie = 0;
  for (let i = l.historique.length - 1; i >= 0 && l.historique[i].reussie; i--) serie++;
  const attaques = l.historique.slice(l.historique.length - serie).filter((h) => h.attaque).length;
  if (serie >= 2 && attaques >= 1) b.push([`C${serie}/3`, `Combo en vue (${serie}/3) : encore une action réussie pour le combo`]);
  if (l.toursSansAttaque === REGLES.pression.tours - 1) b.push(['⏳', 'Passif : attaque ou contre, sinon l\'adversaire marque']);
  if (l.toursSansEndurance > 0) b.push([`!${l.toursSansEndurance}`, `Épuisé : ${l.toursSansEndurance}/${REGLES.toursSansEnduranceAvantTombe} tours sans endurance avant le tombé`]);
  // Durée infinie : l'étiquette Fatigue change de couleur à chaque nouvel effet (tours 20, 25, 30…).
  const nf = j === S.HUMAIN ? niveauFatigue(e) : 0;
  const fatigue = nf ? pastilleBonus('💤', `Fatigue : récupération tous les ${intervalleRecuperation(e)} tours${surcoutFatigue(e) ? ` · +${surcoutFatigue(e)} par action` : ''}`, `fatigue f${Math.min(5, nf)}`) : '';
  return fatigue + b.map(([ico, texte]) => pastilleBonus(ico, texte)).join('');
}

// Jauge d'endurance façon jeu de combat : la barre se vide vers l'extérieur, une trace claire
// montre ce qui vient d'être perdu ; deux repères séparent les 3 zones (verte 100 %, orange, rouge).
export function barre(l: EtatLutteur, j: Joueur, coin: 'rouge' | 'bleu', etiquette: string, adverse: number | null = null): string {
  const max = l.def.enduranceMax;
  const cible = Math.max(0, (l.endurance / max) * 100);
  const depart = S.endurancesAvant ? Math.max(0, (S.endurancesAvant[j] / max) * 100) : cible;
  const seuil = seuilPrecision(max, l.def);
  const rouge = seuilRouge(max);
  const chance = chanceReussite(precisionDe(l.endurance), max, l.def);
  const zone = zoneEndurance(l.endurance, max, l.def);
  const etatPrecision = zone === 'verte' ? 'pleine' : zone === 'orange' ? 'moyenne' : 'faible';
  const cote = coin === 'bleu' ? 'right' : 'left';
  const P = REGLES.precision;
  return `
    <div class="endu ${coin}">
      <div class="endu-ligne">
        <span class="endu-qui">${etiquette}</span>
        <span class="endu-val"><b>${fmt(l.endurance)}</b><small>/${fmt(max)}</small></span>
      </div>
      <div class="endu-barre ${etatPrecision}" style="--vert:${(seuil / max) * 100}%;--rouge:${(rouge / max) * 100}%" role="meter" aria-label="Endurance ${etiquette}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${fmt(l.endurance)}">
        <div class="endu-trace" style="width:${Math.max(depart, cible)}%" data-cible="${cible}"></div>
        <div class="endu-rempli zone-${zone}" style="width:${depart}%" data-cible="${cible}"></div>
        <div class="endu-repere" style="${cote}:${(seuil / max) * 100}%" title="Sous ${fmt(seuil)} : zone orange, ${pct(P.chanceOrange)} de réussite"></div>
        <div class="endu-repere rouge" style="${cote}:${(rouge / max) * 100}%" title="Sous ${fmt(rouge)} : zone rouge, ${pct(P.chanceRouge)} de réussite"></div>
      </div>
      <span class="endu-pastilles"><span class="endu-precision ${etatPrecision}">Réussite ${pct(chance)}</span>${adverse !== null && l.endurance > 0 && l.endurance >= (1 + R_.memeFamille.ecartFrais) * adverse
        ? `<span class="endu-frais" title="Au moins ${pct(R_.memeFamille.ecartFrais)} d'endurance de plus que l'adversaire : dans un duel de même famille, son action passe. Avec le double d'endurance, ses attaques valent +2">💨 Plus frais</span>` : ''}</span>
    </div>`;
}

// Chance de réussite d'une action pour le joueur, ce tour-ci (précision, matraquage, combos).
export function chanceAction(e: EtatCombat, a: IdAction): number {
  const l = e.joueurs[S.HUMAIN];
  const attaque = ACTIONS[a].famille === 'attaque';
  if (attaque && l.derniereReussie === R_.combos.contreTemps.avant) return 1;
  if (a === 'tour_hanche' && l.def.force > e.joueurs[S.ORDI].def.force) return 1;
  if (attaque && l.attaqueRatee && a !== 'fuite') return 0; // sonné par un Raffut : sa prochaine attaque échoue
  const malus = attaque && l.malusPrecisionTours > 0 ? R_.matraquage.malusPrecision : 0;
  return chanceDuTour(l.endurance, l.def, ACTIONS[a].famille, malus);
}

// L'aide « Conseils du coach » de l'Entraînement (19/12/2026) : le bouton de l'action conseillée s'entoure d'or (pas pendant un tour guidé).
function marquerConseil(e: EtatCombat, mode: 'tour' | 'initiative', html: string): string {
  if (mode !== 'tour' || !S.partie?.conseils || S.mode !== 'solo' || etapeGuidee() || e.termine) return html;
  const a = conseilDuCoach(e, S.HUMAIN).action;
  const titre = echap(R_.primeTime.entrainement.libelles.conseil);
  return html.replace(new RegExp(`<button class="action (?!action-spe)([^"]*)" data-action="${a}"`), (_, classes: string) => `<button class="action conseil-coach ${classes}" data-action="${a}" title="${titre}"`);
}

export function boutonsActions(e: EtatCombat, mode: 'tour' | 'initiative'): string {
  const l = e.joueurs[S.HUMAIN];
  const jouables = actionsJouables(e, S.HUMAIN);
  // Second souffle : une fois par combat, sous 25 d'endurance.
  const souffle = mode === 'tour' && souffleDispo(e, S.HUMAIN) ? `
      <button class="action souffle" data-action="souffle" data-mode="${mode}">
        <span class="ico">${ICONE.souffle}</span>
        <span class="a-nom">Souffler</span>
        <span class="a-fr"><b class="a-effet">+${REGLES.souffle.gain} d'endurance · 1 fois par combat</b> · si l'adversaire attaque, +${REGLES.souffle.penalite} pour lui</span>
        <span class="a-cout">0</span>
      </button>` : '';
  // Plus rien à jouer que la Fuite stratégique (gratuite) : la Lutte s'ouvre, la Fuite reste possible.
  if (jouables.every((a) => a === 'fuite')) {
    return `<div class="grille details">
      <button class="action lutte" data-action="lutte" data-mode="${mode}">
        <span class="ico">${ICONE.lutte}</span>
        <span class="a-nom">Lutte</span>
        <span class="a-fr">${TEXTE_LUTTE}</span>
        <span class="a-cout">0</span>
      </button>${boutonsPourTous(e, mode, jouables)}${souffle}</div>`;
  }
  // Action spéciale (retour de Corentin, 18/12/2026) : le bouton se coupe en deux, l'action de base à gauche et
  // « ★ Spéciale » à droite ; un seul appui pour l'une ou l'autre (plus de fenêtre de question). data-direct : sans question.
  const normales = l.def.actions.map((a) => {
    const ok = jouables.includes(a);
    const f = ACTIONS[a].famille;
    const spe = f === l.def.familleSpeciale && peutJouerSpeciale(e, S.HUMAIN, a);
    const combo = ok ? comboPossible(e, S.HUMAIN, a) : null;
    const chance = chanceAction(e, a);
    const cout = coutDuTour(e, S.HUMAIN, a);
    const moinsCher = cout < coutAction(l.def, a);
    const bloquee = estInterdite(l, a);
    const base = `
      <button class="action fam-${f} ${spe ? 'avec-speciale' : ''} ${combo ? 'combo' : ''} ${bloquee ? 'bloquee' : ''}" data-action="${a}" data-mode="${mode}" ${spe ? 'data-direct="1" data-speciale="0"' : ''} ${ok ? '' : 'disabled'}>
        ${bloquee ? '<span class="badge-bloquee" title="Bloquée ce tour-ci par l\'action adverse du tour d\'avant">🚫 Bloquée</span>' : ''}
        ${combo ? `<span class="badge-combo" title="${echap(combo)}">Combo !</span>` : ''}
        ${chance < 1 ? `<span class="a-chance ${chance >= 0.7 ? 'moyenne' : 'faible'}" title="Chance de réussite">${pct(chance)}</span>` : ''}
        <span class="ico f-${f}">${ICONE[f]}</span>
        <span class="a-nom">${echap(nomLocal(l.def.nation, a))}</span>
        <span class="a-fr">${nomLocal(l.def.nation, a) !== ACTIONS[a].nom ? `${echap(ACTIONS[a].nom)} · ` : ''}<b class="a-effet">${effetAction(a, { feinte: l.bonusFeinte > 0, enchainement: l.bonusEnchainement, combo: pointsCombo(l, a) })}</b></span>${combo ? `<span class="a-combo">${echap(combo)}</span>` : ''}
        <span class="a-cout ${moinsCher ? 'moins-cher' : ''}">−${fmt(cout)}</span>
      </button>`;
    if (!spe) return base;
    return `<div class="action-duo fam-${f}">${base}
      <button class="action action-spe fam-${f}" data-action="${a}" data-mode="${mode}" data-direct="1" data-speciale="1" aria-label="${echap(nomLocal(l.def.nation, a))} spéciale">
        <span class="a-nom">★ Spéciale</span>
        <span class="a-fr"><b class="a-effet">${EFFET_SPECIALE[f]}</b></span>
        <span class="a-cout">−${fmt(coutSpeciale(e, S.HUMAIN, a))}</span>
      </button></div>`;
  }).join('');
  // Fenêtre d'initiative : détails toujours visibles (pas d'appui long dans une fenêtre).
  const tous = boutonsPourTous(e, mode, jouables);
  if (mode === 'initiative') return `<div class="grille details">${normales}${tous}${souffle}</div>`;
  return marquerConseil(e, mode, `${barreDetails()}<div class="grille ${detailsActions() ? 'details' : ''}">${normales}${tous}${souffle}</div>`);
}

const TEXTE_LUTTE = `À bout de forces : ${Math.round(R_.lutte.chance * 10)} chances sur 10 de marquer 1 ou 2 points. ${R_.lutte.toursAvantTombe} Luttes d'affilée : l'adversaire peut tenter le tombé.`;

// Les deux actions que tous les lutteurs connaissent (09/12/2026) : le Tricotage et la Fuite stratégique,
// en boutons plus bas sous les 4 actions de la carte. `ok` : celles qu'on peut jouer à ce tour (ou à cette
// place de la séquence) ; `cout` : pour le format Enchaînement, le coût à la place en cours.
export function boutonsPourTous(e: EtatCombat, mode: 'tour' | 'initiative' | 'sequence', ok: IdAction[], cout?: (a: IdAction) => number): string {
  const l = e.joueurs[S.HUMAIN];
  return ACTIONS_POUR_TOUS.filter((a) => !l.def.actions.includes(a)).map((a) => {
    const f = ACTIONS[a].famille;
    const combo = mode !== 'sequence' && ok.includes(a) ? comboPossible(e, S.HUMAIN, a) : null;
    const prix = cout ? cout(a) : coutDuTour(e, S.HUMAIN, a);
    const chance = a === 'fuite' ? 1 : chanceAction(e, a);
    const F = R_.fuite;
    // La Fuite ne coûte rien : à la place du coût, le compte des fuites de la période (à la 4e, elle est perdue).
    const fuites = a === 'fuite' && (l.fuitesPeriode ?? 0) > 0 ? `${l.fuitesPeriode}/${F.periodePerdue}` : '';
    const detail = a === 'fuite'
      ? `${effetAction(a)} (${l.fuitesPeriode ?? 0}/${F.periodePerdue} dans la période, ${l.fuitesCombat ?? 0}/${F.matchPerdu} dans le combat)`
      : effetAction(a, { feinte: l.bonusFeinte > 0, enchainement: l.bonusEnchainement });
    return `
      <button class="action pour-tous fam-${a === 'fuite' ? 'fuite' : f} ${combo ? 'combo' : ''} ${estInterdite(l, a) && mode !== 'sequence' ? 'bloquee' : ''}" data-action="${a}" data-mode="${mode}" ${ok.includes(a) ? '' : 'disabled'}>
        ${combo ? `<span class="badge-combo" title="${echap(combo)}">Combo !</span>` : ''}
        ${a !== 'fuite' && chance < 1 ? `<span class="a-chance ${chance >= 0.7 ? 'moyenne' : 'faible'}" title="Chance de réussite">${pct(chance)}</span>` : ''}
        <span class="ico f-${f}">${a === 'fuite' ? ICONE_FUITE : ICONE[f]}</span>
        <span class="a-nom">${echap(ACTIONS[a].nom)}</span>
        <span class="a-fr"><b class="a-effet">${detail}</b></span>${combo ? `<span class="a-combo">${echap(combo)}</span>` : ''}
        <span class="a-cout ${fuites ? 'a-fuites' : ''}"${fuites ? ` title="Fuites dans cette période (à la ${F.periodePerdue}e, elle est perdue)"` : ''}>${fuites || (prix > 0 ? `−${fmt(prix)}` : '0')}</span>
      </button>`;
  }).join('');
}
const ICONE_FUITE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H7M12 6l-6 6 6 6M21 5v14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';


// ---------- Boutons d'action allégés : nom et coût ; le détail en appui long ----------

export const CLE_DETAILS = 'wbc-details'; // détails toujours affichés (préférence du téléphone)
export const CLE_APPUI = 'wbc-appui-vu'; // l'astuce de l'appui long a servi
export const lireCle = (k: string) => { try { return localStorage.getItem(k) === '1'; } catch { return false; } };
export const ecrireCle = (k: string, v: boolean) => { try { if (v) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch { /* navigation privée */ } };
export const detailsActions = () => lireCle(CLE_DETAILS);

export function barreDetails(): string {
  const astuce = !lireCle(CLE_APPUI) && !detailsActions();
  return `<div class="barre-details">${astuce ? '<span class="astuce-appui">Appui long sur une action : son effet.</span>' : '<span></span>'}
    <button class="lien" data-details>${detailsActions() ? 'Masquer les détails' : 'Détails'}</button></div>`;
}

// Fenêtre de détail d'une action, faite à partir de ce que contient son bouton.
export function fenetreDetailAction(b: HTMLButtonElement) {
  const t = (sel: string) => b.querySelector(sel)?.textContent?.trim() ?? '';
  const chance = t('.a-chance');
  ouvrirFenetre(`<h2>${echap(t('.a-nom'))}</h2>
    <p>${echap(t('.a-fr'))}</p>
    ${t('.a-combo') ? `<p class="a-combo">${echap(t('.a-combo'))}</p>` : ''}
    ${b.dataset.spe ? '<p>★ Action spéciale possible ce tour-ci.</p>' : ''}
    <p class="note">Coût : ${echap(t('.a-cout').replace('−', ''))} d'endurance${chance ? ` · chance de réussite : ${echap(chance)}` : ''}</p>
    <div class="fin-boutons"><button class="principal" data-fermer>Compris</button></div>`, true);
}

export function brancherAppuiLong(racine: ParentNode) {
  racine.querySelector('[data-details]')?.addEventListener('click', () => { ecrireCle(CLE_DETAILS, !detailsActions()); ecranCombat(); });
  racine.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((b) => {
    let minuterie = 0;
    const annuler = () => { clearTimeout(minuterie); minuterie = 0; };
    b.addEventListener('pointerdown', () => {
      annuler();
      minuterie = window.setTimeout(() => {
        b.dataset.appuiLong = '1';
        ecrireCle(CLE_APPUI, true);
        racine.querySelector('.astuce-appui')?.remove();
        fenetreDetailAction(b);
      }, 450);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, annuler);
    b.addEventListener('contextmenu', (ev) => ev.preventDefault());
    // Le clic qui suit un appui long ne joue pas l'action.
    b.addEventListener('click', (ev) => {
      if (b.dataset.appuiLong) { delete b.dataset.appuiLong; ev.stopImmediatePropagation(); ev.preventDefault(); }
    }, true);
  });
}

export function classeLigne(ligne: string, e: EtatCombat): string {
  const nomH = e.joueurs[S.HUMAIN].def.nom;
  const nomO = e.joueurs[S.ORDI].def.nom;
  if (/TOMBÉ|Fin du combat/.test(ligne)) return 'fort';
  if (/^Période \d gagnée/.test(ligne)) return 'periode';
  if (/ marque \d/.test(ligne)) return ligne.startsWith(nomH) ? 'pts rouge' : ligne.startsWith(nomO) ? 'pts bleu' : 'pts';
  return '';
}

// Le mot qui s'affiche en grand dans la case, façon manga, selon ce qui s'est passé.
export type Cote = 'rouge' | 'bleu' | 'neutre';
export function onomatopee(t: TourJoue, e: EtatCombat): { texte: string; cote: Cote; fort: boolean } | null {
  const nh = e.joueurs[S.HUMAIN].def.nom;
  const no = e.joueurs[S.ORDI].def.nom;
  const de = (l: string): Cote =>
    l.startsWith(nh) || l.includes(`de ${nh} l'emporte`) ? 'rouge' : l.startsWith(no) || l.includes(`de ${no} l'emporte`) ? 'bleu' : 'neutre';
  const inverse = (c: Cote): Cote => (c === 'rouge' ? 'bleu' : c === 'bleu' ? 'rouge' : 'neutre');
  const L = t.lignes;
  const trouve = (re: RegExp) => L.find((l) => re.test(l));
  let l: string | undefined;
  if ((l = trouve(/: TOMBÉ\./))) return { texte: 'TOMBÉ !', cote: de(l), fort: true };
  if ((l = trouve(/^Combo « /))) return { texte: 'COMBO !', cote: l.includes(nh) ? 'rouge' : 'bleu', fort: true };
  if ((l = trouve(/reprend son souffle/))) return { texte: 'SECOND SOUFFLE', cote: de(l), fort: false };
  if ((l = trouve(/hors de la zone/))) return { texte: 'SORTIE !', cote: de(l), fort: false };
  if ((l = trouve(/se fait tomber/))) return { texte: 'TOMBÉ !', cote: inverse(de(l)), fort: true };
  if ((l = trouve(/il s'en sort/))) return { texte: 'SAUVÉ !', cote: inverse(de(l)), fort: true };
  if ((l = trouve(/renvoyés/))) return { texte: 'CONTRE !', cote: de(l), fort: true };
  if ((l = trouve(/perce /))) return { texte: 'PERCÉE !', cote: de(l), fort: true };
  if ((l = trouve(/à contretemps/))) return { texte: 'CONTRE !', cote: de(l), fort: true };
  if ((l = trouve(/renversement/))) return { texte: 'RENVERSEMENT !', cote: de(l), fort: true };
  const nomsAttaque = Object.values(ACTIONS).filter((a) => a.famille === 'attaque').map((a) => a.nom);
  for (const ligne of L) {
    const m = ligne.match(/ marque (\d+) points? \((.+)\)\.$/);
    if (m && nomsAttaque.includes(m[2])) {
      const pts = Number(m[1]);
      return { texte: pts >= 5 ? 'PROJECTION !' : 'AMENÉE !', cote: de(ligne), fort: pts >= 4 };
    }
    if (m && /enchaînement/.test(m[2])) {
      return { texte: 'ENCHAÎNEMENT !', cote: de(ligne), fort: true };
    }
  }
  if ((l = trouve(/marque \d+ points? \(Sprawl\)/))) return { texte: 'SPRAWL !', cote: de(l), fort: false };
  if ((l = trouve(/glisse/))) return { texte: 'GLISSADE !', cote: de(l), fort: false };
  if ((l = trouve(/passivité adverse/))) return { texte: 'PASSIVITÉ !', cote: de(l), fort: false };
  if ((l = trouve(/marque \d+ points? \(Lutte\)/))) return { texte: 'ÇA PASSE !', cote: de(l), fort: false };
  if ((l = trouve(/^Combo pour/))) return { texte: 'COMBO !', cote: l.includes(nh) ? 'rouge' : 'bleu', fort: false };
  if ((l = trouve(/est dissipée/))) return { texte: 'DISSIPÉE !', cote: de(l), fort: false };
  if ((l = trouve(/sur la feinte\./))) return { texte: 'FEINTE !', cote: inverse(de(l)), fort: false };
  if ((l = trouve(/La défense de .* l'emporte/))) return { texte: 'BLOQUÉ !', cote: de(l), fort: false };
  if ((l = trouve(/La feinte de .* l'emporte/))) return { texte: 'FEINTE !', cote: de(l), fort: false };
  if ((l = trouve(/Le contre de .* l'emporte/))) return { texte: 'CONTRE !', cote: de(l), fort: false };
  if ((l = trouve(/est plus frais/))) return { texte: 'PLUS FRAIS !', cote: de(l), fort: false };
  if ((l = trouve(/tente un tombé, sans succès/))) return { texte: 'RATÉ !', cote: inverse(de(l)), fort: false };
  if (trouve(/Deux défenses/)) return null; // deux défenses : rien ne se passe, pas d'annonce
  if (trouve(/personne ne marque/)) return { texte: 'BLOCAGE', cote: 'neutre', fort: false };
  if (L.filter((x) => /rate son action/.test(x)).length >= 1) return { texte: 'DANS LE VENT…', cote: 'neutre', fort: false };
  if (trouve(/lutte sans résultat/)) return { texte: 'LUTTE…', cote: 'neutre', fort: false };
  return null;
}

// Pourquoi des points ont été marqués, en mots simples (raison donnée par le moteur entre parenthèses).
export function pourquoi(raison: string): string {
  if (raison === 'Lutte') return 'à bout de forces, il se débat, lutte et renverse son adversaire';
  if (raison === 'passivité adverse') return 'l\'adversaire est resté passif trop longtemps';
  if (/souffle pendant l'attaque/.test(raison)) return 'l\'adversaire reprenait son souffle pendant l\'attaque';
  if (/l'adversaire glisse/.test(raison)) return 'sa feinte fait glisser l\'adversaire';
  if (/renversement/.test(raison)) return 'il renverse son adversaire';
  if (/de l'attaque renvoyés/.test(raison)) return 'son contre prend l\'attaque et la retourne';
  if (/la défense est surprise/.test(raison)) return 'sa relance surprend la défense';
  if (/^Sprawl/.test(raison)) return 'son sprawl écrase l\'attaque';
  if (raison === 'Prise de dos') return 'il passe dans le dos après son esquive';
  if (/bonus de feinte|enchaînement/.test(raison)) return 'il profite de sa feinte précédente';
  const a = Object.values(ACTIONS).find((x) => raison.startsWith(x.nom));
  return a ? `${a.famille === 'attaque' ? 'son attaque passe' : 'son action réussit'} (${a.nom})` : '';
}

export function miniCarte(c: Choix, def: DefLutteur, coin: 'rouge' | 'bleu', delai: number, resultat: ResultatAction | null = null): string {
  const lib = libelleAction(def.nation, c.action);
  const f = famille(c.action);
  return `
    <div class="mini ${coin} ${c.speciale ? 'speciale' : ''} ${resultat ? `r-${resultat}` : ''}" style="--delai:${delai}ms">
      <span class="mini-ico f-${f}">${ICONE[f]}</span>
      <b>${c.speciale ? '★ ' : ''}${echap(lib.local)}</b>
      <small>${c.action === 'lutte' ? `À bout de forces : ${Math.round(R_.lutte.chance * 10)} chances sur 10 de marquer` : c.action === 'fuite' ? 'Évite tout, sans marquer' : `${echap(lib.fr)}${legendeFamille(f)}`}</small>
      ${resultat && ETIQUETTE_RESULTAT[resultat] ? `<span class="mini-resultat">${ETIQUETTE_RESULTAT[resultat]}</span>` : ''}
    </div>`;
}

// `lignes` : le récit du tour, pour colorer chaque case selon son résultat (absent : pas de couleur).
export function htmlDuel(choixH: Choix, choixO: Choix, e: EtatCombat, lignes?: string[]): string {
  const nh = e.joueurs[S.HUMAIN].def.nom, no = e.joueurs[S.ORDI].def.nom;
  const [rh, ro] = lignes ? resultatsDuTour(lignes, nh, no) : [null, null];
  // Les deux cartes s'avancent l'une vers l'autre en même temps (audit 8C) : même départ pour les deux.
  return `<div class="duel-mini">${miniCarte(choixH, e.joueurs[S.HUMAIN].def, 'rouge', 0, rh)}<span class="contre-mot">contre</span>${miniCarte(choixO, e.joueurs[S.ORDI].def, 'bleu', 0, ro)}</div>`;
}

export function lignesTour(t: TourJoue, e: EtatCombat): string {
  const [, ...reste] = t.lignes;
  return `
    ${t.ordiAChange ? '<li>L\'ordinateur avait la Vision de jeu : il a vu deux de tes actions possibles et a changé la sienne.</li>' : ''}
    ${reste.map((l) => `<li class="${classeLigne(l, e)}">${echap(l)}</li>`).join('')}`;
}

export const titreTour = (t: TourJoue) => (t.lignes[0] ?? '').replace(/ :.*$/, '');

// Un tour dans la liste « combat tour par tour » de l'écran de fin.
export function htmlTourAncien(t: TourJoue, e: EtatCombat): string {
  const h = libelleAction(e.joueurs[S.HUMAIN].def.nation, t.choixHumain.action);
  const o = libelleAction(e.joueurs[S.ORDI].def.nation, t.choixOrdi.action);
  return `
    <article class="tour">
      <h3>${echap(titreTour(t))} : <span class="rouge">${t.choixHumain.speciale ? '★ ' : ''}${echap(h.local)}</span> contre <span class="bleu">${t.choixOrdi.speciale ? '★ ' : ''}${echap(o.local)}</span></h3>
      <ul>${lignesTour(t, e)}</ul>
    </article>`;
}


// ---------- Récapitulatif du combat, façon chat ----------
// Tout le détail des tours s'ouvre dans un panneau par-dessus l'écran : l'écran de combat tient
// ainsi sur une seule page, sans défiler. Le bouton montre le nombre de tours pas encore lus.

export function boutonChat(): string {
  if (S.tours.length < S.chatLus) S.chatLus = 0; // nouveau combat
  const nb = S.chatOuvert ? 0 : S.tours.length - S.chatLus;
  return `<button class="bouton-chat" data-chat aria-label="Récapitulatif du combat${nb ? ` (${nb} nouveau${nb > 1 ? 'x' : ''})` : ''}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>
    Récap${nb ? `<span class="chat-nb">${nb}</span>` : ''}</button>`;
}

export function filChat(e: EtatCombat): string {
  const nh = e.joueurs[S.HUMAIN].def.nom;
  const no = e.joueurs[S.ORDI].def.nom;
  // La bulle va du côté du lutteur dont le nom apparaît en premier dans la phrase.
  const cote = (l: string) => {
    const ih = l.indexOf(nh), io = l.indexOf(no);
    if (ih < 0 && io < 0) return 'neutre';
    return io < 0 || (ih >= 0 && ih <= io && !(nh.length < no.length && no.includes(nh) && ih === io)) ? 'moi' : 'lui';
  };
  return S.tours.map((t, i) => {
    const entete = t.sequence && t.sequence !== S.tours[i - 1]?.sequence ? `<p class="chat-seq">Séquence ${t.sequence}</p>` : '';
    const h = libelleAction(e.joueurs[S.HUMAIN].def.nation, t.choixHumain.action);
    const o = libelleAction(e.joueurs[S.ORDI].def.nation, t.choixOrdi.action);
    const lignes = [
      ...(t.ordiAChange ? [`${no} avait la Vision de jeu : il a vu deux de tes actions possibles et a changé la sienne.`] : []),
      ...t.lignes.slice(1),
    ];
    return `${entete}
      <div class="chat-tour"><b>${echap(titreTour(t))}</b>
        <span><i class="rouge">${t.choixHumain.speciale ? '★ ' : ''}${echap(h.local)}</i> contre <i class="bleu">${t.choixOrdi.speciale ? '★ ' : ''}${echap(o.local)}</i></span></div>
      ${lignes.map((l) => `<p class="bulle-chat ${cote(l)} ${classeLigne(l, e)}">${echap(l)}</p>`).join('')}`;
  }).join('') || '<p class="chat-vide">Le récapitulatif des tours apparaîtra ici.</p>';
}

export function panneauChat(e: EtatCombat): string {
  return `
    <div class="chat-voile ${S.chatOuvert ? 'ouvert' : ''}" data-chat-fermer></div>
    <aside class="chat ${S.chatOuvert ? 'ouvert' : ''}" aria-label="Récapitulatif du combat" ${S.chatOuvert ? '' : 'hidden'}>
      <header class="chat-tete"><b>Récapitulatif</b><button class="lien" data-chat-fermer>Fermer</button></header>
      <div class="chat-fil">${filChat(e)}</div>
    </aside>`;
}

export function brancherChat() {
  const basculer = (ouvrir: boolean) => {
    S.chatOuvert = ouvrir;
    if (ouvrir) S.chatLus = S.tours.length;
    ecranCombat();
  };
  app.querySelectorAll('[data-chat]').forEach((b) => b.addEventListener('click', () => basculer(true)));
  app.querySelectorAll('[data-chat-fermer]').forEach((b) => b.addEventListener('click', () => basculer(false)));
  if (S.chatOuvert) {
    S.chatLus = S.tours.length;
    const fil = app.querySelector<HTMLElement>('.chat-fil');
    if (fil) fil.scrollTop = fil.scrollHeight;
  }
}


// ---------- Mode Enchaînement (à l'essai, combat rapide) ----------
// Le joueur compose sa séquence de 3 actions en touchant les boutons dans l'ordre ; une case
// remplie se retire d'un toucher (avec celles qui suivent). Puis les 3 duels se révèlent.

// Encart du rival sur l'écran du combat rapide (durée infinie).
export function encartRival(): string {
  const r = S.collection.rival;
  const niv = NOM_RARETE[niveauCarte(COCOACH_RIVAL, r.grade)];
  const et = etoilesRival(S.collection);
  return `<div class="encart-rival si-infini" ${S.infiniChoisi ? '' : 'hidden'}>
    <span class="vignette"><img class="portrait-img" src="${PRESENTATION_COCOACH}" alt="Cocoach" style="object-position: 50% 12%"></span>
    <span><b>Adversaire : Cocoach, ton rival</b><small>${niv}${et ? ` · ${et} étoile${et > 1 ? 's' : ''}` : ''} · ordinateur ${niveauOrdiRival(S.collection)} · battu ${r.victoires} fois${r.bonus ? ` · +${Math.round(r.bonus * 100)} % (saisons)` : ''}</small>
    <small>À chaque victoire, il monte de niveau${r.grade < 4 ? ` (prochain : ${NOM_RARETE[niveauCarte(COCOACH_RIVAL, r.grade + 1)]}, 1 booster rare)` : ' (étoiles)'}.</small></span></div>`;
}

// Réglages « Style de combat » : le format (normal ou Enchaînement) et la durée.
// Le format Enchaînement et la durée infinie n'apparaissent qu'à l'étape du mode histoire qui les
// présente (27/11/2026) ; un groupe réduit à un seul choix n'est pas affiché.
export function reglagesStyle(nom: string, format: 'normal' | 'enchainement', duree: string, durees: [string, string, string][]): string {
  const choix = (groupe: string, valeur: string, actuel: string, titre: string, sous: string) => `
    <label class="choix-style"><input type="radio" name="${nom}-${groupe}" value="${valeur}" ${valeur === actuel ? 'checked' : ''}>
      <span><b>${titre}</b><small>${sous}</small></span></label>`;
  const avecEnchainement = fonctionVisible(S.collection, 'enchainement');
  const dureesOuvertes = durees.filter(([v]) => v !== 'infinie' || fonctionVisible(S.collection, 'infini'));
  return `
    ${avecEnchainement ? `<fieldset class="style-combat"><legend>Format</legend>
      ${choix('format', 'normal', format, 'Normal', 'Une action par tour')}
      ${choix('format', 'enchainement', format, 'Enchaînement', `Séquences de ${TAILLE_SEQUENCE} actions`)}
    </fieldset>` : ''}
    ${dureesOuvertes.length > 1 ? `<fieldset class="style-combat"><legend>Durée</legend>
      ${dureesOuvertes.map(([v, t, sous]) => choix('duree', v, duree, t, sous)).join('')}
    </fieldset>` : ''}`;
}

export function brancherStyle(nom: string, changer: (cle: 'format' | 'duree', valeur: string) => void) {
  app.querySelectorAll<HTMLInputElement>(`input[name^="${nom}-"]`).forEach((i) => i.addEventListener('change', () => {
    const cle = i.name.slice(nom.length + 1) as 'format' | 'duree';
    changer(cle, i.value);
  }));
}

// La dernière séquence jouée, retrouvée dans la liste des tours (contre l'ordinateur ou en ligne).
export function sequenceAffichee(): SequenceJouee | null {
  const der = S.tours[S.tours.length - 1];
  if (!der?.sequence) return null;
  const ts = S.tours.filter((t) => t.sequence === der.sequence);
  return { tours: ts, rupture: ts[ts.length - 1].rupture ?? null, ordiAChange: ts.some((t) => t.ordiAChange) };
}

export function caseSequenceHTML(e: EtatCombat, c: Choix | undefined, k: number): string {
  if (!c) return `<span class="seq-case vide">${k + 1}</span>`;
  const lib = libelleAction(e.joueurs[S.HUMAIN].def.nation, c.action);
  const f = famille(c.action);
  const cout = c.action === 'lutte' || c.action === 'souffle' ? 0 : coutALaPlace(e, S.HUMAIN, S.sequenceHumain.slice(0, k), c);
  return `<button class="seq-case pleine ${c.speciale ? 'speciale' : ''}" data-retirer="${k}" aria-label="Retirer ${echap(lib.local)}">
    <small>${k + 1}</small><span class="ico f-${f}">${ICONE[f]}</span><b>${c.speciale ? '★ ' : ''}${echap(lib.local)}</b><i>−${fmt(cout)}</i></button>`;
}

export function paveSequence(e: EtatCombat): string {
  const l = e.joueurs[S.HUMAIN];
  const seq = S.sequenceHumain;
  const plein = seq.length >= TAILLE_SEQUENCE;
  const cases = Array.from({ length: TAILLE_SEQUENCE }, (_, k) => caseSequenceHTML(e, seq[k], k)).join('');
  const reste = enduranceApres(e, S.HUMAIN, seq);
  let boutons = '';
  if (!plein) {
    const ok = actionsAjoutables(e, S.HUMAIN, seq);
    const souffle = souffleAjoutable(e, S.HUMAIN, seq);
    const coutPlace = (a: IdAction) => coutALaPlace(e, S.HUMAIN, seq, { action: a });
    if (ok.every((a) => a === 'fuite') && !souffle) {
      boutons = `${barreDetails()}<div class="grille ${detailsActions() ? 'details' : ''}"><button class="action lutte" data-action="lutte" data-mode="sequence">
        <span class="ico">${ICONE.lutte}</span><span class="a-nom">Lutte</span>
        <span class="a-fr">Plus de quoi payer une action. ${TEXTE_LUTTE}</span><span class="a-cout">0</span></button>${boutonsPourTous(e, 'sequence', ok, coutPlace)}</div>`;
    } else {
      boutons = `${barreDetails()}<div class="grille ${detailsActions() ? 'details' : ''}">${l.def.actions.map((a) => {
        const f = ACTIONS[a].famille;
        const spe = f === l.def.familleSpeciale && speciaux(e, S.HUMAIN, seq, a);
        return `<button class="action ${spe ? 'peut-speciale' : ''}" data-action="${a}" data-mode="sequence" ${spe ? 'data-spe="1"' : ''} ${ok.includes(a) || spe ? '' : 'disabled'}>
          ${spe ? '<span class="badge-spe" aria-label="Action spéciale possible">★</span>' : ''}
          <span class="ico f-${f}">${ICONE[f]}</span>
          <span class="a-nom">${echap(nomLocal(l.def.nation, a))}</span>
          <span class="a-fr"><b class="a-effet">${effetAction(a)}</b></span>
          <span class="a-cout">−${fmt(coutALaPlace(e, S.HUMAIN, seq, { action: a }))}</span></button>`;
      }).join('')}${boutonsPourTous(e, 'sequence', ok, coutPlace)}${souffle ? `<button class="action souffle" data-action="souffle" data-mode="sequence">
          <span class="ico">${ICONE.souffle}</span><span class="a-nom">Souffler</span>
          <span class="a-fr"><b class="a-effet">+${R_.souffle.gain} d'endurance · 1 fois par combat</b></span><span class="a-cout">0</span></button>` : ''}</div>`;
    }
  }
  return `
    <div class="seq-cases" aria-label="Ta séquence">${cases}</div>
    <p class="seq-info">${plein ? 'Séquence prête.' : `Choisis l'action ${seq.length + 1} sur ${TAILLE_SEQUENCE}.`} Endurance après la séquence : <b>${fmt(Math.max(0, reste))}</b>${seq.length ? ' · touche une case pour la retirer' : ''}</p>
    ${boutons}
    ${plein ? '<button class="principal" data-valider-seq>Valider la séquence</button>' : ''}`;
}

export function brancherSequence() {
  app.querySelectorAll<HTMLButtonElement>('[data-action][data-mode="sequence"]').forEach((b) =>
    b.addEventListener('click', () => demanderSpeciale(b, (c) => {
      if (S.sequenceHumain.length >= TAILLE_SEQUENCE) return;
      S.sequenceHumain = [...S.sequenceHumain, c];
      ecranCombat();
    })),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-retirer]').forEach((b) =>
    b.addEventListener('click', () => {
      S.sequenceHumain = S.sequenceHumain.slice(0, Number(b.dataset.retirer));
      ecranCombat();
    }),
  );
  app.querySelector('[data-valider-seq]')?.addEventListener('click', validerSequenceHumain);
}

export function validerSequenceHumain() {
  arreterChrono();
  if (S.mode === 'ligne') {
    const e = S.vueLigne?.etat;
    if (!e || !S.vueLigne?.aChoisir || validerSequence(e, S.HUMAIN, S.sequenceHumain)) return;
    void S.duel?.jouerSequence(S.sequenceHumain);
    S.sequenceHumain = [];
    ecranCombat();
    return;
  }
  if (!S.partie || S.enAttente) return;
  const erreur = validerSequence(S.partie.etat, S.HUMAIN, S.sequenceHumain);
  if (erreur) {
    S.sequenceHumain = [];
    ecranCombat();
    return;
  }
  S.enAttente = true;
  verrouillerActions();
  const seqO = S.partie.sequenceOrdi();
  const vue = apercuSequence(S.partie.etat, S.HUMAIN, seqO);
  if (vue) return fenetreInitiativeSequence(seqO, vue);
  suiteSequence(S.sequenceHumain, seqO);
}

// Initiative : le joueur voit la dernière action de l'ordinateur et peut changer la sienne.
export function fenetreInitiativeSequence(seqO: Choix[], vue: Choix) {
  fenetreDerniereAction(S.partie!.etat, S.sequenceHumain, vue, 'l\'ordinateur', (seq) => suiteSequence(seq, seqO));
}

// Fenêtre d'initiative du mode Enchaînement : la dernière action adverse, et le choix de garder
// ou de changer sa propre dernière action. `decider` reçoit la séquence finale.
export function fenetreDerniereAction(e: EtatCombat, maSeq: Choix[], vue: Choix, qui: string, decider: (seq: Choix[]) => void) {
  const n = TAILLE_SEQUENCE - 1;
  const debut = maSeq.slice(0, n);
  const mien = maSeq[n];
  const libO = libelleAction(e.joueurs[S.ORDI].def.nation, vue.action);
  const fO = famille(vue.action);
  const libM = libelleAction(e.joueurs[S.HUMAIN].def.nation, mien.action);
  const ok = actionsAjoutables(e, S.HUMAIN, debut).filter((a) => a !== mien.action);
  const autres = ok.map((a) => {
    const f = ACTIONS[a].famille;
    return `<button class="action" data-autre="${a}"><span class="ico f-${f}">${ICONE[f]}</span>
      <span class="a-nom">${echap(nomLocal(e.joueurs[S.HUMAIN].def.nation, a))}</span>
      <span class="a-fr"><b class="a-effet">${effetAction(a)}</b></span><span class="a-cout">−${fmt(coutALaPlace(e, S.HUMAIN, debut, { action: a }))}</span></button>`;
  }).join('');
  const f = ouvrirFenetre(`
    <h2>Vision de jeu</h2>
    <p>La dernière action de ${qui} sera :</p>
    <ul class="apercu"><li class="bleu"><span class="ico f-${fO}">${ICONE[fO]}</span><b>${vue.speciale ? '★ ' : ''}${echap(libO.local)}</b> <small>${echap(libO.fr)}${legendeFamille(fO)}</small></li></ul>
    <button class="principal" data-garder>Garder ma dernière action : ${mien.speciale ? '★ ' : ''}${echap(libM.local)}</button>
    ${autres ? `<p class="ou">ou la changer pour :</p><div class="pave-fenetre"><div class="grille">${autres}</div></div>` : ''}`);
  if (!S.tuto && !S.essaiSolo) chronoFenetre(f, 'vision');
  f.querySelector('[data-garder]')!.addEventListener('click', () => decider(maSeq));
  f.querySelectorAll<HTMLButtonElement>('[data-autre]').forEach((b) =>
    b.addEventListener('click', () => decider([...debut, { action: b.dataset.autre as IdAction }])),
  );
}

export function suiteSequence(seqH: Choix[], seqO: Choix[]) {
  if (!S.partie) return;
  const finale = S.partie.reactionSequenceOrdi(seqH, seqO);
  const change = finale[finale.length - 1].action !== seqO[seqO.length - 1].action;
  resoudreSequenceHumain(seqH, finale, change, []);
}

export function resoudreSequenceHumain(seqH: Choix[], seqO: Choix[], change: boolean, faces: Face[]) {
  if (!S.partie || S.partie.etat.termine) return;
  const r = S.partie.resoudreSequence(seqH, seqO, change, faces);
  if (r === 'pileOuFace') {
    const f = ouvrirFenetre(`
      <h2>Tentative de tombé !</h2>
      <p>L'ordinateur est sur le point de te faire tomber pendant la séquence. Annonce pile ou face : si la pièce tombe sur ton annonce, tu t'en sors.</p>
      <div class="pile-face">
        <button class="principal" data-face="pile">Pile</button>
        <button class="principal" data-face="face">Face</button>
      </div>`);
    if (!S.tuto && !S.essaiSolo) chronoFenetre(f, 'face');
    f.querySelectorAll<HTMLButtonElement>('[data-face]').forEach((b) =>
      b.addEventListener('click', () => resoudreSequenceHumain(seqH, seqO, change, [...faces, b.dataset.face as Face])),
    );
    return;
  }
  for (const t of r.tours) {
    S.tours.push(t);
    for (const l of t.lignes) {
      const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
      if (m) S.scoresPeriodes.push([Number(m[1]), Number(m[2])]);
    }
  }
  S.sequenceHumain = [];
  fermerFenetre();
  S.enAttente = false;
  ecranCombat();
}

// La case de la dernière séquence : les duels se révèlent l'un après l'autre.
export function caseSequence(e: EtatCombat, s: SequenceJouee): string {
  const dh = e.joueurs[S.HUMAIN].def;
  const dO = e.joueurs[S.ORDI].def;
  const pas = R_.affichageCombat.arene.pasSequenceMs;
  const lignes = s.tours.map((t, k) => {
    const ono = onomatopee(t, e);
    return `
      <div class="seq-duel" style="--delai:${k * pas}ms">
        <span class="seq-num">${k + 1}</span>
        ${miniCarte(t.choixHumain, dh, 'rouge', k * pas)}
        <span class="seq-mot ${ono?.cote ?? 'neutre'}">${ono?.texte ?? '—'}</span>
        ${miniCarte(t.choixOrdi, dO, 'bleu', k * pas)}
      </div>`;
  }).join('');
  const lignesPts = s.tours.flatMap((t) => t.lignes).filter((l) => / marque \d/.test(l));
  const pts = lignesPts.map((l) => `<li class="${classeLigne(l, e)}">${echap(l.replace(/ \(.*\)\.$/, ''))}</li>`).join('');
  const fin = s.tours.length * pas;
  const num = s.tours[0]?.sequence ?? 0;
  return `
    <section class="case case-seq" aria-live="polite">
      <div class="case-tete"><h3>Séquence ${num}${s.ordiAChange ? ' · l\'ordinateur a changé sa dernière action' : ''}</h3>${boutonChat()}</div>
      <div class="seq-duels">${lignes}</div>
      ${s.rupture ? `<p class="onomato ${s.rupture.par === S.HUMAIN ? 'rouge' : 'bleu'} seq-brisee" style="animation-delay:${fin}ms">CHAÎNE BRISÉE !</p>` : ''}
      ${pts ? journalPlie(`<ul class="case-points">${pts}</ul>`, lignesPts.length, fin) : ''}
    </section>`;
}

// Audit 8A (13/12/2026), « une information à la fois » : rien n'est retiré, tout est replié.
// La règle tient en une ligne ; le « ? » ouvre le texte entier (le tutoriel et les bulles du Coach ne changent pas).
function reglePliee(ligne: string, texte: string): string {
  return `<details class="ar-regle"><summary><span class="ar-ligne">${echap(ligne)}</span><span class="visuellement-cache"> · ${echap(R_.affichageCombat.arene.textes.enSavoirPlus)}</span><span class="ar-plus" aria-hidden="true"></span></summary><p class="case-aide">${texte}</p></details>`;
}
// Le détail des points du tour (qui marque, et pourquoi), replié sous le bandeau télé ; le Récap garde tout le combat.
function journalPlie(liste: string, nb: number, delai = 0): string {
  return `<details class="ar-journal"${delai ? ` style="animation-delay:${delai}ms"` : ''}><summary>${echap(R_.affichageCombat.arene.textes.detail)} <span class="ar-nb">${nb}</span></summary>${liste}</details>`;
}

// La case du dernier tour : les deux actions se révèlent, puis le mot du résultat.
export function caseDernierTour(e: EtatCombat): string {
  nbEvenements = 0;
  const seqVue = e.enchainement ? sequenceAffichee() : null;
  if (seqVue) return caseSequence(e, seqVue);
  const t = S.tours[S.tours.length - 1];
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];
  // Nouvelle période (28/11/2026) : plus le résultat du dernier duel de la période d'avant, mais
  // l'arbitre qui lance la période.
  if (t && !voirDernier && !e.termine && !e.rapide && !e.infini && t.avant.periode !== e.periode) {
    return `
      <section class="case lancement-periode" aria-live="polite">
        <div class="case-tete"><h3>${e.mortSubite ? 'Mort subite' : `Période ${e.periode}`}</h3>${boutonChat()}</div>
        ${dessinLancement(e.periode)}
        <p class="onomato neutre">${e.mortSubite ? 'MORT SUBITE !' : `PÉRIODE ${e.periode} !`}</p>
        ${reglePliee(ligneRegle('periode', S.mode === 'ligne', TAILLE_SEQUENCE), `L'arbitre siffle le début de la période ${e.periode}, le score repart de zéro. Périodes gagnées : <b>toi ${e.joueurs[S.HUMAIN].periodesGagnees}</b>, <b>${echap(adv())} ${e.joueurs[S.ORDI].periodesGagnees}</b>. Choisis ton action en bas.`)}
      </section>`;
  }
  if (!t) {
    return `
      <section class="case face-a-face cartes-vs">
        <div class="vs-carte rouge">${galonCombat(h.def) ?? faceCarte(h.def, h.def.niveau ?? h.def.rarete, { mini: true, puissance: puissanceDe(h.def, h.def.niveau ?? h.def.rarete) })}<span>Toi</span></div>
        ${icone('combat', 'vs-ico')}
        <div class="vs-carte bleu">${faceCarte(o.def, o.def.niveau ?? o.def.rarete, { mini: true, puissance: puissanceDe(o.def, o.def.niveau ?? o.def.rarete) })}<span>${adv()}</span></div>
        ${reglePliee(ligneRegle(e.enchainement ? 'sequence' : 'tour', S.mode === 'ligne', TAILLE_SEQUENCE), `${e.enchainement
          ? `Compose en bas ta séquence de ${TAILLE_SEQUENCE} actions, dans l'ordre. ${S.mode === 'ligne' ? 'Ton ami' : 'L\'ordinateur'} fait de même en secret ; les actions sont comparées une à une. Un contre réussi à la 1re action brise la chaîne ; un matraquage réussi à la 2e action peut annuler la dernière action adverse. L'action spéciale est possible dès le 2e tour, puis après 3 actions de recharge.`
          : `Choisis ton action en bas. ${S.mode === 'ligne' ? 'Ton ami' : 'L\'ordinateur'} choisit en même temps que toi, en secret. Ta barre d'endurance a 3 zones : verte, toujours réussi ; orange, ${pct(REGLES.precision.chanceOrange)} ; rouge, ${pct(REGLES.precision.chanceRouge)}.`}${e.infini ? ' Durée infinie : le combat ne s\'arrête que sur un tombé ou un abandon.' : ''}`)}
      </section>`;
  }
  const ono = onomatopee(t, e);
  // Le détail du tour est dans le récapitulatif (chat) ; ici, les points marqués, avec pourquoi
  // (28/11/2026 : quand les deux lutteurs marquent au même tour, on comprend qui a fait quoi).
  const lignesPts = t.lignes.filter((l) => / marque \d/.test(l));
  const pts = lignesPts.map((l) => {
    const m = l.match(/^(.+) marque (\d+) points? \((.+)\)\.$/);
    const raison = m ? pourquoi(m[3]) : '';
    return `<li class="${classeLigne(l, e)}">${echap(l.replace(/ \(.*\)\.$/, ''))}${raison ? `<small> · ${echap(raison)}</small>` : ''}</li>`;
  }).join('');
  const evts = evenementsDuTour(t.lignes, h.def.nom, o.def.nom, t.choixHumain, t.choixOrdi);
  nbEvenements = evts.length;
  return `
    <section class="case ${ono?.fort && !evts.length ? 'secoue' : ''}" aria-live="polite">
      ${ono?.fort && !evts.length ? '<div class="rayons" aria-hidden="true"></div>' : ''}
      <div class="case-tete"><h3>${echap(titreTour(t))}</h3>${boutonChat()}</div>
      ${htmlDuel(t.choixHumain, t.choixOrdi, e, t.lignes)}
      ${evts.length ? filmEvenements(evts) : `${ono ? `<p class="onomato ${ono.cote}">${ono.texte}</p>` : ''}
      ${ono?.fort ? gainsDuTour(lignesPts, e) : bandeauTele(lignesPts, e, t)}`}
      ${pts ? journalPlie(`<ul class="case-points">${lignesPts.length > 1 && new Set(lignesPts.map((l) => classeLigne(l, e))).size > 1 ? '<li class="les-deux">Les deux lutteurs marquent ce tour-ci :</li>' : ''}${pts}</ul>`, lignesPts.length) : ''}
    </section>`;
}

// Les événements du tour, l'un après l'autre (29/11/2026) : illustration, insignes, mot et points.
const IMG = import.meta.env?.BASE_URL ?? './';
let nbEvenements = 0;
let minuterieFilm: ReturnType<typeof setTimeout> | undefined;
function htmlInsigne(i: EvenementTour['insignes'][number]): string {
  return `<span class="insigne ${i.image ? '' : 'sans-image'} i-${i.id === 'vision' ? 'vision' : i.id === 'ratee' ? 'ratee' : i.id === 'speciale' ? 'speciale' : 'combo'}">
    ${i.image ? `<img src="${IMG}ui/insignes/${i.image}.webp" alt="" decoding="async">` : ''}<b>${echap(i.texte)}</b></span>`;
}
function filmEvenements(evts: EvenementTour[]): string {
  const vues = evts.map((v, k) => `
    <figure class="evt ${v.cote} ${v.image ? '' : 'sans-image'} ${v.fort ? 'fort' : ''}" data-evt="${k}" ${k ? 'hidden' : ''}>
      ${v.image ? `<img class="evt-img" src="${IMG}ui/combat/${v.image}.webp" alt="" decoding="async">` : ''}
      ${v.insignes.length ? `<div class="evt-insignes">${v.insignes.map(htmlInsigne).join('')}</div>` : ''}
      <figcaption>
        <b class="onomato ${v.cote}">${echap(v.texte)}</b>${v.points ? `<span class="evt-pts ${v.cote}">+${v.points}</span>` : ''}
        ${v.detail ? `<small>${echap(v.detail)}</small>` : ''}
      </figcaption>
    </figure>`).join('');
  const points = evts.length > 1 ? `<div class="film-points" aria-hidden="true">${evts.map((_, k) => `<i data-point="${k}" class="${k ? '' : 'actif'}"></i>`).join('')}</div>` : '';
  return `<div class="film" data-film role="button" tabindex="0" aria-label="Événement suivant">${vues}${points}</div>`;
}
// Montre les événements un par un ; un appui passe au suivant. Sans animation : le dernier.
function lancerFilm(racine: ParentNode, animer: boolean) {
  clearTimeout(minuterieFilm);
  const film = racine.querySelector<HTMLElement>('[data-film]');
  if (!film) return;
  const vues = [...film.querySelectorAll<HTMLElement>('[data-evt]')];
  let k = 0;
  const montrer = (n: number) => {
    k = n;
    vues.forEach((v, i) => { v.hidden = i !== n; });
    film.querySelectorAll<HTMLElement>('[data-point]').forEach((p, i) => p.classList.toggle('actif', i === n));
    clearTimeout(minuterieFilm);
    if (n < vues.length - 1) minuterieFilm = setTimeout(() => montrer(n + 1), R_.affichageCombat.evenementMs);
  };
  film.addEventListener('click', () => montrer(k < vues.length - 1 ? k + 1 : 0));
  montrer(animer ? 0 : vues.length - 1);
}
// Temps pour voir tous les événements du dernier tour (pause de fin de période ou de combat).
const dureeFilm = () => Math.max(2600, nbEvenements * R_.affichageCombat.evenementMs + 800);

// Refonte v1 (étape 4) : points ordinaires = bandeau télé sobre (« +2 · SIMPLE JAMBE ») avec l'arbitre
// qui lève le bras de la couleur de celui qui marque. Les gros moments gardent la touche manga.
// Audit 8C (13/12/2026) : le bandeau passe en Or & Émail (plaque sertie d'or, or-email-arene.css).
function bandeauTele(lignesPts: string[], e: EtatCombat, t: TourJoue): string {
  const [h, o] = totauxDuTour(lignesPts, e.joueurs[S.HUMAIN].def.nom, e.joueurs[S.ORDI].def.nom);
  if (!h && !o) return '';
  const cote: 'rouge' | 'bleu' = h >= o ? 'rouge' : 'bleu';
  const choix = cote === 'rouge' ? t.choixHumain : t.choixOrdi;
  const def = e.joueurs[cote === 'rouge' ? S.HUMAIN : S.ORDI].def;
  const nom = choix.action === 'lutte' ? 'LUTTE' : libelleAction(def.nation, choix.action).local.toUpperCase();
  return `<div class="bandeau-tele ${cote}" aria-hidden="true">${imageArbitre(cote, 'arbitre-tele')}
    <span class="bt-plaque"><span class="bt-pts">+${cote === 'rouge' ? h : o}</span><span class="bt-nom">${echap(nom)}</span>${h && o ? `<span class="bt-autre ${cote === 'rouge' ? 'bleu' : 'rouge'}">+${cote === 'rouge' ? o : h}</span>` : ''}</span></div>`;
}

// Les points marqués pendant l'action, en grand, dans la couleur de celui qui marque (retour de
// Corentin du 28/11/2026) : rouge pour toi, bleu pour l'adversaire.
export function gainsDuTour(lignesPts: string[], e: EtatCombat): string {
  const [h, o] = totauxDuTour(lignesPts, e.joueurs[S.HUMAIN].def.nom, e.joueurs[S.ORDI].def.nom);
  if (!h && !o) return '';
  return `<p class="gains-tour" aria-hidden="true">${h ? `<b class="rouge">+${h}</b>` : ''}${o ? `<b class="bleu">+${o}</b>` : ''}</p>`;
}

// Étape du tournoi en cours (1/8, 1/4, 1/2 finale, Finale, repêchage…), affichée pendant le combat
// (retour de Corentin du 28/11/2026). Tournoi par équipes : le numéro du duel.
export function etapeTournoi(): string {
  if (combatNoelEnCours()) return etapeCombatNoel(); // Tournoi de Noël (03/12/2026)
  if (combatChampionnatEnCours()) return etapeCombatChampionnat(); // championnat entre joueurs (04/12/2026)
  const t = S.tournoi, k = S.enTournoi;
  if (!t || k === null) return '';
  if (t.type === 'individuel' && typeof k === 'number') return echap(t.matchs[k]?.nom ?? '');
  if (t.type === 'competition' && typeof k === 'string') return NOM_MATCH[k as CleMatch] ?? '';
  if (t.type === 'equipe' && typeof k === 'number') return `Duel ${k + 1}`;
  return '';
}

export function tableau(e: EtatCombat): string {
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];
  const pastilles = (n: number) =>
    Array.from({ length: REGLES.periodesPourGagner }, (_, i) => `<i class="${i < n ? 'pleine' : ''}"></i>`).join('');
  const historique = S.scoresPeriodes.length
    ? `<span class="hist">${S.scoresPeriodes.map(([a, b], i) => `P${i + 1} ${a}-${b}`).join('  ')}</span>`
    : '';
  const coin = (l: EtatLutteur, c: 'rouge' | 'bleu', qui: string) => `
      <button class="coin ${c}" data-voir="${l.def.id}" aria-label="Voir la carte de ${echap(l.def.nom)}">
        <span class="coin-tete"><span class="vignette">${vignette(l.def)}</span><span class="qui">${qui}<br><small>${echap(l.def.nom)}</small></span></span>
        <span class="score">${l.score}</span>
        ${e.rapide ? '' : `<span class="periodes" aria-label="Périodes gagnées : ${l.periodesGagnees}">${pastilles(l.periodesGagnees)}</span>`}
      </button>`;
  return `
    <header class="tableau">
      ${coin(h, 'rouge', `${echap(moiNom())} ${pastilleNiveau(niveauCompte(S.collection))}`)}
      <div class="centre">
        ${e.infini
          ? `<span class="per">Durée <b>infinie</b></span>
             <span class="trn">Tour <b>${e.tour}</b></span>`
          : e.rapide
          ? `<span class="per">${e.mortSubite ? '<b class="mort-subite">Mort subite</b>' : 'Combat <b>rapide</b>'}</span>
             <span class="trn">Tour <b>${e.tour}</b>${e.mortSubite ? '' : `/${toursPeriode(e)}`}</span>`
          : `${etapeTournoi() ? `<span class="etape-tournoi">${etapeTournoi()}</span>` : ''}<span class="per">Période <b>${e.periode}</b>/3</span>
             <span class="trn">Tour <b>${e.tour}</b>/${toursPeriode(e)}</span>`}
        ${historique}
        <span class="niv">${S.mode === 'ligne' ? 'Entre amis' : `Ordi ${niveauOrdi(S.partie?.niveau)}`}</span>
      </div>
      ${coin(o, 'bleu', `${echap(adv())} ${S.mode === 'ligne' ? pastilleNiveau(S.vueLigne?.amiNiveau) : ''}`)}
    </header>`;
}

// Refonte 2 (06/12/2026) : flash blanc au tombé (maquette Combat.dc.html), posé sur la page pour rester
// visible même si l'écran est redessiné ; rien si le téléphone demande de réduire les animations.
function flashTombe() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const f = document.createElement('div');
  f.className = 'flash-tombe';
  f.setAttribute('aria-hidden', 'true');
  document.body.append(f);
  f.addEventListener('animationend', () => f.remove());
  setTimeout(() => f.remove(), 1500); // au cas où l'animation ne se termine pas (onglet caché)
}

// Sons et vibrations d'un tour (ou des duels d'une séquence) : points marqués ou encaissés, tombé,
// fin de période, endurance qui passe sous le seuil où les actions peuvent rater.
function reagirAuTour(premier: TourJoue, dernier: TourJoue, e: EtatCombat) {
  const av = premier.avant;
  const moi = e.joueurs[S.HUMAIN], lui = e.joueurs[S.ORDI];
  const a = av.joueurs[S.HUMAIN], b = av.joueurs[S.ORDI];
  const nouvellePeriode = e.periode !== av.periode;
  const pour = nouvellePeriode ? 0 : moi.score - a.score;
  const contre = nouvellePeriode ? 0 : lui.score - b.score;
  const o = onomatopee(dernier, e);
  if (o?.texte === 'TOMBÉ !') { jouer('tombe'); vibrer('tombe'); flashTombe(); return; }
  if (contre > 0 && contre >= pour) { jouer('encaisse'); vibrer('encaisse'); }
  else if (pour > 0) { jouer('marque'); vibrer('marque'); }
  else if (o?.texte === 'RATÉ !' || o?.texte === 'DANS LE VENT…') jouer('rate');
  else jouer('bloque');
  if (nouvellePeriode && !e.termine) jouer('periode', 0.35);
  // Changement de zone vers le bas (verte → orange, orange → rouge) : petite alerte.
  const z = (x: number) => ['verte', 'orange', 'rouge'].indexOf(zoneEndurance(x, moi.def.enduranceMax, moi.def));
  if (z(moi.endurance) > z(a.endurance) && !e.termine) jouer('alerte', 0.5);
}

// L'arbitre lève le bras du vainqueur (28/11/2026) : un moment de 2,5 secondes avant l'écran de fin.
let arbitreMontre = '';
let arbitreEnCours = false;
function montrerArbitre(e: EtatCombat, suite: () => void) {
  const gagne = e.vainqueur === S.HUMAIN;
  const v = e.joueurs[e.vainqueur!];
  app.innerHTML = `
    <main class="moment-arbitre ${gagne ? 'rouge' : 'bleu'}" data-passer-arbitre>
      <div class="rayons" aria-hidden="true"></div>
      ${dessinArbitre(gagne ? 'rouge' : 'bleu')}
      <h1 class="onomato ${gagne ? 'rouge' : 'bleu'}">${gagne ? 'VICTOIRE !' : 'DÉFAITE…'}</h1>
      <p class="arbitre-nom">Vainqueur : <b>${echap(v.def.nom)}</b>${e.finPar === 'tombe' ? ' par tombé' : ''}</p>
      <p class="arbitre-aide">Touche l'écran pour continuer</p>
    </main>`;
  let fini = false;
  arbitreEnCours = true;
  const continuer = () => { if (fini) return; fini = true; arbitreEnCours = false; clearTimeout(t); suite(); };
  const t = setTimeout(continuer, 2600);
  app.querySelector('[data-passer-arbitre]')!.addEventListener('click', continuer);
  window.scrollTo(0, 0);
}

// Fin de période (28/11/2026) : un panneau « PAUSE » avec le score de la période, les périodes
// gagnées et la meilleure prise de la période. Il disparaît tout seul après 5 secondes.
function montrerPause(e: EtatCombat, periode: number) {
  document.querySelector('.pause-periode')?.remove();
  const nh = e.joueurs[S.HUMAIN].def.nom;
  let score: [number, number] | null = null; // [moi, adversaire]
  let meilleure: { nom: string; points: number; prise: string } | null = null;
  for (const t of S.tours) {
    if (t.avant.periode !== periode) continue;
    for (const l of t.lignes) {
      const s = l.match(/^(?:Période \d gagnée par .* |Fin de la période ): (\d+) - (\d+)\.$/) ?? l.match(/^Supériorité technique \((\d+) - (\d+)\)\.$/);
      if (s) score = S.HUMAIN === 0 ? [Number(s[1]), Number(s[2])] : [Number(s[2]), Number(s[1])];
      const m = l.match(/^(.+) marque (\d+) points? \((.+)\)\.$/);
      if (m && (!meilleure || Number(m[2]) > meilleure.points)) meilleure = { nom: m[1], points: Number(m[2]), prise: m[3].split(' : ')[0] };
    }
  }
  const moi = e.joueurs[S.HUMAIN].periodesGagnees, lui = e.joueurs[S.ORDI].periodesGagnees;
  const el = document.createElement('div');
  el.className = 'pause-periode';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `Pause : fin de la période ${periode}`);
  el.innerHTML = `
    <div class="pause-carte">
      <p class="pause-titre">PAUSE</p>
      <p class="pause-sous">Fin de la période ${periode}</p>
      ${score ? `<p class="pause-score"><span class="rouge">${score[0]}</span> - <span class="bleu">${score[1]}</span></p>` : ''}
      <p class="pause-periodes">Périodes gagnées : <b class="rouge">Toi ${moi}</b> · <b class="bleu">${echap(adv())} ${lui}</b></p>
      <p class="pause-prise">${meilleure ? `Meilleure prise : <b>${echap(meilleure.prise)}</b>, ${meilleure.points} point${meilleure.points > 1 ? 's' : ''}, par <b class="${meilleure.nom === nh ? 'rouge' : 'bleu'}">${echap(meilleure.nom)}</b>` : 'Aucune prise n\'a marqué pendant cette période.'}</p>
      <button class="secondaire" data-reprendre-pause>Période ${periode + 1} →</button>
      <div class="pause-jauge" aria-hidden="true"><i></i></div>
    </div>`;
  const fermer = () => { clearTimeout(minuteur); el.remove(); };
  const minuteur = setTimeout(fermer, 5000);
  el.querySelector('[data-reprendre-pause]')!.addEventListener('click', fermer);
  document.body.append(el);
}

export function ecranCombat() {
  const e = etatEnCours();
  if (!e) return;
  if (e.termine) arreterChrono();
  const animer = S.tours.length !== S.toursAnimes;
  const premierNouveau = S.tours[Math.max(0, S.toursAnimes)]; // début du combat : aucun tour joué
  let coup: CoupArene | null = null;
  if (animer && premierNouveau && S.tours.length > S.toursAnimes) {
    reagirAuTour(premierNouveau, S.tours[S.tours.length - 1], e);
    coup = coupDuTour(Math.max(0, S.toursAnimes), e);
  }
  // Dernière action d'une période ou du combat (retour de Corentin du 28/11/2026) : elle reste visible
  // un moment avant la pause de période ou l'arbitre, au lieu d'être aussitôt recouverte.
  const finPeriode = animer && !!premierNouveau && !S.tuto && !e.termine && !e.rapide && premierNouveau.avant.periode !== e.periode;
  S.toursAnimes = S.tours.length;
  if (S.tuto && (e.termine || e.periode > 1 || (S.partie?.toursJoues ?? 0) >= R_.tutoriel.toursCombat)) return ecranFinTutoriel();
  if (finPeriode) {
    voirDernier = true;
    const periodeFinie = premierNouveau.avant.periode;
    attendreAvant(() => { voirDernier = false; montrerPause(e, periodeFinie); ecranCombat(); });
  }
  // Fin du combat : d'abord l'arbitre lève le bras du vainqueur (une fois par combat), puis l'écran de fin.
  if (e.termine && e.vainqueur !== null) {
    const cle = S.mode === 'ligne' ? `ligne-${S.codeSalle}-${S.vueLigne?.graine ?? ''}` : `solo-${S.partie?.debut ?? ''}`;
    if (cle !== arbitreMontre) {
      if (cle !== finMontree && S.tours.length && !S.tuto) {
        // La dernière action d'abord, puis l'arbitre.
        finMontree = cle;
        voirDernier = true;
        afficherCombat(e, animer, coup);
        return attendreAvant(() => { voirDernier = false; ecranCombat(); });
      }
      arbitreMontre = cle;
      return montrerArbitre(e, () => ecranCombat());
    }
    if (arbitreEnCours) return; // en ligne : un message de l'ami arrive pendant le moment de l'arbitre
  }
  if (S.enTournoi !== null && e.termine) return finCombatTournoi(false);
  if (e.termine) return S.mode === 'ligne' ? ecranFinLigne() : ecranFin();
  afficherCombat(e, animer, coup);
}

// Le pack d'impact dans l'arène (fiche 8 de l'audit premium, comme frapper() du combat BD) : le point marqué du tour qui
// vient d'être joué (ou de la séquence, en Enchaînement). Rien quand plusieurs tours arrivent d'un coup (combat auto,
// partie reprise) : ce ne serait plus un échange.
type CoupArene = CoupMarque & { duels: number };
function coupDuTour(depuis: number, e: EtatCombat): CoupArene | null {
  const nouveaux = S.tours.slice(depuis);
  const premier = nouveaux[0], dernier = nouveaux[nouveaux.length - 1];
  if (!premier || (nouveaux.length > 1 && (!e.enchainement || nouveaux.some((t) => t.sequence !== premier.sequence)))) return null;
  const av = premier.avant;
  const c = coupMarque(
    { periode: av.periode, scores: [av.joueurs[S.HUMAIN].score, av.joueurs[S.ORDI].score] },
    { periode: e.periode, scores: [e.joueurs[S.HUMAIN].score, e.joueurs[S.ORDI].score] },
    totauxDuTour(nouveaux.flatMap((t) => t.lignes), e.joueurs[S.HUMAIN].def.nom, e.joueurs[S.ORDI].def.nom),
    onomatopee(dernier, e)?.texte === 'TOMBÉ !', // le tombé a déjà son flash blanc (flashTombe)
  );
  return c && { ...c, duels: nouveaux.length };
}

// La carte de celui qui marque se fige, l'éclair, la case tremble, puis les points volent jusqu'à son score, qui garde
// l'ancien chiffre jusqu'à leur arrivée. Les sons et vibrations restent ceux de reagirAuTour (rien en double).
// Période qui change (score reparti de zéro) : l'arrêt sur image et l'éclair, sans vol. Moins d'animations : rien.
let minuterieImpact = 0;
function frapperArene(c: CoupArene) {
  clearTimeout(minuterieImpact);
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const cas = app.querySelector<HTMLElement>('main.combat .case');
  if (!cas) return;
  const scores = (['rouge', 'bleu'] as const).map((k) => app.querySelector<HTMLElement>(`.tableau .coin.${k} .score`));
  const ecrire = (v: [number, number]) => scores.forEach((x, i) => { if (x) x.textContent = String(v[i]); });
  if (c.vole) ecrire(c.ancien);
  minuterieImpact = window.setTimeout(() => {
    if (!cas.isConnected) return; // écran redessiné entre-temps : il montre déjà le bon score
    const cartes = cas.querySelectorAll<HTMLElement>(`.mini.${c.camp === 'moi' ? 'rouge' : 'bleu'}`);
    impact({
      cible: cartes[cartes.length - 1] ?? cas, secouer: cas, camp: c.camp,
      points: c.vole ? c.points : undefined, vers: c.vole ? scores[c.camp === 'moi' ? 0 : 1] : null,
      arrivee: () => { if (c.vole) ecrire(c.nouveau); },
    });
  }, delaiImpact(c.duels));
}

// Pause sur la dernière action : un voile transparent bloque le pavé, un appui ou 2,6 s passent à la suite.
let voirDernier = false;
let finMontree = '';
function attendreAvant(suite: () => void) {
  document.querySelector('.voile-dernier')?.remove();
  const el = document.createElement('div');
  el.className = 'voile-dernier';
  el.innerHTML = '<p>Touche l\'écran pour continuer</p>';
  let fait = false;
  const go = () => { if (fait) return; fait = true; clearTimeout(t); el.remove(); suite(); };
  const t = setTimeout(go, dureeFilm());
  el.addEventListener('click', go);
  document.body.append(el);
}

function afficherCombat(e: EtatCombat, animer: boolean, coup: CoupArene | null = null) {
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];

  app.innerHTML = `
    <main class="combat" style="--fond-tapis:url(${import.meta.env?.BASE_URL ?? './'}ui/fonds/tapis.webp);--fond-arene:url(${import.meta.env?.BASE_URL ?? './'}ui/fonds/arene.webp);--ar-avance:${R_.affichageCombat.arene.avanceMs}ms">
      <div class="haut-combat">
        ${tableau(e)}
        <section class="jauges" aria-label="Endurance">
          ${barre(h, S.HUMAIN, 'rouge', 'Toi', o.endurance)}
          <div class="jauges-milieu"><span class="jauges-vs" aria-hidden="true">VS</span><div class="chrono-place"></div></div>
          ${barre(o, S.ORDI, 'bleu', adv(), h.endurance)}
        </section>
      </div>
      <section class="badges-ligne">
        ${boutonReactions()}
        <div class="badges rouge">${badges(e, S.HUMAIN)}${S.bonusEnCours?.moi ? pastilleBonus(icone('bonus-nation'), `${S.bonusEnCours.equipe ? 'Bonus d\'équipe (force)' : 'Bonus de nation'} : +${Math.round(S.bonusEnCours.moi * 100)} %`) : ''}</div>
        <div class="badges bleu">${badges(e, S.ORDI)}${S.bonusEnCours?.lui ? pastilleBonus(icone('bonus-nation'), `${S.bonusEnCours.equipe ? 'Bonus d\'équipe (force)' : 'Bonus de nation'} : +${Math.round(S.bonusEnCours.lui * 100)} %`) : ''}</div>
        <p class="bonus-texte" role="status" aria-live="polite" hidden></p>
      </section>
      ${caseDernierTour(e)}
      <footer class="pave">
        ${h.initiative ? `<p class="spe-info init">👁 Vision de jeu : ${e.enchainement ? 'après ta séquence, tu vois sa dernière action' : 'après ton choix, tu vois 2 de ses actions possibles'}.</p>` : ''}
        ${S.mode === 'ligne' ? '<p class="statut" aria-live="polite"></p>' : ''}
        ${bulleCoach()}${bulleConseil(e)}

        <div class="actions-zone">${e.enchainement ? paveSequence(e) : boutonsActions(e, 'tour')}<span class="choisis-vite" aria-hidden="true">Choisis vite !</span></div>
        <p class="graine">${S.mode === 'ligne' ? `Salle ${S.codeSalle.toUpperCase()} · combat n° ${S.vueLigne?.graine ?? ''}` : S.tuto ? 'Combat guidé' : `Combat n° ${S.partie!.hasard.graine}`} · <button class="lien" data-quitter>${S.tuto ? 'Quitter le tutoriel' : 'Abandonner'}</button> · ${boutonSon()}</p>
        ${S.mode !== 'ligne' && !S.tuto && outilsTestVisibles(S.collection.coach) ? '<button class="secondaire bouton-test" data-passer-combat>⏩ Passer le combat et gagner (test)</button>' : ''}
      </footer>
      ${panneauChat(e)}
    </main>`;
  // « Choisis vite ! » au croisement des 4 actions (dans leur grille quand elle existe).
  const vite = app.querySelector('.choisis-vite'), grilleActions = app.querySelector('.actions-zone .grille');
  if (vite && grilleActions) grilleActions.append(vite);
  brancherChat();
  brancherBoutonSon(app);
  brancherReactions(app);
  // Pastilles de bonus : un appui affiche l'effet quelques secondes.
  const texteBonus = app.querySelector<HTMLElement>('.bonus-texte');
  let minuteur = 0;
  app.querySelectorAll<HTMLButtonElement>('[data-bonus]').forEach((b) => b.addEventListener('click', () => {
    if (!texteBonus) return;
    texteBonus.textContent = b.dataset.bonus ?? '';
    texteBonus.hidden = false;
    clearTimeout(minuteur);
    minuteur = window.setTimeout(() => { texteBonus.hidden = true; }, 3500);
  }));

  // Les barres partent de l'endurance d'avant le tour et glissent vers la nouvelle valeur.
  requestAnimationFrame(() =>
    app.querySelectorAll<HTMLElement>('.endu-barre [data-cible]').forEach((b) => {
      b.style.width = `${b.dataset.cible}%`;
    }),
  );
  S.endurancesAvant = [e.joueurs[0].endurance, e.joueurs[1].endurance];
  if (!animer) app.querySelector('.case')?.classList.add('fige');
  lancerFilm(app, animer);
  guiderBoutons(app);
  brancherAppuiLong(app);

  app.querySelectorAll<HTMLButtonElement>('[data-action][data-mode="tour"]').forEach((b) =>
    b.addEventListener('click', () => demanderSpeciale(b, choisir)),
  );
  if (e.enchainement) brancherSequence();
  if (S.mode !== 'ligne' && S.enAttente) verrouillerActions(); // écran redessiné pendant une fenêtre du tour
  app.querySelectorAll<HTMLButtonElement>('[data-voir]').forEach((b) =>
    b.addEventListener('click', () => {
      const e = etatEnCours();
      const idx = e ? e.joueurs.findIndex((x) => x.def.id === b.dataset.voir) : -1;
      if (!e || idx < 0) return fenetreCarte(trouverLutteur(b.dataset.voir!));
      // Style de carte : le sien (collection), ou celui que l'ami a envoyé en ligne.
      const style = S.mode === 'ligne'
        ? (idx === S.HUMAIN ? S.vueLigne?.monStyle : S.vueLigne?.amiStyle) ?? 0
        : idx === S.HUMAIN ? styleDe(S.collection, b.dataset.voir!) : 0;
      fenetreCarte(e.joueurs[idx].def, style);
    }),
  );
  app.querySelector('[data-passer-combat]')?.addEventListener('click', () => {
    if (!S.partie) return;
    gagnerTout(S.partie.etat, S.HUMAIN);
    ecranCombat();
  });
  app.querySelector('[data-quitter]')?.addEventListener('click', () => {
    if (S.tuto) {
      S.tuto = false;
      S.partie = null;
      location.hash = '#combat';
      return;
    }
    if (!confirmerAbandon()) return;
    arreterChrono();
    if (S.mode === 'ligne') S.duel?.abandonner();
    else if (S.enTournoi !== null) finCombatTournoi(true);
    else if (S.ordiEnLigne) {
      // Combat classé contre l'ordinateur (personne trouvé) : abandonner coûte des points (01/12/2026 ; F4 bis : une seule règle).
      abandonClasseOrdi();
      S.partie = null;
      location.hash = '#amis';
    } else ecranArene(!!S.partie?.etat.rapide);
  });
  if (S.mode === 'ligne') majStatutLigne();
  lancerChronoAction(e);
  montrerPriseDeDos();
  if (coup) frapperArene(coup);
}

// ---------- Prendre le dos (monde ouvert seulement, Corentin 10/12/2026) ----------
// Le joueur vient d'esquiver une attaque aux jambes : un petit bouton apparaît dans la case du tour, le temps de
// REGLES.priseDeDos.dureeMs, puis disparaît seul. Saisi à temps : +2, la ligne du récit et le score sont mis à jour.
// La règle (occasion, délai, points) est dans le moteur ; ici, seulement le bouton et sa minuterie.
let dosCle = '';
let dosFin = 0;
let dosMinuterie = 0;
function oterPriseDeDos() {
  clearTimeout(dosMinuterie);
  document.querySelector('.prendre-dos')?.remove();
}
function montrerPriseDeDos() {
  oterPriseDeDos();
  const p = S.partie, D = R_.priseDeDos;
  if (S.mode !== 'solo' || !p || S.combatEnAuto || S.tuto || voirDernier || p.occasionDos() !== S.HUMAIN) return;
  const cle = `${p.debut}-${p.etat.tourGlobal}`;
  if (cle !== dosCle) { dosCle = cle; dosFin = Date.now() + D.dureeMs; } // écran redessiné pendant le délai : il ne repart pas
  const reste = dosFin - Date.now(), zone = app.querySelector<HTMLElement>('main.combat .case');
  if (reste <= 0 || !zone) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'prendre-dos';
  b.dataset.prendreDos = '';
  b.style.setProperty('--duree', `${reste}ms`);
  b.innerHTML = `<b>Prendre le dos</b><span>+${D.points}</span>`;
  b.addEventListener('click', (ev) => {
    ev.stopPropagation(); // la case, dessous, fait défiler les événements du tour
    oterPriseDeDos();
    const lignes = S.partie === p ? p.prendreLeDos(Date.now() - (dosFin - D.dureeMs)) : null;
    if (!lignes) return;
    S.tours[S.tours.length - 1]?.lignes.push(...lignes);
    // Ces 2 points font 10 d'écart : la période (ou le combat) vient de finir. Son score est noté, et le tour est
    // remontré comme un tour tout juste joué, pour passer par la pause de fin de période habituelle.
    const fini = lignes.some((l) => noterScorePeriode(l)) || p.etat.termine;
    if (fini) S.toursAnimes = S.tours.length - 1;
    ecranCombat(); // sinon : même tour, récit complété, le score et la case se mettent à jour sans rejouer l'animation
  });
  zone.append(b);
  dosMinuterie = window.setTimeout(oterPriseDeDos, reste);
}

// Chronomètre d'action (01/12/2026, demande de Corentin) : REGLES.chrono.action secondes pour jouer
// (REGLES.chrono.sequence pour une séquence en Enchaînement). À zéro, l'action est choisie comme le
// ferait l'ordinateur (niveau normal). Pas pendant les tutoriels ni les parties d'essai.
let cleAction = '';
let finAction = 0;
// Fenêtres Vision de jeu et pile ou face (02/12/2026, demande de Corentin) : le chrono ne s'arrête plus,
// il gagne REGLES.chrono.fenetre secondes (une seule fois par fenêtre et par tour). À zéro : l'action en
// cours est gardée (Vision de jeu), ou une face est annoncée au hasard (pile ou face).
const bonusDonnes = new Set<string>();
export function chronoFenetre(f: HTMLElement, sorte: 'vision' | 'face') {
  f.classList.add('voile-chrono');
  const cle = `${cleAction}|${sorte}`;
  if (!bonusDonnes.has(cle)) { bonusDonnes.add(cle); finAction = Math.max(finAction, Date.now()) + R_.chrono.fenetre * 1000; }
  chrono(`fenetre-${cle}`, finAction, sorte === 'face' ? 'Pile ou face' : 'Décide', () => {
    if (!f.isConnected) return;
    const faces = [...f.querySelectorAll<HTMLButtonElement>('[data-face]')];
    const b = sorte === 'face' ? faces[Math.floor(Math.random() * faces.length)] : f.querySelector<HTMLButtonElement>('[data-garder]') ?? f.querySelector<HTMLButtonElement>('[data-mode="initiative"]:not([disabled])');
    b?.click();
  });
}

function lancerChronoAction(e: EtatCombat) {
  if (document.querySelector('.voile-chrono')) return; // fenêtre chronométrée ouverte : son chrono continue
  const ligne = S.mode === 'ligne';
  const libre = ligne ? !!S.vueLigne?.aChoisir : !!S.partie && !S.enAttente;
  if (S.tuto || S.essaiSolo || e.termine || voirDernier || !libre || document.querySelector('.voile')) return arreterChrono();
  if (!ligne && chronoDebutant(S.collection)) return arreterChrono(); // débutant : pas de chrono (3 premiers combats)
  const cle = `action-${S.mode}-${S.codeSalle}-${e.periode}-${e.tour}-${S.tours.length}`;
  if (cle !== cleAction) { cleAction = cle; finAction = Date.now() + (e.enchainement ? R_.chrono.sequence : R_.chrono.action) * 1000; }
  chrono(cle, finAction, e.enchainement ? 'Ta séquence' : 'Ton action', () => {
    const et = ligne ? S.vueLigne?.etat : S.partie?.etat;
    if (!et || et.termine || cleAction !== cle) return;
    if (et.enchainement) {
      S.sequenceHumain = sequenceOrdinateur(et, S.HUMAIN, Math.random, 'normal');
      validerSequenceHumain();
    } else choisir(choixOrdinateur(et, S.HUMAIN, Math.random, 'normal'));
  });
}

export function confirmerAbandon(): boolean {
  // Pas de fenêtre du navigateur : un second appui confirme.
  const b = app.querySelector<HTMLButtonElement>('[data-quitter]')!;
  if (b.dataset.confirme) return true;
  b.dataset.confirme = '1';
  b.textContent = 'Appuie encore pour abandonner';
  return false;
}

export function lireChoix(b: HTMLButtonElement): Choix {
  const a = b.dataset.action as ActionJouee;
  return a === 'lutte' || a === 'souffle' ? { action: a } : { action: a, speciale: b.dataset.speciale === '1' };
}

// Choix d'une action : si elle peut être jouée en spéciale (elle brille), le jeu demande d'abord
// si on active l'action spéciale, dans une petite bulle par-dessus l'écran.
export function demanderSpeciale(b: HTMLButtonElement, suite: (c: Choix) => void) {
  const c = lireChoix(b);
  // Bouton coupé en deux : le joueur a déjà choisi (base ou ★ Spéciale). Un tour guidé impose son conseil.
  if (b.dataset.direct === '1' && c.action !== 'lutte' && c.action !== 'souffle') {
    if (S.mode === 'solo' && tourGuideEssai()) return suite({ action: c.action, speciale: false });
    const guide = etapeGuidee();
    return suite(guide ? { action: c.action, speciale: !!guide.conseil.speciale } : c);
  }
  if (b.dataset.spe !== '1' || c.action === 'lutte' || c.action === 'souffle') return suite(c);
  if (S.mode === 'solo' && tourGuideEssai()) return suite({ action: c.action, speciale: false }); // tour guidé d'un essai : action normale
  if (etapeGuidee() && !etapeGuidee()!.conseil.speciale) return suite({ action: c.action, speciale: false }); // tour guidé sans spéciale : pas de question inutile
  const e = S.partie?.etat ?? S.vueLigne?.etat;
  if (!e) return suite(c);
  const l = e.joueurs[S.HUMAIN];
  const a = c.action;
  const nom = echap(nomLocal(l.def.nation, a));
  const normaleOk = actionsJouables(e, S.HUMAIN).includes(a);
  const g = etapeGuidee();
  document.querySelector('.choix-spe')?.remove();
  const el = document.createElement('div');
  el.className = 'choix-spe';
  el.innerHTML = `<div class="choix-spe-boite" role="dialog" aria-modal="true" aria-label="Activer l'action spéciale ?">
    <h3>★ Activer l'action spéciale ?</h3>
    <button class="principal" data-oui ${g && !g.conseil.speciale ? 'disabled' : ''}>
      <b>★ ${nom} spéciale</b><small>${EFFET_SPECIALE[ACTIONS[a].famille]} · −${fmt(b.dataset.mode === 'sequence' ? coutALaPlace(e, S.HUMAIN, S.sequenceHumain, { action: a, speciale: true }) : coutSpeciale(e, S.HUMAIN, a))} d'endurance</small></button>
    <button class="secondaire" data-non ${normaleOk && !(g && g.conseil.speciale) ? '' : 'disabled'}>
      <b>${nom} normale</b><small>${effetAction(a, { feinte: l.bonusFeinte > 0, enchainement: l.bonusEnchainement, combo: pointsCombo(l, a) })} · −${fmt(coutDuTour(e, S.HUMAIN, a))} d'endurance</small></button>
    <button class="lien" data-annuler>Annuler</button></div>`;
  document.body.append(el);
  const fermer = () => el.remove();
  el.querySelector('[data-oui]')!.addEventListener('click', () => { fermer(); suite({ action: a, speciale: true }); });
  el.querySelector('[data-non]')!.addEventListener('click', () => { fermer(); suite({ action: a, speciale: false }); });
  el.querySelector('[data-annuler]')!.addEventListener('click', fermer);
  el.addEventListener('click', (ev) => { if (ev.target === el) fermer(); });
  el.querySelector<HTMLButtonElement>('[data-oui]:not([disabled]), [data-non]:not([disabled])')?.focus();
}


// ---------- Déroulé d'un tour ----------

// Choix définitif (06/12/2026, Corentin) : les actions du pavé se bloquent et se grisent jusqu'au tour
// suivant (le nouvel affichage du tour les rallume). Les fenêtres du tour (Vision de jeu, pile ou face) ont
// leurs propres boutons et restent jouables ; la question « spéciale ? » et la séquence en cours de
// composition passent avant (on ne bloque qu'au choix confirmé ou à la séquence validée).
export function verrouillerActions() {
  const zone = app.querySelector<HTMLElement>('.actions-zone');
  zone?.classList.add('bloque');
  zone?.querySelectorAll<HTMLButtonElement>('button').forEach((b) => { b.disabled = true; });
}

export function choisir(choixHumain: Choix) {
  arreterChrono();
  oterPriseDeDos(); // l'action suivante est choisie : l'occasion de prendre le dos est passée
  if (S.mode === 'ligne') {
    S.duel?.jouer(choixHumain);
    verrouillerActions();
    return;
  }
  if (!S.partie || S.enAttente) return;
  if (S.partie.etat.termine) return; // un appui sur une action après la fin, pendant que la dernière action est rejouée : sans effet (comme `resoudre`)
  S.enAttente = true;
  verrouillerActions();
  const choixOrdi = S.partie.choixOrdi();
  const apercu = S.partie.apercuPourHumain(choixOrdi.action);
  // Tour guidé : pas de Vision de jeu, le guide dit déjà quoi jouer.
  if (apercu && !etapeGuidee() && !enPriseEnMain(S.collection)) fenetreInitiative(choixHumain, choixOrdi, apercu);
  else suite(choixHumain, choixOrdi);
}

export function suite(choixHumain: Choix, choixOrdi: Choix) {
  if (!S.partie) return;
  const final = S.partie.reactionOrdi(choixHumain, choixOrdi);
  const change = final.action !== choixOrdi.action;
  resoudre(choixHumain, final, change);
}

// Une ligne du récit qui annonce la fin d'une période : son score est gardé pour l'écran de fin. Rend vrai si c'en est une.
function noterScorePeriode(l: string): boolean {
  const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
  if (m) S.scoresPeriodes.push(S.HUMAIN === 0 ? [Number(m[1]), Number(m[2])] : [Number(m[2]), Number(m[1])]);
  return !!m;
}

export function resoudre(choixHumain: Choix, choixOrdi: Choix, change: boolean, face?: Face) {
  if (!S.partie || S.partie.etat.termine) return; // un deuxième appui sur une fenêtre déjà jouée, après la fin : sans effet
  const r = S.partie.resoudre(choixHumain, choixOrdi, change, face);
  if (r === 'pileOuFace') return fenetrePileOuFace(choixHumain, choixOrdi, change);
  r.lignes.push(...(S.partie.dosOrdi() ?? [])); // monde ouvert : l'ordinateur qui vient d'esquiver une attaque aux jambes peut prendre le dos
  S.tours.push(r);
  for (const l of r.lignes) noterScorePeriode(l);
  fermerFenetre();
  S.enAttente = false;
  ecranCombat();
}


// ---------- Fenêtres ----------

export function ouvrirFenetre(html: string, fermable = false): HTMLElement {
  fermerFenetre();
  const f = document.createElement('div');
  // Fenêtre d'une carte en grand : centrée à l'écran, avec une croix toujours visible en haut
  // (retours de Corentin du 28/11/2026 : carte trop haute, on restait coincé sur une carte grisée).
  const carte = fermable && html.includes('fenetre-carte');
  // Prime Time partout (étape B, Corentin, 18/12/2026) : toutes les fenêtres en Prime Time, sauf dans le monde du mode
  // histoire, qui garde Or & Émail (guide de style § 10, « Répartition des styles »).
  const pt = !document.body.classList.contains('dans-monde');
  f.className = `${carte ? 'voile voile-carte' : 'voile'}${pt ? ' pt-fenetre' : ''}`;
  f.innerHTML = `<div class="fenetre" role="dialog" aria-modal="true">${carte ? '<button class="fermer-croix" data-fermer aria-label="Fermer">✕</button>' : ''}${html}</div>`;
  document.body.appendChild(f);
  if (fermable) {
    f.addEventListener('click', (ev) => {
      if (ev.target === f || (ev.target as HTMLElement).closest('[data-fermer]')) fermerFenetre();
    });
  }
  // Sans « preventScroll », le focus sur le premier bouton (souvent « Fermer », en bas) faisait défiler
  // la fenêtre jusqu'en bas : le haut de la carte était caché.
  f.querySelector<HTMLElement>(carte ? '.fermer-croix' : 'button')?.focus({ preventScroll: true });
  f.querySelector<HTMLElement>('.fenetre')!.scrollTop = 0;
  return f;
}

export function fermerFenetre() {
  document.querySelector('.voile-apercu')?.remove(); // carte en grand posée sur une liste de choix (Mon équipe)
  document.querySelector('.voile')?.remove();
  document.querySelector('.revelation')?.remove(); // ouverture de booster interrompue (changement d'écran)
}

export function fenetreCarte(def: DefLutteur, style = 0) {
  const f = ouvrirFenetre(`<div class="fenetre-carte">${carteHTML(def, '', { style })}</div><button class="secondaire" data-fermer>Fermer</button>`, true);
  activerReflets(f);
}

export function fenetreInitiative(choixHumain: Choix, choixOrdi: Choix, apercu: ActionJouee[]) {
  const e = S.partie!.etat;
  const nationO = e.joueurs[S.ORDI].def.nation;
  const mien = libelleAction(e.joueurs[S.HUMAIN].def.nation, choixHumain.action);
  const options = apercu.map((a) => {
    const lib = libelleAction(nationO, a);
    const f = famille(a);
    return `<li class="bleu"><span class="ico f-${f}">${ICONE[f]}</span><b>${echap(lib.local)}</b> <small>${echap(lib.fr)}${legendeFamille(f)}</small></li>`;
  }).join('');
  const f = ouvrirFenetre(`
    <h2>Vision de jeu</h2>
    <p>L'ordinateur a choisi une de ces deux actions :</p>
    <ul class="apercu">${options}</ul>
    <button class="principal" data-garder>Garder ${choixHumain.speciale ? '★ ' : ''}${echap(mien.local)}</button>
    <p class="ou">ou changer pour :</p>
    <div class="pave-fenetre">${boutonsActions(e, 'initiative')}</div>`);
  guiderBoutons(f);
  if (!S.tuto && !S.essaiSolo) chronoFenetre(f, 'vision');
  f.querySelector('[data-garder]')!.addEventListener('click', () => suite(choixHumain, choixOrdi));
  f.querySelectorAll<HTMLButtonElement>('[data-mode="initiative"]').forEach((b) =>
    b.addEventListener('click', () => demanderSpeciale(b, (c) => suite(c, choixOrdi))),
  );
}

export function fenetrePileOuFace(choixHumain: Choix, choixOrdi: Choix, change: boolean) {
  const f = ouvrirFenetre(`
    <h2>Tentative de tombé !</h2>
    ${htmlDuel(choixHumain, choixOrdi, S.partie!.etat)}
    <p>L'ordinateur est sur le point de te faire tomber. Annonce pile ou face : si la pièce tombe sur ton annonce, tu t'en sors.</p>
    <div class="pile-face">
      <button class="principal" data-face="pile">Pile</button>
      <button class="principal" data-face="face">Face</button>
    </div>`);
  if (!S.tuto && !S.essaiSolo) chronoFenetre(f, 'face');
  f.querySelectorAll<HTMLButtonElement>('[data-face]').forEach((b) =>
    b.addEventListener('click', () => resoudre(choixHumain, choixOrdi, change, b.dataset.face as Face)),
  );
}




// Combat d'arène : l'adversaire et le niveau de l'ordinateur viennent de la progression
// (ou du boss choisi pour une revanche).
// Défi du créateur (28/11/2026) : combat complet contre la carte du créateur, ordinateur fort, à la main.
export function lancerDefi(idHumain: string, code: string) {
  const i = prochainDefi(S.collection, code, moisUTC(Date.now())) ?? DEFIS.length - 1;
  lancer(idHumain, idCarteCreateur(code), nouvelleGraine(), false, DEFIS[i].niveau, false, null);
  S.defiCreateur = code;
}

// Recherche d'adversaire sans personne (28/11/2026) : combat complet contre l'ordinateur. L'ordinateur en ligne
// compte pour le classement : sans les buffs (29/11/2026). Adversaire (Corentin, 02/12/2026) : une seule pioche,
// sans priorité, entre les cartes de ma collection (à mon niveau atteint, sans buffs) et les cartes Personnage
// des joueurs venus dans la journée (avec leur image s'ils en ont une) ; sans réseau, ma collection seule.
let sansBuff = false;
let ordiImpose: DefLutteur | undefined;
// Défi du jour (0.96.0) : la carte prêtée au joueur (il n'a pas besoin de l'avoir), sans buff ni bonus d'équipe.
let humainImpose: DefLutteur | undefined;
export function lancerAvecCarte(def: DefLutteur, idOrdi: string, graine: number, niveau: Niveau) {
  humainImpose = def;
  lancer(def.id, idOrdi, graine, false, niveau);
}
// Combat du monde ouvert (10/12/2026) : chaque lanceur du monde (Malik, fantômes, avis de recherche, gardiens, Rival,
// Toto, Coureur) lève ce drapeau juste avant `lancer`, qui le passe à la Partie puis le baisse. Tous les autres
// combats restent sans : la règle « Prendre le dos » (REGLES.priseDeDos) n'existe que dans le monde.
let combatMondePret = false;
// Qui est l'adversaire de ce combat du monde, pour son style de lutte (REGLES.cerveau.stylesMonde) : « malik », « rival »,
// « toto », « coureur » ou l'identifiant d'un gardien ; null : le style est déduit de sa carte (Île des Lutteurs, avis).
let quiMondePret: string | null = null;
// Le style de lutte de l'adversaire d'un combat du monde, montré sur sa fiche avant le combat (Corentin, 10/12/2026) :
// le même que celui que `lancer` donnera au cerveau. `gardien` : l'identifiant du gardien devant le joueur ; `ile` :
// le rang du fantôme de l'Île des Lutteurs. null : pas d'adversaire connu (le Défi du jour n'est pas un combat du monde).
export function styleCombatMonde(combat: CombatMonde, ou: { gardien?: string | null; ile?: number | null } = {}): { mot: string; phrase: string } | null {
  const c = S.collection;
  const adversaire = (): [string | null, string | undefined] => {
    switch (combat) {
      case 'malik': return ['malik', REGLES.malik.carte];
      case 'gardien': return [ou.gardien ?? null, ou.gardien ? gardienDe(ou.gardien)?.gardien.carte : undefined];
      case 'rivalMonde': return ['rival', rivalPresent(c.rivalMonde) ? defiRival(c.rivalMonde).carte : undefined];
      case 'toto': return ['toto', c.toto && totoDefie(c.toto) ? defiToto(c.toto).carte : undefined];
      case 'coureur': return ['coureur', defiCoureur(c.coureur)?.carte];
      case 'ileLutteurs': return [null, ou.ile !== null && ou.ile !== undefined ? fantomesDeLaSemaine(lundiDe(jourDe()))[ou.ile]?.carte : undefined];
      case 'avis': return [null, c.avis ? defiAvis(c.avis).carte : undefined];
      default: return [null, undefined];
    }
  };
  const [qui, carte] = adversaire();
  return carte ? ficheStyle(styleAdversaireMonde(qui, trouverLutteur(carte))) : null;
}
// Un combat du monde (Corentin, 10/12/2026) : Mon lutteur y a les chiffres de son NIVEAU (src/page/mon-lutteur.ts), un
// Lutteur de l'équipe du monde ceux de son niveau de carte (cartes à niveaux, src/page/equipe-monde.ts). `bonus` : le
// bonus d'équipe du monde et celui du coach. Une carte hors de l'équipe du monde : rien ne change (undefined).
// Le prochain combat lancé se joue sur le tapis 3D, au chrono (null : en cartes). Le robot d'essai peut garder les
// cartes (window.__cartes), pour ses anciens contrôles du combat de Malik.
let tapisPret: { qui: string; perso: string } | null = null;
// Le prochain combat lancé se joue en « BD à glisser » (Corentin, 11/12/2026) : le combat par défaut du monde ouvert,
// pour les adversaires de REGLES.combatBD.adversaires. Le robot d'essai peut garder le tapis 3D (window.__tapis3d).
// `qui` : l'adversaire pour son cerveau et son style ; `perso` : son personnage du monde, pour son modèle 3D (null : aucun).
let bdPret: { qui: string; perso: string | null } | null = null;
/** Prépare le prochain combat en BD si ce combat du monde (`combat` : un nom de REGLES.monde.combats) se joue en BD. */
function preparerBD(combat: string, qui: string, perso: string | null): boolean {
  if (!REGLES.combatBD.adversaires.includes(combat) || cartesForcees() || tapisForce()) return false;
  bdPret = { qui, perso };
  return true;
}
const tapisForce = () => !!(window as unknown as { __tapis3d?: boolean }).__tapis3d;
const cartesForcees = () => !!(window as unknown as { __cartes?: boolean }).__cartes;
let galonPret = false; // le prochain combat lancé est un combat du monde avec Mon lutteur : sa carte montre « Le galon »
function mondeAvec(moi: string, objetPrete?: string, bonus = true): DefLutteur | undefined {
  const def = defCombattantMonde(S.collection, moi, objetPrete, bonus);
  if (def && moi === ID_PERSONNAGE) galonPret = true;
  return def;
}
// Qui lutte dans un combat du monde : la carte choisie par le joueur, sinon Mon lutteur (le coach du monde ne lutte
// pas), sinon le premier Lutteur de l'équipe du monde ; sans rien de tout cela, le coach de « Mon équipe », comme avant.
const moiMonde = (lutteur?: string): string | null =>
  (lutteur && possede(S.collection, lutteur) ? lutteur : null) ?? lutteurParDefaut(S.collection) ?? coachDe(S.collection);
// Malik, l'adversaire d'entraînement du monde ouvert : le coach du joueur contre la carte de Malik, à la force du
// prochain affrontement du jour (src/moteur/malik.ts). Sans effet quand la journée est finie.
// `lutteur` : la carte de son équipe que le joueur fait intervenir à la place de son coach (Corentin, 08/12/2026).
export function lancerMalik(lutteur?: string) {
  const p = palierMalik(S.collection.malik, jourDe()), moi = moiMonde(lutteur);
  if (!p || !moi) return;
  ordiImpose = defMalik(p.grade); // sa carte, avec toujours une attaque aux jambes (src/moteur/malik.ts)
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = 'malik';
  if (preparerBD('malik', 'malik', REGLES.malik.perso)) { /* en BD */ }
  else if (REGLES.combatChrono.ecran.adversaires.includes('malik') && !cartesForcees()) tapisPret = { qui: 'malik', perso: REGLES.malik.perso };
  lancer(moi, REGLES.malik.carte, nouvelleGraine(), false, p.niveau);
  S.malik = true;
  S.bonusCeCombat = false; // le bonus du tutoriel reste pour la Carrière
}
// Un fantôme de l'Île des Lutteurs (règles : src/moteur/ile-lutteurs.ts) : le coach du joueur (ou une carte de son
// équipe) contre l'habillage du fantôme, à la force de la semaine. Sans effet si le fantôme refuse le combat aujourd'hui.
export function lancerFantomeIle(i: number, lutteur?: string) {
  // D1 (étape 2, nuit du 23/12/2026) : ce combat se joue sur le Tapis Libre (./monde-tapis.ts) ; le combat BD ci-dessous reste prêt
  // (retirer son nom de REGLES.combat3d.tapisLibre.monde.combats le remet).
  if (surTapisMonde('ile')) return lancerFantomeTapis(i);
  const jour = jourDe(), f = fantomesDeLaSemaine(lundiDe(jour))[i], moi = moiMonde(lutteur);
  if (!f || !moi || refusIle(S.collection.ileLutteurs, jour, i)) return;
  const p = palierIle(S.collection.ileLutteurs, jour);
  ordiImpose = avecGrade(trouverLutteur(f.carte), p.grade);
  humainImpose = mondeAvec(moi);
  combatMondePret = true;
  preparerBD('ileLutteurs', f.perso, f.perso);
  lancer(moi, f.carte, nouvelleGraine(), false, p.niveau);
  S.fantomeIle = i;
  S.bonusCeCombat = false;
}
// Le lutteur de l'avis de recherche (monde ouvert ; règles : src/moteur/avis-recherche.ts) : le coach du joueur (ou une
// carte de son équipe) contre sa carte. Sans effet s'il refuse le combat (déjà joué aujourd'hui, déjà battu).
export function lancerAvis(lutteur?: string) {
  const a = S.collection.avis, moi = moiMonde(lutteur);
  if (!a || !moi || refusAvisRecherche(a, jourDe())) return;
  const d = defiAvis(a);
  ordiImpose = avecGrade(trouverLutteur(d.carte), d.grade);
  humainImpose = mondeAvec(moi); // les niveaux du monde, comme les autres combats du monde (Corentin, 10/12/2026)
  combatMondePret = true;
  preparerBD('avis', 'avis', null);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.avis = true;
  S.bonusCeCombat = false;
}
// La Tour des Champions universitaires (New York ; règles : src/moteur/tour.ts) : le lutteur du joueur (ou une carte de
// son équipe) contre l'adversaire de l'étage, à la force de l'étage. Sans filet : il repart avec l'Endurance qu'il lui reste.
export function lancerTour(mode: ModeTour, lutteur?: string) {
  const moi = moiMonde(lutteur);
  if (!moi) return;
  S.collection.tour = commencerTour(S.collection.tour ?? tourNeuve(), mode, nouvelleGraine());
  sauver(S.collection);
  const d = defiTour(S.collection.tour, mode);
  ordiImpose = avecGrade(trouverLutteur(d.carte), d.grade);
  const def = mondeAvec(moi);
  humainImpose = def && d.endurance < 1 ? { ...def, enduranceMax: enduranceDepart(def.enduranceMax, d.endurance) } : def;
  combatMondePret = true;
  preparerBD('tour', 'tour', null);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.tour = mode;
  S.bonusCeCombat = false;
}
// Un lutteur de la tour rencontré dans une maison (une fois par semaine ; règles : src/moteur/tour.ts) : le lutteur du
// joueur (ou une carte de son équipe) contre sa carte, à la force de son étage.
export function lancerDuelTour(id: string, lutteur?: string) {
  const d = defiHabitantTour(id), moi = moiMonde(lutteur);
  if (!d || !moi || !duelTourDisponible(S.collection.tour, id, jourDe())) return;
  ordiImpose = avecGrade(trouverLutteur(d.carte), d.grade);
  humainImpose = mondeAvec(moi);
  combatMondePret = true;
  preparerBD('tour', 'tour', null);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.tourDuel = id;
  S.bonusCeCombat = false;
}
// Un champion de quartier dans son arène de New York (règles : src/moteur/tour.ts) : le lutteur du joueur (ou une
// carte de son équipe) contre sa carte Épique, à une force qui monte avec les champions déjà battus.
export function lancerAreneQuartier(id: string, lutteur?: string) {
  // D1 (étape 2, nuit du 23/12/2026) : ce combat se joue sur le Tapis Libre (./monde-tapis.ts) ; le combat BD ci-dessous reste prêt
  // (retirer son nom de REGLES.combat3d.tapisLibre.monde.combats le remet).
  if (surTapisMonde('arene')) return lancerAreneTapis(id);
  const d = defiArene(S.collection.tour, id), moi = moiMonde(lutteur);
  if (!d || !moi) return;
  ordiImpose = avecGrade(trouverLutteur(d.carte), d.grade);
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = d.champion;
  preparerBD('tour', d.champion, null);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.areneNY = id;
  S.bonusCeCombat = false;
}
// Un fantôme de pont (monde ouvert ; règles dans src/moteur/ponts.ts) : le coach du joueur contre la carte du fantôme.
// `lutteur` : la carte choisie par le joueur dans son équipe, pour un gardien qui le demande (Cocoach).
export function lancerGardien(perso: string, lutteur?: string) {
  // D1 (étape 2, nuit du 23/12/2026) : ce combat se joue sur le Tapis Libre (./monde-tapis.ts) ; le combat BD ci-dessous reste prêt
  // (retirer son nom de REGLES.combat3d.tapisLibre.monde.combats le remet).
  // Un gardien qui fait choisir une carte de l'équipe (Cocoach, Route des Nations) reste en combat BD.
  const g = gardienDe(perso);
  if (g && gardienSurTapis(g.gardien)) return lancerGardienTapis(perso);
  const moi = moiMonde(lutteur);
  if (!g || !moi) return;
  ordiImpose = avecGrade(trouverLutteur(g.gardien.carte), g.gardien.grade);
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = perso;
  preparerBD('gardien', perso, perso);
  lancer(moi, g.gardien.carte, nouvelleGraine(), false, g.gardien.niveau);
  S.gardien = perso;
  S.bonusCeCombat = false;
}
// Le Rival du monde ouvert (règles dans src/moteur/rival.ts) : le coach du joueur (ou une carte de son équipe) contre
// la carte du palier du Rival, à son nom.
export function lancerRivalMonde(lutteur?: string) {
  // D1 (étape 2, nuit du 23/12/2026) : ce combat se joue sur le Tapis Libre (./monde-tapis.ts) ; le combat BD ci-dessous reste prêt
  // (retirer son nom de REGLES.combat3d.tapisLibre.monde.combats le remet).
  if (surTapisMonde('rival')) return lancerRivalTapis();
  const moi = moiMonde(lutteur);
  if (!moi || !rivalPresent(S.collection.rivalMonde)) return;
  const d = defiRival(S.collection.rivalMonde);
  ordiImpose = { ...avecGrade(trouverLutteur(d.carte), d.grade), nom: REGLES.rivalMonde.nom };
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = 'rival';
  preparerBD('rivalMonde', 'rival', REGLES.combatBD.persoRival);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.rivalMonde = true;
  S.bonusCeCombat = false;
}
// Toto (règles dans src/moteur/toto.ts) : le duel de la troisième rencontre, contre sa carte, à son nom.
export function lancerToto() {
  // D1 (étape 2, nuit du 23/12/2026) : ce combat se joue sur le Tapis Libre (./monde-tapis.ts) ; le combat BD ci-dessous reste prêt
  // (retirer son nom de REGLES.combat3d.tapisLibre.monde.combats le remet).
  if (surTapisMonde('toto')) return lancerTotoTapis();
  // Le joueur combat avec son lutteur, équipé pour ce combat de l'affaire de Coco qu'il a retrouvée.
  const moi = moiMonde(), e = S.collection.toto;
  if (!moi || !e || !totoDefie(e)) return;
  const d = defiToto(e);
  ordiImpose = { ...avecGrade(trouverLutteur(d.carte), d.grade), nom: REGLES.toto.nom };
  humainImpose = mondeAvec(moi, d.objet, false) ?? defJoueeAvec(S.collection, moi, d.objet);
  combatMondePret = true; quiMondePret = 'toto';
  preparerBD('toto', 'toto', 'toto');
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.toto = true;
  S.bonusCeCombat = false;
}
// Cocoach, au bunker (missions 19 et 20 de Saint-Barth, src/moteur/traces.ts) : le coach du joueur (ou une carte de
// son équipe) contre Cocoach au niveau `grade` (3 : Légendaire, 4 : Champion du Monde), avec le deck et l'ordinateur
// de ce niveau (REGLES.rival). Le joueur joue lui-même (combat BD).
export function lancerCocoachBunker(grade: number, lutteur?: string) {
  // D1, étape 1 (Corentin, QCM du 22/12/2026) : ce combat se joue sur le Tapis Libre (src/page/ecrans/cocoach-tapis.ts) ;
  // le combat BD ci-dessous reste prêt (retirer 'cocoach' de REGLES.combat3d.tapisLibre.monde.combats le remet).
  if (surTapisMonde('cocoach')) return ouvrirCocoachTapis(grade);
  const moi = moiMonde(lutteur);
  if (!moi) return;
  const g = Math.max(1, Math.min(grade, R_.rival.decks.length));
  ordiImpose = { ...avecDeck(avecGrade(COCOACH_RIVAL, g), R_.rival.decks[g - 1]), nom: 'Cocoach' };
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = null; // son style vient de sa carte
  preparerBD('cocoach', 'bunker-coco', 'bunker-coco');
  lancer(moi, ID_RIVAL, nouvelleGraine(), false, R_.rival.ordinateur[g - 1]);
  S.cocoachBunker = g;
  S.bonusCeCombat = false;
}
// Un duel de mission (les USA : Enzo, Cocoach, le champion universitaire ; src/moteur/traces.ts, tâche « duel ») : le
// coach du joueur (ou une carte de son équipe) contre la carte du personnage, à son niveau, à son nom. Combat BD.
export function lancerDuelTraces(d: { id: string; carte: string; grade: number; niveau: Niveau }, nom: string, perso: string, lutteur?: string) {
  // D1 (étape 2, nuit du 23/12/2026) : ce combat se joue sur le Tapis Libre (./monde-tapis.ts) ; le combat BD ci-dessous reste prêt
  // (retirer son nom de REGLES.combat3d.tapisLibre.monde.combats le remet).
  if (surTapisMonde('duel')) return lancerDuelTapis(d, nom, perso);
  const moi = moiMonde(lutteur);
  if (!moi) return;
  const rival = d.carte === ID_RIVAL;
  const base = rival ? avecDeck(avecGrade(COCOACH_RIVAL, d.grade), R_.rival.decks[Math.min(d.grade, R_.rival.decks.length) - 1]) : avecGrade(trouverLutteur(d.carte), d.grade);
  ordiImpose = { ...base, nom };
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = null; // son style vient de sa carte
  preparerBD('duel', perso, perso);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.duelTraces = d.id;
  S.bonusCeCombat = false;
}
/** Le duel que demande la mission en cours (son personnage : nom court), lancé ; rien si la mission n'en demande pas. */
export function relancerDuelTraces(lutteur?: string): void {
  const d = duelTraces(S.collection.traces), p = pasDe(S.collection.traces);
  if (!d || p?.type !== 'faire' || !p.cible) return;
  const q = REGLES.traces.persosUsa.find((x) => x.id === p.cible);
  lancerDuelTraces(d, (q?.nom ?? 'Ton adversaire').split(',')[0], p.cible, lutteur);
}
// Le personnage d'événement qui court d'île en île (règles dans src/moteur/coureur.ts).
export function lancerCoureur(lutteur?: string) {
  const moi = moiMonde(lutteur), d = defiCoureur(S.collection.coureur);
  if (!moi || !d) return;
  ordiImpose = { ...avecGrade(trouverLutteur(d.carte), d.grade), nom: REGLES.coureur.nom };
  humainImpose = mondeAvec(moi);
  combatMondePret = true; quiMondePret = 'coureur';
  preparerBD('coureur', 'coureur', REGLES.combatBD.persoCoureur);
  lancer(moi, d.carte, nouvelleGraine(), false, d.niveau);
  S.coureur = true;
  S.bonusCeCombat = false;
}
export const ID_PERSO_ORDI = 'personnage-ordi';
export async function lancerOrdiEnLigne(idHumain: string, miennes: string[]) {
  const pioche = piocheOrdi(miennes, idHumain, await personnagesDuJour(), monUid());
  const t = tirer(pioche, Math.random);
  let idOrdi: string;
  if (t?.type === 'personnage') {
    const def = enregistrerFiche(t.p.fiche, ID_PERSO_ORDI, t.p.grade);
    if (def) { await appliquerPhoto(ID_PERSO_ORDI, t.p.uid).catch(() => false); ordiImpose = def; idOrdi = ID_PERSO_ORDI; }
    else idOrdi = miennes.find((id) => id !== idHumain) ?? LUTTEURS[0].id;
  } else idOrdi = t?.id ?? LUTTEURS.filter((l) => l.id !== idHumain)[Math.floor(Math.random() * (LUTTEURS.length - 1))].id;
  if (!ordiImpose) ordiImpose = defPossede(S.collection, idOrdi, false); // ma carte, à mon niveau atteint, sans buffs
  sansBuff = true;
  lancer(idHumain, idOrdi, nouvelleGraine(), false, niveauOrdiRecherche(S.collection.classement.division), false, null);
  S.ordiEnLigne = true;
  // F4 bis (J6) : le combat classé contre l'ordinateur commence : noté sur le téléphone (appli fermée = −10 au lancement suivant).
  marquerClasseOrdi(S.idClasse ?? `ordi-${Date.now()}`);
}

export function lancerArene(idHumain: string, auto = false) {
  if (S.bossChoisi) {
    const nation = S.bossChoisi;
    lancer(idHumain, adversairesDe(nation)[PAR_NATION - 1], nouvelleGraine(), false, 'fort', auto, { type: 'boss', nation });
    return;
  }
  const e = etapeArene(S.collection);
  if (!e.adversaire) return ecranArene();
  lancer(idHumain, e.adversaire, nouvelleGraine(), false, e.niveau, auto, { type: 'progression' });
}

// Nation rejouée avec la carte Personnage (29/11/2026) : son prochain adversaire, au niveau de la Carrière.
export function lancerRejeuPerso(auto = false) {
  const a = adversaireRejeu(S.collection);
  if (!a) { location.hash = '#personnage'; return; }
  lancer(ID_PERSONNAGE, a.id, nouvelleGraine(), false, a.niveau, auto, { type: 'perso', nation: a.nation });
}

// `essai` : partie d'essai d'un tutoriel court (format, durée et lutteur imposés ; pas de récompense).
export function lancer(idHumain: string, idOrdi: string, graine: number, rapide = false, niveau: Niveau = S.collection.niveau, auto = false, ctx: typeof S.areneCtx = null, interclub = false,
  essai: { id: IdTuto; enchainement: boolean; infini: boolean; def: DefLutteur; defOrdi?: DefLutteur; script?: Choix[]; scriptSeq?: Sequence[] } | null = null) {
  if (location.hash) history.replaceState(null, '', location.pathname);
  S.mode = 'solo';
  S.defiCreateur = null;
  S.defiJour = null;
  S.malik = false;
  S.avis = false;
  S.tour = null;
  S.tourDuel = null;
  S.areneNY = null;
  S.gardien = null;
  S.rivalMonde = false;
  S.coureur = false;
  S.toto = false;
  S.cocoachBunker = null;
  S.duelTraces = null;
  S.fantomeIle = null;
  S.ordiEnLigne = false;
  S.HUMAIN = 0;
  S.ORDI = 1;
  // Mode Enchaînement : à l'essai, seulement en combat rapide (pas en interclub ni en arène).
  const libre = rapide && !interclub && !ctx; // les styles de combat : combat rapide seulement
  const ench = essai ? essai.enchainement : libre && S.enchainementChoisi;
  const inf = essai ? essai.infini : libre && S.infiniChoisi;
  S.essaiSolo = essai?.id ?? null;
  // Durée infinie en combat rapide : l'adversaire est toujours Cocoach, le rival, à son niveau.
  const rival = inf;
  if (rival) {
    idOrdi = ID_RIVAL;
    niveau = essai ? 'normal' : niveauOrdiRival(S.collection); // partie d'essai : Cocoach Rare, ordinateur normal
  }
  // Partie d'essai guidée : actions (ou séquences) imposées à l'ordinateur sur les premiers tours.
  // Carrière : l'adversaire revient plus fort à chaque fois qu'il a été battu (28/11/2026).
  const renfort = ctx && !rapide && !essai ? renfortDe(S.collection, 'carriere', idOrdi) : 0;
  const defOrdi = essai?.defOrdi ?? ordiImpose ?? (rival ? defRival(S.collection) : renfort ? defRenforcee(trouverLutteur(idOrdi), renfort) : undefined);
  ordiImpose = undefined; // adversaire du combat classé contre l'ordinateur : pour ce combat seulement
  // Bonus d'équipe (étape 3, 04/12/2026) : le coach joue avec le bonus de son équipe (force), partout.
  const bonusCoach = !essai && idHumain === coachDe(S.collection) ? monBonusEquipe(S.collection).total : 0;
  S.partie = new Partie(idHumain, idOrdi, graine, niveau, essai?.def ?? humainImpose ?? avecBonusEquipe(defJouee(S.collection, idHumain, !sansBuff), bonusCoach), essai?.script ?? [], rapide, defOrdi, ench, inf, undefined, combatMondePret && !essai,
    combatMondePret && !essai ? styleAdversaireMonde(quiMondePret, defOrdi ?? trouverLutteur(idOrdi)) : null,
    combatMondePret && !essai && niveauCerveauMonde(quiMondePret, niveau) === 'expert');
  S.partie.conseils = S.conseilsAVenir && !auto && !essai; S.conseilsAVenir = false; // l'aide de l'Entraînement (19/12/2026)
  combatMondePret = false; quiMondePret = null;
  sansBuff = false;
  humainImpose = undefined;
  noterCombatGalon(galonPret); galonPret = false;
  // Premier combat de Carrière (quête 1 pas encore faite) : victoire garantie (0.69.7, choix de Corentin).
  if (premierCombatCarriere(S.collection, !!ctx, rapide, !!essai)) S.partie.rendreDebutant();
  if (essai?.scriptSeq) S.partie.scriptSequences = essai.scriptSeq;
  S.sequenceHumain = [];
  S.areneCtx = ctx;
  S.interclubEnCours = interclub;
  S.tours = [];
  S.scoresPeriodes = [];
  S.enAttente = false;
  S.endurancesAvant = null;
  S.recompenseDonnee = false;
  S.pointsFin = null;
  S.paquetSolo = null;
  S.messageSolo = '';
  S.tuto = false;
  S.enTournoi = null;
  S.bonusEnCours = null;
  S.bonusCeCombat = rapide || essai ? false : S.collection.bonusTutoriel;
  if (essai) {
    S.recompenseDonnee = true; // partie d'essai : ni progression, ni quête ; un booster si elle est gagnée (voir ecranFin)
    S.messageSolo = '';
  }
  // La fiche de l'adversaire (19/12/2026) à la place de l'écran de chargement, quand le combat en a une.
  if (!essai && !montrerAvantMatch(auto)) chargementAvantCombat(); // écran de chargement juste avant le combat (29/11/2026)
  demarrer(auto);
}
