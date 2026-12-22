// F4 bis (Corentin, QCM J3 à J6 du 22/12/2026) : l'abandon d'un combat classé aux cartes quand le joueur s'en va.
// - J3, contre un joueur : « Reprendre » reste possible REGLES.classement.repriseClasseMin minutes (10) après le dernier passage
//   dans le combat (appli fermée, ou laissée en arrière-plan : choix (a)). Au-delà, l'abandon (−7) est compté : au lancement
//   suivant, au retour dans l'appli, ou en touchant « Reprendre » trop tard. Lancer un autre combat classé abandonne aussi
//   l'ancien (amis.ts, connecter).
// - J6, contre l'ordinateur (personne trouvé) : quitter le combat (bouton Abandonner ou bouton retour) coûte −10 tout de suite ;
//   appli fermée en plein combat : −10 au lancement suivant ; laissée plus de 5 min en arrière-plan (assez pour que « Rafraîchir »
//   l'annule : choix (b) de Corentin) : −10 au retour.
// Les règles sans affichage sont dans ../engagement.ts ; ce que le téléphone retient, dans ../abandon-memoire.ts.

import { S } from './commun';
import { abandonSessionClassee, connecter, dateSession, noterVuSession, oublierSession, quitterLigne, sessionLigne } from './amis';
import { delaiAbsenceOrdiMin, repriseExpiree, texteAbandonCompte } from '../engagement';
import { effacerClasseOrdi, lireClasseOrdi, prendreAnnoncesAbandon, retenirAnnonceAbandon, type AnnonceAbandon } from '../abandon-memoire';
import { annoncer } from './progression';
import { combatEnLigneClassement } from './fin';
import { noterFin } from '../combats-classes';
import { sauver } from '../collection';
import { arreterChrono } from './chrono';
import { fermerFenetre } from './combat';
import { fermerQuitterCombat } from './quitter-combat';
import { ouvrirMenuPrincipal } from './menu-principal';

// ---------- Le message ----------

/** Montre les messages en attente (bulle, vers le classement), l'un après l'autre (une bulle reste 5 s). */
export function montrerAbandonEnAttente(): boolean {
  const l = prendreAnnoncesAbandon();
  l.forEach((m, i) => setTimeout(() => annoncer(m.titre, '#classement', m.sousTitre), i * 5500));
  return l.length > 0;
}

/**
 * Le joueur doit savoir pourquoi il perd des points. Le message est gardé, puis montré dans un instant ; si la fenêtre
 * « Rafraîchir » est là (retour après une longue absence), il attend : il sera montré après le rechargement (main.ts).
 */
export function annoncerAbandonCompte(m: AnnonceAbandon, delaiMs = 1500): void {
  retenirAnnonceAbandon(m);
  setTimeout(() => { if (!document.querySelector('.fenetre-rafraichir')) montrerAbandonEnAttente(); }, delaiMs);
}

// ---------- J6 : contre l'ordinateur ----------

/** Le combat classé contre l'ordinateur est en cours sur cet écran (commencé, pas terminé, noté sur le téléphone). */
export const combatOrdiEnCours = (): boolean => S.ordiEnLigne && S.mode === 'solo' && !!S.partie && !S.partie.etat.termine && !!lireClasseOrdi();

/** J6 : le joueur quitte le combat classé contre l'ordinateur (Abandonner, bouton retour, longue absence) : −10, une fois. */
export function abandonClasseOrdi(): void {
  combatEnLigneClassement(false, true, true);
  noterFin(S.idClasse, 'abandon'); // comptage (tableau de bord)
  S.idClasse = null;
  sauver(S.collection);
  effacerClasseOrdi();
  S.ordiEnLigne = false;
}

// ---------- J3 : contre un joueur ----------

/** J3 : l'abandon d'un combat classé contre un joueur, compté parce que le joueur est parti trop longtemps. */
function abandonSessionExpiree(): void {
  abandonSessionClassee();
  oublierSession();
  annoncerAbandonCompte(texteAbandonCompte(false, false));
}

