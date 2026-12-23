// Les combats principaux du monde sur le Tapis Libre (D1 ; Corentin : étape 1, Cocoach au bunker, le 22/12/2026 ; étape 2, les
// grands adversaires, accords de la nuit du 23/12/2026 : « D1 étape 2 », à juger sur une branche). Plan :
// docs/monde-ouvert/plan-d1-tapis-libre.md. Règles sans affichage : src/moteur/tapis-monde.ts ; chiffres :
// REGLES.combat3d.tapisLibre.monde.
// - Le joueur lutte avec son lutteur (sa tenue du casier) ; l'adversaire a le modèle 3D de son personnage du monde (articulé),
//   sinon le lutteur générique. Lutte libre à Saint-Barth, Folkstyle aux USA. Règles et niveau imposés par le combat.
// - Le niveau de Mon lutteur donne son petit avantage plafonné (réponse 2 a), annoncé sur la carte d'accueil.
// - Les gains ne changent pas : ceux du combat BD de chaque adversaire (src/page/ecrans/fin.ts), copiés ici branche par branche
//   (pièces, objets, ponts, cartes, missions, carnet, expérience de Mon lutteur et de l'équipe, quêtes, mode histoire, tenues).
// - Revanche après une défaite, sauf pour un combat par jour ou par semaine (Toto, Île des Lutteurs) ; jamais après une victoire.
//   Quitter en plein combat ne compte pas.
import {
  COCOACH_RIVAL, ID_RIVAL, REGLES, carteMystereIle, championArene, defiArene, defiRival, estCombatDuMonde, estWeekend, faitCocoach,
  faitDuel, fantomesDeLaSemaine, finArene, finGardien, finIle, gardienDe, lundiDe, noterFaitTraces, palierIle, rattrapagesRestants, refusIle,
  rivalPresent, trouverLutteur, FAIT_ILE, type Niveau,
} from '../../moteur';
import { modelePrevu } from '../../moteur/modeles-monde';
import { finRival } from '../../moteur/rival';
import { atoutsMonLutteur, coachTapisMonde, modeTapisMonde, modeleAdversaireTapis, modelePrevuTapis, niveauTapisDeBD, phraseAvantage, revancheTapisMonde } from '../../moteur/tapis-monde';
import { debloquerTenues } from '../../moteur/tenues';
import { defiToto, finToto, totoDefie } from '../../moteur/toto';
import { jourDe } from '../club';
import { nbExemplaires, noterBattuMain, sauver } from '../collection';
import { defCombattantMonde, finCombatEquipeMonde } from '../equipe-monde';
import { ficheMonLutteur, reperesLutteur, texteGain } from '../mon-lutteur';
import { boosterNoel } from '../noel';
import { victoireFort } from '../classement';
import { NOMS_MODELES_JEU } from '../noms-modeles';
import { gagnerObjet, nomObjet } from '../objets';
import { objetRareCombat, objetRareEvenement } from '../objets-rares';
import { compterCombatPriseEnMain } from '../prise-en-main';
import { noterResultat } from '../stats-joueur';
import { carnetFinCombat, carteChampionGagnee } from './collection-monde';
import { S } from './commun';
import { quiLutte } from './duel-monde';
import { histoire, quete } from './progression';
import { monModele } from './tapis-libre-ligne';
import { ouvrirTapisLibre } from './tapis-libre';

/** La fin d'un combat sur le tapis : gagné ou non, le score (moi, lui), la raison (`tombe`, `ecart`, `temps`…). */
export interface FinTapis { gagne: boolean; score: [number, number]; raison: string }

/** Un combat du monde à ouvrir sur le tapis. */
export interface CombatMondeTapis {
  /** Son nom dans REGLES.combat3d.tapisLibre.monde.combats (il décide des règles et de la revanche). */
  combat: string;
  /** Le personnage du monde (son modèle 3D), s'il en a un. */
  perso: string | null;
  /** Son nom sur la licence. */
  nom: string;
  /** Le niveau du tapis, de 0 à 2, imposé. */
  niveau: number;
  /** Le nom de la sortie dans la Pause (absent : « Quitter le tapis »). */
  sortie?: string;
  /** La revanche, si elle diffère de la règle du combat (un gardien qui laisse passer : jamais). */
  revanche?: 'defaite' | 'jamais';
  /** Ce que la fin change dans la partie ; rend la phrase ajoutée à la carte de fin. */
  fin: (f: FinTapis) => string;
}

