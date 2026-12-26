import { lireReglagesEntrainement, type ReglagesEntrainement } from '../moteur/entrainement-styles';
import { lireIdentiteClub, type IdentiteClub } from '../moteur/identite-club';
import { lirePrimesNexus, type PrimesNexus } from '../moteur/nexus-pnj';
import { lireRecentsNexus, type RecentsNexus } from '../moteur/nexus-interieurs';
import { lireReglagesMonde, type ReglagesMonde } from '../moteur/camera-suivi';
import { createurValide, enregistrerCreateur, type Createur } from './createurs';
import { lireAvatar, lireRencontres, lireStyleBulles, type Avatar, type StyleBulles } from '../moteur/monde';
import { lireStyleCarte, type StyleCarte } from '../moteur/carte-monde';
import { lireStyles, stylesVides, type EtatStyles } from './series';
import { carteNoelEnBooster, lireNoel, noelVide, type EtatNoel } from './noel';
import { lireMarques, marquesVide, type EtatMarques } from './marques';
import { beachVide, carteBeachEnBooster, lireBeach, type EtatBeach } from './beach';
import { jourParis } from './phrases-chargement';
import { lireStats, type StatsJoueur } from './stats-joueur';
import { lireDefiJour, type EtatDefiJour } from './defi-jour-regles';
import { maintenant } from './heure';
import { deblocagesOuverts } from './menu';
import { medaillesPourNiveau, niveauDepuisMedailles } from '../../functions/src/puissance-clan';
import { contientGrosMot } from '../../functions/src/clans-regles';
import { ID_PERSONNAGE, completerActions, enregistrerPersonnage, personnageComplet, personnageValide, type EtatPersonnage } from './personnage';
// La collection du joueur : son pseudo de coach, ses cartes (exemplaires et grades), ses decks.
// Sauvegardée dans le navigateur du téléphone (une vraie sauvegarde par compte viendra avec Firebase).

import { passDepuis, passVide, type EtatPass } from './pass-etat';
import { challengesVides, type EtatChallenges } from './challenges';
import { autoVide, lireAuto, type EtatAuto } from './auto';
import { lireSemaine, semaineVide, type EtatSemaine } from './semaine';
import { gagnerObjet, imageObjet, nomObjet } from './objets';
import type { Rarete } from '../moteur';
import { ANCIEN_DEPART_CLASSIQUE, CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_BEACH, CARTES_MARQUES, CARTES_NOEL, CARTES_NY, beachCachee, CHANCES_CLASSIQUE, GROUPES_NOEL, SERIE_CLASSIQUE, SERIE_NOEL,
  CARTES_SPECIALES, CHAMPIONS, ID_LUTTEUR_TEST, LUTTEURS, NATIONS, NIVEAUX, OBJETS_CLASSIQUES, EMPLACEMENT_DE, REGLES, avecDeck, avecGrade, avecObjets, lireObjet, objetsCarteValides, etoilesPossibles, exemplairesPourGrade, gradeMaxDe, niveauCarte, stylesDebloques, trouverLutteur, verifierDeck,
  lireHall, type EtatHall, lireMondes, type EtatMondes, lireTour, type EtatTourChampions, lireMystere, type EtatMystere, lireMalik, type EtatMalik, lireMontre, type EtatMontre, lireMissions, type EtatMissions, lireTraces, convertirTraces, tracesVides, type EtatTraces, lireIleLutteurs, type EtatIleLutteurs, lireArbitre, type EtatArbitre, lireCommentateur, type EtatCommentateur, lireRival, type EtatRival, lirePapa, type EtatPapa, lireToto, type EtatToto, lireEquipements, type EtatEquipements, lireCarnet, type EtatCarnet, lireAvis, type EtatAvis, lireCoureur, type EtatCoureur, lireObjetsCollection, type EtatObjetsCollection, lireMaman, type EtatMaman, lireCorentin, type EtatCorentin, lireTenues, type EtatTenues, lireSkin, lireFavorisCasier, lireCelebration, lirePonts, type EtatPonts, lirePosition, type EtatPosition, lireRouteNations, lireMercato, type EtatMercato, lireEdition, type EtatEdition, type DefLutteur, type ObjetsCarte, type Hasard, type IdAction, type Niveau, type NiveauCarte, lireMonLutteur, type EtatMonLutteur, ilesFinies, lireEquipeMonde, type EtatEquipeMonde,
} from '../moteur';
import { lireMetro } from '../moteur/metro';
import { lirePrises, type ChoixPrises } from '../moteur/prises-choisies';
import { lireExperience, type IdExperience } from '../moteur/premier-lancement';

export interface Collection {
  version: 2;
  coach: string | null; // pseudo du joueur (le coach de ses lutteurs)
  idCoach: string; // identifiant aléatoire, pour reconnaître un ami
  exemplaires: Record<string, number>; // nombre d'exemplaires de chaque carte
  grades: Record<string, number>; // grade de chaque carte possédée (1 = de base)
  etoiles: Record<string, Partial<Record<IdAction, number>>>; // Champion du Monde : étoiles par action (−1 au coût chacune)
  decks: Record<string, IdAction[]>; // deck choisi pour chaque lutteur (sinon celui par défaut)
  niveau: Niveau;
  toutDebloque: boolean; // mode test : toutes les cartes disponibles
  victoires: number;
  defaitesDeSuite: number; // remis à zéro à chaque victoire ou booster de consolation
  defaitesCarriere: number; // défaites de Carrière d'affilée (06/12/2026) : conseil de Darius d'ouvrir ses récompenses
  aOuvrir: RecompenseAOuvrir[]; // boîte à récompenses : gagnées ailleurs qu'en fin de combat, à ouvrir (cartes déjà dans la collection)
  recompensesEnLigne: string[]; // combats en ligne déjà récompensés (pas de double récompense)
  amis: Record<string, Ami>; // par identifiant de coach
  combatsComptes: string[]; // combats en ligne déjà comptés dans la liste d'amis
  echangesFaits: string[]; // échanges déjà appliqués (pas de double application)
  marchand: { jour: string; faits: number[] }; // offres du marchand utilisées aujourd'hui
  boostersJour: BoostersJour; // boosters gagnés aujourd'hui en combat classé et contre chaque ami (plafonds, 0.69.6)
  combatsOrdi: number; // combats terminés contre l'ordinateur (0.69.7 : pas de chrono pendant les premiers)
  boutique: { jour: string; offre: boolean; cartes: string[]; objetNemea?: boolean; objets?: string[] }; // boutique du jour : offre prise, cartes du jour achetées, objet Nemea du week-end acheté, objets classiques achetés
  creditsAppliques: string[]; // crédits du portefeuille en ligne déjà ajoutés (achats, cadeaux : une seule fois chacun)
  semaine: EtatSemaine; // classements de la semaine (02/12/2026)
  createursAOffrir: number; // créateurs gagnés au classement de la semaine ou du mois, à débloquer (02/12/2026)
  photoGrade: number; // Ma photo (1er/12/2026) : grade de la carte Personnage quand sa photo a été acceptée (0 : aucune) ; nouvelle photo seulement après une montée de rareté
  passJusqua: string; // fin du pass mensuel (date ISO, '' : pas de pass), recopiée du portefeuille en ligne
  pass: EtatPass; // Pass Lutteur du mois : points, récompenses prises, quêtes du pass (src/page/pass.ts)
  bonusTutoriel: boolean; // tutoriel suivi en entier : boosters doublés au prochain combat d'arène
  tutorielFini: boolean; // grand tutoriel fini au moins une fois (le premier combat guidé compte)
  priseEnMain: number | null; // combats de prise en main restants après le premier combat guidé (null : joueur d'avant le 06/12/2026, pas concerné)
  premierJour: string | null; // jour (AAAA-MM-JJ, Paris) du premier combat guidé : son premier jour de jeu (null : joueur d'avant le 06/12/2026)
  buffsCartes: Record<string, number>; // buffs posés (% en tout) sur chaque carte, définitifs (lot D)
  objets: Record<string, number>; // objets de lutteur à poser (« maillot-contre-2 »…), gagnés aux événements (05/12/2026, src/page/objets.ts)
  objetsCartes: Record<string, ObjetsCarte>; // objets posés sur chaque carte (retirables)
  objetsRecus: string[]; // récompenses en objets déjà données (« jn-perso », « noel-s1 », « defi:2026-12-05 »…), une seule fois chacune
  objetsNouveaux: string[]; // objets gagnés pas encore annoncés (fenêtre « Nouvel objet ! » de l'accueil)
  beach: EtatBeach; // événement Beach Wrestling Summer (janvier 2027) : progression des quêtes (07/12/2026, src/page/beach.ts)
  marques: EtatMarques; // événement Nemea, collection Marques & Sponsors : progression des quêtes (05/12/2026, src/page/marques.ts)
  noel: EtatNoel; // événement de Noël : progression des quêtes de la semaine (02/12/2026, src/page/noel.ts)
  stylesSerie: EtatStyles; // styles de série (Noël…) gagnés et posés sur des cartes (02/12/2026, src/page/series.ts)
  buffs: Record<string, number>; // buffs à poser (« 1 », « 2 », « 5 » : % de statistiques) : gagnés avec les quêtes du personnage
  buffsEchelle: 2; // 2 : buffs à l'échelle du 30/11/2026 (avant : +3, +6, +15 %, convertis au chargement)
  personnage: EtatPersonnage | null; // carte Personnage créée avec Darius (src/page/personnage.ts), null : pas encore créée
  styles: Record<string, number>; // style de carte choisi (0 = cadre Champion du Monde classique)
  illustrations: Record<string, NiveauCarte>; // illustration choisie par carte (une rareté déjà atteinte ; absente : la rareté actuelle)
  medailles: number; // médailles gagnées (progression, jamais dépensées)
  club: string[]; // lutteurs recrutés dans Mon Club (une place, la carte reste utilisable partout)
  championnats?: Record<string, number[]>; // championnat entre joueurs (04/12/2026) : tours dont le match gagné a déjà rapporté ses médailles
  equipes?: ({ lutteurs: string[]; coach: string | null } | null)[]; // 5 équipes (0.93.0) : les équipes rangées (celle en cours est dans « equipe »), une par numéro
  equipeActive?: number; // numéro (0 à 4) de l'équipe en cours, celle de « equipe »
  equipeChampionnat?: number; // numéro de l'équipe inscrite au championnat (seule celle-ci est verrouillée)
  reactionsMuettes?: boolean; // réactions de l'adversaire coupées en combat (0.97.0, src/page/reactions.ts)
  editions?: Record<string, EtatEdition>; // stands « édition limitée » : achats de la semaine, par marque (src/moteur/edition-limitee.ts)
  nexusPrimes?: PrimesNexus; // les coachs en ligne du Nexus : le jour de la dernière prime gagnée contre chacun (src/moteur/nexus-pnj.ts)
  nexusAccueil?: boolean; // Darius a accueilli le joueur dans le Nexus (sa visite proposée une fois)
  experienceLutte?: IdExperience; // la réponse à « As-tu déjà fait de la lutte ? » (premier lancement, src/moteur/premier-lancement.ts)
  duels3d?: number; // duels 3D finis (plage, Malik, Nexus) : la prise en main règle leur niveau (18/12/2026)
  premierEntrainement?: boolean; // le premier entraînement guidé du Tapis Libre est fini (ou passé) : sa récompense est donnée
  nexusRecents?: RecentsNexus; // les actions rapides du Nexus : par bâtiment, les dernières servies (src/moteur/nexus-interieurs.ts)
  mercato?: EtatMercato; // échanges du Mercato saisonnier faits aujourd'hui (src/moteur/mercato.ts)
  routeNations?: number; // nations déjà félicitées par Cocoach sur la Route des Nations (src/moteur/route-nations.ts)
  ponts?: EtatPonts; // gardiens battus sur chaque pont du monde ouvert (src/moteur/ponts.ts)
  mondes?: EtatMondes; // les mondes qui s'ouvrent l'un après l'autre (src/moteur/mondes.ts) : visites guidées faites, aventures finies
  hall?: EtatHall; // le Hall d'accueil (src/moteur/hall.ts) : déjà vu, tampons du passeport de coach, annonces lues
  position?: EtatPosition; // où est le joueur dans le monde ouvert (src/moteur/position.ts), pour l'y remettre à son retour
  arbitre?: EtatArbitre; // l'arbitre des tournois du monde ouvert (src/moteur/arbitre.ts) : dernier jour répondu, série
  tenues?: EtatTenues; // les tenues du personnage du joueur dans le monde (src/moteur/tenues.ts) : débloquées, portée
  skin?: string; // le skin porté par le joueur dans le monde (src/moteur/skins.ts) ; rien : son personnage
  casierFavoris?: string[]; // Mon lutteur, étape 2 : les objets du casier en favori (« tenue-sport », « skin-cocoach »…)
  identiteClub?: IdentiteClub; // Mon lutteur, étape 7 : le tag de Mon Club et ses 2 couleurs
  luttesOuvertes?: string[]; // Luttes du monde débloquées (classé sur le tapis ou mode histoire, 19/12/2026), pour toujours
  luttesVues?: string[]; // … dont la fiche a été ouverte (sinon « Nouveau » sur sa carte)
  episodesVus?: string[]; // liens d'épisodes WATW déjà vus sur une fiche de lutte (sinon « Nouvel épisode »)
  prises?: ChoixPrises; // Mon lutteur, onglet Prises : l'animation choisie pour chaque bouton (absente : celle d'origine)
  celebration?: string; // Mon lutteur, étape 5 : la célébration choisie (sans elle : à tour de rôle) ; jouée par le Tapis Libre
  entrainement?: ReglagesEntrainement; // l'Entraînement : le style choisi et les réglages de chaque style (19/12/2026)
  objetsCollection?: EtatObjetsCollection; // les objets à collectionner (src/moteur/objets-collection.ts) : le Sac (10 places pour les objets à échanger ; souvenirs à part, dans la même liste), le coffre-fort, le compte des objets rares gagnés en combat
  vueMonde?: ReglagesMonde; // la caméra et la forme du monde choisies (src/moteur/camera-suivi.ts)
  equipements?: EtatEquipements; // parachute et véhicules, leurs allures et les quêtes annexes faites (src/moteur/equipements.ts)
  toto?: EtatToto; // Toto (src/moteur/toto.ts) : l'île de la semaine, combien de fois trouvé, duel joué
  carnet?: EtatCarnet; // le Carnet des lutteurs (src/moteur/carnet.ts) : discussions, combats, victoires, cartes gagnées sur le tapis, Album de l'archipel
  metro?: string[]; // le métro de New York (src/moteur/metro.ts) : les stations où le joueur est passé à pied
  tour?: EtatTourChampions; // la Tour des Champions universitaires (New York ; src/moteur/tour.ts) : étage, tableau, record sans filet
  avis?: EtatAvis; // l'avis de recherche de la semaine (src/moteur/avis-recherche.ts) : le lutteur de passage, les indices reçus
  papaCoco?: EtatPapa; // le Papa de Coco (src/moteur/papa-coco.ts) : accomplissements fêtés, où il attend, anecdotes, cadeaux
  mamanCoco?: EtatMaman; // la quête du jour de la Maman de Coco (src/moteur/maman-coco.ts)
  coureur?: EtatCoureur; // le personnage d'événement qui court d'île en île (src/moteur/coureur.ts) : son événement, les îles où il est battu
  corentin?: EtatCorentin; // la maison de Corentin et le bunker caché (src/moteur/corentin.ts) : anecdotes entendues, récompenses du bunker reçues
  equipeMonde?: EtatEquipeMonde; // l'équipe du monde ouvert, à part de « Mon équipe » (src/moteur/cartes-niveaux.ts) : le Coach, les Lutteurs, l'expérience de chaque personne
  monLutteur?: EtatMonLutteur; // « Mon lutteur » dans le monde ouvert (src/moteur/mon-lutteur.ts) : expérience, points placés, dernier niveau annoncé
  rivalMonde?: EtatRival; // le Rival du monde ouvert (src/moteur/rival.ts) : nouveautés connues, où il attend, battu ou non
  commentateur?: EtatCommentateur; // le commentateur du monde ouvert (src/moteur/commentateur.ts) : première discussion, avis, partage du jour
  derniereVictoire?: DerniereVictoire; // la dernière victoire contre l'ordinateur (moment fort à partager chez le commentateur)
  rencontres?: string[]; // les personnages du monde déjà rencontrés (leur rôle n'est présenté qu'à la première bulle)
  avatar?: Avatar; // le personnage du joueur dans le monde : « lutteur » ou « lutteuse » (rien : pas encore choisi)
  bulles?: StyleBulles; // le style des bulles de dialogue choisi dans le profil (rien : le style par défaut)
  carteStyle?: StyleCarte; // l'habillage de la Carte en grand (rien : la maquette)
  ileLutteurs?: EtatIleLutteurs; // l'Île des Lutteurs (src/moteur/ile-lutteurs.ts) : les fantômes battus cette semaine
  traces?: EtatTraces; // « Sur les traces de Cocoach », les 20 missions de Saint-Barth (src/moteur/traces.ts) ; absent : converti à la lecture
  avantBeta2?: Record<string, unknown>; // lancement de la bêta 2.0 (13/12/2026) : l'ancienne avancée du monde, rangée telle quelle (lancerBeta2)
  missions?: EtatMissions; // le guidage du monde (src/moteur/missions.ts) : les quêtes secondaires suivies ou écartées, la liste repliée
  montre?: EtatMontre; // la montre connectée du monde ouvert (src/moteur/montre.ts) : remise, messages reçus et lus, déclencheurs déjà partis
  malik?: EtatMalik; // Malik, l'adversaire d'entraînement du monde ouvert (src/moteur/malik.ts) : victoires du jour
  mystere?: EtatMystere; // félicitations de Darius et quête mystère (monde ouvert, src/moteur/quete-mystere.ts)
  defiJour?: EtatDefiJour; // défi du jour (0.96.0, src/page/defi-jour-regles.ts) : jour, essais commencés, réussi
  stats?: StatsJoueur; // Mes stats du profil (0.93.0, src/page/stats-joueur.ts) : séries, tombés, victoires par carte, jours de suite ; absente : à zéro
  equipe?: { lutteurs: string[]; coach: string | null }; // Mon équipe (04/12/2026) : 5 lutteurs des tournois par équipe et le coach des modes solo (src/page/mon-equipe.ts) ; absente : à créer depuis Mon Club
  clubRecompense: number; // dernier niveau de Mon Club dont le booster rare a été donné (niveaux 6 à 10)
  fragments: Record<string, number>; // fragments de la légendaire de chaque nation
  arene: number; // progression dans l'arène : nation × 5 + rang de l'adversaire en cours
  departComplet: boolean; // a reçu ses 20 cartes de départ (les anciennes sauvegardes sont complétées)
  dollars: number; // $ disponibles (boosters, inscriptions aux tournois)
  tri: TriCollection; // ordre d'affichage de la collection
  histoire: { etape: number; nations: string[]; passees: string[] }; // mode histoire : quête en cours (0 = quête 1) ; quêtes passées, encore à réussir
  saison: { palier: number; victoires: number; numero: number; terminees: number }; // saison sportive : palier en cours (0 = interclub), victoires interclub, n° de la saison (1, 2…), saisons terminées
  scenesVues: string[]; // scènes de dialogue déjà montrées
  ouverts: string[]; // tuiles du menu et modes restés ouverts après le passage à 33 quêtes (28/11/2026)
  palmares: { fort: number; derniereFort: number }; // classement à vie : victoires contre l'ordinateur fort (à la main), heure de la dernière
  combosVus: string[]; // combos différents déjà réussis (quête unique des 4 combos)
  tutosVus: string[]; // tutoriels courts déjà vus (ouverts tout seuls à la première visite d'un mode)
  essaisGagnes: string[]; // tutoriels courts dont la partie d'essai a été gagnée (booster déjà donné)
  menusVus: string[]; // tuiles du menu déjà visitées (les autres portent « Nouveau »)
  deblocagesVus: string[]; // tuiles et modes déjà annoncés par l'écran « Débloqué ! » (0.70.0)
  auto: EtatAuto; // combat auto en Carrière et en tournoi (28/11/2026) : voir auto.ts
  carrieres: number; // carrières terminées (2e critère du classement de saison)
  ordreCarriere: string[]; // ordre des nations de la carrière en cours (vide : ordre d'origine)
  battusMain: string[]; // lutteurs adverses battus au moins une fois en jouant soi-même (le combat auto n'est permis que contre eux)
  rival: { grade: number; etoiles: Partial<Record<IdAction, number>>; victoires: number; bonus: number }; // Cocoach, rival du mode infini
  classement: Classement; // classement mensuel : points du mois, plafond du jour, badge, fins de mois à récompenser
  createurs: Createur[]; // codes créateurs entrés (chacun une fois) : leurs cartes sont connues du jeu
  challenges: EtatChallenges; // Challenge ton Créateur (28/11/2026) : défis du mois, points, récompenses de fin de mois
  createurSoutenu: string; // dernier code créateur entré
  dernieresCartes?: Partial<Record<'classe' | 'amis' | 'carriere' | 'entrainement' | 'defi', string>>; // dernière carte jouée dans chaque mode (chronomètre du choix, 01/12/2026)
  quotidien: { jour: string; rang: number; visite: string; retour: string }; // dernier jour réclamé, prochaine case (0 à 6), dernière visite, dernier bonus de retour (jours AAAA-MM-JJ)
  parrain: { id: string; pseudo: string; declare: boolean } | null; // coach qui m'a invité (nouveau joueur) ; declare : signalé en ligne
  parrainage: { vus: string[]; recompenses: number; partage: boolean }; // amis invités déjà comptés, parrainages récompensés, lien déjà partagé
  pays: string; // pays choisi par le joueur (code à 2 lettres, '' = pas choisi), pour le classement par pays
  quetes: { jour: string; liste: { id: string; param: string; progres: number; faite: boolean }[]; change: boolean; bonus: boolean; uniques: string[]; nouveau?: boolean; semaineEpique?: string }; // quêtes journalières (nouveau : « ! » sur l'accueil)
}

