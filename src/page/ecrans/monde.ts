// Écran du monde ouvert (#monde), en construction (Corentin, 07/12/2026). Réservé à l'administrateur dans le jeu, ouvert
// dans l'aperçu d'essai (canal « apercu », coupé du serveur). La 3D est dans src/monde/scene.ts : dans le jeu, construite
// à part (fichier monde.js) et chargée seulement à l'ouverture de cet écran ; dans l'aperçu, incluse dans la page.
//
// Refonte « tout dans le monde », étape A (07/12/2026) : le joueur ne quitte plus le monde.
// - Le monde vit dans sa propre couche, posée à côté de #app (les écrans du jeu réécrivent #app) : il reste affiché.
// - Devant un meuble, un panneau ou un personnage, la petite fenêtre apparaît toute seule à la place de la bulle
//   (Corentin, 07/12/2026) : nom, illustration, choix. Elle ne fige pas le personnage ; s'éloigner la retire.
// - Un choix affiche la section actuelle du jeu dans #app, présenté en fenêtre par-dessus le monde (classe
//   « monde-fenetre » sur la page), avec une barre (nom et croix). La croix, ou un bouton « Retour » de la section,
//   ramène au monde, au même endroit, sans rien recharger.
// - Une récompense (cadeau du jour, coffre) s'ouvre par-dessus le monde, qui reste visible derrière (Corentin,
//   08/12/2026) : le personnage est figé tant que le joueur ne l'a pas ouverte, puis il reprend la main.
// - Un combat prend tout l'écran (le monde s'arrête pour libérer la mémoire), puis on retrouve le monde.
// Les règles (quels choix, fenêtre ou plein écran) sont dans src/moteur/monde.ts ; les tailles dans REGLES.monde.fenetre.

import { estAdmin } from '../dev';
import { CAMERAS, FORMES, STYLES, reglagesMondeDefaut, type ReglagesMonde } from '../../moteur/camera-suivi';
import { REGLES, STANDS, victoiresMalik, estWeekend, fantomesDeLaSemaine, lundiDe, rattrapagesRestants, refusIle, semaineIle, positionANoter, positionNotee, reprise, escales, peutVoyager, texteCalendrier, arbitreRepondu, lecon, pageLecons, questionDuJour, recompenseArbitre, repondreArbitre, reponsesDuJour, serieArbitre, bateauPresent, dialogueForain, forainsAbsents, panneauStand, standIleDe, feliciterNations, nationsAFeliciter, pontLibre, gardienBattu, gardienDe, gardienSuivant, gardiensPartis, palierMalik, restantsMalik, noterRencontre, cadeauDu, lieuRemise, noterEloignement, noterMystere, perduDeVue, progresMystere, felicitationDue, oeufAPrevenir, oeufRange, oeufVisible, persosEnAttente, queteEnCours, queteProposee, queteReussie, rangerOeuf } from '../../moteur';
import { actionsProposees, nomAction } from '../../moteur/action-monde';
import { illustrationGeste, pictoGeste } from '../pictos-geste';
import { attentePhrase, choixDirect, combatLance, departDirect, dureeSemblant, suiteAction, type Suite } from '../../moteur/suite-action';
import { appuiBascule, themeFenetre, type ThemeFenetre, couleursBulle, couleursJoueur, dejaRencontre, nomEtRole, duoDe, lireAvatar, lireStyleBulles, humeurMontree, humeurDuTexte, type HumeurMonde, affichageMonde, alertesMonde, combatPassable, combatPropose, choixDe, choixDisponibles, piecesEnVol, type Batiment, type Choix } from '../../moteur/monde';
import { LIEUX } from '../../monde/lieux';
import { jourDe } from '../club';
import { NOUVEAUTES } from '../nouveautes';
import { accepterQueteMystere, majMystere, mystereDe, recevoirCadeau, recevoirFelicitation, recevoirRecompenseBunker, recevoirRecompenseMystere } from '../mystere';
import { sauver, type Booster } from '../collection';
import { gagnerObjet, nomObjet } from '../objets';
import { aProposer, cartesConnues, rangementNouvelles, rangerNouvelles } from '../sac';
import { recruter } from '../collection';
import { ajouterEquipe } from '../mon-equipe';
import { joindreObjets, ouvrirBooster } from '../collection';
import { fenetreSac } from './sac';
import { rangementAAnnoncer, rangementVu } from '../equipe-monde';
import { fenetreEquipeMondeTapis } from './equipe-monde';
import { annonceFaite, ficheMonLutteur, gagnerXp, niveauNouveau, prendreDernierGain, texteGain } from '../mon-lutteur';
import { fenetreMonLutteur } from './mon-lutteur';
import { trouverLutteur } from '../../moteur';
import { equipementsVides, equipementDuSkin, autresSkins, choisirSkin, finirQuete, possede, queteDisponible, quetesDisponibles, queteEquipement, skinChoisi, skinDe } from '../../moteur/equipements';
import { arriveeAuLancement, hallAJour, arriveeAventure, lieuPermis, AVENTURES, aventure, aventureSortie, etapesVisite, noterVisite } from '../../moteur';
import { guichetMetro, stationDeGare, texteTrajet, trajetPermis, visiterStation } from '../../moteur/metro';
import { MODES_TOUR, championArene, defiArene, monteeOuverte, texteArene, texteMonteeFermee, carnetChambre, chambreACacher, abandonnerTour, absenceMontee, defiTour, duelTourDisponible, habitantTour, habitantsTourACacher, resumeTour, texteHabitantTour, tourNeuve, type ModeTour } from '../../moteur';
const modeTour = (x: string | undefined): ModeTour | null => MODES_TOUR.find((m) => m === x) ?? null;
import { semaineDe } from '../../moteur';
import { echangeablesDuSac, progressionEchange, texteLudo, tuyauBrocanteur } from '../../moteur';
import { fenetreChoixLudo } from './ludo-choix';
import { objetRareEvenement } from '../objets-rares';
import { cachesACacher, echanger, estEtal, estObjetCache, etalDeLaSemaine, etalsACacher, idEtal, manqueAuSac, ramasserCache, texteBrocanteur } from '../../moteur';
import { objetGagneObjet } from '../objets';
import { anecdotePapa, cadeauPapa, ecouterPapa, majPapa, papaACacher, papaDemande, papaPresent, persosPapa } from '../../moteur';
import { cachettesACacher, iconeObjetCollection, nomObjetCollection, nouveauxObjetsCollection, queteMaman, ramasser, rendre, texteMaman, toutesLesCachettes } from '../../moteur';
import { revelerPaquet } from './fin';
import { dessinChemin, dessinClub } from './club-monde';
import { dessinQuetes } from './quetes-monde';
import { dessinPass, pagesDuChemin, type OngletPass } from './pass-monde';
import { blocCodeCreateur, brancherCodeCreateur } from './createurs';
import { chargerCartesAmis } from '../cartes-joueurs';
import { acheterPassPieces, aPrendre, reclamer } from '../pass';
import { paiementsFermes } from './achat';
import { changerQuete, destinationQuete, quetesNouvelles, quetesVues } from '../quetes';
import { quete as noterEtatQuetes } from './progression';
import { libererPlace, niveauClub } from '../collection';
import { recompenseClub } from './progression';
import { PRESENTOIRS, surAchatVehicule, preparerChoixClub, preparerChoixEquipe, type Achat, type ArticlePresentoir, type Presentoir } from './presentoirs';
import { dessinTapis } from './tapis-equipe';
import { brancherFiche, dessinFiche, type VoletFiche } from './fiche-monde';
import { changerEquipeActive, coachDe } from '../mon-equipe';
import { lireChampionnat } from '../championnat-en-ligne';
import { histoire } from './progression';
import { cartesParPage, glisserPresentoir, pageClasseur, pageDuRang, rangDepartPresentoir, tournerClasseur, vuePresentoir } from '../../moteur/presentoir';
import { versionApercu } from '../canal';
import { raccourciDarius } from '../../moteur/parachute';
import { partager, type Moment } from '../partage';
import { NOM_RARETE } from '../carte';
import { gradeDe, nbExemplaires, niveauCompte } from '../collection';
import { imageSkin, skinPorte, skinsProposes } from '../../moteur';
import { contexteSkins, habillerPourLeLieu, mettreSkin, modeleJoueurAuDepart, noterSceneSkins } from './skins';
import { LUTTEURS, NIVEAUX, niveauCarte, imageJoueur, lireTenues, porterTenue, tenuePortee, tenuesAnnoncees, astuceCommentateur, avisProposable, deposerAvis, estCommentateur, noterDiscussion, noterPartage, partagePropose, partageRecompense, refusAvis, remettreCarteAvis, validerAvis, type MomentFort } from '../../moteur';
import { objectifMonde } from '../coup-de-pouce';
import { gardiensDuPont, montreRecue, versCible, type FaitsMontre } from '../../moteur';
import { MOTS_MISSIONS, MOTS_MONTRE, basculerRubanMission, lireRubanMission, voirRubanMission, vueRubanMission, type RubanMission, missionPrincipale, pastillesMonde, secondairesDisponibles, secondairesSuivies, signesMissions, type FaitsMissions, aLeQuad, reglerGarage, garageDe, garageEssai, tousLesVehicules, vehiculesDebloques, parlerTraces, pasDe, vueTraces, epreuveCocoach, bunkerOuvertTraces, sbhFini, duelTraces, FIN_SBH, FIN_USA, type MissionFinie } from '../../moteur';
import { aliasTraces, appliquerTraces, avancerTracesCollection, faitsTraces, tracesDe } from '../traces';
import { jouerDialogueTraces } from './traces-monde';
import { brancherGestesMissions, brancherMissions, dessinMissions, type VueMissions } from './missions-monde';
import { majBoutonTrottinette, poserBoutonTrottinette, poserSurVehicule, repeindreTrottinette } from './trottinette';
import { avancerDefi, commencerDefi, progresDefi, QUETE_DEFI_SKATE, type DefiSkate, type FinDefi } from '../../moteur/defi-skate';
import { annoncerLieu, feter, rideau } from '../or-email';
import { phraseSuivante } from '../chargement';
import { annoncerMission, brancherMontre, entrerMontre, majRondMontre, ouvrirMontre, poserRondMontre, signalerFermeMontre, veillerMontre } from './montre';
import { scenesDuMoment } from './progression';
import { varianteScene } from '../dialogues';
import { nonLusDuHall } from './hall';
import { accesMonde, finAventure, finAventureSBH, majGuichets, mondeInvite } from './mondes';
import { cartesPossedees, fusionPrete } from '../collection';
import { contenuEquipeMonde, placesMonde } from '../equipe-monde';
import { fondDe } from '../fonds';
import { ECRANS_DU_COMBAT } from '../retour-accueil';
import { jouer, vibrer } from '../son';
import { fenetreNouveautes } from './beta';
import { choisirOngletObjets, modeNemea, ongletActif } from './boutique-objets';
import { marqueDuPerso, marqueDuStand, mentionPub, textePub, type MarquePartenaire } from '../stats-marques';
import { noterVisiteStand } from './stats';
import { S, app, echap, nouvelleGraine } from './commun';
import { passerCombatGagne } from './combat-passe';
// La collection dans le monde ouvert (10/12/2026) : Carnet des lutteurs, Album, avis de recherche, lutteurs du Club.
import { albumPourCarte, blocEnjeu, brancherCollectionMonde, montrerCarteGagnee, ouvrirAlbum, ouvrirAvis, ouvrirCarnet, ouvrirFicheCarnet, tropheeEnAttente } from './collection-monde';
import { lutteursDuClubVivant, noterObjetTrouve, noterParole } from '../carnet-monde';
import { avisACacher, avisPresent, clubVivantACacher, estAvis, indiceAvis, majAvis, nomAvis, persosClubVivant, phraseAuClub, rangClubVivant, refusAvisRecherche, type SourceCombat } from '../../moteur';
import { dessinerMiniCarte } from './mini-carte';
import { carteGrande } from './carte-monde';
import { aFaireCarte, ilesArchipel, lieuDeCarte, lireStyleCarte, styleCarteSuivant } from '../../moteur/carte-monde';
import { fenetreCompte } from './compte';
import { lancerDefiJour, resumeDefiJour } from './defi-jour';
import { ATOUTS_MOYENS, NIVEAUX_DUEL } from '../../moteur/duel-eclair';
import { phraseFin, primeNexus, promeneur, VISITE_NEXUS } from '../../moteur/nexus-pnj';
import { ouvrirDuelMonde } from './duel-monde';
import { niveauDuelMalik } from '../../moteur/malik';
import { duelMalikDuJour, ouvrirDuelMalik } from './malik-duel';
import { ouvrirTapisLibre } from './tapis-libre';
import { choisirParmi, creerHasard } from '../../moteur/hasard';
import { ouvrirDuelPlage, proposePlage } from './duel-plage';
import { lancerTour, lancerAreneQuartier, lancerDuelTour, lancerAvis, lancerFantomeIle, lancerGardien, lancerCoureur, lancerMalik, lancerRivalMonde, lancerToto, lancerCocoachBunker, relancerDuelTraces, styleCombatMonde } from './combat';
import { choixToto, estObjetPerduToto, estToto, majToto, nomAffaireToto, objetPerduToto, ramasserToto, suiteToto, texteToto, totoACacher, totoDefie, totoPresent } from '../../moteur/toto';
import { anecdote, anecdoteSuivante, bunkerACacher, indiceBunker, recompenseBunkerDue } from '../../moteur/corentin';
import { coureurPresent, coureursACacher, defiCoureur, estCoureur, ilesCoureur } from '../../moteur/coureur';
import { defiRival, estRival, majRival, nouveautes, rivalACacher, rivalPresent, texteRival } from '../../moteur/rival';
import { ouvrirTuto } from './tutos-courts';
import { fenetreChoixLutteur, lutteursAuChoix } from './choix-lutteur';
// Le joueur a-t-il le choix de son lutteur avant un combat du monde (Mon lutteur et l'équipe du monde) ?
const aLEquipe = (): boolean => lutteursAuChoix().length > 1;
import { NB_ETAPES, nationsBattues } from '../histoire';
import type { IdTuto } from '../tutos';
import { fenetreFusionObjets } from './fusion-objets';
import { fenetreNotifications } from './notifications';
import { fenetreInvitation } from './parrainage';
import { fenetreReglagesSon } from './reglages-son';
import { montrerHolo, oterHolo } from './holo-jarvis';
import { fermeElement, fermeEscale, fermePont, type Ferme } from '../../moteur/ferme';
import { arriveePont } from '../../moteur/destination-pont';
import { ouvrirSupport } from './support';
import { etatJoueur } from './coup-de-pouce';
import { icone } from './icones';
import { ouvrirRecompensesALaSuite } from './progression';
import { reclamerQuotidien } from './quotidien';
import { ouvrirFicheNexus } from './nexus-fiche';
import { ouvrirActionsRapides } from './nexus-rapide';
import { ouvrirDuelEclair } from './duel-eclair';
import { actionDuChoix, auNexus as lieuDuNexus, batimentDeSalle, noterRecent, salleNexus, type ActionNexus } from '../../moteur/nexus-interieurs';
import { estStandNexus } from '../../moteur/nexus';
import { lancerClasseDirect } from './amis';
import { ouvrirPause } from '../pause';
import { demanderSection } from './defiler';

interface Ou { lieu: string; x: number; z: number; depuis?: string }
interface Lance { rouler: (oui: boolean) => boolean; courir: (oui: boolean) => void; parachute: (oui: boolean, couleurs?: readonly [string, string] | null) => void; monterToit: () => boolean; refusPirogue: () => string | null; habiller: (modele: string) => void; modelesRanges: () => readonly string[]; holo: (e: HTMLElement | null, pres?: string | null) => void; regler: (r: ReglagesMonde) => void; arreter: () => void; placer: (x: number, z: number) => void; etat: () => Ou; figer: (oui: boolean) => void; ouvrir: (id: string) => Promise<{ x: number; y: number } | null>; refermer: () => void; voyager: (lieu: string, objet: string) => void; nommer: (id: string, nom: string) => void; feter: () => void; fleche: (oui: boolean) => void; guider: (id: string | null) => void; guide: () => string | null; alertes: (ids: string[]) => void; signes: (s: Record<string, 'principale' | 'secondaire' | 'rendre'>) => void; cacher: (ids: string[]) => void; jouerAction: (action: string, pnj: string, instant?: number, parle?: () => unknown) => Promise<boolean>; dire: (pnj: string, texte: string, ms: number, dessous?: boolean) => void; amener: (pnj: string, x: number, z: number) => void; faireSemblant: (pnj: string) => boolean; etatAction: () => { enCours: string | null } }
interface ModuleMonde { lancerMonde: (conteneur: HTMLElement, options?: { action?: (pnj: string | null) => void; devant?: (b: Batiment | null) => void; ouvrir?: (b: Batiment) => void; depart?: Ou | null; surLieu?: (nom: string, id: string) => void; ecrase?: () => void; ascenseur?: () => void; caches?: string[]; reglages?: ReglagesMonde; modeleJoueur?: (ranges: readonly string[]) => string }) => Lance }

const IMG = import.meta.env?.BASE_URL ?? './';
const DARIUS = `${IMG}personnages/darius/visage.webp`;
// Les créateurs qui incarnent un personnage du monde (Corentin, 08/12/2026) : leur visage, déjà dans le jeu.
const VISAGES: Record<string, string> = {
  facteur: 'resul/visage', 'forge-forgeron': 'tony/visage', 'vestiaire-gardien': 'eric/visage', 'boutique-objets': 'jo/classique/visage',
  'ecole-eric': 'eric/visage', 'ecole-tony': 'tony/visage', 'ecole-david': 'coachdavilutte/visage', 'ecole-resul': 'resul/visage', 'fantome-tengiz': 'tengiz/visage', 'route-cocoach': 'cocoach/visage', 'nations-cocoach': 'cocoach/visage', 'corentin-createur': 'cocoach/visage', 'bunker-coco': 'cocoach/visage', 'ny-cocoach': 'cocoach/visage', 'ny-rival': 'rival/visage',
  'evenement-jo': 'jo/noel/visage', 'sable-christophe': 'christophe/visage', 'evenement-marwan': 'marwan/visage', 'evenement-johnny': 'johnny/visage',
  'boutique-evenement': 'marwan/visage', 'boutique-evenement-2': 'johnny/visage', quentin: 'quentin/visage', 'club-malik': 'malik/visage',
  // Yalouz et Yanis n'ont pas de carte : leur visage est leur portrait « neutre ».
  'club-arbitre': 'arbitre-club/visage', 'competition-commentateur': 'commentateur/visage', 'lutteurs-commentateur': 'commentateur/visage',
  'montagne-yalouz': 'yalouz/expressions/neutre', 'montagne-yanis': 'yanis/expressions/neutre',
  // Enzo Varga, le Rival : un seul personnage, cinq emplacements.
  'rival-montagne': 'rival/visage', 'rival-competition': 'rival/visage', 'rival-sociale': 'rival/visage', 'rival-sable': 'rival/visage', 'rival-evenement': 'rival/visage',
};
// Les lutteurs du jeu qui gardent un pont : leur visage est celui de leur carte ; `qui` : le nom de leurs planches.
const VISAGES_LUTTEURS: Record<string, { visage: string; qui: string }> = {
  'fantome-afrique': { visage: 'lutteurs/afrique/afrique-4/visage', qui: 'bakary' }, 'fantome-ouzbekistan': { visage: 'lutteurs/ouzbekistan/ouzbekistan-3/visage', qui: 'jasur' },
  'fantome-kirghizistan': { visage: 'lutteurs/kirghizistan/kirghizistan-1/visage', qui: 'almaz' }, 'fantome-iran': { visage: 'lutteurs/iran/iran-2/visage', qui: 'kian' },
  'fantome-georgie': { visage: 'lutteurs/georgie/georgie-2/visage', qui: 'levan' },
};
const visageDe = (id: string) => (VISAGES[id] ? `${IMG}createurs/${VISAGES[id]}.webp` : VISAGES_LUTTEURS[id] ? `${IMG}${VISAGES_LUTTEURS[id].visage}.webp` : null);
// Le portrait de dialogue d'un visage : son illustration avec l'expression voulue, si ses planches sont dans le jeu.
function expressionDe(visage: string, humeur: HumeurMonde): string | null {
  const qui = quiParle(visage);
  const h = qui ? humeurMontree(qui, humeur) : null;
  return h ? `${IMG}createurs/${qui}/expressions/${h}.webp` : null;
}
// Qui parle, d'après son image (un créateur ou un personnage du jeu) : pour la couleur de sa bulle.
function quiParle(image: string | null | undefined): string | null {
  const lutteur = Object.values(VISAGES_LUTTEURS).find((v) => image?.includes(`${v.visage}.webp`));
  return lutteur?.qui ?? /(?:createurs|personnages)\/([a-z-]+)\//.exec(image ?? '')?.[1] ?? null;
}
const teinter = (e: HTMLElement, [fonce, clair, accent]: readonly [string, string, string]) => { e.style.setProperty('--b-fonce', fonce); e.style.setProperty('--b-clair', clair); e.style.setProperty('--b-accent', accent); };
let couche: HTMLElement | null = null; // la couche du monde, hors de #app
let enCours: Lance | null = null;
let minuteur = 0;
// Le joueur est entré dans le monde : depuis, les sections s'ouvrent en fenêtre et l'accueil ramène au monde.
let dedans = false;
// Où il était dans le monde (lieu et position), pour l'y remettre après un combat.
let memo: Ou | null = null;
let nomLieu = 'Monde ouvert';
let idLieu = 'ile';
let defiIle: number | null = null; // le fantôme de l'Île des Lutteurs dont le défi est affiché (son rang)
// Ce que montre la mini-carte : les endroits « à faire » du lieu, et les éléments cachés (mis à jour avec le monde).
let miniAFaire: ReadonlySet<string> = new Set(), miniCaches: ReadonlySet<string> = new Set();
let defiGardien: string | null = null; // le fantôme de pont dont le défi est affiché
let defiSkate: { e: DefiSkate; minuteur: number } | null = null; // le défi du skateur en cours (src/moteur/defi-skate.ts)
let devantMoi: Batiment | null = null; // l'élément devant lequel le joueur se tient (sa petite fenêtre est affichée)
// L'action de lutte du joueur (Corentin, 10/12/2026 ; règles : src/moteur/action-monde.ts) : le personnage à portée
// (son bouton est affiché), et combien de fois chacun l'a subie depuis que le joueur est dans ce lieu (ses phrases
// tournent, puis il se lasse). `combatAttendu` : le personnage dit sa phrase, son combat va se lancer.
let cibleAction: string | null = null;
const actionsSubies = new Map<string, number>();
let combatAttendu: ReturnType<typeof setTimeout> | null = null;
let ecartee: string | null = null; // sa petite fenêtre, fermée par la croix : elle revient quand on s'éloigne puis revient
let signature = ''; // ce que montre la petite fenêtre affichée (pour ne la redessiner que si elle change)
let petite: HTMLElement | null = null; // la petite fenêtre d'interaction (nom, illustration, choix)
let entete: HTMLElement | null = null; // la barre de la fenêtre d'une section (nom et croix)
let titreSection = 'Menus';
let relancerConseil: () => void = () => {};
let veilleMystere = 0, veilleMontre = 0;
// La montre connectée : le lieu où mène « Y aller » (la flèche est reposée à chaque changement de lieu, jusqu'à l'arrivée).
let cibleMontre: string | null = null;
// Le joueur avait-il déjà une place dans le monde avant de recevoir la montre ? (null : pas encore regardé)
let ancienMontre: boolean | null = null;

// Bêta 2.0 (Corentin, 13/12/2026) : le monde ouvert est ouvert à tous les joueurs (avant : administrateur et aperçu).
export const mondeOuvert = () => true;

// Un combat est à l'écran ou en cours (le tutoriel et les combats en ligne aussi) : il prend tout l'écran.
function enCombat(): boolean {
  const p = S.partie as { etat: { termine: unknown } } | null;
  const fini = !!p && !!p.etat.termine && !app.querySelector(ECRANS_DU_COMBAT);
  return (!!p && !fini) || S.mode === 'ligne' || !!S.engage || !!S.tuto || S.tapisLigne; // tapisLigne : salle chrono à deux (ecrans/tapis-ligne.ts)
}
const actif = () => dedans && mondeOuvert() && !!S.collection.coach;

// Retour dans le monde sur un pont, devant un fantôme pas encore battu (combat perdu ou quitté) : le joueur repart du
// début du pont, sinon le défi se relancerait aussitôt.
function retourSurPont(ou: Ou | null): Ou | null {
  const lieu = ou && LIEUX[ou.lieu];
  if (!ou || !lieu || lieu.decor !== 'pont') return ou;
  const g = gardienSuivant(S.collection.ponts, lieu.id), b = g && lieu.objets.find((o) => o.id === g.perso);
  const pres = !!b && Math.hypot(ou.x - b.porte.x, ou.z - b.porte.z) <= REGLES.monde.distancePorte + 1;
  return pres ? { lieu: lieu.id, x: lieu.depart.x, z: lieu.depart.z, depuis: ou.depuis } : ou;
}

// La Maman de Coco (règles : src/moteur/maman-coco.ts) : sa quête du jour, tirée une fois par jour parmi les cachettes
// des lieux ouverts au joueur (l'île principale et ses maisons, les îles dont le pont est libre).
// Un lieu ouvert au joueur : l'île principale et ses maisons, les îles dont le pont est libre.
function lieuOuvert(): (lieu: string) => boolean {
  const ouvertes = new Set(escales(S.collection.ponts, bateauPresent(standsOuverts()) || versionApercu).filter((x) => x.etat === 'ouverte').map((x) => x.escale.lieu));
  return (lieu: string) => lieu === 'ile' || LIEUX[lieu]?.dehors?.lieu === 'ile' || ouvertes.has(lieu);
}
function mamanDuJour() {
  const m = queteMaman(S.collection.mamanCoco, jourDe(), lieuOuvert());
  if (m !== S.collection.mamanCoco) { S.collection.mamanCoco = m; sauver(S.collection); }
  return m;
}
const sacCollection = () => S.collection.objetsCollection ?? nouveauxObjetsCollection();
const CACHETTES = new Set(toutesLesCachettes().map((x) => x.id));

// Les éléments du monde à ne pas montrer : fantômes battus, forains absents, bateau des événements reparti.
/** Le sac de Cocoach (mission 5) ne se montre que pendant que le joueur le cherche. */
const traceVisible = () => { const p = pasDe(S.collection.traces); return p?.type === 'faire' && p.tache.type === 'toucher' && p.tache.id === REGLES.traces.trace.id; };
/** Le personnage qu'attend la mission de Saint-Barth en cours n'est jamais caché (le Papa de Coco dans sa maison…). */
const attenduParMission = () => { const p = pasDe(S.collection.traces); return p?.type === 'parler' ? p.perso : p?.type === 'faire' && p.tache.type === 'duel' ? p.cible : null; };
/** Les personnages des USA qui n'apparaissent que pendant leur mission (Enzo, Cocoach à New York). */
const persosUsaACacher = (): string[] => REGLES.traces.persosUsa.filter((q) => q.mission).map((q) => q.id);
function aCacher(): string[] {
  const ouverts = standsOuverts();
  // Le Rival : du nouveau (île ouverte, événement qui démarre) ? Il se déplace devant la dernière nouveauté.
  const rival = majRival(S.collection.rivalMonde, nouveautes(S.collection.ponts, ouverts.filter((e) => e !== 'nemea-edition'))); // l'édition limitée n'est pas un événement qui démarre
  if (rival !== S.collection.rivalMonde) { S.collection.rivalMonde = rival; sauver(S.collection); }
  // Le Papa de Coco : une carrière ou une saison de plus ? Il vient attendre sur l'île où se trouve le joueur.
  const papa = majPapa(S.collection.papaCoco, S.collection.carrieres, S.collection.saison.terminees, LIEUX[idLieu]?.dehors?.lieu ?? idLieu);
  if (papa !== S.collection.papaCoco) { S.collection.papaCoco = papa; sauver(S.collection); }
  // Toto : une nouvelle semaine ? Il se cache sur l'île de la semaine (une île ouverte au joueur).
  const toto = majToto(S.collection.toto, jourDe(), lieuOuvert());
  if (toto !== S.collection.toto) { S.collection.toto = toto; sauver(S.collection); }
  // L'avis de recherche : une nouvelle semaine ? Un autre lutteur se cache sur une île ouverte au joueur.
  const avis = majAvis(S.collection.avis, jourDe(), lieuOuvert(), REGLES.voyage.escales.filter((e) => 'pont' in e && !!e.pont && pontLibre(S.collection.ponts, e.pont)).length);
  if (avis !== S.collection.avis) { S.collection.avis = avis; sauver(S.collection); }
  return [...habitantsTourACacher(lieuPermis('newyork')), ...chambreACacher(S.collection.tour), ...avisACacher(S.collection.avis), ...clubVivantACacher(lutteursDuClubVivant(S.collection).length), ...totoACacher(S.collection.toto), ...papaACacher(S.collection.papaCoco), ...rivalACacher(S.collection.rivalMonde), ...coureursACacher(S.collection.coureur), ...bunkerACacher(etapeBunker()), ...persosUsaACacher(), ...(traceVisible() ? [] : [REGLES.traces.trace.id]), ...cachettesACacher(mamanDuJour()), ...cachesACacher(S.collection.objetsCollection, semaineDe(jourDe())), ...etalsACacher(jourDe(), lieuOuvert()), ...(pontLibre(S.collection.ponts, 'pont-sociale') ? ['vestiaire-casier-iles'] : []), ...gardiensPartis(S.collection.ponts), ...(pontLibre(S.collection.ponts, 'pont-nations') ? [] : [REGLES.routeNations.perso]),
    ...forainsAbsents(ouverts), ...(bateauPresent(ouverts) || versionApercu ? [] : ['port-bateau'])].filter((id) => id !== attenduParMission());
}

// Sauvegarde automatique de la position (Corentin, 08/12/2026 ; règles : src/moteur/position.ts). `montrer` : le
// petit signal « Position sauvegardée » prévient le joueur.
let veillePosition = 0, minuteurIndice = 0;
function noterPosition(montrer = false): void {
  if (!enCours) return;
  const ici = enCours.etat();
  if (lieuDuNexus(ici.lieu)) return; // le Nexus (et ses salles) n'est pas une place où reprendre le jeu : on y revient par la porte Online
  if (!positionANoter(S.collection.position, ici)) return;
  S.collection.position = positionNotee(ici);
  sauver(S.collection);
  const e = montrer ? couche?.querySelector<HTMLElement>('.monde-sauve') : null;
  if (!e) return;
  e.hidden = false;
  clearTimeout(minuteurIndice);
  minuteurIndice = window.setTimeout(() => { e.hidden = true; }, REGLES.monde.position.indiceMs);
}
// Le joueur quitte le jeu (autre application, écran éteint, onglet fermé) : on note où il est.
// Aperçu seulement : le robot d'essai (`__robot`) modifie la sauvegarde fictive puis recharge la page ; ce rechargement
// ne doit pas réécrire par-dessus. Un départ simulé par l'essai (événement non « trusted ») est, lui, bien noté.
const quitter = (e: Event) => { if (versionApercu && e.isTrusted && (window as unknown as { __robot?: boolean }).__robot) return; noterPosition(); };
document.addEventListener('visibilitychange', (e) => { if (document.visibilityState === 'hidden') quitter(e); });
window.addEventListener('pagehide', quitter);