/** Ouvre un combat du monde sur le tapis, par-dessus le monde (le monde reste derrière ; ✕ y ramène). */
export function ouvrirCombatMondeTapis(c: CombatMondeTapis): void {
  const niveauLutteur = ficheMonLutteur(S.collection).niveau, revanche = c.revanche ?? revancheTapisMonde(c.combat);
  const modele = modeleAdversaireTapis(modelePrevuTapis(c.perso, modelePrevu), NOMS_MODELES_JEU, REGLES.monde.modeles.detailles);
  let fini = false; // plus rien ne compte après une victoire, ni après le combat unique du jour (revanche « jamais »)
  ouvrirTapisLibre(modeTapisMonde(c.combat), {
    modele, joueur: monModele(), nom: c.nom, niveau: c.niveau, coach: coachTapisMonde(modele),
    atouts: atoutsMonLutteur(niveauLutteur), impose: { phrase: phraseAvantage(niveauLutteur), revanche }, sortie: c.sortie ?? 'Quitter le tapis',
    fin: (g, raison, score) => {
      if (fini) return '';
      if (g || revanche === 'jamais') fini = true;
      return c.fin({ gagne: g, score: score ?? [0, 0], raison: raison ?? '' });
    },
  });
}

/** L'adversaire, pour ce que tous les combats du monde comptent pareil. */
interface Adversaire {
  /** Sa carte (le carnet des lutteurs battus à la main, les quêtes « bats Cocoach »). */ carte: string;
  /** Son nom (la dernière victoire, à partager). */ nom: string;
  /** Le niveau de l'ordinateur de son combat BD (les quêtes et le mode histoire le comptent). */ niveauBD: Niveau | null;
  /** Le combat du monde qui donne l'expérience de Mon lutteur et de l'équipe (REGLES.cartesNiveaux.combats), sinon null. */ combatMonde: string | null;
}

/**
 * Ce que tous les combats du monde comptent pareil, après leur gain propre (comme ecranFin, src/page/ecrans/fin.ts) : le profil,
 * les tenues, la dernière victoire, la prise en main, le mode histoire, les quêtes, l'expérience. `avant` : Mon lutteur avant le
 * résultat (reperesLutteur, pris avant le gain propre : un pont libéré compte comme une île finie). Rend la phrase de
 * l'expérience, ou ''.
 */
function gainsCommuns(f: FinTapis, a: Adversaire, avant: { niveau: number; iles: number }): string {
  const c = S.collection, jour = jourDe(), tombe = f.raison === 'tombe';
  const moiId = quiLutte(), moiDef = moiId ? defCombattantMonde(c, moiId) ?? null : null, nation = trouverLutteur(a.carte)?.nation ?? COCOACH_RIVAL.nation;
  c.combatsOrdi++;
  noterResultat(c, { gagne: f.gagne, carte: moiId, tombe, jour });
  c.tenues = debloquerTenues(c.tenues, { gagne: f.gagne, tutoriel: false, lieu: S.lieuMonde }).etat;
  if (f.gagne && moiId) c.derniereVictoire = { lutteur: moiId, adversaire: a.nom, moi: f.score[0], lui: f.score[1], tombe };
  compterCombatPriseEnMain(c);
  if (f.gagne) { histoire({ type: 'victoire', nation, niveau: a.niveauBD ?? 'normal', auto: false, carriere: false }); noterBattuMain(c, a.carte); }
  // Classement « Ordinateur fort » (à vie) : une victoire à la main contre l'ordinateur fort, comme le combat BD (relecture du 23/12).
  if (f.gagne && a.niveauBD === 'fort') victoireFort(c);
  // Mon lutteur a lutté lui-même : l'expérience d'un combat du monde, gagné ou perdu, et sa part pour l'équipe (avant les quêtes,
  // dans l'ordre du combat BD).
  const xp = moiId && estCombatDuMonde(a.combatMonde) ? texteGain(finCombatEquipeMonde(c, avant, f.gagne, moiId).monLutteur) : '';
  if (moiDef) quete({ type: 'combat', mode: 'rapide', gagne: f.gagne, niveau: a.niveauBD, auto: false, tombe, ecart: f.score[0] - f.score[1], points: f.score[0], nation: moiDef.nation, niveauCarte: moiDef.niveau ?? moiDef.rarete, feintes: 0, contres: 0, champion: false, combos: 0, ruptures: 0, souffle: false, enchainement: false, infini: false, rival: a.carte === ID_RIVAL, tours: 0, epuisement: 0, lutteur: moiId!, periodesPerdues: 0 });
  histoire({ type: 'combat', gagne: f.gagne, combos: 0, enchainement: false, infini: false, auto: false });
  return xp;
}
const plus = (texte: string, ajout: string) => (ajout ? `${texte} ${ajout}` : texte);