export interface Classement {
  mois: string; // « 2026-11 » (heure universelle)
  points: number; // score en ligne du mois (barres des divisions passées + barre en cours) : sert à classer
  enLigne: number; // combats en ligne joués ce mois (au moins 1 : récompense de fin de saison)
  victoires?: number; defaites?: number; // victoires et défaites en ligne du mois (classements enrichis, 19/12/2026)
  badge: { palier: string | null; top: boolean; mois: string } | null; // résultat du dernier mois terminé
  enAttente: { mois: string; points: number; division: number }[]; // mois terminés pas encore récompensés (Top 10 à vérifier en ligne)
  division: number; // division en ligne de la saison en cours (0 = Bronze … 5 = Maître)
  progression: number; // barre de la division (0 à REGLES.classement.barres[division] ; sans limite en Maître)
  derniereEnLigne: number; // heure (ms) du dernier combat en ligne compté (anti-triche, comme Firebase)
  cadres: string[]; // cadres de saison gagnés (« 2026-11:or ») ; posés sur une carte avec cadreCartes
  cadreCartes: Record<string, string>; // carte → cadre posé
}
export const classementVide = (): Classement => ({ mois: '', points: 0, enLigne: 0, badge: null, enAttente: [], division: 0, progression: 0, derniereEnLigne: 0, cadres: [], cadreCartes: {} });

export type TriCollection = 'rarete' | 'nation' | 'fusions' | 'niveau';

export interface Ami {
  pseudo: string;
  vu: number; // date du dernier combat ou échange (ms)
  victoires: number; // mes victoires contre lui
  defaites: number;
  echanges: number;
  uid?: string; // son compte Firebase, appris quand il est en ligne (amis mutuels, messages privés, 04/12/2026)
}

export type TypeBooster = 'classique' | 'rare' | 'epique';
// Un booster : des cartes, et parfois les médailles et les pièces de la récompense.
// Type « recompense » : sans cartes, seulement médailles et pièces.
// Une récompense de la boîte : étape, palier de saison, quête, niveau de Mon Club.
/** La dernière victoire du joueur : son lutteur, l'adversaire, le score, et si elle a fini par tombé. */
export interface DerniereVictoire { lutteur: string; adversaire: string; moi: number; lui: number; tombe: boolean }
export function lireDerniereVictoire(x: unknown): DerniereVictoire | null {
  const b = (x ?? {}) as Partial<DerniereVictoire>;
  if (typeof b.lutteur !== 'string' || typeof b.adversaire !== 'string' || !b.lutteur || !b.adversaire) return null;
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  return { lutteur: b.lutteur, adversaire: b.adversaire.slice(0, 40), moi: n(b.moi), lui: n(b.lui), tombe: b.tombe === true };
}
export type SourceRecompense = 'histoire' | 'saison' | 'quetes' | 'club' | 'classement' | 'parrainage' | 'quotidien' | 'pass' | 'personnage' | 'clan' | 'evenement' | 'amis' | 'tapis';
// evenement / cadeau (0.62.1) : récompense d'un événement cadeau (identifiant de l'événement, cadeau : sa bannière).
export interface RecompenseAOuvrir { titre: string; source: SourceRecompense; boosters: Booster[]; evenement?: string; cadeau?: string }

export interface Booster {
  type: TypeBooster | 'recompense';
  cartes: string[];
  nouvelles: string[]; // cartes obtenues pour la première fois
  medailles?: number;
  dollars?: number;
  motifDollars?: string; // d'où viennent les pièces (0.70.0) ; sans motif : palier de médailles
  objets?: ObjetGagne[]; // le reste de la récompense, révélé comme une carte (0.70.0)
  serie?: 'noel' | 'beach'; // booster de Noël (03/12/2026) : son propre sachet (public/ui/boosters/noel.webp) ; booster Beach (07/12/2026)
}

// Toute récompense qui n'est ni une carte, ni des médailles, ni des pièces (0.70.0, choix de Corentin :
// tout ce qui est obtenu passe par l'animation d'ouverture) : buff, style de carte, cadre, badge, pass,
// fragment… `icone` : nom d'une icône de public/ui/icones/ (sans extension).
export interface ObjetGagne { icone: string; titre: string; texte?: string }
const objetValide = (o: unknown): o is ObjetGagne => {
  const x = o as ObjetGagne;
  return !!x && typeof x.icone === 'string' && /^[a-z0-9-]{1,30}$/.test(x.icone) && typeof x.titre === 'string' && x.titre.length <= 80
    && (x.texte === undefined || (typeof x.texte === 'string' && x.texte.length <= 160));
};

// Objets courants (0.70.0).
export const objetBuff = (pct: number): ObjetGagne => ({ icone: pct >= 5 ? 'buff-5' : pct >= 2 ? 'buff-2' : 'buff-1', titre: `Buff +${pct} %`, texte: 'À poser sur une carte (Mon Club)' });
export const objetCadre = (nom: string): ObjetGagne => ({ icone: 'cadre', titre: `Cadre « ${nom} »`, texte: 'À poser autour de ton pseudo et de tes cartes' });
export const objetStyleNoel = (n: number): ObjetGagne => ({ icone: 'cadeau', titre: `${n} style${n > 1 ? 's' : ''} Noël`, texte: 'Habille tes cartes aux couleurs de Noël (Collection)' });

