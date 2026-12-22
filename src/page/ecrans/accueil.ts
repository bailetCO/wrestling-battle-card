import { beachVisible } from '../beach';
import { CLE_FIN_PRISE_EN_MAIN, SCENE_FIN_PRISE_EN_MAIN, enPriseEnMain, estPremierJour, finPriseEnMainAAnnoncer } from '../prise-en-main';
import { CLE_LENDEMAIN, accueilLendemainAMontrer, recompensesBrillent, texteAccueilLendemain } from '../lendemain';
import { jourParis } from '../phrases-chargement';
import { proposerCompte, quandLibre } from './retour';
import { annoncerDeblocages } from './deblocage';
import { NB_QUETES_PERSO, actionsAChoisir, iconeRouge } from '../personnage-quetes';
import { adminConnu } from '../admin';
import { versionApercu } from '../canal';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { lirePhotosEnAttente } from '../photos';
import { ID_PERSONNAGE, enregistrerPersonnage, personnageComplet } from '../personnage';
import { dosDe, offrirStylePersonnage } from '../series';
import { anglePivot, angleRetour, estAppui, montreDos } from '../pivot-carte';
import { darius } from './personnage';
import { proposerNotifications } from './notifications';
import { verifierPortefeuille } from './portefeuille';
import { infoRondTournoi, verifierTournoiNoel } from './tournoi-noel';
import { verifierChampionnat } from './championnat';
import { publierProfilAmi } from '../amis-en-ligne';
import { allerAuMenuPlus } from './profil';
import { bandeauEvenement, brancherBandeauEvenement, verifierEvenements, suivreRetourEvenements } from './evenements';
import { aPrendre, palierDe, passActif, passDuMois } from '../pass';
import { quetesNouvelles } from '../quetes';
import { montrerRetour, reclamerQuotidien } from './quotidien';
import { accueilFilleul } from './parrainage';
import { verifierMiseAJour } from '../mise-a-jour';
import { rafraichirEnAttente } from '../rafraichir';
import { DIVISIONS, majPeriode, programmerPublication, texteCadre } from '../classement';
import { ICONE_DIVISION, pastilleMonBadge } from './classement';
// Écran d'accueil (pseudo) et menu principal.

import { LUTTEURS, CHAMPIONS, CARTES_NOEL, CARTES_CLASSIQUE, CARTES_MARQUES, CARTES_BEACH, trouverLutteur, niveauCarte, REGLES as R_, type DefLutteur, BETA_MONDE_OUVERT } from '../../moteur';
import { carteHTML, faceCarte } from '../carte';
import { etapeArene, PAR_NATION } from '../arene';
import { recompenseDisponible } from '../quotidien';
import { jourDe } from '../club';
import { queteNoelDu } from '../noel';
import { dureeCourte, resteJusqua } from '../temps-restant';
import { maintenant } from '../heure';
import { NOUVEAUTES } from '../nouveautes';

import { annonceBeach, annonceEvenement, annonceNemea } from './annonce-evenement';
import { annoncerD1, annoncerPole } from './annonces-d1-pole';
import { puissanceDe } from './filtres';
import { NB_ETAPES as NB_ETAPES_HISTOIRE } from '../histoire';
import { afficherBandeauTest, bonusDeTest } from '../test';
import { buffDe, fusionPrete, sauvegardeAbimee, sauvegardeReprise, cartesATrouver, cartesTrouvees, niveauCompte, defJouee, etoilesDe, gradeDe, nbDoubles, nbEtoiles, nbExemplaires, sauver, verifierPseudo, styleDe, illustrationDe } from '../collection';
import { saisonOuverte } from '../saison';
import { DEV, estAdmin } from '../dev';
import { marquesVisibles } from '../marques';
import { nonLusDuHall } from './hall';
import { bandeauCompte, brancherBandeauCompte, brancherCompteExistant, etatSynchro, fenetreCompte, lienCompteExistant, rechargerProgression } from './compte';
import { compteActuel } from '../compte';
import { tuileVisible } from '../menu';
import { abandonSessionClassee, oublierSession, sessionLigne } from './amis';
import { reprendreSession } from './abandon-classe';
import { abandonEnQuittant, pertesClassement, texteReprise } from '../engagement';
import { fenetreInstaller, fenetreNouveautes, jeuInstalle, montrerNouveautes } from './beta';
import { adresseBeta } from '../canal';
import { compteurBetaHtml } from './beta-testeurs';
import { montrerCommunaute } from './communaute';
import { publierMonPersonnage } from '../adversaires-ordi';
import { majMaCarte } from '../cartes-joueurs';
import { demanderAccord } from './stats';
import { cartes } from './collection';
import { S, app, echap, pastilleSaisons } from './commun';
import { icone } from './icones';
import { annoncer, histoire, mettreEnBoite, montrerScene, quete, recompenseClub, scenesAuto } from './progression';
import { rattraperCartesCreateurs } from '../challenges';
import { PRESENTATION_JARVIS, annonceJarvisAMontrer, jarvisDecouvert, noterJarvisDecouvert } from '../bouton-jarvis';
import { poseJarvis } from '../support';
import { ouvrirMenuPrincipal } from './menu-principal';

// ---------- Accueil, menu principal ----------

export function compteur(): string {
  const total = cartesATrouver(marquesVisibles(jourDe(), estAdmin()), beachVisible(jourDe(), estAdmin())).length;
  const n = S.collection.toutDebloque ? total : cartesTrouvees(S.collection);
  return `<b>${n}/${total}</b> cartes${S.collection.toutDebloque ? ' (mode test)' : ''} · ${nbDoubles(S.collection)} double${nbDoubles(S.collection) > 1 ? 's' : ''} · ${S.collection.victoires} victoire${S.collection.victoires > 1 ? 's' : ''}`;
}

// Médailles (progression) et pièces (à dépenser), en haut du menu et de Social.
// Barre des ressources (niveau de compte, médailles, pièces) : fixée en haut de l'accueil et de tous les
// onglets (étape 1 des idées « façon jeu mobile », Corentin, 04/12/2026). Posée hors de #app par onglets.ts.
export function barreRessources(): string {
  const c = S.collection;
  const parNiveau = R_.compte.medaillesParNiveau;
  return `
      <div class="lb-haut">
      <button type="button" class="lb-niveau" data-lb-niveau aria-label="Niveau de compte ${niveauCompte(c)} : encore ${parNiveau - (c.medailles % parNiveau)} médailles pour le niveau ${niveauCompte(c) + 1}">
        <span class="lb-blason wbc-o">${niveauCompte(c)}</span>
        <span class="lb-jauge"><i style="width:${Math.round(((c.medailles % parNiveau) / parNiveau) * 100)}%"></i></span>
      </button>
      <span class="lb-monnaie" aria-label="${c.medailles} médailles">${icone('medaille', 'lb-monnaie-ico')}<b class="wbc-o">${c.medailles}</b></span>
      <a class="lb-monnaie" href="#boutique" aria-label="${c.dollars} pièces : boutique">${icone('piece', 'lb-monnaie-ico')}<b class="wbc-o">${c.dollars}</b><span class="lb-plus wbc-o">+</span></a>
    </div>
`;
}