// ---------- Cocoach au bunker (étape 1) ----------
/** Le niveau de l'ordinateur du combat BD de Cocoach à ce grade (il compte pour les quêtes et le mode histoire, comme avant). */
const niveauBDCocoach = (grade: number) => REGLES.rival.ordinateur[Math.max(1, Math.min(grade, REGLES.rival.decks.length)) - 1];
/** Cocoach au bunker (missions 19 et 20) : la mission avance (gagné), et la victoire compte pour les anciennes quêtes de Cocoach. */
export function finCocoachTapis(grade: number, f: FinTapis): string {
  const c = S.collection, T = REGLES.traces.combat, avant = reperesLutteur(c);
  if (f.gagne && c.traces) c.traces = noterFaitTraces(c.traces, faitCocoach(grade));
  if (f.gagne) histoire({ type: 'rival', grade, auto: false });
  gainsCommuns(f, { carte: ID_RIVAL, nom: COCOACH_RIVAL.nom, niveauBD: niveauBDCocoach(grade), combatMonde: null }, avant);
  sauver(c);
  // Perdu par tombé : Cocoach explique (Corentin, QCM du 23/12/2026).
  return `Cocoach : « ${f.gagne ? (grade >= 4 ? T.gagneChampion : T.gagne) : f.raison === 'tombe' ? T.perduTombe : T.perdu} »`;
}

// ---------- Les gardiens des ponts ----------
export function lancerGardienTapis(perso: string): void {
  const g = gardienDe(perso);
  if (!g) return;
  ouvrirCombatMondeTapis({ combat: 'gardien', perso, nom: g.gardien.nom, niveau: niveauTapisDeBD(g.gardien.niveau), revanche: g.gardien.laissePasser ? 'jamais' : undefined, fin: (f) => finGardienTapis(perso, f) });
}
function finGardienTapis(perso: string, f: FinTapis): string {
  const c = S.collection, avant = reperesLutteur(c), g = gardienDe(perso), r = finGardien(c.ponts, perso, f.gagne, Math.random);
  c.ponts = r.etat; c.dollars += r.pieces;
  if (r.objet) gagnerObjet(c, r.objet);
  const nom = g?.gardien.nom ?? 'Le gardien';
  // Un gardien qui laisse passer (Cocoach) : gagné ou perdu, son conseil, et le passage est libre.
  let texte = r.conseil && r.passe ? `${nom} : « ${r.conseil} »${r.pieces ? ` +${r.pieces} pièces !` : ''}`
    : f.gagne ? `${nom} est battu : +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''} ! Le passage est libre.`
    : `${nom} a gagné cette fois. Tu repars du début du pont : retente ta chance !`;
  if (f.gagne) texte += objetRareCombat(c, jourDe(), Math.random); // objet rare, catégorie Combats
  // Le Carnet des lutteurs (sa carte la première fois qu'il est battu), comme le combat BD : il lit le combat en cours dans S.
  if (g) { const avantS = S.gardien; S.gardien = perso; try { texte = plus(texte, carnetFinCombat(g.gardien.carte, f.gagne, false)); } finally { S.gardien = avantS; } }
  texte = plus(texte, gainsCommuns(f, { carte: g?.gardien.carte ?? '', nom, niveauBD: g?.gardien.niveau ?? null, combatMonde: 'gardien' }, avant));
  sauver(c);
  return texte;
}