// La 3D s'arrête et sa couche disparaît (mémoire du téléphone libérée) ; on retient où était le joueur.
export function arreterMonde() {
  noterPosition();
  if (enCours) memo = enCours.etat();
  if (defiSkate) { clearInterval(defiSkate.minuteur); defiSkate = null; }
  oterHolo(); enCours?.arreter();
  enCours = null; noterSceneSkins(null);
  clearTimeout(minuteur);
  petite = null;
  signature = '';
  devantMoi = null;
  cibleAction = null;
  couche?.remove();
  couche = null;
  entete?.remove();
  entete = null;
  document.body.classList.remove('dans-monde', 'monde-fenetre');
}

// La Pause du monde (aventure et Nexus) : ses réglages propres sont la caméra, la forme et le style du monde.
function pauseDuMonde() {
  const ici = enCours?.etat().lieu ?? idLieu;
  return {
    mode: lieuDuNexus(ici) ? 'Nexus WBC' : 'Aventure',
    reglages: [
      { nom: 'Caméra', faire: () => agir({ nom: '', action: 'vue', arg: 'camera' }, '') },
      { nom: 'Forme et style du monde', faire: () => agir({ nom: '', action: 'vue', arg: 'monde' }, '') },
    ],
  };
}
/** « Reprendre l'aventure » (menu principal) : là où il était dans l'aventure, jamais dans le Nexus (on y va par « En ligne »). */
export function reprendreAventure(): void {
  if (memo && lieuDuNexus(memo.lieu)) memo = null;
  location.hash = '#monde';
}
/** Le joueur quitte le monde pour le menu principal : la 3D s'arrête, on retient où il était (« Reprendre » l'y ramène). */
export function sortirDuMonde(): void {
  oterPetite();
  arreterMonde();
  dedans = false;
}

// À chaque changement d'adresse : le monde ne s'arrête que si le joueur n'y est pas entré, ou pour un combat.
export function quitterMondeSiBesoin(h: string) {
  if (!actif() || affichageMonde(h, enCombat()) === 'plein') arreterMonde();
}

function chargerModule(): Promise<ModuleMonde> {
  // En développement et dans l'aperçu : le fichier source (inclus dans la page) ; en ligne : monde.js, publié à côté.
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleMonde>;
}

// ---------- La petite fenêtre d'interaction ----------

// `modale` : ouverte par un appui (conseil de Darius, objectif) : elle fige le personnage et se ferme par la croix ou
// en touchant à côté. Sinon elle accompagne le joueur devant un élément, sans rien bloquer.
// `forcee` : une fenêtre qu'on ne peut pas fermer (le défi d'un fantôme de pont) : ni croix, ni appui à côté.
// `humeur` : l'expression du portrait, quand elle ne se déduit pas de la phrase (humeurDuTexte).
interface Petite { pub?: MarquePartenaire | null; theme?: ThemeFenetre | null; nom: string; image?: string | null; portrait?: boolean; visage?: string | null; visage2?: string | null; noms?: [string, string]; humeur?: HumeurMonde; texte?: string; choix: Choix[]; modale?: boolean; forcee?: boolean; enjeu?: { carte: string; source: SourceCombat } }
let petiteModale = false;

// Le personnage dont le rôle est présenté en ce moment : sa bulle garde l'onglet tant qu'on ne parle pas à un autre.
let rolePresente: string | null = null;
// Le métro de New York (règles : src/moteur/metro.ts). En descendant dans une gare, sa station entre au plan du joueur.
let metroNouvelle: string | null = null; // la station qui vient d'entrer au plan : la contrôleuse le dit une fois
function entrerGare(lieu: string) {
  const id = stationDeGare(lieu);
  if (!id) return;
  const r = visiterStation(S.collection.metro, id);
  if (r.nouvelle) { S.collection.metro = r.etat; sauver(S.collection); metroNouvelle = id; }
}
/** La contrôleuse : sa phrase, la roulette des stations (on la fait tourner du doigt) et un seul bouton, « Y aller ». */
function guichetDuMetro(nom: string) {
  const ici = stationDeGare(idLieu), X = REGLES.monde.newYork.metro.textes;
  if (!ici) return;
  const g = guichetMetro(S.collection.metro, ici, metroNouvelle === ici);
  metroNouvelle = null;
  const aller: Choix = { nom: X.aller, action: 'metro', arg: g.choisie ?? undefined };
  ouvrirPetite({ nom, texte: g.texte, choix: g.choisie ? [aller] : [] });
  const liste = petite?.querySelector<HTMLElement>('.mc-choix'), bouton = liste?.querySelector('button');
  if (!g.choisie || !liste || !bouton || petite?.querySelector('.metro-roulette')) return;
  const roue = document.createElement('div');
  roue.className = 'metro-roulette';
  roue.setAttribute('role', 'listbox'); roue.setAttribute('aria-label', 'Choisir la station');
  for (const c of g.roulette) {
    const cran = document.createElement('div');
    cran.className = `metro-cran${c.ouverte && !c.ici ? '' : ' ferme'}`;
    cran.dataset.station = c.id;
    const n = document.createElement('b'); n.textContent = String(c.numero);
    const t = document.createElement('span'); t.textContent = c.nom.replace(/^Station /, '');
    const note = document.createElement('i'); note.textContent = c.ici ? X.ici : c.ouverte ? '' : `🔒 ${X.fermee}`;
    cran.append(n, t, note);
    cran.addEventListener('click', () => cran.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    roue.append(cran);
  }
  liste.before(roue);
  // Le cran du milieu est la station choisie : le bouton la nomme ; une station fermée (ou celle où l'on est) le grise.
  const choisir = () => {
    const m = roue.getBoundingClientRect(), milieu = m.top + m.height / 2;
    const crans = [...roue.querySelectorAll<HTMLElement>('.metro-cran')];
    const pres = crans.reduce((a, c) => { const r = c.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - milieu) < Math.abs(a.getBoundingClientRect().top + a.getBoundingClientRect().height / 2 - milieu) ? c : a; }, crans[0]);
    for (const c of crans) c.classList.toggle('choisi', c === pres);
    const cran = g.roulette.find((c) => c.id === pres.dataset.station);
    const ok = !!cran && cran.ouverte && !cran.ici;
    aller.arg = ok ? cran.id : undefined;
    bouton.disabled = !ok;
    bouton.textContent = ok ? `${X.aller} · ${cran.nom.replace(/^Station /, '')}` : cran?.ici ? X.ici : X.fermee;
  };
  roue.addEventListener('scroll', choisir, { passive: true });
  const depart = roue.querySelector<HTMLElement>(`[data-station="${g.choisie}"]`);
  const caler = () => { if (depart) roue.scrollTop = depart.offsetTop - (roue.clientHeight - depart.offsetHeight) / 2; choisir(); };
  caler(); requestAnimationFrame(caler);
}
/** Le trajet : les commandes figées, un écran noir « Prochain arrêt », puis on ressort devant l'escalier de la station. */
// Le voyage déguisé (audit 11B, Corentin, 13/12/2026) : en prenant le bateau, la navette quitte le ponton sur une
// grande illustration, le nom de l'île d'arrivée sur le ruban, une astuce de Darius dessous (les phrases des écrans de
// chargement, jamais deux fois la même). Le lieu se charge derrière ; un appui raccourcit le voyage.
let voyageEnCours: HTMLElement | null = null;
function voyageDeguise(lieu: string, partir: () => void) {
  const V = REGLES.orEmail.voyage;
  if (!couche || voyageEnCours) { partir(); return; }
  const ecran = document.createElement('div');
  ecran.className = 'oe-voyage';
  ecran.setAttribute('role', 'status');
  ecran.style.setProperty('--oe-duree', `${V.dureeMs}ms`);
  const astuce = phraseSuivante(), cap = V.cap.replace('{lieu}', LIEUX[lieu]?.nom ?? '');
  ecran.innerHTML = `<div class="ov-image" aria-hidden="true"></div>
    <p class="ov-cap"><span class="oe-ruban" style="--n: ${cap.length}">${echap(cap)}</span></p>
    ${astuce ? `<div class="ov-astuce"><img src="${DARIUS}" alt=""><p><b>${V.astuce}</b>${echap(astuce)}</p></div>` : ''}`;
  couche.append(ecran);
  voyageEnCours = ecran;
  enCours?.figer(true);
  jouer('pop');
  let parti = false, minuteur = 0;
  const depart = () => { if (parti) return; parti = true; enCours?.figer(false); partir(); };
  const finir = () => {
    depart();
    clearTimeout(minuteur);
    ecran.style.setProperty('--oe-sortie', `${V.sortieMs}ms`); ecran.classList.add('ov-fin');
    window.setTimeout(() => { ecran.remove(); if (voyageEnCours === ecran) voyageEnCours = null; }, V.sortieMs);
  };
  window.setTimeout(depart, V.dureeMs * V.partirA);
  minuteur = window.setTimeout(finir, V.dureeMs);
  ecran.addEventListener('click', finir, { once: true });
}
function trajetMetro(vers: string) {
  if (!couche) return;
  const ecran = document.createElement('div');
  ecran.className = 'metro-trajet';
  const ligne = document.createElement('small'); ligne.textContent = REGLES.monde.newYork.metro.enseigne;
  const t = document.createElement('p'); t.textContent = texteTrajet(vers);
  ecran.append(ligne, t);
  couche.append(ecran);
  enCours?.figer(true); jouer('pop');
  setTimeout(() => { enCours?.figer(false); enCours?.voyager('newyork', vers); }, REGLES.monde.newYork.metro.trajet * 0.6);
  setTimeout(() => ecran.remove(), REGLES.monde.newYork.metro.trajet);
}

function oterPetite() {
  petite?.remove();
  petite = null;
  signature = '';
}

function fermerPetite() {
  if (!petite) return;
  if (carteProposee) { connues.add(carteProposee); carteProposee = null; } // la croix sur « Nouvelle carte » vaut « Plus tard »
  if (cartesProposees.length) { for (const id of cartesProposees) connues.add(id); cartesProposees = []; }
  const modale = petiteModale;
  if (!modale && devantMoi) ecartee = devantMoi.id;
  oterPetite();
  if (modale && location.hash === '#monde') { enCours?.figer(false); relancerConseil(); }
  if (tropheeEnAttente() && location.hash === '#monde') montrerCarteGagnee(); // la carte gagnée se montre après « Combat passé »
}

// La petite croix d'une fenêtre qui propose un combat (Corentin, 09/12/2026) : le combat n'est pas lancé. Devant un
// fantôme de pont, le joueur repart du début du pont : il n'avance pas tant qu'il ne s'est pas battu.
function refuserCombat() {
  const ou = enCours?.etat() ?? null, retour = retourSurPont(ou);
  fermerPetite();
  if (ou && retour && (retour.x !== ou.x || retour.z !== ou.z)) enCours?.placer(retour.x, retour.z);
}
// Aperçu d'essai seulement : le combat est passé comme s'il était gagné (mêmes récompenses), sans le jouer.
function passerCombat(combat: Parameters<typeof passerCombatGagne>[0]) {
  if (!versionApercu) return;
  const texte = passerCombatGagne(combat, { gardien: defiGardien, ile: defiIle });
  fermerPetite();
  if (!texte) return;
  rafraichirMonde();
  ouvrirPetite({ nom: 'Combat passé', texte, choix: [], modale: true });
}

// Un choix : sa section s'ouvre dans la fenêtre, sous le nom du lieu.
let partieVoulue: string | null = null; // la partie de la section à montrer d'abord (le rayon d'un marchand)
function ouvrirSection(titre: string, ecran: string, partie: string | null = null) {
  partieVoulue = partie;
  titreSection = titre;
  oterPetite();
  rideau(() => { location.hash = ecran; }); // le rideau doré (audit 11A) : la section s'ouvre derrière
}
// Le Hall d'accueil (Corentin, 10/12/2026 ; écran : hall.ts, règles : src/moteur/hall.ts).
// Le joueur embarque au guichet : il apparaît sur l'Île principale, à côté de l'avion (la piste).
// `aventure` : celle du guichet (USA Adventure : l'héliport de New York) ; sans elle, la piste de l'Île principale.
export function arriverParLaPiste(aventure?: string): void {
  const p = (aventure && arriveeAventure(aventure)) || { lieu: 'ile', ...REGLES.hall.piste.arrivee };
  memo = { lieu: p.lieu, x: p.x, z: p.z };
  dedans = true;
  location.hash = '#monde';
}
// La porte Online du Hall (16/12/2026) : le joueur arrive dans le Nexus WBC, devant la porte du Hall.
export function arriverAuNexus(): void {
  const N = REGLES.hall.online.nexus;
  memo = { lieu: N.lieu, x: N.arrivee.x, z: N.arrivee.z };
  dedans = true;
  location.hash = '#monde';
}
// Dans le Nexus : le bouton « Hall » en haut, et pas de carte de voyage rapide (on en sort par la porte du Hall).
function auNexus(c: HTMLElement, lieu: string): void {
  const ici = lieuDuNexus(lieu); // la place et les salles de ses bâtiments
  c.classList.toggle('monde-au-nexus', ici);
  if (lieu !== REGLES.hall.online.nexus.lieu) barreDarius([]); // la visite de Darius s'arrête si l'on quitte la place
  const h = c.querySelector<HTMLElement>('[data-nexus-hall]');
  if (h) h.hidden = !ici;
}
// La fiche d'un stand du Nexus (src/page/ecrans/nexus-fiche.ts) : elle tient la place de la petite fenêtre.
function fenetreNexus(b: Batiment): boolean {
  if (!estStandNexus(b.id) || !couche) return false;
  oterPetite();
  clearTimeout(minuteur);
  enCours?.figer(true);
  petiteModale = true;
  signature = `nexus:${b.id}`;
  petite = ouvrirFicheNexus(couche, b.id, {
    son: (q) => jouer(q),
    fermer: () => fermerPetite(),
    admin: estAdmin() || versionApercu, // les modes réservés (Tapis Libre) : l'administrateur et l'aperçu d'essai
    lancer: (l) => {
      petite = null; signature = '';
      if (l.lance === 'duelEclair') return duelDepuisNexus(b); // le duel éclair en ligne (src/page/ecrans/duel-eclair.ts)
      if (l.lance === 'duelPlage') return ouvrirDuelPlage(choisirParmi(creerHasard(nouvelleGraine()), Object.keys(REGLES.combat3d.duel.plageMonde))); // un des personnages du sable
      if (l.lance === 'duelMalik') return malikDepuisNexus(b);
      if (l.lance === 'tapisLibre') return ouvrirTapisLibre(l.arg === 'folk' ? 'folk' : 'libre'); // src/page/ecrans/tapis-libre.ts
      if (l.direct) lancerClasseDirect();
      ouvrirSection(l.titre, l.ecran);
    },
  });
  return true;
}
// Les bâtiments du Nexus (17/12/2026, src/moteur/nexus-interieurs.ts) : une action servie dans un bâtiment (meuble de sa
// salle ou action rapide) est notée, pour revenir dans ses actions rapides.
function noterNexus(batiment: string | null, c: Choix): void {
  const a = batiment ? actionDuChoix(batiment, c) : null;
  if (!batiment || !a) return;
  S.collection.nexusRecents = noterRecent(S.collection.nexusRecents, batiment, a.id, Date.now());
  sauver(S.collection);
}
const choixNexus = (a: ActionNexus): Choix => (a.ecran ? { nom: a.nom, ecran: a.ecran } : { nom: a.nom, action: a.action as Choix['action'], ...(a.arg ? { arg: a.arg } : {}) });
const batimentNexus = (id: string) => LIEUX[REGLES.hall.online.nexus.lieu]?.objets.find((o) => o.id === id);
/** Les actions rapides d'un bâtiment du Nexus (src/page/ecrans/nexus-rapide.ts) : elles tiennent la place de la petite fenêtre. */
function fenetreRapideNexus(id: string): void {
  const b = batimentNexus(id), M = REGLES.hall.online.nexus.interieurs.mots;
  if (!b || !couche || !salleNexus(id)) return;
  oterPetite();
  clearTimeout(minuteur);
  enCours?.figer(true);
  petiteModale = true;
  signature = `nexus-rapide:${id}`;
  petite = ouvrirActionsRapides(couche, id, b.nom, S.collection.nexusRecents, id === REGLES.hall.online.nexus.club.id ? M.descendre : M.entrer, {
    son: (q) => jouer(q),
    fermer: () => fermerPetite(),
    agir: (a) => { petite = null; signature = ''; const c = choixNexus(a); noterNexus(id, c); agir(c, a.nom); },
    entrer: () => { petite = null; signature = ''; entrerNexus(id); },
  });
}
// Darius présente le Nexus (17/12/2026) : à la première arrivée, il accueille le joueur et propose sa visite (une seule fois ;
// ensuite, on lui parle près du socle). La visite pose le joueur à chaque arrêt (REGLES.hall.online.nexus.darius).
function accueilNexus(lieu: string): void {
  if (lieu !== REGLES.hall.online.nexus.lieu || S.collection.nexusAccueil || !enCours) return;
  S.collection.nexusAccueil = true; sauver(S.collection);
  const D = REGLES.hall.online.nexus.darius, A = REGLES.hall.online.nexus.arrivee;
  enCours.amener(D.id, A.x + D.pres.dx, A.z + D.pres.dz); // il vient se placer devant le joueur, sur la place
  enCours.dire(D.id, D.texte, D.bulleMs, true);
  barreDarius([{ nom: D.boutons.visiter, fait: () => etapeNexus(0) }, { nom: D.boutons.plusTard, fait: () => etapeNexus(-1) }]);
}
/** Les boutons sous la bulle de Darius (sa visite du Nexus) : une petite barre Minuit Doré en bas de l'écran (nexus.css). */
let barreVisite: HTMLElement | null = null;
function barreDarius(boutons: { nom: string; fait: () => void }[]): void {
  barreVisite?.remove(); barreVisite = null;
  // Pendant la visite, les autres boutons de l'écran sont cachés (rien ne couvre la bulle de Darius) ; ils reviennent à la fin.
  couche?.classList.toggle('monde-visite', boutons.length > 0);
  document.body.classList.toggle('nexus-visite', boutons.length > 0);
  if (!couche || !boutons.length) return;
  const b = document.createElement('div');
  b.className = 'nx-darius'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Visite de Darius');
  boutons.forEach((x, i) => {
    const e = document.createElement('button'); e.type = 'button'; e.textContent = x.nom; e.className = i === 0 ? 'nx-darius-oui' : 'nx-darius-non';
    e.addEventListener('click', () => { jouer('clic'); x.fait(); });
    b.append(e);
  });
  couche.append(b); barreVisite = b;
}
function etapeNexus(i: number): void {
  const D = REGLES.hall.online.nexus.darius, e = Number.isInteger(i) ? VISITE_NEXUS[i] : undefined;
  oterPetite();
  if (!e) { // fin de la visite (ou « Plus tard ») : Darius retourne près du socle
    barreDarius([]); enCours?.dire(D.id, '', 1); enCours?.amener(D.id, D.x, D.z); enCours?.figer(false);
    return;
  }
  enCours?.figer(true);
  enCours?.placer(e.x, e.z);
  enCours?.amener(D.id, e.x + D.pres.dx, e.z + D.pres.dz);
  enCours?.dire(D.id, e.texte, D.bulleMs, true);
  const dernier = i === VISITE_NEXUS.length - 1;
  barreDarius([{ nom: dernier ? D.boutons.fin : D.boutons.suivant, fait: () => etapeNexus(i + 1) }]);
}
// Les coachs en ligne du Nexus (17/12/2026) : chacun défie dans son mode ; la première victoire du jour contre lui rapporte la prime.
function finDefiNexus(id: string, gagne: boolean): string {
  const p = promeneur(id), r = primeNexus(S.collection.nexusPrimes, id, jourDe(), gagne);
  S.collection.nexusPrimes = r.etat; S.collection.dollars += r.pieces; sauver(S.collection);
  return `${p?.nom ?? ''} : « ${phraseFin(id, gagne, r.pieces)} »`;
}
function defiNexus(id: string): void {
  const p = promeneur(id), P = REGLES.hall.online.nexus.promeneurs;
  if (!p) return;
  oterPetite(); enCours?.figer(false);
  const prime = () => (S.collection.nexusPrimes?.[id] === jourDe() ? 'Pour le plaisir : sa prime est prise aujourd’hui.' : `Première victoire du jour : +${P.gain} pièces.`);
  const d = p.defi;
  if (d.type === 'cartes') return ouvrirSection(p.bouton, d.ecran);
  if (d.type === 'tapis') return ouvrirTapisLibre(d.mode, { modele: p.modele, nom: p.nom, niveau: d.niveau, fin: (g) => finDefiNexus(id, g) });
  ouvrirDuelMonde({ nom: p.nom, modele: p.modele, decor: d.reglement === 'plage' ? 'plage' : 'club', lieu: 'Nexus WBC · coach en ligne', reglements: [d.reglement], retour: 'Retour au Nexus',
    prochain: () => ({ niveau: d.niveau, atouts: ATOUTS_MOYENS, style: d.style, texte: prime() }), fin: (g) => finDefiNexus(id, g) });
}
/** Malik depuis le Dojo du Nexus : s'il a assez lutté aujourd'hui, une petite fenêtre le dit (le duel ne s'ouvrirait pas). */
function malikDepuisNexus(b: Batiment): void {
  if (!duelMalikDuJour()) { ouvrirPetite({ nom: b.nom, texte: REGLES.hall.online.nexus.textes.malikRince, choix: [] }); return; }
  ouvrirDuelMalik();
}
/** Le duel éclair en ligne depuis son stand : son ✕ ramène au Hall ; on revient plutôt dans le Nexus, devant le stand. */
function duelDepuisNexus(b: Batiment): void {
  const dx = b.porte.x - b.x, dz = b.porte.z - b.z, d = Math.hypot(dx, dz) || 1;
  const ici = { lieu: REGLES.hall.online.nexus.lieu, x: b.porte.x + (dx / d) * 1.2, z: b.porte.z + (dz / d) * 1.2 };
  const retour = () => {
    window.removeEventListener('hashchange', retour);
    if (location.hash !== '#hall') return; // une autre destination (le menu…) : on la laisse faire
    memo = ici; dedans = true; location.replace('#monde');
  };
  ouvrirDuelEclair();
  setTimeout(() => window.addEventListener('hashchange', retour), 0); // après le nettoyage de l'adresse par le duel
}
/** Entrer dans la salle d'un bâtiment du Nexus (on arrive près de la porte, la sortie ramène devant le bâtiment). */
function entrerNexus(id: string): void {
  const s = salleNexus(id);
  oterPetite();
  enCours?.figer(false);
  if (s && LIEUX[s.lieu]) { jouer('pop'); enCours?.voyager(s.lieu, 'sortie'); }
}
/** « Mes skins » (Vestiaire du Nexus) : les allures gagnées pour le parachute et les véhicules. */
function fenetreSkinsNexus(): void {
  const M = REGLES.hall.online.nexus.interieurs.mots, e = S.collection.equipements;
  const skins = (e?.skins ?? []).map((id) => skinDe(id)).filter((k): k is NonNullable<typeof k> => !!k);
  const autres = skins.filter((k) => skinChoisi(e, equipementDuSkin(k.id)?.id ?? '')?.id !== k.id).slice(0, REGLES.monde.choixMax);
  ouvrirPetite({ nom: M.skins, texte: skins.length ? skins.map((k) => `${skinChoisi(e, equipementDuSkin(k.id)?.id ?? '')?.id === k.id ? '✅ ' : ''}${k.nom}`).join(' · ') : M.sansSkin,
    choix: autres.map((k) => ({ nom: REGLES.equipements.mots.choisir.replace('{nom}', k.nom), action: 'equipementSkin' as const, arg: k.id })) });
}
// Depuis une annonce du hall : la section du jeu s'ouvre en fenêtre par-dessus le monde.
export function ouvrirDepuisHall(titre: string, ecran: string): void { dedans = true; ouvrirSection(titre, ecran); }
// La visite guidée d'un monde tout juste ouvert (règles : src/moteur/mondes.ts). Darius emmène le joueur d'étape en
// étape (une petite fenêtre à chaque arrêt), puis le ramène au Hall : la visite est notée, le guichet se referme
// jusqu'à la fin de l'aventure en cours.
let visiteEnCours: string | null = null;
function visiteSiInvite(lieu: string): void {
  if (visiteEnCours || !enCours) return;
  const id = AVENTURES.find((a) => arriveeAventure(a.id)?.lieu === lieu)?.id;
  if (!id || accesMonde(id) !== 'invitation' || !etapesVisite(id).length) return;
  visiteEnCours = id;
  etapeVisite(0);
}
function etapeVisite(i: number): void {
  const id = visiteEnCours, X = REGLES.mondes.textes;
  if (!id) return;
  const etapes = etapesVisite(id), e = etapes[i];
  if (!e) { // fin : la visite est notée, retour au Hall
    visiteEnCours = null;
    S.collection.mondes = noterVisite(S.collection.mondes, id, jourDe());
    delete S.collection.position; // il ne reprendra pas dans ce monde : son guichet est refermé
    sauver(S.collection);
    majGuichets();
    oterPetite(); memo = null;
    location.hash = '#hall';
    return;
  }
  enCours?.placer(e.x, e.z);
  ouvrirPetite({ nom: X.guide, image: DARIUS, portrait: true, texte: e.texte, choix: [{ nom: i === etapes.length - 1 ? X.retour : X.suivant, action: 'visiteMonde', arg: String(i + 1) }], modale: true, forcee: true });
}
// Au lancement : le joueur d'avant le hall reçoit son tampon et reprend là où il était ; une nouvelle partie commence
// au hall (rend vrai : l'adresse #hall est demandée).
function passerParLeHall(): boolean {
  const aDejaJoue = !!S.collection.position;
  const hall = hallAJour(S.collection.hall, aDejaJoue, jourDe());
  if (hall !== S.collection.hall) { S.collection.hall = hall; sauver(S.collection); }
  if (arriveeAuLancement(S.collection.hall, aDejaJoue) !== 'hall') return false;
  location.replace('#hall');
  return true;
}

// Un choix fait sur place. Le cadeau du jour : l'animation de la récompense, puis le monde se met à jour.
// Étape B1 : une récompense prise sur place. Le coffre (ou la boîte aux lettres) s'ouvre dans le monde, le sachet en
// jaillit ; à la fin, les pièces gagnées volent vers un compteur. Le personnage est figé du début à la fin.
let ouverture = false; // l'élément est en train de s'ouvrir, le sachet n'est pas encore là
let gainAttendu: { avant: number; boosters: number } | null = null;
let enVol = false; // des pièces volent vers le compteur : on ne touche pas à son nombre
async function recompenseSurPlace(action: 'cadeau' | 'recompenses' | 'paquet', paquet?: { titre: string; boosters: Booster[] }) {
  if (ouverture || recompenseOuverte()) return; // pas de double appui
  const id = devantMoi?.id;
  ouverture = true;
  oterPetite();
  clearTimeout(minuteur);
  enCours?.figer(true);
  jouer('pop');
  vibrer('marque');
  const pt = id ? await enCours?.ouvrir(id) : null;
  const style = document.body.style;
  style.setProperty('--rev-x', `${Math.round((pt?.x ?? innerWidth / 2) - innerWidth / 2)}px`);
  style.setProperty('--rev-y', `${Math.round((pt?.y ?? innerHeight / 2) - innerHeight / 2)}px`);
  // Les pièces des récompenses du coffre sont déjà comptées quand elles y arrivent : on les relit dans les sachets.
  const lots = action === 'recompenses' ? S.collection.aOuvrir : paquet ? [paquet] : [];
  const boosters = lots.reduce((n, r) => n + r.boosters.reduce((m, b) => m + (b.dollars ?? 0), 0), 0);
  gainAttendu = { avant: S.collection.dollars, boosters };
  ouverture = false;
  if (action === 'cadeau') reclamerQuotidien();
  else if (action === 'paquet') { if (paquet) revelerPaquet({ ...paquet, ouvert: false }, () => majAffichageMonde()); }
  else ouvrirRecompensesALaSuite(() => majAffichageMonde());
  if (!recompenseOuverte()) finRecompense(); // rien à ouvrir, finalement
  majAffichageMonde();
}
function finRecompense() {
  enCours?.refermer();
  enCours?.feter();
  const g = gainAttendu;
  gainAttendu = null;
  if (!g || !couche || !actif()) return;
  envolPieces(Math.max(S.collection.dollars - g.avant, g.boosters));
}
/** Les pièces gagnées s'envolent du milieu de l'écran jusqu'au compteur, qui les compte (déjà dans la sauvegarde). */
function envolPieces(gain: number) {
  if (!couche || !actif()) return;
  const n = piecesEnVol(gain);
  if (!n) return;
  const R = REGLES.monde.recompense;
  const compteur = couche.querySelector<HTMLElement>('.monde-gain');
  const nombre = compteur?.querySelector('b');
  if (!compteur || !nombre) return;
  const total = S.collection.dollars;
  enVol = true;
  nombre.textContent = String(total - gain);
  compteur.classList.add('gagne');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const but = compteur.getBoundingClientRect();
  for (let i = 0; i < (calme ? 0 : n); i++) {
    const p = document.createElement('div');
    p.className = 'monde-piece';
    p.innerHTML = icone('piece', 'mg-ico');
    couche.append(p);
    const dx = but.left + 18 - innerWidth / 2, dy = but.top + but.height / 2 - innerHeight / 2;
    const ex = (Math.random() - 0.5) * 120, ey = (Math.random() - 0.5) * 90; // elles s'éparpillent, puis filent au compteur
    p.animate([
      { transform: 'translate(-50%, -50%) scale(.3)', opacity: 0 },
      { transform: `translate(calc(-50% + ${ex}px), calc(-50% + ${ey}px)) scale(1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)`, opacity: 1 },
    ], { duration: R.envolMs, delay: i * 45, easing: 'ease-in', fill: 'both' }).finished.then(() => p.remove(), () => p.remove());
  }
  const debut = performance.now(), duree = calme ? 1 : R.envolMs + n * 45;
  jouer('gain', calme ? 0 : R.envolMs / 1000);
  const compter = (t: number) => {
    const a = Math.min(1, Math.max(0, (t - debut - (calme ? 0 : R.envolMs * 0.8)) / (duree * 0.4)));
    nombre.textContent = String(Math.round(total - gain + gain * a));
    if (a < 1 && compteur.isConnected) requestAnimationFrame(compter);
    else setTimeout(() => { enVol = false; compteur.classList.remove('gagne'); nombre.textContent = String(S.collection.dollars); }, R.compteurMs);
  };
  requestAnimationFrame(compter);
}

// L'illustration d'un choix (sa bannière, quand la fenêtre en propose deux) : celle de sa section.
const FOND_ACTION: Record<string, string> = { carnet: '@carnet', album: '@album', cadeau: 'recompenses', recompenses: 'recompenses', defi: 'entrainement', son: '#profil', notifications: '#profil', compte: '#profil', nouveautes: '#legal', probleme: '#support', question: '#support', parrainage: '#social' };
function fondDuChoix(c: Choix): string | null {
  const f = c.ecran ? fondDe(c.ecran) : c.action ? FOND_ACTION[c.action] ?? null : null;
  return f?.startsWith('#') || f?.startsWith('@') ? fondDe(f) : f ?? null;
}