// Bulle « encore N médailles pour le niveau suivant » sous le niveau de compte.
export function bulleNiveau(b: HTMLElement) {
  const par = R_.compte.medaillesParNiveau, n = niveauCompte(S.collection), reste = par - (S.collection.medailles % par);
  b.parentElement?.querySelector('.lb-bulle')?.remove();
  const bulle = document.createElement('p');
  bulle.className = 'lb-bulle';
  bulle.setAttribute('role', 'status');
  bulle.innerHTML = `Niveau ${n} · encore <b>${reste} médaille${reste > 1 ? 's' : ''}</b> pour le niveau ${n + 1}`;
  b.after(bulle);
  setTimeout(() => bulle.remove(), 3000);
}

export function porteMonnaie(): string {
  const E = R_.economie;
  const reste = E.medaillesParPalier - (S.collection.medailles % E.medaillesParPalier);
  // Barre du haut (refonte v1) : médailles et pièces, avec les icônes du jeu.
  return `
    <div class="porte-monnaie barre-haut" aria-label="${S.collection.medailles} médailles, ${S.collection.dollars} pièces">
      <span class="pm-medailles">${icone('medaille', 'pm-ico')}<b>${S.collection.medailles}</b><small>médaille${S.collection.medailles > 1 ? 's' : ''}</small></span>
      <span class="pm-dollars">${icone('piece', 'pm-ico')}<b>${S.collection.dollars}</b><small>+${E.dollarsParPalier} pièces dans ${reste} médaille${reste > 1 ? 's' : ''}</small></span>
    </div>`;
}

export const ICONE_MEDAILLE = '<svg class="ico-medaille" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 1h4l2 7H9zM17 1h-4l-2 7h4z" fill="#c8102e"/><circle cx="12" cy="15" r="7.5" fill="#ffd76a" stroke="#8a5a00" stroke-width="1.5"/><path d="M12 10.5l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.6-2.8 1.6.6-3.1-2.3-2.1 3.1-.4z" fill="#b8860b"/></svg>';

// La carte telle que le joueur la possède : son deck, son grade, ses exemplaires.
export function defJoueur(def: DefLutteur): DefLutteur {
  return defJouee(S.collection, def.id);
}

// La carte du joueur avec l'illustration qu'il a choisie (29/11/2026), pour les petites faces de carte.
export function avecIllustration(def: DefLutteur): DefLutteur {
  const ill = illustrationDe(S.collection, def.id);
  return ill ? { ...def, illustration: ill } : def;
}

// Rareté atteinte par la carte du joueur (sa rareté de départ, montée par fusion).
export const niveauDe = (id: string) => niveauCarte(trouverLutteur(id), gradeDe(S.collection, id));

export function etiquettesCarte(def: DefLutteur): string {
  const n = nbExemplaires(S.collection, def.id);
  const et = nbEtoiles(S.collection, def.id);
  const bf = buffDe(S.collection, def.id);
  return `${bf ? `<span class="pastille buff" title="Buff +${bf} % (contre l'ordinateur)">+${String(bf).replace('.', ',')} %</span>` : ''}${et ? `<span class="pastille grade" title="${et} étoile${et > 1 ? 's' : ''}">★${et}</span>` : ''}${n > 1 ? `<span class="pastille nombre" title="${n} exemplaires">×${n}</span>` : ''}`;
}

export function carteJoueur(def: DefLutteur, bouton = ''): string {
  return `<div class="carte-possedee">${carteHTML(defJoueur(def), bouton, { grade: gradeDe(S.collection, def.id), etoiles: etoilesDe(S.collection, def.id), style: styleDe(S.collection, def.id), cadre: cadreCarte(def.id) })}<div class="pastilles">${etiquettesCarte(def)}</div></div>`;
}

// Cadre de saison posé sur une carte (28/11/2026).
export function cadreCarte(id: string): { texte: string; division: string } | null {
  const cd = S.collection.classement.cadreCartes[id];
  return cd ? { texte: texteCadre(cd), division: cd.startsWith('createur:') ? 'createur' : cd.split(':')[1] } : null;
}

export const ICONES_MENU: Record<string, string> = {
  challenges: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="4" fill="currentColor"/><path d="M24 24 40 8M34 8h6v6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  collection: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="10" width="20" height="28" rx="3" transform="rotate(-12 18 24)" fill="none" stroke="currentColor" stroke-width="3"/><rect x="20" y="10" width="20" height="28" rx="3" transform="rotate(10 30 24)" fill="currentColor" opacity=".9"/></svg>',
  combat: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40 30 18M14 12l6 6M40 40 18 18M34 12l-6 6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="2" opacity=".4"/></svg>',
  tournois: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h20v12a10 10 0 0 1-20 0z" fill="currentColor"/><path d="M14 10H7c0 7 3 11 8 11M34 10h7c0 7-3 11-8 11" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 28v8M16 42h16l-2-6H18z" fill="currentColor"/></svg>',
  club: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l17 6v13c0 11-8 19-17 23C15 41 7 33 7 22V9z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 13l3 6.2 6.8.9-5 4.7 1.3 6.7L24 28.2l-6.1 3.3 1.3-6.7-5-4.7 6.8-.9z" fill="currentColor"/></svg>',
  social: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="17" r="7" fill="currentColor"/><circle cx="33" cy="19" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 40c1-9 7-13 13-13s12 4 13 13M28 39c1-7 4-10 9-10s8 3 9 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  recompenses: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="20" width="32" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="6" y="14" width="36" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 14v26M24 14c-4-8-12-6-10-1s10 1 10 1c4-8 12-6 10-1s-10 1-10 1" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
  saison: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="12" cy="18" r="6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="18" r="6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="36" cy="18" r="6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="26" r="6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="26" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 40h28" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  classement: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="26" width="12" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="18" y="14" width="12" height="28" rx="2" fill="currentColor"/><rect x="32" y="22" width="12" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 4l2 4 4 .5-3 3 .8 4.5-3.8-2-3.8 2 .8-4.5-3-3 4-.5z" fill="currentColor"/></svg>',
  fusion: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 8v10c0 6 6 8 14 12M38 8v10c0 6-6 8-14 12v12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M17 36l7 8 7-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

export function ecranAccueil(message = '') {
  S.partie = null;
  app.innerHTML = `
    <main class="accueil">
      <div class="rayons" aria-hidden="true"></div>
      <section class="accueil-centre">
        <h1 class="logo">Wrestling<br>Battle Card</h1>
        <span class="badge-beta">Bêta</span>
        <p>Bienvenue sur le tapis. Avant ton premier combat, choisis ton nom de coach : c'est sous ce nom que tu diriges tes lutteurs et que tes amis te verront.</p>
        ${accueilFilleul()}
        <form class="form-pseudo">
          <label for="pseudo">Ton pseudo de coach</label>
          <input id="pseudo" name="pseudo" maxlength="16" autocomplete="nickname" placeholder="Coach…" value="${echap(S.collection.coach ?? '')}">
          <p class="erreur" role="alert">${echap(message)}</p>
          <button class="principal" type="submit">${S.collection.coach ? 'Enregistrer' : 'Entrer dans le jeu'}</button>
        </form>
        ${S.collection.coach ? '<a class="lien" href="#profil">Annuler</a>' : compteActuel() ? '' : lienCompteExistant()}
      </section>
    </main>`;
  brancherCompteExistant(app);
  app.querySelector('form')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const v = app.querySelector<HTMLInputElement>('#pseudo')!.value.trim();
    const erreur = verifierPseudo(v);
    if (erreur) return ecranAccueil(erreur);
    const changement = !!S.collection.coach; // depuis le profil : on y revient
    S.collection.coach = v;
    enregistrerPersonnage(S.collection.personnage, v); // la carte Personnage porte le pseudo
    const bonus = bonusDeTest(S.collection, v);
    sauver(S.collection);
    programmerPublication(S.collection); // nouveau pseudo dans le classement
    if (changement) { location.hash = '#profil'; return; }
    if (location.hash) history.replaceState(null, '', location.pathname);
    // Nouveau joueur (06/12/2026) : Darius cherche du renfort, une période guidée, puis il crée son lutteur.
    // Bêta 2.0 (13/12/2026) : un nouveau joueur va droit dans le monde ouvert, au début de l'histoire (le Hall).
    // Menu Prime Time, étape 4 (17/12/2026) : d'abord « As-tu déjà fait de la lutte ? » et le premier entraînement guidé.
    location.replace(R_.primeTime.premier.adresse);
    if (bonus) afficherBandeauTest(bonus);
  });
  app.querySelector<HTMLInputElement>('#pseudo')!.focus();
  window.scrollTo(0, 0);
}




