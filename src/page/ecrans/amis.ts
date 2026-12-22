import { noterResultat } from '../stats-joueur';
import { noterVictoireJetons } from '../noel';
import { annoncerJetons } from './marche-noel';
import { jourParis as jourParisStats } from '../phrases-chargement';
import { maintenant as maintenantStats } from '../heure';
import { idCombatJoueur, noterFin } from '../combats-classes';
import { boutonAide, pastilles, titreBloc } from './aide-ecran';
import { coachDe, monBonusEquipe } from '../mon-equipe';
import { ID_PERSONNAGE, fichePersonnage } from '../personnage';
import { sonFin } from '../son';
import { chargementAvantCombat } from '../chargement';
import { montrerAvantMatch } from './avant-match';
import { attrsFiltre, badgePuissance, barreFiltres, brancherFiltres, puissanceDe } from './filtres';
// Combat entre amis (en ligne).

import { ecranRecherche } from './recherche';
import { chronoChoixCarte, desengager, engager } from './engage';
import { arreterChrono } from './chrono';
import { abandonEnQuittant, carteParDefaut, issueClasseCartes, noterDerniereCarte, pertesClassement, sessionReprise, texteAbandonCompte, victoireParAbandonCompte } from '../engagement';
import { annoncerAbandonCompte } from './abandon-classe';
import { combatEnLigneClassement, lignePointsFin } from './fin';
import { LUTTEURS, trouverLutteur, TAILLE_SEQUENCE, niveauCarte, codeObjets, REGLES as R_, type Face } from '../../moteur';
import { salleEnLigne } from '../firebase';
import { noterFinCombat } from './avis';
import { noterParcours, noterStatsCombat } from './stats';
import { ADRESSE_PUBLIQUE, Duel, RELAIS, codeValide, nouveauCode, salleLocale, salleRelais, type ModeSalle, type Presence, type Role, type Salle, type Vue } from '../enligne';
import { ICONE } from '../textes';
import { codeTapisValide } from '../tapis-fil';
import { ecranSalonTapisLibre, ouvrirSalleTapisLibre } from './tapis-libre-ligne';
import { ecranRechercheTapis } from './recherche-tapis';
import { NOM_RARETE, activerReflets } from '../carte';
import { MAX_RECOMPENSES_EN_LIGNE, consoler, texteBoostersDuJour, type SourceBoosters, niveauCompte, deckDe, etoilesDe, gradeDe, possede, recompenser, sauver, styleDe, illustrationDe, objetsDe } from '../collection';
import { noterAmi } from '../club';
import { ouvrirMenuPrincipal, revenir } from './menu-principal';
import { doitDessinerSalle, htmlConnexion, htmlRechercheSalle, oublierAffichageSalle, texteRechercheSalle } from './connexion-salle';
import { ecouterReactionsAmi } from './reactions-combat';
import { cartes } from './collection';
import { autoDispo, boutonsActions, brancherStyle, chronoFenetre, demanderSpeciale, ecranCombat, fenetreDerniereAction, fermerFenetre, htmlTourAncien, ouvrirFenetre, quetesLigneComptees, reglagesStyle } from './combat';
import { S, adv, app, echap, famille, legendeFamille, libelleAction, moiNom, pastilleNiveau, portrait, vignette } from './commun';
import { revelerPaquet, sectionPaquet } from './fin';
import { histoire, queteCombat } from './progression';
import { boutonTuto, brancherTutos, tutoAuto } from './tutos-courts';
import { icone } from './icones';
import { inviterSalle, prendreLienSalle, texteApresInvitation } from '../lien-salle';

// ---------- Combat entre amis ----------

export const CLE_SESSION = 'wbc-ligne-session';
export const clePresence = (code: string, role: Role) => `wbc-ligne-${code}-${role}`;

export function sessionLigne(): { code: string; role: Role; cl?: boolean; jeu?: boolean; vu?: number } | null {
  try {
    const x = JSON.parse(localStorage.getItem(CLE_SESSION) ?? 'null');
    return x && codeValide(x.code) && (x.role === 'hote' || x.role === 'invite') ? x : null;
  } catch {
    return null;
  }
}

// Faille T3 (correctif 0.69.5, 02/12/2026) : un combat classé commencé est noté dans la session (`jeu`),
// pour que « Quitter ce combat » depuis l'accueil compte comme un abandon (et non 0 point perdu).
export function noterCombatSession(enJeu: boolean) {
  try {
    const x = sessionLigne();
    // F4 bis (J3) : le combat classé commence : l'heure du dernier passage (vu) part de maintenant.
    if (x && x.code === S.codeSalle && !!x.jeu !== enJeu) localStorage.setItem(CLE_SESSION, JSON.stringify({ ...x, jeu: enJeu, ...(enJeu ? { vu: Date.now() } : {}) }));
  } catch {
    // pas de sauvegarde possible
  }
}

// F4 bis (Corentin, QCM J3 du 22/12/2026) : la dernière fois que le joueur était dans son combat classé commencé, appli ouverte.
// « Reprendre » reste possible REGLES.classement.repriseClasseMin minutes après ; au-delà, l'abandon est compté (abandon-classe.ts).
export function noterVuSession(maintenant = Date.now()) {
  try {
    const x = sessionLigne();
    if (x && abandonEnQuittant(x)) localStorage.setItem(CLE_SESSION, JSON.stringify({ ...x, vu: maintenant }));
  } catch {
    // pas de sauvegarde possible
  }
}
/** Une session d'une version d'avant (sans heure) : le délai de reprise part de maintenant. */
export function dateSession(maintenant = Date.now()) {
  const x = sessionLigne();
  if (x && abandonEnQuittant(x) && typeof x.vu !== 'number') noterVuSession(maintenant);
}
let vuNote = 0;

// F4 bis (J4, vérification du 22/12/2026) : « Abandonner » pendant le choix des cartes d'un combat classé part tout de suite, mais
// le combat ne s'arrête (et l'abandon ne compte, ecranFinLigne) qu'une fois la carte de l'adversaire choisie. S'il est parti sans
// choisir, le joueur restait bloqué, sans −7. L'abandon reste donc « en attente », lié à CETTE manche (ce duel) : effacé dès que
// la manche finit (rafraichirLigne : la fin le compte) ; compté sur place si le joueur sort de la salle avant (quitterLigne), ou
// après le temps du choix et une marge (abandonChoixSansAdversaire).
let abandonChoix: { salle: string; duel: Duel } | null = null;

/** −7 une fois (clé « perte-<salle>-choix » : le même abandon ne compte jamais deux fois). */
function compterAbandonChoix(salle: string) {
  const cle = `perte-${salle}-choix`;
  if (S.collection.recompensesEnLigne.includes(cle)) return;
  S.collection.recompensesEnLigne = [...S.collection.recompensesEnLigne, cle].slice(-MAX_RECOMPENSES_EN_LIGNE);
  combatEnLigneClassement(false, false, true);
  noterFin(S.idClasse, 'abandon');
  sauver(S.collection);
  annoncerAbandonCompte({ titre: `Abandon compté : −${pertesClassement(false).abandon} points`, sousTitre: 'Ton adversaire n\'a pas choisi sa carte : le combat ne commencera pas.' });
}