// Range des objets (et des pièces avec leur motif) dans le premier booster de la récompense ; sans
// booster, un booster « récompense » qui ne contient qu'eux.
export function joindreObjets(boosters: Booster[], objets: ObjetGagne[], dollars = 0, motifDollars?: string): Booster[] {
  if (!objets.length && !dollars) return boosters;
  if (!boosters.length) boosters = [{ type: 'recompense', cartes: [], nouvelles: [] }];
  const b = boosters[0];
  if (objets.length) b.objets = [...(b.objets ?? []), ...objets];
  if (dollars) {
    b.dollars = (b.dollars ?? 0) + dollars;
    if (motifDollars && !b.motifDollars) b.motifDollars = motifDollars;
  }
  return boosters;
}


// Au départ : une carte par nation, la moins rare de chaque nation.
// Les 20 cartes de départ : tirées au hasard parmi celles débloquées dès le départ
// (4 communes et 1 rare par nation).
// Carte connue du jeu : un des 120 lutteurs ou une des 12 cartes Champion du Monde.
export const carteConnue = (id: string) => LUTTEURS.some((l) => l.id === id) || CHAMPIONS.some((l) => l.id === id) || CARTES_SPECIALES.some((l) => l.id === id) || CARTES_NOEL.some((l) => l.id === id) || CARTES_CLASSIQUE.some((l) => l.id === id) || CARTES_GRAND_CHAMPION.some((l) => l.id === id) || CARTES_MARQUES.some((l) => l.id === id) || CARTES_BEACH.some((l) => l.id === id) || CARTES_NY.some((l) => l.id === id);

export const POOL_DEPART = () => LUTTEURS.filter((l) => l.depart).map((l) => l.id);
export function cartesDeDepart(hasard: Hasard = Math.random, deja: string[] = []): string[] {
  const pool = POOL_DEPART().filter((id) => !deja.includes(id));
  const out: string[] = [];
  const n = Math.max(0, REGLES.collection.cartesDeDepart - deja.length);
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(hasard() * pool.length), 1)[0]);
  return out;
}

// 28/11/2026 : le mode histoire passe de 18 étapes à 33 quêtes. Pour chaque ancienne étape, l'indice
// de la nouvelle quête qui lui correspond (−1 : supprimée). On reprend à la première nouvelle quête
// qui correspond à une ancienne étape pas encore faite ; les quêtes placées avant sont considérées
// comme faites (sans récompense). Les menus et modes déjà ouverts le restent.
export const ANCIEN_VERS_NOUVEAU = [0, 15, 4, 17, -1, -1, 5, 22, 20, 24, 29, 28, 12, 16, -1, 19, 31, 32];
const ANCIENS_SEUILS: Record<string, number> = { tournois: 1, club: 2, saison: 2, social: 3, classement: 4, fusion: 7, fort: 8, amis: 9, combos: 12, enchainement: 13, infini: 14, equipe: 3 };
export function migrerHistoire33(c: Collection) {
  const ancienne = c.histoire.etape;
  const restantes = ANCIEN_VERS_NOUVEAU.slice(ancienne).filter((x) => x >= 0);
  const nouvelle = restantes.length ? Math.min(...restantes) : REGLES.histoire.nbEtapes;
  c.ouverts = [...new Set([...c.ouverts, ...Object.keys(ANCIENS_SEUILS).filter((k) => ancienne >= ANCIENS_SEUILS[k])])];
  c.histoire = { etape: nouvelle, nations: [], passees: [] };
  // Scènes : celles des quêtes passées sont vues ; celle de la quête en cours sera montrée.
  c.scenesVues = [...c.scenesVues.filter((k) => !/^h\d+$/.test(k)), ...Array.from({ length: nouvelle }, (_, i) => `h${i}`), 'histoire33'];
}

// Lancement de la bêta 2.0 (Corentin, 13/12/2026) : le jeu s'ouvre sur le monde ouvert. Un joueur existant repart du
// début de l'histoire et du monde (missions, ponts, album, quêtes du monde, Hall, position) ; il garde ses cartes,
// pièces, objets, club, classement, tenues et Leçons (les 33 anciennes quêtes). L'ancienne avancée n'est pas effacée :
// elle est rangée telle quelle dans `avantBeta2` (retour en arrière possible). Une seule fois (repère « beta2 ») ;
// le message de lancement attend le repère « beta2-annonce ». Une mission dont la tâche était déjà faite (Leçon
// réussie, pont déjà libre…) ne redonne pas sa prime (`converti`).
export const CHAMPS_MONDE_BETA2 = ['traces', 'missions', 'montre', 'ponts', 'mondes', 'hall', 'position', 'carnet', 'rencontres', 'toto', 'papaCoco', 'mamanCoco', 'ileLutteurs', 'rivalMonde', 'corentin', 'commentateur', 'tour', 'metro'] as const;
export function lancerBeta2(c: Collection, brut: Record<string, unknown> = {}, jour = jourParis(maintenant())): void {
  const d = c as unknown as Record<string, unknown>;
  const range: Record<string, unknown> = { jour };
  for (const k of CHAMPS_MONDE_BETA2) {
    const v = brut[k] !== undefined ? brut[k] : d[k]; // tel qu'il était dans la sauvegarde, même ce que cette version ne lit pas
    if (v !== undefined) range[k] = JSON.parse(JSON.stringify(v));
    d[k] = undefined; // vidé mais présent : garderInconnus ne le recopie pas depuis l'ancienne sauvegarde
  }
  if (!c.avantBeta2) c.avantBeta2 = range; // déjà un tiroir (ne devrait pas arriver) : le premier est gardé
  const commence = c.histoire.etape > 0 || c.victoires > 0;
  c.traces = { ...tracesVides(), converti: commence };
  c.scenesVues.unshift('beta2'); // en tête : la sauvegarde garde les 200 premières scènes
  if (!c.coach) c.scenesVues.unshift('beta2-annonce'); // pas encore de joueur : rien à annoncer
}

// 07/12/2026 : les cartes classiques passent à 3 niveaux et arrivent en Épique. Une carte déjà possédée garde son
// niveau : son grade monte d'autant que son ancien niveau de départ était au-dessus d'Épique.
export function migrerClassique3(c: Collection) {
  for (const [id, depart] of Object.entries(ANCIEN_DEPART_CLASSIQUE)) {
    if ((c.exemplaires[id] ?? 0) > 0) c.grades[id] = (c.grades[id] ?? 1) + (depart === 'champion' ? 2 : 1);
  }
  c.scenesVues.unshift('classique3'); // en tête : la sauvegarde garde les 200 premières scènes
}

function nouvelId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function nouvelleCollection(): Collection {
  enregistrerPersonnage(null, null); // nouvelle collection : pas de personnage (autre joueur sur ce téléphone)
  return {
    version: 2, coach: null, idCoach: nouvelId(),
    exemplaires: Object.fromEntries(cartesDeDepart().map((id) => [id, 1])), grades: {}, etoiles: {},
    decks: {}, niveau: 'normal', toutDebloque: false, victoires: 0, defaitesDeSuite: 0, defaitesCarriere: 0, recompensesEnLigne: [], aOuvrir: [],
    amis: {}, combatsComptes: [], echangesFaits: [], marchand: { jour: '', faits: [] }, boostersJour: boostersJourVide(), combatsOrdi: 0, boutique: { jour: '', offre: false, cartes: [] }, creditsAppliques: [], semaine: semaineVide(), createursAOffrir: 0, photoGrade: 0, passJusqua: '', pass: passVide(), bonusTutoriel: false, tutorielFini: false, priseEnMain: null, premierJour: null, personnage: null, buffs: { 1: 0, 2: 0, 5: 0 }, buffsEchelle: 2, buffsCartes: {}, objets: {}, objetsCartes: {}, objetsRecus: [], objetsNouveaux: [], stylesSerie: stylesVides(), noel: noelVide(), marques: marquesVide(), beach: beachVide(),
    styles: {}, illustrations: {}, tri: 'rarete', medailles: 0, dollars: 0, club: [], clubRecompense: 0, battusMain: [], auto: autoVide(), carrieres: 0, ordreCarriere: [], tutosVus: [], essaisGagnes: [], menusVus: ['combat', 'collection', 'recompenses'], deblocagesVus: [], fragments: {}, departComplet: true, arene: 0,
    histoire: { etape: 0, nations: [], passees: [] },
    saison: { palier: 0, victoires: 0, numero: 1, terminees: 0 },
    scenesVues: ['histoire15', 'histoire33', 'classique3', 'beta2', 'beta2-annonce'], // repères : sauvegarde déjà au format des 15 puis des 33 quêtes, et de la bêta 2.0 (rien à remettre au début ni à annoncer)
    ouverts: [],
    palmares: { fort: 0, derniereFort: 0 },
    combosVus: [],
    classement: classementVide(), pays: '', parrain: null, parrainage: { vus: [], recompenses: 0, partage: false }, quotidien: { jour: '', rang: 0, visite: '', retour: '' }, createurs: [], createurSoutenu: '', challenges: challengesVides(),
    rival: { grade: 1, etoiles: {}, victoires: 0, bonus: 0 },
    quetes: { jour: '', liste: [], change: false, bonus: false, uniques: [] },
  };
}

export const nbExemplaires = (c: Collection, id: string) => c.exemplaires[id] ?? 0;
// Grade de la carte (1 = rareté de départ). Borné : une ancienne sauvegarde pouvait dépasser le maximum.
export const gradeDe = (c: Collection, id: string) =>
  id === ID_LUTTEUR_TEST ? gradeMaxDe(trouverLutteur(id)) // lutteur de test : toujours Champion du Monde
  : nbExemplaires(c, id) > 0 ? Math.min(gradeMaxDe(trouverLutteur(id)), c.grades[id] ?? 1) : 1;

export const etoilesDe = (c: Collection, id: string): Partial<Record<IdAction, number>> => c.etoiles[id] ?? {};
// Buffs posés sur une carte (% en tout), 0 sans buff.
export const buffDe = (c: Collection, id: string) => c.buffsCartes?.[id] ?? 0;
export const nbEtoiles = (c: Collection, id: string) => Object.values(etoilesDe(c, id)).reduce((n: number, x) => n + (x ?? 0), 0);

// La carte telle que le joueur la possède : grade, actions débloquées, étoiles (deck non appliqué).
// `avecBuff` : faux pour un combat qui compte en ligne (les buffs n'y comptent jamais).
export function defPossede(c: Collection, id: string, avecBuff = true): DefLutteur {
  const def = avecGrade(trouverLutteur(id), gradeDe(c, id), etoilesDe(c, id), avecBuff ? buffDe(c, id) : 0);
  const ill = illustrationDe(c, id);
  return ill ? { ...def, illustration: ill } : def;
}

// Objets posés sur une carte (05/12/2026), null sans objet.
export const objetsDe = (c: Collection, id: string): ObjetsCarte | null => c.objetsCartes?.[id] ?? null;

// La carte telle qu'elle combat : grade, étoiles, buffs (si `avecBuff`), deck choisi, puis ses objets.
export const defJouee = (c: Collection, id: string, avecBuff = true): DefLutteur =>
  avecObjets(avecDeck(defPossede(c, id, avecBuff), deckDe(c, id)), objetsDe(c, id));

// La carte telle qu'elle combat, avec en plus un objet prêté pour ce combat (Toto : l'affaire de Coco). Il prend la
// place de l'objet du même emplacement, le temps du combat ; rien n'est changé dans la collection.
export function defJoueeAvec(c: Collection, id: string, objetPrete: string): DefLutteur {
  const o = lireObjet(objetPrete);
  if (!o) return defJouee(c, id);
  return avecObjets(avecDeck(defPossede(c, id, true), deckDe(c, id)), { ...(objetsDe(c, id) ?? {}), [EMPLACEMENT_DE[o.sorte]]: objetPrete });
}

// Ordre des cartes dans une section de la collection (29/11/2026) : possédées d'abord, puis de la plus
// puissante à la moins puissante (puissance inconnue : à la fin), puis par nom.
export function trierCartes(liste: DefLutteur[], possedee: (l: DefLutteur) => boolean, puissance: (l: DefLutteur) => number | null): DefLutteur[] {
  const p = (l: DefLutteur) => puissance(l) ?? -1;
  return [...liste].sort((x, y) => Number(possedee(y)) - Number(possedee(x)) || p(y) - p(x) || x.nom.localeCompare(y.nom));
}

// Illustrations débloquées d'une carte (29/11/2026) : une par rareté atteinte, de la rareté de départ
// à la rareté actuelle. Le joueur choisit celle qui s'affiche (collection, deck, combat, en ligne).
export function illustrationsDebloquees(c: Collection, id: string): NiveauCarte[] {
  if (nbExemplaires(c, id) === 0) return [];
  const def = trouverLutteur(id);
  const de = NIVEAUX.indexOf(def.rarete), a = NIVEAUX.indexOf(niveauCarte(def, gradeDe(c, id)));
  return NIVEAUX.slice(de, a + 1);
}
// Illustration choisie, si elle est bien débloquée (sinon : celle de la rareté actuelle).
export function illustrationDe(c: Collection, id: string): NiveauCarte | undefined {
  const ch = c.illustrations?.[id];
  return ch && illustrationsDebloquees(c, id).includes(ch) ? ch : undefined;
}
export function choisirIllustration(c: Collection, id: string, niveau: NiveauCarte): boolean {
  if (!illustrationsDebloquees(c, id).includes(niveau)) return false;
  c.illustrations[id] = niveau;
  return true;
}