// ---------- Accueil « lobby » (refonte visuelle v1, étape 3, 29/11/2026) ----------
// Fond d'arène, barre du haut (niveau de compte, médailles, pièces), bannière du joueur, boutons ronds
// (quêtes du jour, récompense du jour, mode histoire, saison), carte vedette au centre du tapis, ticket
// du mode en cours, gros bouton LUTTER entre Modes (02/12/2026, à la place d’Équipe) et Tournois. Le reste du menu suit en dessous.
const IMG = import.meta.env?.BASE_URL ?? './';

// Carte du centre qui pivote (Corentin, 04/12/2026, option A) : on la fait tourner du doigt, elle montre son
// dos à mi-tour et revient de face au lâcher ; un simple appui l'ouvre toujours (logique : pivot-carte.ts).
function pivot(face: string, id: string): string {
  return `<div class="lb-pivot"><div class="lb-face">${face}</div><img class="lb-dos" src="${IMG}${dosDe(id)}" alt="" aria-hidden="true" decoding="async"></div>`;
}
function brancherPivot(app: HTMLElement) {
  const lien = app.querySelector<HTMLAnchorElement>('.lb-carte');
  const p = lien?.querySelector<HTMLElement>('.lb-pivot');
  if (!lien || !p || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let depart: { x: number; y: number; id: number } | null = null;
  let tourne = false, angle = 0;
  const poser = (a: number, anime: boolean) => {
    p.style.transition = anime ? `transform ${R_.collection.pivotDureeRetourMs}ms cubic-bezier(.2, 1.4, .4, 1)` : 'none';
    p.style.transform = `rotateY(${a}deg)`;
    p.classList.toggle('dos-visible', montreDos(a));
  };
  lien.draggable = false; // sinon le navigateur « glisse-dépose » le lien et coupe le geste
  lien.addEventListener('dragstart', (ev) => ev.preventDefault());
  lien.addEventListener('pointerdown', (ev) => { depart = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; tourne = false; });
  lien.addEventListener('pointermove', (ev) => {
    if (!depart || ev.pointerId !== depart.id) return;
    const dx = ev.clientX - depart.x, dy = ev.clientY - depart.y;
    if (!tourne) {
      if (estAppui(dx, dy) || Math.abs(dy) > Math.abs(dx)) return; // appui, ou défilement de la page
      tourne = true;
      lien.setPointerCapture(ev.pointerId);
      lien.classList.add('pivote');
    }
    angle = anglePivot(dx, lien.offsetWidth);
    poser(angle, false);
  });
  const lacher = () => {
    if (!depart) return;
    depart = null;
    if (!tourne) return;
    const fin = angleRetour(angle);
    poser(fin, true);
    setTimeout(() => { lien.classList.remove('pivote'); poser(0, false); angle = 0; }, R_.collection.pivotDureeRetourMs);
  };
  lien.addEventListener('pointerup', lacher);
  lien.addEventListener('pointercancel', lacher);
  // Après un tour, le doigt levé ne doit pas ouvrir la carte.
  lien.addEventListener('click', (ev) => { if (tourne) { ev.preventDefault(); tourne = false; } });
}

// La meilleure carte du joueur (la plus puissante à son niveau actuel).
function carteVedette(): { def: DefLutteur; niveau: ReturnType<typeof niveauDe> } | null {
  let mieux: { def: DefLutteur; niveau: ReturnType<typeof niveauDe>; p: number } | null = null;
  for (const l of cartes()) {
    if (nbExemplaires(S.collection, l.id) === 0) continue;
    const n = niveauDe(l.id);
    const p = puissanceDe(l, n) ?? 0;
    if (!mieux || p > mieux.p) mieux = { def: l, niveau: n, p };
  }
  return mieux;
}

// Accueil allégé (1er/12/2026, demande de Corentin) : 3 ronds de chaque côté ; les autres modes
// (Saison sportive, Classement, Challenge ton Créateur, Pass, amis, club, social, tableau de bord)
// sont regroupés par catégorie derrière le rond « Modes ».
// Bouton « Modes » en bas à gauche de l'accueil (Corentin, 02/12/2026) : à la place de « Équipe », qui
// faisait doublon avec l'onglet Club de la barre du bas. Ouvre la fenêtre « Tous les modes ».
function boutonModes(): string {
  const icones = ['saison', 'classement', 'createur', 'tournois'].map((n) => icone(n, 'lb-modes-ico')).join('');
  return `<button type="button" class="lb-cote violet lb-modes" data-modes aria-label="Tous les modes"><span class="lb-modes-grille">${icones}</span><span class="wbc-o">Modes</span></button>`;
}

export interface EntreeMode { href: string; nom: string; ico: string; detail: string; verrou?: string; pastille?: number }
// Photos en attente (administrateur) : le même nombre sur le rond « Modes » et sur la tuile « Tableau de bord ».
let photosEnAttente = 0;
// Le Hall d'accueil (10/12/2026) : annonces, mises à jour, aventures. La pastille : ce qui reste à lire.
const entreeHall = (): EntreeMode => ({ href: '#hall', nom: R_.hall.nom, ico: 'monde-navette', detail: 'Annonces et aventures', pastille: nonLusDuHall() || undefined });
/**
 * Les modes de cartes de l'écran Aventure (Prime Time, 17/12/2026) : ce que l'ancien accueil montrait (le combat, les quêtes
 * du jour, le pass, le Hall) puis tous les modes de la fenêtre « Tous les modes », sauf le monde (il a sa carte Histoire).
 */
export function modesDeCartes(): { titre: string; entrees: EntreeMode[] }[] {
  const c = S.collection, quetes = c.quetes.liste;
  const aPrendrePass = (() => { const a = aPrendre(c, jourDe()); return a.gratuit.length + a.premium.length; })();
  const quotidien: EntreeMode[] = [
    { href: '#combat', nom: 'Combat de cartes', ico: 'combat', detail: 'Entraînement, en ligne, défis' },
    { href: '#quetes', nom: 'Quêtes du jour', ico: 'quetes', detail: `${quetes.filter((q) => q.faite).length}/${quetes.length || 3} faites`, pastille: quetesNouvelles(c) ? 1 : undefined },
    { href: '#pass', nom: R_.pass.nom, ico: passActif(c) ? 'pass' : 'pass-bronze', detail: `Palier ${palierDe(passDuMois(c, jourDe()).points)}`, pastille: aPrendrePass || undefined },
    entreeHall(),
  ];
  return [{ titre: 'Au quotidien', entrees: quotidien }, ...entreesModes().filter((g) => g.titre !== 'Monde ouvert')];
}
function entreesModes(): { titre: string; entrees: EntreeMode[] }[] {
  const c = S.collection;
  const e = etapeArene(c);
  const div = DIVISIONS[c.classement.division];
  const soutenu = c.createurs.find((x) => x.code === c.createurSoutenu);
  const verrou = (t: Parameters<typeof tuileVisible>[1]) => (tuileVisible(c, t) ? undefined : `Quête ${R_.menu.etapeTuile[t] + 1}`);
  const cat: { titre: string; entrees: EntreeMode[] }[] = [
    { titre: 'Progresser', entrees: [
      { href: '#histoire', nom: 'Mode histoire', ico: 'histoire', detail: `Quête ${Math.min(c.histoire.etape + 1, NB_ETAPES_HISTOIRE)}/${NB_ETAPES_HISTOIRE}` },
      { href: '#arene', nom: 'Carrière', ico: 'carriere', detail: e.nation ? `${e.nation.nom}, ${e.rang + 1}/${PAR_NATION}` : 'Terminée' },
      { href: '#saison', nom: 'Saison sportive', ico: 'saison', detail: `Saison ${c.saison.numero}`, verrou: saisonOuverte(c) ? undefined : `Club niveau ${R_.club.niveauSaison}` },
      { href: '#fusion', nom: 'Fusion', ico: 'fusion', detail: (() => { const n = [...LUTTEURS, ...CHAMPIONS, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_MARQUES, ...CARTES_BEACH].filter((l) => fusionPrete(c, l.id)).length; return n ? `${n} fusion${n > 1 ? 's' : ''} prête${n > 1 ? 's' : ''}` : 'Monte tes cartes'; })(), verrou: verrou('fusion') }, // accès direct (Corentin, 04/12/2026)
      ...(c.personnage ? [{ href: '#personnage', nom: 'Mon lutteur', ico: 'personnage-bleu', detail: `Quêtes ${c.personnage.quete}/${NB_QUETES_PERSO}` }] : []),
    ] },
    { titre: 'Compétitions', entrees: [
      { href: '#tournois', nom: 'Tournois', ico: 'tournois', detail: 'Individuel et par équipe', verrou: verrou('tournois') },
      { href: '#classement', nom: 'Classement', ico: 'classement', detail: `Division ${div.nom}`, verrou: verrou('classement') },
      { href: '#challenges', nom: 'Challenge ton Créateur', ico: 'createur', detail: soutenu ? `Tu soutiens ${echap(soutenu.nom)}` : 'Défie les créateurs', verrou: verrou('challenges') },
    ] },
    { titre: 'Ensemble', entrees: [
      { href: '#amis', nom: 'Combat entre amis', ico: 'combat', detail: 'Salle avec un code' },
      { href: '#club', nom: 'Mon club', ico: 'club', detail: 'Tes lutteurs, niveau du club', verrou: verrou('club') },
      { href: '#clan', nom: 'Mon Pôle Espoir', ico: 'ceinture', detail: 'Championnat par équipe, puissance', verrou: verrou('social') },
      { href: '#social', nom: 'Social', ico: 'social', detail: 'Amis, pôles, parrainage', verrou: verrou('social') },
    ] },
  ];
  // Bêta 2.0 (13/12/2026) : le monde ouvert est pour tous ; l'aperçu y ajoute ses scènes d'essai.
  cat.unshift({ titre: 'Monde ouvert', entrees: [{ href: '#monde', nom: 'Monde ouvert', ico: 'carriere', detail: versionApercu ? 'Aperçu d’essai' : 'Bêta 2.0 : l’aventure de Saint-Barth' }, entreeHall(), ...(versionApercu ? [{ href: '#scenes', nom: 'Scènes d’essai', ico: 'reglages', detail: 'Aller droit à un lieu ou une situation' }] : [])] });
  if (adminConnu()) cat.push({ titre: 'Administration', entrees: [{ href: '#tableau', nom: 'Tableau de bord', ico: 'reglages', detail: photosEnAttente ? `${photosEnAttente} photo${photosEnAttente > 1 ? 's' : ''} à vérifier` : 'Photos à vérifier, joueurs', pastille: photosEnAttente }] });
  return cat;
}
function fenetreModes() {
  // Croix en haut, toujours visible en faisant défiler (Corentin, 07/12/2026 : « Fermer » était tout en bas).
  const f = ouvrirFenetre(`<div class="modes-tete"><h2>Tous les modes</h2><button class="fermer-croix" data-fermer aria-label="Fermer">✕</button></div>${entreesModes().map((g) => `
    <h3 class="modes-cat">${g.titre}</h3>
    <div class="modes-grille">${g.entrees.map((m) => m.verrou
      ? `<span class="mode-tuile verrouille">${icone(m.ico, 'mode-ico')}<b>${m.nom}</b><small>${icone('cadenas', 'mode-cadenas')} ${m.verrou}</small></span>`
      : `<a class="mode-tuile" href="${m.href}" data-fermer>${icone(m.ico, 'mode-ico')}<b>${m.nom}</b><small>${m.detail}</small>${m.pastille ? `<span class="lb-pastille mode-pastille">${m.pastille}</span>` : ''}</a>`).join('')}</div>`).join('')}
    <button class="lien" data-fermer>Fermer</button>`, true);
  f.querySelectorAll<HTMLElement>('a[data-fermer]').forEach((a) => a.addEventListener('click', () => fermerFenetre()));
}

function rond(href: string, titre: string, ico: string, teinte: string, legende: string, opts: { pastille?: string; verrou?: string; attrs?: string; img?: string; minuteur?: string } = {}): string {
  return `
    <div class="lb-rond-boite">
      <a class="lb-rond ${teinte}${opts.verrou ? ' verrouille' : ''}" href="${href}" aria-label="${titre}${opts.verrou ? ` (${opts.verrou})` : ''}" ${opts.attrs ?? ''}>
        ${opts.img ? `<img class="lb-rond-ico" src="${opts.img}" alt="" aria-hidden="true">` : icone(ico, 'lb-rond-ico')}
        ${opts.pastille ? `<span class="lb-pastille">${opts.pastille}</span>` : ''}
        ${opts.verrou ? icone('cadenas', 'lb-cadenas') : ''}
      </a>
      <span class="lb-legende wbc-o">${legende}</span>
      ${opts.minuteur ? `<span class="lb-minuteur" aria-label="Temps restant : ${opts.minuteur}">⏱ ${opts.minuteur}</span>` : ''}
    </div>`;
}

// Quête de l'événement en cours (Noël, 02/12/2026, Corentin) : petit bouton sur le côté de l'accueil,
// qui ouvre l'onglet ❄ Noël de la Collection (la quête de la semaine, sa jauge, sa récompense).
function rondQueteEvenement(): string {
  const q = queteNoelDu(jourDe());
  if (!q) return '';
  const fait = S.collection.noel.faites.includes(q.id);
  const n = Math.min(q.but, S.collection.noel.progres[q.id] ?? 0);
  return rond('#collection-noel', `Quête de Noël : ${q.titre}`, '', 'rouge', fait ? 'Noël ✓' : `Noël ${n}/${q.but}`, { img: `${IMG}ui/noel/serie-noel.webp`, minuteur: dureeCourte(resteJusqua(q.fin, maintenant())) });
}

// Tournoi en ligne (Tournoi de Noël, 03/12/2026) : icône sous celle de Noël, avec une pastille tant que le
// joueur a quelque chose à faire (s'inscrire, combattre, récupérer sa récompense). La récompense du jour passe
// alors en haut de la colonne de droite, pour garder 3 icônes à gauche.
const tournoiVisible = () => infoRondTournoi() !== null;
function rondTournoi(): string {
  const i = infoRondTournoi();
  return i ? rond('#tournoi-noel', `Tournoi en ligne : ${i.legende}`, 'tournois', 'rouge', `Tournoi · ${i.legende}`, { pastille: i.pastille }) : '';
}
// Rond « Saison sportive » (03/12/2026) : à la place du rond « Lutteur » quand la carte du personnage est au centre.
function rondSaison(): string {
  const c = S.collection;
  const ouverte = saisonOuverte(c);
  return rond(ouverte ? '#saison' : '#', 'Saison sportive', 'saison', 'bleu', ouverte ? `Saison ${c.saison.numero}` : 'Saison', { verrou: ouverte ? undefined : `Club niveau ${R_.club.niveauSaison}` });
}
function rondCadeau(): string {
  const cadeau = recompenseDisponible(S.collection, jourDe());
  return rond('#', 'Récompense du jour', 'cadeau', 'vert', cadeau ? `Jour ${S.collection.quotidien.rang + 1}/7` : 'Demain', { pastille: cadeau ? '!' : '', attrs: 'data-lobby-cadeau', minuteur: cadeau ? undefined : dureeCourte(resteJusqua(jourDe(), maintenant())) });
}

// Jauge de la prochaine récompense (étape 2, Corentin, 04/12/2026) : toutes les N médailles, des pièces en plus.
function jaugeRecompense(): string {
  const E = R_.economie, m = S.collection.medailles % E.medaillesParPalier, reste = E.medaillesParPalier - m;
  return `
      <div class="lb-jauge-recompense" aria-label="Prochaine récompense : ${E.dollarsParPalier} pièces dans ${reste} médaille${reste > 1 ? 's' : ''}">
        <span class="lb-jr-barre"><i style="width:${Math.round((m / E.medaillesParPalier) * 100)}%"></i></span>
        <span class="lb-jr-texte wbc-o">${icone('piece', 'lb-jr-ico')} +${E.dollarsParPalier} dans ${reste} ${icone('medaille', 'lb-jr-ico')}</span>
      </div>`;
}

export function heroLobby(): string {
  const c = S.collection;
  const div = DIVISIONS[c.classement.division];
  const quetes = c.quetes.liste;
  const faites = quetes.filter((q) => q.faite).length;
  const vedette = carteVedette();
  // Carte du personnage au centre du tapis (03/12/2026, Corentin) : elle remplace la carte vedette dès que le
  // personnage a ses 4 actions ; le rond « Lutteur » devient alors le rond « Saison sportive ».
  const perso = personnageComplet(c.personnage) ? trouverLutteur(ID_PERSONNAGE) : null;
  const rappelPerso = !!c.personnage && (actionsAChoisir(c) > 0 || c.personnage.actions.length < 4);
  const e = etapeArene(c);
  const tournoisOk = tuileVisible(c, 'tournois');
  const evt = bandeauEvenement(); // événement cadeau en cours (0.62.1) : sous le profil
  return `
    <section class="lobby${evt ? ' avec-evt' : ''}${enPriseEnMain(c) ? ' prise-en-main' : ''}" style="--fond-arene:url(${IMG}ui/fonds/arene.webp)">
      <div class="lb-haut lb-place" aria-hidden="true"></div>
      <div class="lb-joueur-ligne">
  <a class="lb-joueur" href="#profil" aria-label="Mon profil">
        <span class="lb-avatar wbc-o">${echap((c.coach ?? '?').slice(0, 1).toUpperCase())}</span>
        <span class="lb-qui"><b class="wbc-o">${echap(c.coach ?? '')} ${pastilleSaisons(c.saison.terminees)}${pastilleMonBadge()}</b><small><span class="nw">${ICONE_DIVISION[div.id] ?? ''} ${div.nom}</span> · <span class="nw">${c.classement.points} pts</span></small></span>
      </a>
        <div class="lb-outils">
          <div class="lb-outils-ligne">
            <a class="lb-outil" href="#social" aria-label="Mes amis">${icone('social', 'lb-outil-ico')}</a>
            <button type="button" class="lb-outil" data-lb-nouveautes aria-label="Les dernières nouveautés">${icone('notification', 'lb-outil-ico')}</button>
            <button type="button" class="lb-outil" data-lb-menu aria-label="Menu : profil, réglages, aide">${icone('reglages', 'lb-outil-ico')}</button>
          </div>
          <a class="lb-pass${passActif(c) ? ' actif' : ''}" href="#pass" aria-label="${R_.pass.nom} : palier ${palierDe(passDuMois(c, jourDe()).points)}">
            ${icone(passActif(c) ? 'pass' : 'pass-bronze', 'lb-pass-ico')}
            <span class="lb-pass-palier wbc-o">${palierDe(passDuMois(c, jourDe()).points)}</span>
            ${(() => { const a = aPrendre(c, jourDe()); const n = a.gratuit.length + a.premium.length; return n ? `<span class="lb-pastille">${n}</span>` : ''; })()}
          </a>
        </div>
      </div>
      ${evt}
      <div class="lb-cotes gauche">
        ${rond('#quetes', 'Quêtes du jour', 'quetes', 'bleu', `${faites}/${quetes.length || 3}`, { pastille: quetesNouvelles(c) ? '!' : '', minuteur: dureeCourte(resteJusqua(jourDe(), maintenant())) })}
        ${rondQueteEvenement()}
        ${rondTournoi()}
        ${tournoiVisible() ? '' : rondCadeau()}
      </div>
      <div class="lb-cotes droite">
        ${tournoiVisible() ? rondCadeau() : ''}
        ${rond('#histoire', 'Mode histoire', 'histoire', 'or', `Histoire ${Math.min(c.histoire.etape + 1, NB_ETAPES_HISTOIRE)}/${NB_ETAPES_HISTOIRE}`)}
        ${rond('#arene', 'Carrière', 'carriere', 'violet', e.nation ? `Carrière ${e.rang + 1}/${PAR_NATION}` : 'Carrière ✓')}
        ${perso ? rondSaison()
          : c.personnage ? rond('#personnage', 'Mon lutteur', iconeRouge(c) ? 'personnage-rouge' : 'personnage-bleu', 'bleu', `Lutteur ${c.personnage.quete}/${NB_QUETES_PERSO}`, { pastille: rappelPerso ? '!' : '' }) : ''}
      </div>
      <div class="lb-vedette">
        <div class="lb-halo" aria-hidden="true"></div>
        ${BETA_MONDE_OUVERT.carteAccueil // Bêta 2.0 (Corentin, 10/12/2026) : l'illustration à la place de la carte, elle ouvre le monde ouvert
          ? `<a class="lb-carte lb-carte-beta" href="${adresseBeta()}" aria-label="Nouveau : tester la bêta 2.0, le monde ouvert"><img src="${IMG}ui/fonds/avenir.webp" alt="" decoding="async"><span class="lb-beta-tag wbc-o">BÊTA 2.0</span></a>${compteurBetaHtml()}
        <span class="lb-vedette-titre wbc-o">LE MONDE OUVERT</span>`
          : perso ? `<a class="lb-carte" href="#personnage" aria-label="Mon lutteur : ${echap(perso.nom)}">${pivot(faceCarte(avecIllustration(perso), niveauDe(perso.id), { mini: true, puissance: puissanceDe(perso, niveauDe(perso.id)) }), perso.id)}${rappelPerso ? '<span class="lb-pastille">!</span>' : ''}</a>
        <span class="lb-vedette-titre wbc-o">MON LUTTEUR</span>`
        : vedette ? `<a class="lb-carte" href="#collection" aria-label="Ta carte vedette : ${echap(vedette.def.nom)}">${pivot(faceCarte(avecIllustration(vedette.def), vedette.niveau, { mini: true, puissance: puissanceDe(vedette.def, vedette.niveau) }), vedette.def.id)}</a>
        <span class="lb-vedette-titre wbc-o">TA CARTE VEDETTE</span>` : ''}
      </div>
      ${jaugeRecompense()}
      <div class="lb-actions">
        ${boutonModes()}
        ${enPriseEnMain(c) // prise en main (06/12/2026) : LUTTER mène à la Carrière, l'objectif donné par Darius
          ? '<a class="lb-lutter" href="#arene"><span class="wbc-o">LUTTER</span><small>Carrière</small></a>'
          : '<a class="lb-lutter" href="#combat"><span class="wbc-o">LUTTER</span><small>Entraînement, en ligne…</small></a>'}
        <a class="lb-cote rouge${tournoisOk ? '' : ' verrouille'}" href="${tournoisOk ? '#tournois' : '#'}" aria-label="Tournois${tournoisOk ? '' : ' (pas encore ouvert)'}">${icone(tournoisOk ? 'tournois' : 'cadenas', 'lb-cote-ico')}<span class="wbc-o">Tournois</span></a>
      </div>
    </section>`;
}

// Accueil verrouillé (30/11/2026, demande de Corentin) : l'écran tient sur une hauteur de téléphone, sans
// défilement. Les messages qui s'affichaient sous l'image passent dans un seul bandeau en bas de
// l'accueil, le plus important d'abord : combat entre amis à reprendre, progression non chargée,
// récompenses à ouvrir, proposition de compte, « Déjà un compte ? ».
function bandeauAccueil(session: ReturnType<typeof sessionLigne>): string {
  const n = S.collection.aOuvrir.length;
  const choix = [
    session ? `<div class="reprise"><p>${echap(texteReprise(session, Date.now()))}.</p><button class="principal" data-reprendre>Reprendre</button><button class="lien" data-oublier>Quitter ce combat${abandonEnQuittant(session) ? ` (abandon : −${pertesClassement(false).abandon} points)` : ''}</button></div>` : '',
    compteActuel() && etatSynchro === 'echec' ? '<div class="bandeau-compte"><p><b>Ta progression n\'a pas pu être chargée.</b> Vérifie ta connexion internet.</p><div class="bc-boutons"><button class="principal" data-recharger-progression>Recharger ma progression</button></div></div>' : '',
    // Beaucoup de récompenses en attente : le bouton brille (06/12/2026).
    n ? `<a class="principal lien-bouton lb-a-ouvrir${recompensesBrillent(n) ? ' brille' : ''}" href="#recompenses">${icone('cadeau')} ${n} récompense${n > 1 ? 's' : ''} à ouvrir</a>` : '',
    // Prise en main finie (06/12/2026) : « Installer le jeu » tant qu'il n'est pas installé, sous les récompenses à ouvrir.
    S.collection.priseEnMain === 0 && !jeuInstalle() ? '<p class="lb-installer"><button class="secondaire" type="button" data-installer-accueil>Installer le jeu sur ton téléphone</button></p>' : '',
    bandeauCompte(),
    compteActuel() ? '' : `<p class="lb-deja-compte"><button class="lien" type="button" data-deja-compte>${icone('sauvegarde')} Déjà un compte ? Récupérer ma progression</button></p>`,
  ].find((x) => x);
  const dev = DEV ? '<p class="note mode-dev">🛠 Mode développeur (retirer : ajouter ?nodev à l\'adresse)</p>' : '';
  return choix || dev ? `<div class="accueil-bas">${dev}${choix ?? ''}</div>` : '';
}

let abimeeAnnoncee = false;
export function ecranMenu() {
  S.partie = null;
  void verifierMiseAJour(() => (S.mode === 'ligne' ? 'enLigne' : 'libre'));
  rafraichirEnAttente(); // fenêtre « Rafraîchir » restée en attente pendant un combat en ligne (étape 7)
  majPeriode(S.collection);
  recompenseClub();
  histoire({ type: 'etat' });
  quete({ type: 'etat' });
  const session = sessionLigne();
  app.innerHTML = `
    <main class="menu">
      ${heroLobby().replace('<div class="lb-haut lb-place" aria-hidden="true"></div>', `<div class="lb-haut lb-place" aria-hidden="true"></div>
      <button type="button" class="pt-retour-menu" data-menu-principal>${echap(R_.primeTime.textes.retourMenu)}<small>${echap(R_.primeTime.textes.cartes)}</small></button>`)}
      ${bandeauAccueil(session)}
    </main>`;
  // Les modes de cartes ne sont plus un menu (17/12/2026) : on revient au menu principal par sa seule porte.
  app.querySelector('[data-menu-principal]')?.addEventListener('click', () => ouvrirMenuPrincipal());
  app.querySelector('[data-modes]')?.addEventListener('click', () => fenetreModes());
  brancherPivot(app);
  // 0.70.0 : tuile ou mode qui vient de s'ouvrir → écran « Débloqué ! » (après les bulles et dialogues).
  setTimeout(() => { if (!enPriseEnMain(S.collection) && (location.hash === '' || location.hash === '#' || location.hash === '#menu')) annoncerDeblocages(); }, 700);
  // Administrateur : photos en attente signalées sur le rond « Modes ».
  if (adminConnu()) void lirePhotosEnAttente().then((l) => { photosEnAttente = l.length; const b = app.querySelector('[data-modes]'); if (l.length && b) b.insertAdjacentHTML('beforeend', `<span class="lb-pastille">${l.length}</span>`); }).catch(() => {});
  app.querySelector('[data-reprendre]')?.addEventListener('click', () => reprendreSession(ecranMenu)); // F4 bis (J3) : trop tard = abandon
  app.querySelector('[data-oublier]')?.addEventListener('click', () => {
    abandonSessionClassee(); // combat classé commencé : compté comme un abandon (faille T3)
    oublierSession();
    ecranMenu();
  });
  brancherBandeauCompte(app);
  app.querySelector('[data-recharger-progression]')?.addEventListener('click', () => void rechargerProgression());
  app.querySelector('[data-deja-compte]')?.addEventListener('click', () => fenetreCompte('', true));
  app.querySelector('[data-installer-accueil]')?.addEventListener('click', () => fenetreInstaller());
  // Bouton rond « Récompense du jour » (29/11/2026) : récupère directement la récompense.
  app.querySelector('[data-lobby-cadeau]')?.addEventListener('click', (ev) => {
    ev.preventDefault();
    if (recompenseDisponible(S.collection, jourDe())) reclamerQuotidien();
    else (ev.currentTarget as HTMLElement).closest('.lb-rond-boite')?.querySelector('.lb-legende')?.replaceChildren('Déjà reçue !');
  });
  app.querySelector('[data-lb-nouveautes]')?.addEventListener('click', () => fenetreNouveautes(NOUVEAUTES.slice(0, 3), 'Les dernières nouveautés'));
  app.querySelector('[data-lb-menu]')?.addEventListener('click', () => allerAuMenuPlus());
  window.scrollTo(0, 0);
  void verifierPortefeuille(); // achats et cadeaux crédités par le serveur (étape 8a)
  brancherBandeauEvenement(app);
  void verifierEvenements(); // événements cadeau : bannière et cadeau reçu une fois (01/12/2026)
  void verifierTournoiNoel(() => { if (['', '#', '#menu'].includes(location.hash) && !document.querySelector('.voile, .scene-dialogue')) ecranMenu(); }); // tournoi en ligne (03/12/2026)
  void publierProfilAmi(S.collection).catch(() => undefined); // « Voir le profil » des amis (04/12/2026)
  void verifierChampionnat(() => { if (['', '#', '#menu'].includes(location.hash) && !document.querySelector('.voile, .scene-dialogue')) ecranMenu(); }); // championnat par équipe (04/12/2026)
  suivreRetourEvenements(); // le jour a pu changer pendant la veille du téléphone (02/12/2026)
  // Style Noël offert à la carte Personnage (03/12/2026) : posé une fois pendant Noël, annoncé par Darius.
  if (offrirStylePersonnage(S.collection.stylesSerie, personnageComplet(S.collection.personnage), jourDe(), true)) sauver(S.collection);
  void publierMonPersonnage(S.collection); // ma carte Personnage dans la pioche de l'ordinateur en combat classé (02/12/2026)
  void majMaCarte(S.collection); // ma carte collectionnable, toujours à jour chez mes amis (04/12/2026)
  // Sauvegarde abîmée au lancement (29/11/2026) : une copie est gardée, on prévient le joueur une fois.
  if (sauvegardeAbimee && !abimeeAnnoncee) {
    abimeeAnnoncee = true;
    annoncer('Ta sauvegarde était abîmée', '#profil', compteActuel()
      ? 'Ta collection en ligne va être reprise. Touche ici pour voir ton compte.'
      : 'Une copie est gardée sur ce téléphone et reviendra dès que le problème sera corrigé. Signale-le-nous : « Mon profil », puis « Plus » et « Signaler un bug ».');
  } else if (sauvegardeReprise && !abimeeAnnoncee) {
    abimeeAnnoncee = true;
    annoncer('Ta collection est de retour !', '#collection', 'Ta sauvegarde abîmée a pu être reprise.');
  }
  // Carte d'un créateur dont le premier défi est réussi mais qui manque (02/12/2026) : dans la boîte.
  const rattrapees = rattraperCartesCreateurs(S.collection);
  if (rattrapees.length) {
    for (const r of rattrapees) mettreEnBoite(`Défi réussi : la carte de ${r.nom}`, 'evenement', [r.booster]);
    sauver(S.collection);
    annoncer(rattrapees.length > 1 ? `${rattrapees.length} cartes de créateurs t'attendent !` : `La carte de ${rattrapees[0].nom} t'attend !`, '#recompenses', 'Tu as réussi son premier défi : touche ici pour l\'ouvrir.');
  }
  // Prise en main d'un nouveau joueur (06/12/2026) : seulement l'objectif de Darius (scène h0), rien d'autre.
  if (enPriseEnMain(S.collection)) { if (demanderAccord()) return; if (S.collection.histoire.etape === 0) scenesAuto(); return; }
  // Fin de la prise en main : Darius conclut, puis le jeu propose de s'installer (une fois).
  if (finPriseEnMainAAnnoncer(S.collection)) {
    // Puis « Installer le jeu », et une seule proposition de compte (06/12/2026).
    montrerScene([CLE_FIN_PRISE_EN_MAIN], SCENE_FIN_PRISE_EN_MAIN, () => {
      if (jeuInstalle()) return proposerCompte();
      fenetreInstaller(true);
      void quandLibre().then((libre) => { if (libre && ['', '#', '#menu'].includes(location.hash)) proposerCompte(); });
    });
    return;
  }
  // Premier jour de jeu (06/12/2026) : une seule fenêtre par retour à l'accueil, la Communauté comprise.
  const premierJour = estPremierJour(S.collection, jourParis(Date.now()));
  // Communauté (02/12/2026) : juste après « Quoi de neuf » (attend que sa fenêtre soit fermée), une fois par jour.
  if (!premierJour) void montrerCommunaute();
  // Après une mise à jour, les nouveautés passent avant la scène de dialogue (montrée au retour au menu).
  if (montrerNouveautes()) return;
  if (montrerRetour()) return;
  // Le lendemain de son premier jour, une fois : Darius montre le cadeau du jour et les récompenses (06/12/2026).
  if (accueilLendemain()) return;
  if (proposerNotifications()) return; // après la 1re récompense du jour
  // Une fois : l'accord pour les statistiques anonymes.
  if (demanderAccord()) return;
  // Une fois : sa carte Personnage passe au style Noël (03/12/2026).
  if (annoncerStylePersonnage()) return;
  // On présente au joueur son objectif du moment (scène de dialogue pas encore vue).
  if (scenesAuto()) return;
  // Une fois : JARVIS se présente aux joueurs qui ne l'ont pas encore découvert (02/12/2026).
  if (presenterJarvis()) return;
  // Une fois, l'événement en cours (Noël, Nemea) s'il n'est pas encore allé le voir : avant la D1 et le pôle, car il
  // ne dure qu'un temps et rapporte des récompenses (06/12/2026).
  if (annonceEvenement() || annonceNemea() || annonceBeach()) return;
  // Une fois : la D1 par équipe (inscriptions ouvertes) et l'entraînement du pôle (04/12/2026).
  if (annoncerD1()) return;
  if (premierJour) return void montrerCommunaute(); // rien d'autre à montrer : la Communauté a sa place
  annoncerPole();
}

// Le lendemain du premier jour (Corentin, 06/12/2026, « le parcours du lendemain ») : une seule fenêtre de Darius,
// avant toutes les autres, qui mène au cadeau du jour (ou, s'il est déjà pris, aux récompenses à ouvrir).
function accueilLendemain(): boolean {
  const cadeau = recompenseDisponible(S.collection, jourDe());
  const n = S.collection.aOuvrir.length;
  if (!accueilLendemainAMontrer(S.collection, jourParis(Date.now()), cadeau, n) || S.tuto || S.mode === 'ligne') return false;
  if (document.querySelector('.voile, .scene-dialogue, .revelation')) return false; // une autre fenêtre : la prochaine fois
  S.collection.scenesVues.push(CLE_LENDEMAIN);
  sauver(S.collection);
  const f = ouvrirFenetre(`
    <h2>De retour sur le tapis !</h2>
    ${darius(texteAccueilLendemain(cadeau, n), 'content')}
    <div class="fin-boutons">${cadeau
      ? `<button class="principal" data-lendemain-cadeau>${icone('cadeau')} Prendre mon cadeau</button>${n ? '<a class="secondaire lien-bouton" href="#recompenses" data-fermer>Ouvrir mes récompenses</a>' : ''}`
      : `<a class="principal lien-bouton" href="#recompenses" data-fermer>${icone('cadeau')} Ouvrir mes récompenses</a>`}
      <button class="lien" data-fermer>Plus tard</button></div>`, true);
  f.querySelector('[data-lendemain-cadeau]')?.addEventListener('click', () => { fermerFenetre(); reclamerQuotidien(); });
  return true;
}

// Style Noël offert à la carte Personnage (Corentin, 03/12/2026) : une fenêtre de Darius dévoile la nouvelle
// carte, une seule fois ; « Sans style » (Mon lutteur ou fiche de la carte) rend l'ancienne version.
function annoncerStylePersonnage(): boolean {
  const st = S.collection.stylesSerie;
  if (!st.offertAAnnoncer || S.tuto || S.mode === 'ligne') return false;
  if (document.querySelector('.voile, .scene-dialogue, .revelation')) return false; // une autre fenêtre : la prochaine fois
  delete st.offertAAnnoncer;
  sauver(S.collection);
  const f = ouvrirFenetre(`
    <h2>Ta carte passe en mode Noël ! ❄</h2>
    ${darius('Surprise ! Pour Noël, ta carte Personnage reçoit le style Noël : neige qui tombe et badge du père Noël, offerts. Tu préfères l\'ancienne version ? Dans « Mon lutteur », choisis « Sans style » sous ta carte : tu pourras remettre le style Noël quand tu veux.', 'content')}
    <div class="fenetre-carte">${carteJoueur(trouverLutteur(ID_PERSONNAGE))}</div>
    <div class="fin-boutons"><a class="principal lien-bouton" href="#personnage" data-fermer-noel>Voir ma carte</a><button class="lien" data-fermer-noel>Super !</button></div>`);
  f.querySelectorAll('[data-fermer-noel]').forEach((b) => b.addEventListener('click', () => fermerFenetre()));
  return true;
}

// Annonce « JARVIS se présente » (Corentin, 02/12/2026) : une seule fois (« Plus tard » compris).
function presenterJarvis(): boolean {
  if (!annonceJarvisAMontrer(jarvisDecouvert(), S.collection.tutorielFini === true, S.collection.histoire?.etape ?? 0)) return false;
  if (document.querySelector('.voile, .scene-dialogue, .revelation')) return false; // une autre fenêtre est ouverte : la prochaine fois
  noterJarvisDecouvert();
  const f = ouvrirFenetre(`
    <h2>Voici JARVIS, ton assistant</h2>
    <div class="aj-jarvis"><img src="${poseJarvis('presente')}" alt="JARVIS" width="110" height="150">
      <p class="sp-bulle">${PRESENTATION_JARVIS.map((t) => `<span>${echap(t).replace(/ ([?!:;])/g, '&nbsp;$1')}</span>`).join('')}</p></div>
    <div class="fin-boutons"><button class="principal" data-decouvrir-jarvis>Découvrir JARVIS</button><button class="lien" data-fermer>Plus tard</button></div>`, true);
  f.querySelector('[data-decouvrir-jarvis]')!.addEventListener('click', () => { fermerFenetre(); location.hash = '#support'; });
  return true;
}