/** Le temps du choix et la marge sont passés : l'adversaire est parti sans choisir. Abandon compté, puis le menu. */
export function abandonChoixSansAdversaire(attente: { salle: string; duel: Duel }) {
  if (abandonChoix !== attente) return; // la manche a fini normalement (comptée par sa fin), ou l'abandon est déjà compté
  abandonChoix = null;
  compterAbandonChoix(attente.salle);
  if (S.duel === attente.duel && S.mode === 'ligne') {
    desengager();
    oublierSession();
    quitterLigne();
    ouvrirMenuPrincipal();
  } else {
    attente.duel.fermer(); // le joueur est ailleurs : la salle restée ouverte en fond s'arrête, sans toucher à son écran
    if (S.duel === attente.duel) S.duel = null;
  }
}

// Un combat classé en cours est quitté depuis l'accueil : abandon compté (−7). Renvoie vrai si compté.
export function abandonSessionClassee(): boolean {
  const x = sessionLigne();
  if (!abandonEnQuittant(x)) return false;
  combatEnLigneClassement(false, false, true);
  sauver(S.collection);
  return true;
}

export function oublierSession() {
  try {
    const x = sessionLigne();
    if (x) localStorage.removeItem(clePresence(x.code, x.role));
    localStorage.removeItem(CLE_SESSION);
  } catch {
    // rien à faire
  }
}

// Où se joue le combat entre amis selon l'adresse de la page.
export function relaisPerso(): string | null {
  try {
    return localStorage.getItem('wbc-relais'); // pour les tests : adresse d'un relais local
  } catch {
    return null;
  }
}
export function acces(): 'relais' | 'local' | 'ailleurs' {
  if (relaisPerso()) return 'relais';
  const h = location.hostname;
  if (h.endsWith('github.io')) return 'relais';
  if (h === 'localhost' || h === '127.0.0.1') return 'local';
  return 'ailleurs';
}

