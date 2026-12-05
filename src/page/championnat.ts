// Championnat par équipe entre joueurs (étape 4, choix de Corentin du 04/12/2026), sans affichage : utilisé
// par le jeu ET par le serveur (functions/src/championnat.ts), pour que les deux calculent la même chose.
//
// Événement programmé par l'administrateur : inscriptions [ouverture, finInscriptions[, puis un tour toutes les
// `dureeTour` minutes (une semaine par défaut). Chaque inscrit engage son équipe (5 lutteurs + coach). À chaque
// tour, deux équipes se rencontrent : chaque joueur joue ses 5 duels contre l'équipe de l'autre, jouée par
// l'ordinateur ; l'équipe qui gagne le plus de duels gagne le match (égalité : tombés, puis points ; tour pas
// joué : 0 duel gagné).
//   • Jusqu'à 7 équipes : tout le monde se rencontre (un match par tour), classement final.
//   • À partir de 8 : tableau à double élimination (tableau des perdants) : une équipe est éliminée à sa 2e
//     défaite, chacune joue donc au moins 2 matchs ; la finale oppose la dernière invaincue à la gagnante du
//     tableau des perdants.
// Blessures (championnat seulement) : un lutteur qui perd son duel à partir de sa 3e défaite peut se blesser
// (15 %, +10 % par défaite suivante) : −10 % de force pour son prochain duel. Chiffres : CHAMPIONNAT (config).

import {
  CHAMPIONNAT, CHAMPIONS, LUTTEURS, avecDeck, avecGrade, avecObjets, codeObjets, objetsDuCode, choixOrdinateur, creerCombat, creerHasard, jouerTour, trouverLutteur, verifierDeck,
  type DefLutteur, type IdAction,
} from '../moteur';
import { avecBonusEquipe, avecForce, bonusDeCartes } from './bonus-equipe';
import { ID_ADVERSE, ID_PERSONNAGE, defDepuisFiche } from './personnage';
import { pointsCombat } from './tournoi-noel';
import { rejouerCombat } from '../../functions/src/verif-guerre';

const C = CHAMPIONNAT;
const TAILLE = 5;

// ---------- Les équipes ----------

// Une carte engagée : son identifiant, son grade, ses étoiles, son deck ; la fiche pour la carte Personnage.
export interface CarteInscrite { id: string; gr: number; et: Record<string, number>; dk: string[]; pe?: unknown; ob?: string } // ob : objets de lutteur (codeObjets, 05/12/2026)
export interface EquipeInscrite { cartes: CarteInscrite[]; coach: CarteInscrite }

// La carte de base (sans grade) ; null si elle n'existe pas.
function base(c: CarteInscrite, cote: 'moi' | 'lui'): DefLutteur | null {
  if (c.id === ID_PERSONNAGE) return defDepuisFiche(c.pe, cote === 'moi' ? ID_PERSONNAGE : ID_ADVERSE, c.gr);
  if (c.id === ID_ADVERSE) return null;
  try { return trouverLutteur(c.id); } catch { return null; }
}

// La carte prête au combat : grade, étoiles, deck (sans bonus d'équipe ni blessure).
function carteJouee(c: CarteInscrite, cote: 'moi' | 'lui'): DefLutteur | null {
  const b = base(c, cote);
  return b && avecObjets(avecDeck(avecGrade(b, c.gr, c.et as Partial<Record<IdAction, number>>), c.dk as IdAction[]), objetsDuCode(c.ob));
}

