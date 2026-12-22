import type { DefiJour } from '../defi-jour-regles';
// État de la page et petits outils d'affichage partagés par tous les écrans.

import { ACTIONS, nomLocal, type Choix, type DefLutteur, type EtatCombat, type Famille, type Joueur, type NiveauCarte, type Niveau } from '../../moteur';
import { Partie, type TourJoue } from '../partie';
import { Duel, type Salle, type Vue } from '../enligne';
import { NOM_FAMILLE } from '../textes';
import { charger, type Collection } from '../collection';
import { portraitSVG } from '../portrait';
import { Echange } from '../club';
import { type CleMatch, type Tournoi } from '../tournoi';
import { type MonteeRival } from '../rival';
import { type IdTuto } from '../tutos';
import { DEV } from '../dev';
import { Paquet } from './fin';
import { icone } from './icones';

export const app = document.getElementById('app')!;

// État de la page : toutes les variables qui changent pendant le jeu.
export const S = {
  partie: (null) as Partie | null,
  conseilsAVenir: false, // l'aide « Conseils du coach » de l'Entraînement, pour le prochain combat lancé (lancer, combat.ts)
  HUMAIN: (0) as Joueur,
  ORDI: (1) as Joueur,
  mode: ('solo') as 'solo' | 'ligne',
  duel: (null) as Duel | null,
  vueLigne: (null) as Vue | null,
  codeSalle: ('') as string,
  fenetreLigne: ('') as '' | 'init' | 'face',
  toursAffiches: (-1) as number,
  toursAnimes: (-1) as number,
  absentDepuis: (null) as number | null,
  tours: ([]) as TourJoue[],
  scoresPeriodes: ([]) as [number, number][],
  enAttente: (false) as boolean, // un tour est en cours de résolution (fenêtre ouverte)
  endurancesAvant: (null) as [number, number] | null, // pour animer les barres
  idPortrait: (0) as number,
  collection: (charger()) as Collection,
  recompenseDonnee: (false) as boolean, // une seule récompense par combat
  pointsFin: (null) as number | null, // points de classement gagnés au dernier combat (null : défaite ou sans objet)
  tuto: (false) as boolean, // combat guidé du tutoriel en cours
  areneCtx: (null) as { type: 'progression' } | { type: 'boss'; nation: string } | { type: 'perso'; nation: string } | null, // perso : nation rejouée avec le personnage
  bossChoisi: (null) as string | null, // nation dont on va réaffronter le boss (choix du lutteur)
  engage: (null) as { mode: 'classe' | 'amis' | 'carriere' | 'entrainement' | 'defi'; fin: number; rendu: () => void } | null, // combat lancé, carte pas encore choisie (01/12/2026) : seul « Abandonner » fait sortir
  idClasse: (null) as string | null, // fiche du combat classé en cours (comptage du tableau de bord, 02/12/2026)
  ordiEnLigne: (false) as boolean, // recherche d'adversaire sans personne : combat contre l'ordinateur (compte à moitié en ligne)
  adversaireInconnu: (false) as boolean, // combat en ligne trouvé par la recherche : l'adversaire n'est pas ajouté en ami
  defiChoisi: (null) as string | null, // défi du créateur : code du créateur (choix du lutteur)
  malik: (false) as boolean, // affrontement d'entraînement contre Malik en cours (monde ouvert)
  lieuMonde: (null) as string | null, // le lieu du monde ouvert où le joueur se trouve (là où un combat du monde est lancé)
  toto: false, // duel contre Toto en cours (src/moteur/toto.ts)
  duelTraces: (null) as string | null, // duel d'une mission (src/moteur/traces.ts, tâche « duel ») : son identifiant
  cocoachBunker: (null) as number | null, // combat contre Cocoach au bunker (missions de Saint-Barth) : son niveau (3 ou 4)
  coureur: false, // combat contre le personnage d'événement en cours (src/moteur/coureur.ts)
  rivalMonde: false, // combat contre le Rival du monde ouvert en cours (src/moteur/rival.ts)
  tour: (null) as 'tableau' | 'etages' | 'sansFilet' | 'montee' | null, // combat de la Tour des Champions universitaires en cours : son épreuve (src/moteur/tour.ts)
  areneNY: (null) as string | null, // combat contre un champion de quartier, dans son arène de New York : son identifiant
  tourDuel: (null) as string | null, // combat contre un lutteur de la tour rencontré dans une maison : son identifiant
  tourSuite: false, // après ce combat de la tour, l'épreuve continue (bouton « Combat suivant »)
  fantomeIle: (null) as number | null, // combat contre un fantôme de l'Île des Lutteurs en cours (son rang, de 0 à 4)
  avis: (false) as boolean, // combat contre le lutteur de l'avis de recherche en cours (monde ouvert)
  gardien: (null) as string | null, // combat contre un fantôme de pont en cours (son identifiant ; monde ouvert)
  defiJour: (null) as DefiJour | null, // défi du jour en cours de combat (0.96.0)
  defiCreateur: (null) as string | null, // défi du créateur en cours de combat : code du créateur
  enTournoi: (null) as CleMatch | number | null,
  bonusEnCours: (null) as { moi: number; lui: number; equipe?: boolean } | null, // bonus de nation (guerre) ou d'équipe, en force (tournoi par équipe) // combat du joueur dans un tournoi (clé du combat ou n° du duel)
  bonusCeCombat: (false) as boolean, // combat d'arène qui suit le tutoriel : boosters doublés
  paquetSolo: (null) as Paquet | null,
  exploitFin: (null) as { titre: string; sousTitre: string; texte: string } | null, // exploit du dernier combat, à partager
  messageSolo: ('') as string,
  paquetBoite: (null) as Paquet | null, // récompense en cours d'ouverture (la première de la boîte)
  essaiSolo: (null) as IdTuto | null, // partie d'essai d'un tutoriel court en cours
  tournoi: (null) as Tournoi | null, // lu au démarrage (voir Navigation)
  paquetTournoi: (null) as Paquet | null,
  echange: (null) as Echange | null,
  codeEchange: ('') as string,
  combatEnAuto: (false) as boolean,
  interclubEnCours: (false) as boolean,
  chatOuvert: (false) as boolean,
  chatLus: (0) as number,
  enchainementChoisi: (false) as boolean, // format choisi sur l'écran du combat rapide
  infiniChoisi: (false) as boolean, // durée choisie sur l'écran du combat rapide
  rivalFin: (null) as (MonteeRival & { gradeAvant: number }) | null, // dernière progression de Cocoach (écran de fin)
  sequenceHumain: ([]) as Choix[],
  salleActive: (null) as Salle | null,
  tapisLigne: false, // une salle chrono à deux est ouverte (du tapis jusqu'à la sortie de son écran de fin)
  signatureSalle: ('') as string,
  paquetLigne: (null) as { cle: string; paquet: Paquet } | null,
  minuteurAbsence: (undefined) as number | undefined,
};