export function ecranAmis(message = '') {
  quitterLigne();
  if (acces() === 'ailleurs') {
    app.innerHTML = `
      <main class="amis">
        <header class="titre avec-retour-haut">
          <a class="retour-haut" href="#combat" aria-label="Retour au choix du combat">‹ Retour</a>
        <h1>Combat entre amis</h1>
          <p>Le combat entre amis se joue sur la version du jeu ouverte à tous : pas besoin de compte, il suffit du lien. Ouvre-la sur ton téléphone et envoie le même lien à ton ami.</p>
        </header>
        <section class="bloc">
          <a class="principal lien-bouton" href="${ADRESSE_PUBLIQUE}" target="_blank" rel="noopener">Ouvrir la version ouverte à tous</a>
          <p class="note">Adresse : ${ADRESSE_PUBLIQUE}</p>
          <p class="note">Ta collection est gardée séparément sur chaque version du jeu.</p>
        </section>
        <a class="lien" href="#combat">Retour</a>
      </main>`;
    prendreLienSalle(); // WBC-08 : une invitation reçue sur cette version ne peut pas servir ici
    return;
  }
  // WBC-07 (Corentin, 22/12/2026) : d'abord les salles entre amis (créer sur le tapis, rejoindre avec un code, les cartes),
  // le classé en bas (il reste le seul accès au classé sur le tapis).
  app.innerHTML = `
    <main class="amis">
      <header class="titre avec-retour-haut">
        <a class="retour-haut" href="#combat" aria-label="Retour au choix du combat">‹ Retour</a>
        <h1>Combat entre amis</h1>
        <p>Toi et ton ami ouvrez ce même lien sur vos téléphones. L'un crée une salle, l'autre tape son code. Toutes les cartes sont permises entre amis.</p>
      </header>
      ${message ? `<p class="alerte" role="alert">${message}</p>` : ''}
      <section class="bloc tapis-deux">
        <h2>${echap(TD.titre)}</h2>
        <p>${echap(TD.texte)}</p>
        <button class="principal" data-tapis-deux>${echap(TD.bouton)}</button>
      </section>
      <section class="bloc">
        <h2>Rejoindre ton ami</h2>
        <form class="rejoindre">
          <label for="code">${echap(TD.code)}</label>
          <input id="code" name="code" inputmode="text" autocomplete="off" autocapitalize="characters" maxlength="40" placeholder="CODE">
          <button class="principal" type="submit">Rejoindre</button>
        </form>
      </section>
      <section class="bloc">
        <h2>${echap(TD.cartes)}</h2>
        <p>Entre amis : pour le plaisir et les récompenses, sans points de classement. Choisis comment vous jouez :</p>
        ${reglagesStyle('ligne', 'normal', 'periodes', [['periodes', '3 périodes', 'Le combat complet'], ['rapide', 'Rapide', 'Une période, sans booster'], ['infinie', 'Infinie', 'Jusqu\'au tombé, sans booster']])}
        <button class="principal" data-creer="collection">Avec nos collections<small>Vos cartes fusionnées · 2 boosters et 2 médailles par victoire</small></button>
        <button class="secondaire" data-creer="base">Cartes de base<small>Toutes les cartes, sans fusion · 2 médailles par victoire, pas de booster</small></button>
      </section>
      <section class="bloc trouver">
        <p class="trouver-classe">Combat classé</p>
        ${titreBloc(`${icone('puissance')} Trouver un adversaire`, boutonAide('combat-classe', 'Combat classé', `<p>Le mode qui fait gagner des points au <b>classement</b> : victoire +${R_.classement.victoireEnLigne}, défaite −${R_.classement.defaiteEnLigne}, abandon −${R_.classement.abandonEnLigne}. Un joueur en ligne de ta division, avec vos collections, en 3 périodes. Personne après ${R_.classement.rechercheS} secondes ? Tu affrontes l'ordinateur (points comptés à moitié). Chaque victoire rapporte des boosters, jusqu'à ${R_.collection.boostersParJour.classe} par jour ; toutes les ${R_.collection.defaitesPourConsolation} défaites d'affilée, un booster rare de consolation (${R_.collection.boostersParJour.consolation} par jour au plus).</p>`))}
        <p>Un joueur de ta division : les points comptent au <b>classement</b>.</p>
        ${pastilles([
          { texte: `Victoire +${R_.classement.victoireEnLigne}`, ton: 'vert' },
          { texte: `Défaite −${R_.classement.defaiteEnLigne}`, ton: 'rouge' },
          { texte: `Abandon −${R_.classement.abandonEnLigne}`, ton: 'rouge' },
          { texte: `Jusqu'à ${R_.collection.boostersParJour.classe} boosters / jour`, ton: 'bleu' },
        ])}
        <p class="note">${texteBoostersDuJour(S.collection, { type: 'classe' })}</p>
        <button class="principal" data-chercher-tapis>${echap(R_.classement.tapis.bouton)}<small>${echap(R_.classement.tapis.detail)}</small></button>
        <button class="secondaire" data-chercher>Classé aux cartes<small>Avec ta collection · victoire +${R_.classement.victoireEnLigne}</small></button>
      </section>
      ${boutonTuto('amis')}
      <a class="lien" href="#combat">Retour</a>
    </main>`;
  brancherTutos();
  brancherStyle('ligne', () => undefined);
  tutoAuto('amis');
  app.querySelector('[data-chercher]')?.addEventListener('click', () => ecranRecherche());
  app.querySelector('[data-chercher-tapis]')?.addEventListener('click', () => ecranRechercheTapis()); // étape 3b du Tapis Libre à deux
  // « Combat classé » de l'écran Combat (02/12/2026) : la recherche se lance directement.
  if (classeDirect) { classeDirect = false; if (app.querySelector('[data-chercher]')) { ecranRecherche(); return; } }
  app.querySelectorAll<HTMLButtonElement>('[data-creer]').forEach((b) =>
    b.addEventListener('click', () => {
      S.adversaireInconnu = false;
      const duree = app.querySelector<HTMLInputElement>('input[name="ligne-duree"]:checked')?.value;
      const format = app.querySelector<HTMLInputElement>('input[name="ligne-format"]:checked')?.value;
      connecter(nouveauCode(), 'hote', b.dataset.creer === 'collection' ? 'collection' : 'base', duree === 'rapide', format === 'enchainement', duree === 'infinie');
    }),
  );
  app.querySelector('[data-tapis-deux]')?.addEventListener('click', () => ecranSalonTapisLibre(() => ecranAmis()));
  app.querySelector('form.rejoindre')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const code = (app.querySelector<HTMLInputElement>('#code')!.value || '').trim().toLowerCase();
    if (codeTapisValide(code)) return ouvrirSalleTapisLibre(code, 'invite'); // 5 lettres : le Tapis Libre à deux (étape 3, 19/12/2026)
    if (!codeValide(code)) return ecranAmis(TD.codeFaux); // F5 : le message parle aussi des 5 lettres du tapis
    S.adversaireInconnu = false;
    connecter(code, 'invite');
  });
  // F5 (22/12/2026) : des lettres seulement, en majuscules, comme le champ du Tapis Libre. Pas de coupe à 5 (relecture adverse :
  // avec maxlength="5", un collage « salle ZZZZ » devenait « SALLE », un code de tapis valide) : un code trop long reçoit le
  // message du code faux. La valeur n'est réécrite que si elle change (le curseur ne saute pas pendant une correction).
  const champCode = app.querySelector<HTMLInputElement>('#code')!;
  champCode.addEventListener('input', () => {
    const propre = filtrerCode(champCode.value);
    if (champCode.value !== propre) champCode.value = propre;
  });
  window.scrollTo(0, 0);
  // WBC-08 (22/12/2026) : un lien d'invitation reçu (?salle=CODE, src/page/lien-salle.ts) : on entre dans la salle, comme avec
  // le code tapé (5 lettres : le tapis ; 4 : les cartes). Il ne sert qu'une fois.
  const lien = prendreLienSalle();
  if (lien && codeTapisValide(lien)) return ouvrirSalleTapisLibre(lien, 'invite');
  if (lien && codeValide(lien)) { S.adversaireInconnu = false; connecter(lien, 'invite'); }
}

/** Le champ du code (F5) : des lettres seulement, en majuscules, sans coupe (un code trop long est refusé à l'envoi). */
export const filtrerCode = (v: string): string => v.replace(/[^a-zA-Z]/g, '').toUpperCase();

// F5 (lot F, 22/12/2026, test joueur) : l'invité qui rejoint avec un code attendait dans une salle vide qu'il croyait avoir
// créée (« Envoie ce code à ton ami », liste des lutteurs). Comme au Tapis Libre : tant que personne n'est en face, « Recherche
// de la salle… », puis « Salle introuvable pour l'instant » au bout de REGLES.primeTime.tapis.entreAmis.introuvableS (la
// recherche continue). Dès que l'ami est vu, c'est une salle normale (s'il repart ensuite, on reste dans la salle).
const SIG_RECHERCHE = 'recherche';
let rechercheSalle: { depuis: number; abandon: boolean; minuteur: number } | null = null;
function finirRechercheSalle() {
  if (rechercheSalle) clearInterval(rechercheSalle.minuteur);
  rechercheSalle = null;
}
/** Le texte de la recherche, mis à jour sur place : jamais de redessin (le joueur a pu aller ailleurs, la salle tourne en fond). */
function majRechercheSalle() {
  const etat = app.querySelector<HTMLElement>('[data-recherche-etat]');
  if (!etat || !rechercheSalle) return;
  const texte = texteRechercheSalle(!!S.salleActive?.connecte(), (Date.now() - rechercheSalle.depuis) / 1000, S.adversaireInconnu);
  if (etat.textContent !== texte) etat.textContent = texte;
}
function dessinerRechercheSalle(abandon: boolean) {
  app.innerHTML = htmlRechercheSalle(S.adversaireInconnu ? '' : echap(S.codeSalle.toUpperCase()), '', abandon);
  app.querySelector('[data-quitter-salle]')?.addEventListener('click', () => {
    abandonSessionClassee(); // combat classé commencé : compté comme un abandon (comme l'écran « Connexion… »)
    oublierSession();
    ecranAmis(); // le champ du code, comme « Annuler » au Tapis Libre (ecranAmis arrête la salle et la recherche)
  });
}

export async function connecter(code: string, role: Role, modeSalle?: ModeSalle, rapide = false, enchainement = false, infini = false, epuisement?: number) {
  // « Connexion… » a toujours une sortie, et la salle est toujours redessinée (./connexion-salle.ts, 21/12/2026).
  const avecAbandon = abandonEnQuittant(sessionLigne());
  app.innerHTML = htmlConnexion(avecAbandon);
  app.querySelector('[data-quitter-salle]')?.addEventListener('click', () => {
    abandonSessionClassee(); // combat classé commencé : compté comme un abandon, comme « Quitter ce combat » de l'ancien accueil
    oublierSession();
    quitterLigne();
    ouvrirMenuPrincipal();
  });
  S.duel?.fermer(); // une salle restée ouverte en arrière-plan (partie quittée par une adresse) ne tourne plus en double
  finirRechercheSalle(); // F5 : la recherche d'une connexion précédente s'arrête
  oublierAffichageSalle(S);
  const a = acces();
  if (a === 'ailleurs') return ecranAmis();
  const perso = relaisPerso();
  // Firebase d'abord, relais publics en secours (un relais personnel, pour les tests, remplace tout).
  const salle: Salle = a === 'local' ? salleLocale(code) : perso ? salleRelais(code, [perso]) : salleEnLigne(code, () => salleRelais(code, RELAIS));
  S.salleActive = salle;
  let depart: Presence | null = null;
  // Reprise d'un combat classé (page rechargée) : il reste classé (01/12/2026).
  let avant = sessionLigne();
  // F4 bis (J3) : un AUTRE combat classé commencé et jamais repris (session d'une autre salle) : en lancer un nouveau l'abandonne,
  // compté −7 (sinon, la nouvelle session effaçait l'ancienne et l'abandon ne comptait jamais).
  if (avant && avant.code !== code && abandonEnQuittant(avant)) {
    abandonSessionClassee();
    oublierSession();
    annoncerAbandonCompte({ ...texteAbandonCompte(false, false), sousTitre: 'Ton combat classé d\'avant n\'a pas été repris : en lancer un autre l\'abandonne.' });
    avant = null;
  }
  if (avant?.code === code && avant.cl) S.adversaireInconnu = true;
  try {
    depart = JSON.parse(localStorage.getItem(clePresence(code, role)) ?? 'null');
    localStorage.setItem(CLE_SESSION, JSON.stringify(sessionReprise(avant, code, role, S.adversaireInconnu))); // F4 : garde « jeu »
  } catch {
    depart = null;
  }
  S.partie = null;
  S.mode = 'ligne';
  S.bonusEnCours = null;
  S.codeSalle = code;
  S.HUMAIN = role === 'hote' ? 0 : 1;
  S.ORDI = role === 'hote' ? 1 : 0;
  S.toursAffiches = -1;
  S.fenetreLigne = '';
  S.absentDepuis = null;
  if (location.hash) history.replaceState(null, '', location.pathname);
  // F5 : avant le Duel, car surVue appelle rafraichirLigne tout de suite.
  if (role === 'invite') rechercheSalle = { depuis: Date.now(), abandon: avecAbandon, minuteur: window.setInterval(majRechercheSalle, 500) };
  S.duel = new Duel(salle, role, depart, (p) => {
    try {
      localStorage.setItem(clePresence(code, p.role), JSON.stringify(p));
    } catch {
      // pas de sauvegarde possible : la reprise après rechargement ne marchera pas
    }
  }, { mode: modeSalle, coach: S.collection.coach, idCoach: S.collection.idCoach, niveauCompte: niveauCompte(S.collection), rapide, enchainement, infini, epuisement });
  S.duel.surVue(rafraichirLigne);
  ecouterReactionsAmi();
}

export function quitterLigne() {
  finirRechercheSalle(); // F5
  // F4 bis (J4) : sortir de la salle avant la fin d'une manche abandonnée pendant le choix des cartes : l'abandon compte.
  if (abandonChoix && abandonChoix.duel === S.duel) { const a = abandonChoix; abandonChoix = null; compterAbandonChoix(a.salle); }
  if (S.duel) S.duel.fermer();
  S.duel = null;
  S.salleActive = null;
  S.vueLigne = null;
  S.mode = 'solo';
  S.HUMAIN = 0;
  S.ORDI = 1;
  fermerFenetre();
}

/** Textes de l'écran « Combat entre amis » pour le Tapis Libre à deux (étape 3, Corentin, 19/12/2026 : tapis et cartes côte à côte). */
const TD = R_.primeTime.tapis.entreAmis;

// Écran de chargement au début d'un combat en ligne (29/11/2026) : une fois par manche, quand le
// combat commence (pas à la reprise d'un combat déjà entamé, après un rechargement de la page).
let enCombatLigne = false;

export function rafraichirLigne(v: Vue) {
  S.vueLigne = v;
  // F4 bis (J4) : la manche abandonnée pendant le choix est allée au bout : sa fin compte l'abandon (ecranFinLigne), plus d'attente.
  if (abandonChoix && abandonChoix.duel === S.duel && (v.phase === 'fin' || v.phase === 'combat')) abandonChoix = null;
  if (S.mode !== 'ligne') return;
  if (v.phase === 'combat' && !enCombatLigne && v.tours.length === 0 && !montrerAvantMatch(v.auto)) chargementAvantCombat(); // la fiche de l'adversaire (19/12/2026)
  enCombatLigne = v.phase === 'combat';
  if (S.adversaireInconnu && (v.phase === 'combat' || v.phase === 'fin')) noterCombatSession(v.phase === 'combat');
  // F4 bis (J3) : appli ouverte en plein combat classé : l'heure du dernier passage, au plus toutes les 5 s (jamais en arrière-plan,
  // où le téléphone peut encore recevoir des messages : la reprise partirait trop tard).
  if (S.adversaireInconnu && v.phase === 'combat' && document.visibilityState === 'visible' && Date.now() - vuNote > 5000) { vuNote = Date.now(); noterVuSession(vuNote); }
  // Le rôle peut changer (ami revenu dans la salle avec le code) : on suit le duel.
  if (S.duel && S.HUMAIN !== (S.duel.role === 'hote' ? 0 : 1)) {
    S.HUMAIN = S.duel.role === 'hote' ? 0 : 1;
    S.ORDI = S.HUMAIN === 0 ? 1 : 0;
    S.toursAffiches = -1;
    try {
      localStorage.setItem(CLE_SESSION, JSON.stringify(sessionReprise(sessionLigne(), S.codeSalle, S.duel.role, S.adversaireInconnu))); // F4
    } catch {
      // pas de sauvegarde possible
    }
  }
  // F5 : l'invité cherche d'abord la salle (voir rechercheSalle) ; une fois l'ami vu, on n'y revient plus.
  if (rechercheSalle && v.amiPresent) finirRechercheSalle();
  if (rechercheSalle) {
    if (doitDessinerSalle(SIG_RECHERCHE, S)) dessinerRechercheSalle(rechercheSalle.abandon);
    S.signatureSalle = SIG_RECHERCHE;
    return majRechercheSalle();
  }
  // Absence de l'ami pendant le combat
  if (v.phase === 'combat' && !v.amiPresent) S.absentDepuis ??= Date.now();
  else S.absentDepuis = null;
  clearTimeout(S.minuteurAbsence);
  if (S.absentDepuis) S.minuteurAbsence = window.setTimeout(() => S.vueLigne && rafraichirLigne(S.vueLigne), 5000);

  // Combat engagé (01/12/2026) : l'adversaire est dans la salle, les cartes ne sont pas encore choisies.
  if (v.phase === 'choix-lutteur' && v.amiPresent) engager(S.adversaireInconnu ? 'classe' : 'amis', () => { S.signatureSalle = ''; if (S.vueLigne) rafraichirLigne(S.vueLigne); });
  else if (S.engage && (S.engage.mode === 'classe' || S.engage.mode === 'amis')) desengager();
  if (v.phase === 'attente-ami' || v.phase === 'choix-lutteur') {
    const sig = `${!!S.engage}|${v.enchainement}|${v.infini}|${v.rapide}|${S.duel?.role}|${S.duel?.peutChangerRegles()}|${v.phase}|${v.amiPresent}|${v.monLutteur}|${v.amiLutteur}|${v.attente}|${S.salleActive?.connecte()}|${v.modeSalle}|${v.amiCoach}|${v.autoMoi}|${v.autoAmi}`;
    if (doitDessinerSalle(sig, S)) ecranSalle(v);
    S.signatureSalle = sig;
    return;
  }
  S.signatureSalle = '';
  if (v.phase === 'fin') {
    fermerFenetre();
    S.fenetreLigne = '';
    S.tours = v.tours;
    S.scoresPeriodes = [];
    for (const t of S.tours) for (const l of t.lignes) {
      const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
      if (m) S.scoresPeriodes.push(S.HUMAIN === 0 ? [Number(m[1]), Number(m[2])] : [Number(m[2]), Number(m[1])]);
    }
    return ecranFinLigne();
  }
  // Combat : on ne redessine tout que quand un nouveau tour est joué.
  if (v.tours.length !== S.toursAffiches || !app.querySelector('.combat')) {
    if (v.tours.length !== S.toursAffiches) S.sequenceHumain = []; // nouvelle séquence jouée : on recompose
    S.toursAffiches = v.tours.length;
    S.tours = v.tours;
    S.scoresPeriodes = [];
    for (const t of S.tours) for (const l of t.lignes) {
      const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
      if (m) S.scoresPeriodes.push(S.HUMAIN === 0 ? [Number(m[1]), Number(m[2])] : [Number(m[2]), Number(m[1])]);
    }
    if (S.toursAffiches === 0 || !app.querySelector('.combat')) S.endurancesAvant = null;
    S.fenetreLigne = '';
    fermerFenetre();
    ecranCombat();
  }
  majStatutLigne();
}

// Met à jour la zone d'état et les fenêtres sans tout redessiner.
export function majStatutLigne() {
  const v = S.vueLigne;
  const e = v?.etat;
  if (!v || !e || v.phase !== 'combat') return;
  const statut = app.querySelector<HTMLElement>('.statut');
  const zone = app.querySelector<HTMLElement>('.actions-zone');
  let texte = '';
  if (v.attente === 'En attente de synchronisation…') {
    texte = v.attente;
  } else if (S.absentDepuis || v.amiRemplace) {
    // Joueur parti (01/12/2026) : le jeu joue à sa place jusqu'à son retour, le combat continue.
    texte = `Ton adversaire a quitté le combat : le jeu joue à sa place jusqu'à son retour.${v.aChoisir ? (v.enchainement ? ' À toi de composer ta séquence.' : ' À toi de choisir ton action.') : ''}`;
  } else if (v.desaccord) {
    texte = 'Attention : vos deux téléphones ne calculent pas la même chose. Recommencez le combat.';
  } else if (v.aChoisir) {
    texte = v.enchainement ? 'À toi de composer ta séquence.' : 'À toi de choisir ton action.';
  } else if (v.maSequence && v.attente) {
    const noms = v.maSequence.map((c) => `${c.speciale ? '★ ' : ''}${libelleAction(e.joueurs[S.HUMAIN].def.nation, c.action).local}`).join(', ');
    texte = `Ta séquence : ${noms}. ${v.attente}`;
  } else if (v.monChoix && v.attente) {
    const lib = libelleAction(e.joueurs[S.HUMAIN].def.nation, v.monChoix.action);
    texte = `Ton choix : ${v.monChoix.speciale ? '★ ' : ''}${lib.local}. ${v.attente}`;
  } else if (v.attente) {
    texte = v.attente;
  }
  if (statut) statut.textContent = texte;
  if (zone) zone.classList.toggle('bloque', !v.aChoisir);
  zone?.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    if (!v.aChoisir) b.dataset.bloque = '1';
    else delete b.dataset.bloque;
  });
  // Fenêtres d'initiative et de pile ou face
  if (v.initiative && S.fenetreLigne !== 'init') {
    S.fenetreLigne = 'init';
    fenetreInitiativeLigne(v);
  } else if (v.pileOuFace && S.fenetreLigne !== 'face') {
    S.fenetreLigne = 'face';
    fenetrePileOuFaceLigne(v);
  } else if (!v.initiative && !v.pileOuFace && S.fenetreLigne) {
    S.fenetreLigne = '';
    fermerFenetre();
  }
}