// Les cartes que le joueur avait en entrant dans le monde : une carte gagnée depuis est proposée au Club.
let connues = new Set<string>();
let carteProposee: string | null = null; // la carte de la fenêtre « Nouvelle carte » ouverte
let cartesProposees: string[] = []; // celles de la fenêtre « N nouvelles cartes »
function proposerAuClub() {
  if (petite || location.hash !== '#monde' || document.querySelector('.voile, .revelation')) return;
  const plan = rangementNouvelles(S.collection, connues);
  // Plusieurs cartes d'un coup (Corentin, 10/12/2026) : une seule fenêtre qui résume où elles vont.
  if (plan.length > 1 && plan.some((x) => x.ou !== 'collection')) {
    const noms = (ou: string) => plan.filter((x) => x.ou === ou).map((x) => trouverLutteur(x.id).nom);
    const liste = (l: string[]) => l.length > 3 ? `${l.slice(0, 3).join(', ')} et ${l.length - 3} de plus` : l.join(', ');
    const lignes = [[noms('equipe'), 'Dans ton équipe'], [noms('club'), 'Dans ton Club'], [noms('collection'), 'Dans ta Collection (plus de place ailleurs)']] as const;
    cartesProposees = plan.map((x) => x.id);
    return ouvrirPetite({ nom: `${plan.length} nouvelles cartes`, texte: `${lignes.filter(([l]) => l.length).map(([l, t]) => `${t} : ${liste(l)}.`).join('\n')}\nJe range tout pour toi ?`,
      choix: [{ nom: 'Tout ranger', action: 'cartesRanger' }, { nom: 'Plus tard', action: 'cartesPlusTard' }], modale: true });
  }
  const p = aProposer(S.collection, connues);
  if (!p) { connues = cartesConnues(S.collection); return; } // rien à proposer : les cartes gagnées restent dans la Collection
  const nom = trouverLutteur(p.id).nom;
  carteProposee = p.id;
  ouvrirPetite({ nom: 'Nouvelle carte', texte: p.ou === 'equipe' ? `${nom} rejoint ta Collection. Il reste une place dans ton équipe : tu l’ajoutes tout de suite ?`
    : `${nom} rejoint ta Collection. Ton équipe est complète, mais il reste une place dans l’effectif de ton Club : tu l’y mets tout de suite ? Tu pourras ensuite le prendre dans ton sac à dos.`,
    choix: [p.ou === 'equipe' ? { nom: 'Ajouter à mon équipe', action: 'equipeMettre', arg: p.id } : { nom: 'Mettre au Club', action: 'clubMettre', arg: p.id }, { nom: 'Plus tard', action: 'clubPlusTard', arg: p.id }], modale: true });
}

// Cartes à niveaux (Corentin, 10/12/2026) : l'équipe du monde est rangée en douceur, une seule fois, à partir de
// « Mon équipe » (qui ne change pas). Darius l'explique dans une fenêtre, une seule fois.
function annoncerRangement(): boolean {
  if (petite || location.hash !== '#monde' || document.querySelector('.voile, .revelation')) return false;
  const lignes = rangementAAnnoncer(S.collection);
  if (!lignes) return false;
  const T = REGLES.cartesNiveaux.textes;
  ouvrirPetite({ nom: T.rangementTitre, visage: visageDe('club-darius'), texte: `${T.rangementDebut}\n${lignes.map((l) => `• ${l}`).join('\n')}\n${T.rangementFin}`,
    choix: [{ nom: 'Voir mon équipe', action: 'rangementSac' }, { nom: 'Compris', action: 'rangementVu' }], modale: true });
  return true;
}

// Mon lutteur (Corentin, 10/12/2026) : au retour dans le monde, une petite fenêtre dit l'expérience gagnée au dernier
// combat ; un niveau gagné (combat, quête, île finie) est annoncé une fois, avec ses points à placer.
function annoncerLutteur(): boolean {
  if (petite || location.hash !== '#monde' || document.querySelector('.voile, .revelation')) return false;
  const niveau = niveauNouveau(S.collection);
  const g = prendreDernierGain();
  if (!g && !niveau) return false;
  const f = ficheMonLutteur(S.collection);
  if (niveau) {
    const points = f.points ? `Tu as ${f.points} point${f.points > 1 ? 's' : ''} à placer : choisis ce que tu veux renforcer.` : 'Tous tes points sont déjà placés.';
    ouvrirPetite({ nom: `Niveau ${niveau} !`, texte: `${texteGain(g) || `Ton lutteur passe niveau ${niveau} !`}\n${points}`,
      choix: f.points ? [{ nom: 'Placer mes points', action: 'lutteurPoints' }, { nom: 'Plus tard', action: 'lutteurPlusTard' }] : [{ nom: 'Continuer', action: 'lutteurPlusTard' }], modale: true });
  } else {
    ouvrirPetite({ nom: 'Mon lutteur', texte: `${texteGain(g)}\n${f.max ? 'Il est au niveau maximum.' : `Niveau ${f.niveau} · expérience ${f.fait} / ${f.aFaire}.`}`, choix: [{ nom: 'Continuer', action: 'lutteurPlusTard' }], modale: true });
  }
  return true;
}

// Voyage rapide : le bateau des événements est-il là (toujours dans l'aperçu d'essai) ?
const bateauLa = () => bateauPresent(standsOuverts()) || versionApercu;
// La Carte de l'archipel : un bouton par île que la navette dessert ; les autres sont annoncées dans le texte.
function ouvrirCarte(vue: 'ile' | 'archipel' = 'ile') {
  if (!couche) return;
  const ou = enCours?.etat() ?? { lieu: idLieu, x: 0, z: 0 }, ici = lieuDeCarte(LIEUX, ou);
  oterPetite();
  signature = 'carte';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = carteGrande({
    lieux: LIEUX, ile: ici.lieu, joueur: ici.joueur,
    // La liste « À faire » et le guidage ne valent que pour le lieu où le joueur marche.
    aFaire: ici.lieu === ou.lieu ? aFaireCarte(aFaire(), LIEUX, ici.lieu, miniCaches) : [], caches: miniCaches, guide: enCours?.guide() ?? null,
    iles: ilesArchipel(escales(S.collection.ponts, bateauLa()), ici.lieu),
    style: lireStyleCarte(S.collection.carteStyle), vue,
    album: albumPourCarte(), surAlbum: (lieu?: string) => ouvrirAlbum(lieu ?? ici.lieu),
    surStyle: () => { S.collection.carteStyle = styleCarteSuivant(S.collection.carteStyle); sauver(S.collection); return S.collection.carteStyle; },
    surAller: (id) => { enCours?.guider(id); jouer('pop'); },
    surVoyage: (lieu) => { const e = peutVoyager(idLieu, lieu, S.collection.ponts, bateauLa()); if (!e) return; fermerPetite(); enCours?.figer(false); voyageDeguise(e.lieu, () => enCours?.voyager(e.lieu, e.quai)); },
    surFermer: () => { oterHolo(); fermerPetite(); },
    // Une île fermée, touchée : JARVIS dit pourquoi et quoi faire (posé en bas de la Carte).
    surFermee: (lieu) => { const x = escales(S.collection.ponts, bateauLa()).find((q) => q.escale.lieu === lieu); if (x) holoFerme(fermeEscale(x.escale, x.etat, S.collection.ponts, LIEUX), true); },
  });
  couche.append(voile);
  petite = voile;
}

// L'arbitre de l'entraînement : la liste des sujets (par pages), ou la leçon choisie.
let vueArbitre: { page: number; lecon?: number } = { page: 0 };
function fenetreLecons(nom: string) {
  if (vueArbitre.lecon !== undefined) {
    const l = lecon(vueArbitre.lecon), s = lecon(l.suivante);
    return ouvrirPetite({ nom, texte: `${l.lecon.titre}. ${l.lecon.texte}`, choix: [{ nom: `Suite : ${s.lecon.titre}`, action: 'arbitreLecon', arg: String(l.suivante) }, { nom: 'Tous les sujets', action: 'arbitreSujets', arg: String(l.page) }] });
  }
  const p = pageLecons(vueArbitre.page);
  ouvrirPetite({ nom, texte: 'Je suis l’arbitre du club. Quel point du règlement de la lutte veux-tu apprendre ?', choix: [...p.sujets.map((x) => ({ nom: x.titre, action: 'arbitreLecon' as const, arg: String(x.rang) })), { nom: 'Autres sujets', action: 'arbitreSujets', arg: String(p.suivante) }] });
}

function agir(c: Choix, titre: string) {
  noterNexus(batimentDeSalle(idLieu), c); // un meuble d'une salle du Nexus : l'action revient dans ses actions rapides
  if (c.evenement === 'noel' || c.evenement === 'nemea') choisirOngletObjets(c.evenement);
  if (c.evenement === 'nemea-edition') choisirOngletObjets('nemea');
  if (c.evenement === 'yalouz') choisirOngletObjets('yalouz');
  if (c.ecran) return ouvrirSection(titre, c.ecran, c.partie ?? null);
  switch (c.action) {
    case 'cadeau': case 'recompenses': return void recompenseSurPlace(c.action);
    case 'defi': oterPetite(); return lancerDefiJour();
    case 'malik': oterPetite(); return ouvrirDuelMalik();
    case 'duelPlage': oterPetite(); return c.arg ? ouvrirDuelPlage(c.arg) : undefined; // la lutte de plage près du sable (17/12/2026) // le duel éclair au dojo (Corentin, 17/12/2026 : il remplace son combat de cartes)
    // La Tour des Champions universitaires (New York) : `arg` est l'épreuve (tableau, etages, sansFilet).
    case 'metro': { const de = stationDeGare(idLieu), vers = c.arg; oterPetite(); if (de && vers && trajetPermis(S.collection.metro, de, vers)) trajetMetro(vers); return; }
    case 'areneDefi': oterPetite(); if (c.arg) lancerAreneQuartier(c.arg); return;
    case 'areneEquipe': { const id = c.arg; oterPetite(); if (id) fenetreChoixLutteur('Choisis ton lutteur', 'Qui l’affronte ? Touche une carte de ton équipe.', (l) => lancerAreneQuartier(id, l || undefined)); return; }
    case 'tourDuel': oterPetite(); if (c.arg) lancerDuelTour(c.arg); return;
    case 'tourDuelEquipe': { const id = c.arg; oterPetite(); if (id) fenetreChoixLutteur('Choisis ton lutteur', 'Qui l’affronte ? Touche une carte de ton équipe.', (l) => lancerDuelTour(id, l || undefined)); return; }
    case 'tourCombat': { const m = modeTour(c.arg); oterPetite(); if (m) lancerTour(m); return; }
    case 'tourEquipe': { const m = modeTour(c.arg); oterPetite(); if (m) fenetreChoixLutteur('Choisis ton lutteur', 'Qui monte sur le tapis de la tour ? Touche une carte de ton équipe.', (l) => lancerTour(m, l || undefined)); return; }
    case 'tourAbandon': { const m = modeTour(c.arg); oterPetite(); if (m) { S.collection.tour = abandonnerTour(S.collection.tour ?? tourNeuve(), m); sauver(S.collection); } return; }
    case 'ileLutteurs': { const i = defiIle; oterPetite(); if (i !== null) lancerFantomeIle(i); return; }
    case 'ileLutteursEquipe': {
      const i = defiIle;
      oterPetite();
      if (i === null) return;
      return fenetreChoixLutteur('Choisis ton lutteur', `Qui affrontera ${fantomesDeLaSemaine(lundiDe(jourDe()))[i].pseudo} ? Touche une carte de ton équipe.`, (l) => lancerFantomeIle(i, l || undefined));
    }
    // Avant un combat du monde : le coach, ou un membre de l'équipe (Corentin, 08/12/2026).
    case 'malikEquipe': oterPetite(); return ouvrirDuelMalik(); // ancien choix (une sauvegarde, un lien) : le duel, avec Mon lutteur
    case 'gardienEquipe': {
      const id = defiGardien, g = id ? gardienDe(id) : null;
      oterPetite();
      if (!id || !g) return;
      return fenetreChoixLutteur('Choisis ton lutteur', `Qui affrontera ${g.gardien.nom} ? Touche une carte de ton équipe.`, (l) => lancerGardien(id, l || undefined));
    }
    // Carte gagnée : la mettre au Club tout de suite, ou plus tard (règles : src/page/sac.ts).
    case 'clubMettre': case 'equipeMettre': {
      carteProposee = null;
      const refus = !c.arg ? 'Carte inconnue.' : c.action === 'equipeMettre' ? ajouterEquipe(S.collection, c.arg) : recruter(S.collection, c.arg);
      if (c.arg) connues.add(c.arg);
      if (!refus) { sauver(S.collection); jouer('pop'); }
      oterPetite(); enCours?.figer(false);
      return rafraichirMonde();
    }
    case 'cartesRanger': case 'cartesPlusTard': {
      if (c.action === 'cartesRanger' && rangerNouvelles(S.collection, connues)) { sauver(S.collection); jouer('pop'); }
      for (const id of cartesProposees) connues.add(id);
      cartesProposees = [];
      oterPetite(); enCours?.figer(false);
      return rafraichirMonde();
    }
    case 'clubPlusTard': if (c.arg) connues.add(c.arg); carteProposee = null; oterPetite(); enCours?.figer(false); return rafraichirMonde();
    // Mon lutteur : la fenêtre du gain ou du niveau est lue (un niveau annoncé ne revient pas) ; « Placer mes points » ouvre sa fenêtre.
    // Le rangement doux de l'équipe du monde est lu : il ne revient pas ; « Voir mon équipe » ouvre le sac à dos.
    case 'rangementVu': case 'rangementSac': {
      rangementVu(S.collection); sauver(S.collection);
      oterPetite(); enCours?.figer(false);
      if (c.action === 'rangementSac') return fenetreSac();
      return rafraichirMonde();
    }
    case 'lutteurPoints': case 'lutteurPlusTard': {
      if (niveauNouveau(S.collection)) { annonceFaite(S.collection); sauver(S.collection); }
      oterPetite(); enCours?.figer(false);
      if (c.action === 'lutteurPoints') return fenetreMonLutteur();
      return rafraichirMonde();
    }
    case 'coureur': oterPetite(); return lancerCoureur();
    // La collection dans le monde ouvert : le Carnet, l'Album, l'avis de recherche, les lutteurs du Club.
    case 'carnet': return ouvrirCarnet();
    case 'album': return ouvrirAlbum(c.arg);
    case 'avisVoir': return ouvrirAvis();
    case 'avis': oterPetite(); return lancerAvis();
    case 'avisEquipe': oterPetite(); return fenetreChoixLutteur('Choisis ton lutteur', 'Qui affrontera le lutteur recherché ? Touche une carte de ton équipe.', (l) => lancerAvis(l || undefined));
    case 'clubEntrainer': {
      if (!restantsMalik(S.collection.malik, jourDe())) return ouvrirPetite({ nom: titre, texte: REGLES.clubVivant.textes.malikFini, choix: [], modale: true });
      oterPetite(); return lancerMalik(c.arg);
    }
    case 'clubFiche': return c.arg ? fenetreFiche(c.arg, '@fermer') : undefined;
    case 'coureurEquipe': oterPetite(); return fenetreChoixLutteur('Choisis ton lutteur', `Qui affrontera ${REGLES.coureur.nom} ? Touche une carte de ton équipe.`, (l) => lancerCoureur(l || undefined));
    // La maison de Corentin : une autre anecdote. Le bunker : les récompenses de Coco, une seule fois.
    // Une affaire de Coco : on la ramasse (elle va dans le Sac), puis on la rend à sa maman (pièces + souvenir).
    case 'ramasser': {
      if (devantMoi && estObjetPerduToto(devantMoi.id)) { // l'affaire de Coco perdue par Toto : le joueur la porte jusqu'au duel
        const r = ramasserToto(S.collection.toto, devantMoi.id);
        if (!r) return oterPetite();
        S.collection.toto = r.etat;
        sauver(S.collection); jouer('pop'); rafraichirMonde();
        return ouvrirPetite({ nom: 'Trouvé !', texte: r.texte, choix: [], modale: true });
      }
      if (devantMoi && estObjetCache(devantMoi.id)) { // un petit objet caché : il rejoint la collection, une seule fois
        const idCache = devantMoi.id, r = ramasserCache(sacCollection(), idCache, semaineDe(jourDe()));
        if (typeof r === 'string') return ouvrirPetite({ nom: 'Mon sac à dos', texte: r, choix: [], modale: true });
        S.collection.objetsCollection = r.etat;
        noterObjetTrouve(S.collection, idCache); // l'Album de l'archipel s'en souvient
        sauver(S.collection); jouer('pop'); majAffichageMonde();
        const reste = manqueAuSac(r.etat);
        return ouvrirPetite({ nom: 'Trouvé !', texte: `Tu ranges « ${nomObjetCollection(idCache)} » dans ton Sac.${r.versCoffre.length ? ` Ton Sac était plein : « ${r.versCoffre.map(nomObjetCollection).join(' », « ')} » part au coffre-fort de ta maison.` : ''} ${reste ? `Pour l’échange de Ludo, le brocanteur : ${progressionEchange(r.etat)}.` : texteLudo('sacPret')}`, choix: [], modale: true });
      }
      const r = devantMoi ? ramasser(mamanDuJour(), S.collection.objetsCollection ?? nouveauxObjetsCollection(), devantMoi.id) : 'Il n’y a rien à ramasser ici.';
      if (typeof r === 'string') return ouvrirPetite({ nom: 'Mon sac à dos', texte: r, choix: [], modale: true });
      S.collection.mamanCoco = r.maman; S.collection.objetsCollection = r.sac;
      sauver(S.collection); jouer('pop'); majAffichageMonde();
      const nom = nomObjetCollection(`coco-${r.maman.objet}`);
      return ouvrirPetite({ nom: 'Trouvé !', texte: `Tu ranges « ${nom} » dans ton Sac. Sa maman attend, près de la Maison de Corentin.${r.versCoffre.length ? ` Ton Sac était plein : « ${r.versCoffre.map(nomObjetCollection).join(' », « ')} » part au coffre-fort de ta maison.` : ''}`, choix: [], modale: true });
    }
    // Le brocanteur : le joueur choisit 4 objets d'Exploration et 4 de Combats (écran de choix, puis confirmation) ;
    // seuls ces objets partent, contre quatre objets de niveau III (un par emplacement).
    case 'brocanteurEchanger': {
      const e = sacCollection();
      if (manqueAuSac(e)) return ouvrirPetite({ nom: REGLES.brocanteur.nom, visage: visageDe(REGLES.brocanteur.perso), texte: texteBrocanteur(e), choix: [{ nom: REGLES.brocanteur.textes.tuyau, action: 'brocanteurTuyau' }], modale: true });
      oterPetite();
      return fenetreChoixLudo(e, (choix) => {
        const r = echanger(sacCollection(), choix, Math.random);
        if (typeof r === 'string') return ouvrirPetite({ nom: REGLES.brocanteur.nom, visage: visageDe(REGLES.brocanteur.perso), texte: r, choix: [], modale: true });
        S.collection.objetsCollection = r.etat;
        for (const id of r.objets) gagnerObjet(S.collection, id);
        sauver(S.collection); majAffichageMonde();
        void recompenseSurPlace('paquet', { titre: REGLES.brocanteur.textes.merci, boosters: joindreObjets([], r.objets.map(objetGagneObjet)) });
      });
    }
    // Le tuyau de Ludo : ce qu'il ne prend pas et pourquoi, puis où chercher la catégorie la plus en retard.
    case 'brocanteurTuyau': return ouvrirPetite({ nom: REGLES.brocanteur.nom, visage: visageDe(REGLES.brocanteur.perso), texte: tuyauBrocanteur(sacCollection()), choix: [], modale: true });
    case 'mamanRendre': {
      const r = rendre(mamanDuJour(), S.collection.objetsCollection ?? nouveauxObjetsCollection());
      if (typeof r === 'string') return ouvrirPetite({ nom: REGLES.mamanCoco.nom, texte: r, choix: [], modale: true });
      S.collection.mamanCoco = r.maman; S.collection.objetsCollection = r.sac; S.collection.dollars += r.pieces;
      gagnerXp(S.collection, 'quetePersonnage'); // Mon lutteur : la quête du jour de la Maman de Coco lui donne de l'expérience
      const boosters = r.booster ? [ouvrirBooster(S.collection, Math.random, r.booster)] : [];
      sauver(S.collection);
      const T = REGLES.mamanCoco.textes;
      return void recompenseSurPlace('paquet', { titre: r.booster ? T.semaine : T.merci, boosters: joindreObjets(boosters, [{ icone: iconeObjetCollection(r.souvenir), titre: nomObjetCollection(r.souvenir), texte: r.versCoffre.length ? 'Objet rare (ton Sac est plein : un objet est parti au coffre-fort)' : 'Objet rare, dans ton Sac' }], r.pieces, 'Merci de la Maman de Coco') });
    }
    // Le Papa de Coco : on l'écoute sur l'île (rendez-vous à la Maison de Coco), puis il y offre son cadeau.
    case 'papaEcoute': {
      const r = ecouterPapa(S.collection.papaCoco, c.arg === undefined ? undefined : Number(c.arg));
      if (!r) return oterPetite();
      S.collection.papaCoco = r.etat; sauver(S.collection); rafraichirMonde();
      return ouvrirPetite({ nom: REGLES.papaCoco.nom, texte: r.suite, choix: [], modale: true });
    }
    case 'papaCadeau': {
      const r = cadeauPapa(S.collection.papaCoco, Math.random);
      if (!r) return oterPetite();
      S.collection.papaCoco = r.etat;
      const booster = ouvrirBooster(S.collection, Math.random, r.booster);
      if (r.objet) gagnerObjet(S.collection, r.objet);
      sauver(S.collection); rafraichirMonde();
      return void recompenseSurPlace('paquet', { titre: REGLES.papaCoco.textes.merci, boosters: joindreObjets([booster], r.objet ? [objetGagneObjet(r.objet)] : []) });
    }
    case 'anecdote': S.collection.corentin = anecdoteSuivante(S.collection.corentin); sauver(S.collection); return devantMoi ? fenetreDe(devantMoi) : undefined;
    case 'bunkerRecompense': {
      const b = recevoirRecompenseBunker(S.collection, Math.random);
      if (!b) return;
      const rare = objetRareEvenement(S.collection, 'bunker'), idRare = REGLES.collectionObjets.gains.evenements.bunker; // objet rare, catégorie Événements
      sauver(S.collection);
      return void recompenseSurPlace('paquet', { titre: 'Le cadeau de Coco', boosters: rare ? joindreObjets(b, [{ icone: iconeObjetCollection(idRare), titre: nomObjetCollection(idRare), texte: 'Objet rare, dans ton Sac' }]) : b });
    }
    // Toto : trouvé, il file se cacher ailleurs sur l'île ; la troisième fois, le duel.
    case 'totoSuite': { // le joueur part chercher l'affaire, ou accepte le rendez-vous au dojo
      const r = suiteToto(S.collection.toto);
      if (r) { S.collection.toto = r; sauver(S.collection); jouer('pop'); }
      oterPetite(); return rafraichirMonde();
    }
    case 'toto': oterPetite(); return lancerToto();
    case 'rivalMonde': oterPetite(); return lancerRivalMonde();
    case 'duelTraces': oterPetite(); return relancerDuelTraces();
    case 'cocoachBunker': { oterPetite(); const g = epreuveCocoach(S.collection.traces); return g ? lancerCocoachBunker(g) : rafraichirMonde(); }
    case 'rivalMondeEquipe': oterPetite(); return fenetreChoixLutteur('Choisis ton lutteur', `Qui affrontera ${REGLES.rivalMonde.nom} ? Touche une carte de ton équipe.`, (l) => lancerRivalMonde(l || undefined));
    case 'gardien': {
      const id = defiGardien, g = id ? gardienDe(id) : null;
      oterPetite();
      if (!id || !g) return;
      // Cocoach : le joueur choisit son lutteur dans son équipe (Corentin, 08/12/2026).
      if (g.gardien.equipe) return fenetreChoixLutteur('Choisis ton lutteur', `Qui affrontera ${g.gardien.nom} ? Touche une carte de ton équipe.`, (l) => lancerGardien(id, l || undefined));
      return lancerGardien(id);
    }
    // Cocoach sur la Route des Nations : des pièces et une astuce à chaque nation battue (src/moteur/route-nations.ts).
    case 'nations': {
      const r = feliciterNations(S.collection.routeNations, nationsBattues(S.collection));
      if (!r.nations) return;
      S.collection.routeNations = r.felicitees;
      S.collection.dollars += r.pieces;
      sauver(S.collection);
      jouer('pop'); vibrer('marque'); enCours?.feter();
      const quoi = r.nations > 1 ? `${r.nations} nations battues` : 'Une nation de plus';
      ouvrirPetite({ nom: 'Cocoach', visage: visageDe(REGLES.routeNations.perso), texte: `${quoi}, bravo Coach ! Tiens : +${r.pieces} pièces. Mon astuce pour la suite : ${r.astuce}`, choix: [], modale: true });
      return rafraichirApresGain();
    }
    // Les deux arbitres (Corentin, 08/12/2026 ; règles : src/moteur/arbitre.ts).
    case 'arbitreReponse': {
      const jour = jourDe(), r = repondreArbitre(S.collection.arbitre, jour, Number(c.arg), Math.random);
      if (!r.compte) return;
      S.collection.arbitre = r.etat;
      S.collection.dollars += r.pieces;
      if (r.objet) gagnerObjet(S.collection, r.objet);
      sauver(S.collection);
      if (r.juste) { jouer('pop'); vibrer('marque'); enCours?.feter(); }
      const regle = questionDuJour(jour).regle;
      const texte = r.juste ? `Exact, Coach ! +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''}. ${r.serie > 1 ? `${r.serie} bonnes réponses d’affilée. ` : ''}La règle : ${regle} Reviens demain, la récompense grandit.`
        : `Ce n’est pas ça, Coach. La règle : ${regle} Ta série repart de zéro : reviens demain pour une nouvelle question.`;
      ouvrirPetite({ nom: titre, texte, choix: [], modale: true });
      return rafraichirApresGain();
    }
    case 'tenues': return fenetreTenues();
    case 'equipe': return fenetreEquipeMondeTapis(() => fenetreEquipe()); // le tapis « Mon équipe » : l'équipe DU MONDE (Corentin, 10/12/2026)
    case 'equipeTournois': return fenetreEquipe(); // l'équipe des tournois (le tapis à cinq places), depuis l'équipe du monde
    case 'club': return c.arg === 'paliers' ? fenetreClub('paliers') : fenetreClub();
    case 'quetes': return fenetreQuetes();
    case 'pass': return c.arg === 'acheter' ? acheterPass() : fenetrePass();
    case 'codeCreateur': return fenetreCodeMonde();
    case 'presentoir': return c.arg ? ouvrirPresentoir(c.arg) : undefined;
    case 'commentAvis': return fenetreAvisCommentateur(titre);
    case 'commentPartage': return fenetreMoments(titre);
    case 'commentMoment': return void partagerMoment(titre, c.arg as MomentFort);
    case 'arbitreSujets': vueArbitre = { page: Number(c.arg) || 0 }; return fenetreLecons(titre);
    case 'arbitreLecon': vueArbitre = { page: 0, lecon: Number(c.arg) || 0 }; return fenetreLecons(titre);
    // Voyage rapide (Corentin, 08/12/2026 ; règles : src/moteur/voyage.ts).
    case 'carte': return ouvrirCarte('archipel');
    case 'visiteMonde': return etapeVisite(Number(c.arg) || 0);
    case 'nexusRapide': if (c.arg) fenetreRapideNexus(c.arg); return;
    case 'nexusEntrer': if (c.arg) entrerNexus(c.arg); return;
    case 'nexusSkins': return fenetreSkinsNexus();
    case 'nexusVisite': return etapeNexus(Number(c.arg));
    case 'nexusDefi': if (c.arg) defiNexus(c.arg); return;
    case 'nexus': if (c.arg && couche) { const b = LIEUX[REGLES.hall.online.nexus.lieu]?.objets.find((o) => o.id === c.arg); if (b) fenetreNexus(b); } return;
    case 'hall': oterPetite(); location.hash = '#hall'; return; // la piste de l'Île principale : retour au Hall d'accueil
    // Le parachute (14/12/2026) : l'ascenseur du toit de New York ; une quête annexe d'équipement ; changer de toile.
    case 'toit': oterPetite(); if (enCours?.monterToit()) jouer('pop'); return;
    case 'equipementQuete': {
      const q = c.arg ? queteEquipement(c.arg) : undefined;
      if (!q) return oterPetite();
      if (q.id === QUETE_DEFI_SKATE && !defiSkate) return lancerDefiSkate(); // le skate se gagne en relevant son défi
      const r = finirQuete(S.collection.equipements, q.id);
      S.collection.equipements = r.etat; sauver(S.collection); reglerParachute(); reglerVehicules(); majGuidage(); jouer('pop');
      return ouvrirPetite({ nom: devantMoi?.nom ?? '', visage: devantMoi ? visageEquipement(devantMoi.id) : null, humeur: 'content', texte: r.nouveau ? q.merci : REGLES.equipements.mots.choisie.replace('{nom}', skinChoisi(r.etat, q.donne)?.nom ?? ''), choix: [] });
    }
    case 'equipementSkin': {
      if (!c.arg) return;
      S.collection.equipements = choisirSkin(S.collection.equipements, c.arg); sauver(S.collection); reglerParachute(); reglerVehicules(); jouer('pop');
      const k = skinChoisi(S.collection.equipements, equipementDuSkin(c.arg)?.id ?? 'parachute');
      return ouvrirPetite({ nom: devantMoi?.nom ?? '', visage: devantMoi ? visageEquipement(devantMoi.id) : null, humeur: 'content', texte: REGLES.equipements.mots.choisie.replace('{nom}', k?.nom ?? ''), choix: [] });
    }
    case 'calendrier': return ouvrirPetite({ theme: { matiere: 'ticket', couleur: null, icone: null }, nom: 'Calendrier des bateaux', texte: texteCalendrier(jourDe(), S.collection.ponts), choix: [{ nom: 'Carte de l’archipel', action: 'carte' }], modale: true });
    case 'voyage': {
      const e = peutVoyager(idLieu, c.arg ?? '', S.collection.ponts, bateauLa());
      oterPetite(); enCours?.figer(false);
      if (!e) return;
      return voyageDeguise(e.lieu, () => enCours?.voyager(e.lieu, e.quai));
    }
    case 'fusionObjets': return void fenetreFusionObjets();
    case 'parrainage': return void fenetreInvitation();
    // La caméra de Corentin : « camera » ou « forme » ouvre la liste, « camera:dos » ou « forme:globe » choisit.
    case 'vue': {
      const [quoi, valeur] = (c.arg ?? 'camera').split(':');
      const vue = S.collection.vueMonde ?? reglagesMondeDefaut();
      // « Régler le monde » : deux réglages (jamais plus de `choixMax` choix dans une petite fenêtre), sa forme ou son style.
      if (quoi === 'monde') return ouvrirPetite({ nom: 'Caméra de Corentin', texte: 'Que veux-tu régler ?', choix: [{ nom: 'Changer la forme du monde', action: 'vue' as const, arg: 'forme' }, { nom: 'Changer le style du monde', action: 'vue' as const, arg: 'style' }], modale: true });
      const cle = (quoi === 'forme' || quoi === 'style' ? quoi : 'camera') as keyof ReglagesMonde;
      if (valeur) {
        const suite = { ...vue, [cle]: valeur } as ReglagesMonde;
        S.collection.vueMonde = suite; sauver(S.collection); enCours?.regler(suite); jouer('pop');
      }
      const choisi = S.collection.vueMonde ?? vue;
      const noms: Record<string, string> = cle === 'camera' ? REGLES.monde.camera.noms : cle === 'forme' ? REGLES.monde.globe.noms : REGLES.monde.style.noms;
      const liste: readonly string[] = cle === 'camera' ? CAMERAS : cle === 'forme' ? FORMES : STYLES;
      const texte = cle === 'camera' ? 'Comment veux-tu voir ton lutteur ? Dans les maisons, la vue reste de haut.' : cle === 'forme' ? 'Quelle forme pour le monde ? Tu le verras dès que tu sortiras.' : 'Quel style pour le monde ? Le style simple est plus léger pour un téléphone qui peine.';
      return ouvrirPetite({ nom: 'Caméra de Corentin', texte,
        choix: liste.map((v) => ({ nom: `${choisi[cle] === v ? '✅ ' : ''}${noms[v]}`, action: 'vue' as const, arg: `${cle}:${v}` })), modale: true });
    }
    case 'son': return void fenetreReglagesSon();
    // Aperçu d'essai : coupé du serveur, donc pas de compte (sa fenêtre chargerait la connexion Google).
    case 'compte': return versionApercu ? ouvrirPetite({ nom: 'Mon compte', texte: 'Dans l’aperçu d’essai, le compte et la sauvegarde en ligne sont coupés : ta partie fictive reste sur ce téléphone.', choix: [], modale: true }) : void fenetreCompte();
    case 'notifications': return void fenetreNotifications();
    case 'nouveautes': return void fenetreNouveautes(NOUVEAUTES.slice(0, 3), 'Les dernières nouveautés');
    case 'tuto': return c.tuto ? ouvrirTuto(c.tuto as IdTuto) : undefined; // École des lutteurs : un tutoriel court
    // Félicitations et quêtes mystère (Corentin, 08/12/2026).
    case 'felicitation': {
      const b = devantMoi && recevoirFelicitation(S.collection, Math.random, devantMoi.id);
      if (!b) return;
      sauver(S.collection);
      return void recompenseSurPlace('paquet', { titre: 'Félicitations de Darius', boosters: b });
    }
    case 'mysterePlusTard': if (devantMoi) plusTard.add(devantMoi.id); return rafraichirMonde();
    case 'cadeauPerso': {
      const b = devantMoi && recevoirCadeau(S.collection, Math.random, devantMoi.id, evenementsActifs());
      if (!b) return;
      sauver(S.collection);
      return void recompenseSurPlace('paquet', { titre: `Cadeau : ${devantMoi?.nom ?? ''}`, boosters: b });
    }
    case 'mystere': {
      const q = devantMoi && accepterQueteMystere(S.collection, devantMoi.id, evenementsActifs());
      if (!q) return;
      sauver(S.collection);
      jouer('pop');
      ouvrirPetite({ nom: `Quête mystère : ${q.titre}`, image: devantMoi?.id === 'club-darius' ? DARIUS : null, portrait: true, texte: `${q.objectif}. Un œuf scintillant te la rappellera, et tu la retrouves au Tableau des quêtes.`, choix: [], modale: true });
      return rafraichirMonde();
    }
    case 'mystereRecompense': {
      const r = devantMoi && recevoirRecompenseMystere(S.collection, Math.random, devantMoi.id);
      if (!r) return;
      sauver(S.collection);
      return void recompenseSurPlace('paquet', { titre: `Quête mystère réussie : ${r.quete.titre}`, boosters: r.boosters });
    }
    case 'montre': return ouvrirMontre();
    case 'oeuf': {
      const m = mystereDe(S.collection), q = queteEnCours(m);
      if (!q || !m.enCours) return;
      return ouvrirPetite({ nom: `Quête mystère : ${q.titre}`, texte: `${q.objectif}. Avancée : ${progresMystere(m, jourDe())}/${q.but}.${queteReussie(m) ? ' Réussie : retourne voir le personnage qui te l’a confiée.' : ''}`, choix: [], modale: true });
    }
    case 'question': case 'probleme': titreSection = titre; oterPetite(); return ouvrirSupport(c.action);
    default:
  }
}

