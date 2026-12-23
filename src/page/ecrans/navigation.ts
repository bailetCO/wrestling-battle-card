import { ecranClassement } from './classement';
// Navigation entre les écrans (adresse après le #).

import { ecranLegal } from './legal';
import { ecranPass } from './pass';
import { sauver } from '../collection';
import { noterVisite } from '../menu';
import { ecranAccueil } from './accueil';
import { ecranAmis } from './amis';
import { ecranArene, ecranCombatMenu } from './carriere';
import { ecranMonClub, ecranSocial, quitterEchange } from './club';
import { ecranBoutique } from './boutique';
import { ecranLutteur } from './lutteur';
import { ecranLuttes } from './luttes';
import { ecranTapis } from './tapis-accueil';
import { choisirSerie, ecranCollection, ecranFusion } from './collection';
import { fermerFenetre } from './combat';
import { S, app } from './commun';
import { ECRANS_DU_COMBAT, oublierCombatFini } from '../retour-accueil';
import { arreterChrono } from './chrono';
import { doitChoisirDepart, ecranBienvenue, ecranInvitation, invitationOk } from './beta';
import { ecranHistoire, ecranQuetes, ecranRecompenses, ecranSaison } from './progression';
import { ecranTournois } from './tournois';
import { ecranTableau } from './tableau';
import { ecranProfil } from './profil';
import { ecranReglages } from './reglages';
import { ecranChallenges } from './createurs';
import { ecranRegles, ecranTutoriel } from './tutoriel';
import { ecranPhoto } from './photo';
import { doitCreerPersonnage, ecranCreationPersonnage, ecranPersonnage } from './personnage';
import { ecranClan } from './clan';
import { ecranSupport } from './support';
import { fondDe, poserFond } from '../fonds';
import { retenirSortie } from './quitter-combat';
import { ecranTournoiNoel } from './tournoi-noel';
import { ecranChampionnat } from './championnat';
import { ecranMonde, majAffichageMonde, mondeOuvert, quitterMondeSiBesoin, sortirDuMonde } from './monde';
import { ecranMenuPrincipal, ouvrirMenuPrincipal } from './menu-principal';
import { ecranAventure } from './aventure';
import { ecranEnLigne } from './en-ligne';
import { ecranPremierLancement } from './premier-lancement';
import { ecranHall, quitterHall } from './hall';
import { annoncerBeta2 } from './beta2';
import { REGLES, adresseDuRetour, baseApres, ouvertSansCartePersonnage, retourAuHall, type Base } from '../../moteur';
import { codeTapisValide } from '../tapis-fil';
import { depuisHall, oublierDepuisHall } from '../retour-hall';
import { adresseSansMesure, mesureDemandee } from '../perf-admin';
import { ouvrirTapisLibre } from './tapis-libre';
import { lienSalleEnAttente } from '../lien-salle';
import { finirOuverture } from '../accueil-unique';
import { accueilNouveauActif, lireOptionAccueil } from '../accueil-option';
import { lireOptionFil } from '../fil-option';
import { estRubrique } from '../../moteur/accueil-nouveau';
import { ecranRubrique } from './accueil-nouveau';
import { toutesLesAlertes } from './menu-principal';

// ---------- Navigation ----------

// La navigation unique (Corentin, 17/12/2026 ; plan : docs/monde-ouvert/plan-menu-principal.md § 6 ; règles :
// src/moteur/menu-principal.ts). `base` : l'écran où « Retour » ramène (le menu, le monde, le Hall ou les modes de
// cartes) ; `ouverture` : le premier passage, où « Retour » mène au menu principal (le menu d'abord, à chaque ouverture).
let base: Base = REGLES.primeTime.adresse;
let ouverture = true;