// Règles de la salle (1er/12/2026, demande de Corentin) : le responsable de la salle (l'hôte) peut les
// changer tant qu'aucun lutteur n'est choisi ; s'il part, c'est le joueur resté qui devient responsable.
function blocRegles(v: Vue): string {
  if (!S.duel || v.modeSalle === null) return '';
  const peut = S.duel.peutChangerRegles();
  if (!peut) return S.duel.role === 'hote' ? '<p class="note marge">Tu es responsable de la salle. Les règles ne changent plus une fois un lutteur choisi.</p>' : '';
  const duree = v.infini ? 'infinie' : v.rapide ? 'rapide' : 'periodes';
  const bouton = (cle: string, val: string, actif: boolean, texte: string) => `<button class="choix-regle ${actif ? 'pris' : ''}" data-regle="${cle}:${val}" aria-pressed="${actif}">${texte}</button>`;
  return `<section class="bloc regles-salle"><h2>Règles de la salle</h2>
    <p class="note">Tu es responsable de la salle : tu peux changer les règles avant de choisir les lutteurs.</p>
    <div class="regles-ligne">${bouton('duree', 'periodes', duree === 'periodes', '3 périodes')}${bouton('duree', 'rapide', duree === 'rapide', 'Rapide')}${bouton('duree', 'infinie', duree === 'infinie', 'Infinie')}</div>
    <div class="regles-ligne">${bouton('format', 'classique', !v.enchainement, 'Classique')}${bouton('format', 'enchainement', v.enchainement, 'Enchaînement')}</div>
    <div class="regles-ligne">${bouton('mode', 'collection', v.modeSalle === 'collection', 'Vos collections')}${bouton('mode', 'base', v.modeSalle === 'base', 'Cartes de base')}</div>
  </section>`;
}
function brancherRegles(v: Vue) {
  app.querySelectorAll<HTMLButtonElement>('[data-regle]').forEach((b) => b.addEventListener('click', () => {
    const [cle, val] = b.dataset.regle!.split(':');
    const r = { mo: v.modeSalle, rp: v.rapide, en: v.enchainement, if: v.infini, ep: v.epuisement ?? undefined };
    if (cle === 'duree') { r.rp = val === 'rapide'; r.if = val === 'infinie'; }
    if (cle === 'format') r.en = val === 'enchainement';
    if (cle === 'mode') r.mo = val === 'collection' ? 'collection' : 'base';
    S.duel?.changerRegles(r);
  }));
}