export function possede(c: Collection, id: string): boolean {
  return id === ID_LUTTEUR_TEST || c.toutDebloque || nbExemplaires(c, id) > 0;
}

export const cartesPossedees = (c: Collection) => LUTTEURS.filter((l) => nbExemplaires(c, l.id) > 0).length;
// Cartes à trouver (Corentin, 06/12/2026) : toutes les cartes que tout joueur peut gagner (120 lutteurs, Champions du
// Monde, Darius et Cocoach, Noël, Classique, et Marques & Sponsors une fois l'événement ouvert). Ni les cartes Créateur
// par code ni la carte Personnage. Le total suit tout seul les nouvelles collections.
export const cartesATrouver = (marques: boolean, beach = false): DefLutteur[] =>
  [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE.filter((l) => !SERIE_CLASSIQUE.find((x) => x.id === l.id)?.cachee), ...(marques ? CARTES_MARQUES : []), ...(beach ? CARTES_BEACH.filter((l) => !beachCachee(l.id)) : [])]; // sans les cartes classiques cachées (07/12/2026)
export const cartesTrouvees = (c: Collection) => cartesATrouver(true, true).filter((l) => nbExemplaires(c, l.id) > 0).length;
export const nbDoubles = (c: Collection) => LUTTEURS.reduce((n, l) => n + Math.max(0, nbExemplaires(c, l.id) - 1), 0);

// ---------- Pseudo ----------