// ---------- État de la page ----------

// Qui est qui dans le moteur : en solo tu es le joueur 0 ; en ligne, l'invité est le joueur 1.

// Combat entre amis

// Nombre de tours déjà montrés avec leur animation : quand l'écran se redessine sans nouveau tour
// (choix des actions d'une séquence, ouverture du Récap), la case reste figée au lieu de rejouer.

export const adv = () => (S.mode === 'ligne' ? S.vueLigne?.amiCoach || 'Ami' : 'Ordi');
export const moiNom = () => S.collection.coach || 'Toi';
// Pastille du niveau de compte, à côté du nom d'un coach.
// Audit du 1er/12/2026 (C1) : seulement un nombre entier, jamais un texte venu d'ailleurs.
export const pastilleNiveau = (n: number | null | undefined) => (typeof n === 'number' && Number.isInteger(n) && n > 0 ? `<span class="niv-compte" title="Niveau de compte ${n}">Niv. ${n}</span>` : '');
export const pastilleSaisons = (n: number) => (n ? `<span class="niv-compte saisons" title="${n} saison${n > 1 ? 's' : ''} terminée${n > 1 ? 's' : ''}">${icone('tournois')} ${n}</span>` : '');
export const niveauOrdi = (n: Niveau | undefined) => (n === 'fort' ? 'fort' : n === 'facile' ? 'facile' : 'normal');
export const etatEnCours = (): EtatCombat | null => (S.mode === 'ligne' ? S.vueLigne?.etat ?? null : S.partie?.etat ?? null);