function ouvrirPetite(f0: Petite) {
  if (!couche) return;
  // Le personnage devant le joueur garde son visage dans toutes ses fenêtres (leçons, avis, partage…).
  const f1: Petite = !f0.visage && !f0.image && devantMoi && f0.nom === devantMoi.nom && visageDe(devantMoi.id) ? { ...f0, visage: visageDe(devantMoi.id) } : f0;
  // Deux personnages qui parlent ensemble (les forains) : une seule fenêtre à leurs deux noms, un buste de chaque côté.
  const duo = devantMoi && f0.nom === devantMoi.nom ? duoDe(devantMoi.id) : null;
  const f: Petite = duo ? { ...f1, nom: duo.nom, visage: visageDe(duo.ids[0]), visage2: visageDe(duo.ids[1]), noms: duo.noms } : f1;
  const sig = JSON.stringify(f);
  if (petite && sig === signature) return;
  oterPetite();
  signature = sig;
  petiteModale = !!f.modale;
  if (f.modale) { clearTimeout(minuteur); enCours?.figer(true); } else relancerConseil();
  const voile = document.createElement('div');
  voile.className = f.modale ? 'monde-voile' : 'monde-voile libre';
  const carte = document.createElement('div');
  carte.className = 'monde-carte';
  carte.setAttribute('role', f.modale ? 'dialog' : 'region');
  carte.setAttribute('aria-label', f.nom);
  const croix = document.createElement('button');
  croix.type = 'button';
  croix.className = 'monde-croix';
  croix.setAttribute('aria-label', 'Fermer');
  croix.textContent = '✕';
  croix.addEventListener('click', fermerPetite);
  // Une fenêtre qui propose un combat : sa croix est la petite croix « Refuser », en haut à droite des choix.
  const combat = combatPropose(f.choix);
  croix.hidden = !!f.forcee || !!combat;
  const bannieres = f.choix.length >= 2; // deux choix : chacun montre sa bannière, à la place de l'image du haut
  // Un personnage qui a un visage le montre à la place de l'image du haut : la fenêtre reste basse.
  const bandeau = !!f.image && !f.portrait && !bannieres && !f.visage;
  carte.classList.toggle('mc-sans-image', !bandeau);
  // Dialogue en bulles (Corentin, 09/12/2026) : quand un personnage parle, sa phrase est dans une bulle de discussion,
  // son buste détouré posé dessus à gauche ; les choix du joueur sont dans sa bulle de réponse, son buste à droite.
  const bulles = !bandeau && !!(f.visage || (f.image && f.portrait));
  carte.classList.toggle('mc-bulles', bulles);
  // Hors dialogue : la fenêtre prend la matière de l'objet ou l'enseigne du bâtiment ; une icône remplace l'image du haut.
  const theme = !bulles && !f.portrait ? f.theme ?? null : null;
  if (theme) {
    carte.classList.remove('mc-sans-image');
    carte.classList.add('mc-theme', `mc-th-${theme.matiere}`);
    if (theme.couleur) carte.style.setProperty('--th', theme.couleur);
  }
  const corps = bulles ? document.createElement('div') : carte;
  const style = lireStyleBulles(S.collection.bulles);
  carte.classList.toggle('mc-vif', bulles && style === 'vif');
  if (bulles) { corps.className = 'mc-bulle'; teinter(corps, couleursBulle(quiParle(f.visage ?? f.image))); carte.append(corps); }
  if (!bandeau || theme) corps.append(croix);
  if (theme?.icone) { const ico = document.createElement('img'); ico.className = 'mc-icone'; ico.src = `${IMG}ui/icones/${theme.icone}.webp`; ico.alt = ''; ico.addEventListener('error', () => ico.remove()); corps.append(ico); }
  if (!theme && f.image && (f.portrait || !bannieres) && (f.portrait || !f.visage)) {
    const img = document.createElement('img');
    // Un portrait (cadeau, félicitations…) prend lui aussi l'expression qui va avec la phrase, s'il en a une.
    const expression = f.portrait ? expressionDe(f.image, f.humeur ?? humeurDuTexte(f.texte)) : null, image = f.image;
    img.className = expression ? 'mc-portrait mc-expression' : f.portrait ? 'mc-portrait' : 'mc-image';
    img.src = expression ?? image;
    img.alt = '';
    // Image absente : le petit visage rond à la place de l'expression, sinon la fenêtre reste lisible sans elle.
    img.addEventListener('error', () => { if (img.classList.contains('mc-expression')) { img.classList.remove('mc-expression'); img.src = image; } else img.remove(); });
    corps.append(img);
  }
  // Le visage du créateur qui incarne le personnage, en plus de l'image de sa fenêtre.
  if (f.visage && !f.portrait) {
    const v = document.createElement('img');
    // Son portrait avec l'expression qui va avec la phrase ; sans planche (ou image absente) : son petit visage rond.
    const expression = expressionDe(f.visage, f.humeur ?? humeurDuTexte(f.texte)), visage = f.visage;
    v.className = expression ? 'mc-portrait mc-expression' : 'mc-portrait'; v.src = expression ?? visage; v.alt = '';
    v.addEventListener('error', () => { if (v.classList.contains('mc-expression')) { v.classList.remove('mc-expression'); v.src = visage; } else v.remove(); });
    corps.append(v);
  }
  // Le second personnage d'un duo, à droite de la bulle (dans toutes ses fenêtres : dialogue, cadeau, quête).
  if (f.visage2 && bulles) {
    const w = document.createElement('img'), e2 = expressionDe(f.visage2, f.humeur ?? humeurDuTexte(f.texte)), visage2 = f.visage2;
    w.className = e2 ? 'mc-portrait mc-portrait-2 mc-expression' : 'mc-portrait mc-portrait-2'; w.src = e2 ?? visage2; w.alt = '';
    w.addEventListener('error', () => { if (w.classList.contains('mc-expression')) { w.classList.remove('mc-expression'); w.src = visage2; } else w.remove(); });
    corps.append(w);
    // Plusieurs personnages dans la même bulle : chacun a son nom sous son illustration (Corentin, 10/12/2026).
    const bustes = [...corps.querySelectorAll<HTMLImageElement>(':scope > .mc-portrait')];
    if (f.noms && bustes.length === 2) {
      const rang = document.createElement('div');
      rang.className = 'mc-duo';
      bustes.forEach((img, i) => { const fig = document.createElement('figure'), leg = document.createElement('figcaption'); leg.textContent = f.noms![i]; fig.append(img, leg); rang.append(fig); });
      corps.append(rang);
    }
  }
  const nom = document.createElement('h2');
  // En bulle : le rôle du personnage est présenté à la première rencontre, sur un onglet au-dessus de la bulle ;
  // ensuite, seul son nom reste.
  const qr = bulles ? nomEtRole(f.nom) : { nom: f.nom, role: null };
  nom.textContent = qr.nom;
  if (corps.querySelector('.mc-duo')) nom.classList.add('mc-nom-lu'); // les noms sont sous les bustes : le titre reste pour la lecture d'écran
  if (bulles && rolePresente !== f.nom) rolePresente = null;
  if (qr.role && (rolePresente === f.nom || !dejaRencontre(S.collection.rencontres, f.nom))) {
    const role = document.createElement('div');
    role.className = 'mc-role';
    role.textContent = qr.role;
    corps.append(role);
    // Noté tout de suite dans la sauvegarde : la prochaine fois, seul le nom restera.
    rolePresente = f.nom;
    if (!dejaRencontre(S.collection.rencontres, f.nom)) { S.collection.rencontres = [...(S.collection.rencontres ?? []), f.nom]; sauver(S.collection); }
  }
  corps.append(nom);
  if (f.texte) { const t = document.createElement('p'); t.textContent = f.texte; corps.append(t); }
  // Un forain, un comptoir ou un personnage d'une marque partenaire : la mention « Publicité » (15/12/2026).
  const pub = f.pub ?? (devantMoi && f0.nom === devantMoi.nom ? marqueDuPerso(devantMoi.id) : null);
  if (pub) { const m = document.createElement('span'); m.className = 'mention-pub'; m.textContent = textePub(pub); corps.append(m); }
  // Avant un combat du monde : le style de lutte de l'adversaire, un mot simple et une courte phrase (Corentin, 10/12/2026).
  const styleAdv = combat ? styleCombatMonde(combat, { gardien: defiGardien, ile: defiIle }) : null;
  if (styleAdv) {
    const bloc = document.createElement('div'), etiquette = document.createElement('span'), mot = document.createElement('b'), phrase = document.createElement('span');
    bloc.className = 'mc-style'; bloc.dataset.style = styleAdv.mot;
    etiquette.className = 'mc-style-titre'; etiquette.textContent = 'Style de lutte';
    mot.textContent = styleAdv.mot;
    phrase.className = 'mc-style-phrase'; phrase.textContent = styleAdv.phrase;
    bloc.append(etiquette, mot, phrase);
    corps.append(bloc);
  }
  // Avant un combat contre un lutteur du monde : sa carte est montrée « en jeu » (si la victoire la donne).
  const enjeu = f.enjeu ? blocEnjeu(f.enjeu.carte, f.enjeu.source) : null;
  if (enjeu) corps.append(enjeu);
  if (f.choix.length) {
    const liste = document.createElement('div');
    liste.className = 'mc-choix';
    for (const c of f.choix) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.nom;
      if (c.action) b.dataset.action = c.action;
      const fond = bannieres ? fondDuChoix(c) : null;
      if (fond) { b.classList.add('mc-banniere'); b.style.setProperty('--mc-fond', `url(${IMG}ui/fonds/${fond}.webp)`); }
      b.addEventListener('click', () => agir(c, f.nom));
      liste.append(b);
    }
    if (combat && combatPassable(combat) && versionApercu) {
      const passer = document.createElement('button');
      passer.type = 'button'; passer.className = 'mc-passer'; passer.dataset.passer = combat;
      passer.textContent = 'Passer (victoire)';
      passer.addEventListener('click', () => passerCombat(combat));
      liste.append(passer);
    }
    const refuser = combat ? document.createElement('button') : null;
    if (refuser) {
      refuser.type = 'button'; refuser.className = 'mc-refuser'; refuser.textContent = '✕';
      refuser.setAttribute('aria-label', 'Refuser le combat');
      refuser.addEventListener('click', refuserCombat);
    }
    if (bulles) {
      const reponse = document.createElement('div'), moi = document.createElement('img');
      reponse.className = 'mc-reponse';
      teinter(reponse, couleursJoueur(lireAvatar(S.collection.avatar), style));
      moi.className = 'mc-joueur'; busteJoueur(moi);
      moi.addEventListener('error', () => { moi.remove(); reponse.classList.add('mc-sans-joueur'); });
      reponse.append(moi, liste);
      if (refuser) reponse.append(refuser);
      carte.append(reponse);
    } else { carte.append(liste); if (refuser) carte.append(refuser); }
  }
  if (bandeau) carte.append(croix);
  voile.append(carte);
  if (f.modale && !f.forcee) voile.addEventListener('click', (ev) => { if (ev.target === voile) fermerPetite(); });
  couche.append(voile);
  petite = voile;
}

// Le choix du personnage (Corentin, 09/12/2026) : au début de l'aventure, « Lutteur » ou « Lutteuse », chacun de son
// côté avec son portrait. Tant qu'il n'a pas choisi, la fenêtre revient à chaque entrée dans le monde.
function choisirAvatar() {
  if (!couche || lireAvatar(S.collection.avatar)) return;
  oterPetite();
  signature = 'avatar';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div');
  voile.className = 'monde-voile';
  const carte = document.createElement('div');
  carte.className = 'monde-carte mc-sans-image';
  carte.setAttribute('role', 'dialog');
  carte.setAttribute('aria-label', 'Qui es-tu ?');
  const nom = document.createElement('h2'), texte = document.createElement('p'), liste = document.createElement('div');
  nom.textContent = 'Qui es-tu, Coach ?';
  texte.textContent = 'Choisis ton personnage pour l’aventure. Tu pourras en changer dans ton profil.';
  liste.className = 'mc-choix mc-avatars';
  for (const a of REGLES.monde.avatars) {
    const b = document.createElement('button'), img = document.createElement('img'), t = document.createElement('span');
    b.type = 'button'; b.dataset.avatar = a;
    img.src = `${IMG}ui/joueur-${a}.webp`; img.alt = '';
    t.textContent = a === 'lutteuse' ? 'Lutteuse' : 'Lutteur';
    b.append(img, t);
    b.addEventListener('click', () => { S.collection.avatar = a; sauver(S.collection); fermerPetite(); rafraichirMonde(); });
    liste.append(b);
  }
  carte.append(nom, texte, liste);
  voile.append(carte);
  couche.append(voile);
  petite = voile;
}

// ---------- Les tenues du joueur (Corentin, 09/12/2026 ; règles : src/moteur/tenues.ts) ----------
// Le buste du joueur dans sa tenue ; image de la tenue absente (pas encore dessinée) : son buste de départ.
function busteJoueur(img: HTMLImageElement, tenue = tenuePortee(S.collection.tenues)) {
  const avatar = lireAvatar(S.collection.avatar) ?? 'lutteur', base = `${IMG}${imageJoueur(avatar, REGLES.tenues.defaut)}`;
  img.alt = '';
  img.addEventListener('error', () => { if (!img.src.endsWith(base)) img.src = base; }, { once: true });
  img.src = `${IMG}${imageJoueur(avatar, tenue)}`;
}

// Le casier « Mes tenues » du Vestiaire : les tenues gagnées se mettent d'un appui, les autres disent comment les gagner.
// En dessous, les skins : l'apparence 3D des personnes dont le joueur possède une carte (rien si aucun n'est proposé).
function fenetreTenues() {
  if (!couche) return;
  oterPetite();
  signature = 'tenues';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const e = lireTenues(S.collection.tenues), T = REGLES.tenues;
  const voile = document.createElement('div'), carte = document.createElement('div'), croix = document.createElement('button');
  voile.className = 'monde-voile';
  carte.className = 'monde-carte mc-sans-image mc-tenues';
  carte.setAttribute('role', 'dialog');
  carte.setAttribute('aria-label', 'Mes tenues');
  croix.type = 'button'; croix.className = 'monde-croix'; croix.setAttribute('aria-label', 'Fermer'); croix.textContent = '✕';
  croix.addEventListener('click', fermerPetite);
  const nom = document.createElement('h2'), liste = document.createElement('div');
  nom.textContent = 'Mes tenues';
  liste.className = 'mc-choix mc-avatars';
  for (const t of T.liste) {
    const b = document.createElement('button'), img = document.createElement('img'), titre = document.createElement('span'), detail = document.createElement('small');
    const gagnee = e.debloquees.includes(t);
    b.type = 'button'; b.dataset.tenue = t; b.disabled = !gagnee;
    b.classList.toggle('on', e.portee === t);
    busteJoueur(img, t);
    titre.textContent = T.noms[t];
    detail.textContent = e.portee === t ? 'Portée' : gagnee ? 'Mettre' : `🔒 ${T.conditions[t]}`;
    b.append(img, titre, detail);
    b.addEventListener('click', () => { S.collection.tenues = porterTenue(S.collection.tenues, t).etat; sauver(S.collection); jouer('pop'); if (S.lieuMonde) habillerPourLeLieu(S.lieuMonde); fenetreTenues(); });
    liste.append(b);
  }
  carte.append(croix, nom, liste);
  const ctx = contexteSkins(), skins = skinsProposes(ctx), TS = REGLES.skins.textes;
  if (skins.length) {
    const titre = document.createElement('h3'), aide = document.createElement('p'), rangee = document.createElement('div');
    const porte = skinPorte(S.collection.skin, ctx)?.id ?? null;
    titre.className = 'mc-skins-titre'; titre.textContent = TS.titre;
    aide.className = 'mc-skins-aide'; aide.textContent = TS.aide;
    rangee.className = 'mc-skins';
    const bouton = (id: string | null, nomSkin: string, image: (img: HTMLImageElement) => void) => {
      const b = document.createElement('button'), img = document.createElement('img'), t = document.createElement('span'), d = document.createElement('small');
      b.type = 'button'; b.dataset.skin = id ?? 'aucun';
      b.classList.toggle('on', porte === id);
      img.alt = ''; image(img);
      t.textContent = nomSkin;
      d.textContent = porte === id ? TS.porte : TS.mettre;
      b.append(img, t, d);
      b.addEventListener('click', () => { if (mettreSkin(id)) fenetreTenues(); });
      rangee.append(b);
    };
    bouton(null, TS.aucun, (img) => busteJoueur(img, e.portee));
    for (const s of skins) bouton(s.id, s.nom, (img) => { img.src = `${IMG}${imageSkin(s)}`; });
    carte.append(titre, aide, rangee);
  }
  voile.append(carte);
  couche.append(voile);
  petite = voile;
}

// ---------- Le présentoir (étape C de la refonte, Corentin 10/12/2026) : une section affichée dans le monde ----------
// Le monde s'assombrit, un seul élément est montré en grand, on glisse pour passer au suivant (règles :
// src/moteur/presentoir.ts). Les explications longues sont derrière le « ? ».
let rechargeAmis = false;
type PresentoirOuvert = Presentoir & { cle: string; rang: number; aideOuverte?: boolean; acheter: (a: ArticlePresentoir, rang: number) => void };
const dernierRang: Record<string, number> = {}; // un présentoir à ruban se rouvre où on l'a laissé (retour d'une fiche)
const enClasseur: Record<string, boolean> = {}; // … et dans l'affichage qu'on avait choisi (ruban ou classeur)
const ICONE_CLASSEUR = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="9.5" y="3" width="5" height="5" rx="1"/><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="3" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><rect x="16" y="9.5" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/><rect x="9.5" y="16" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/></g></svg>';
const ICONE_RUBAN = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><rect x="7.5" y="3" width="9" height="13" rx="1.5"/><rect x="2" y="6" width="3.5" height="8" rx="1" opacity=".55"/><rect x="18.5" y="6" width="3.5" height="8" rx="1" opacity=".55"/><rect x="4" y="19" width="16" height="2" rx="1"/></g></svg>';
const filtresPresentoir = (o: Presentoir) => (o.filtres ?? []).map((f) => `<div class="mp-filtres" role="group" aria-label="${echap(f.nom)}">${f.choix.map((c) => `<button type="button" class="${c.on ? 'on' : ''}" data-mp-filtre="${echap(f.groupe)}" data-val="${echap(c.val)}" aria-pressed="${c.on}">${echap(c.nom)}</button>`).join('')}</div>`).join('');

// Le champ « Chercher un nom » d'un présentoir (la Forge) : il s'applique quand on valide, pour ne pas fermer le clavier à
// chaque lettre (le présentoir se redessine).
const recherchePresentoir = (o: Presentoir) => (o.chercher ? `<div class="mp-recherche"><input type="search" data-mp-recherche value="${echap(o.recherche ?? '')}" placeholder="Chercher un nom" aria-label="Chercher une carte par son nom" enterkeyhint="search" autocomplete="off" spellcheck="false">${o.recherche ? '<button type="button" data-mp-effacer aria-label="Effacer la recherche">✕</button>' : ''}</div>` : '');
function brancherRecherche(o: PresentoirOuvert, boite: HTMLElement) {
  const champ = boite.querySelector<HTMLInputElement>('[data-mp-recherche]');
  // Une seule fois : en redessinant, le champ retiré perd le focus et « change » repartirait pendant le retrait.
  let fait = false;
  const valider = (texte: string) => { if (fait || texte === (o.recherche ?? '')) return; fait = true; o.chercher?.(texte); ouvrirPresentoir(o.cle, 0); };
  champ?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(champ.value); } });
  champ?.addEventListener('change', () => valider(champ.value));
  boite.querySelector('[data-mp-effacer]')?.addEventListener('click', () => { jouer('pop'); valider(''); });
}
// Des filtres qui ne laissent rien : le haut du présentoir (filtres, recherche) et une phrase, pour changer de filtre.
function fenetrePresentoirVide(o: PresentoirOuvert) {
  if (!couche) return;
  oterPetite();
  signature = `presentoir-${o.cle}`;
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = 'monde-presentoir';
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', o.titre);
  boite.innerHTML = `
    <div class="mp-haut"><h2>${echap(o.titre)}</h2>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    ${filtresPresentoir(o)}${recherchePresentoir(o)}
    <p class="mp-vide-filtres">${echap(o.videFiltres ?? '')}</p>
    <div class="mp-pastilles">${o.pastilles}</div>`;
  boite.querySelector('[data-mp-fermer]')?.addEventListener('click', () => (o.retour ? ouvrirPresentoir(o.retour) : fermerPetite()));
  boite.querySelectorAll<HTMLElement>('[data-mp-filtre]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); o.filtrer?.(b.dataset.mpFiltre!, b.dataset.val!); ouvrirPresentoir(o.cle, 0); }));
  brancherRecherche(o, boite);
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}

function fenetrePresentoir(o: PresentoirOuvert) {
  if (!couche) return;
  if (!o.articles.length) return fenetrePresentoirVide(o);
  oterPetite();
  signature = `presentoir-${o.cle}`;
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const v = vuePresentoir(o.rang, o.articles.length), a = o.articles[v.rang], pieces = o.monnaie?.solde ?? S.collection.dollars, ok = !a.pris && (a.libre || pieces >= a.prix);
  const ico = o.monnaie?.ico ?? icone('piece', 'prix-ico'), monnaie = o.monnaie?.nom ?? 'pièces';
  if (o.ruban) dernierRang[o.cle] = v.rang;
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = 'monde-presentoir';
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', o.titre);
  const cote = (i: number | null, c: string) => (i === null ? '' : `<button type="button" class="mp-cote ${c}" data-mp-aller="${i}" aria-label="${echap(o.articles[i].nom)}">${o.articles[i].visuel}</button>`);
  boite.innerHTML = `
    <div class="mp-haut"><h2>${echap(o.titre)}</h2>
      ${o.sansSolde ? '' : `<span class="mp-pieces">${ico}<b>${pieces.toLocaleString('fr-FR')}</b></span>`}
      ${o.classeur ? `<button type="button" class="mp-aide-bouton mp-mode" data-mp-classeur aria-label="Voir en classeur">${ICONE_CLASSEUR}</button>` : ''}
      <button type="button" class="mp-aide-bouton" data-mp-aide aria-label="Explications" aria-expanded="${o.aideOuverte ? 'true' : 'false'}">?</button>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    ${o.pub ? mentionPub(o.pub) : ''}${filtresPresentoir(o)}${recherchePresentoir(o)}
    ${o.articles.length > 1 && !o.filtres?.length && !o.chercher ? '<p class="mp-consigne">Glisse pour choisir</p>' : ''}
    <div class="mp-scene" data-mp-scene>${cote(v.avant, 'mp-avant')}${cote(v.apres, 'mp-apres')}<div class="mp-centre">${a.visuel}</div>
      ${v.avant !== null ? `<button type="button" class="mp-fleche mp-f-avant" data-mp-aller="${v.avant}" aria-label="Précédent">‹</button>` : ''}
      ${v.apres !== null ? `<button type="button" class="mp-fleche mp-f-apres" data-mp-aller="${v.apres}" aria-label="Suivant">›</button>` : ''}</div>
    <div class="mp-bas"><h3>${echap(a.nom)}</h3><p class="mp-sous">${echap(a.sous)}</p>
      <button type="button" class="prix-bouton ${ok ? 'achat' : 'indispo'} mp-acheter" data-mp-acheter ${a.libre ? 'data-mp-libre' : ''} ${ok ? '' : 'disabled'} aria-label="${a.libre ? `${echap(a.nom)} : ${echap(a.etiquette ?? '')}` : `Acheter ${echap(a.nom)} pour ${a.prix} ${monnaie}`}">${a.etiquette ?? `${a.prix.toLocaleString('fr-FR')} ${ico}`}</button>
      ${ok || a.pris ? '' : `<small class="mp-manque">encore ${(a.prix - pieces).toLocaleString('fr-FR')} ${monnaie}</small>`}
      ${o.ruban ? `<div class="mp-ruban" data-mp-ruban>${o.articles.map((x, i) => `<button type="button" class="${i === v.rang ? 'on' : ''}" data-mp-aller="${i}" aria-label="${echap(x.nom)}">${x.mini ?? ''}</button>`).join('')}</div><p class="mp-points mp-compte">${v.rang + 1} / ${o.articles.length}</p>`
        : o.articles.length > REGLES.monde.presentoir.pointsMax ? `<p class="mp-points mp-compte">${v.rang + 1} / ${o.articles.length}</p>` : `<div class="mp-points" aria-hidden="true">${o.articles.map((_, i) => `<i class="${i === v.rang ? 'on' : ''}"></i>`).join('')}</div>`}</div>
    <div class="mp-pastilles">${o.pastilles}</div>
    ${o.aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-mp-aide aria-label="Fermer les explications">✕</button>${o.aide}</div>` : ''}`;
  const aller = (rang: number, aide = false) => fenetrePresentoir({ ...o, rang, aideOuverte: aide });
  boite.querySelectorAll<HTMLElement>('[data-mp-aller]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); aller(Number(b.dataset.mpAller)); }));
  boite.querySelectorAll<HTMLElement>('[data-mp-aide]').forEach((b) => b.addEventListener('click', () => aller(v.rang, !o.aideOuverte)));
  boite.querySelector('[data-mp-fermer]')?.addEventListener('click', () => (o.retour ? ouvrirPresentoir(o.retour) : fermerPetite()));
  boite.querySelectorAll<HTMLElement>('[data-mp-filtre]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); o.filtrer?.(b.dataset.mpFiltre!, b.dataset.val!); ouvrirPresentoir(o.cle, 0); }));
  brancherRecherche(o, boite);
  boite.querySelector('[data-mp-acheter]')?.addEventListener('click', () => o.acheter(a, v.rang));
  boite.querySelector('[data-mp-classeur]')?.addEventListener('click', () => { jouer('pop'); enClasseur[o.cle] = true; fenetreClasseur({ ...o, rang: v.rang, aideOuverte: false }); });
  // Glisser le doigt sur la scène : au suivant ou au précédent.
  const scene = boite.querySelector<HTMLElement>('[data-mp-scene]');
  let x0: number | null = null;
  scene?.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  scene?.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const suivant = glisserPresentoir(v.rang, e.clientX - x0, o.articles.length);
    x0 = null;
    if (suivant !== v.rang) { jouer('pop'); aller(suivant); }
  });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
  // Le ruban reste centré sur l'élément montré.
  const ruban = boite.querySelector<HTMLElement>('[data-mp-ruban]'), ici = ruban?.querySelector<HTMLElement>('.on');
  if (ruban && ici) ruban.scrollLeft = ici.offsetLeft - (ruban.clientWidth - ici.offsetWidth) / 2;
}

// ---------- Le classeur (Corentin, 10/12/2026) : les éléments d'un présentoir rangés par pages qu'on tourne ----------
// Même contenu que le présentoir (mêmes filtres, même « ? », même croix) : seul l'affichage change. Toucher une carte
// fait ce que fait son bouton dans le présentoir (pour la collection : ouvrir sa fiche). Règles : src/moteur/presentoir.ts.
function fenetreClasseur(o: PresentoirOuvert) {
  if (!couche) return;
  oterPetite();
  signature = `classeur-${o.cle}`;
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const n = o.articles.length, pg = pageClasseur(pageDuRang(o.rang, n), n);
  dernierRang[o.cle] = Math.min(Math.max(o.rang, pg.debut), pg.fin - 1);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = 'monde-presentoir mp-en-classeur';
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', `${o.titre} : classeur`);
  const cases = o.articles.slice(pg.debut, pg.fin).map((x, i) => `<button type="button" data-mp-case="${pg.debut + i}" aria-label="${echap(x.nom)} : ${echap(x.etiquette ?? 'voir')}">${x.visuel}</button>`).join('');
  const vides = '<i aria-hidden="true"></i>'.repeat(cartesParPage() - (pg.fin - pg.debut));
  boite.innerHTML = `
    <div class="mp-haut"><h2>${echap(o.titre)}</h2>
      <button type="button" class="mp-aide-bouton mp-mode" data-mp-ruban-mode aria-label="Voir une carte à la fois">${ICONE_RUBAN}</button>
      <button type="button" class="mp-aide-bouton" data-mp-aide aria-label="Explications" aria-expanded="${o.aideOuverte ? 'true' : 'false'}">?</button>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    ${filtresPresentoir(o)}
    <div class="mp-classeur" data-mp-pages style="--colonnes:${REGLES.monde.classeur.colonnes}">${cases}${vides}</div>
    <div class="mp-tourner">
      <button type="button" data-mp-page="${pg.avant ?? ''}" ${pg.avant === null ? 'disabled' : ''} aria-label="Page précédente">‹</button>
      <p class="mp-compte">Page ${pg.page + 1} / ${pg.pages}</p>
      <button type="button" data-mp-page="${pg.apres ?? ''}" ${pg.apres === null ? 'disabled' : ''} aria-label="Page suivante">›</button></div>
    <div class="mp-pastilles">${o.pastilles}</div>
    ${o.aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-mp-aide aria-label="Fermer les explications">✕</button>${o.aide}</div>` : ''}`;
  const page = (p: number, aide = false) => fenetreClasseur({ ...o, rang: p * cartesParPage(), aideOuverte: aide });
  boite.querySelectorAll<HTMLButtonElement>('[data-mp-page]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) { jouer('pop'); page(Number(b.dataset.mpPage)); } }));
  boite.querySelectorAll<HTMLElement>('[data-mp-aide]').forEach((b) => b.addEventListener('click', () => page(pg.page, !o.aideOuverte)));
  boite.querySelector('[data-mp-fermer]')?.addEventListener('click', () => (o.retour ? ouvrirPresentoir(o.retour) : fermerPetite()));
  boite.querySelectorAll<HTMLElement>('[data-mp-filtre]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); o.filtrer?.(b.dataset.mpFiltre!, b.dataset.val!); ouvrirPresentoir(o.cle, 0); }));
  boite.querySelector('[data-mp-ruban-mode]')?.addEventListener('click', () => { jouer('pop'); enClasseur[o.cle] = false; fenetrePresentoir({ ...o, rang: dernierRang[o.cle], aideOuverte: false }); });
  boite.querySelectorAll<HTMLElement>('[data-mp-case]').forEach((b) => b.addEventListener('click', () => {
    const r = Number(b.dataset.mpCase); dernierRang[o.cle] = r;
    if (o.voirEnGrand) { jouer('pop'); enClasseur[o.cle] = false; return fenetrePresentoir({ ...o, rang: r, aideOuverte: false }); } // le mur des amis : la carte en grand
    o.acheter(o.articles[r], r);
  }));
  // Glisser le doigt sur la page : on la tourne.
  const pages = boite.querySelector<HTMLElement>('[data-mp-pages]');
  let x0: number | null = null;
  pages?.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  pages?.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const suivante = tournerClasseur(pg.page, e.clientX - x0, n);
    x0 = null;
    if (suivante !== pg.page) { jouer('pop'); page(suivante); }
  });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}

// ---------- Le tapis de l'équipe (étape C, Corentin 10/12/2026) : « Mon équipe » sur le monde ----------
// Depuis le 10/12/2026, le choix « Mon équipe » du monde ouvre l'équipe DU MONDE (ecrans/equipe-monde.ts) ; ce tapis,
// l'équipe des tournois, s'ouvre par son bouton « Mon équipe des tournois ».
// Le dessin est dans tapis-equipe.ts. Toucher un lutteur montre « Fiche » et « Changer » ; « Changer », une place vide
// ou le coach vide ouvrent le présentoir du choix (presentoirs.ts, « equipe-choix »), dont la croix ramène ici.
function fenetreEquipe(choisi: string | null = null, aideOuverte = false) {
  if (!couche) return;
  oterPetite();
  signature = 'equipe';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = 'monde-presentoir me-tapis';
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', 'Mon équipe');
  boite.innerHTML = dessinTapis(choisi, aideOuverte);
  const choisir = (pour: Parameters<typeof preparerChoixEquipe>[0]) => { preparerChoixEquipe(pour); ouvrirPresentoir('equipe-choix', 0); };
  boite.querySelector('[data-mp-fermer]')?.addEventListener('click', fermerPetite);
  boite.querySelectorAll<HTMLElement>('[data-me-aide]').forEach((b) => b.addEventListener('click', () => fenetreEquipe(choisi, !aideOuverte)));
  boite.querySelectorAll<HTMLElement>('[data-me-onglet]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.meOnglet), err = changerEquipeActive(S.collection, i);
    if (err) return ouvrirPetite({ nom: `Équipe ${i + 1}`, texte: `${err} Ton niveau de compte monte avec les médailles gagnées en combat.`, choix: [{ nom: 'Retour', action: 'equipeTournois' }], modale: true });
    sauver(S.collection); jouer('pop'); fenetreEquipe();
  }));
  boite.querySelectorAll<HTMLElement>('[data-me-carte]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); fenetreEquipe(b.dataset.meCarte === choisi ? null : b.dataset.meCarte!); }));
  boite.querySelector('[data-me-ajouter]')?.addEventListener('click', () => choisir('equipe'));
  boite.querySelector('[data-me-coach-vide]')?.addEventListener('click', () => choisir('coach'));
  boite.querySelector<HTMLElement>('[data-me-changer]')?.addEventListener('click', (ev) => { const id = (ev.currentTarget as HTMLElement).dataset.meChanger!; choisir(id === coachDe(S.collection) ? 'coach' : { remplacer: id }); });
  boite.querySelector<HTMLElement>('[data-me-fiche]')?.addEventListener('click', (ev) => {
    const id = (ev.currentTarget as HTMLElement).dataset.meFiche!;
    fenetreFiche(id, 'equipe');
  });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
  // Équipe engagée dans le championnat : le verrou se lit en ligne ; s'il change, on redessine.
  if (!aideOuverte && !choisi) void lireChampionnat().then((change) => { if (change && signature === 'equipe' && voile.isConnected) fenetreEquipe(); }).catch(() => undefined);
}