export function verifierPseudo(p: string): string | null {
  const t = p.trim();
  if (t.length < 3) return 'Au moins 3 caractères.';
  if (t.length > 16) return '16 caractères au maximum.';
  if (!/^[\p{L}\p{N} _.'-]+$/u.test(t)) return 'Lettres, chiffres, espaces, tirets et points seulement.';
  if (contientGrosMot(t)) return 'Ce pseudo n\'est pas permis : choisis-en un autre.'; // audit S8
  return null;
}

// ---------- Boosters ----------

// Pas de chrono d'action pendant les premiers combats contre l'ordinateur (0.69.7, choix de Corentin).
export const chronoDebutant = (c: Collection) => c.combatsOrdi < REGLES.chrono.combatsSansChrono;

// Combats en ligne déjà récompensés gardés en mémoire (B-F, 0.69.6 : 50 → 200).
export const MAX_RECOMPENSES_EN_LIGNE = 200;

// Plafonds de boosters par jour (0.69.6, choix de Corentin, façon Clash Royale) : en combat classé, les
// boosters des 5 premiers du jour ; entre amis, 3 boosters par adversaire et par jour (contre la « ferme à
// boosters » entre deux comptes complices, faille T7). Au-delà, la victoire rapporte encore ses médailles.
// 0.69.8 : aussi la Carrière (5 boosters du jour) et la consolation du classé (3 boosters rares par jour).
export interface BoostersJour { jour: string; classe: number; amis: Record<string, number>; carriere: number; consolation: number; tapis: number }
export const boostersJourVide = (): BoostersJour => ({ jour: '', classe: 0, amis: {}, carriere: 0, consolation: 0, tapis: 0 });
function lireBoostersJour(x: unknown): BoostersJour {
  const v = boostersJourVide();
  if (!x || typeof x !== 'object') return v;
  const o = x as Record<string, unknown>;
  const n = (y: unknown) => (typeof y === 'number' && Number.isFinite(y) && y >= 0 ? Math.floor(y) : 0);
  if (typeof o.jour === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.jour)) v.jour = o.jour;
  v.classe = n(o.classe);
  v.carriere = n(o.carriere);
  v.consolation = n(o.consolation);
  v.tapis = n(o.tapis);
  if (o.amis && typeof o.amis === 'object') for (const [k, y] of Object.entries(o.amis as Record<string, unknown>).slice(0, 50)) if (k.length <= 60) v.amis[k] = n(y);
  return v;
}
export type SourceBoosters = { type: 'classe' } | { type: 'ami'; id: string } | { type: 'carriere' } | { type: 'consolation' } | { type: 'tapis' };
const plafondBoosters = (s: SourceBoosters) => s.type === 'ami' ? REGLES.collection.boostersParJour.parAmi : REGLES.collection.boostersParJour[s.type];
// Boosters déjà gagnés aujourd'hui pour cette source (remis à zéro chaque jour, heure de Paris).
export function boostersDuJour(c: Collection, s: SourceBoosters, jour = jourParis(maintenant())): { pris: number; plafond: number } {
  const b = c.boostersJour.jour === jour ? c.boostersJour : boostersJourVide();
  return { pris: s.type === 'ami' ? b.amis[s.id] ?? 0 : b[s.type], plafond: plafondBoosters(s) };
}
// Texte du compteur pour le joueur : « Boosters du jour en classé : 2/5 ».
export function texteBoostersDuJour(c: Collection, s: SourceBoosters, jour = jourParis(maintenant())): string {
  const { pris, plafond } = boostersDuJour(c, s, jour);
  const ou = { classe: 'en classé', ami: 'contre cet ami', carriere: 'en Carrière', consolation: 'de consolation', tapis: 'au Tapis Libre' }[s.type];
  return `Boosters du jour ${ou} : ${Math.min(pris, plafond)}/${plafond}${pris >= plafond ? ' (les suivants demain)' : ''}`;
}
// Les compteurs du jour pour l'écran Quêtes du jour (0.70.0, choix de Corentin) : Carrière, classé, consolation.
export function lignesBoostersDuJour(c: Collection, jour = jourParis(maintenant())): { nom: string; court: string; pris: number; plafond: number }[] {
  const ligne = (nom: string, court: string, s: SourceBoosters) => { const b = boostersDuJour(c, s, jour); return { nom, court, pris: Math.min(b.pris, b.plafond), plafond: b.plafond }; };
  return [ligne('Tapis Libre en solo', 'Tapis Libre', { type: 'tapis' }), ligne('Victoires en Carrière', 'Carrière', { type: 'carriere' }), ligne('Victoires en combat classé', 'Classé', { type: 'classe' }), ligne('Consolation en classé (booster rare)', 'Consolation', { type: 'consolation' })];
}
// Combien des `demandes` boosters peuvent être donnés (et les compte).
export function prendreBoostersDuJour(c: Collection, s: SourceBoosters, demandes: number, jour = jourParis(maintenant())): number {
  if (c.boostersJour.jour !== jour) c.boostersJour = { ...boostersJourVide(), jour };
  const { pris, plafond } = boostersDuJour(c, s, jour);
  const n = Math.max(0, Math.min(demandes, plafond - pris));
  if (s.type === 'ami') c.boostersJour.amis[s.id] = pris + n;
  else c.boostersJour[s.type] = pris + n;
  return n;
}

// Pourcentage lisible : entier au-dessus de 1 %, une décimale en dessous (0,3 %).
export const pourcentChance = (p: number) => p >= 0.01 ? `${Math.round(p * 100)} %` : `${(Math.round(p * 1000) / 10).toString().replace('.', ',')} %`;

// Vraies chances d'obtention par rareté pour une carte de booster (02/12/2026, correctif 0.69.5) : le poids
// de la configuration vaut pour CHAQUE carte, donc une rareté pèse « poids × nombre de cartes de cette rareté ».
export function chancesRarete(): Partial<Record<Rarete, number>> {
  const P = REGLES.collection.poidsRarete;
  const total = LUTTEURS.reduce((n: number, l) => n + P[l.rarete], 0);
  const res: Partial<Record<Rarete, number>> = {};
  for (const l of LUTTEURS) if (P[l.rarete] > 0) res[l.rarete] = (res[l.rarete] ?? 0) + P[l.rarete] / total;
  return res;
}

function tirerCarte(hasard: Hasard, rarete?: Rarete): string {
  if (rarete) {
    const liste = LUTTEURS.filter((l) => l.rarete === rarete);
    return liste[Math.floor(hasard() * liste.length)].id;
  }
  const poids: number[] = LUTTEURS.map((l) => REGLES.collection.poidsRarete[l.rarete]);
  let tirage = hasard() * poids.reduce((a, b) => a + b, 0);
  let k = 0;
  while (k < poids.length - 1 && tirage >= poids[k]) tirage -= poids[k++];
  return LUTTEURS[k].id;
}

// Ouvre un booster (classique ou rare, au hasard) et ajoute ses cartes à la collection.
// Carte de la collection classique glissée dans un booster classique, rare ou épique (CHANCES_CLASSIQUE, Corentin,
// 03/12/2026) : une chance par booster, toute l'année ; en priorité une carte que le joueur n'a pas.
// Une carte classique est dévoilée le même jour que sa carte Noël (Corentin, 04/12/2026) : avant, elle n'est ni
// montrée dans l'onglet Classique (sauf si le joueur l'a déjà), ni gagnable dans un booster.
// Carte « cachée » (nouvelles personnes, 07/12/2026) : jamais dévoilée aux joueurs tant que Corentin ne l'a pas ouverte.
export function classiqueDevoilee(id: string, jour: string): boolean {
  if (SERIE_CLASSIQUE.find((x) => x.id === id)?.cachee) return false;
  const noel = SERIE_CLASSIQUE.find((x) => x.id === id)?.noel;
  const g = noel ? SERIE_NOEL.find((x) => x.id === noel)?.groupe : undefined;
  const d = g ? GROUPES_NOEL.find((x) => x.id === g)?.devoile : undefined;
  return !d || jour >= d;
}
export const cartesClassiquesDevoilees = (jour: string) => CARTES_CLASSIQUE.filter((l) => classiqueDevoilee(l.id, jour));

export function carteClassiqueEnBooster(c: Collection, type: 'classique' | 'rare' | 'epique', hasard: Hasard, jour: string = jourParis(maintenant())): string | null {
  if (hasard() >= CHANCES_CLASSIQUE[type]) return null;
  const serie = cartesClassiquesDevoilees(jour);
  if (!serie.length) return null;
  const manquantes = serie.filter((l) => nbExemplaires(c, l.id) === 0);
  const pool = manquantes.length ? manquantes : serie;
  return pool[Math.min(pool.length - 1, Math.floor(hasard() * pool.length))].id;
}

export function ouvrirBooster(c: Collection, hasard: Hasard, impose?: TypeBooster, jour: string = jourParis(maintenant())): Booster {
  const B = REGLES.collection.boosters;
  const type: TypeBooster = impose ?? (hasard() < B.chanceRare ? 'rare' : 'classique');
  // Booster épique : les cartes garanties en dernier (la meilleure à la fin de l'ouverture).
  const garanties: Rarete[] = type === 'epique'
    ? [...Array<Rarete>(B.epique.garanties.rare).fill('rare'), ...Array<Rarete>(B.epique.garanties.epique).fill('epique')] : [];
  const cartes = [
    ...Array.from({ length: B[type].cartes - garanties.length }, () => tirerCarte(hasard)),
    ...garanties.map((r) => tirerCarte(hasard, r)),
  ];
  // Carte Noël (décembre) : elle remplace la 1re carte tirée au hasard et s'ouvre en dernier.
  const noel = carteNoelEnBooster(c, type, hasard, jour);
  // Carte classique (toute l'année) : elle remplace une autre carte tirée au hasard et s'ouvre en dernier (juste
  // avant la carte Noël s'il y en a une aussi).
  const classique = carteClassiqueEnBooster(c, type, hasard, jour);
  // Carte Beach (janvier 2027, EVENEMENT_BEACH) : au plus une par booster, elle s'ouvre tout en dernier.
  const beach = carteBeachEnBooster(c, type, hasard, jour);
  if (classique) { cartes.shift(); cartes.push(classique); }
  if (noel) { cartes.shift(); cartes.push(noel); }
  if (beach) { cartes.shift(); cartes.push(beach); }
  const nouvelles: string[] = [];
  for (const id of cartes) {
    if (nbExemplaires(c, id) === 0) nouvelles.push(id);
    c.exemplaires[id] = nbExemplaires(c, id) + 1;
  }
  const booster: Booster = { type, cartes, nouvelles };
  // Objet de lutteur en plus des cartes (06/12/2026), révélé après elles comme les autres objets.
  const objet = objetEnBooster(type, hasard);
  if (objet && gagnerObjet(c, objet)) booster.objets = [objetLutteurGagne(objet)];
  return booster;
}

// Objet de lutteur classique tiré pour un booster, ou null (REGLES.collection.objetsEnBooster). Aucun
// tirage pour un booster qui n'en donne jamais (le reste du hasard ne change pas).
export function objetEnBooster(type: TypeBooster, hasard: Hasard): string | null {
  const r = REGLES.collection.objetsEnBooster[type];
  if (!r || r.chance <= 0 || hasard() >= r.chance) return null;
  const niveau = r.chanceNiveauII > 0 && hasard() < r.chanceNiveauII ? 2 : 1;
  const liste = OBJETS_CLASSIQUES.filter((id) => lireObjet(id)!.niveau === niveau);
  return liste[Math.min(liste.length - 1, Math.floor(hasard() * liste.length))];
}

// Un objet de lutteur montré dans la révélation d'un booster.
export const objetLutteurGagne = (id: string): ObjetGagne => ({ icone: imageObjet(id), titre: nomObjet(id), texte: 'Objet de lutteur : pose-le depuis la fiche d\'une carte (Collection)' });

// Contrôle d'une récompense lue dans une sauvegarde.
function lireClassement(x: unknown): Classement {
  const v = classementVide();
  if (!x || typeof x !== 'object') return v;
  const o = x as Record<string, unknown>;
  const n = (k: string) => (typeof o[k] === 'number' && Number.isFinite(o[k]) && (o[k] as number) >= 0 ? Math.floor(o[k] as number) : 0);
  const mois = (m: unknown) => typeof m === 'string' && /^\d{4}-\d{2}$/.test(m);
  if (mois(o.mois)) v.mois = o.mois as string;
  v.points = n('points');
  // Sauvegarde d'avant le 28/11/2026 (points de tous les combats) : le mois en cours garde son ancienne
  // division et compte comme joué (récompense de fin de saison), puis tout le monde repart en Bronze.
  v.enLigne = typeof o.enLigne === 'number' ? n('enLigne') : v.points > 0 ? 1 : 0;
  v.derniereEnLigne = n('derniereEnLigne');
  // Classements enrichis (19/12/2026) : victoires et défaites du mois, jamais plus que les combats joués.
  if (typeof o.victoires === 'number') { v.victoires = Math.min(n('victoires'), v.enLigne); v.defaites = Math.min(n('defaites'), v.enLigne - v.victoires); }
  const b = o.badge as Classement['badge'];
  if (b && typeof b === 'object' && mois(b.mois) && typeof b.top === 'boolean') v.badge = { palier: typeof b.palier === 'string' ? b.palier : null, top: b.top, mois: b.mois };
  if (Array.isArray(o.enAttente)) v.enAttente = (o.enAttente as { mois: unknown; points: unknown; division?: unknown }[]).filter((e) => e && mois(e.mois) && typeof e.points === 'number').slice(-3).map((e) => ({ mois: e.mois as string, points: e.points as number, division: typeof e.division === 'number' ? Math.max(0, Math.min(5, Math.floor(e.division))) : -1 }));
  const NB = REGLES.classement.divisions.length;
  if (typeof o.division === 'number') v.division = Math.max(0, Math.min(NB - 1, Math.floor(o.division)));
  else v.division = v.points >= 300 ? 2 : v.points >= 120 ? 1 : 0; // ancienne sauvegarde : division tirée du palier de points
  if (typeof o.progression === 'number') v.progression = Math.max(0, Math.floor(o.progression));
  if (Array.isArray(o.cadres)) v.cadres = [...new Set((o.cadres as unknown[]).filter((x): x is string => typeof x === 'string' && (/^\d{4}-\d{2}:[a-z]+$/.test(x) || /^createur:[A-Z0-9]{3,20}$/.test(x))))].slice(-60);
  if (o.cadreCartes && typeof o.cadreCartes === 'object') for (const [id, cd] of Object.entries(o.cadreCartes as Record<string, unknown>)) if (typeof cd === 'string' && v.cadres.includes(cd)) v.cadreCartes[id] = cd;
  return v;
}

function recompenseValide(r: unknown): r is RecompenseAOuvrir {
  const x = r as RecompenseAOuvrir;
  const ids = (l: unknown) => Array.isArray(l) && l.every((id) => typeof id === 'string' && trouverLutteurOuNull(id));
  return !!x && typeof x.titre === 'string' && ['histoire', 'saison', 'quetes', 'club', 'classement', 'parrainage', 'quotidien', 'pass', 'personnage', 'clan', 'evenement', 'amis', 'tapis'].includes(x.source)
    && (x.evenement === undefined || typeof x.evenement === 'string') && (x.cadeau === undefined || typeof x.cadeau === 'string')
    && Array.isArray(x.boosters) && x.boosters.length > 0 && x.boosters.length <= 10
    && x.boosters.every((b) => b && ['classique', 'rare', 'epique', 'recompense'].includes(b.type) && ids(b.cartes) && ids(b.nouvelles)
      && (b.objets === undefined || (Array.isArray(b.objets) && b.objets.length <= 20 && b.objets.every(objetValide)))
      && (b.motifDollars === undefined || (typeof b.motifDollars === 'string' && b.motifDollars.length <= 80)));
}
function trouverLutteurOuNull(id: string) {
  try { return trouverLutteur(id); } catch { return null; }
}

// ---------- Médailles et pièces ----------

// Ajoute des médailles ; chaque palier de 5 médailles franchi rapporte 10 pièces.
export function gagnerMedailles(c: Collection, n: number): { medailles: number; dollars: number } {
  const E = REGLES.economie;
  const avant = Math.floor(c.medailles / E.medaillesParPalier);
  c.medailles += n;
  const dollars = (Math.floor(c.medailles / E.medaillesParPalier) - avant) * E.dollarsParPalier;
  c.dollars += dollars;
  return { medailles: n, dollars };
}

// Range les gains dans le premier booster de la récompense ; sans booster de cartes,
// un booster « récompense » qui ne contient que les médailles et les pièces.
export function joindreGains(boosters: Booster[], g: { medailles: number; dollars: number }): Booster[] {
  if (!g.medailles && !g.dollars) return boosters;
  if (!boosters.length) return [{ type: 'recompense', cartes: [], nouvelles: [], medailles: g.medailles, dollars: g.dollars }];
  boosters[0].medailles = (boosters[0].medailles ?? 0) + g.medailles;
  boosters[0].dollars = (boosters[0].dollars ?? 0) + g.dollars;
  return boosters;
}

// ---------- Fragments de légende ----------

export const legendaireDe = (nation: string) => LUTTEURS.find((l) => l.nation === nation && l.rarete === 'legendaire');

// Transforme un double en 1 fragment de la légendaire de sa nation (jamais le dernier exemplaire).
export function enFragment(c: Collection, id: string): string | null {
  if (nbExemplaires(c, id) < 2) return 'Il faut un double : ton dernier exemplaire reste.';
  const l = trouverLutteur(id);
  if (!legendaireDe(l.nation)) return 'Cette nation n\'a pas de légendaire.';
  c.exemplaires[id]--;
  c.fragments[l.nation] = (c.fragments[l.nation] ?? 0) + 1;
  return null;
}

// Avec assez de fragments : la légendaire de la nation rejoint la collection.
export function debloquerLegendaire(c: Collection, nation: string): string | null {
  const leg = legendaireDe(nation);
  const n = REGLES.collection.fragmentsPourLegendaire;
  if (!leg) return 'Cette nation n\'a pas de légendaire.';
  if ((c.fragments[nation] ?? 0) < n) return `Il faut ${n} fragments.`;
  c.fragments[nation] -= n;
  c.exemplaires[leg.id] = (c.exemplaires[leg.id] ?? 0) + 1;
  return null;
}

// Niveau de compte : 1 au départ, +1 toutes les 15 médailles (aucune récompense, juste l'expérience).
export const niveauCompte = (c: Collection) => 1 + Math.floor(c.medailles / REGLES.compte.medaillesParNiveau);

// ---------- Mon Club ----------

// Niveau du club : 0 tant qu'il est fermé, puis 1 à 50 selon les médailles (1er/12/2026 : au-delà du
// niveau 10, rien de plus pour le club ; ses médailles comptent pour la puissance du clan).
export const niveauClub = (c: Collection): number => niveauDepuisMedailles(c.medailles);
// Le niveau qui compte pour le club lui-même (places, boosters rares, saison) : 10 au plus.
export const niveauUtileClub = (c: Collection) => Math.min(REGLES.club.niveauMax, niveauClub(c));

// Places de l'effectif à un niveau de club : une par niveau jusqu'au 10e, puis une tous les deux niveaux à partir du
// 12e, 25 au plus (Corentin, 08/12/2026).
export function placesAuNiveauClub(n: number): number {
  const K = REGLES.club, base = Math.min(K.niveauMax, Math.max(0, n)) * K.placesParNiveau;
  const plus = n >= K.placesEnPlus.depuis ? Math.floor((n - K.placesEnPlus.depuis) / K.placesEnPlus.tousLes) + 1 : 0;
  return Math.min(K.placesMax, base + plus);
}
// Le niveau de club qui ouvre la place n° `i` (comptée à partir de 0).
export function niveauDeLaPlaceClub(i: number): number {
  for (let n = 1; n <= REGLES.club.niveauPlafond; n++) if (placesAuNiveauClub(n) > i) return n;
  return REGLES.club.niveauPlafond;
}
export const placesClub = (c: Collection) => placesAuNiveauClub(niveauClub(c));

// Médailles à atteindre pour le niveau suivant (null au niveau 50).
export function medaillesNiveauSuivant(c: Collection): number | null {
  const n = niveauClub(c);
  if (n >= REGLES.club.niveauPlafond) return null;
  return medaillesPourNiveau(n + 1);
}

// ---------- Combat automatique ----------

// Le combat auto n'est permis que contre un lutteur déjà battu en jouant soi-même.
export const autoPermis = (c: Collection, idAdversaire: string) => c.battusMain.includes(idAdversaire);

export function noterBattuMain(c: Collection, idAdversaire: string) {
  if (!c.battusMain.includes(idAdversaire)) c.battusMain.push(idAdversaire);
}

// Un adversaire au hasard parmi ceux déjà battus à la main (sauf `sauf`), ou null s'il n'y en a pas.
export function adversaireAuto(c: Collection, hasard: Hasard, sauf: (id: string) => boolean = () => false): string | null {
  const ok = c.battusMain.filter((id) => !sauf(id));
  return ok.length ? ok[Math.floor(hasard() * ok.length)] : null;
}

// Boosters rares des niveaux de Mon Club atteints (à partir du 6e) et pas encore donnés.
export function recompensesClub(c: Collection, hasard: Hasard): { niveau: number; booster: Booster }[] {
  const K = REGLES.club;
  const r: { niveau: number; booster: Booster }[] = [];
  for (let n = Math.max(c.clubRecompense + 1, K.niveauBooster); n <= niveauUtileClub(c); n++) {
    for (let k = 0; k < K.boostersRaresParNiveau; k++) r.push({ niveau: n, booster: ouvrirBooster(c, hasard, 'rare') });
    c.clubRecompense = n;
  }
  return r;
}

export function recruter(c: Collection, id: string): string | null {
  if (niveauClub(c) === 0) return `Mon Club s'ouvre à ${REGLES.club.medaillesOuverture} médailles.`;
  if (!possede(c, id)) return 'Tu ne possèdes pas ce lutteur.';
  if (c.club.includes(id)) return 'Ce lutteur est déjà dans ton club.';
  if (c.club.length >= placesClub(c)) return 'Plus de place : fais monter ton club de niveau.';
  c.club = [...c.club, id];
  return null;
}

export function libererPlace(c: Collection, id: string) {
  c.club = c.club.filter((x) => x !== id);
}

// Boutique (Social) : acheter un booster avec des pièces. Renvoie le booster, ou la raison.
export function acheterBooster(c: Collection, type: TypeBooster, hasard: Hasard): Booster | string {
  const prix = REGLES.economie.prixBooster[type];
  if (c.dollars < prix) return `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).`;
  c.dollars -= prix;
  return ouvrirBooster(c, hasard, type);
}

// Boutique « Légendaires en Champion du Monde » (Corentin, 04/12/2026) : les 12 Légendaires de la série de base
// (modèle classique, déjà illustrées), vendues directement au niveau Champion du Monde
// (REGLES.saison.prixChampion), parmi celles en vente aujourd'hui (`enVente`, voir championsDuJour).
// Pas encore possédée : 1 exemplaire, Champion. Possédée en Légendaire : elle passe Champion (ses doubles
// restent). Déjà Champion : +1 double (pour les étoiles). Les 12 Champions du Monde ne se vendent plus :
// fin de saison seulement.
export const LEGENDAIRES_BOUTIQUE = LUTTEURS.filter((l) => l.rarete === 'legendaire').map((l) => l.id);
export function acheterChampion(c: Collection, id: string, enVente: string[] = LEGENDAIRES_BOUTIQUE): Booster | string {
  const prix = REGLES.saison.prixChampion;
  if (!LEGENDAIRES_BOUTIQUE.includes(id)) return 'Carte inconnue.';
  if (!enVente.includes(id)) return 'Cette carte n\'est pas en vente aujourd\'hui.';
  if (c.dollars < prix) return `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).`;
  c.dollars -= prix;
  const max = gradeMaxDe(trouverLutteur(id));
  const nouvelle = nbExemplaires(c, id) === 0;
  if (nouvelle || gradeDe(c, id) >= max) c.exemplaires[id] = nbExemplaires(c, id) + 1;
  if (gradeDe(c, id) < max) { c.grades[id] = max; delete c.illustrations[id]; }
  return { type: 'recompense', cartes: [id], nouvelles: nouvelle ? [id] : [] };
}

// Victoire : 1 booster en arène, 2 en ligne (mode collection), plus les médailles (+1 en arène,
// +2 en ligne) et les pièces des paliers franchis. `multiplicateur` : 2 pour le combat d'arène qui suit
// le tutoriel (boosters doublés). `boosters` : false en ligne avec les cartes de base (médailles seules).
// `plafond` (0.69.6) : boosters limités par jour pour le combat classé ou contre un même ami.
export function recompenser(c: Collection, ou: 'arene' | 'enLigne', hasard: Hasard, multiplicateur = 1, boosters = true, plafond?: SourceBoosters): Booster[] {
  c.victoires++;
  if (plafond?.type === 'classe') c.defaitesDeSuite = 0; // série de défaites du classé (consolation)
  const voulus = boosters ? REGLES.collection.boostersParVictoire[ou] * multiplicateur : 0;
  const n = plafond ? prendreBoostersDuJour(c, plafond, voulus) : voulus;
  const liste = Array.from({ length: n }, () => ouvrirBooster(c, hasard));
  return joindreGains(liste, gagnerMedailles(c, REGLES.economie.medaillesParVictoire[ou]));
}

// Défaite en combat classé (seulement, depuis la 0.69.8, choix de Corentin). Toutes les 2 défaites
// d'affilée : un booster RARE de consolation, 3 par jour au plus.
export function consoler(c: Collection, hasard: Hasard, jour = jourParis(maintenant())): Booster | null {
  c.defaitesDeSuite++;
  if (c.defaitesDeSuite < REGLES.collection.defaitesPourConsolation) return null;
  c.defaitesDeSuite = 0;
  if (!prendreBoostersDuJour(c, { type: 'consolation' }, 1, jour)) return null;
  return ouvrirBooster(c, hasard, 'rare');
}

// Victoire de Carrière (0.69.8, choix de Corentin) : 1 booster pour chacune des 5 premières du jour,
// puis quelques $ par victoire. Les boosters « nation battue » restent en plus, hors plafond.
export function boosterCarriere(c: Collection, hasard: Hasard, jour = jourParis(maintenant())): { boosters: Booster[]; dollars: number } {
  if (prendreBoostersDuJour(c, { type: 'carriere' }, 1, jour)) return { boosters: [ouvrirBooster(c, hasard)], dollars: 0 };
  const d = REGLES.collection.dollarsApresPlafondCarriere;
  c.dollars += d;
  return { boosters: [], dollars: d };
}

// Victoire en solo au Tapis Libre (Corentin, QCM du 25/12/2026, réponse 2A) : 1 booster pour chacune des 3 premières du jour,
// dans les trois styles et à tous les niveaux ; ensuite, rien. Il attend dans la boîte à récompenses tant qu'il n'est pas ouvert.
export function boosterTapisSolo(c: Collection, hasard: Hasard, jour = jourParis(maintenant())): Booster | null {
  if (!prendreBoostersDuJour(c, { type: 'tapis' }, 1, jour)) return null;
  const b = ouvrirBooster(c, hasard);
  c.aOuvrir.push({ titre: 'Victoire au Tapis Libre', source: 'tapis', boosters: [b] });
  return b;
}
/** Les boosters du Tapis Libre pas encore ouverts : retirés de la boîte, pour les ouvrir tout de suite. */
export function sortirBoostersTapis(c: Collection): Booster[] {
  const miens = c.aOuvrir.filter((r) => r.source === 'tapis');
  c.aOuvrir = c.aOuvrir.filter((r) => r.source !== 'tapis');
  return miens.flatMap((r) => r.boosters);
}

// ---------- Fusion ----------

export type ProchaineFusion =
  | { type: 'grade'; grade: number; niveau: NiveauCarte; doublesNecessaires: number; doublesDispo: number }
  | { type: 'etoile'; actions: IdAction[]; doublesNecessaires: number; doublesDispo: number };

// Ce que permet la prochaine fusion de cette carte : monter d'un niveau de rareté, ou (une fois
// Champion du Monde) ajouter une étoile à une action. null si plus rien n'est possible.
// `niveau` : la rareté atteinte par la fusion.
export function prochaineFusion(c: Collection, id: string): ProchaineFusion | null {
  if (nbExemplaires(c, id) === 0) return null;
  const F = REGLES.fusion;
  const base = trouverLutteur(id);
  const g = gradeDe(c, id);
  const dispo = nbExemplaires(c, id) - 1;
  // Carte à rareté fixe (série Beach) : jamais de montée de rareté ; étoiles seulement sur la carte Champion.
  if (base.rareteFixe && base.rarete !== 'champion') return null;
  if (g < gradeMaxDe(base)) {
    return { type: 'grade', grade: g + 1, niveau: niveauCarte(base, g + 1), doublesNecessaires: exemplairesPourGrade(base, g + 1) - 1, doublesDispo: dispo };
  }
  const et = etoilesDe(c, id);
  const actions = defPossede(c, id).actionsPossibles.filter((a) => (et[a] ?? 0) < F.etoilesMaxParAction);
  if (!actions.length) return null;
  return { type: 'etoile', actions, doublesNecessaires: F.doublesParEtoile, doublesDispo: dispo };
}

// Styles de carte débloqués (Champion du Monde, un par quart des étoiles) et style choisi.
export const nbStyles = (c: Collection, id: string) =>
  nbExemplaires(c, id) > 0 ? stylesDebloques(trouverLutteur(id), gradeDe(c, id), nbEtoiles(c, id)) : 0;
export const styleDe = (c: Collection, id: string) => Math.min(nbStyles(c, id), c.styles[id] ?? 0);

// Bouton de test : donne à chaque carte possédée assez de doubles pour la monter au maximum
// (Champion du Monde, puis toutes les étoiles). Renvoie le nombre de doubles ajoutés.
export function doublesPourMaximum(c: Collection): number {
  let ajout = 0;
  for (const l of [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES]) {
    if (nbExemplaires(c, l.id) === 0) continue;
    const g = gradeDe(c, l.id);
    let besoin = 1; // l'original
    for (let x = g + 1; x <= gradeMaxDe(l); x++) besoin += exemplairesPourGrade(l, x) - 1;
    const etoilesRestantes = etoilesPossibles(l) - nbEtoiles(c, l.id);
    besoin += etoilesRestantes * REGLES.fusion.doublesParEtoile;
    if (besoin > nbExemplaires(c, l.id)) {
      ajout += besoin - nbExemplaires(c, l.id);
      c.exemplaires[l.id] = besoin;
    }
  }
  return ajout;
}

// Nombre de fusions faites sur une carte (montées de rareté + étoiles).
export const nbFusions = (c: Collection, id: string) => (nbExemplaires(c, id) > 0 ? gradeDe(c, id) - 1 + nbEtoiles(c, id) : 0);

// Prix en pièces de la prochaine fusion (Corentin, 04/12/2026) : selon la rareté atteinte, ou le prix d'une étoile.
export function prixFusion(f: ProchaineFusion | null): number {
  if (!f) return 0;
  const P = REGLES.fusion.prixPieces as Record<string, number>;
  return f.type === 'etoile' ? P.etoile : (P[f.niveau] ?? 0);
}

// Prête : assez de doubles ET assez de pièces.
export const fusionPrete = (c: Collection, id: string) => {
  const f = prochaineFusion(c, id);
  return !!f && f.doublesDispo >= f.doublesNecessaires && c.dollars >= prixFusion(f);
};

// Fusionne : consomme les doubles et monte la carte d'une rareté, ou (Champion du Monde) ajoute une étoile
// à l'action choisie. Renvoie la raison si impossible.
export function fusionner(c: Collection, id: string, action?: IdAction): string | null {
  const f = prochaineFusion(c, id);
  if (!f) return nbExemplaires(c, id) === 0 ? 'Tu ne possèdes pas cette carte.' : 'Cette carte est au maximum : toutes ses actions ont 3 étoiles.';
  if (f.doublesDispo < f.doublesNecessaires) {
    const quoi = f.type === 'grade' ? `monter d'une rareté` : 'gagner une étoile';
    return `Il faut ${f.doublesNecessaires} double${f.doublesNecessaires > 1 ? 's' : ''} pour ${quoi}.`;
  }
  const prix = prixFusion(f);
  if (c.dollars < prix) return `Il faut ${prix} pièces pour cette fusion (tu en as ${c.dollars}).`;
  if (f.type === 'etoile') {
    if (!action || !f.actions.includes(action)) return 'Choisis l\'action qui reçoit l\'étoile.';
    c.dollars -= prix;
    const avant = nbStyles(c, id);
    c.exemplaires[id] -= f.doublesNecessaires;
    c.etoiles[id] = { ...etoilesDe(c, id), [action]: (etoilesDe(c, id)[action] ?? 0) + 1 };
    if (nbStyles(c, id) > avant) c.styles[id] = nbStyles(c, id); // nouveau style : on l'affiche
    return null;
  }
  c.dollars -= prix;
  c.exemplaires[id] -= f.doublesNecessaires;
  c.grades[id] = f.grade;
  delete c.illustrations[id]; // nouvelle rareté : sa nouvelle illustration s'affiche
  return null;
}

// ---------- Decks ----------

export function deckDe(c: Collection, id: string): IdAction[] | undefined {
  return c.decks[id];
}

export function choisirDeck(c: Collection, id: string, actions: IdAction[]): string | null {
  if (!carteConnue(id) && id !== ID_LUTTEUR_TEST) return 'Lutteur inconnu.';
  const erreur = verifierDeck(defPossede(c, id), actions);
  if (!erreur) c.decks[id] = [...actions];
  return erreur;
}

// ---------- Sauvegarde dans le navigateur ----------

const CLE = 'wbc-collection-v1';

// Lit une sauvegarde, y compris l'ancien format (liste de cartes sans exemplaires).
export function depuisSauvegarde(brut: unknown): Collection {
  // Cartes des créateurs : connues du jeu avant de vérifier les cartes de la sauvegarde.
  const crs = (brut as { createurs?: unknown } | null)?.createurs;
  const createurs = Array.isArray(crs) ? crs.filter(createurValide).slice(0, 50) : [];
  createurs.forEach(enregistrerCreateur);
  const c = nouvelleCollection();
  if (!brut || typeof brut !== 'object') return c;
  const b = brut as Record<string, unknown>;
  if (Array.isArray(b.cartes)) {
    c.exemplaires = Object.fromEntries((b.cartes as string[]).map((id) => [id, 1]));
  }
  if (b.exemplaires && typeof b.exemplaires === 'object') c.exemplaires = { ...(b.exemplaires as Record<string, number>) };
  if (b.grades && typeof b.grades === 'object') c.grades = { ...(b.grades as Record<string, number>) };
  if (b.etoiles && typeof b.etoiles === 'object') c.etoiles = { ...(b.etoiles as Collection['etoiles']) };
  if (b.decks && typeof b.decks === 'object') c.decks = { ...(b.decks as Record<string, IdAction[]>) };
  if (typeof b.coach === 'string' && !verifierPseudo(b.coach)) c.coach = b.coach.trim();
  if (typeof b.idCoach === 'string') c.idCoach = b.idCoach;
  if (b.niveau === 'fort' || b.niveau === 'facile') c.niveau = b.niveau;
  c.toutDebloque = b.toutDebloque === true;
  c.bonusTutoriel = b.bonusTutoriel === true;
  const entier = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
  c.medailles = entier(b.medailles);
  c.arene = entier(b.arene);
  c.clubRecompense = Math.min(REGLES.club.niveauMax, entier(b.clubRecompense));
  const sa = b.saison as { palier?: unknown; victoires?: unknown; numero?: unknown; terminees?: unknown } | undefined;
  if (sa && typeof sa === 'object') {
    c.saison = {
      palier: Math.min(REGLES.saison.paliers.length, entier(sa.palier)), victoires: entier(sa.victoires),
      numero: Math.max(1, entier(sa.numero)), terminees: entier(sa.terminees),
    };
    // Ancienne sauvegarde : la 1re saison finie aux JO compte comme terminée.
    if (!sa.terminees && c.saison.palier >= REGLES.saison.paliers.length) c.saison.terminees = 1;
  }
  const qu = b.quetes as Record<string, unknown> | undefined;
  if (qu && typeof qu === 'object') {
    const liste = Array.isArray(qu.liste) ? qu.liste.filter((q): q is { id: string; param: string; progres: number; faite: boolean } =>
      !!q && typeof q === 'object' && typeof (q as { id?: unknown }).id === 'string').slice(0, 3)
      .map((q) => ({ id: q.id, param: typeof q.param === 'string' ? q.param : '', progres: entier(q.progres), faite: q.faite === true })) : [];
    c.quetes = {
      jour: typeof qu.jour === 'string' ? qu.jour : '', liste, change: qu.change === true, bonus: qu.bonus === true,
      uniques: Array.isArray(qu.uniques) ? qu.uniques.filter((x): x is string => typeof x === 'string') : [],
      nouveau: qu.nouveau === true,
      ...(typeof qu.semaineEpique === 'string' ? { semaineEpique: qu.semaineEpique } : {}),
    };
  }
  c.scenesVues = Array.isArray(b.scenesVues) ? b.scenesVues.filter((x): x is string => typeof x === 'string').slice(0, 200) : [];
  const ri = b.rival as { grade?: unknown; etoiles?: unknown; victoires?: unknown; bonus?: unknown } | undefined;
  if (ri && typeof ri === 'object') {
    c.rival = {
      grade: Math.max(1, Math.min(4, entier(ri.grade) || 1)),
      etoiles: ri.etoiles && typeof ri.etoiles === 'object' ? Object.fromEntries(Object.entries(ri.etoiles as Record<string, unknown>).map(([k, v]) => [k, Math.min(3, entier(v))])) : {},
      victoires: entier(ri.victoires),
      bonus: typeof ri.bonus === 'number' && ri.bonus >= 0 && ri.bonus < 5 ? ri.bonus : 0,
    };
  }
  // Ancienne sauvegarde (avant l'ouverture progressive du menu) : rien de « Nouveau ».
  c.menusVus = Array.isArray(b.menusVus) ? b.menusVus.filter((x): x is string => typeof x === 'string').slice(0, 20) : ['combat', 'collection', 'tournois', 'club', 'saison', 'social', 'fusion', 'recompenses'];
  if (!c.menusVus.includes('recompenses')) c.menusVus.push('recompenses'); // boîte ajoutée après le menu pas à pas
  // Ancienne sauvegarde : le joueur connaît déjà les modes, les tutoriels courts ne s'ouvrent pas tout seuls.
  c.essaisGagnes = Array.isArray(b.essaisGagnes) ? b.essaisGagnes.filter((x): x is string => typeof x === 'string').slice(0, 20) : [];
  c.tutosVus = Array.isArray(b.tutosVus) ? b.tutosVus.filter((x): x is string => typeof x === 'string').slice(0, 20) : ['combos', 'enchainement', 'infini', 'arene', 'individuel', 'equipe', 'amis'];
  if (Array.isArray(b.battusMain)) c.battusMain = [...new Set(b.battusMain.filter((x): x is string => typeof x === 'string'))].slice(0, 500);
  c.auto = lireAuto(b.auto, c.battusMain);
  c.carrieres = entier(b.carrieres);
  if (!c.carrieres && c.arene >= NATIONS.length * REGLES.arene.niveaux.length) c.carrieres = 1; // carrière finie avant le 28/11/2026
  c.ordreCarriere = Array.isArray(b.ordreCarriere) ? b.ordreCarriere.filter((x): x is string => typeof x === 'string').slice(0, 30) : [];
  // Combos renommés le 09/12/2026 : les anciens noms déjà vus sont convertis (ils ne comptent pas deux fois).
  const renomme: Record<string, string> = { 'Passage dans le dos': 'Passage arrière amenée au sol', 'Esquive et contre': 'Esquive et relance' };
  if (Array.isArray(b.combosVus)) c.combosVus = [...new Set(b.combosVus.filter((x): x is string => typeof x === 'string').map((x) => renomme[x] ?? x))].slice(0, 20);
  // 26/11/2026 : la scène d'ouverture de la saison s'appelait h12 ; h12 est maintenant l'étape 13.
  if (!c.scenesVues.includes('histoire15')) {
    c.scenesVues = [...c.scenesVues.map((k) => (k === 'h12' ? 'hfin' : k)), 'histoire15'];
  }
  const hi = b.histoire as { etape?: unknown; nations?: unknown; passees?: unknown } | undefined;
  if (hi && typeof hi === 'object') {
    c.histoire = {
      etape: Math.min(REGLES.histoire.nbEtapes, entier(hi.etape)),
      nations: Array.isArray(hi.nations) ? hi.nations.filter((x): x is string => typeof x === 'string') : [],
      passees: Array.isArray(hi.passees) ? [...new Set(hi.passees.filter((x): x is string => typeof x === 'string'))].slice(0, 10) : [],
    };
  }
  const pm = b.palmares as { fort?: unknown; derniereFort?: unknown } | undefined;
  if (pm && typeof pm === 'object') c.palmares = { fort: entier(pm.fort), derniereFort: entier(pm.derniereFort) };
  const ch = b.challenges as Partial<EtatChallenges> | undefined;
  if (ch && typeof ch === 'object') {
    const mois = (m: unknown) => typeof m === 'string' && /^\d{4}-\d{2}$/.test(m);
    c.challenges = {
      mois: mois(ch.mois) ? ch.mois! : '',
      faits: Object.fromEntries(Object.entries(ch.faits ?? {}).filter(([k, v]) => /^[A-Z0-9]{3,20}$/.test(k) && typeof v === 'number').map(([k, v]) => [k, Math.max(0, Math.min(4, Math.floor(v as number)))])),
      points: entier(ch.points), derniere: entier(ch.derniere),
      enAttente: Array.isArray(ch.enAttente) ? ch.enAttente.filter((e) => e && mois(e.mois) && typeof e.points === 'number').slice(-3) : [],
      badge: mois(ch.badge) ? ch.badge! : '',
      ...(mois(ch.tous) ? { tous: ch.tous! } : {}),
    };
  }
  if (Array.isArray(b.ouverts)) c.ouverts = [...new Set(b.ouverts.filter((x): x is string => typeof x === 'string'))].slice(0, 30);
  if (!c.scenesVues.includes('histoire33')) migrerHistoire33(c);
  if (!c.scenesVues.includes('classique3')) migrerClassique3(c);
  if (b.fragments && typeof b.fragments === 'object') {
    c.fragments = Object.fromEntries(Object.entries(b.fragments as Record<string, unknown>).map(([k, v]) => [k, entier(v)]));
  }
  // Ancienne sauvegarde : on complète jusqu'à 20 cartes différentes avec des cartes de départ.
  if (b.departComplet !== true) {
    const miens = Object.keys(c.exemplaires).filter((id) => c.exemplaires[id] > 0);
    for (const id of cartesDeDepart(Math.random, miens)) c.exemplaires[id] = (c.exemplaires[id] ?? 0) + 1;
  }
  c.departComplet = true;
  if (Array.isArray(b.club)) c.club = [...new Set((b.club as unknown[]).filter((x): x is string => typeof x === 'string' && carteConnue(x)))];
  if (b.stats && typeof b.stats === 'object') c.stats = lireStats(b.stats);
  if (b.mystere) c.mystere = lireMystere(b.mystere);
  if (b.malik) c.malik = lireMalik(b.malik);
  if (b.montre) { const m = lireMontre(b.montre); if (m) c.montre = m; }
  if (b.missions) { const m = lireMissions(b.missions); if (m) c.missions = m; }
  if (b.ileLutteurs) c.ileLutteurs = lireIleLutteurs(b.ileLutteurs);
  if (Array.isArray(b.rencontres)) c.rencontres = lireRencontres(b.rencontres);
  if (lireAvatar(b.avatar)) c.avatar = lireAvatar(b.avatar);
  if (b.bulles !== undefined && lireStyleBulles(b.bulles) === b.bulles) c.bulles = lireStyleBulles(b.bulles);
  if (b.carteStyle !== undefined && lireStyleCarte(b.carteStyle) === b.carteStyle) c.carteStyle = lireStyleCarte(b.carteStyle);
  if (b.arbitre) c.arbitre = lireArbitre(b.arbitre);
  if (b.commentateur) c.commentateur = lireCommentateur(b.commentateur);
  if (b.rivalMonde) c.rivalMonde = lireRival(b.rivalMonde);
  if (b.coureur) c.coureur = lireCoureur(b.coureur);
  if (b.objetsCollection) c.objetsCollection = lireObjetsCollection(b.objetsCollection);
  if (b.mamanCoco) c.mamanCoco = lireMaman(b.mamanCoco);
  if (b.papaCoco) c.papaCoco = lirePapa(b.papaCoco);
  if (b.toto) c.toto = lireToto(b.toto);
  if (b.equipements) c.equipements = lireEquipements(b.equipements);
  if (b.carnet) c.carnet = lireCarnet(b.carnet);
  if (b.avis) c.avis = lireAvis(b.avis);
  if (b.tour) c.tour = lireTour(b.tour);
  if (b.metro) c.metro = lireMetro(b.metro);
  if (b.vueMonde) c.vueMonde = lireReglagesMonde(b.vueMonde);
  if (b.corentin) c.corentin = lireCorentin(b.corentin);
  if (b.tenues) c.tenues = lireTenues(b.tenues);
  if (lireSkin(b.skin)) c.skin = lireSkin(b.skin);
  if (b.casierFavoris) c.casierFavoris = lireFavorisCasier(b.casierFavoris);
  if (lireCelebration(b.celebration)) c.celebration = lireCelebration(b.celebration);
  if (lirePrises(b.prises)) c.prises = lirePrises(b.prises);
  if (Array.isArray(b.luttesOuvertes)) c.luttesOuvertes = lireIdsLuttes(b.luttesOuvertes);
  if (Array.isArray(b.luttesVues)) c.luttesVues = lireIdsLuttes(b.luttesVues);
  if (Array.isArray(b.episodesVus)) c.episodesVus = lireLiensVus(b.episodesVus);
  if (b.identiteClub) c.identiteClub = lireIdentiteClub(b.identiteClub);
  if (b.entrainement) c.entrainement = lireReglagesEntrainement(b.entrainement);
  if (lireDerniereVictoire(b.derniereVictoire)) c.derniereVictoire = lireDerniereVictoire(b.derniereVictoire)!;
  if (b.ponts) c.ponts = lirePonts(b.ponts);
  if (b.monLutteur) c.monLutteur = lireMonLutteur(b.monLutteur, ilesFinies(c.ponts)); // après les ponts : l'expérience des îles en dépend
  if (b.position) c.position = lirePosition(b.position);
  if (b.hall) c.hall = lireHall(b.hall);
  if (b.mondes) c.mondes = lireMondes(b.mondes);
  if (b.routeNations) c.routeNations = lireRouteNations(b.routeNations);
  if (b.mercato) c.mercato = lireMercato(b.mercato);
  if (b.nexusRecents) c.nexusRecents = lireRecentsNexus(b.nexusRecents);
  if (b.nexusPrimes) c.nexusPrimes = lirePrimesNexus(b.nexusPrimes);
  if (b.nexusAccueil === true) c.nexusAccueil = true;
  const experience = lireExperience(b.experienceLutte);
  if (experience) c.experienceLutte = experience;
  if (b.premierEntrainement === true) c.premierEntrainement = true;
  if (typeof b.duels3d === 'number' && b.duels3d > 0) c.duels3d = Math.floor(b.duels3d);
  if (b.editions && typeof b.editions === 'object') c.editions = Object.fromEntries(Object.entries(b.editions as Record<string, unknown>).slice(0, 20).map(([k, v]) => [k, lireEdition(v)]));
  const dj = lireDefiJour(b.defiJour);
  if (dj) c.defiJour = dj;
  if (b.reactionsMuettes === true) c.reactionsMuettes = true;
  const lireEquipe = (x: unknown) => {
    const eq = x as { lutteurs?: unknown; coach?: unknown } | null | undefined;
    if (!eq || typeof eq !== 'object') return null;
    return {
      lutteurs: [...new Set((Array.isArray(eq.lutteurs) ? eq.lutteurs : []).filter((x): x is string => typeof x === 'string' && carteConnue(x)))].slice(0, REGLES.equipe.places),
      coach: typeof eq.coach === 'string' && carteConnue(eq.coach) ? eq.coach : null,
    };
  };
  const eq0 = lireEquipe(b.equipe);
  if (eq0) c.equipe = eq0;
  if (b.equipeMonde && typeof b.equipeMonde === 'object') c.equipeMonde = lireEquipeMonde(b.equipeMonde, carteConnue); // cartes à niveaux du monde (10/12/2026)
  const nbEquipes = REGLES.equipe.niveauxEquipes.length;
  if (Array.isArray(b.equipes)) c.equipes = Array.from({ length: nbEquipes }, (_, i) => lireEquipe((b.equipes as unknown[])[i]));
  const numero = (x: unknown) => (Number.isInteger(x) && (x as number) >= 0 && (x as number) < nbEquipes ? x as number : undefined);
  if (numero(b.equipeActive) !== undefined) c.equipeActive = numero(b.equipeActive);
  if (numero(b.equipeChampionnat) !== undefined) c.equipeChampionnat = numero(b.equipeChampionnat);
  if (b.championnats && typeof b.championnats === 'object') {
    c.championnats = Object.fromEntries(Object.entries(b.championnats as Record<string, unknown>).slice(-10)
      .map(([id, l]) => [id, (Array.isArray(l) ? l : []).filter((x): x is number => Number.isInteger(x))]));
  }
  c.dollars = entier(b.dollars);
  if (b.dernieresCartes && typeof b.dernieresCartes === 'object') {
    c.dernieresCartes = Object.fromEntries(Object.entries(b.dernieresCartes as Record<string, unknown>)
      .filter((e): e is [string, string] => ['classe', 'amis', 'carriere', 'entrainement', 'defi'].includes(e[0]) && typeof e[1] === 'string' && carteConnue(e[1])));
  }
  if (b.styles && typeof b.styles === 'object') c.styles = { ...(b.styles as Record<string, number>) };
  if (b.illustrations && typeof b.illustrations === 'object') {
    c.illustrations = Object.fromEntries(Object.entries(b.illustrations as Record<string, unknown>)
      .filter((e): e is [string, NiveauCarte] => carteConnue(e[0]) && NIVEAUX.includes(e[1] as NiveauCarte)));
  }
  if (['rarete', 'nation', 'fusions', 'niveau'].includes(b.tri as string)) c.tri = b.tri as TriCollection;
  if (typeof b.victoires === 'number') c.victoires = b.victoires;
  if (typeof b.defaitesDeSuite === 'number') c.defaitesDeSuite = b.defaitesDeSuite;
  if (typeof b.defaitesCarriere === 'number' && b.defaitesCarriere >= 0) c.defaitesCarriere = Math.floor(b.defaitesCarriere);
  c.classement = lireClassement(b.classement);
  c.createurs = createurs;
  if (typeof b.createurSoutenu === 'string' && createurs.some((x) => x.code === b.createurSoutenu)) c.createurSoutenu = b.createurSoutenu;
  const q = b.quotidien as Collection['quotidien'];
  const jourOk = (x: unknown) => typeof x === 'string' && (x === '' || /^\d{4}-\d{2}-\d{2}$/.test(x));
  if (q && jourOk(q.jour) && jourOk(q.visite) && jourOk(q.retour) && Number.isInteger(q.rang)) c.quotidien = { jour: q.jour, rang: Math.min(6, Math.max(0, q.rang)), visite: q.visite, retour: q.retour };
  const pr = b.parrain as Collection['parrain'];
  if (pr && typeof pr.id === 'string' && typeof pr.pseudo === 'string') c.parrain = { id: pr.id.slice(0, 40), pseudo: pr.pseudo.slice(0, 16), declare: pr.declare === true };
  const pg = b.parrainage as Collection['parrainage'];
  if (pg && Array.isArray(pg.vus) && typeof pg.recompenses === 'number') c.parrainage = { vus: pg.vus.filter((x): x is string => typeof x === 'string').slice(-200), recompenses: Math.max(0, Math.floor(pg.recompenses)), partage: pg.partage === true };
  if (typeof b.pays === 'string' && /^[A-Z]{2}$/.test(b.pays)) c.pays = b.pays;
  if (Array.isArray(b.aOuvrir)) c.aOuvrir = b.aOuvrir.filter(recompenseValide).slice(0, 60);
  if (Array.isArray(b.recompensesEnLigne)) c.recompensesEnLigne = (b.recompensesEnLigne as string[]).slice(-MAX_RECOMPENSES_EN_LIGNE);
  if (b.amis && typeof b.amis === 'object') c.amis = { ...(b.amis as Record<string, Ami>) };
  if (Array.isArray(b.combatsComptes)) c.combatsComptes = (b.combatsComptes as string[]).slice(-100);
  if (Array.isArray(b.echangesFaits)) c.echangesFaits = (b.echangesFaits as string[]).slice(-100);
  c.boostersJour = lireBoostersJour(b.boostersJour);
  // Sauvegarde d'avant la 0.69.7 : un joueur qui a déjà gagné n'est plus un débutant (chrono normal).
  c.combatsOrdi = typeof b.combatsOrdi === 'number' && Number.isFinite(b.combatsOrdi) && b.combatsOrdi >= 0 ? Math.floor(b.combatsOrdi) : (Number(b.victoires) > 0 ? REGLES.chrono.combatsSansChrono : 0);
  const m = b.marchand as { jour?: unknown; faits?: unknown } | undefined;
  if (m && typeof m.jour === 'string' && Array.isArray(m.faits)) c.marchand = { jour: m.jour, faits: m.faits.filter((x): x is number => typeof x === 'number') };
  const bq = b.boutique as { jour?: unknown; offre?: unknown; cartes?: unknown; objetNemea?: unknown; objets?: unknown } | undefined;
  if (bq && typeof bq.jour === 'string') c.boutique = { jour: bq.jour, offre: bq.offre === true, cartes: Array.isArray(bq.cartes) ? bq.cartes.filter((x): x is string => typeof x === 'string').slice(0, 10) : [], ...(bq.objetNemea === true ? { objetNemea: true } : {}), ...(Array.isArray(bq.objets) ? { objets: bq.objets.filter((x): x is string => typeof x === 'string').slice(0, 20) } : {}) };
  if (Array.isArray(b.creditsAppliques)) c.creditsAppliques = (b.creditsAppliques as unknown[]).filter((x): x is string => typeof x === 'string').slice(-500);
  if (typeof b.passJusqua === 'string') c.passJusqua = b.passJusqua;
  c.semaine = lireSemaine(b.semaine);
  if (typeof b.createursAOffrir === 'number' && Number.isFinite(b.createursAOffrir)) c.createursAOffrir = Math.max(0, Math.min(20, Math.floor(b.createursAOffrir)));
  if (typeof b.photoGrade === 'number' && Number.isFinite(b.photoGrade)) c.photoGrade = Math.max(0, Math.min(10, Math.floor(b.photoGrade)));
  c.pass = passDepuis(b.pass);
  // Carte Personnage. Tutoriel fini : noté depuis le 29/11/2026 ; avant, on le déduit des traces
  // laissées (bonus du tutoriel, quête unique, mode histoire commencé, victoires).
  c.tutorielFini = b.tutorielFini === true || c.bonusTutoriel || c.quetes.uniques.includes('u-tutoriel') || c.histoire.etape > 0 || c.victoires > 0;
  c.priseEnMain = typeof b.priseEnMain === 'number' && b.priseEnMain >= 0 ? Math.min(Math.floor(b.priseEnMain), REGLES.priseEnMain.combats) : null;
  c.premierJour = typeof b.premierJour === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.premierJour) ? b.premierJour : null;
  c.personnage = personnageValide(b.personnage);
  // 06/12/2026 : plus de 4e action à choisir ; un personnage à 3 actions est complété d'office (et entre
  // dans la collection, comme à sa création).
  if (c.personnage) c.personnage.actions = completerActions(c.personnage.source, c.personnage.actions);
  // Buffs. Avant le 30/11/2026 (pas de « buffsEchelle ») : +3, +6, +15 % convertis en +1, +2, +5 %,
  // et les buffs posés divisés par 3 (équilibrage, choix de Corentin).
  const ancienne = b.buffsEchelle !== 2;
  if (b.buffs && typeof b.buffs === 'object') {
    const lu = b.buffs as Record<string, unknown>;
    for (const t of REGLES.buffs.tailles) c.buffs[String(t)] = ancienne ? 0 : entier(lu[String(t)]);
    if (ancienne) for (const [v, n] of Object.entries(REGLES.buffs.anciennes)) c.buffs[String(n)] += entier(lu[v]);
  }
  enregistrerPersonnage(c.personnage, c.coach);
  // Buffs posés (après le personnage : sa carte doit être connue).
  c.stylesSerie = lireStyles(b.stylesSerie); // styles de série (02/12/2026)
  c.noel = lireNoel(b.noel); // quêtes de Noël (02/12/2026)
  c.beach = lireBeach(b.beach); // quêtes de l'événement Beach (07/12/2026)
  c.marques = lireMarques(b.marques); // quêtes de l'événement Nemea (05/12/2026)
  if (b.buffsCartes && typeof b.buffsCartes === 'object') {
    for (const [id, v] of Object.entries(b.buffsCartes as Record<string, unknown>)) {
      const w = ancienne && typeof v === 'number' ? v / REGLES.buffs.diviseurAncien : v;
      if (typeof w === 'number' && Number.isFinite(w) && w > 0 && carteConnue(id)) c.buffsCartes[id] = Math.min(REGLES.buffs.plafond, Math.round(w * 10) / 10);
    }
  }
  // Objets de lutteur (05/12/2026) : inventaire et objets posés (objets et cartes connus seulement).
  if (b.objets && typeof b.objets === 'object') {
    for (const [id, n] of Object.entries(b.objets as Record<string, unknown>)) {
      const k = entier(n);
      if (lireObjet(id) && k > 0) c.objets[id] = Math.min(REGLES.objets.maxInventaire, k);
    }
  }
  if (Array.isArray(b.objetsRecus)) c.objetsRecus = (b.objetsRecus as unknown[]).filter((x): x is string => typeof x === 'string' && x.length <= 40).slice(-500);
  if (Array.isArray(b.objetsNouveaux)) c.objetsNouveaux = (b.objetsNouveaux as unknown[]).filter((x): x is string => typeof x === 'string' && !!lireObjet(x)).slice(-50);
  if (b.objetsCartes && typeof b.objetsCartes === 'object') {
    for (const [id, v] of Object.entries(b.objetsCartes as Record<string, unknown>)) {
      const ob = objetsCarteValides(v);
      if (ob && carteConnue(id)) c.objetsCartes[id] = ob;
    }
  }
  if (personnageComplet(c.personnage)) c.exemplaires[ID_PERSONNAGE] = Math.max(1, c.exemplaires[ID_PERSONNAGE] ?? 0);
  else delete c.exemplaires[ID_PERSONNAGE];
  // Nettoyage : cartes inconnues, decks invalides
  for (const id of Object.keys(c.exemplaires)) {
    if (!carteConnue(id) || !(c.exemplaires[id] > 0)) delete c.exemplaires[id];
  }
  for (const [id, deck] of Object.entries(c.decks)) {
    if ((!carteConnue(id) && id !== ID_LUTTEUR_TEST) || verifierDeck(defPossede(c, id), deck)) delete c.decks[id];
  }
  // Écran « Débloqué ! » (0.70.0) : une sauvegarde d'avant n'annonce pas ce qui était déjà ouvert.
  c.deblocagesVus = Array.isArray(b.deblocagesVus) ? b.deblocagesVus.filter((x): x is string => typeof x === 'string' && x.length <= 40).slice(0, 40) : deblocagesOuverts(c);
  // Les 20 missions de Saint-Barth (12/12/2026) : une sauvegarde d'avant est convertie (un joueur déjà sur l'île
  // commence à la mission 1, sans rien perdre de ce qui est ouvert).
  c.traces = lireTraces(b.traces) ?? convertirTraces({ etape: c.histoire.etape, victoires: c.victoires });
  if (b.avantBeta2 && typeof b.avantBeta2 === 'object' && !Array.isArray(b.avantBeta2)) c.avantBeta2 = b.avantBeta2 as Record<string, unknown>;
  if (!c.scenesVues.includes('beta2')) lancerBeta2(c, b);
  garderInconnus(b, c);
  return c;
}

