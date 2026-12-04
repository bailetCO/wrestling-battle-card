// Tournoi de Noël (03/12/2026, choix de Corentin), sans affichage : utilisé par le jeu ET par le serveur
// (functions/src/tournoi-noel.ts), pour que les deux calculent exactement la même chose.
//
// Calendrier (fixé par l'administrateur) : inscriptions [ouverture, finInscriptions[, combats
// [finInscriptions, finCombats[, puis résultats et récompenses. Chaque joueur inscrit sa carte Personnage
// (fiche + grade, figés à l'inscription). À la fin des inscriptions, le serveur tire l'ordre du tableau et le
// numéro de hasard : le tableau (double tableau du tournoi individuel) est le même pour tous. Chacun y joue SA
// route : ses combats contre les cartes des autres (jouées par l'ordinateur) ; les combats entre deux autres
// lutteurs sont simulés. Le serveur rejoue chaque combat du joueur à partir de ses seuls choix.

import { CHAMPIONS, TOURNOI_NOEL, creerHasard, type DefLutteur, type EtatCombat, type RecompenseTournoi } from '../moteur';
import { avancerI, creerIndividuel, enregistrerI, finieI, placesI, type Individuel } from './tournoi';
import { defDepuisFiche } from './personnage';
import { rejouerCombat } from '../../functions/src/verif-guerre';

const TN = TOURNOI_NOEL;

export interface Inscrit { uid: string; nom: string; fiche: unknown; grade: number }
export interface TableauNoel { graine: number; entrants: Inscrit[]; completes: string[] } // completes : Champions du Monde
// tombes et periodes : critères ajoutés le 03/12/2026 (absents des anciens résultats : 0).
export interface ResultatNoel { uid: string; nom: string; place: number; points: number; tours: number; tombes?: number; periodes?: number }
export interface TournoiNoel {
  id: string;
  titre: string;
  ouverture: string; // dates ISO
  finInscriptions: string;
  finCombats: string;
  arrete?: boolean;
  nbInscrits: number;
  tableau?: TableauNoel;
  resultats?: ResultatNoel[];
}
export type PhaseNoel = 'avant' | 'inscriptions' | 'combats' | 'fini';
export type Rapport = { h: unknown; f?: unknown }[];

export function phaseNoel(t: Pick<TournoiNoel, 'ouverture' | 'finInscriptions' | 'finCombats' | 'arrete'>, maintenant: Date): PhaseNoel {
  const m = maintenant.toISOString();
  if (t.arrete || m >= t.finCombats) return 'fini';
  if (m >= t.finInscriptions) return 'combats';
  if (m >= t.ouverture) return 'inscriptions';
  return 'avant';
}

// Vérifie le calendrier demandé par l'administrateur ; renvoie un message d'erreur ou null.
export function verifierCalendrier(o: { titre?: unknown; ouverture?: unknown; finInscriptions?: unknown; finCombats?: unknown }): string | null {
  if (typeof o.titre !== 'string' || !o.titre.trim() || o.titre.length > 60) return 'Titre : 1 à 60 caractères.';
  const d = [o.ouverture, o.finInscriptions, o.finCombats].map((x) => (typeof x === 'string' ? new Date(x) : new Date(NaN)));
  if (d.some((x) => Number.isNaN(x.getTime()))) return 'Dates invalides.';
  if (!(d[0] < d[1] && d[1] < d[2])) return 'Les dates doivent se suivre : ouverture, fin des inscriptions, fin des combats.';
  if (d[2].getTime() - d[0].getTime() > 14 * 86_400_000) return 'Un tournoi dure au plus 14 jours.';
  return null;
}

export const idEntrant = (i: number) => `tn-${i}`;
// Tous les lutteurs du tableau, dans l'ordre du tirage : les inscrits, puis les Champions du Monde ajoutés.
export const idsTirage = (tab: TableauNoel) => [...tab.entrants.map((_, i) => idEntrant(i)), ...tab.completes];

// Tirage du tableau (par le serveur, à la fin des inscriptions) : ordre des inscrits au hasard, complété par
// des Champions du Monde s'il en manque.
export function tirerTableau(inscrits: Inscrit[], graine: number): TableauNoel {
  const h = creerHasard(graine);
  const entrants = [...inscrits].slice(0, TN.maximum);
  for (let i = entrants.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [entrants[i], entrants[j]] = [entrants[j], entrants[i]];
  }
  const pool = CHAMPIONS.map((c) => c.id);
  const completes: string[] = [];
  while (entrants.length + completes.length < TN.minimum && pool.length) completes.push(pool.splice(Math.floor(h() * pool.length), 1)[0]);
  return { graine, entrants, completes };
}