// Vérifie une carte envoyée par le jeu ; la carte nettoyée, ou la raison du refus.
export function verifierCarte(x: unknown): CarteInscrite | string {
  if (!x || typeof x !== 'object') return 'Carte manquante.';
  const o = x as Record<string, unknown>;
  if (typeof o.id !== 'string' || o.id.length > 60) return 'Carte inconnue.';
  const gr = Number(o.gr);
  if (!Number.isInteger(gr) || gr < 1 || gr > 5) return 'Grade impossible.';
  const et: Record<string, number> = {};
  if (o.et && typeof o.et === 'object') {
    for (const [a, n] of Object.entries(o.et as Record<string, unknown>)) {
      if (!Number.isInteger(n) || (n as number) < 0 || (n as number) > 3) return 'Étoiles impossibles.';
      if ((n as number) > 0) et[a] = n as number;
    }
  }
  if (!Array.isArray(o.dk) || o.dk.some((a) => typeof a !== 'string')) return 'Deck manquant.';
  const ob = codeObjets(objetsDuCode(o.ob)); // objets de lutteur : seulement des objets connus
  const carte: CarteInscrite = { id: o.id, gr, et, dk: [...o.dk] as string[], ...(o.id === ID_PERSONNAGE ? { pe: o.pe } : {}), ...(ob ? { ob } : {}) };
  const b = base(carte, 'moi');
  if (!b) return `Carte inconnue (${o.id}) : remplace-la dans Mon équipe.`;
  const def = avecGrade(b, gr, et as Partial<Record<IdAction, number>>);
  if (verifierDeck(def, carte.dk as IdAction[])) return `Le deck de ${b.nom} n'est pas valide.`;
  return carte;
}

// Vérifie une équipe envoyée par le jeu : 5 lutteurs différents et un coach qui n'en fait pas partie.
export function verifierEquipe(x: unknown): EquipeInscrite | string {
  if (!x || typeof x !== 'object') return 'Équipe manquante.';
  const o = x as { cartes?: unknown; coach?: unknown };
  if (!Array.isArray(o.cartes) || o.cartes.length !== TAILLE) return `Il faut ${TAILLE} lutteurs dans ton équipe.`;
  const cartes: CarteInscrite[] = [];
  for (const c of [...o.cartes, o.coach]) {
    const v = verifierCarte(c);
    if (typeof v === 'string') return v;
    cartes.push(v);
  }
  if (new Set(cartes.map((c) => c.id)).size !== cartes.length) return 'Chaque carte ne peut servir qu\'une fois (le coach compris).';
  return { cartes: cartes.slice(0, TAILLE), coach: cartes[TAILLE] };
}

// Les 5 lutteurs d'une équipe tels qu'ils combattent : bonus d'équipe (6 cartes, force) et blessures
// (indices des cartes blessées : −10 % de force). null si une carte n'est pas valide.
export function defsEquipe(eq: EquipeInscrite, cote: 'moi' | 'lui', blesses: number[] = []): DefLutteur[] | null {
  const toutes = [...eq.cartes, eq.coach].map((c) => ({ c, def: carteJouee(c, cote) }));
  if (toutes.some((t) => !t.def)) return null;
  const bonus = bonusDeCartes(toutes.map((t) => ({ id: t.c.id, def: t.def! }))).total;
  return toutes.slice(0, TAILLE).map((t, i) => {
    const d = avecBonusEquipe(t.def!, bonus);
    return blesses.includes(i) ? avecForce(d, C.blessure.force) : d;
  });
}

// Remplace la carte n° `index` (un changement). Le coach ne peut pas être remplacé ici.
export function remplacer(eq: EquipeInscrite, index: number, carte: CarteInscrite): EquipeInscrite | string {
  if (!Number.isInteger(index) || index < 0 || index >= TAILLE) return 'Place inconnue.';
  if ([...eq.cartes, eq.coach].some((c, i) => i !== index && c.id === carte.id)) return 'Cette carte est déjà dans ton équipe.';
  const cartes = [...eq.cartes];
  cartes[index] = carte;
  return { ...eq, cartes };
}

// ---------- Le calendrier ----------