let classeDirect = false;
export const lancerClasseDirect = () => { classeDirect = true; };

/** WBC-08 : ce que la salle dit après « Inviter » (gardé d'un dessin à l'autre de la salle). */
let apresInvitation: { code: string; texte: string } | null = null;

export function ecranSalle(v: Vue) {
  const enCollection = v.modeSalle === 'collection';
  // F4 (22/12/2026) : combat classé commencé puis repris (adversaire absent) : sortir est un abandon, comme le dit la règle T3.
  const abandonSortie = abandonEnQuittant(sessionLigne());
  // La carte Personnage se joue aussi en ligne (sa fiche est envoyée à l'autre téléphone), dans les deux modes.
  const perso = possede(S.collection, ID_PERSONNAGE) ? [trouverLutteur(ID_PERSONNAGE)] : [];
  // Coach (étape 3, 04/12/2026) : en mode « vos collections », seul le coach joue.
  const coach = enCollection ? coachDe(S.collection) : null;
  const dispo = coach ? [trouverLutteur(coach)] : enCollection ? cartes().filter((l) => possede(S.collection, l.id)) : [...perso, ...LUTTEURS];
  const niveaux = dispo.map((l) => niveauCarte(l, enCollection ? gradeDe(S.collection, l.id) : 1));
  const liste = dispo.map((l, i) => {
    const niv = niveaux[i];
    return `
    <button class="choix-l ${v.monLutteur === l.id ? 'pris' : ''}" data-l="${l.id}" ${attrsFiltre(l, niv, i)} aria-pressed="${v.monLutteur === l.id}">
      <span class="vignette">${vignette(l)}</span>
      <span><b>${echap(l.nom)}</b><small>${echap(l.origine)} · ${NOM_RARETE[niv]}</small></span>
      ${badgePuissance(puissanceDe(l, niv))}
    </button>`;
  }).join('');
  const modeTexte = (v.enchainement ? `Mode Enchaînement (séquences de ${TAILLE_SEQUENCE} actions) · ` : '') + (v.modeSalle === null ? 'Connexion à la salle…'
    : v.infini ? `Durée infinie (fin par tombé ou abandon, épuisement dès le tour ${v.epuisement ?? R_.infini.debutEpuisement}) · ${enCollection ? 'vos collections' : 'cartes de base'} · 2 médailles par victoire, pas de booster.`
    : v.rapide ? `Combat rapide (une période, mort subite) · ${enCollection ? 'vos collections' : 'cartes de base'} · 2 médailles par victoire, pas de booster.`
    : enCollection ? 'Mode : vos collections (fusions comprises) · 2 boosters et 2 médailles par victoire.'
    : 'Mode : cartes de base, toutes permises · 2 médailles par victoire, pas de booster.');
  const ami = v.amiLutteur ? trouverLutteur(v.amiLutteur) : null;
  // WBC-08 (Corentin, 22/12/2026, choix a) : seul dans une salle entre amis (pas au classé), « Inviter » envoie le lien.
  const INV = TD.invitation, inviter = !v.amiPresent && !sessionLigne()?.cl && !!S.salleActive?.connecte();
  const apres = apresInvitation?.code === S.codeSalle ? apresInvitation.texte : '';
  app.innerHTML = `
    <main class="amis">
      <header class="titre">
        <h1>Salle ${echap(S.codeSalle.toUpperCase())}</h1>
        <p class="code-grand" aria-label="Code de la salle">${echap(S.codeSalle.toUpperCase())}</p>
        <p class="note">${modeTexte}</p>
        <p>${!S.salleActive?.connecte() ? 'Connexion…' : v.amiPresent ? `<b class="ok">${echap(v.amiCoach ? `Coach ${v.amiCoach}` : 'Ton ami')} ${pastilleNiveau(v.amiNiveau)} est dans la salle.</b>` : inviter ? 'Touche « Inviter » pour lui envoyer le lien, ou donne-lui le code.' : 'Envoie ce code à ton ami. Il ouvre ce même lien, touche « Combat entre amis » et tape le code.'}</p>
        ${inviter ? `<button class="principal" type="button" data-inviter>${echap(INV.bouton)}</button>
        <p class="note" data-inviter-note role="status">${echap(apres || INV.note)}</p>` : ''}
        <p>${v.monLutteur ? `Tu as choisi <b>${echap(trouverLutteur(v.monLutteur).nom)}</b>.` : 'Choisis ton lutteur ci-dessous.'}
           ${ami ? ` Ton ami a choisi <b>${echap(ami.nom)}</b>.` : v.amiPresent ? ' Ton ami choisit son lutteur…' : ''}
           ${v.attente ? echap(v.attente) : ''}</p>
      </header>
      ${blocRegles(v)}
      ${autoDispo() || v.autoAmi ? `<section class="bloc auto-ligne">
        <label class="case"><input type="checkbox" data-auto-ligne ${v.autoMoi ? 'checked' : ''} ${v.monLutteur || !autoDispo() ? 'disabled' : ''}> ${icone('puissance')} Combat automatique</label>
        <p class="note">${!autoDispo() ? `Ton ami propose le combat automatique, ouvert à partir du niveau de compte ${R_.auto.niveauCompteMin}.`
          : v.autoMoi && v.autoAmi ? 'Vous l\'avez choisi tous les deux : le combat se jouera tout seul, vous verrez directement le résultat.'
          : v.autoMoi ? 'En attente de ton ami : il doit aussi le cocher, sinon le combat se joue normalement.'
          : v.autoAmi ? 'Ton ami l\'a coché : coche-le aussi pour un combat automatique.'
          : 'Il faut que vous le cochiez tous les deux, avant de choisir vos lutteurs.'}</p>
      </section>` : ''}
      <div class="marge">${barreFiltres(niveaux)}</div>
      <div class="liste-l">${liste}</div>
      <p class="note">${coach ? `Ton coach joue ce combat${monBonusEquipe(S.collection).total ? ` (bonus d'équipe +${monBonusEquipe(S.collection).total} % de force)` : ''} : change-le en haut de la Collection. ` : ''}Ton deck personnalisé est utilisé s'il existe (sinon le deck de départ).</p>
      ${S.engage
        ? `<button class="lien bouton-abandon" data-abandon-salle>Abandonner le combat${S.engage.mode === 'classe' ? ` (−${pertesClassement(false).abandon} points de classement)` : ''}</button>`
        : `<button class="lien${abandonSortie ? ' bouton-abandon' : ''}" data-sortir>${abandonSortie ? `Abandonner ce combat (−${pertesClassement(false).abandon} points de classement)` : 'Quitter la salle'}</button>`}
    </main>`;
  brancherFiltres(app, app.querySelector<HTMLElement>('.liste-l')!);
  const choisirL = (id: string) => {
    if (S.engage) { noterDerniereCarte(S.collection, S.engage.mode, id); sauver(S.collection); }
    S.duel?.choisirLutteur(id, deckDe(S.collection, id), enCollection ? gradeDe(S.collection, id) : 1, enCollection ? etoilesDe(S.collection, id) : {}, enCollection ? styleDe(S.collection, id) : 0, enCollection ? illustrationDe(S.collection, id) : undefined, id === ID_PERSONNAGE ? fichePersonnage(S.collection.personnage, S.collection.coach) : null, enCollection ? monBonusEquipe(S.collection).total : 0, enCollection ? codeObjets(objetsDe(S.collection, id)) : undefined);
  };
  app.querySelectorAll<HTMLButtonElement>('[data-l]').forEach((b) => b.addEventListener('click', () => choisirL(b.dataset.l!)));
  app.querySelector('[data-inviter]')?.addEventListener('click', () => {
    const code = S.codeSalle;
    void inviterSalle(code, 'cartes').then((r) => {
      const t = texteApresInvitation(r, code);
      if (!t) return;
      apresInvitation = { code, texte: t };
      const note = app.querySelector('[data-inviter-note]');
      if (note) note.textContent = t;
    });
  });
  // Combat engagé (01/12/2026) : 30 s pour choisir, puis la dernière carte jouée dans ce mode.
  // Le coach part tout de suite, sauf si le combat automatique peut encore être coché (avant le choix).
  if (S.engage && !v.monLutteur && coach && !autoDispo() && !v.autoAmi) choisirL(coach);
  else if (S.engage && !v.monLutteur) chronoChoixCarte(dispo.map((l) => l.id), choisirL);
  else if (S.engage) arreterChrono();
  app.querySelector('[data-abandon-salle]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (!b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Appuie encore pour abandonner'; return; }
    // Le combat se termine (perdu par abandon) dès que les deux cartes sont choisies : on choisit la nôtre si besoin.
    if (!v.monLutteur) { const id = carteParDefaut(S.collection, S.engage?.mode ?? 'amis', dispo.map((l) => l.id)); if (id) choisirL(id); }
    S.duel?.abandonner();
    arreterChrono();
    b.disabled = true;
    b.textContent = 'Abandon envoyé : le combat s\'arrête dès que ton adversaire a choisi sa carte.';
    // F4 bis (J4, vérification du 22/12/2026) : si l'adversaire est parti avant de choisir, le combat ne commence jamais et le
    // joueur restait bloqué ici, sans que son −7 compte. Après le temps du choix et une marge, l'abandon est compté ici.
    if (S.engage?.mode === 'classe' && S.adversaireInconnu && S.duel) {
      const attente = { salle: S.codeSalle, duel: S.duel };
      abandonChoix = attente;
      setTimeout(() => abandonChoixSansAdversaire(attente), (R_.chrono.choixCarte + R_.classement.margeAbandonChoixS) * 1000);
    }
  });
  app.querySelector<HTMLInputElement>('[data-auto-ligne]')?.addEventListener('change', (ev) => S.duel?.choisirAuto((ev.target as HTMLInputElement).checked));
  brancherRegles(v);
  app.querySelector('[data-sortir]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (abandonSortie && !b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = 'Appuie encore pour abandonner'; return; }
    abandonSessionClassee(); // F4 : combat classé commencé (session « jeu ») : abandon −7, comme l'écran « Connexion… »
    oublierSession();
    quitterLigne();
    revenir(); // la page d'avant (l'ancien accueil des cartes n'existe plus)
  });
}