// ---------- Mon Club sur le monde (étape C, QCM du 10/12/2026 : le mur des places + le chemin des paliers) ----------
// Le dessin est dans club-monde.ts. Une place libre ouvre le présentoir du choix (« club-choix »), un lutteur touché
// montre « Fiche », « Changer » et « Libérer ». « Paliers du club » montre le chemin ; sa croix ramène au mur.
function fenetreClub(vue: 'mur' | 'paliers' = 'mur', choisi: string | null = null, aideOuverte = false) {
  if (!couche) return;
  recompenseClub(); // un niveau gagné depuis la dernière visite : son booster va dans les récompenses à ouvrir
  const niv = niveauClub(S.collection);
  if (!niv) return ouvrirPetite({ nom: 'Mon Club', texte: `Mon Club s’ouvre à ${REGLES.club.medaillesOuverture} médailles (tu en as ${S.collection.medailles}). Gagne des combats : +1 médaille contre l’ordinateur, +2 en ligne.`, choix: [], modale: true });
  oterPetite();
  signature = `club-${vue}`;
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = `monde-presentoir cm-club cm-vue-${vue}`;
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', vue === 'mur' ? 'Mon Club' : 'Paliers du club');
  boite.innerHTML = vue === 'mur' ? dessinClub(choisi, aideOuverte) : dessinChemin(aideOuverte);
  const sur = (sel: string, f: (b: HTMLElement) => void) => boite.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => f(b)));
  sur('[data-cm-aide]', () => fenetreClub(vue, choisi, !aideOuverte));
  sur('[data-mp-fermer]', () => (vue === 'paliers' ? fenetreClub() : fermerPetite()));
  sur('[data-cm-mur]', () => { jouer('pop'); fenetreClub(); });
  sur('[data-cm-paliers]', () => { jouer('pop'); fenetreClub('paliers'); });
  sur('[data-cm-lutteur]', (b) => { jouer('pop'); fenetreClub('mur', b.dataset.cmLutteur === choisi ? null : b.dataset.cmLutteur!); });
  sur('[data-cm-recruter]', () => { preparerChoixClub(null); ouvrirPresentoir('club-choix', 0); });
  sur('[data-cm-changer]', (b) => { preparerChoixClub(b.dataset.cmChanger!); ouvrirPresentoir('club-choix', 0); });
  sur('[data-cm-fiche]', (b) => fenetreFiche(b.dataset.cmFiche!, 'club'));
  sur('[data-cm-liberer]', (b) => { libererPlace(S.collection, b.dataset.cmLiberer!); sauver(S.collection); jouer('pop'); fenetreClub(); });
  sur('[data-cm-recompenses]', () => { fermerPetite(); void recompenseSurPlace('recompenses'); });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}

// ---------- Les Quêtes du jour sur le monde (étape C, QCM du 10/12/2026 : le tableau d'affiches) ----------
// Le dessin est dans quetes-monde.ts. Toucher une affiche montre « y aller » et « Changer » ; « y aller » ouvre
// l'écran où faire la quête, avec le bon réglage déjà choisi (comme sur l'ancienne page).
// Le Tableau des quêtes a deux onglets (Corentin, 12/12/2026) : les quêtes du jour, et les missions (la même liste que
// dans la montre : mission principale, quêtes secondaires suivies, les autres à suivre).
function fenetreQuetes(choisie: number | null = null, aideOuverte = false, message = '', onglet: 'jour' | 'missions' = 'jour') {
  if (!couche) return;
  oterPetite();
  noterEtatQuetes({ type: 'etat' });
  if (quetesNouvelles(S.collection)) { quetesVues(S.collection); sauver(S.collection); }
  signature = 'quetes';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = `monde-presentoir qm-quetes${onglet === 'missions' ? ' mt-montre qm-missions' : ''}`;
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', onglet === 'missions' ? MOTS_MISSIONS.onglet : 'Quêtes du jour');
  const onglets = `<div class="mt-onglets" role="tablist">
      <button type="button" role="tab" data-qm-onglet="jour" aria-selected="${onglet === 'jour'}">Quêtes du jour</button>
      <button type="button" role="tab" data-qm-onglet="missions" aria-selected="${onglet === 'missions'}">${MOTS_MISSIONS.onglet}</button></div>`;
  const v = vueMissionsMonde();
  boite.innerHTML = onglet === 'missions'
    ? `<div class="mp-haut"><h2>${MOTS_MISSIONS.onglet}</h2><button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>${onglets}<div class="mt-panneau">${dessinMissions(v)}</div>`
    : dessinQuetes(choisie, aideOuverte, message).replace(/(<div class="mp-haut">[\s\S]*?<\/div>)/, `$1${onglets}`);
  boite.querySelectorAll<HTMLElement>('[data-qm-onglet]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); fenetreQuetes(null, false, '', b.dataset.qmOnglet === 'missions' ? 'missions' : 'jour'); }));
  if (onglet === 'missions') brancherGestesMissions(boite, () => fenetreQuetes(null, false, '', 'missions'));
  const sur = (sel: string, f: (b: HTMLElement) => void) => boite.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => f(b)));
  sur('[data-qm-aide]', () => fenetreQuetes(choisie, !aideOuverte));
  sur('[data-mp-fermer]', () => fermerPetite());
  sur('[data-qm-affiche]', (b) => { jouer('pop'); const i = Number(b.dataset.qmAffiche); fenetreQuetes(i === choisie ? null : i); });
  sur('[data-qm-changer]', (b) => {
    const erreur = changerQuete(S.collection, jourDe(), Number(b.dataset.qmChanger));
    sauver(S.collection); jouer('pop');
    fenetreQuetes(erreur ? choisie : null, false, erreur ?? '');
  });
  sur('[data-qm-aller]', (b) => {
    const d = destinationQuete(b.dataset.qmAller!);
    if (!d) return;
    if (d.reglage === 'fort') { S.collection.niveau = 'fort'; S.infiniChoisi = false; S.enchainementChoisi = false; sauver(S.collection); }
    if (d.reglage === 'enchainement') { S.enchainementChoisi = true; S.infiniChoisi = false; }
    if (d.reglage === 'infini') { S.infiniChoisi = true; S.enchainementChoisi = false; }
    fermerPetite();
    ouvrirSection(d.bouton, d.lien);
  });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}

// ---------- Le code créateur sur le monde (Corentin, 10/12/2026 : chaque outil de l'ancienne Collection à sa place) ----------
// Le champ du code et les créateurs déjà débloqués. Mêmes règles qu'avant (createurs.ts : brancherCodeCreateur).
function fenetreCodeMonde() {
  if (!couche) return;
  oterPetite();
  signature = 'code-createur';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = 'monde-presentoir cc-code';
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', 'Code créateur');
  const crs = S.collection.createurs;
  boite.innerHTML = `<div class="mp-haut"><h2>Code créateur</h2><button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    ${blocCodeCreateur()}
    ${crs.length ? `<p class="note cc-debloques">Créateurs débloqués : <b>${crs.map((cr) => echap(cr.nom)).join(', ')}</b>. Leurs défis se relèvent à la Scène des Créateurs, sur l’Île Sociale.</p>` : ''}`;
  boite.querySelector('[data-mp-fermer]')?.addEventListener('click', () => fermerPetite());
  brancherCodeCreateur(boite, () => { majAffichageMonde(); fenetreCodeMonde(); });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}

// ---------- Le Pass Lutteur sur le monde (étape C, QCM du 10/12/2026 : le chemin, et le palier en grand) ----------
// Le dessin est dans pass-monde.ts. Un palier touché s'ouvre en présentoir (« pass-palier ») ; sa croix ramène ici.
let pagePass: number | null = null; // la page du chemin montrée (null : celle du prochain palier)
let ongletPass: OngletPass = 'chemin';
function fenetrePass(aideOuverte = false, message = '') {
  if (!couche) return;
  oterPetite();
  signature = 'pass';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = `monde-presentoir pa-pass pa-vue-${ongletPass}`;
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', REGLES.pass.nom);
  boite.innerHTML = dessinPass(ongletPass, pagePass, aideOuverte, message);
  const sur = (sel: string, f: (b: HTMLElement) => void) => boite.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => f(b)));
  sur('[data-pa-aide]', () => fenetrePass(!aideOuverte));
  sur('[data-mp-fermer]', () => { pagePass = null; fermerPetite(); });
  sur('[data-pa-onglet]', (b) => { jouer('pop'); ongletPass = b.dataset.paOnglet as OngletPass; fenetrePass(); });
  sur('[data-pa-page]', (b) => { if ((b as HTMLButtonElement).disabled) return; jouer('pop'); pagePass = Math.max(0, Math.min(pagesDuChemin() - 1, Number(b.dataset.paPage))); fenetrePass(); });
  sur('[data-pa-palier]', (b) => { jouer('pop'); ouvrirPresentoir('pass-palier', Number(b.dataset.paPalier) - 1); });
  sur('[data-pa-tout]', () => {
    const d = aPrendre(S.collection, jourDe()), boosters: Booster[] = [];
    for (const [rangee, liste] of [['gratuit', d.gratuit], ['premium', d.premium]] as const)
      for (const n of liste) { const r = reclamer(S.collection, rangee, n, jourDe(), Math.random); if (typeof r !== 'string') boosters.push(...r.boosters); }
    sauver(S.collection);
    oterPetite();
    revelerPaquet({ titre: `${REGLES.pass.nom} : tes récompenses`, boosters, ouvert: false }, () => { majAffichageMonde(); fenetrePass(); });
  });
  // Débloquer : avec des pièces (le paiement en euros reste dans l'ancien écran, jamais dans l'aperçu d'essai).
  sur('[data-pa-debloquer]', () => {
    const prix = REGLES.pass.prixPieces;
    ouvrirPetite({ nom: `Débloquer le ${REGLES.pass.nom}`, modale: true,
      texte: `Pour toute la saison du mois : une récompense de plus à chaque palier (même ceux déjà atteints), et des quêtes du pass qui font monter les paliers plus vite. ${prix.toLocaleString('fr-FR')} pièces (tu en as ${S.collection.dollars.toLocaleString('fr-FR')}). Valable jusqu’à la fin de la saison en cours.`,
      choix: [{ nom: `Échanger ${prix.toLocaleString('fr-FR')} pièces`, action: 'pass', arg: 'acheter' }, ...(!versionApercu && !paiementsFermes() ? [{ nom: 'Payer en euros', ecran: '#pass' }] : []), { nom: 'Plus tard', action: 'pass' }] });
  });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}
function acheterPass() {
  const erreur = acheterPassPieces(S.collection, jourDe());
  if (erreur) return fenetrePass(false, erreur);
  sauver(S.collection);
  oterPetite();
  revelerPaquet({ titre: `${REGLES.pass.nom} débloqué`, boosters: [{ type: 'recompense', cartes: [], nouvelles: [], objets: [{ icone: 'pass', titre: `${REGLES.pass.nom} débloqué !`, texte: 'Prends tes récompenses et fais les quêtes du pass' }] }], ouvert: false, sansRecap: true }, () => { majAffichageMonde(); fenetrePass(); });
}

// ---------- La fiche d'une carte : « la carte équipée » (étape C, Corentin 10/12/2026) ----------
// Le dessin et les boutons sont dans fiche-monde.ts. `retour` : où ramène la croix (le tapis de l'équipe, ou un
// présentoir : celui de la collection). Un volet (objets, buffs, style, fiche détaillée…) se pose par-dessus.
function fenetreFiche(id: string, retour: string, volet: VoletFiche = null, message = '') {
  if (!couche) return;
  oterPetite();
  signature = `fiche-${id}`;
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const def = trouverLutteur(id);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = 'monde-presentoir fi-fiche';
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', def.nom);
  boite.innerHTML = dessinFiche(def, volet, message);
  brancherFiche(boite, def, volet, {
    aller: (v, m) => fenetreFiche(id, retour, v, m),
    fermer: () => ouvrirPresentoir(retour),
    changer: (x) => { preparerChoixEquipe(x === coachDe(S.collection) ? 'coach' : { remplacer: x }); ouvrirPresentoir('equipe-choix', 0); },
  });
  voile.append(boite);
  couche.append(voile);
  petite = voile;
}

// Ouvre un présentoir par son nom (src/page/ecrans/presentoirs.ts). L'appui sur le bouton d'un article : un refus
// s'affiche en petite fenêtre ; une question attend le « oui » ; une étape mène au présentoir suivant ; sinon ce qu'on
// a acheté s'ouvre comme une récompense, puis on revient au présentoir, au même endroit.
let ouiPresentoir: (() => void) | null = null; // ce que fait le « oui » de la question posée
function ouvrirPresentoir(cle: string, rang?: number) {
  if (cle === '@oui') { const f = ouiPresentoir; ouiPresentoir = null; return f?.(); }
  ouiPresentoir = null;
  if (cle === '@fermer') return fermerPetite(); // la fiche d'un lutteur du Club : sa croix rend la main au monde
  if (cle === 'carnet') return ouvrirCarnet(); // la carte d'un lutteur, ouverte depuis sa fiche du Carnet
  if (cle === 'equipe') return fenetreEquipe(); // le tapis de l'équipe : après le choix d'un lutteur, ou par sa croix
  if (cle === 'club') return fenetreClub(); // le mur des places : après un recrutement, ou par la croix d'une fiche
  if (cle === 'pass') return fenetrePass(); // le chemin du pass : par la croix d'un palier ouvert en grand
  const P0 = PRESENTOIRS[cle]?.();
  if (!P0) return;
  if (P0 instanceof Promise) return void P0.then((P) => { if (couche) montrerPresentoir(cle, P, rang); });
  montrerPresentoir(cle, P0, rang);
}
function montrerPresentoir(cle: string, P: Presentoir, rang?: number) {
  if (!P.articles.length && !P.videFiltres) return ouvrirPetite({ nom: P.titre, texte: P.vide ?? 'Rien à voir ici pour l’instant.', choix: P.retour ? [{ nom: 'Retour', action: 'presentoir', arg: P.retour }] : [], modale: true });
  if (P.pub) noterVisiteStand(P.pub, 'monde');
  const suite = (achat: Achat, r: number): void => {
    if (typeof achat === 'string') return ouvrirPetite({ nom: P.titre, texte: achat, choix: [{ nom: 'Retour', action: 'presentoir', arg: cle }], modale: true });
    if ('suite' in achat) return ouvrirPresentoir(achat.suite);
    if ('dehors' in achat) { fermerPetite(); return achat.dehors(); }
    if ('fiche' in achat) { dernierRang[cle] = r; return fenetreFiche(achat.fiche, cle); } // la croix de la fiche ramène ici, au même endroit
    if ('confirmer' in achat) {
      ouvrirPetite({ nom: P.titre, texte: achat.confirmer, choix: [{ nom: achat.bouton, action: 'presentoir', arg: '@oui' }, { nom: 'Annuler', action: 'presentoir', arg: cle }], modale: true });
      ouiPresentoir = () => suite(achat.oui(), r);
      return;
    }
    sauver(S.collection);
    if (!achat.echange) histoire({ type: 'achat' });
    oterPetite();
    revelerPaquet({ titre: achat.titre, boosters: achat.boosters, ouvert: false }, () => { majAffichageMonde(); ouvrirPresentoir(cle, r); });
  };
  // Le mur des amis : ses cartes au départ en classeur ; et leur liste se recharge (au plus une fois par minute).
  if (cle === 'cartes-amis' && !rechargeAmis) { rechargeAmis = true; void chargerCartesAmis(Object.keys(S.collection.amis)).then((change) => { rechargeAmis = false; if (change && signature.includes('cartes-amis')) ouvrirPresentoir(cle); }).catch(() => { rechargeAmis = false; }); }
  (P.classeur && (enClasseur[cle] ?? !!P.voirEnGrand) ? fenetreClasseur : fenetrePresentoir)({
    ...P, cle,
    rang: rang ?? (P.ruban && dernierRang[cle] !== undefined ? dernierRang[cle] : rangDepartPresentoir(P.articles.map((a) => (a.pris ? Infinity : a.prix)), P.monnaie?.solde ?? S.collection.dollars)),
    acheter: (a, r) => suite(a.acheter(), r),
  });
}

// Une tenue vient d'être gagnée : le joueur l'apprend en revenant dans le monde.
function annoncerTenues() {
  const e = lireTenues(S.collection.tenues);
  if (!couche || petite || !e.aAnnoncer.length) return;
  const noms = e.aAnnoncer.map((t) => REGLES.tenues.noms[t]).join(' et ');
  S.collection.tenues = tenuesAnnoncees(e);
  sauver(S.collection);
  jouer('pop');
  ouvrirPetite({ nom: e.aAnnoncer.length > 1 ? 'Nouvelles tenues !' : 'Nouvelle tenue !', texte: `Tu as gagné : ${noms}. Va au Vestiaire, au casier « Mes tenues », pour l’essayer.`, choix: [], modale: true });
}

// ---------- Le commentateur (Corentin, 09/12/2026 ; règles : src/moteur/commentateur.ts) ----------
// Une astuce de combat par jour. Après la première discussion et un petit délai : l'avis sur le jeu (une seule fois).
// Ensuite : un moment fort à partager, récompensé une fois par jour.
let commentPresente = '';
function fenetreCommentateur(nom: string) {
  // La présentation reste affichée toute la première discussion (la fenêtre est redessinée tant qu'on est devant lui).
  const jour = jourDe();
  if (!S.collection.commentateur?.premier) commentPresente = jour;
  const premiere = commentPresente === jour && (S.collection.commentateur?.premier ?? jour) === jour;
  let e = noterDiscussion(S.collection.commentateur, jour);
  // Aperçu d'essai : pas de serveur, l'avis en attente est validé tout seul à la visite suivante.
  if (versionApercu) e = validerAvis(e);
  const r = remettreCarteAvis(e, Math.random);
  if (r.carte) {
    const nouvelle = nbExemplaires(S.collection, r.carte) === 0;
    S.collection.exemplaires[r.carte] = nbExemplaires(S.collection, r.carte) + 1;
    S.collection.aOuvrir.push({ titre: 'Le commentateur : merci pour ton avis', source: 'quetes', boosters: [{ type: 'recompense', cartes: [r.carte], nouvelles: nouvelle ? [r.carte] : [] }] });
  }
  S.collection.commentateur = r.etat;
  sauver(S.collection);
  const astuce = `L’astuce du jour : ${astuceCommentateur(jour)}`;
  if (r.carte) {
    jouer('pop'); vibrer('marque'); enCours?.feter();
    ouvrirPetite({ nom, texte: 'Incroyable, Coach ! Ton avis a été lu, et il nous aide beaucoup. Pour te remercier : une carte mystère Légendaire t’attend à la boîte aux lettres !', choix: partageChoix(), modale: true });
    return rafraichirApresGain();
  }
  if (premiere) return ouvrirPetite({ nom, texte: `Mesdames et messieurs, voici le Coach ! Quel plaisir ! Moi, c’est J.M., et je commente tous les combats de l’archipel, et je ne m’en lasse jamais. ${astuce} Repasse me voir bientôt, j’aurai quelque chose à te demander.`, choix: [] });
  if (avisProposable(r.etat, jour)) return ouvrirPetite({ nom, texte: `Te revoilà, Coach, formidable ! Dis-moi : que penses-tu du jeu ? Ton avis compte énormément pour nous. ${astuce}`, choix: [{ nom: 'Laisser un avis', action: 'commentAvis' }] });
  const partage = partageRecompense(r.etat, jour) ? ` Et si tu partageais un moment fort avec tes amis ? Aujourd’hui : un booster rare et ${REGLES.commentateur.partage.pieces} pièces !` : partagePropose(r.etat) ? ' Tu as déjà eu ta récompense de partage aujourd’hui, mais tu peux encore partager, bien sûr !' : '';
  ouvrirPetite({ nom, texte: `Quelle ambiance aujourd’hui, Coach ! ${astuce}${partage}`, choix: partageChoix() });
}
const partageChoix = (): Choix[] => (partagePropose(S.collection.commentateur) ? [{ nom: 'Partager un moment fort', action: 'commentPartage' }] : []);

// L'avis : une note de 1 à 5 étoiles et un message. Un message vide n'est pas envoyé.
function fenetreAvisCommentateur(titre: string) {
  if (!couche) return;
  oterPetite();
  signature = 'avis-commentateur';
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  let note = 0;
  const voile = document.createElement('div'), carte = document.createElement('div'), croix = document.createElement('button');
  voile.className = 'monde-voile';
  carte.className = 'monde-carte mc-sans-image mc-avis';
  carte.setAttribute('role', 'dialog');
  carte.setAttribute('aria-label', 'Ton avis sur le jeu');
  croix.type = 'button'; croix.className = 'monde-croix'; croix.setAttribute('aria-label', 'Fermer'); croix.textContent = '✕';
  croix.addEventListener('click', fermerPetite);
  const nom = document.createElement('h2'), texte = document.createElement('p'), etoiles = document.createElement('div');
  const message = document.createElement('textarea'), erreur = document.createElement('p'), envoyer = document.createElement('button');
  nom.textContent = 'Ton avis sur le jeu';
  texte.textContent = 'Une note, et quelques mots : ce qui te plaît, ce qui te manque.';
  etoiles.className = 'mc-etoiles'; etoiles.setAttribute('role', 'group'); etoiles.setAttribute('aria-label', 'Ta note');
  for (let n = 1; n <= 5; n++) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = '★'; b.dataset.note = String(n); b.setAttribute('aria-label', `${n} étoile${n > 1 ? 's' : ''}`);
    b.addEventListener('click', () => { note = n; erreur.textContent = ''; etoiles.querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i < n)); });
    etoiles.append(b);
  }
  message.addEventListener('input', () => { erreur.textContent = ''; });
  message.maxLength = REGLES.commentateur.messageMax; message.rows = 4; message.placeholder = 'Ton message…'; message.setAttribute('aria-label', 'Ton message');
  erreur.className = 'mc-erreur'; erreur.setAttribute('role', 'alert');
  envoyer.type = 'button'; envoyer.className = 'principal'; envoyer.textContent = 'Envoyer mon avis';
  envoyer.addEventListener('click', () => {
    const jour = jourDe(), refus = refusAvis(S.collection.commentateur, jour, note, message.value);
    if (refus) { erreur.textContent = refus; return; }
    S.collection.commentateur = deposerAvis(S.collection.commentateur, jour, note, message.value).etat;
    sauver(S.collection);
    jouer('pop');
    ouvrirPetite({ nom: titre, texte: 'Merci, Coach, c’est noté ! Ton avis part chez l’équipe du jeu. Repasse me voir : il paraît qu’un avis qui nous aide est toujours bien récompensé…', choix: partageChoix(), modale: true });
    rafraichirApresGain();
  });
  carte.append(croix, nom, texte, etoiles, message, erreur, envoyer);
  voile.append(carte);
  couche.append(voile);
  petite = voile;
}

// La meilleure carte du joueur : la plus haute rareté actuelle (à égalité, la première de la liste).
function meilleureCarte() {
  let mieux: { def: (typeof LUTTEURS)[number]; rang: number } | null = null;
  for (const def of LUTTEURS) {
    if (!nbExemplaires(S.collection, def.id)) continue;
    const rang = NIVEAUX.indexOf(niveauCarte(def, gradeDe(S.collection, def.id)));
    if (!mieux || rang > mieux.rang) mieux = { def, rang };
  }
  return mieux;
}

// Les moments forts possibles aujourd'hui (trois au plus : exception voulue à `monde.choixMax`, comme le quiz).
function momentFort(quoi: MomentFort): Moment | null {
  const coach = S.collection.coach ?? 'Coach', carte = meilleureCarte();
  if (quoi === 'victoire') {
    const v = S.collection.derniereVictoire, def = v ? LUTTEURS.find((l) => l.id === v.lutteur) ?? carte?.def : null;
    if (!v || !def) return null;
    const fin = v.tombe ? 'par tombé' : `${v.moi} à ${v.lui}`;
    return { titre: v.tombe ? 'TOMBÉ !' : 'VICTOIRE !', sousTitre: `${def.nom} bat ${v.adversaire} ${fin}`, def, coach, texte: `Victoire ${fin} contre ${v.adversaire} sur Wrestling Battle Card ! Tu fais mieux ?` };
  }
  if (!carte) return null;
  const niveau = NIVEAUX[carte.rang];
  if (quoi === 'carte') return { titre: `${NOM_RARETE[niveau].toUpperCase()} !`, sousTitre: `${carte.def.nom}, ma meilleure carte`, def: carte.def, niveau, coach, texte: `Ma meilleure carte sur Wrestling Battle Card : ${carte.def.nom} (${NOM_RARETE[niveau]}). Et la tienne ?` };
  const n = niveauCompte(S.collection);
  return { titre: `NIVEAU ${n} !`, sousTitre: `Coach ${coach}, niveau ${n}`, def: carte.def, niveau, coach, texte: `Je suis coach niveau ${n} sur Wrestling Battle Card. Viens m’affronter !` };
}

function fenetreMoments(titre: string) {
  const noms: Record<MomentFort, string> = { victoire: 'Ma dernière victoire', carte: 'Ma meilleure carte', niveau: 'Mon niveau de coach' };
  const choix = (['victoire', 'carte', 'niveau'] as const).filter((m) => momentFort(m)).map((m) => ({ nom: noms[m], action: 'commentMoment' as const, arg: m }));
  if (!choix.length) return ouvrirPetite({ nom: titre, texte: 'Gagne un premier combat, Coach, et reviens me voir : on aura un beau moment à partager !', choix: [], modale: true });
  ouvrirPetite({ nom: titre, texte: 'Quel moment veux-tu partager, Coach ? Je prépare l’affiche !', choix, modale: true });
}