export interface Score { duels: number; tombes: number; points: number; gagnes: boolean[] } // gagnes : chaque duel
export interface TourChamp {
  graine: number;
  matchs: [string, string | null][]; // uids ; null : équipe exemptée ce tour (qualifiée sans jouer)
  finale?: boolean;
  equipes: Record<string, EquipeInscrite>; // figées au début du tour
  blesses: Record<string, number[]>; // cartes blessées pendant ce tour (indices)
  scores?: Record<string, Score>; // à la clôture du tour
  gagnants?: string[]; // vainqueur de chaque match, à la clôture
}
export interface EquipeTiree { uid: string; nom: string }
export interface LigneClassement { uid: string; nom: string; place: number; victoires: number; duels: number; tombes: number; points: number; classe?: number }
// Classement des meilleurs coachs : victoires en combat classé en ligne avec le coach, pendant la D1.
export interface LigneCoach { uid: string; nom: string; place: number; classe: number }
export interface Championnat {
  id: string;
  titre: string;
  ouverture: string; // dates ISO
  finInscriptions: string;
  dureeTour: number; // minutes
  arrete?: boolean;
  nbInscrits: number;
  tirage?: { graine: number; equipes: EquipeTiree[] };
  tours?: TourChamp[];
  defaites?: Record<string, Record<string, number>>; // uid → carte → défaites dans le championnat
  classement?: LigneClassement[];
  coachs?: LigneCoach[];
}

export type Phase = { phase: 'avant' | 'inscriptions' | 'fini' } | { phase: 'tour'; tour: number };

const ms = (iso: string) => new Date(iso).getTime();
export const debutTour = (c: Pick<Championnat, 'finInscriptions' | 'dureeTour'>, r: number) =>
  new Date(ms(c.finInscriptions) + r * c.dureeTour * 60_000).toISOString();
export const finTour = (c: Pick<Championnat, 'finInscriptions' | 'dureeTour'>, r: number) => debutTour(c, r + 1);

// Nombre de tours dont la fin est passée (le serveur les clôt dans l'ordre).
export function toursEchus(c: Pick<Championnat, 'finInscriptions' | 'dureeTour'>, maintenant: Date): number {
  const t = maintenant.getTime() - ms(c.finInscriptions);
  return t < 0 ? 0 : Math.floor(t / (c.dureeTour * 60_000));
}

export function phaseChampionnat(c: Championnat, maintenant: Date): Phase {
  const m = maintenant.toISOString();
  if (c.arrete || c.classement) return { phase: 'fini' };
  if (m < c.ouverture) return { phase: 'avant' };
  if (m < c.finInscriptions) return { phase: 'inscriptions' };
  return { phase: 'tour', tour: (c.tours?.length ?? 1) - 1 };
}

export function verifierCalendrier(o: { titre?: unknown; ouverture?: unknown; finInscriptions?: unknown; dureeTour?: unknown }): string | null {
  if (typeof o.titre !== 'string' || !o.titre.trim() || o.titre.length > 60) return 'Titre manquant (60 caractères au plus).';
  for (const d of [o.ouverture, o.finInscriptions]) if (typeof d !== 'string' || isNaN(Date.parse(d))) return 'Date impossible.';
  if (!(Date.parse(o.ouverture as string) < Date.parse(o.finInscriptions as string))) return 'Les inscriptions doivent finir après l\'ouverture.';
  const d = Number(o.dureeTour);
  if (!Number.isInteger(d) || d < 1 || d > 60 * 24 * 31) return 'Durée d\'un tour impossible (1 minute à 31 jours).';
  return null;
}

// ---------- Le tirage et les rencontres ----------

export const formatDe = (n: number): 'toutes' | 'tableau' => (n <= C.toutesRencontresJusqua ? 'toutes' : 'tableau');

// Ordre des équipes tiré au hasard (par le serveur, à la fin des inscriptions).
export function tirer(inscrits: EquipeTiree[], graine: number): EquipeTiree[] {
  const h = creerHasard(graine);
  const e = [...inscrits].slice(0, C.maximum);
  for (let i = e.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [e[i], e[j]] = [e[j], e[i]];
  }
  return e;
}

// « Tout le monde se rencontre » (méthode du cercle) : nombre de tours, et les matchs du tour r (indices).
export const nbToursToutes = (n: number) => (n < 2 ? 0 : n % 2 ? n : n - 1);
export function rondeToutes(n: number, r: number): [number, number | null][] {
  const m = n % 2 ? n + 1 : n;
  const autres = Array.from({ length: m - 1 }, (_, i) => i + 1);
  const k = r % (m - 1);
  const tour = [0, ...autres.slice(autres.length - k), ...autres.slice(0, autres.length - k)];
  const matchs: [number, number | null][] = [];
  for (let i = 0; i < m / 2; i++) {
    const a = tour[i], b = tour[m - 1 - i];
    if (a >= n) matchs.push([b, null]);
    else if (b >= n) matchs.push([a, null]);
    else matchs.push([a, b]);
  }
  return matchs;
}