// Champs inconnus gardés (01/12/2026, mise à jour du soir) : la version de test du jeu peut ajouter de
// nouvelles informations à la sauvegarde (partagée avec la version normale pour le compte administrateur).
// La version normale ne les comprend pas, mais les recopie telles quelles au lieu de les effacer.
const CHAMPS_LUS = ['cartes', 'createurs', 'buffsEchelle'];
const INTERDITS = new Set(['__proto__', 'constructor', 'prototype']);
function garderInconnus(b: Record<string, unknown>, c: Collection) {
  const connus = new Set([...Object.keys(c), ...CHAMPS_LUS]);
  for (const [k, v] of Object.entries(b)) {
    if (connus.has(k) || INTERDITS.has(k) || k in c || v === undefined) continue;
    Object.defineProperty(c, k, { value: v, enumerable: true, writable: true, configurable: true });
  }
}

// Sauvegarde abîmée (29/11/2026) : avant de repartir d'une collection neuve, on garde une copie de
// l'ancienne sous CLE_SECOURS (sinon la prochaine sauvegarde l'écraserait pour toujours) et on
// prévient le joueur (sauvegardeAbimee). Avec un compte, la collection en ligne est reprise.
export const CLE_SECOURS = 'wbc-collection-secours';
/** Compte supprimé (19/12/2026) : la collection de cet appareil est effacée, le jeu repart de zéro au prochain lancement. */
export function effacerCollectionLocale(): void {
  try { localStorage.removeItem(CLE); localStorage.removeItem(CLE_SECOURS); } catch { /* navigation privée */ }
}
export let sauvegardeAbimee = false;
export function chargerDepuis(brut: string | null, garderSecours: (copie: string) => void): Collection {
  try {
    return depuisSauvegarde(brut ? JSON.parse(brut) : null);
  } catch {
    if (brut) {
      sauvegardeAbimee = true;
      garderSecours(brut);
    }
    return nouvelleCollection();
  }
}