// La carte de chaque lutteur du tableau (fiches figées à l'inscription) ; null si une fiche est illisible.
export function cartesTableau(tab: TableauNoel): Map<string, DefLutteur> | null {
  const m = new Map<string, DefLutteur>();
  for (const [i, e] of tab.entrants.entries()) {
    const d = defDepuisFiche(e.fiche, idEntrant(i), e.grade);
    if (!d) return null;
    m.set(d.id, d);
  }
  for (const id of tab.completes) {
    const c = CHAMPIONS.find((x) => x.id === id);
    if (!c) return null;
    m.set(id, c);
  }
  return m;
}

// Numéro de hasard du combat k du tableau (le même que pour les combats simulés).
export const graineCombat = (tab: TableauNoel, k: number) => tab.graine * 31 + k + 1;

// Rejeu d'un combat perdu (contrôle JARVIS du 03/12/2026, point 1) : le serveur note le début de chaque combat
// (action « commencer »). Un 2e « commencer » du même combat sans rapport = le combat compte perdu (abandon) ;
// un rapport n'est accepté que pour un combat commencé. Ainsi, fermer le jeu ou vider le téléphone ne permet plus
// de rejouer un combat mal parti.
export type DecisionCommencer = 'commencer' | 'perdu' | 'deja-joue' | 'pas-ton-tour';
export function decisionCommencer(prochain: number | null, k: number, rapports: Record<string, unknown>, commences: Record<string, string>): DecisionCommencer {
  if (String(k) in rapports) return 'deja-joue';
  if (prochain !== k) return 'pas-ton-tour';
  return String(k) in commences ? 'perdu' : 'commencer';
}
export const rapportAccepte = (k: number, commences: Record<string, string>) => String(k) in commences;

// Points marqués par un lutteur sur tout le combat : chaque période gagnée est notée dans le journal avec son
// score ; la dernière période (finie par tombé ou supériorité) ne l'est pas toujours : son score est le score en cours.
export function pointsCombat(e: EtatCombat, joueur: 0 | 1 = 0): number {
  let total = 0, notees = 0;
  for (const l of e.journal) {
    const m = l.match(/^Période (\d+) gagnée par .* : (\d+) - (\d+)\.$/);
    if (m) { total += Number(joueur === 0 ? m[2] : m[3]); notees = Math.max(notees, Number(m[1])); }
  }
  if (notees < e.periode) total += e.joueurs[joueur].score;
  return total;
}

export interface CombatJoue { k: number; gagne: boolean; points: number; tours: number; tombe: boolean; periodes: number }
export interface Route {
  t: Individuel; // le tableau vu par ce joueur (indice 0 : lui)
  prochain: number | null; // son prochain combat (null : route finie)
  combats: CombatJoue[];
  points: number;
  tours: number;
  tombes: number; // combats gagnés par tombé
  periodes: number; // périodes jouées (un abandon compte 3)
  place: number | null; // sa place, une fois tous ses combats joués
}

// La route d'un joueur, rejouée depuis ses choix (rapports[k] : ses choix au combat k). Un combat dont les choix
// sont impossibles ou inachevés (abandon, page rechargée) compte comme perdu, sans points ni tours.
// null : joueur absent du tableau, ou fiche illisible.
export function routeNoel(tab: TableauNoel, uid: string, rapports: Record<string, Rapport | null | undefined>): Route | null {
  const i = tab.entrants.findIndex((e) => e.uid === uid);
  const cartes = cartesTableau(tab);
  if (i < 0 || !cartes) return null;
  const t = creerIndividuel(idEntrant(i), 0, tab.graine, { tirage: idsTirage(tab), niveaux: TN.niveau, nom: 'Tournoi de Noël' });
  const def = (j: number) => cartes.get(t.lutteurs[j])!;
  const combats: CombatJoue[] = [];
  let prochain: number | null = null;
  for (let k = avancerI(t, def, TN.niveau); k !== null; k = avancerI(t, def, TN.niveau)) {
    if (!(String(k) in rapports)) { prochain = k; break; }
    const m = t.matchs[k];
    const lui = m.a === 0 ? m.b! : m.a!;
    const e = rejouerCombat(def(0), def(lui), graineCombat(tab, k), TN.niveau, rapports[String(k)]);
    const gagne = e?.vainqueur === 0;
    const detail = !e ? 'par abandon' : e.finPar === 'tombe' ? 'par tombé'
      : `${Math.max(e.joueurs[0].periodesGagnees, e.joueurs[1].periodesGagnees)} périodes à ${Math.min(e.joueurs[0].periodesGagnees, e.joueurs[1].periodesGagnees)}`;
    enregistrerI(t, k, gagne ? 0 : lui, detail);
    combats.push({ k, gagne, points: e ? pointsCombat(e, 0) : 0, tours: e ? e.tourGlobal : 0, tombe: gagne && e?.finPar === 'tombe', periodes: e ? e.periode : 3 });
  }
  const fini = prochain === null && finieI(t);
  return {
    t, prochain, combats,
    points: combats.reduce((s, c) => s + c.points, 0),
    tours: combats.reduce((s, c) => s + c.tours, 0),
    tombes: combats.filter((c) => c.tombe).length,
    periodes: combats.reduce((s, c) => s + c.periodes, 0),
    place: fini ? placesI(t).get(0) ?? null : null,
  };
}