// Défaites (matchs perdus) et exemptions de chaque équipe, d'après les tours clos.
function bilan(tours: TourChamp[]) {
  const defaites = new Map<string, number>(), exempte = new Map<string, number>(), dernier = new Map<string, number>();
  tours.forEach((t, r) => t.matchs.forEach(([a, b], i) => {
    if (b === null) { exempte.set(a, (exempte.get(a) ?? 0) + 1); return; }
    const g = t.gagnants?.[i];
    if (!g) return;
    const p = g === a ? b : a;
    defaites.set(p, (defaites.get(p) ?? 0) + 1);
    dernier.set(a, r); dernier.set(b, r);
  }));
  return { defaites, exempte, dernier };
}

const dejaVus = (tours: TourChamp[], a: string, b: string) => tours.some((t) => t.matchs.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));

// Apparie un groupe d'équipes (dans l'ordre du tirage) en évitant les revanches quand c'est possible ;
// nombre impair : celle qui a été le moins exemptée (la dernière à égalité) est exemptée.
function apparier(groupe: string[], tours: TourChamp[], exempte: Map<string, number>): [string, string | null][] {
  const reste = [...groupe];
  let exemptee: string | null = null;
  if (reste.length % 2) {
    let k = reste.length - 1;
    for (let i = reste.length - 1; i >= 0; i--) if ((exempte.get(reste[i]) ?? 0) < (exempte.get(reste[k]) ?? 0)) k = i;
    exemptee = reste.splice(k, 1)[0];
  }
  const matchs: [string, string | null][] = [];
  while (reste.length) {
    const a = reste.shift()!;
    const j = Math.max(0, reste.findIndex((b) => !dejaVus(tours, a, b)));
    matchs.push([a, reste.splice(j, 1)[0]]);
  }
  if (exemptee) matchs.push([exemptee, null]);
  return matchs;
}

// Les matchs du prochain tour (tours : ceux déjà clos) ; null : le championnat est fini.
export function prochainTour(equipes: string[], tours: TourChamp[]): { matchs: [string, string | null][]; finale?: boolean } | null {
  const n = equipes.length;
  if (n < C.minimum) return null;
  if (formatDe(n) === 'toutes') {
    const r = tours.length;
    if (r >= nbToursToutes(n)) return null;
    return { matchs: rondeToutes(n, r).map(([a, b]) => [equipes[a], b === null ? null : equipes[b]]) };
  }
  if (tours.some((t) => t.finale)) return null;
  const { defaites, exempte } = bilan(tours);
  const invaincues = equipes.filter((u) => !defaites.get(u));
  const perdants = equipes.filter((u) => defaites.get(u) === 1);
  if (invaincues.length + perdants.length <= 1) return null;
  if (invaincues.length === 1 && perdants.length === 1) return { matchs: [[invaincues[0], perdants[0]]], finale: true };
  // Une invaincue seule attend (exemptée) que le tableau des perdants désigne son adversaire.
  const haut: [string, string | null][] = invaincues.length === 1 ? [[invaincues[0], null]] : apparier(invaincues, tours, exempte);
  const bas: [string, string | null][] = perdants.length === 1 && invaincues.length > 1 ? [[perdants[0], null]] : apparier(perdants, tours, exempte);
  return { matchs: [...haut, ...bas] };
}

// Nom du tour, d'après le nombre d'équipes encore invaincues.
export function nomTour(equipes: string[], tours: TourChamp[], r: number): string {
  if (formatDe(equipes.length) === 'toutes') return `Journée ${r + 1} sur ${nbToursToutes(equipes.length)}`;
  const t = tours[r];
  if (t?.finale) return 'Finale';
  const { defaites } = bilan(tours.slice(0, r));
  const n = equipes.filter((u) => !defaites.get(u)).length;
  if (n > 16) return '1/16 de finale';
  if (n > 8) return '1/8 de finale';
  if (n > 4) return '1/4 de finale';
  if (n > 2) return '1/2 finale';
  if (n === 2) return 'Finale du tableau principal';
  return 'Tableau des perdants';
}