// ---------- Le Rival ----------
export function lancerRivalTapis(): void {
  if (!rivalPresent(S.collection.rivalMonde)) return;
  const d = defiRival(S.collection.rivalMonde);
  ouvrirCombatMondeTapis({ combat: 'rival', perso: REGLES.combatBD.persoRival, nom: REGLES.rivalMonde.nom, niveau: niveauTapisDeBD(d.niveau), fin: (f) => finRivalTapis(d.carte, d.niveau, f) });
}
function finRivalTapis(carte: string, niveauBD: Niveau, f: FinTapis): string {
  const c = S.collection, avant = reperesLutteur(c), R = REGLES.rivalMonde, r = finRival(c.rivalMonde, f.gagne, Math.random);
  c.rivalMonde = r.etat; c.dollars += r.pieces;
  if (r.objet) gagnerObjet(c, r.objet);
  let texte = f.gagne ? `${R.nom} : « ${R.conseil.gagne} » +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''} !` : `${R.nom} : « ${R.conseil.perdu} »`;
  if (f.gagne) texte += objetRareCombat(c, jourDe(), Math.random);
  texte = plus(texte, gainsCommuns(f, { carte, nom: R.nom, niveauBD, combatMonde: 'rivalMonde' }, avant));
  sauver(c);
  return texte;
}

// ---------- Toto (un duel par semaine) ----------
export function lancerTotoTapis(): void {
  const e = S.collection.toto;
  if (!e || !totoDefie(e)) return;
  const d = defiToto(e);
  ouvrirCombatMondeTapis({ combat: 'toto', perso: 'toto', nom: REGLES.toto.nom, niveau: niveauTapisDeBD(d.niveau), fin: (f) => finTotoTapis(d.carte, d.niveau, f) });
}
function finTotoTapis(carte: string, niveauBD: Niveau, f: FinTapis): string {
  const c = S.collection, avant = reperesLutteur(c), R = REGLES.toto, r = finToto(c.toto, f.gagne);
  c.toto = r.etat; c.dollars += r.pieces;
  if (r.objet) gagnerObjet(c, r.objet);
  let texte = `${R.nom} : « ${r.texte} »${r.objet ? ` Objet gagné : ${nomObjet(r.objet)}, l’édition spéciale de Coco !` : r.pieces ? ` +${r.pieces} pièces.` : ''}`;
  if (r.texte) texte += objetRareEvenement(c, 'toto'); // le duel de la semaine est joué : objet rare, catégorie Événements
  texte = plus(texte, gainsCommuns(f, { carte, nom: R.nom, niveauBD, combatMonde: 'toto' }, avant));
  sauver(c);
  return texte;
}