// Reprise de la copie de secours : tant que la collection est neuve (pas de pseudo), on réessaie de
// relire la copie gardée lors d'un lancement précédent ; si le jeu a été corrigé entre-temps, elle
// revient toute seule (et la copie est effacée).
export let sauvegardeReprise = false;
export function reprendreSecours(c: Collection, secours: string | null): Collection | null {
  if (c.coach || !secours) return null;
  try { return depuisSauvegarde(JSON.parse(secours)); } catch { return null; }
}

export function charger(): Collection {
  const lire = (cle: string) => { try { return localStorage.getItem(cle); } catch { return null; } };
  const c = chargerDepuis(lire(CLE), (copie) => {
    try { localStorage.setItem(CLE_SECOURS, copie); } catch { /* plus de place : tant pis */ }
  });
  const repris = sauvegardeAbimee ? null : reprendreSecours(c, lire(CLE_SECOURS));
  if (repris) {
    sauvegardeReprise = true;
    try { localStorage.setItem(CLE, JSON.stringify(repris)); localStorage.removeItem(CLE_SECOURS); } catch { /* navigation privée */ }
    return repris;
  }
  return c;
}

// Après chaque sauvegarde dans le navigateur (par exemple : l'enregistrement en ligne du compte).
let apresSauvegarde: ((c: Collection) => void) | null = null;
export function surSauvegarde(f: ((c: Collection) => void) | null) { apresSauvegarde = f; }