// ---------- Les matchs ----------

// Numéro de hasard du duel i du joueur `cote` (0 : première équipe du match) dans le match m du tour.
export const graineDuel = (t: Pick<TourChamp, 'graine'>, m: number, cote: 0 | 1, i: number) => t.graine * 97 + m * 10 + cote * TAILLE + i + 1;

export type Rapport = { h: unknown; f?: unknown }[];

// Le score d'un joueur, rejoué depuis ses choix (rapports[i] : ses choix au duel i). Un duel sans choix
// valides (pas joué, abandon) est perdu, sans points.
export function scoreJoueur(mes: DefLutteur[], leurs: DefLutteur[], graine: (i: number) => number, rapports: (Rapport | null | undefined)[]): Score {
  const s: Score = { duels: 0, tombes: 0, points: 0, gagnes: [] };
  for (let i = 0; i < TAILLE; i++) {
    const e = rapports[i] ? rejouerCombat(mes[i], leurs[i], graine(i), C.niveau, rapports[i]) : null;
    const g = e?.vainqueur === 0;
    s.gagnes.push(g);
    if (g) s.duels++;
    if (g && e?.finPar === 'tombe') s.tombes++;
    if (e) s.points += pointsCombat(e, 0);
  }
  return s;
}

// ---------- Équipes de l'ordinateur (« compléter avec ordi », administrateur, 04/12/2026) ----------

export const PREFIXE_ORDI = 'ordi-';
export const estOrdi = (uid: string) => uid.startsWith(PREFIXE_ORDI);
export type NiveauOrdi = 'facile' | 'moyen' | 'fort';
export const NIVEAUX_ORDI: Record<NiveauOrdi, string> = { facile: 'Facile (série de base, communes)', moyen: 'Moyen (rares et épiques)', fort: 'Fort (légendaires et Champions du Monde)' };
const VILLES = ['Lyon', 'Marseille', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Dijon', 'Grenoble',
  'Angers', 'Brest', 'Tours', 'Metz', 'Rouen', 'Caen', 'Nancy', 'Pau', 'Limoges', 'Amiens', 'Besançon', 'Perpignan'];
export const nomOrdi = (k: number) => `🤖 ${VILLES[k % VILLES.length]}${k >= VILLES.length ? ` ${Math.floor(k / VILLES.length) + 1}` : ''}`;

// L'équipe d'une équipe ordi : 6 cartes différentes (5 + coach) du niveau choisi, grade 1, deck de départ.
export function equipeOrdi(niveau: NiveauOrdi, graine: number): EquipeInscrite {
  const filtre = niveau === 'facile' ? (l: DefLutteur) => l.rarete === 'commune'
    : niveau === 'moyen' ? (l: DefLutteur) => l.rarete === 'rare' || l.rarete === 'epique'
    : (l: DefLutteur) => l.rarete === 'legendaire';
  let pool = [...LUTTEURS.filter(filtre), ...(niveau === 'fort' ? CHAMPIONS : [])];
  if (pool.length < TAILLE + 1) pool = [...LUTTEURS];
  const h = creerHasard(graine);
  const pris: DefLutteur[] = [];
  while (pris.length < TAILLE + 1) pris.push(pool.splice(Math.floor(h() * pool.length), 1)[0]);
  const carte = (d: DefLutteur): CarteInscrite => ({ id: d.id, gr: 1, et: {}, dk: [...d.actions] });
  return { cartes: pris.slice(0, TAILLE).map(carte), coach: carte(pris[TAILLE]) };
}

// Les 5 duels d'une équipe ordi, joués ordinateur contre ordinateur (même niveau que l'ordinateur adverse).
export function scoreOrdi(mes: DefLutteur[], leurs: DefLutteur[], graine: (i: number) => number): Score {
  const s: Score = { duels: 0, tombes: 0, points: 0, gagnes: [] };
  for (let i = 0; i < TAILLE; i++) {
    const h = creerHasard(graine(i));
    let e = creerCombat(mes[i], leurs[i]);
    for (let n = 0; !e.termine && n < 500; n++) e = jouerTour(e, choixOrdinateur(e, 0, h, C.niveau), choixOrdinateur(e, 1, h, C.niveau), h);
    const g = e.vainqueur === 0;
    s.gagnes.push(g);
    if (g) s.duels++;
    if (g && e.finPar === 'tombe') s.tombes++;
    s.points += pointsCombat(e, 0);
  }
  return s;
}