// Le joueur ouvre le partage : la récompense du jour est donnée à ce moment-là (une fois par jour), puis l'affiche part.
async function partagerMoment(titre: string, quoi: MomentFort) {
  const m = momentFort(quoi);
  if (!m) return;
  const r = noterPartage(S.collection.commentateur, jourDe());
  S.collection.commentateur = r.etat;
  if (r.pieces) S.collection.dollars += r.pieces;
  if (r.booster) S.collection.aOuvrir.push({ titre: 'Le commentateur : moment fort partagé', source: 'quetes', boosters: [ouvrirBooster(S.collection, Math.random, REGLES.commentateur.partage.booster)] });
  sauver(S.collection);
  if (r.pieces) { jouer('pop'); vibrer('marque'); enCours?.feter(); }
  ouvrirPetite({ nom: titre, texte: r.pieces ? `Et c’est parti ! +${r.pieces} pièces, et un booster rare t’attend à la boîte aux lettres. Merci de faire connaître la lutte, Coach !` : 'Et c’est parti ! Merci de faire connaître la lutte, Coach !', choix: [], modale: true });
  rafraichirApresGain();
  try { await partager(m); } catch { /* l'affiche n'a pas pu être dessinée : la récompense reste acquise */ }
}

// Ce que le joueur a à récupérer (cadeau du jour, récompenses fermées).
// Les événements en cours (le stand Nemea, pas son édition limitée d'après l'événement) : ils ouvrent les cadeaux et
// les quêtes mystère des forains.
const evenementsActifs = (): string[] => { const jour = jourDe(); return [...(ongletActif('noel', jour) ? ['noel'] : []), ...(modeNemea(jour) === 'stand' ? ['nemea'] : [])]; };
// Les choix des stands : les événements en cours, plus l'édition limitée Nemea quand elle est ouverte.
const standsOuverts = (): string[] => [...evenementsActifs(), ...(modeNemea(jourDe()) === 'edition' ? ['nemea-edition'] : []), ...(ongletActif('yalouz', jourDe()) ? ['yalouz'] : []), ...(estAdmin() ? ['tapis-ami'] : [])];
const aFaire = () => {
  const e = etatJoueur(), jour = jourDe();
  return { cadeau: e.cadeau, aOuvrir: e.aOuvrir, defi: resumeDefiJour().etat, evenements: standsOuverts(),
    malik: restantsMalik(S.collection.malik, jour), arbitre: !arbitreRepondu(S.collection.arbitre, jour),
    persos: [...persosEnAttente(mystereDe(S.collection), S.collection.histoire.etape, evenementsActifs()),
      ...(avisProposable(S.collection.commentateur, jour) || S.collection.commentateur?.avis === 'valide' ? REGLES.commentateur.persos : []),
      ...[rivalPresent(S.collection.rivalMonde), coureurPresent(S.collection.coureur), papaPresent(S.collection.papaCoco)].filter((x): x is string => !!x),
      ...(mamanDuJour().etat !== 'rendu' ? [REGLES.mamanCoco.perso] : []),
      ...(manqueAuSac(sacCollection()) ? [] : [idEtal(etalDeLaSemaine(jourDe(), lieuOuvert()))])] }; // le brocanteur attend de quoi échanger (4 objets d'Exploration et 4 de Combats) ; // la Maman de Coco attend son objet du jour // le Rival attend : un signe sur lui
};

// Le conseil de Darius dans le monde : ce qu'il dit, et le choix qui y mène quand une section s'ouvre d'ici.
// Dans le monde on ne renvoie plus vers un onglet : Darius nomme le lieu, et la montre y mène (« Y aller »).
// Les combats gagnés, vus par la montre : ceux du jeu, plus ceux de Malik (un entraînement ne compte pas dans les
// victoires du jeu, mais c'est bien le premier combat du joueur). Le premier but une fois atteint, il le reste.
const victoiresMontre = (): number => Math.max(S.collection.victoires + victoiresMalik(S.collection.malik, jourDe()), S.collection.montre?.partis.premiereVictoire ? 1 : 0);
const objectifDuMoment = () => objectifMonde(etatJoueur(), victoiresMontre());
function conseilMonde(): { texte: string; choix: Choix[] } {
  const o = objectifDuMoment();
  return { texte: o.texte, choix: montreRecue(S.collection.montre) ? [{ nom: 'Ouvrir ma montre', action: 'montre' }] : [] };
}

// ---------- La montre connectée (Corentin, 10/12/2026 ; règles : src/moteur/montre.ts, écran : montre.ts) ----------
// Où est un personnage, en mots (« sur l'Île Montagne », « au dojo de la Maison du club »).
function ouEst(perso: string): string {
  const l = Object.values(LIEUX).find((x) => x.objets.some((o) => o.id === perso));
  if (!l) return 'dans l’archipel';
  if (l.id === 'club') return 'au dojo de la Maison du club';
  if (l.dehors) return `à la ${l.nom.split(' · ')[0]}`;
  return `sur l’${l.nom.replace(/^L’/, '')}`;
}
// La photo du jeu que la montre regarde pour décider quel message arrive.
function faitsMontre(): FaitsMontre {
  const c = S.collection, jour = jourDe(), e = etatJoueur(), m = mystereDe(c), ev = evenementsActifs();
  const present = (perso: string | null) => (perso ? { perso, lieu: ouEst(perso) } : null);
  const ponts = REGLES.voyage.escales.flatMap((x) => ('pont' in x && x.pont ? [{ pont: x.pont, ile: x.nom }] : []));
  // Le prochain pont à tenter : le premier encore gardé, dans l'ordre des îles ; son gardien écrit.
  const ferme = ponts.find((x) => !pontLibre(c.ponts, x.pont)), g = ferme ? gardienSuivant(c.ponts, ferme.pont) : null;
  const q = queteEnCours(m), propose = m.enCours ? null : persosEnAttente(m, c.histoire.etape, ev).map((p) => ({ p, q: queteProposee(m, p, ev) })).find((x) => x.q) ?? null;
  const ami = c.scenesVues.includes('hcocoach');
  const toto = totoPresent(c.toto);
  return {
    jour, semaine: lundiDe(jour), victoires: victoiresMontre(), pieces: c.dollars, medailles: c.medailles, cartes: cartesPossedees(c),
    cadeau: e.cadeau, recompenses: e.aOuvrir, equipe: contenuEquipeMonde(c).lutteurs.length, placesEquipe: placesMonde(c), fusion: LUTTEURS.some((l) => fusionPrete(c, l.id)),
    ponts: ponts.filter((x) => pontLibre(c.ponts, x.pont)).length,
    gardien: g && ferme && gardiensDuPont(ferme.pont).length ? { perso: g.perso, nom: g.nom.split(',')[0].trim(), ile: `l’${ferme.ile.replace(/^L’/, '')}` } : null,
    malik: restantsMalik(c.malik, jour), rival: present(rivalPresent(c.rivalMonde)), toto: present(toto), papa: present(papaPresent(c.papaCoco)),
    maman: mamanDuJour().etat !== 'rendu',
    mystere: q && m.enCours && queteReussie(m) ? { etat: 'reussie', perso: lieuRemise(q), id: q.id, titre: q.titre } : propose?.q ? { etat: 'proposee', perso: propose.p, id: propose.q.id, titre: propose.q.titre } : null,
    nouveautes: nonLusDuHall(), scenes: scenesDuMoment().filter((k) => !c.scenesVues.includes(k)).map((k) => varianteScene(k, ami)),
    tournoiNoel: e.tournoiNoel, championnat: e.championnat, histoire: e.histoire ? { id: e.histoire.id ?? '', titre: e.histoire.titre, objectif: e.histoire.objectif } : null, quete: e.quete,
    mondeSuivant: (() => { const id = mondeInvite(), a = id ? aventure(id) : undefined; return a && aventureSortie(a.id) ? { id: a.id, nom: a.nom } : null; })(),
  };
}
// ---------- Le guidage « comme Pokémon » (Corentin, 12/12/2026 ; règles : src/moteur/missions.ts) ----------
// Les faits des missions : ceux de la montre, plus la quête mystère en cours, le Défi du jour, l'avis, le Coureur.
function faitsMissions(): FaitsMissions {
  const c = S.collection, m = mystereDe(c), q = queteEnCours(m), d = resumeDefiJour();
  return {
    ...faitsMontre(),
    mystereEnCours: q && m.enCours && !queteReussie(m) ? { id: q.id, titre: q.titre, objectif: q.objectif, perso: q.perso } : null,
    defi: d.etat === 'neuf' || d.etat === 'encours' ? { perso: 'defi', adversaire: d.adversaire } : null,
    avis: c.avis ? avisPresent(c.avis) : null, coureur: coureurPresent(c.coureur),
    // Les missions des USA attendent que les USA soient sortis pour les joueurs : d'ici là, la Route des Nations.
    traces: (c.traces?.mission ?? 0) > FIN_SBH && !aventureSortie('usa') ? null : vueTraces(tracesDe(c), aliasTracesMonde()),
    ileLutteurs: ileLutteursMission(),
    equipements: quetesEquipementMission(),
  };
}
/** Les véhicules (src/moteur/vehicules.ts) : le garage du joueur (débloqués, achetés au stand, choisi) et les couleurs
 *  des allures choisies, pour le bouton Véhicule et la scène. */
function reglerVehicules() {
  const e = S.collection.equipements, debloques = [...vehiculesDebloques(e, aLeQuad(S.collection.traces)), ...(defiSkate ? ['skate'] : [])];
  const couleurs: Record<string, readonly [string, string]> = {};
  for (const o of tousLesVehicules()) { const c = skinChoisi(e, o.id)?.couleurs ?? o.skins[0]?.couleurs; if (c) couleurs[o.id] = c; }
  // Aperçu d'essai : tous les véhicules, « à venir » compris, déjà achetés (Corentin, 15/12/2026).
  const g = versionApercu ? garageEssai(e?.vehicule ?? null) : garageDe(e, debloques);
  reglerGarage(defiSkate ? { ...g, choisi: 'skate' } : g, couleurs); // pendant le défi du skateur : sur le skate prêté
  repeindreTrottinette();
}
/** Le défi du skateur (src/moteur/defi-skate.ts) : il prête son skate ; un tour du Tapis des amis à temps le fait gagner. */
function lancerDefiSkate() {
  const D = REGLES.monde.defiSkate;
  oterPetite();
  defiSkate = { e: commencerDefi(performance.now()), minuteur: window.setInterval(avancerDefiSkate, D.pas) };
  reglerVehicules(); poserSurVehicule(false); poserSurVehicule(true);
  jouer('pop'); noteMonde(D.mots.depart);
}
function avancerDefiSkate() {
  if (!defiSkate) return;
  if (!enCours || idLieu !== 'newyork') return finirDefiSkate('loin');
  const t = performance.now(), r = avancerDefi(defiSkate.e, enCours.etat(), t);
  defiSkate.e = r.etat;
  if (r.fin) return finirDefiSkate(r.fin);
  const p = progresDefi(r.etat, t);
  noteMonde(REGLES.monde.defiSkate.mots.progres.replace('{p}', String(p.pourcent)).replace('{s}', String(p.secondes)));
}
function finirDefiSkate(fin: Exclude<FinDefi, null> | 'loin') {
  if (!defiSkate) return;
  clearInterval(defiSkate.minuteur); defiSkate = null;
  if (enCours) poserSurVehicule(false);
  reglerVehicules();
  if (fin !== 'gagne') { noteMonde(REGLES.monde.defiSkate.mots[fin]); return; }
  const q = queteEquipement(QUETE_DEFI_SKATE);
  if (!q) return;
  const r = finirQuete(S.collection.equipements, q.id);
  S.collection.equipements = r.etat; sauver(S.collection); reglerVehicules(); majGuidage(); jouer('pop');
  const skateur = REGLES.monde.newYork.habitants.find((h) => h.id === q.perso);
  // Modale : le joueur est loin du skateur, une fenêtre simple se refermerait aussitôt.
  ouvrirPetite({ nom: skateur?.nom ?? '', visage: skateur ? visageDe(skateur.id) : null, humeur: 'content', texte: q.merci, choix: [], modale: true });
}
/** Le parachute (src/moteur/parachute.ts, src/moteur/equipements.ts) : la scène sait si le joueur l'a, et la toile choisie. */
function reglerParachute() {
  const e = S.collection.equipements;
  enCours?.parachute(possede(e, 'parachute'), skinChoisi(e, 'parachute')?.couleurs ?? null);
}
/** Les quêtes annexes d'équipement en cours (secondaires) : New York seulement quand on peut y aller. */
function quetesEquipementMission(): FaitsMissions['equipements'] {
  return quetesDisponibles(S.collection.equipements, S.collection.traces?.mission ?? 0)
    .filter((q) => q.lieu !== 'newyork' || lieuPermis('newyork'))
    .map((q) => ({ id: q.id, perso: q.perso, titre: q.titre, objectif: q.objectif }));
}
/** Un personnage qui donne une quête annexe d'équipement (Yalouz, Darius à New York) : il la propose ; faite, s'il y a
 *  une autre toile gagnée, il propose d'en changer. Rend faux si ce personnage n'a rien à ce sujet. */
/** Le visage d'un donneur de quête d'équipement (Darius garde son portrait à New York aussi). */
const visageEquipement = (id: string) => (id === REGLES.monde.parachute.toit.darius.id ? DARIUS : visageDe(id));
function fenetreEquipements(b: Batiment): boolean {
  const e = S.collection.equipements, q = queteDisponible(e, b.id, S.collection.traces?.mission ?? 0);
  if (q) {
    const deja = possede(e, q.donne);
    ouvrirPetite({ nom: b.nom, visage: visageEquipement(b.id), humeur: 'content', texte: deja ? `${q.propose} ${q.plus}` : q.propose, choix: [{ nom: q.prendre, action: 'equipementQuete', arg: q.id }] });
    return true;
  }
  const faite = REGLES.equipements.quetes.find((x) => x.perso === b.id && e?.quetes.includes(x.id));
  if (!faite) return false;
  const M = REGLES.equipements.mots, autres = autresSkins(e, faite.donne);
  if (!autres.length) return false; // rien à changer : il reprend ses phrases habituelles
  ouvrirPetite({ nom: b.nom, visage: visageEquipement(b.id), humeur: 'content', texte: M.faite, choix: autres.map((k) => ({ nom: M.choisir.replace('{nom}', k.nom), action: 'equipementSkin' as const, arg: k.id })) });
  return true;
}

/** L'Île des Lutteurs, en quête secondaire : les quatre ponts ouverts, le prochain lutteur de la semaine pas encore battu. */
function ileLutteursMission(): FaitsMissions['ileLutteurs'] {
  if (!Object.keys(REGLES.ponts).every((p) => pontLibre(S.collection.ponts, p))) return null;
  const jour = jourDe(), s = semaineIle(S.collection.ileLutteurs, jour), f = fantomesDeLaSemaine(lundiDe(jour));
  const i = f.findIndex((_, k) => !s.battus.includes(k));
  return i < 0 ? null : { perso: f[i].perso, reste: f.length - s.battus.length };
}
// ---------- « Sur les traces de Cocoach » : les 20 missions de Saint-Barth (src/moteur/traces.ts) ----------
/** L'étal de Ludo cette semaine, sur les îles ouvertes ; les gardiens suivants ; Enzo. */
const aliasTracesMonde = () => aliasTraces(S.collection, idEtal(etalDeLaSemaine(jourDe(), lieuOuvert())));
/** Fait passer les tâches déjà réussies ; une mission finie : Darius appelle. */
function avancerMissionsSbh() {
  const finies = avancerTracesCollection(S.collection, idLieu === 'ile', idLieu);
  if (finies.length) terminerMissionsSbh(finies);
}
function terminerMissionsSbh(finies: readonly MissionFinie[]) {
  sauver(S.collection);
  const derniere = finies[finies.length - 1], gain = finies.reduce((t, f) => t + f.pieces, 0);
  // La dernière mission de Saint-Barth : l'aventure est finie (le guichet des USA s'ouvre) et Darius appelle pour le
  // ticket (la mission du vol, ou, tant que les USA ne sont pas sortis pour les joueurs, l'annonce du ticket).
  // La dernière des USA : Darius annonce la prochaine page du carnet.
  const finSbh = finies.some((f) => f.n === FIN_SBH), finUsa = finies.some((f) => f.n === FIN_USA);
  const ouvert = finSbh ? finAventureSBH(jourDe()) : finUsa ? finAventure('usa', jourDe()) : '';
  const suite = vueTraces(S.collection.traces, aliasTracesMonde());
  const v = finUsa ? { ...REGLES.traces.appelFinUsa } : finSbh && (!suite || !aventureSortie('usa')) ? { ...REGLES.traces.fin } : suite;
  if (ouvert) noteMonde(ouvert.trim());
  // La fête (audit 9A) : rayons, médaillon, ruban, puis les pièces volent au compteur ; l'appel de Darius attend la fin.
  const F = REGLES.orEmail.fete;
  let fete = 0;
  if (couche && actif()) fete = feter({ ruban: F.ruban, titre: derniere.titre, gain, debut: () => jouer(F.son), fin: () => { if (gain) envolPieces(gain); } });
  annoncerMission(derniere.titre, gain, derniere.n, v ? { titre: v.titre, objectif: v.objectif, cible: v.cible } : null, jourDe(), fete);
  if (!S.collection.montre?.recue || !v) noteMonde(`Mission accomplie : ${derniere.titre}${gain ? ` (+${gain} pièces)` : ''} !`);
}
/** Le bunker est ouvert par l'ancienne histoire finie, ou par la mission du cocotier tombé (l'étape comptée comme finie). */
const etapeBunker = (): number => (bunkerOuvertTraces(S.collection.traces) ? Math.max(NB_ETAPES, S.collection.histoire.etape) : S.collection.histoire.etape);
/** Le joueur parle au personnage (ou touche l'élément) qu'attend la mission : son dialogue, puis la suite. */
function fenetreTraces(b: Batiment): boolean {
  // Un dialogue de mission est ouvert : rien ne le remplace (deux pas de suite avec le même personnage, comme le Papa
  // de Coco aux missions 14 et 15, ne doivent pas s'enchaîner tout seuls au rafraîchissement du monde).
  if (document.querySelector('.scene-traces')) return true;
  const c = S.collection, r = parlerTraces(tracesDe(c), b.id, faitsTraces(c, idLieu === 'ile', idLieu), aliasTracesMonde());
  // Un duel de mission (les USA) : le personnage propose le combat.
  const d = duelTraces(c.traces), pd = pasDe(c.traces);
  if (!r && d && pd?.type === 'faire' && b.id === pd.cible) {
    ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'defi', texte: pd.objectif, choix: [{ nom: 'Combattre', action: 'duelTraces' }] });
    return true;
  }
  // L'épreuve de Cocoach et le combat de champion (missions 19 et 20) : Cocoach propose le combat, au bunker.
  const g = epreuveCocoach(c.traces);
  if (!r && g && b.id === REGLES.corentin.bunker.coco) {
    const p = pasDe(c.traces);
    ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'defi', texte: p?.objectif ?? '', choix: [{ nom: g >= 4 ? 'Le combat de champion' : 'Combattre Cocoach', action: 'cocoachBunker' }] });
    return true;
  }
  if (!r) return false;
  oterPetite();
  const finies = appliquerTraces(c, r.avancee);
  sauver(c);
  jouerDialogueTraces(r.dialogue, (qui) => (qui === 'ludo' ? visageDe(REGLES.brocanteur.perso) : visageDe(qui)), () => {
    if (finies.length) terminerMissionsSbh(finies);
    rafraichirMonde();
  }, r.image);
  return true;
}
/** Ce que voit le joueur : la mission principale, les secondaires suivies et les autres, les pastilles. */
function vueMissionsMonde(): VueMissions {
  const f = faitsMissions(), dispo = secondairesDisponibles(f), suivies = secondairesSuivies(S.collection.missions, dispo);
  return { principale: missionPrincipale(f), suivies, autres: dispo.filter((m) => !suivies.includes(m)), dispo, pastilles: pastillesMonde(f) };
}
const ICONES_PASTILLES: Record<string, string> = { cadeau: 'cadeau', recompense: 'bouton-coffre', noel: 'jeton-noel', championnat: 'medailles' };
let miniPrincipale: string | null = null; // l'élément du lieu qui mène à la mission principale (doré sur la mini-carte)
/**
 * Le ruban de la mission (audit premium 5A, Corentin, 13/12/2026) : la mission principale est la seule à l'écran ; « +N »
 * compte les secondaires suivies, rangées dans la Montre (un appui sur le ruban l'ouvre). Les raccourcis (cadeau, coffre,
 * Noël, championnat) passent à droite, sous la Montre. Puis les signes au-dessus des têtes et le point doré de la
 * mini-carte. Appelée à chaque rafraîchissement du monde.
 */
function majGuidage() {
  if (!couche) return;
  avancerMissionsSbh();
  reglerVehicules(); // le garage : déblocages (le quad), achats du stand, véhicule choisi, allures
  reglerParachute();
  const v = vueMissionsMonde(), p = v.principale, n = v.suivies.length;
  const ruban = couche.querySelector<HTMLElement>('.monde-objectif');
  if (ruban) {
    const num = /^sbh:(\d+)$/.exec(p.id)?.[1];
    ruban.querySelector('.mo-mission')!.textContent = num ? `${MOTS_MISSIONS.mission} ${num}` : MOTS_MISSIONS.mission;
    ruban.querySelector('.mo-titre')!.textContent = p.titre;
    ruban.querySelector('.mo-but')!.textContent = p.texte ?? ''; // le but, sous le titre (« Va voir Quentin, sur la place du village. »)
    const plus = ruban.querySelector<HTMLElement>('.mo-plus')!;
    plus.hidden = !n;
    plus.textContent = `+${n}`;
    ruban.classList.toggle('mo-rendre', !!p.rendre);
    ruban.hidden = !p.titre;
    rangerRuban(ruban, p.id);
    ruban.querySelector('.mo-ouvrir')!.setAttribute('aria-label', `${p.titre}${n ? ` · ${MOTS_MISSIONS.plusSuivies.replace('{n}', String(n))}` : ''} · ${MOTS_MISSIONS.ouvrir}`);
  }
  const rac = couche.querySelector<HTMLElement>('.monde-raccourcis');
  if (rac) {
    const cle = JSON.stringify(v.pastilles.map((x) => [x.id, x.nombre]));
    if (rac.dataset.cle !== cle) {
      rac.dataset.cle = cle;
      rac.innerHTML = v.pastilles.map((x) => `<button type="button" class="mr-pastille" data-ms-aller="${echap(x.cible)}" aria-label="${echap(x.court)}">${icone(ICONES_PASTILLES[x.id], 'mr-ico')}${x.nombre ? `<b class="oe-pastille">${x.nombre}</b>` : ''}</button>`).join('');
      rac.querySelectorAll<HTMLElement>('[data-ms-aller]').forEach((b) => b.addEventListener('click', () => { jouer('pop'); allerVers(b.dataset.msAller!); }));
    }
    rac.hidden = !v.pastilles.length;
  }
  // Les signes : la cible de la mission principale, et la porte (ou le pont) qui y mène depuis ici.
  const porte = p.cible ? versCible(p.cible, LIEUX, idLieu) : null;
  miniPrincipale = porte;
  majDistanceMission();
  enCours?.signes(signesMissions(p, v.suivies, porte && porte !== p.cible ? [porte] : []));
}
/**
 * Le ruban rangé ou déplié (Corentin, 14/12/2026) : l'étoile le range (seule l'étoile reste) ou le déplie. Le choix est
 * gardé sur l'appareil ; rangé, une nouvelle mission se montre dépliée quelques secondes, puis il se range (missions.ts).
 */
const CLE_RUBAN = 'wbc-ruban-mission';
let rubanMission: RubanMission | null = null, rubanMinuteur = 0, rubanId = '';
function lireRuban(): RubanMission {
  if (!rubanMission) { try { rubanMission = lireRubanMission(JSON.parse(localStorage.getItem(CLE_RUBAN) ?? 'null')); } catch { rubanMission = lireRubanMission(null); } }
  return rubanMission;
}
function ecrireRuban(r: RubanMission) {
  rubanMission = r;
  try { localStorage.setItem(CLE_RUBAN, JSON.stringify(r)); } catch { /* navigation privée */ }
}
function montrerRuban(ruban: HTMLElement, rangee: boolean) {
  ruban.classList.toggle('mo-range', rangee);
  const etoile = ruban.querySelector('.mo-etoile')!;
  etoile.setAttribute('aria-expanded', String(!rangee));
  etoile.setAttribute('aria-label', rangee ? MOTS_MISSIONS.deranger : MOTS_MISSIONS.ranger);
}
function rangerRuban(ruban: HTMLElement, id: string) {
  if (id === rubanId && rubanMinuteur) return; // la nouvelle mission est déjà montrée, le minuteur la rangera
  rubanId = id;
  const v = vueRubanMission(lireRuban(), id);
  montrerRuban(ruban, v.rangee);
  if (!v.nouvelle) return;
  ecrireRuban(voirRubanMission(lireRuban(), id));
  rubanMinuteur = window.setTimeout(() => {
    rubanMinuteur = 0;
    const r = couche?.querySelector<HTMLElement>('.monde-objectif');
    if (r && rubanId === id && lireRuban().rangee) montrerRuban(r, true);
  }, REGLES.orEmail.mission.nouvelleS * 1000);
}
function basculerRuban() {
  const ruban = couche?.querySelector<HTMLElement>('.monde-objectif');
  if (!ruban) return;
  if (rubanMinuteur) { clearTimeout(rubanMinuteur); rubanMinuteur = 0; }
  const r = basculerRubanMission(lireRuban(), rubanId, ruban.classList.contains('mo-range'));
  ecrireRuban(r);
  montrerRuban(ruban, r.rangee);
}
/** La distance jusqu'au but de la mission (ou la porte qui y mène), en mètres, dans la gélule du ruban. */
function majDistanceMission() {
  const d = couche?.querySelector<HTMLElement>('.mo-distance');
  if (!d) return;
  const ou = enCours?.etat(), lieu = ou ? LIEUX[ou.lieu] : undefined;
  const o = miniPrincipale && lieu ? lieu.objets.find((x) => x.id === miniPrincipale) : undefined;
  const m = o && ou ? Math.round(Math.hypot(o.porte.x - ou.x, o.porte.z - ou.z)) : null;
  d.hidden = m === null || m < REGLES.orEmail.mission.distanceCacheeM;
  if (m !== null && d.textContent !== `${m} m`) d.textContent = `${m} m`;
}
/** « Y aller » depuis la bande du haut ou la liste des missions : la fenêtre se ferme, la flèche est posée. */
function allerVers(cible: string) {
  if (petite) fermerPetite();
  cibleMontre = cible;
  const r = guiderVersCible();
  noteMonde(r === 'parti' ? MOTS_MONTRE.yAllerFait : r === 'ici' ? MOTS_MONTRE.dejaSurPlace : MOTS_MONTRE.sansCible);
  if (r === 'parti') jouer('pop');
}

// « Y aller » : la flèche de la mini-carte vers la cible (la porte, le pont ou la sortie qui y mène, depuis ici).
function guiderVersCible(): 'parti' | 'ici' | 'rien' {
  if (!cibleMontre || !enCours) return 'rien';
  const v = versCible(cibleMontre, LIEUX, idLieu);
  if (!v || miniCaches.has(v)) { cibleMontre = null; return 'rien'; }
  if (v === cibleMontre && devantMoi?.id === v) { cibleMontre = null; return 'ici'; }
  enCours.guider(v);
  if (v === cibleMontre) cibleMontre = null; // la cible est dans ce lieu : la flèche s'efface seule à l'arrivée
  return 'parti';
}
let minuteurNoteMontre = 0;
function noteMonde(texte: string) {
  const note = couche?.querySelector<HTMLElement>('.monde-note');
  if (!note) return;
  note.textContent = texte;
  note.hidden = false;
  clearTimeout(minuteurNoteMontre);
  minuteurNoteMontre = window.setTimeout(() => { note.hidden = true; }, REGLES.montre.bandeauMs);
}

// La fenêtre d'un élément du monde. Illustration : celle de la section de son premier choix (src/page/fonds.ts) ;
// Darius a son portrait et ajoute son conseil du moment ; les autres personnages n'ont pas encore d'image.
// Le personnage qui a confié la quête en cours la rappelle.
function rappelMystere(perso: string): string {
  const m = mystereDe(S.collection), q = queteEnCours(m);
  if (!q || !m.enCours || q.perso !== perso) return '';
  if (queteReussie(m)) return `Quête mystère réussie ! Ta récompense t’attend : ${q.objectif.split(', puis ').pop()}.`;
  return `Ta quête mystère : ${q.objectif.charAt(0).toLowerCase()}${q.objectif.slice(1)} (${progresMystere(m, jourDe())}/${q.but}).`;
}

// Ce qu'un élément a à dire quand un cadeau, une félicitation ou une quête mystère l'attend ; rien sinon.
function fenetreMystere(b: Batiment): boolean {
  const m = mystereDe(S.collection), M = REGLES.mystere, ev = evenementsActifs();
  const image = b.id === 'club-darius' ? DARIUS : visageDe(b.id);
  const dire = (texte: string, nom: string, action: Choix['action']) => { ouvrirPetite({ nom: b.nom, image, portrait: !!image, texte, choix: [{ nom, action }] }); return true; };
  const q = queteEnCours(m);
  if (q && lieuRemise(q) === b.id && queteReussie(m)) {
    return q.perso === b.id ? dire(`Tu l’as fait, Coach ! « ${q.titre} » : quête mystère réussie. Voici ce que je te gardais.`, 'Recevoir ma récompense', 'mystereRecompense')
      : dire(`« ${q.titre} » : quête mystère réussie. Le cadenas saute tout seul…`, 'Ouvrir', 'mystereRecompense');
  }
  if (b.id === M.persoFelicitations && felicitationDue(m, S.collection.histoire.etape)) {
    const n = Math.floor(S.collection.histoire.etape / M.felicitationToutesLes) * M.felicitationToutesLes;
    return dire(`${n} quêtes d’histoire réussies : bravo, Coach ! Tu avances vite. Tiens, tu l’as mérité.`, 'Recevoir mon booster rare', 'felicitation');
  }
  if (cadeauDu(m, b.id, ev)) return dire(M.cadeaux[b.id] ?? 'Tiens, c’est pour toi.', 'Recevoir mon booster', 'cadeauPerso');
  // « Plus tard » : le personnage retrouve sa fenêtre habituelle jusqu'à ce que le joueur change de lieu.
  const p = plusTard.has(b.id) ? null : queteProposee(m, b.id, ev);
  if (p) { ouvrirPetite({ nom: b.nom, image, portrait: !!image, texte: p.annonce, choix: [{ nom: 'Accepter la quête mystère', action: 'mystere' }, { nom: 'Plus tard', action: 'mysterePlusTard' }] }); return true; }
  return false;
}

const plusTard = new Set<string>();

// Un personnage qui a donné son cadeau propose sa quête quand le joueur revient après l'avoir perdu de vue.
function verifierEloignement() {
  const m = mystereDe(S.collection);
  if (!m.aQuitter.length || !enCours) return;
  const e = enCours.etat();
  let change = false;
  for (const perso of [...m.aQuitter]) {
    const lieu = Object.values(LIEUX).find((l) => l.objets.some((o) => o.id === perso));
    const o = lieu?.objets.find((x) => x.id === perso);
    if (!lieu || !o || perduDeVue(e.lieu, e.x, e.z, lieu.id, o.x, o.z)) change = noterEloignement(m, perso) || change;
  }
  if (change) { sauver(S.collection); rafraichirMonde(); }
}