if (!DEV && S.collection.toutDebloque) S.collection.toutDebloque = false; // hors mode développeur : la vraie collection

// Combat d'arène en cours : progression par nation, ou revanche contre le boss d'une nation battue.

// Boosters gagnés pendant le combat solo (ou message de consolation), affichés à la fin.


// ---------- Outils ----------

export const fmt = (n: number) => (Math.round(n * 10) / 10).toLocaleString('fr-FR');
export const pct = (x: number) => `${Math.round(x * 100)} %`;
export const echap = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type ActionJouee = Choix['action'];
export function famille(a: ActionJouee): Famille | 'lutte' | 'souffle' {
  return a === 'lutte' || a === 'souffle' ? a : ACTIONS[a].famille;
}
// Nom de la famille, en minuscules, pour les petites légendes (rien pour Lutte et Souffler).
export const legendeFamille = (f: Famille | 'lutte' | 'souffle') => (f === 'lutte' || f === 'souffle' ? '' : ` · ${NOM_FAMILLE[f].toLowerCase()}`);

export function libelleAction(nation: string, a: ActionJouee): { local: string; fr: string } {
  if (a === 'lutte') return { local: 'Lutte', fr: 'Lutte' };
  if (a === 'souffle') return { local: 'Souffler', fr: 'Second souffle' };
  return { local: nomLocal(nation, a), fr: ACTIONS[a].nom };
}

export function nouvelleGraine(): number {
  return Math.floor(Math.random() * 1_000_000) + 1;
}

export const portrait = (def: DefLutteur, niveau?: NiveauCarte) => portraitSVG(def, `m${S.idPortrait++}`, { niveau });
// Petites vignettes (rondes ou carrées, 34 à 52 px) : le visage seul quand le lutteur en a un.
export const vignette = (def: DefLutteur, niveau?: NiveauCarte) => portraitSVG(def, `m${S.idPortrait++}`, { niveau, visage: true });




// `aide` (04/12/2026) : bouton « ? » (aide-ecran.ts) placé à côté du titre.
export function enTete(titre: string, sous = '', retour = '#', aide = '') {
  return `
    <header class="titre entete">
      <a class="retour" href="${retour}" aria-label="Retour">‹</a>
      <div><h1${aide ? ' class="titre-aide"' : ''}>${titre}${aide}</h1>${sous ? `<p>${sous}</p>` : ''}</div>
    </header>`;
}


// Les 3 niveaux de l'ordinateur.
// avecFort : le niveau Fort n'apparaît qu'à l'étape du mode histoire qui le présente (sauf s'il est déjà choisi).
export function choixNiveau(niv: Niveau, avecFort = true): string {
  const b = (n: Niveau, nom: string, sous: string) =>
    `<button class="${niv === n ? 'actif' : ''}" data-niveau="${n}" aria-pressed="${niv === n}">${nom}<small>${sous}</small></button>`;
  const fort = avecFort || niv === 'fort';
  return `<div class="niveau ${fort ? 'trois' : 'deux'}" role="group" aria-label="Niveau de l'ordinateur">
    ${b('facile', 'Facile', 'Pour débuter')}${b('normal', 'Normal', 'Pour s\'entraîner')}${fort ? b('fort', 'Fort', 'Il lit ton jeu') : ''}
  </div>`;
}