export function route() {
  lireOptionAccueil(); // ?accueil=nouveau ou ?accueil=ancien (lot A, 23/12/2026) : retenu sur l'appareil, retiré de l'adresse
  lireOptionFil(); // ?fil=firebase, relais ou non (WBC-RELAIS, 23/12/2026) : l'essai du fil du Tapis à deux, éteint par défaut
  setTimeout(majAffichageMonde, 0); // monde ouvert : fenêtre par-dessus le monde ou plein écran, une fois l'écran dessiné
  setTimeout(annoncerBeta2, 1200); // bêta 2.0 (13/12/2026) : le message du lancement, une fois, à un joueur existant
  if (retenirSortie()) return; // combat en cours : « Quitter le combat ? » (audit B5)
  fermerFenetre();
  // Combat lancé, carte pas encore choisie (01/12/2026) : on reste sur le choix (seul « Abandonner » fait sortir).
  if (S.engage) return S.engage.rendu();
  arreterChrono();
  // ?mesure (lot F2.2b, 22/12/2026) : la séquence de mesure de 90 s, sans compte ni menus ; seulement pour l'administrateur
  // ou sur l'adresse locale du Mac (src/page/perf-admin.ts). L'adresse devient #mesure, sans ?mesure (relecture du 22/12) : un
  // rechargement ne la relance pas, et les écrans qui rouvrent l'accueil quand l'adresse est vide ne ferment pas le tapis en
  // pleine mesure. « Quitter le tapis » ramène au menu principal par sa seule porte.
  if (mesureDemandee()) {
    history.replaceState(history.state, '', adresseSansMesure(location.href));
    return ouvrirTapisLibre('libre', undefined, ouvrirMenuPrincipal, undefined, { mesure: true });
  }
  const h = location.hash;
  if (!['', '#', '#menu', REGLES.primeTime.adresse].includes(h)) finirOuverture(); // WBC-10 : le joueur a quitté le menu
  quitterMondeSiBesoin(h); // monde ouvert : la 3D ne s'arrête que pour un combat, ou si le joueur n'y est pas entré
  if (doitChoisirDepart()) return ecranBienvenue(); // appareil neuf : nouveau joueur ou compte existant
  if (!invitationOk()) return ecranInvitation(); // bêta fermée
  if (!S.collection.coach || h === '#pseudo') return ecranAccueil();
  // Porte « Online » du Hall (14/12/2026) : sortir d'un mode en ligne ouvert depuis la porte ramène au Hall.
  if (h === '#hall') oublierDepuisHall();
  else if (retourAuHall(depuisHall(), h)) { oublierDepuisHall(); location.replace('#hall'); return; }
  // « Retour » (adresse vide) : la page d'avant ; à l'ouverture du jeu, le menu principal.
  const retour = adresseDuRetour(h, base, ouverture);
  ouverture = false;
  if (retour) { location.replace(retour); return; }
  // L'ancien accueil du jeu de cartes n'existe plus (17/12/2026, étape 2) : son adresse mène à l'écran Aventure.
  if (h === REGLES.primeTime.cartes) { location.replace(REGLES.primeTime.aventure.adresse); return; }
  base = baseApres(h, base);
  if (h !== '#hall') quitterHall(); // le Hall d'accueil s'efface dès qu'on demande une autre adresse
  if (h === '#hall' && mondeOuvert()) return ecranHall(); // Hall d'accueil (10/12/2026), avec le monde ouvert
  if (h === '#monde') return ecranMonde(); // monde ouvert, en construction (administrateur et aperçu d'essai)
  // Les écrans Prime Time (menu, Aventure, En ligne, premier lancement) passent avant la création de la carte Personnage :
  // elle vient avec le jeu de cartes, la première fois qu'on en ouvre un écran (Corentin, 17/12/2026, étape 4).
  // Le menu principal « Prime Time » : un seul écran, le monde s'arrête derrière (on retient où était le joueur).
  // WBC-08 : une invitation reçue par lien attend que le joueur arrive au menu (compte et premier lancement faits).
  if (h === REGLES.primeTime.adresse && lienSalleEnAttente()) { location.replace('#amis'); return; }
  if (h === REGLES.primeTime.adresse) { sortirDuMonde(); return ecranMenuPrincipal(); }
  if (h === REGLES.primeTime.aventure.adresse) { sortirDuMonde(); return ecranAventure(); } // l'écran Aventure (étape 2)
  if (h === REGLES.primeTime.enLigne.adresse) { sortirDuMonde(); return ecranEnLigne(); } // l'écran En ligne (étape 3)
  // Les rubriques du nouvel accueil (lot A, 23/12/2026) : seulement s'il est allumé sur cet appareil ; sinon, le menu principal.
  if (estRubrique(h)) {
    if (!accueilNouveauActif()) { location.replace(REGLES.primeTime.adresse); return; }
    sortirDuMonde(); return ecranRubrique(h, toutesLesAlertes());
  }
  if (h === REGLES.primeTime.premier.adresse) { sortirDuMonde(); return ecranPremierLancement(); } // premier lancement (étape 4)
  if (h === REGLES.primeTime.premier.modifier) { sortirDuMonde(); return ecranPremierLancement(true); } // la réponse, changée dans Réglages
  // L'écran Réglages en onglets (19/12/2026) : ouvert à tout moment, même avant la création de la carte Personnage.
  if (h === REGLES.primeTime.reglagesEcran.adresse) { sortirDuMonde(); return ecranReglages(); }
  // Carte Personnage : créée avec Darius avant le jeu de cartes (les anciens joueurs peuvent remettre à plus tard). WBC-09 : Mon
  // lutteur, le compte, Tapis Libre, Luttes du monde et l'invitation à une salle du tapis s'ouvrent sans elle.
  if (doitCreerPersonnage() && !S.tuto && S.mode !== 'ligne' && !ouvertSansCartePersonnage(h, codeTapisValide(lienSalleEnAttente() ?? ''))) {
    poserFond('carriere'); return ecranCreationPersonnage();
  }
  if (S.mode !== 'ligne' || h === '#amis') poserFond(fondDe(h)); // fond d'écran de la section (src/page/fonds.ts)
  if (noterVisite(S.collection, h)) sauver(S.collection); // la tuile ne porte plus « Nouveau »
  if (h === '#amis') { S.ordiEnLigne = false; return ecranAmis(); }
  if (S.mode === 'ligne') return; // un combat en ligne est en cours : on n'y touche pas
  if (h === '#collection' || h === '#galerie') return ecranCollection();
  if (h === '#collection-noel') { choisirSerie('noel'); return ecranCollection(); } // bouton de la quête de Noël (accueil)
  if (h === '#fusion') return ecranFusion();
  if (h === '#social') return ecranSocial();
  // Onglet Boutique : sa propre page depuis le 29/11/2026 (avant, une partie de Social).
  if (h === '#boutique') return ecranBoutique();
  if (h === REGLES.primeTime.lutteur.adresse) return ecranLutteur();
  if (h === REGLES.primeTime.luttes.adresse) return ecranLuttes();
  if (h === REGLES.primeTime.tapis.adresse) return ecranTapis();
  if (h === '#club') return ecranMonClub();
  if (h === '#histoire') return ecranHistoire();
  if (h === '#personnage') return ecranPersonnage();
  if (h === '#photo') return ecranPhoto();
  if (h === '#clan') return void ecranClan();
  if (h === '#saison') return ecranSaison();
  if (h === '#legal') return ecranLegal();
  if (h === '#pass') return ecranPass();
  if (h === '#quetes') return ecranQuetes();
  if (h === '#tableau') return ecranTableau();
  if (h === '#profil') return ecranProfil();
  if (h === '#support') return ecranSupport();
  if (h === '#challenges') return ecranChallenges();
  if (h === '#recompenses') return ecranRecompenses();
  if (h === '#tournois') return ecranTournois();
  if (h === '#tournoi-noel') return ecranTournoiNoel(); // Tournoi de Noël en ligne (03/12/2026)
  if (h === '#championnat') return ecranChampionnat(); // championnat entre joueurs (04/12/2026)
  if (h === '#classement') return ecranClassement();
  if (h === '#rapide') return ecranArene(true);
  quitterEchange();
  if (h === '#combat') return ecranCombatMenu();
  if (h === '#regles') return ecranRegles();
  if (h === '#tutoriel') return ecranTutoriel();
  if (h === '#arene') { S.defiChoisi = null; S.ordiEnLigne = false; return ecranArene(); }
  // Combat terminé mais plus à l'écran (ex. Pass ouvert depuis l'annonce de fin) : retour à l'accueil.
  if (oublierCombatFini(S.partie, !!app.querySelector(ECRANS_DU_COMBAT))) S.partie = null;
  // Adresse inconnue : la page d'avant (jamais elle-même : l'écran Aventure).
  if (!S.partie) { const cible = base === REGLES.primeTime.cartes ? REGLES.primeTime.aventure.adresse : base; if (cible !== h) location.replace(cible); else ecranAventure(); }
}