// L'Île des Lutteurs : ce que dit un fantôme (il accepte le combat, ou pourquoi pas), et le texte du panneau.
function fenetreFantomeIle(i: number) {
  const I = REGLES.ileLutteurs, jour = jourDe(), e = S.collection.ileLutteurs, f = fantomesDeLaSemaine(lundiDe(jour))[i];
  const refus = refusIle(e, jour, i), reste = rattrapagesRestants(e, jour);
  const texte = refus === 'battu' ? 'Bien joué, Coach : tu m’as battu cette semaine. On se revoit peut-être lundi, avec les nouveaux.'
    : refus === 'pasAujourdhui' ? 'Pas aujourd’hui, Coach. Un seul d’entre nous combat chaque jour : à toi de trouver lequel.'
    : refus === 'dejaJoue' ? 'Tu as eu ton combat du jour, Coach. Reviens demain, ou ce week-end pour le rattrapage.'
    : refus === 'rattrapageFini' ? 'Tes trois combats de rattrapage sont joués. Nouvelle semaine lundi, Coach.'
    : estWeekend(jour) ? `Rattrapage du week-end, Coach ! Il te reste ${reste} combat${reste > 1 ? 's' : ''}. Me battre : ${I.pieces} pièces.`
    : `Bien vu, Coach : aujourd’hui, c’est moi qui combats ! Un seul combat par jour. Me battre : ${I.pieces} pièces.`;
  defiIle = i;
  const choix: Choix[] = refus ? [] : [{ nom: aLEquipe() ? 'Commencer avec mon lutteur' : 'Combattre', action: 'ileLutteurs' }, ...(aLEquipe() ? [{ nom: 'Faire intervenir mon équipe', action: 'ileLutteursEquipe' as const }] : [])];
  return ouvrirPetite({ nom: f.pseudo, texte, choix, enjeu: refus ? undefined : { carte: f.carte, source: 'ileLutteurs' } });
}
function textePanneauIle(): string {
  const I = REGLES.ileLutteurs, jour = jourDe(), s = semaineIle(S.collection.ileLutteurs, jour), n = s.battus.length, reste = rattrapagesRestants(s, jour);
  const ou = n >= I.persos.length ? 'Les cinq sont battus, bravo ! Nouveaux lutteurs lundi.'
    : estWeekend(jour) ? `C’est le week-end : ${reste ? `il te reste ${reste} combat${reste > 1 ? 's' : ''} de rattrapage, contre les lutteurs de ton choix.` : 'tes combats de rattrapage sont joués. Nouveaux lutteurs lundi.'}`
    : 'Fais le tour pour trouver celui du jour.';
  return `Bienvenue sur l’Île des Lutteurs ! Cinq lutteurs sont ici pour la semaine. Du lundi au vendredi, un seul accepte le combat chaque jour, et tu n’as qu’un combat par jour. Le week-end : ${I.rattrapages} combats de rattrapage. Chaque lutteur battu : ${I.pieces} pièces. Les cinq dans la semaine : une carte mystère et un booster d’événement. Cette semaine : ${n} sur ${I.persos.length}. ${ou}`;
}

// Une fenêtre plein écran posée sur le monde (Carnet, Album, avis de recherche, carte gagnée) : même voile que les
// autres sections ; son contenu est dessiné par collection-monde.ts.
function poserFenetre(cle: string, classe: string, label: string): HTMLElement | null {
  if (!couche) return null;
  oterPetite();
  signature = cle;
  petiteModale = true;
  clearTimeout(minuteur); enCours?.figer(true);
  const voile = document.createElement('div'), boite = document.createElement('div');
  voile.className = 'monde-voile mp-voile';
  boite.className = `monde-presentoir ${classe}`;
  boite.setAttribute('role', 'dialog');
  boite.setAttribute('aria-label', label);
  voile.append(boite);
  couche.append(voile);
  petite = voile;
  return boite;
}
// Le joueur arrive devant un personnage : le Carnet note la discussion (une fois par visite), puis les fenêtres de la
// collection (un lutteur de son Club, le lutteur de l'avis de recherche, un habitant qui a un indice). Rend vrai si
// la fenêtre est ouverte ici.
let visite: { id: string; phrase: string; indice: string | null } | null = null;
function fenetreCollection(b: Batiment): boolean {
  const c = S.collection, jour = jourDe(), rang = rangClubVivant(b.id);
  if (visite?.id !== b.id) {
    const moi = rang >= 0 ? lutteursDuClubVivant(c)[rang] : null;
    const phrase = moi ? phraseAuClub(trouverLutteur(moi.carte), c.carnet) : ''; // avant la note : la première fois, il salue
    const indice = indiceAvis(c.avis, b.id);
    if (indice) c.avis = indice.etat;
    if (noterParole(c, b.id, jour) || indice) sauver(c);
    visite = { id: b.id, phrase, indice: indice?.texte ?? null };
    if (estAvis(b.id) && c.avis) enCours?.nommer(b.id, nomAvis(c.avis));
  }
  if (rang >= 0) {
    const moi = lutteursDuClubVivant(c)[rang];
    if (!moi) { oterPetite(); return true; }
    const l = trouverLutteur(moi.carte), T = REGLES.clubVivant.textes;
    // Deux choix et la croix, comme partout (Corentin, 10/12/2026) : « Mon équipe » reste au Tapis de l'équipe.
    ouvrirPetite({ nom: l.nom, texte: `${NOM_RARETE[niveauCarte(l, gradeDe(c, l.id))]} · ${moi.equipe ? T.equipe : T.effectif}. ${visite.phrase}`,
      choix: [{ nom: T.entrainer, action: 'clubEntrainer', arg: l.id }, { nom: T.carte, action: 'clubFiche', arg: l.id }] });
    return true;
  }
  if (estAvis(b.id)) {
    const a = c.avis, T = REGLES.avisRecherche.textes;
    if (!a || avisPresent(a) !== b.id) { oterPetite(); return true; }
    const refus = refusAvisRecherche(a, jour), nom = trouverLutteur(a.carte).nom;
    const equipe: Choix[] = aLEquipe() ? [{ nom: 'Faire intervenir mon équipe', action: 'avisEquipe' }] : [];
    ouvrirPetite({ nom, humeur: 'defi', texte: refus ? T.dejaJoue : T.rencontre.replace('{nom}', nom), enjeu: refus ? undefined : { carte: a.carte, source: 'avis' },
      choix: refus ? [] : [{ nom: equipe.length ? 'Commencer avec mon lutteur' : 'Combattre', action: 'avis' }, ...equipe] });
    return true;
  }
  if (visite.indice) {
    ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte: visite.indice, choix: [{ nom: 'Voir l’avis de recherche', action: 'avisVoir' }] });
    return true;
  }
  return false;
}

function fenetreDe(b: Batiment) {
  if (fenetreNexus(b)) return;
  if (fenetreTraces(b)) return;
  if (fenetreEquipements(b)) return;
  if (fenetreCollection(b)) return;
  const rangIle = (REGLES.ileLutteurs.persos as readonly string[]).indexOf(b.id);
  if (rangIle >= 0) return fenetreFantomeIle(rangIle);
  if (b.id === 'lutteurs-panneau') return ouvrirPetite({ theme: themeFenetre(b), nom: b.nom, texte: textePanneauIle(), choix: [] });
  // Le personnage d'événement : rattrapé, il accepte le combat ; battu, il file sur l'île suivante.
  if (estCoureur(b.id)) {
    const d = defiCoureur(S.collection.coureur), e = S.collection.coureur;
    if (!d || !e || coureurPresent(e) !== b.id) return oterPetite();
    const equipe: Choix[] = aLEquipe() ? [{ nom: 'Faire intervenir mon équipe', action: 'coureurEquipe' }] : [];
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'defi', texte: `${REGLES.coureur.textes.defi} (Île ${e.battus + 1} sur ${ilesCoureur(e).length}. À gagner : ${d.pieces} pièces.)`,
      choix: [{ nom: equipe.length ? 'Commencer avec mon lutteur' : 'Combattre', action: 'coureur' }, ...equipe] });
  }
  // Corentin, chez lui : l'accueil à la première visite, puis ses anecdotes, une par demande.
  if (b.id === REGLES.corentin.perso) {
    const e = S.collection.corentin, a = anecdote(e);
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'content', texte: e?.anecdotes ? a.texte : REGLES.corentin.accueil, choix: [{ nom: e?.anecdotes ? 'Une autre anecdote' : 'Raconte-moi une anecdote', action: 'anecdote' }] });
  }
  // Le mot de fin d'histoire : Quentin glisse l'indice du bunker tant que les récompenses attendent.
  const indice = indiceBunker(S.collection.corentin, S.collection.histoire.etape, b.id);
  if (indice) return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'content', texte: indice, choix: [] });
  // Le rocher du bunker : un indice, rien de plus. Coco, dans le bunker : ses félicitations et, une fois, ses cadeaux.
  if (b.id === REGLES.corentin.bunker.rocher) { // fermé : JARVIS, en hologramme à côté du rocher, dit pourquoi et quoi faire
    const f = fermeElement(b, etapeBunker());
    if (f) { oterPetite(); return holoFerme(f); }
    return ouvrirPetite({ theme: themeFenetre(b), nom: b.nom, texte: REGLES.corentin.bunker.indice, choix: [] });
  }
  if (b.id === REGLES.corentin.bunker.coco) {
    const du = recompenseBunkerDue(S.collection.corentin, etapeBunker()), B = REGLES.corentin.bunker;
    // Champion de Saint-Barth : Cocoach parle du voyage (plus de « en cours de construction »).
    const apres = sbhFini(S.collection.traces) ? REGLES.traces.fin.apres : B.texteApres;
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'content', texte: du ? `${sbhFini(S.collection.traces) ? REGLES.traces.fin.apres : B.texte} ${B.texteDon}` : apres, choix: du ? [{ nom: 'Recevoir mes récompenses', action: 'bunkerRecompense' }] : [] });
  }
  // La Maman de Coco : l'objet du jour à retrouver ; trouvé, on le lui rend. Une affaire de Coco : on la ramasse.
  // Toto : il a perdu l'affaire de Coco ; on la cherche, on la lui montre, puis il défie le joueur au dojo.
  if (estToto(b.id)) {
    const e = S.collection.toto;
    if (!e || totoPresent(e) !== b.id) return oterPetite();
    if (totoDefie(e)) return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'defi', texte: texteToto(e), choix: [{ nom: 'Combattre', action: 'toto' }] });
    const reponse = choixToto(e);
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: e.etape === 2 ? 'content' : 'surpris', texte: texteToto(e), choix: reponse ? [{ nom: reponse, action: 'totoSuite' }] : [] });
  }
  // Le Papa de Coco : sur une île, son anecdote (et sa question, une fois) ; à la Maison de Coco, son cadeau.
  if (persosPapa().includes(b.id)) {
    const e = S.collection.papaCoco, T = REGLES.papaCoco.textes;
    if (papaPresent(e) !== b.id) return oterPetite();
    if (b.id === REGLES.papaCoco.maison) return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'content', texte: T.maison, choix: [{ nom: T.cadeau, action: 'papaCadeau' }] });
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte: `${T.accueil} ${anecdotePapa(e)}`,
      choix: papaDemande(e) ? REGLES.papaCoco.connu.choix.map((nom, i) => ({ nom, action: 'papaEcoute' as const, arg: String(i) })) : [{ nom: T.ecoute, action: 'papaEcoute' }] });
  }
  if (b.id === REGLES.mamanCoco.perso) {
    const m = mamanDuJour();
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte: `${texteMaman(m)}${m.rendus.length ? ` (Cette semaine : ${m.rendus.length} / ${REGLES.mamanCoco.ordre.length} affaires retrouvées.)` : ''}`,
      choix: m.etat === 'trouve' ? [{ nom: `Lui rendre ${REGLES.mamanCoco.objets[m.objet].nom}`, action: 'mamanRendre' }] : [] });
  }
  if (estEtal(b.id)) {
    const e = sacCollection();
    return ouvrirPetite({ nom: b.nom, visage: visageDe(REGLES.brocanteur.perso), texte: texteBrocanteur(e), choix: manqueAuSac(e) ? [{ nom: REGLES.brocanteur.textes.tuyau, action: 'brocanteurTuyau' }] : [...choixDe(b), { nom: REGLES.brocanteur.textes.tuyau, action: 'brocanteurTuyau' }] });
  }
  if (estObjetCache(b.id)) return ouvrirPetite({ nom: b.nom, texte: 'Tiens, un petit trésor oublié… Personne ne le réclame : c’est un objet rare, pour ton Sac. Il y en a d’autres, et ils reviennent chaque lundi.', choix: choixDe(b) });
  if (CACHETTES.has(b.id)) return ouvrirPetite({ nom: b.nom, texte: 'Tiens, tiens… Ça traîne par terre. Sa maman doit chercher ça partout !', choix: choixDe(b) });
  // Le Rival : il défie devant la dernière nouveauté, sans barrer le passage (on peut refuser en s'éloignant).
  if (estRival(b.id)) {
    if (rivalPresent(S.collection.rivalMonde) !== b.id) return oterPetite();
    const d = defiRival(S.collection.rivalMonde);
    const equipe: Choix[] = aLEquipe() ? [{ nom: 'Faire intervenir mon équipe', action: 'rivalMondeEquipe' }] : [];
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'defi', texte: `${texteRival(S.collection.rivalMonde)} (À gagner : ${d.pieces} pièces et un objet.)`,
      choix: [{ nom: equipe.length ? 'Commencer avec mon lutteur' : 'Combattre', action: 'rivalMonde' }, ...equipe, ...(proposePlage(b.id) ? [{ nom: 'Lutte de plage', action: 'duelPlage' as const, arg: b.id }] : [])] });
  }
  // Un fantôme de pont : son dialogue, puis le combat, impossible à refuser (Corentin, 08/12/2026).
  if (b.gardien) {
    const g = gardienDe(b.id);
    if (!g || gardienBattu(S.collection.ponts, b.id)) return oterPetite();
    defiGardien = b.id; // la fenêtre fige le joueur : la scène ne dit plus devant qui il est
    const gain = `${g.gardien.pieces} pièces${g.gardien.objetNiveau ? ' et un objet' : ''}${g.gardien.laissePasser ? ' si tu gagnes' : ''}`;
    // Par défaut : commencer avec son coach, ou faire intervenir un membre de l'équipe (Cocoach garde son choix d'équipe).
    const equipe: Choix[] = !g.gardien.equipe && aLEquipe() ? [{ nom: 'Faire intervenir mon équipe', action: 'gardienEquipe' }] : [];
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), humeur: 'defi', texte: `${g.gardien.texte} (À gagner : ${gain}.)`, choix: [...choixDe(b).map((x) => (equipe.length ? { ...x, nom: 'Commencer avec mon lutteur' } : x)), ...equipe], modale: true, forcee: true, enjeu: { carte: g.gardien.carte, source: 'gardien' } });
  }
  // Cocoach, près de l'entrée de la Route des Nations : il félicite à chaque nouvelle nation battue.
  if (b.id === REGLES.routeNations.perso) {
    const n = nationsAFeliciter(S.collection.routeNations, nationsBattues(S.collection));
    const texte = n ? `Te revoilà, Coach ! ${n > 1 ? `${n} nations battues` : 'Une nation battue'} depuis ta dernière visite : j’ai quelque chose pour toi.` : nationsBattues(S.collection) ? REGLES.routeNations.attente : REGLES.routeNations.accueil;
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte, choix: n ? [{ nom: 'Recevoir les félicitations', action: 'nations' }] : [] });
  }
  // L'Île d'événement : le panneau d'un comptoir, ou un forain qui remercie les anciens et annonce les nouveaux.
  if (standIleDe(b.id)) {
    const ouverts = standsOuverts();
    const panneau = panneauStand(b.id, ouverts);
    if (panneau) return ouvrirPetite({ theme: themeFenetre(b), nom: b.nom, texte: panneau, choix: [] });
    const texte = dialogueForain(b.id, ouverts);
    if (!texte) return oterPetite();
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte, choix: choixDisponibles(b, aFaire()).slice(-REGLES.monde.choixMax) });
  }
  if (fenetreMystere(b)) return;
  // JARVIS garde l'œuf de la quête mystère : il remplace « Aide et support » (2 choix au plus par élément).
  if (b.id === 'jarvis' && oeufRange(mystereDe(S.collection))) {
    return ouvrirPetite({ nom: b.nom, texte: `${b.dialogue?.texte ?? ''} J’ai mis l’œuf de ta quête mystère en sécurité.`.trim(), choix: [...choixDisponibles(b, aFaire()).slice(0, REGLES.monde.choixMax - 1), { nom: 'Œuf de la quête mystère', action: 'oeuf' }] });
  }
  if (b.id === 'club-darius') {
    const c = conseilMonde();
    return ouvrirPetite({ nom: b.nom, image: DARIUS, portrait: true, texte: `${rappelMystere(b.id) || (b.dialogue?.texte ?? '')} ${c.texte}`.trim(), choix: [...choixDe(b), ...c.choix] });
  }
  // Premier contact (Quentin, sur la place) : lui parler éteint son alerte.
  if (noterRencontre(mystereDe(S.collection), b.id)) { sauver(S.collection); enCours?.alertes(alertesMonde(aFaire(), LIEUX, idLieu)); }
  const tous = choixDe(b), dispo = choixDisponibles(b, aFaire());
  // Les forains : jamais plus de `choixMax` stands à la fois. Dans le calendrier réel ça n'arrive pas ; dans l'aperçu
  // d'essai (stands ouverts en avance), on garde les plus récents, les autres restent dans la Boutique.
  const choix = b.id.startsWith('boutique-evenement') ? dispo.slice(-REGLES.monde.choixMax) : dispo;
  if (b.id.startsWith('boutique-evenement') && choix.length) { // les forains : le stand est ouvert, ils le disent
    const edition = choix.some((c) => c.evenement === 'nemea-edition');
    // Plusieurs stands ouverts en même temps : les sponsors déjà là annoncent les nouveaux (Corentin, 08/12/2026).
    const yalouz = choix.some((c) => c.evenement === 'yalouz') ? ` Et du nouveau : nos amis de chez Yalouz ont ouvert leur stand, jusqu’au ${new Date(`${STANDS.yalouz.fin}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' })} inclus. Va les voir de notre part !` : '';
    const seulYalouz = yalouz && choix.length === 1;
    const texte = seulYalouz ? `Notre stand est fermé, Coach.${yalouz}`
      : (edition ? 'Il nous reste quelques pièces du dernier événement Nemea. Édition limitée : prix doublé, et tout n’est pas en stock tous les jours !'
        : 'Le stand est ouvert, Coach ! Profites-en, ça ne dure que le temps de l’événement.') + yalouz;
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte: rappelMystere(b.id) || texte, choix, pub: choix.map((c) => marqueDuStand(c.evenement)).find(Boolean) });
  }
  if (estCommentateur(b.id)) return fenetreCommentateur(b.nom);
  if (b.id === REGLES.arbitre.persoLecon) return fenetreLecons(b.nom);
  if (b.id === REGLES.arbitre.perso) { // l'arbitre des tournois : la question du jour, puis l'explication de la règle
    const jour = jourDe(), e = S.collection.arbitre, q = questionDuJour(jour);
    if (e && arbitreRepondu(e, jour)) return ouvrirPetite({ nom: b.nom, texte: `${e.juste ? `Bonne réponse, tout à l’heure${e.serie > 1 ? ` : ${e.serie} d’affilée` : ''}.` : 'Tu t’es trompé tout à l’heure, ça arrive.'} La question était : « ${q.question} » La règle : ${q.regle} Reviens demain pour une nouvelle question.`, choix: [] });
    const s = serieArbitre(e, jour), r = recompenseArbitre(s + 1);
    return ouvrirPetite({ nom: b.nom, texte: `Question du jour${s ? ` (${s} bonne${s > 1 ? 's' : ''} réponse${s > 1 ? 's' : ''} d’affilée)` : ''}. Bonne réponse : ${r.pieces} pièces${r.objetNiveau ? ' et un objet' : ''}. ${q.question}`,
      choix: reponsesDuJour(jour).map((x, i) => ({ nom: x.texte, action: 'arbitreReponse' as const, arg: String(i) })) });
  }
  if (b.id === REGLES.tour.chambre.carnet.id) return ouvrirPetite({ nom: b.nom, texte: carnetChambre(S.collection.tour), choix: [] }); // le carnet de la chambre : où en est le joueur
  if (b.id === REGLES.monde.newYork.metro.controleuse.id) return guichetDuMetro(b.nom); // la contrôleuse du métro : sa roulette de stations
  if (championArene(b.id)) { // un champion de quartier devant son arène : le défi, sa seule revanche, puis rendez-vous dans la tour
    const X = REGLES.tour.arenes.textes, d = defiArene(S.collection.tour, b.id);
    const force = d ? ` Force : ${d.niveau === 'facile' ? 'tranquille' : d.niveau === 'normal' ? 'sérieux' : 'à fond'}${d.grade > 1 ? `, carte de niveau ${d.grade}` : ''}.` : '';
    return ouvrirPetite({ nom: b.nom, texte: texteArene(S.collection.tour, b.id) + force,
      choix: d ? [{ nom: X.defier, action: 'areneDefi' as const, arg: b.id }, { nom: X.equipe, action: 'areneEquipe' as const, arg: b.id }] : [] });
  }
  if (habitantTour(b.id)) { // un lutteur de la tour dans une maison : son étage, son anecdote, et un combat par semaine
    const X = REGLES.tour.habitants.textes, dispo = duelTourDisponible(S.collection.tour, b.id, jourDe());
    return ouvrirPetite({ nom: b.nom, texte: texteHabitantTour(S.collection.tour, b.id, jourDe()),
      choix: dispo ? [{ nom: X.defier, action: 'tourDuel' as const, arg: b.id }, { nom: X.equipe, action: 'tourDuelEquipe' as const, arg: b.id }] : [] });
  }
  const epreuve = REGLES.tour.hall.epreuves.find((x) => x.id === b.id);
  if (epreuve) { // une épreuve de la tour : où en est le joueur, son prochain adversaire, sa force
    const X = REGLES.tour.textes, mode = epreuve.mode as ModeTour;
    // La grande montée : son registre ne s'ouvre qu'une fois les cinq arènes de New York gagnées.
    if (mode === 'montee' && !monteeOuverte(S.collection.tour)) return ouvrirPetite({ nom: b.nom, texte: `${X[mode]} ${texteMonteeFermee(S.collection.tour)}`, choix: [] });
    // La grande montée : à l'étage 200, trop de jours sans lutter renvoient à l'étage 190 (la tour le dit ici).
    const absence = mode === 'montee' ? absenceMontee(S.collection.tour ?? tourNeuve(), jourDe()) : null;
    if (absence) { S.collection.tour = absence.etat; sauver(S.collection); }
    const t = S.collection.tour ?? tourNeuve(), d = defiTour(t, mode);
    const enCoursT = mode === 'tableau' ? !!t.tableau : mode === 'sansFilet' ? !!t.filet : false;
    const connu = mode === 'etages' || mode === 'montee' || enCoursT; // tableau et sans filet : l'adversaire est tiré au départ
    const force = `${d.niveau === 'facile' ? 'tranquille' : d.niveau === 'normal' ? 'sérieux' : 'à fond'}${d.grade > 1 ? `, carte de niveau ${d.grade}` : ''}`;
    const point = (x: string) => (/[.!?]$/.test(x) ? x : `${x}.`);
    const texte = [X[mode], absence?.texte ?? '', mode === 'etages' && !t.sommet ? '' : point(resumeTour(t, mode)),
      connu ? `${X.prochain.replace('{tour}', d.tour.replace(/^./, (x) => x.toLowerCase())).replace('{nom}', trouverLutteur(d.carte).nom)} Force : ${force}.` : `Premier combat : ${d.tour.replace(/^./, (x) => x.toLowerCase())}.`,
      mode === 'sansFilet' && enCoursT && d.endurance < 1 ? X.enduranceDepart.replace('{p}', String(Math.round(d.endurance * 100))) : ''].filter(Boolean).join(' ');
    return ouvrirPetite({ nom: b.nom, texte, choix: [...choix, ...(enCoursT ? [{ nom: X.abandonner, action: 'tourAbandon' as const, arg: mode }] : [])] });
  }
  if (b.id === REGLES.malik.perso) { // Malik annonce l'affrontement du jour : ce qu'il rapporte, et sa force
    const M = REGLES.malik, n = M.parJour - restantsMalik(S.collection.malik, jourDe()), p = palierMalik(S.collection.malik, jourDe());
    // Le duel éclair (17/12/2026) : ses paliers deviennent les niveaux du duel (REGLES.combat3d.duel.malik).
    const force = p ? `${NIVEAUX_DUEL[niveauDuelMalik(S.collection.malik, jourDe())].nom.toLowerCase()}${p.grade > 1 ? `, carte ${p.grade === 2 ? 'Légendaire' : 'Champion du Monde'}` : ''}` : '';
    const texte = p ? `Moi, c’est Malik, ton adversaire d’entraînement. Un duel éclair sur le tapis, en lutte olympique (ou de plage, si tu préfères) : ${REGLES.combat3d.styles.libre.ecart} points d’écart ou ${Math.floor(REGLES.combat3d.duel.reglements.olympique.dureeS / 60)} min ${String(REGLES.combat3d.duel.reglements.olympique.dureeS % 60).padStart(2, '0')}. Chaque victoire : ${M.pieces} pièces, ${M.parJour} fois par jour, et je monte en puissance à chaque fois. Affrontement ${n + 1} sur ${M.parJour} : je suis ${force}. Tu luttes avec ton lutteur.`
      : `Cinq sur cinq, bravo Coach ! Je suis rincé pour aujourd’hui. Reviens demain, on repart de zéro.`;
    return ouvrirPetite({ nom: b.nom, visage: visageDe(b.id), texte, choix: choix.map((c) => ({ ...c, nom: `${c.nom} · ${n + 1}/${M.parJour}` })) });
  }
  if (b.id === 'defi') { // le personnage du jour annonce son défi
    const d = resumeDefiJour();
    const texte = d.etat === 'ferme' ? 'Fais d’abord tes premiers combats, Coach. Ensuite, je te lancerai un défi chaque jour.'
      : d.etat === 'fait' ? 'Défi réussi, bravo ! Reviens demain : un autre adversaire t’attendra ici.'
      : `Aujourd’hui : ${d.texte.charAt(0).toLowerCase()}${d.texte.slice(1)}`;
    return ouvrirPetite({ nom: b.nom, image: `${IMG}ui/fonds/entrainement.webp`, texte, choix: choix.map((c) => ({ ...c, nom: d.essais ? `${c.nom} · essai ${d.essais + 1}` : c.nom })) });
  }
  const premier = tous[0];
  const surPlace = premier?.action === 'cadeau' || premier?.action === 'recompenses';
  const fond = premier?.ecran ? fondDe(premier.ecran) : surPlace ? 'recompenses' : null;
  const cadeau = choix.some((c) => c.action === 'cadeau');
  const n = choix.some((c) => c.action === 'recompenses') ? aFaire().aOuvrir : 0;
  const coffre = tous.some((c) => c.action === 'recompenses');
  ouvrirPetite({
    theme: visageDe(b.id) ? null : themeFenetre(b),
    nom: b.nom,
    visage: visageDe(b.id),
    image: fond ? `${IMG}ui/fonds/${fond}.webp` : null,
    texte: rappelMystere(b.id) || b.dialogue?.texte || (cadeau ? 'Ton cadeau du jour est arrivé !' : n ? `${n} récompense${n > 1 ? 's' : ''} à ouvrir.` : choix.length ? '' : coffre ? 'Le coffre est vide. Tes prochaines récompenses arriveront ici.' : tous.length ? 'Rien à prendre pour l’instant. Reviens demain !' : 'Rien à faire ici pour l’instant.'),
    choix,
  });
}

// La scène prévient : le joueur arrive devant un élément, ou s'en éloigne.
// Un endroit fermé (règles : src/moteur/ferme.ts) : le petit hologramme de JARVIS dit pourquoi et quoi faire.
// `surCarte` : par-dessus une fenêtre qui couvre le monde (la Carte) ; sinon la scène le tient à côté de l'obstacle.
function holoFerme(f: Ferme | null, surCarte = false) {
  if (!f || !couche) return;
  jouer('pop');
  signalerFermeMontre(jourDe()); // la première fois, JARVIS l'explique aussi sur la montre
  montrerHolo(f, IMG, (e, pres) => enCours?.holo(e, pres), surCarte ? couche : null);
}
// En arrivant sur un pont encore gardé : qui le garde, où il mène, combien de gardiens restent.
function annoncerPont(id: string) {
  const pont = LIEUX[id];
  if (pont?.decor !== 'pont') return;
  holoFerme(fermePont(id, S.collection.ponts, arriveePont(pont, LIEUX)));
}

// La scène prévient : un personnage est à portée des gestes de lutte (ou plus aucun). Les boutons d'action du monde ne
// sont pas des choix de fenêtre : ils sont posés à part, au-dessus de la barre du bas. Un bouton par geste proposé
// (Corentin, 10/12/2026 : « le bouton d'action propose les trois actions, il suffit d'un toucher sur une »), avec son
// pictogramme à la place du texte ; son nom reste lu par les lecteurs d'écran.
function surAction(pnj: string | null) {
  cibleAction = pnj;
  const rang = couche?.querySelector<HTMLElement>('[data-actions-monde]');
  if (!rang) return;
  const qui = pnj ? LIEUX[idLieu]?.objets.find((o) => o.id === pnj)?.nom : null;
  rang.hidden = !pnj || !rang.children.length;
  for (const b of rang.querySelectorAll<HTMLButtonElement>('[data-action-monde]')) {
    const nom = nomAction(b.dataset.actionMonde ?? '');
    b.setAttribute('aria-label', qui ? `${nom} sur ${qui}` : nom);
  }
}
// Le joueur touche le bouton : l'action se joue (la scène fige les commandes), les deux se relèvent, puis la suite
// (règles : src/moteur/suite-action.ts). Le personnage dit sa phrase PENDANT qu'il se relève (Corentin, 10/12/2026).
// Une fois debout : il propose un combat et il est disponible : son combat se lance par le même chemin que son
// dialogue. Sinon il fait semblant de vouloir lutter.
function lancerAction(action: string) {
  const pnj = cibleAction;
  if (!pnj || !nomAction(action) || !enCours || combatAttendu || (petite && petiteModale)) return;
  if (devantMoi) ecartee = devantMoi.id; // sa fenêtre s'écarte : elle revient quand on s'éloigne puis revient
  oterPetite();
  jouer('pop');
  const rang = couche?.querySelector<HTMLElement>('[data-actions-monde]');
  if (rang) rang.hidden = true; // les boutons s'effacent dès le toucher (la scène les remontre quand tout est fini)
  const monde = enCours, lieu = idLieu, A = REGLES.monde.action;
  let suite: Suite | null = null, dite = 0;
  // Sa phrase, dite une seule fois : pendant qu'il se relève (la scène prévient), sinon à la fin.
  const parler = (): Suite | null => {
    if (suite || enCours !== monde || idLieu !== lieu) return suite;
    const fois = actionsSubies.get(pnj) ?? 0, c = S.collection;
    actionsSubies.set(pnj, fois + 1);
    suite = suiteAction(pnj, { jour: jourDe(), malik: c.malik, ponts: c.ponts, rivalMonde: c.rivalMonde, toto: c.toto, coureur: c.coureur, ileLutteurs: c.ileLutteurs, avis: c.avis }, fois);
    dite = Date.now();
    monde.dire(pnj, suite.phrase, A.repliqueMs);
    return suite;
  };
  void monde.jouerAction(action, pnj, undefined, parler).then((ok) => {
    if (!ok || enCours !== monde || idLieu !== lieu) return;
    const s = parler();
    if (!s) return;
    // Il fait semblant de vouloir lutter : sa phrase, commencée pendant le relevé, reste le temps de sa garde.
    if (s.suite === 'semblant') { if (s.pose) { monde.faireSemblant(pnj); monde.dire(pnj, s.phrase, dureeSemblant() * 1000); } return; }
    // Il est debout et sa phrase est dite : son combat part tout de suite (elle reste au moins `phraseMs` à l'écran).
    combatAttendu = setTimeout(() => { combatAttendu = null; combatApresAction(monde, lieu, pnj); }, attentePhrase(Date.now() - dite));
  });
}
// Sa phrase est dite : la fenêtre du personnage s'ouvre, comme quand on lui parle (mêmes conditions, mêmes choix :
// « Commencer avec mon lutteur » / « Faire intervenir mon équipe »). Un seul choix, et c'est le combat : il est lancé
// tout de suite. Malik (Corentin, 10/12/2026) : son combat part tout de suite avec « Mon lutteur », sans la fenêtre de
// choix, si le joueur a créé son lutteur (sinon la fenêtre reste). S'il a autre chose à dire d'abord (un cadeau, une
// quête), c'est cette fenêtre qui reste : rien n'est sauté.
// Rien ne se lance si le joueur est parti (autre lieu, autre écran, trop loin) ou occupé ailleurs.
function combatApresAction(monde: Lance, lieu: string, pnj: string) {
  const b = LIEUX[lieu]?.objets.find((o) => o.id === pnj);
  if (enCours !== monde || idLieu !== lieu || location.hash !== '#monde' || !b || (petite && petiteModale) || monde.etatAction().enCours) return;
  const loin = () => { const ou = monde.etat(); return !combatLance(Math.hypot(ou.x - b.x, ou.z - b.z)); };
  if (loin()) return;
  ecartee = null;
  fenetreDe(b);
  const boutons = [...(petite?.querySelectorAll<HTMLButtonElement>('.mc-choix button:not(.mc-passer):not(.mc-refuser)') ?? [])];
  if (choixDirect(boutons.map((x) => x.dataset.action))) return boutons[0].click();
  const direct = departDirect(boutons.map((x) => x.dataset.action));
  if (direct) return boutons.find((x) => x.dataset.action === direct)?.click();
  // Sa fenêtre accompagne le joueur sans le bloquer : s'il s'en va sans choisir, elle se referme.
  const ouverte = petite, veille = setInterval(() => {
    if (petite !== ouverte || !ouverte || petiteModale || enCours !== monde) return clearInterval(veille);
    if (devantMoi?.id !== b.id && loin()) { clearInterval(veille); oterPetite(); }
  }, 400);
}