// Classement « Résultat du Tournoi » (Corentin, 03/12/2026) : place au tournoi, puis tombés (plus = mieux), puis points
// marqués (plus = mieux), puis périodes jouées (moins = mieux : ses combats finis vite), puis tours de combat.
export const classerNoel = (r: ResultatNoel[]) =>
  [...r].sort((a, b) => a.place - b.place || (b.tombes ?? 0) - (a.tombes ?? 0) || b.points - a.points
    || (a.periodes ?? 0) - (b.periodes ?? 0) || a.tours - b.tours);

// Nombre de joueurs récompensés : le premier quart des inscrits, arrondi au-dessus.
export const premierQuart = (inscrits: number) => Math.ceil(Math.max(0, inscrits) / 4);

// Récompense du joueur classé au rang `rang` (1 = premier du classement), participation comprise.
export function recompenseNoel(rang: number, inscrits: number): RecompenseTournoi {
  const r: RecompenseTournoi = { ...TN.participation };
  if (rang >= 1 && rang <= premierQuart(inscrits)) {
    const p = TN.places[rang] ?? TN.premierQuart;
    for (const [cle, v] of Object.entries(p) as [keyof RecompenseTournoi, number][]) r[cle] = (r[cle] ?? 0) + v;
  }
  return r;
}

// La récompense en mots (bannière, écran du tournoi).
export function texteRecompense(r: RecompenseTournoi): string {
  const p = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;
  const morceaux: string[] = [];
  const noel = r.cartesNoel ?? 0;
  if (noel >= 3) morceaux.push(noel === 3 ? 'un booster de Noël' : `un booster de Noël + ${p(noel - 3, 'carte Noël', 'cartes Noël')}`);
  else if (noel) morceaux.push(p(noel, 'carte Noël', 'cartes Noël'));
  if (r.stylesNoel) morceaux.push(p(r.stylesNoel, 'style Noël', 'styles Noël'));
  if (r.pieces) morceaux.push(`${r.pieces} pièces`);
  if (r.epiques) morceaux.push(p(r.epiques, 'booster épique', 'boosters épiques'));
  return morceaux.join(' + ');
}

export const idCreditNoel = (id: string) => `tournoi-${id}`;

// Ce que le joueur a à faire (pastille de l'accueil) ; null s'il n'a rien à faire.
export type ActionNoel = 'inscription' | 'combat' | 'recompense' | null;
export function actionNoel(phase: PhaseNoel, moi: { inscrit: boolean; fini: boolean; recompense: boolean; recupere: boolean }): ActionNoel {
  if (phase === 'inscriptions') return moi.inscrit ? null : 'inscription';
  if (phase === 'combats') return moi.inscrit && !moi.fini ? 'combat' : null;
  if (phase === 'fini') return moi.recompense && !moi.recupere ? 'recompense' : null;
  return null;
}

// Temps restant, en clair (« 2 j 5 h », « 3 h 12 min », « 8 min »).
export function decompte(fin: string, maintenant: Date): string {
  const ms = Math.max(0, new Date(fin).getTime() - maintenant.getTime());
  const min = Math.floor(ms / 60_000), h = Math.floor(min / 60), j = Math.floor(h / 24);
  if (j) return `${j} j ${h % 24} h`;
  if (h) return `${h} h ${String(min % 60).padStart(2, '0')} min`;
  return `${Math.max(1, min)} min`;
}