/**
 * « Reprendre » (menu principal, ancien accueil) : dans le délai, la salle se reconnecte ; trop tard, l'abandon est compté et
 * `apres` redessine l'écran (le bouton disparaît).
 */
export function reprendreSession(apres: () => void = ouvrirMenuPrincipal): void {
  const x = sessionLigne();
  if (!x) return apres();
  if (repriseExpiree(x, Date.now())) { abandonSessionExpiree(); return apres(); }
  void connecter(x.code, x.role);
}

// ---------- Au lancement et au retour dans l'appli ----------

/**
 * Au lancement (main.ts) : un classé contre l'ordinateur resté ouvert (appli fermée en plein combat) coûte −10 ; un classé contre
 * un joueur quitté depuis plus que le délai coûte −7 (sinon « Reprendre » reste dans le menu, avec le temps qui reste).
 */
export function verifierAbandonsClasses(maintenant = Date.now()): void {
  const o = lireClasseOrdi();
  if (o) {
    effacerClasseOrdi(); // d'abord : jamais compté deux fois, même si la suite échoue
    combatEnLigneClassement(false, true, true);
    noterFin(o.cle, 'abandon');
    sauver(S.collection);
    retenirAnnonceAbandon(texteAbandonCompte(true, true));
  }
  dateSession(maintenant); // une session d'une version d'avant, sans heure : le délai part de maintenant
  if (repriseExpiree(sessionLigne(), maintenant)) {
    abandonSessionClassee();
    oublierSession();
    retenirAnnonceAbandon(texteAbandonCompte(false, false));
  }
}

/** Au retour dans l'appli (choix (a) de Corentin) : plus que le délai hors du jeu en plein combat classé = abandon. */
function auRetour(cacheA: number, maintenant: number): void {
  // J3 : contre un joueur (session classée commencée ; son heure a été notée en partant).
  if (repriseExpiree(sessionLigne(), maintenant)) {
    const enSalle = S.mode === 'ligne';
    abandonSessionExpiree();
    if (enSalle) { arreterChrono(); quitterLigne(); ouvrirMenuPrincipal(); return; }
    // Hors de la salle (le joueur jouait autre chose, par exemple un classé contre l'ordinateur) : on regarde aussi la suite.
  }
  // J6 : contre l'ordinateur, la partie est encore là (l'appli n'a pas été fermée). Choix (b) de Corentin : dès que « Rafraîchir »
  // l'annulerait (5 min d'absence), c'est un abandon ; seule une nouvelle version (ou une coupure de réseau) l'annule sans rien compter.
  if (maintenant - cacheA > delaiAbsenceOrdiMin() * 60_000 && combatOrdiEnCours()) {
    arreterChrono();
    fermerQuitterCombat(); // « Quitter le combat ? » restée ouverte : fermée, et le bouton retour remarche ensuite
    fermerFenetre();
    abandonClasseOrdi();
    S.partie = null;
    annoncerAbandonCompte(texteAbandonCompte(true, false, delaiAbsenceOrdiMin()));
    ouvrirMenuPrincipal();
  }
}

/** Une fois, au lancement (main.ts), AVANT surveillerRafraichir : l'abandon est compté avant que « Rafraîchir » annule le combat. */
export function surveillerAbsenceClasse(): void {
  let cacheA: number | null = null;
  const partir = () => {
    cacheA ??= Date.now();
    if (S.mode === 'ligne') noterVuSession(cacheA); // l'heure du départ, pour la reprise (J3)
  };
  const revenir = () => {
    const depuis = cacheA;
    cacheA = null;
    if (depuis !== null) auRetour(depuis, Date.now());
  };
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? partir() : revenir()));
  window.addEventListener('pagehide', partir);
  window.addEventListener('pageshow', (ev) => { if (ev.persisted) revenir(); });
  // Appli ouverte dans la salle : l'heure du dernier passage reste à jour même quand rien ne bouge (adversaire qui réfléchit).
  setInterval(() => { if (S.mode === 'ligne' && document.visibilityState === 'visible') noterVuSession(); }, 15_000);
}