function surDevant(b: Batiment | null) {
  if (b?.id !== devantMoi?.id) oterHolo(); // il s'approche d'autre chose, ou s'éloigne : JARVIS s'efface
  if (b?.id !== devantMoi?.id) { ecartee = null; vueArbitre = { page: 0 }; visite = null; }
  // Écran du monde au plan complet (Corentin, 14/12/2026) : en s'approchant, le gros bouton orange apparaît (PARLER,
  // OUVRIR…) ; sa fenêtre ne s'ouvre qu'à l'appui (ouvrirDevant). D'ici là, elle compte comme écartée.
  if (b && b.id !== devantMoi?.id) ecartee = b.id;
  devantMoi = b;
  if (petite && petiteModale) return;
  if (b && ecartee !== b.id) fenetreDe(b); else oterPetite();
}
/** Le gros bouton orange appuyé devant un personnage ou un objet : sa fenêtre s'ouvre. */
function ouvrirDevant(b: Batiment) {
  if (devantMoi?.id !== b.id || (petite && petiteModale)) return;
  ecartee = null;
  jouer('pop');
  fenetreDe(b);
}

// Après un gain reçu dans une fenêtre restée ouverte : le compteur de pièces et les alertes, sans toucher à la fenêtre.
function rafraichirApresGain() {
  const pieces = couche?.querySelector('.monde-gain b');
  if (pieces && !enVol) pieces.textContent = String(S.collection.dollars);
  enCours?.alertes(alertesMonde(aFaire(), LIEUX, idLieu));
}

// Tout ce qui dépend de la sauvegarde : signes d'alerte, objectif en haut, petite fenêtre affichée.
function rafraichirMonde() {
  if (!couche) return;
  if (majMystere(S.collection, evenementsActifs())) sauver(S.collection);
  const alertes = alertesMonde(aFaire(), LIEUX, idLieu);
  enCours?.alertes(alertes);
  miniAFaire = new Set(alertes);
  // Une carte gagnée sur le tapis se montre d'abord ; « Continuer » relance ce rafraîchissement, et la carte est proposée.
  if (!petite && location.hash === '#monde' && !document.querySelector('.voile, .revelation')) montrerCarteGagnee();
  if (!annoncerRangement() && !annoncerLutteur()) proposerAuClub();
  // Cocoach n'attend près de l'entrée de la Route qu'une fois le passage ouvert.
  // Île d'événement : le bateau du Port n'est là que pendant un événement (toujours dans l'aperçu d'essai) ; les
  // forains d'un stand fermé ne sont pas sur l'île.
  const caches = aCacher();
  enCours?.cacher(caches);
  miniCaches = new Set(caches);
  // La pastille du Sac : les objets échangeables qu'il porte, sur ses places (les souvenirs sont à part).
  const pastille = couche.querySelector<HTMLElement>('.monde-sac .md-pastille'), rares = echangeablesDuSac(sacCollection()).length;
  if (pastille) { pastille.hidden = !rares; pastille.textContent = `${rares}/${REGLES.collectionObjets.sac}`; }
  majGuidage(); // la mission principale en haut, les secondaires suivies, les pastilles, les signes
  majRondMontre();
  const pieces = couche.querySelector('.monde-gain b');
  if (pieces && !enVol) pieces.textContent = String(S.collection.dollars);
  // L'affaire de Coco perdue par Toto porte son nom de la semaine (« Les chaussures de Coco »).
  const perdue = objetPerduToto(S.collection.toto);
  if (perdue && S.collection.toto) { const n = nomAffaireToto(S.collection.toto.semaine); enCours?.nommer(perdue, n.charAt(0).toUpperCase() + n.slice(1)); }
  // Les fantômes de l'Île des Lutteurs portent leur pseudo de la semaine.
  for (const f of fantomesDeLaSemaine(lundiDe(jourDe()))) enCours?.nommer(f.perso, f.pseudo);
  // Le lutteur de l'avis de recherche : « ? ? ? » tant qu'on ne lui a pas parlé. Les lutteurs du Club portent leur nom.
  if (S.collection.avis) { const p = avisPresent(S.collection.avis); if (p) enCours?.nommer(p, nomAvis(S.collection.avis)); }
  lutteursDuClubVivant(S.collection).forEach((x, i) => enCours?.nommer(persosClubVivant()[i], trouverLutteur(x.carte).nom));
  // Le personnage du Défi du jour porte le nom de l'adversaire du jour.
  const d = resumeDefiJour();
  enCours?.nommer('defi', d.etat === 'ferme' ? 'Défi du jour' : `Défi : ${d.adversaire}`);
  // Devant un élément : sa fenêtre suit la sauvegarde (cadeau pris : il n'est plus proposé), sauf écartée par la croix.
  if (devantMoi && ecartee !== devantMoi.id && !(petite && petiteModale)) fenetreDe(devantMoi);
}

// Coup de pouce de Darius dans le monde : après REGLES.coupDePouce.inactiviteMs sans toucher l'écran, son rond apparaît ;
// un appui ouvre son conseil dans la petite fenêtre, avec le choix qui y mène.
function brancherCoupDePouce(zone: HTMLElement) {
  // La montre connectée remplace le médaillon de Darius (Corentin, 10/12/2026) : son rond reste visible une fois la
  // montre reçue. Après un moment sans toucher l'écran, JARVIS vient à côté d'elle, la flèche montre où quelque
  // chose attend, et l'œuf de la quête mystère tourne autour de la montre.
  const rond = poserRondMontre(zone.parentElement!);
  // Le bouton Véhicule (trottinette, quad… ; src/moteur/vehicules.ts) : rester appuyé choisit le véhicule, gardé dans la sauvegarde.
  poserBoutonTrottinette(zone.parentElement!, (oui) => { const r = enCours?.rouler(oui) ?? false; const refus = enCours?.refusPirogue(); if (refus) noteMonde(refus); return r; }, (id) => {
    S.collection.equipements = { ...(S.collection.equipements ?? equipementsVides()), vehicule: id }; sauver(S.collection); reglerVehicules(); jouer('pop');
  });
  surAchatVehicule(() => reglerVehicules());
  const conseil = () => document.body.classList.contains('monde-conseil');
  // Avec le rond de Darius (Corentin, 08/12/2026) : le bouton JARVIS, qui gravite autour de lui, et la flèche qui
  // montre où quelque chose attend. Tout disparaît dès que le joueur touche l'écran.
  // L'œuf de la quête mystère gravite à l'opposé de JARVIS. Joueur toujours inactif : l'œuf s'essouffle, JARVIS le
  // rattrape et le range chez lui (il préviendra le joueur à sa reprise).
  const oeuf = document.createElement('div');
  oeuf.className = 'monde-oeuf';
  oeuf.hidden = true;
  zone.parentElement!.append(oeuf);
  const note = document.createElement('p');
  note.className = 'monde-note';
  note.hidden = true;
  zone.parentElement!.append(note);
  let minuteurOeuf = 0, poursuite = 0, minuteurNote = 0;
  const centre = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const absorber = () => {
    clearInterval(poursuite);
    oeuf.classList.add('absorbe');
    document.querySelector('.bouton-bug')?.classList.add('avale');
    jouer('pop');
    if (rangerOeuf(mystereDe(S.collection))) sauver(S.collection);
    minuteurOeuf = window.setTimeout(() => { oeuf.hidden = true; document.querySelector('.bouton-bug')?.classList.remove('avale'); }, 600);
  };
  const poursuivre = () => {
    if (rond.hidden || !conseil() || !oeufVisible(mystereDe(S.collection))) return;
    oeuf.classList.add('fatigue');
    const debut = Date.now();
    poursuite = window.setInterval(() => {
      const j = document.querySelector<HTMLElement>('.bouton-bug');
      const pres = j && !j.hidden && Math.hypot(centre(j).x - centre(oeuf).x, centre(j).y - centre(oeuf).y) < 30;
      if (pres || Date.now() - debut > REGLES.mystere.oeufRattrapageMs) absorber();
    }, 100);
  };
  const aide = (oui0: boolean) => {
    const oui = oui0 && !rond.hidden; // pas de montre (elle n'est pas encore remise) : ni JARVIS, ni flèche, ni œuf
    document.body.classList.toggle('monde-conseil', oui);
    enCours?.fleche(oui);
    clearTimeout(minuteurOeuf); clearInterval(poursuite);
    oeuf.classList.remove('fatigue', 'absorbe');
    document.querySelector('.bouton-bug')?.classList.remove('avale');
    oeuf.hidden = !(oui && oeufVisible(mystereDe(S.collection)));
    if (oui && !oeuf.hidden) minuteurOeuf = window.setTimeout(poursuivre, REGLES.mystere.oeufInactiviteMs - REGLES.coupDePouce.inactiviteMs);
  };
  // À la reprise du joueur : JARVIS prévient, une seule fois, qu'il garde l'œuf.
  const prevenir = () => {
    if (!oeufAPrevenir(mystereDe(S.collection))) return;
    sauver(S.collection);
    note.textContent = 'JARVIS : j’ai mis l’œuf de ta quête mystère en sécurité. Viens me voir sur la place.';
    note.hidden = false;
    clearTimeout(minuteurNote);
    minuteurNote = window.setTimeout(() => { note.hidden = true; }, 5000);
    rafraichirMonde();
  };
  relancerConseil = () => {
    clearTimeout(minuteur);
    aide(false);
    prevenir();
    minuteur = window.setTimeout(() => { if (!petite && !fenetreDuJeu() && location.hash === '#monde') aide(true); }, REGLES.coupDePouce.inactiviteMs);
  };
  zone.addEventListener('pointerdown', relancerConseil);
  zone.addEventListener('touchstart', relancerConseil, { passive: true });
  // Marcher longtemps sans lever le doigt, c'est toucher l'écran : le rond n'apparaît pas pendant la marche.
  zone.addEventListener('touchmove', relancerConseil, { passive: true });
  zone.addEventListener('pointermove', (e) => { if (e.buttons) relancerConseil(); });
  rond.addEventListener('click', () => aide(false)); // la montre s'ouvre (montre.ts) ; JARVIS, la flèche et l'œuf s'effacent
  relancerConseil();
}

// ---------- La couche du monde ----------

function assurerMonde() {
  if (couche) return;
  const F = REGLES.monde.fenetre;
  const style = document.documentElement.style;
  style.setProperty('--mf-haut', `${F.haut}px`);
  style.setProperty('--mf-marge', `${F.marge}px`);
  style.setProperty('--mf-entete', `${F.entete}px`);
  const c = document.createElement('div');
  c.className = estAdmin() ? 'monde oe-admin' : 'monde'; // oe-admin : le compteur d'images (i/s) n'est montré qu'à l'administrateur (audit 13A)
  c.innerHTML = `<div class="monde-scene" id="monde-scene"></div>
    <button type="button" class="monde-plan" data-plan aria-label="Carte de l’archipel : voyage rapide"><canvas width="${REGLES.monde.miniCarte.taille * 2}" height="${REGLES.monde.miniCarte.taille * 2}"></canvas><span>Carte</span></button>
    <button type="button" class="monde-nexus-hall" data-nexus-hall hidden aria-label="${echap(REGLES.hall.online.nexus.textes.hallAide)}">${echap(REGLES.hall.online.nexus.textes.hall)}</button>
    <button type="button" class="monde-menus-rond" data-menus aria-label="Ouvrir les menus du jeu"><img src="${IMG}ui/icones/bouton-menus.webp" alt=""></button>
    <nav class="monde-dock" aria-label="Mon sac et mes quêtes">
      <button type="button" class="monde-sac" data-sac-bouton aria-label="Mon sac à dos : mon coach et mon équipe"><img class="md-ico" src="${IMG}ui/icones/bouton-sac.webp" alt="">Sac<i class="md-pastille" hidden></i></button>
      <button type="button" class="monde-quetes" data-quetes-bouton aria-label="Mes quêtes"><img class="md-ico" src="${IMG}ui/icones/bouton-quetes.webp" alt="">Quêtes</button>
    </nav>
    <div class="monde-actions" data-actions-monde role="group" aria-label="Gestes de lutte" hidden>${actionsProposees().map((a) => `<button type="button" class="monde-action" data-action-monde="${a}" title="${nomAction(a)}" aria-label="${nomAction(a)}">${illustrationGeste(a, IMG)}</button>`).join('')}</div>
    <p class="monde-titre" id="monde-titre">${nomLieu}</p>
    <div class="monde-objectif" hidden><button type="button" class="mo-etoile" aria-label="${MOTS_MISSIONS.ranger}" aria-expanded="true"><img class="mo-medaillon" src="${IMG}ui/or-email/medaillon.webp" alt=""></button><button type="button" class="mo-ouvrir" aria-label="Mission principale : ouvrir mes missions"><span class="mo-texte"><span class="mo-haut"><small class="mo-mission"></small><small class="mo-distance" hidden></small></span><span class="mo-titre"></span><span class="mo-but"></span></span><b class="mo-plus" hidden></b></button></div>
    <div class="monde-raccourcis" aria-label="Ce qui t’attend" hidden></div>
    <div class="monde-sauve" role="status" hidden>Position sauvegardée</div>
    <div class="monde-gain" aria-label="Mes pièces">${icone('piece', 'mg-ico')}<b></b><button type="button" class="mg-plus" data-boutique aria-label="${REGLES.orEmail.ecran.boutique}">+</button></div>
    ${raccourciDarius(estAdmin(), versionApercu) ? `<button type="button" class="monde-test-darius" data-test-darius aria-label="${echap(REGLES.monde.parachute.raccourci.aide)}"><img src="${DARIUS}" alt=""><span>${REGLES.monde.parachute.raccourci.etiquette}</span></button>` : ''}
    <button type="button" class="monde-courir" data-courir aria-pressed="false" aria-label="${REGLES.orEmail.ecran.courir}"><img src="${IMG}ui/icones/bouton-courir.webp" alt=""><span>${REGLES.orEmail.ecran.courir}</span></button>
    ${memo || S.collection.position ? '' : '<p class="monde-aide" id="monde-aide">Glissez le doigt pour marcher. Près de quelqu’un, touchez le gros bouton orange.</p>'}
    <p class="monde-charge" id="monde-charge">Chargement du monde…</p>`;
  document.body.append(c);
  couche = c;
  // « Menus » (17/12/2026, version finale avant le lancement) : la Pause commune, plus l'ancien accueil des cartes par-dessus le monde.
  c.querySelector('[data-menus]')!.addEventListener('click', () => { oterPetite(); ouvrirPause(pauseDuMonde()); });
  c.querySelector('[data-nexus-hall]')!.addEventListener('click', () => { jouer('clic'); oterPetite(); location.hash = '#hall'; }); // le Nexus : retour au Hall
  c.querySelector('[data-boutique]')!.addEventListener('click', () => { demanderSection('.boutique-pieces'); ouvrirSection('Boutique', '#boutique'); }); // le « + » des pièces : l'onglet Pièces
  // COURIR : un appui l'allume (le moindre glissement fait courir, turbo sur la trottinette), un autre l'éteint. Il
  // bascule dès que le doigt le touche, même si l'autre pouce fait déjà marcher le coach (appuiBascule).
  const courir = c.querySelector<HTMLButtonElement>('[data-courir]')!;
  const basculerCourir = (e: Event) => {
    if (!appuiBascule(e.type, (e as MouseEvent).detail)) return;
    const oui = courir.getAttribute('aria-pressed') !== 'true'; courir.setAttribute('aria-pressed', String(oui)); enCours?.courir(oui); jouer('pop');
  };
  courir.addEventListener('pointerdown', basculerCourir);
  courir.addEventListener('click', basculerCourir);
  // Le raccourci de test (admin et aperçu seulement) : le voyage vers New York, et l'on arrive devant Darius.
  c.querySelector('[data-test-darius]')?.addEventListener('click', () => {
    const r = raccourciDarius(estAdmin(), versionApercu);
    if (!r) return;
    jouer('pop');
    voyageDeguise(r.lieu, () => enCours?.voyager(r.lieu, r.objet));
  });
  c.querySelector('[data-plan]')!.addEventListener('click', () => ouvrirCarte());
  c.querySelector('[data-sac-bouton]')!.addEventListener('click', () => fenetreSac());
  c.querySelector('[data-quetes-bouton]')!.addEventListener('click', () => fenetreQuetes(null, false, '', 'missions'));
  for (const b of c.querySelectorAll<HTMLButtonElement>('[data-action-monde]')) {
    b.addEventListener('click', () => lancerAction(b.dataset.actionMonde ?? ''));
    b.querySelector('img')?.addEventListener('error', () => { b.innerHTML = pictoGeste(b.dataset.actionMonde ?? ''); }); // illustration illisible : le dessin en traits
  }
  // La mini-carte : redessinée de temps en temps autour du joueur, tant que ce monde est à l'écran.
  const toile = c.querySelector<HTMLCanvasElement>('[data-plan] canvas')!;
  const horloge = setInterval(() => {
    if (couche !== c) return clearInterval(horloge);
    const ou = enCours?.etat(), lieu = ou && LIEUX[ou.lieu];
    if (ou && lieu && !document.body.classList.contains('monde-fenetre')) { dessinerMiniCarte(toile, lieu, ou, miniAFaire, miniCaches, c.querySelector<HTMLElement>('.monde-ciel')?.dataset.creneau === 'nuit', miniPrincipale); majDistanceMission(); }
  }, REGLES.monde.miniCarte.periodeMs);
  connues = cartesConnues(S.collection);
  // Le but du moment : un appui ouvre la montre (avant la remise : Darius le dit lui-même).
  c.querySelector('.mo-etoile')!.addEventListener('click', () => { jouer('pop'); basculerRuban(); });
  c.querySelector('.mo-ouvrir')!.addEventListener('click', () => (montreRecue(S.collection.montre) ? ouvrirMontre() : ouvrirPetite({ nom: 'Darius', image: DARIUS, portrait: true, texte: conseilMonde().texte, choix: [], modale: true })));
  // Avant la montre : avait-il déjà une place dans le monde et gagné un combat ? (regardé une fois, avant que la position ne soit notée)
  if (ancienMontre === null) ancienMontre = !montreRecue(S.collection.montre) && !!S.collection.position && S.collection.victoires > 0;
  const scene = c.querySelector<HTMLElement>('#monde-scene')!;
  chargerModule()
    .then((m) => {
      if (couche !== c) return; // le joueur est déjà reparti (combat)
      c.querySelector('#monde-charge')?.remove();
      // Retour d'un combat : là où il était (memo). Retour dans le jeu : la position sauvegardée, ou le point sûr.
      majGuichets(); // les guichets (et les cartes permises) suivent l'avancée du joueur
      const rep = memo ? null : reprise(S.collection.position, S.collection.ponts, bateauLa(), (l) => !!LIEUX[l] && lieuPermis(l));
      enCours = m.lancerMonde(scene, {
        depart: memo ? retourSurPont(memo) : rep && 'x' in rep ? { lieu: rep.lieu, x: rep.x, z: rep.z, depuis: rep.depuis } : null,
        ecrase: () => { jouer('pop'); noteMonde(REGLES.monde.toits.chute.mot); },
        ascenseur: () => jouer('pop'),
        surLieu: (nom, id) => { setTimeout(() => visiteSiInvite(id), 600); entrerGare(id); oterHolo(); nomLieu = nom; idLieu = id; S.lieuMonde = id; habillerPourLeLieu(id); majBoutonTrottinette(id); setTimeout(guiderVersCible, 0); plusTard.clear(); actionsSubies.clear(); const t = c.querySelector('#monde-titre'); if (t) t.textContent = nom; annoncerLieu(c, nom, id); auNexus(c, id); setTimeout(() => accueilNexus(id), 900); setTimeout(rafraichirMonde, 0); setTimeout(() => noterPosition(true), 0); setTimeout(() => annoncerPont(id), 0); },
        devant: surDevant,
        ouvrir: ouvrirDevant,
        action: surAction,
        caches: aCacher(),
        reglages: S.collection.vueMonde ?? reglagesMondeDefaut(),
        modeleJoueur: modeleJoueurAuDepart,
      });
      noterSceneSkins(enCours);
      enCours.courir(c.querySelector('[data-courir]')?.getAttribute('aria-pressed') === 'true'); // COURIR reste allumé au retour d'un combat
      habillerPourLeLieu(enCours.etat().lieu); // au lancement, le lieu n'est connu qu'ici : la tenue de la carte de départ
      if (rep?.quai) enCours.voyager(rep.lieu, rep.quai);
      if (!veillePosition) veillePosition = window.setInterval(() => noterPosition(true), REGLES.monde.position.toutesLes * 1000);
      if (!veilleMystere) veilleMystere = window.setInterval(verifierEloignement, 1000); // personnages perdus de vue
      if (!veilleMontre) veilleMontre = window.setInterval(veillerMontre, REGLES.montre.veilleMs); // la montre : remise, puis messages
      entrerMontre();
      // Aperçu seulement : l'état de la montre et son ouverture, pour les essais automatiques.
      if (versionApercu) (window as unknown as { __montre?: unknown }).__montre = { recue: () => montreRecue(S.collection.montre), etat: () => S.collection.montre, faits: faitsMontre, ouvrir: () => ouvrirMontre(), veiller: veillerMontre, cible: () => cibleMontre, guide: () => enCours?.guide() ?? null };
      if (versionApercu) (window as unknown as { __monde?: Lance }).__monde = enCours; // essais automatiques de l'aperçu
      // Aperçu seulement : les missions du moment (essais automatiques du guidage, GUIDAGE=1).
      if (versionApercu) (window as unknown as { __missions?: unknown }).__missions = { vue: vueMissionsMonde, rafraichir: rafraichirMonde, etat: () => S.collection.missions };
      // Aperçu seulement : les éléments cachés en ce moment (le robot ne les cherche pas).
      if (versionApercu) (window as unknown as { __caches?: () => string[] }).__caches = aCacher;
      // Aperçu seulement : l'élément à fenêtre devant le joueur (le robot appuie alors sur le gros bouton, comme un joueur).
      if (versionApercu) (window as unknown as { __devant?: () => string | null }).__devant = () => devantMoi?.id ?? null;
      // Aperçu seulement : se donner un booster (essais automatiques de la carte gagnée, Corentin, 08/12/2026).
      if (versionApercu) (window as unknown as { __booster?: () => void }).__booster = () => { const b = ouvrirBooster(S.collection, Math.random, 'classique'); sauver(S.collection); void recompenseSurPlace('paquet', { titre: 'Booster d’essai', boosters: [b] }); };
      // Aperçu seulement : ouvrir les fenêtres de la collection du monde (Carnet, fiche, Album, avis), pour les essais.
      if (versionApercu) (window as unknown as { __presentoir?: (cle: string) => void }).__presentoir = (cle) => ouvrirPresentoir(cle); // essais de l'aperçu : la Forge…
      if (versionApercu) (window as unknown as { __collection?: unknown }).__collection = { carnet: ouvrirCarnet, fiche: ouvrirFicheCarnet, album: ouvrirAlbum, avis: ouvrirAvis, carte: () => ouvrirCarte('archipel'), etat: () => ({ carnet: S.collection.carnet, avis: S.collection.avis }) };
      // Aperçu seulement : faire avancer la quête mystère sans jouer les quêtes d'histoire (essais automatiques).
      if (versionApercu) (window as unknown as { __mystere?: (n: number) => unknown }).__mystere = (n) => { noterMystere(mystereDe(S.collection), 'histoireEpique', n); sauver(S.collection); rafraichirMonde(); return S.collection.mystere; };
      const oterAide = () => c.querySelector('#monde-aide')?.remove();
      scene.addEventListener('pointerdown', oterAide, { once: true });
      scene.addEventListener('touchstart', oterAide, { once: true, passive: true });
      brancherCoupDePouce(scene);
      majAffichageMonde();
      choisirAvatar();
      annoncerTenues();
    })
    .catch(() => {
      const t = c.querySelector('#monde-charge');
      if (t) t.textContent = 'Le monde n’a pas pu se charger. Vérifiez la connexion, puis revenez.';
    });
}

function majEntete(visible: boolean) {
  if (!visible) { entete?.remove(); entete = null; return; }
  if (!entete) {
    entete = document.createElement('div');
    entete.className = 'monde-entete';
    entete.innerHTML = '<b></b><button type="button" class="monde-croix" aria-label="Fermer et revenir au monde">✕</button>';
    entete.querySelector('button')!.addEventListener('click', () => rideau(() => { location.hash = '#monde'; }));
    document.body.append(entete);
  }
  entete.querySelector('b')!.textContent = titreSection;
}

// Met l'affichage en accord avec la règle (affichageMonde) : le monde seul, une section en fenêtre par-dessus le monde,
// ou un combat en plein écran. Appelée à chaque changement d'adresse et à chaque écran redessiné.
let surveille = false;
let adresseVue = '';
// Une récompense est en train de s'ouvrir par-dessus le monde.
const recompenseOuverte = () => !!document.querySelector('body > .revelation');
const recompenseEnCours = () => ouverture || recompenseOuverte();
// Une petite fenêtre du jeu (réglages, compte, invitation, annonce…) est ouverte par-dessus le monde.
const fenetreDuJeu = () => !!document.querySelector('body > .voile, body > .scene-dialogue, body > .pt-pause'); // la Pause aussi (17/12/2026)
export function majAffichageMonde() {
  if (!surveille) {
    surveille = true;
    new MutationObserver(() => majAffichageMonde()).observe(app, { childList: true });
    // L'animation d'une récompense se pose dans la page, hors de #app : on la suit pour figer puis rendre la main.
    let avant = false;
    let avantJeu = false;
    new MutationObserver(() => {
      const r = recompenseOuverte(), j = fenetreDuJeu();
      if (r === avant && j === avantJeu) return;
      const finie = avant && !r;
      // Une fenêtre du jeu s'ouvre (celle de JARVIS, par exemple) ou se ferme : le rond de Darius, le bouton JARVIS
      // et la flèche s'effacent, et le délai d'inactivité repart.
      if (j !== avantJeu) relancerConseil?.();
      avant = r; avantJeu = j;
      if (finie) finRecompense(); // le coffre se referme, les pièces gagnées volent vers le compteur
      majAffichageMonde();
    }).observe(document.body, { childList: true });
  }
  if (!actif()) return;
  const a = affichageMonde(location.hash, enCombat());
  if (a === 'plein') return arreterMonde();
  if (a === 'monde' && location.hash !== '#monde') return location.replace('#monde'); // accueil redessiné sans changer d'adresse
  assurerMonde();
  document.body.classList.add('dans-monde');
  document.body.classList.toggle('monde-fenetre', a === 'fenetre');
  majEntete(a === 'fenetre');
  if (a === 'fenetre') {
    oterPetite();
    clearTimeout(minuteur);
    enCours?.figer(true);
    if (adresseVue !== location.hash) app.scrollTop = 0; // nouvelle section : on la lit depuis le haut
    if (partieVoulue && app.firstElementChild) { // le rayon demandé (un marchand) : on y descend, une fois l'écran dessiné
      const sel = partieVoulue;
      partieVoulue = null;
      const aller = () => {
        const e = app.querySelector<HTMLElement>(sel);
        if (e && document.body.classList.contains('monde-fenetre')) app.scrollTop += e.getBoundingClientRect().top - app.getBoundingClientRect().top - REGLES.monde.fenetre.partie;
      };
      setTimeout(aller, 60); setTimeout(aller, 450); // deux fois : des images peuvent décaler la page en arrivant
    }
  } else if (recompenseEnCours() || fenetreDuJeu()) { // le sachet à ouvrir, ou une fenêtre du jeu : rien d'autre ne répond
    oterPetite();
    clearTimeout(minuteur);
    enCours?.figer(true);
  } else {
    if (!petite || !petiteModale) enCours?.figer(false);
    if (adresseVue !== location.hash) relancerConseil();
    rafraichirMonde();
  }
  adresseVue = location.hash;
}

brancherMontre({
  poser: poserFenetre, fermer: fermerPetite, visage: visageDe, faits: faitsMontre, objectif: objectifDuMoment, note: noteMonde, rafraichir: rafraichirMonde,
  // Le monde est à l'écran, le joueur a choisi son personnage, et rien ne le couvre.
  libre: () => !!couche && !!enCours && location.hash === '#monde' && !petite && !document.querySelector('.scene-traces') && !fenetreDuJeu() && !recompenseEnCours() && !enCombat() && !!lireAvatar(S.collection.avatar),
  ancien: () => ancienMontre === true,
  aller: (cible) => { cibleMontre = cible; return guiderVersCible(); },
});
brancherMissions({ vue: vueMissionsMonde, aller: allerVers, note: noteMonde, rafraichir: rafraichirMonde });
brancherCollectionMonde({ poser: poserFenetre, fermer: fermerPetite, ficheCarte: (id) => fenetreFiche(id, 'carnet'), carte: () => ouvrirCarte('archipel'), visage: visageDe, ouvert: (lieu) => lieuOuvert()(lieu), rafraichir: rafraichirMonde });

export function ecranMonde() {
  if (!mondeOuvert()) {
    arreterMonde();
    app.innerHTML = `<main class="sous-menu"><header class="titre"><h1>Monde ouvert</h1><p>En construction : bientôt dans le jeu.</p></header>
      <a class="principal lien-bouton" href="#">Retour</a></main>`;
    return;
  }
  // Nouvelle partie : d'abord le Hall d'accueil ; sauf en route vers le Nexus (porte Online, ouverte à tous).
  if (memo?.lieu !== REGLES.hall.online.nexus.lieu && passerParLeHall()) return;
  dedans = true;
  app.innerHTML = ''; // la section affichée dans la fenêtre s'efface, le monde reste
  majAffichageMonde();
}