export function fenetreInitiativeLigne(v: Vue) {
  const e = v.etat!;
  if (v.enchainement) {
    if (!v.maSequence || !v.initiative?.length) return;
    return fenetreDerniereAction(e, v.maSequence, { action: v.initiative[0] }, 'ton ami', (seq) => S.duel?.deciderSequence(seq));
  }
  const choix = v.monChoix;
  const nationA = e.joueurs[S.ORDI].def.nation;
  const options = v.initiative!.map((a) => {
    const lib = libelleAction(nationA, a);
    const f = famille(a);
    return `<li class="bleu"><span class="ico f-${f}">${ICONE[f]}</span><b>${echap(lib.local)}</b> <small>${echap(lib.fr)}${legendeFamille(f)}</small></li>`;
  }).join('');
  const mien = choix ? libelleAction(e.joueurs[S.HUMAIN].def.nation, choix.action) : null;
  const f = ouvrirFenetre(`
    <h2>Vision de jeu</h2>
    <p>Ton ami a choisi une de ces deux actions :</p>
    <ul class="apercu">${options}</ul>
    ${choix && mien ? `<button class="principal" data-garder>Garder ${choix.speciale ? '★ ' : ''}${echap(mien.local)}</button>` : ''}
    <p class="ou">ou changer pour :</p>
    <div class="pave-fenetre">${boutonsActions(e, 'initiative')}</div>`);
  chronoFenetre(f, 'vision');
  f.querySelector('[data-garder]')?.addEventListener('click', () => choix && S.duel?.decider(choix));
  f.querySelectorAll<HTMLButtonElement>('[data-mode="initiative"]').forEach((b) =>
    b.addEventListener('click', () => demanderSpeciale(b, (c) => S.duel?.decider(c))),
  );
}