// Place qui donne la récompense : les équipes ordi ne prennent jamais de récompense (la suivante passe devant).
export function placeRecompense(classement: LigneClassement[], uid: string): number | null {
  const humains = classement.filter((l) => !estOrdi(l.uid));
  const i = humains.findIndex((l) => l.uid === uid);
  return i < 0 ? null : i + 1;
}

export const scoreVide = (): Score => ({ duels: 0, tombes: 0, points: 0, gagnes: Array(TAILLE).fill(false) });

// Vainqueur du match : plus de duels gagnés, puis de tombés, puis de points ; égalité parfaite : tirage au sort.
export function vainqueur(a: Score, b: Score, graine: number): 0 | 1 {
  const d = a.duels - b.duels || a.tombes - b.tombes || a.points - b.points;
  if (d) return d > 0 ? 0 : 1;
  return creerHasard(graine)() < 0.5 ? 0 : 1;
}

// ---------- Blessures ----------

// Chance de se blesser en perdant son duel, d'après le nombre de défaites du lutteur (celle-ci comprise).
export const chanceBlessure = (defaites: number) =>
  (defaites < C.blessure.desDefaites ? 0 : Math.min(1, C.blessure.chance + (defaites - C.blessure.desDefaites) * C.blessure.parDefaite));

// ---------- Clôture d'un tour ----------

// Clôt le tour r (scores de chaque équipe, vainqueurs, défaites des lutteurs, blessures du tour suivant).
// rapports(uid) : les choix de ce joueur pour ce tour. Modifie c (tours[r], defaites) ; renvoie les blessures
// tirées pour le tour suivant (uid → indices des cartes).
export function clore(c: Championnat, r: number, rapports: (uid: string) => (Rapport | null | undefined)[]): Record<string, number[]> {
  const t = c.tours![r];
  const h = creerHasard(t.graine * 7 + 3);
  t.scores = {};
  t.gagnants = [];
  c.defaites ??= {};
  const blesses: Record<string, number[]> = {};
  t.matchs.forEach(([a, b], m) => {
    if (b === null) { t.gagnants!.push(a); return; }
    const sc = (moi: string, lui: string, cote: 0 | 1) => {
      const mes = defsEquipe(t.equipes[moi], 'moi', t.blesses[moi]);
      const leurs = defsEquipe(t.equipes[lui], 'lui', t.blesses[lui]);
      if (!mes || !leurs) return scoreVide();
      return estOrdi(moi) ? scoreOrdi(mes, leurs, (i) => graineDuel(t, m, cote, i)) : scoreJoueur(mes, leurs, (i) => graineDuel(t, m, cote, i), rapports(moi));
    };
    const sa = sc(a, b, 0), sb = sc(b, a, 1);
    t.scores![a] = sa; t.scores![b] = sb;
    t.gagnants!.push(vainqueur(sa, sb, graineDuel(t, m, 0, 0)) === 0 ? a : b);
    // Défaites des lutteurs (par carte, sur tout le championnat) et blessures.
    for (const [uid, s] of [[a, sa], [b, sb]] as [string, Score][]) {
      const d = (c.defaites![uid] ??= {});
      t.equipes[uid].cartes.forEach((carte, i) => {
        if (s.gagnes[i]) return;
        d[carte.id] = (d[carte.id] ?? 0) + 1;
        if (h() < chanceBlessure(d[carte.id])) (blesses[uid] ??= []).push(i);
      });
    }
  });
  return blesses;
}

// Une blessure suit la carte : si elle a été remplacée entre deux tours, la nouvelle n'est pas blessée.
export function blessesSuivants(avant: EquipeInscrite, apres: EquipeInscrite, blesses: number[]): number[] {
  return blesses.filter((i) => avant.cartes[i]?.id === apres.cartes[i]?.id);
}