// ---------- L'Île des Lutteurs (un combat par jour) ----------
export function lancerFantomeTapis(i: number): void {
  const c = S.collection, jour = jourDe(), f = fantomesDeLaSemaine(lundiDe(jour))[i];
  if (!f || refusIle(c.ileLutteurs, jour, i)) return;
  const p = palierIle(c.ileLutteurs, jour);
  ouvrirCombatMondeTapis({ combat: 'ile', perso: f.perso, nom: f.pseudo, niveau: niveauTapisDeBD(p.niveau), fin: (x) => finFantomeTapis(i, f.carte, p.niveau, x) });
}
function finFantomeTapis(i: number, carte: string, niveauBD: Niveau, f: FinTapis): string {
  const c = S.collection, avant = reperesLutteur(c), jour = jourDe(), r = finIle(c.ileLutteurs, jour, i, f.gagne);
  const nom = fantomesDeLaSemaine(lundiDe(jour))[i]?.pseudo ?? 'Le lutteur';
  c.ileLutteurs = r.etat; c.dollars += r.pieces;
  // Les cinq battus dans la semaine : une carte mystère et un booster de l'événement, à ouvrir à la boîte aux lettres.
  if (r.cadeau) {
    const mystere = carteMystereIle(Math.random), nouvelle = nbExemplaires(c, mystere) === 0;
    c.exemplaires[mystere] = nbExemplaires(c, mystere) + 1;
    const evenement = boosterNoel(c, Math.random);
    c.aOuvrir.push({ titre: 'Île des Lutteurs : les cinq lutteurs battus', source: 'quetes', boosters: [{ type: 'recompense', cartes: [mystere], nouvelles: nouvelle ? [mystere] : [] }, ...(evenement ? [evenement] : [])] });
    // Retenu pour toujours : c'est une des deux conditions de la fin de Saint-Barth (Corentin, 22/12/2026, D2).
    if (c.traces) c.traces = noterFaitTraces(c.traces, FAIT_ILE);
  }
  const n = r.etat.battus.length, reste = rattrapagesRestants(r.etat, jour);
  const suite = estWeekend(jour) ? (reste ? `Encore ${reste} combat${reste > 1 ? 's' : ''} de rattrapage ce week-end.` : 'C’était ton dernier combat de rattrapage : nouvelle semaine lundi.') : 'Reviens demain : un autre lutteur t’attendra. Le week-end, trois combats de rattrapage.';
  let texte = !f.gagne ? `${nom} a gagné cette fois. ${suite}`
    : r.cadeau ? `${nom} est battu : +${r.pieces} pièces ! Les cinq lutteurs de la semaine sont battus : une carte mystère et un booster d’événement t’attendent à la boîte aux lettres de l’île. Nouveaux lutteurs lundi.`
    : `${nom} est battu : +${r.pieces} pièces ! ${n} riva${n > 1 ? 'ux' : 'l'} sur 5 cette semaine. ${suite}`;
  if (f.gagne) texte += objetRareCombat(c, jour, Math.random);
  // Le Carnet lit le combat en cours dans S : un gardien ou Malik laissé par un ancien combat BD passerait avant l'île.
  const avantS = { ile: S.fantomeIle, gardien: S.gardien, malik: S.malik }; S.fantomeIle = i; S.gardien = null; S.malik = false;
  try { texte = plus(texte, carnetFinCombat(carte, f.gagne, false)); } finally { S.fantomeIle = avantS.ile; S.gardien = avantS.gardien; S.malik = avantS.malik; }
  texte = plus(texte, gainsCommuns(f, { carte, nom, niveauBD, combatMonde: 'ileLutteurs' }, avant));
  sauver(c);
  return texte;
}

// ---------- Les champions des arènes de New York (Folkstyle) ----------
export function lancerAreneTapis(id: string): void {
  const d = defiArene(S.collection.tour, id);
  if (!d) return;
  const nom = championArene(id)?.nom ?? trouverLutteur(d.carte).nom;
  ouvrirCombatMondeTapis({ combat: 'arene', perso: d.champion, nom, niveau: niveauTapisDeBD(d.niveau), fin: (f) => finAreneTapis(id, d.carte, nom, d.niveau, f) });
}
function finAreneTapis(id: string, carte: string, nom: string, niveauBD: Niveau, f: FinTapis): string {
  const c = S.collection, avant = reperesLutteur(c), r = finArene(c.tour, id, f.gagne);
  c.tour = r.etat; c.dollars += r.pieces;
  if (r.carte) carteChampionGagnee(r.carte, r.pieces, r.toutes ? REGLES.tour.arenes.textes.suiteToutes : '');
  let texte = r.texte || nom;
  texte = plus(texte, gainsCommuns(f, { carte, nom, niveauBD, combatMonde: 'tour' }, avant));
  sauver(c);
  return texte;
}

// ---------- Les duels des missions des USA (Folkstyle) ----------
export function lancerDuelTapis(d: { id: string; carte: string; niveau: Niveau }, nom: string, perso: string): void {
  ouvrirCombatMondeTapis({ combat: 'duel', perso, nom, niveau: niveauTapisDeBD(d.niveau), fin: (f) => finDuelTapis(d.id, d.carte, nom, d.niveau, f) });
}
function finDuelTapis(id: string, carte: string, nom: string, niveauBD: Niveau, f: FinTapis): string {
  const c = S.collection, avant = reperesLutteur(c), T = REGLES.traces.combat;
  // Gagné : la mission avance au retour dans le monde ; perdu : on peut le retenter.
  if (f.gagne && c.traces) c.traces = noterFaitTraces(c.traces, faitDuel(id));
  gainsCommuns(f, { carte, nom, niveauBD, combatMonde: null }, avant);
  sauver(c);
  return `${nom} : « ${f.gagne ? T.duelGagne : T.duelPerdu} »`;
}