export function fenetrePileOuFaceLigne(v: Vue) {
  const f = ouvrirFenetre(`
    <h2>Tentative de tombé !</h2>
    <p>Ton ami est sur le point de te faire tomber. Annonce pile ou face : si la pièce tombe sur ton annonce, tu t'en sors.</p>
    <div class="pile-face">
      <button class="principal" data-face="pile">Pile</button>
      <button class="principal" data-face="face">Face</button>
    </div>`);
  chronoFenetre(f, 'face');
  f.querySelectorAll<HTMLButtonElement>('[data-face]').forEach((b) =>
    b.addEventListener('click', () => S.duel?.annoncer(b.dataset.face as Face)),
  );
  void v;
}

let defaiteVue = ''; // dernière défaite en ligne comptée au classement (pour afficher la ligne)

export function ecranFinLigne() {
  const v = S.vueLigne;
  const e = v?.etat;
  if (!v || !e) return;
  noterFinCombat(null, e); // compte le combat (invitation à donner son avis)
  noterStatsCombat(e, { etat: e, moi: S.HUMAIN, tours: S.tours, mode: 'amis', niveau: '', auto: !!v.auto, dureeMs: 0 });
  noterParcours('premier_amis', '', true);
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];
  let gagne: boolean;
  let comment: string;
  if (v.abandon) {
    gagne = v.abandon === 'ami';
    comment = gagne ? 'par abandon de ton ami' : 'par abandon';
  } else {
    gagne = e.vainqueur === S.HUMAIN;
    comment = e.finPar === 'tombe'
      ? 'par tombé'
      : e.rapide ? `${Math.max(h.score, o.score)} à ${Math.min(h.score, o.score)}${e.mortSubite ? ' en mort subite' : ''}`
      : `${Math.max(h.periodesGagnees, o.periodesGagnees)} périodes à ${Math.min(h.periodesGagnees, o.periodesGagnees)}`;
  }
  const vainqueur = gagne ? h : o;
  const anciens = S.tours.slice().reverse().map((t) => htmlTourAncien(t, e)).join('');
  // Récompense : +2 médailles (et les pièces des paliers), plus 2 boosters en mode collection ; une seule fois par combat.
  // Une victoire par abandon ne compte qu'après REGLES.classement.toursJouesVictoireAbandon (5) tours vraiment joués (J5, 22/12/2026).
  const cle = `${S.codeSalle}-${v.graine}`;
  if (S.adversaireInconnu && S.codeSalle) noterFin(idCombatJoueur(S.codeSalle), v.abandon ? 'abandon' : 'fin'); // comptage (tableau de bord)
  // Médailles dans les deux modes ; boosters seulement avec nos collections.
  // F4 (22/12/2026) : l'issue comptée (victoire, défaite, abandon) vient d'une seule règle (engagement.ts, issueClasseCartes).
  const issue = issueClasseCartes({ abandon: v.abandon, vainqueurEstMoi: e.vainqueur === null ? null : e.vainqueur === S.HUMAIN, tourGlobal: e.tourGlobal });
  if (issue === 'victoire' && S.paquetLigne?.cle !== cle) {
    if (!S.collection.recompensesEnLigne.includes(cle)) {
      S.collection.recompensesEnLigne = [...S.collection.recompensesEnLigne, cle].slice(-MAX_RECOMPENSES_EN_LIGNE);
      histoire({ type: 'victoire', nation: o.def.nation, niveau: null });
      histoire({ type: 'enLigne' });
      const sourceBoosters: SourceBoosters = S.adversaireInconnu ? { type: 'classe' } : { type: 'ami', id: v.amiIdCoach || v.amiCoach || S.codeSalle || '?' };
      const avecBoosters = v.modeSalle === 'collection' && !v.rapide;
      const boosters = recompenser(S.collection, 'enLigne', Math.random, 1, avecBoosters, sourceBoosters);
      S.paquetLigne = { cle, paquet: { titre: 'Victoire en ligne', boosters, ouvert: false, note: avecBoosters ? texteBoostersDuJour(S.collection, sourceBoosters) : undefined } };
      // Seuls les combats classés comptent ; joueur remplacé (parti pendant le combat) : moitié des points.
      if (S.adversaireInconnu) combatEnLigneClassement(true, false, false, v.remplace);
      sauver(S.collection);
    }
  }
  // Défaite en ligne (classement, 28/11/2026) : la barre de division baisse, une seule fois par combat.
  const clePerte = `perte-${cle}`;
  // F4 (D1) : sur un abandon, le moteur n'a pas de vainqueur ; l'ancienne garde (e.vainqueur !== null) ne comptait donc jamais
  // l'abandon (−7), alors que le bouton l'annonce.
  if (S.adversaireInconnu && (issue === 'defaite' || issue === 'abandon') && !S.collection.recompensesEnLigne.includes(clePerte)) {
    S.collection.recompensesEnLigne = [...S.collection.recompensesEnLigne, clePerte].slice(-MAX_RECOMPENSES_EN_LIGNE);
    combatEnLigneClassement(false, false, issue === 'abandon');
    // Consolation du classé (0.69.8) : un booster rare toutes les 2 défaites d'affilée, 3 par jour ; pas sur un abandon.
    if (v.abandon !== 'moi' && v.modeSalle === 'collection') {
      const conso = consoler(S.collection, Math.random);
      if (conso) S.paquetLigne = { cle, paquet: { titre: 'Booster rare de consolation', boosters: [conso], ouvert: false, note: texteBoostersDuJour(S.collection, { type: 'consolation' }) } };
    }
    sauver(S.collection);
    defaiteVue = clePerte;
  }
  // Mes stats du profil (0.93.0) : chaque combat en ligne terminé compte une fois (victoire ou défaite).
  const cleStats = `stats-${cle}`;
  if (e.vainqueur !== null && !S.collection.recompensesEnLigne.includes(cleStats)) {
    S.collection.recompensesEnLigne = [...S.collection.recompensesEnLigne, cleStats].slice(-MAX_RECOMPENSES_EN_LIGNE);
    noterResultat(S.collection, { gagne, carte: h.def.id, tombe: e.finPar === 'tombe', jour: jourParisStats(maintenantStats()) });
    if (gagne) annoncerJetons(noterVictoireJetons(S.collection, h.def, jourParisStats(maintenantStats())));
    sauver(S.collection);
  }
  const booster = S.paquetLigne?.cle === cle ? sectionPaquet(S.paquetLigne.paquet) : '';
  sonFin(`ligne-${cle}`, gagne, e.finPar === 'tombe');
  // Quêtes : le combat compte une fois.
  if (!v.abandon && !quetesLigneComptees.has(cle)) {
    quetesLigneComptees.add(cle);
    S.combatEnAuto = v.auto;
    queteCombat(e, 'enLigne', null);
    S.combatEnAuto = false;
  }
  // Liste d'amis : le combat compte une fois (victoire ou défaite).
  // Adversaire trouvé par la recherche : il ne devient ami que si le joueur le demande.
  if (v.amiIdCoach && !S.adversaireInconnu && (!v.abandon || victoireParAbandonCompte(e.tourGlobal))) {
    noterAmi(S.collection, v.amiIdCoach, v.amiCoach, { type: gagne ? 'victoire' : 'defaite', cle: `combat-${cle}` });
    sauver(S.collection);
  }
  // Revanche (03/12/2026) : 1er appui = demande (le bouton scintille), 2e appui = annulation ; la demande
  // de l'adversaire fait scintiller mon bouton en rouge ; adversaire parti : le bouton se grise.
  const nomAdv = S.adversaireInconnu ? 'ton adversaire' : 'ton ami';
  const parti = !v.amiPresent;
  const revanche = parti ? `${S.adversaireInconnu ? 'Adversaire' : 'Ton ami est'} parti.`
    : v.revancheMoi ? (v.revancheAmi ? 'Nouvelle manche…' : `Revanche demandée : en attente de ${nomAdv}… (appuie encore pour annuler)`)
    : v.revancheAmi ? `${S.adversaireInconnu ? 'Ton adversaire veut' : 'Ton ami veut'} une revanche !` : '';
  const classeBouton = parti ? 'parti' : v.revancheMoi ? 'scintille' : v.revancheAmi ? 'scintille-rouge' : '';
  app.innerHTML = `
    <main class="fin">
      <section class="verdict ${gagne ? 'rouge' : 'bleu'}">
        <div class="rayons" aria-hidden="true"></div>
        <div class="verdict-portrait">${portrait(vainqueur.def)}</div>
        <h1 class="onomato ${gagne ? 'rouge' : 'bleu'}">${gagne ? 'VICTOIRE !' : 'DÉFAITE…'}</h1>
        <p>${echap(vainqueur.def.nom)} gagne ${comment}.</p>
        <p class="hist">${echap(moiNom())} : ${echap(h.def.nom)} · ${echap(adv())} : ${echap(o.def.nom)} · ${e.tourGlobal} tour${e.tourGlobal > 1 ? 's' : ''} · salle ${echap(S.codeSalle.toUpperCase())}</p>
        ${v.auto ? '<p class="hist">' + icone('puissance') + ' Combat joué en automatique : l\'ordinateur a joué pour vous deux, selon vos niveaux de compte.</p>' : ''}
        ${S.adversaireInconnu && (S.paquetLigne?.cle === cle || defaiteVue === clePerte) ? lignePointsFin() : ''}
        <div class="fin-relance">
          <button class="principal bouton-revanche ${classeBouton}" data-revanche ${parti ? 'disabled' : ''} aria-pressed="${v.revancheMoi}">${parti ? 'Adversaire parti' : 'Revanche ⚔️🤼‍♂️'}</button>
          ${S.adversaireInconnu ? '<button class="principal" data-relancer>Relancer ?</button>' : ''}
          ${revanche ? `<p class="statut">${revanche}</p>` : ''}
        </div>
      </section>
      ${booster}
      <div class="fin-boutons">
        ${S.adversaireInconnu && v.amiIdCoach && !S.collection.amis[v.amiIdCoach] ? '<button class="secondaire" data-ajouter-ami>Ajouter en ami</button>' : ''}
        <button class="secondaire" data-sortir>Quitter la salle</button>
      </div>
      <section class="journal"><h2>Le combat tour par tour</h2>${anciens}</section>
    </main>`;
  activerReflets(app);
  app.querySelector('[data-revanche]')!.addEventListener('click', () => S.duel?.revanche());
  // Relancer (03/12/2026) : on quitte la salle (l'adversaire voit « Adversaire parti »), puis nouvelle recherche.
  app.querySelector('[data-relancer]')?.addEventListener('click', () => {
    oublierSession();
    quitterLigne();
    ecranRecherche();
  });
  app.querySelector('[data-ajouter-ami]')?.addEventListener('click', (ev) => {
    noterAmi(S.collection, v.amiIdCoach!, v.amiCoach, { type: gagne ? 'victoire' : 'defaite', cle: `combat-${cle}` });
    sauver(S.collection);
    const b = ev.currentTarget as HTMLButtonElement;
    b.textContent = '✓ Ajouté en ami';
    b.disabled = true;
  });
  app.querySelector('[data-ouvrir-paquet]')?.addEventListener('click', () => S.paquetLigne && revelerPaquet(S.paquetLigne.paquet, ecranFinLigne));
  app.querySelector('[data-sortir]')?.addEventListener('click', () => {
    oublierSession();
    quitterLigne();
    revenir(); // la page d'avant (l'ancien accueil des cartes n'existe plus)
  });
}