// ---------- Classement et récompenses ----------

// classe : victoires en classé du coach de chaque équipe (uid → nombre), 2e critère après les matchs gagnés.
export function classer(c: Championnat, classe: Record<string, number> = {}): LigneClassement[] {
  const equipes = c.tirage?.equipes ?? [];
  const tours = c.tours ?? [];
  const tot = new Map(equipes.map((e) => [e.uid, { victoires: 0, duels: 0, tombes: 0, points: 0 }]));
  for (const t of tours) {
    t.matchs.forEach(([, b], i) => { if (b !== null && t.gagnants?.[i]) tot.get(t.gagnants[i])!.victoires++; });
    for (const [uid, s] of Object.entries(t.scores ?? {})) {
      const x = tot.get(uid);
      if (x) { x.duels += s.duels; x.tombes += s.tombes; x.points += s.points; }
    }
  }
  const lignes = equipes.map((e) => ({ uid: e.uid, nom: e.nom, place: 0, ...tot.get(e.uid)!, classe: classe[e.uid] ?? 0 }));
  const departage = (a: LigneClassement, b: LigneClassement) => (b.classe ?? 0) - (a.classe ?? 0) || b.duels - a.duels || b.tombes - a.tombes || b.points - a.points;
  if (formatDe(equipes.length) === 'toutes') {
    lignes.sort((a, b) => b.victoires - a.victoires || departage(a, b));
  } else {
    // Tableau : finale (1er, 2e), puis les éliminées dans l'ordre inverse de leur élimination.
    const { dernier } = bilan(tours);
    const f = tours.findIndex((t) => t.finale);
    const rang = (u: string) => {
      if (f >= 0 && tours[f].gagnants?.[0]) return u === tours[f].gagnants[0] ? 1e6 : tours[f].matchs[0].includes(u) ? 1e6 - 1 : dernier.get(u) ?? -1;
      return dernier.get(u) ?? -1;
    };
    lignes.sort((a, b) => rang(b.uid) - rang(a.uid) || b.victoires - a.victoires || departage(a, b));
  }
  lignes.forEach((l, i) => (l.place = i + 1));
  return lignes;
}

// Les meilleurs coachs (équipes inscrites, au moins une victoire) : victoires en classé, puis place de l'équipe.
export function classerCoachs(lignes: LigneClassement[]): LigneCoach[] {
  return lignes.filter((l) => (l.classe ?? 0) > 0).sort((a, b) => (b.classe ?? 0) - (a.classe ?? 0) || a.place - b.place)
    .map((l, i) => ({ uid: l.uid, nom: l.nom, place: i + 1, classe: l.classe ?? 0 }));
}
export const recompenseCoach = (place: number | null): RecompenseChampionnat | null => (place && C.coachs[place] ? { ...C.coachs[place] } : null);

export interface RecompenseChampionnat { epiques?: number; rares?: number; pieces?: number }
export const recompensePlace = (place: number): RecompenseChampionnat => ({ ...(C.places[place] ?? C.participation) });

export function texteRecompense(r: RecompenseChampionnat): string {
  const m: string[] = [];
  if (r.epiques) m.push(`${r.epiques} booster${r.epiques > 1 ? 's' : ''} épique${r.epiques > 1 ? 's' : ''}`);
  if (r.rares) m.push(`${r.rares} booster${r.rares > 1 ? 's' : ''} rare${r.rares > 1 ? 's' : ''}`);
  if (r.pieces) m.push(`${r.pieces} pièces`);
  return m.join(' + ');
}

export const idCreditChampionnat = (id: string) => `championnat-${id}`;

// Une équipe encore en course (pas éliminée) : son équipe reste verrouillée.
export function enCourse(c: Championnat, uid: string): boolean {
  if (c.arrete || c.classement) return false;
  if (!c.tirage) return true;
  if (!c.tirage.equipes.some((e) => e.uid === uid)) return false;
  if (formatDe(c.tirage.equipes.length) === 'toutes') return true;
  return (bilan(c.tours ?? []).defaites.get(uid) ?? 0) < 2;
}