// Audit du 1er/12/2026 : deux onglets (ou deux fenêtres) du jeu ouverts en même temps s'écrasaient leur
// sauvegarde (cartes et pièces perdues). Dès qu'un autre onglet enregistre, celui-ci n'enregistre plus
// rien et demande de recharger (voir surveillerAutresOnglets, appelée au démarrage).
let autreOnglet = false;
export const ongletPerime = () => autreOnglet;
export function surveillerAutresOnglets(avertir: () => void) {
  window.addEventListener('storage', (ev) => {
    if (ev.key !== CLE || autreOnglet) return;
    autreOnglet = true;
    avertir();
  });
}

export function sauver(c: Collection) {
  if (autreOnglet) return; // un autre onglet a la main : ne pas écraser sa sauvegarde
  try {
    localStorage.setItem(CLE, JSON.stringify(c));
  } catch {
    // Pas de sauvegarde possible (navigation privée, etc.) : la partie continue sans.
  }
  apresSauvegarde?.(c);
}

/** Identifiants de luttes lus de la sauvegarde (19/12/2026) : des textes courts, sans doublon, 40 au plus. */
export const lireIdsLuttes = (x: unknown[]): string[] => [...new Set(x.filter((v): v is string => typeof v === 'string' && /^[a-z]{2,20}$/.test(v)))].slice(0, 40);
/** Liens d'épisodes déjà vus (19/12/2026) : des adresses https, 100 au plus. */
export const lireLiensVus = (x: unknown[]): string[] => [...new Set(x.filter((v): v is string => typeof v === 'string' && v.startsWith('https://') && v.length <= 200))].slice(-100);
