// Combat entre amis en ligne : le protocole, sans affichage.
//
// Principe : chaque joueur publie dans la salle un petit « état » (sa présence) qui
// décrit tout ce qu'il a fait : son lutteur, son deck, ses choix tour par tour.
// Les deux téléphones rejouent le combat avec le même moteur et le même hasard
// (même numéro de combat), donc ils obtiennent exactement le même résultat.
//
// Un tour sans triche possible :
//   1. chacun choisit en secret et publie seulement une empreinte de son choix ;
//   2. quand les deux empreintes sont là, chacun dévoile son choix (l'empreinte
//      prouve qu'il n'a pas changé d'avis après avoir vu celui de l'autre) ;
//   3. initiative : celui qui ne l'a pas publie 2 actions possibles (dont la vraie),
//      celui qui l'a choisit son action définitive, puis l'autre se dévoile ;
//   4. pile ou face : le lutteur menacé annonce sur son téléphone.
// Tout l'historique est dans la présence : après un rechargement, le combat reprend.

import { pseudoAffichable } from '../../functions/src/clans-regles';
import {
  ACTIONS, ID_LUTTEUR_TEST, NIVEAUX, REGLES, choixOrdinateur, sequenceOrdinateur, TAILLE_SEQUENCE, apercuInitiative, avecDeck, avecGrade, avecObjets, objetsDuCode, chanceFortAuto, combatAuto, creerCombat, creerHasard, jouerSequence, jouerTour, trouverLutteur,
  type Choix, type EtatCombat, type Face, type IdAction, type Joueur, type NiveauCarte,
} from '../moteur';
import mqtt from 'mqtt';
import { ID_ADVERSE, ID_PERSONNAGE, defDepuisFiche, enregistrerAdverse, type FichePerso } from './personnage';
import { appliquerPhoto } from './photos-cartes';
import { HasardRejouable, type TourJoue } from './partie';

// ---------- Transport : la salle ----------

// Plus grand bonus d'équipe possible (3 familles au dernier palier), en % de force.
const BONUS_EQUIPE_MAXI = 3 * Math.max(...REGLES.equipe.paliers.map((p) => p.bonus));

export interface Pair {
  peer: string;
  presence: Readonly<Record<string, unknown>>;
}

// Adresse de la version ouverte à tous (GitHub Pages).
export const ADRESSE_PUBLIQUE = 'https://bailetco.github.io/wrestling-battle-card/';

// Relais publics gratuits et sans compte (MQTT sur WebSocket). On se branche sur les deux :
// si l'un ne répond pas, l'autre suffit. À remplacer par Firebase plus tard.
export const RELAIS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];

// Ce dont le protocole a besoin d'une salle (salle Claude, ou salle locale pour les tests).
export interface Salle {
  publier(etat: object): void; // remplace tout mon état publié
  pairs(): readonly Pair[]; // les autres personnes de la salle (pas moi)
  surChangement(fn: () => void): () => void;
  connecte(): boolean;
  quitter(): void;
}

// ---------- Codage compact des choix ----------

const IDS = Object.keys(ACTIONS) as IdAction[];
const LUTTE = 100;
const SOUFFLE = 101;
type ActionChoix = Choix['action'];

export function coder(c: Choix): number {
  if (c.action === 'lutte') return LUTTE;
  if (c.action === 'souffle') return SOUFFLE;
  return IDS.indexOf(c.action) * 2 + (c.speciale ? 1 : 0);
}

export function decoder(n: number): Choix {
  if (n === LUTTE) return { action: 'lutte' };
  if (n === SOUFFLE) return { action: 'souffle' };
  return { action: IDS[Math.floor(n / 2)], speciale: n % 2 === 1 };
}

// Mode Enchaînement : une séquence de 3 choix tient dans un seul nombre (chaque choix < 128).
export function coderSequence(seq: Choix[]): number {
  return seq.reduce((n, c, k) => n + coder(c) * 128 ** k, 0);
}
export function decoderSequence(n: number): Choix[] {
  return Array.from({ length: TAILLE_SEQUENCE }, (_, k) => decoder(Math.floor(n / 128 ** k) % 128));
}

const codeAction = (a: ActionChoix) => (a === 'lutte' ? LUTTE : a === 'souffle' ? SOUFFLE : IDS.indexOf(a) * 2);
const actionDuCode = (n: number): ActionChoix => (n === LUTTE ? 'lutte' : n === SOUFFLE ? 'souffle' : IDS[Math.floor(n / 2)]);

// ---------- Ce que chaque joueur publie ----------

export type Role = 'hote' | 'invite'; // l'hôte est le joueur 0 du moteur, l'invité le joueur 1
// Mode choisi par l'hôte : toutes les cartes de base (sans booster), ou chacun sa collection
// avec ses grades (boosters à la clé).
export type ModeSalle = 'base' | 'collection';

export interface Presence {
  v: 1;
  jeu: 'wbc';
  role: Role;
  m: number; // numéro de la manche (revanche = +1)
  mo: ModeSalle | null; // mode de la salle (publié par l'hôte)
  co: string | null; // pseudo du coach
  nc?: number; // niveau de compte du coach (affiché à côté de son nom)
  rp?: boolean; // combat rapide (publié par l'hôte)
  en?: boolean; // mode Enchaînement : séquences de 3 actions (publié par l'hôte)
  if?: boolean; // durée infinie : fin par tombé ou abandon (publié par l'hôte)
  ep?: number; // durée infinie : tour où commence l'épuisement (publié par l'hôte)
  au?: boolean; // je veux le combat automatique (il a lieu seulement si les deux le veulent)
  ic: string | null; // identifiant du coach (pour la liste d'amis)
  gr: number; // grade du lutteur choisi (mode collection)
  et: Record<string, number>; // étoiles par action (mode collection, Champion du Monde)
  sy?: number; // style de carte choisi (Champion du Monde, mode collection), pour l'affichage
  il?: string; // illustration choisie (une rareté déjà atteinte, mode collection), pour l'affichage
  ob?: string; // objets de lutteur posés sur la carte (code de codeObjets, mode collection ; 05/12/2026)
  be?: number; // bonus d'équipe du joueur (% de force, mode collection ; étape 3, 04/12/2026), borné à 3 paliers maximum
  lu: string | null; // lutteur choisi
  pe?: FichePerso | null; // fiche de la carte Personnage, quand lu est le personnage (29/11/2026)
  dk: number[] | null; // deck (codes d'actions)
  g: number | null; // numéro de combat (graine), publié par l'hôte
  t: number; // tour en cours (= nombre de tours joués)
  eng: string | null; // empreinte du choix secret du tour t
  rev: { c: number; s: string } | null; // choix dévoilé du tour t, avec son sel
  ap: number[] | null; // initiative : les 2 actions possibles montrées à l'adversaire (tour t)
  fc: Record<string, Face>; // annonces pile ou face, par tour (mode Enchaînement : « séquence.n° de l'annonce »)
  h: number[]; // mes choix définitifs, tour par tour
  ab: boolean; // abandon
  rv: boolean; // demande de revanche
  ck: string | null; // contrôle : résumé de l'état après le dernier tour
  jt?: string; // jeton tiré au hasard : départage deux joueurs qui ont le même rôle
  ar?: number; // heure d'arrivée dans la salle (ms, 1er/12/2026) : le premier arrivé garde la salle
  rmp?: Record<string, number>; // tours joués à la place de l'ami parti (n° de tour → son code), 01/12/2026
  rx?: { n: number; id: string }; // ma dernière réaction (0.97.0) : n compte les envois, id la réaction
}

export function presenceVide(role: Role, m = 0, moi?: { mo?: ModeSalle | null; co?: string | null; ic?: string | null; nc?: number; rp?: boolean; en?: boolean; if?: boolean; ep?: number; au?: boolean; ar?: number }): Presence {
  return { v: 1, jeu: 'wbc', role, m, mo: moi?.mo ?? null, co: moi?.co ?? null, ic: moi?.ic ?? null, nc: moi?.nc, rp: moi?.rp, en: moi?.en, if: moi?.if, ep: moi?.ep, au: moi?.au, ar: moi?.ar, gr: 1, et: {}, lu: null, dk: null, g: null, t: 0, eng: null, rev: null, ap: null, fc: {}, h: [], ab: false, rv: false, ck: null };
}

// Audit sécurité du 1er/12/2026 (C1) : tout ce que publie l'autre téléphone est vérifié champ par champ
// (type, bornes, caractères permis) avant d'être utilisé ou affiché. Avant, un téléphone modifié pouvait
// glisser du code dans un champ (le niveau de compte) qui s'exécutait chez son adversaire.
const ent = (x: unknown, min: number, max: number): number | undefined => (typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : undefined);
const bool = (x: unknown): boolean | undefined => (typeof x === 'boolean' ? x : undefined);
const txt = (x: unknown, max: number, motif = /^[\w\-:.]*$/): string | null => (typeof x === 'string' && x.length <= max && motif.test(x) ? x : null);
const entiers = (x: unknown, n: number): number[] | null => (Array.isArray(x) && x.length <= n && x.every((v) => ent(v, -1e9, 1e9) !== undefined) ? (x as number[]) : null);
const dico = <T>(x: unknown, val: (v: unknown) => T | undefined): Record<string, T> => {
  const r: Record<string, T> = {};
  if (x && typeof x === 'object' && !Array.isArray(x)) {
    for (const [k, v] of Object.entries(x as Record<string, unknown>).slice(0, 200)) {
      const ok = val(v);
      if (/^[\w.\-]{1,40}$/.test(k) && k !== '__proto__' && ok !== undefined) r[k] = ok;
    }
  }
  return r;
};
export function lirePresence(p: Readonly<Record<string, unknown>>): Presence | null {
  if (p.v !== 1 || p.jeu !== 'wbc') return null;
  if (p.role !== 'hote' && p.role !== 'invite') return null;
  const rev = p.rev as { c?: unknown; s?: unknown } | null;
  const nombre = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : undefined);
  return {
    v: 1, jeu: 'wbc', role: p.role,
    m: ent(p.m, 0, 1e6) ?? 0,
    mo: p.mo === 'base' || p.mo === 'collection' ? p.mo : null,
    co: typeof p.co === 'string' ? p.co.slice(0, 40) : null, // pseudo : toujours échappé à l'affichage (pseudoAffichable)
    nc: ent(p.nc, 1, 100000),
    rp: bool(p.rp), en: bool(p.en), if: bool(p.if), au: bool(p.au),
    ep: ent(p.ep, 1, 100000),
    ic: txt(p.ic, 40),
    gr: ent(p.gr, 1, 10) ?? 1,
    et: dico(p.et, (v) => ent(v, 0, 10)),
    sy: ent(p.sy, 0, 50),
    il: txt(p.il, 40) ?? undefined,
    lu: txt(p.lu, 60),
    pe: p.pe && typeof p.pe === 'object' && !Array.isArray(p.pe) ? (p.pe as FichePerso) : null, // vérifiée par defDepuisFiche
    dk: entiers(p.dk, 20),
    g: ent(p.g, 0, Number.MAX_SAFE_INTEGER) ?? null,
    t: ent(p.t, 0, 100000) ?? 0,
    eng: txt(p.eng, 200),
    rev: rev && typeof rev === 'object' && ent(rev.c, -1e9, 1e9) !== undefined && typeof rev.s === 'string' && rev.s.length <= 200 ? { c: rev.c as number, s: rev.s } : null,
    ap: entiers(p.ap, 10),
    fc: dico<Face>(p.fc, (v) => (v === 'pile' || v === 'face' ? v : undefined)),
    h: entiers(p.h, 100000) ?? [],
    ab: p.ab === true, rv: p.rv === true,
    ck: txt(p.ck, 2000, /^[^<>"'`&]*$/),
    jt: txt(p.jt, 80) ?? undefined,
    ar: nombre(p.ar),
    rmp: dico(p.rmp, (v) => ent(v, -1e9, 1e9)),
    rx: (() => { const r = p.rx as { n?: unknown; id?: unknown } | undefined; const n = r ? ent(r.n, 0, 1e9) : undefined; const id = r ? txt(r.id, 40, /^[a-z-]+$/) : null; return n !== undefined && id ? { n, id } : undefined; })(),
  };
}

// ---------- Règles de la salle (1er/12/2026, demande de Corentin) ----------
// Mode (collections ou cartes de base), durée (rapide, infinie) et format (Enchaînement) : publiés par
// l'hôte. Si l'hôte quitte la salle et revient avec le code (il revient comme invité), c'est le joueur
// resté dans la salle (arrivé le premier) qui devient l'hôte, et il garde les règles de la salle.
export interface ReglesSalle { mo: ModeSalle | null; rp?: boolean; en?: boolean; if?: boolean; ep?: number }
export const reglesDe = (p: { mo?: ModeSalle | null; rp?: boolean; en?: boolean; if?: boolean; ep?: number }): ReglesSalle =>
  ({ mo: p.mo ?? null, rp: !!p.rp, en: !!p.en, if: !!p.if, ep: p.if ? p.ep : undefined });

// Deux joueurs avec le même rôle : le premier arrivé dans la salle est l'hôte (à égalité, le plus petit jeton).
export function roleApresConflit(moi: Pick<Presence, 'ar' | 'jt'>, autre: Pick<Presence, 'ar' | 'jt'>): Role {
  const a = moi.ar ?? Infinity, b = autre.ar ?? Infinity;
  if (a !== b) return a < b ? 'hote' : 'invite';
  return (moi.jt ?? '') < (autre.jt ?? '') ? 'hote' : 'invite';
}

// ---------- Outils ----------

async function empreinte(t: number, code: number, sel: string): Promise<string> {
  const octets = new TextEncoder().encode(`wbc|${t}|${code}|${sel}`);
  const h = await crypto.subtle.digest('SHA-256', octets);
  return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function nouveauSel(): string {
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function resume(e: EtatCombat): string {
  const [a, b] = e.joueurs;
  return [e.tourGlobal, a.score, b.score, Math.round(a.endurance * 10), Math.round(b.endurance * 10), a.periodesGagnees, b.periodesGagnees].join('.');
}

// Contrôle publié après n tours : « n|résumé ». Le nombre de tours permet de ne comparer que des
// contrôles du même moment (l'ami publie son tour avant son contrôle : entre les deux, son contrôle
// est encore celui du tour d'avant, ce qui n'est pas un désaccord).
export const controle = (n: number, e: EtatCombat) => `${n}|${resume(e)}`;
export const desaccordControle = (ckAmi: string | null | undefined, n: number, e: EtatCombat) =>
  !!ckAmi && ckAmi.startsWith(`${n}|`) && ckAmi !== controle(n, e);

// Hasard à part pour l'aperçu d'initiative : calculé par un seul téléphone,
// il ne doit pas décaler le hasard commun du combat.
const hasardApercu = (graine: number, t: number) => creerHasard((graine * 31 + t * 7919 + 1) >>> 0);

// Jouer à la place d'un joueur parti (01/12/2026) : comme l'ordinateur de niveau normal, avec un hasard
// tiré du numéro du combat, du tour et du joueur. Le même calcul sur les deux téléphones : celui du
// joueur qui revient vérifie qu'on a bien joué ce que le jeu aurait choisi.
const graineRemplacement = (graine: number, t: number, j: number, cle = '') => {
  let x = (graine * 131 + t * 7919 + j * 104729 + 7) >>> 0;
  for (const ch of cle) x = (Math.imul(x ^ ch.charCodeAt(0), 2654435761)) >>> 0;
  return x;
};
export function codeRemplacement(etat: EtatCombat, j: Joueur, graine: number, t: number): number {
  const h = creerHasard(graineRemplacement(graine, t, j));
  return etat.enchainement ? coderSequence(sequenceOrdinateur(etat, j, h, 'normal')) : coder(choixOrdinateur(etat, j, h, 'normal'));
}
export const faceRemplacement = (graine: number, t: number, cle: string, j: number): Face =>
  (creerHasard(graineRemplacement(graine, t, j, cle))() < 0.5 ? 'pile' : 'face');

class BesoinFace extends Error {
  constructor(readonly joueur: Joueur, readonly cle: string) {
    super('pile ou face');
  }
}

// ---------- Ce que voit l'écran ----------

export type Phase =
  | 'attente-ami' // seul dans la salle
  | 'choix-lutteur' // chacun choisit son lutteur
  | 'combat'
  | 'fin';

export interface Vue {
  phase: Phase;
  moi: Joueur;
  modeSalle: ModeSalle | null;
  amiCoach: string | null;
  amiIdCoach: string | null;
  amiPresent: boolean;
  amiLutteur: string | null;
  monLutteur: string | null;
  amiStyle: number; // style de carte de l'ami (Champion du Monde), 0 = classique
  amiNiveau: number | null; // niveau de compte de l'ami
  rapide: boolean; // combat rapide (une période, mort subite)
  enchainement: boolean; // mode Enchaînement : séquences de 3 actions
  infini: boolean; // durée infinie
  epuisement: number | null; // durée infinie : tour où commence l'épuisement
  autoMoi: boolean; // j'ai demandé le combat automatique
  autoAmi: boolean; // mon ami l'a demandé
  auto: boolean; // le combat a été joué en automatique (les deux l'ont demandé)
  monStyle: number;
  etat: EtatCombat | null;
  tours: TourJoue[];
  graine: number | null;
  // Pendant le combat : ce que l'écran doit faire.
  aChoisir: boolean; // je peux choisir mon action
  monChoix: Choix | null; // mon choix secret du tour en cours
  maSequence: Choix[] | null; // mode Enchaînement : ma séquence secrète en cours
  initiative: ActionChoix[] | null; // j'ai l'initiative : les 2 actions possibles de mon ami (Enchaînement : sa dernière action)
  pileOuFace: boolean; // je dois annoncer pile ou face
  attente: string | null; // ce qu'on attend de l'ami
  abandon: 'moi' | 'ami' | null;
  remplace: boolean; // le jeu a joué au moins un tour à ma place (j'étais parti) : victoire à moitié des points
  amiRemplace: boolean; // l'ami est parti : le jeu joue à sa place
  revancheAmi: boolean;
  revancheMoi: boolean;
  desaccord: boolean; // les deux téléphones ne calculent pas la même chose
}

// ---------- Le duel ----------

export class Duel {
  private moiP: Presence;
  private secret: { t: number; m: number; choix: Choix; sel: string; seq?: Choix[] } | null = null;
  private faceCle = ''; // l'annonce pile ou face attendue de moi (clé dans fc)
  // Ami parti (01/12/2026) : sa dernière présence connue, le début du tour en cours (pour le délai), et
  // les délais (secondes) avant de jouer à sa place : 1er tour manqué, puis tours suivants s'il est encore absent.
  private dernierAmi: Presence | null = null;
  private debutTour: { t: number; m: number; quand: number } | null = null;
  private remplacementEnCours = '';
  // Ne jamais remplacer un ami qui m'attend (15/12/2026) : quand il a déjà choisi, son délai repart de mon dernier
  // geste (c'est à partir de là qu'il doit répondre) ; et il ne compte que si mon téléphone était éveillé et connecté
  // (sinon je juge sur des informations périmées). `absentAuTour` : le délai est passé, le jeu joue ce tour à sa place.
  private dernierGeste = 0;
  private eveilleDepuis = 0;
  private pouls: number | null = null;
  private battement: ReturnType<typeof setInterval>;
  private absentAuTour = '';
  private syncPrete = false;
  private syncMinuterie: ReturnType<typeof setTimeout> | undefined;
  private minuterie: ReturnType<typeof setTimeout> | undefined;
  horloge: () => number = () => Date.now();
  delais = { premier: (REGLES.chrono.action + 10) * 1000, suivant: REGLES.chrono.action * 1000, facteurSequence: REGLES.chrono.sequence / REGLES.chrono.action, sync: 1500, veille: REGLES.chrono.veille * 1000 };
  // Note si l'application dormait ou était hors ligne : le délai de l'ami repart alors de maintenant.
  private prendrePouls() {
    const maintenant = this.horloge();
    if (!this.salle.connecte() || (this.pouls !== null && maintenant - this.pouls > this.delais.veille)) this.eveilleDepuis = maintenant;
    this.pouls = maintenant;
  }
  private reveiller(quand: number) {
    clearTimeout(this.minuterie);
    this.minuterie = setTimeout(() => this.avancer(), Math.max(0, quand - this.horloge()) + 20);
    (this.minuterie as { unref?: () => void }).unref?.();
  }
  private enCours = false; // un calcul asynchrone (empreinte) est en cours
  private empreinteVerifiee = ''; // dernier choix de l'ami dont l'empreinte a été contrôlée
  private empreinteOk = true; // résultat de ce contrôle
  private ecouteurs = new Set<(v: Vue) => void>();
  private arret: () => void;
  vue: Vue;
  role: Role; // peut changer : voir corrigerRole

  // depart : mon état sauvegardé sur ce téléphone (reprise après un rechargement).
  // sauvegarder : appelé à chaque changement de mon état.
  private ident: { mo: ModeSalle | null; co: string | null; ic: string | null; nc?: number; rp?: boolean; en?: boolean; if?: boolean; ep?: number; au?: boolean; ar?: number };
  // Règles de la salle vues chez l'hôte (1er/12/2026) : reprises si je deviens l'hôte (l'hôte est parti).
  private regles: ReglesSalle | null = null;

  constructor(
    private salle: Salle, role: Role,
    depart?: Presence | null, private sauvegarder: (p: Presence) => void = () => undefined,
    ident: { mode?: ModeSalle; coach?: string | null; idCoach?: string | null; niveauCompte?: number; rapide?: boolean; enchainement?: boolean; infini?: boolean; epuisement?: number } = {},
  ) {
    this.role = role;
    this.ident = {
      mo: role === 'hote' ? ident.mode ?? 'base' : null, co: ident.coach ?? null, ic: ident.idCoach ?? null,
      nc: ident.niveauCompte, rp: role === 'hote' ? !!ident.rapide : undefined,
      en: role === 'hote' ? !!ident.enchainement : undefined,
      if: role === 'hote' ? !!ident.infini : undefined,
      ep: role === 'hote' && ident.infini ? ident.epuisement : undefined,
    };
    this.moiP = depart && depart.role === role && depart.v === 1
      ? {
        ...presenceVide(role), ...depart, co: this.ident.co ?? depart.co ?? null, ic: this.ident.ic ?? depart.ic ?? null,
        nc: this.ident.nc ?? depart.nc, rp: role === 'hote' ? depart.rp ?? this.ident.rp : undefined,
        en: role === 'hote' ? depart.en ?? this.ident.en : undefined,
        if: role === 'hote' ? depart.if ?? this.ident.if : undefined,
        ep: role === 'hote' ? depart.ep ?? this.ident.ep : undefined,
      }
      : presenceVide(role, 0, this.ident);
    this.moiP.jt ??= nouveauSel();
    this.ident.ar = this.moiP.ar ?? Date.now();
    this.moiP.ar = this.ident.ar;
    if (role === 'hote') this.regles = reglesDe(this.moiP);
    this.ident.au = this.moiP.au;
    this.vue = this.vueVide();
    this.arret = salle.surChangement(() => this.avancer());
    this.battement = setInterval(() => this.prendrePouls(), 1000);
    (this.battement as { unref?: () => void }).unref?.();
    this.publier();
    queueMicrotask(() => this.avancer());
  }

  // L'hôte change les règles de la salle (1er/12/2026), tant qu'aucun des deux n'a choisi son lutteur.
  // Rend faux si ce n'est pas possible.
  peutChangerRegles(): boolean {
    const ami = this.ami();
    return this.role === 'hote' && !this.moiP.lu && !ami?.lu && this.moiP.g === null;
  }
  changerRegles(r: ReglesSalle): boolean {
    if (!this.peutChangerRegles()) return false;
    const n = reglesDe(r);
    Object.assign(this.ident, { mo: n.mo ?? 'base', rp: n.rp, en: n.en, if: n.if, ep: n.ep });
    Object.assign(this.moiP, { mo: this.ident.mo, rp: n.rp, en: n.en, if: n.if, ep: n.ep });
    this.regles = reglesDe(this.moiP);
    this.publier();
    this.avancer();
    return true;
  }

  get moi(): Joueur {
    return this.role === 'hote' ? 0 : 1;
  }

  surVue(fn: (v: Vue) => void): () => void {
    this.ecouteurs.add(fn);
    fn(this.vue);
    return () => this.ecouteurs.delete(fn);
  }

  fermer() {
    this.arret();
    clearInterval(this.battement);
    clearTimeout(this.minuterie);
    this.salle.quitter();
  }

  // ----- Actions du joueur -----

  // grade : celui de la carte du joueur (pris en compte seulement en mode collection).
  // Combat automatique : à choisir avant son lutteur (ensuite, c'est figé pour la manche).
  choisirAuto(oui: boolean) {
    if (this.moiP.lu) return;
    this.ident.au = oui;
    this.maj({ au: oui });
  }

  // fiche : celle de la carte Personnage, si c'est elle (l'autre téléphone ne la connaît pas). Jamais de buff en ligne.
  choisirLutteur(id: string, deck: IdAction[] | undefined, grade = 1, etoiles: Partial<Record<IdAction, number>> = {}, style = 0, illustration?: NiveauCarte, fiche: FichePerso | null = null, bonusEquipe = 0, objets?: string) {
    if (id === ID_LUTTEUR_TEST) return; // le lutteur de test ne se joue pas en ligne
    const carte = id === ID_PERSONNAGE ? defDepuisFiche(fiche, ID_PERSONNAGE, grade) : trouverLutteur(id);
    if (!carte) return;
    const def = avecDeck(avecGrade(carte, grade, etoiles), deck);
    this.maj({ lu: id, pe: id === ID_PERSONNAGE ? fiche : null, dk: def.actions.map((a) => codeAction(a)), gr: grade, et: { ...etoiles } as Record<string, number>, sy: style, ...(illustration ? { il: illustration } : {}), ...(bonusEquipe > 0 ? { be: bonusEquipe } : {}), ...(objets ? { ob: objets } : {}) });
  }

  // Deux appuis rapides (30/11/2026) : seul le premier compte. Avant, le 2e choix remplaçait le 1er
  // pendant le calcul de l'empreinte : l'empreinte publiée (1er choix) ne correspondait plus au choix
  // dévoilé (2e), et l'ami voyait un faux « désaccord ».
  private dejaChoisi = (t: number) => !!this.secret && this.secret.t === t && this.secret.m === this.moiP.m;

  async jouer(choix: Choix) {
    const v = this.vue;
    if (!v.aChoisir || !v.etat) return;
    const t = this.moiP.t;
    if (this.dejaChoisi(t)) return;
    const sel = nouveauSel();
    const secret = { t, m: this.moiP.m, choix, sel };
    this.secret = secret;
    this.enCours = true;
    const eng = await empreinte(t, coder(choix), sel);
    this.enCours = false;
    if (this.moiP.t === t && this.secret === secret) this.maj({ eng, rev: null });
    else this.avancer();
  }

  // Mode Enchaînement : envoie l'empreinte de ma séquence de 3 actions.
  async jouerSequence(seq: Choix[]) {
    const v = this.vue;
    if (!v.aChoisir || !v.etat || !v.enchainement || seq.length !== TAILLE_SEQUENCE) return;
    const t = this.moiP.t;
    if (this.dejaChoisi(t)) return;
    const sel = nouveauSel();
    const secret = { t, m: this.moiP.m, choix: seq[seq.length - 1], sel, seq: [...seq] };
    this.secret = secret;
    this.enCours = true;
    const eng = await empreinte(t, coderSequence(seq), sel);
    this.enCours = false;
    if (this.moiP.t === t && this.secret === secret) this.maj({ eng, rev: null });
    else this.avancer();
  }

  // Mode Enchaînement, initiative : garder ma séquence ou changer sa dernière action.
  deciderSequence(seq: Choix[]) {
    if (!this.vue.initiative || !this.vue.enchainement) return;
    const sel = nouveauSel();
    this.secret = { t: this.moiP.t, m: this.moiP.m, choix: seq[seq.length - 1], sel, seq: [...seq] };
    this.maj({ rev: { c: coderSequence(seq), s: sel } });
  }

  // Initiative : garder ou changer d'action après avoir vu les 2 possibilités adverses.
  decider(choix: Choix) {
    if (!this.vue.initiative) return;
    const sel = nouveauSel();
    this.secret = { t: this.moiP.t, m: this.moiP.m, choix, sel };
    this.maj({ rev: { c: coder(choix), s: sel } });
  }

  annoncer(face: Face) {
    if (!this.vue.pileOuFace) return;
    this.maj({ fc: { ...this.moiP.fc, [this.faceCle || String(this.moiP.t)]: face } });
  }

  // Réactions (0.97.0) : j'envoie une réaction (sans toucher au combat) ; j'écoute celles de mon ami.
  reagir(id: string) {
    this.moiP = { ...this.moiP, rx: { n: (this.moiP.rx?.n ?? 0) + 1, id } };
    this.publier();
  }
  surReactionAmi(fn: (rx: { n: number; id: string }) => void): () => void {
    let vu = this.ami()?.rx?.n ?? 0; // les réactions d'avant mon arrivée ne s'affichent pas
    return this.salle.surChangement(() => {
      const rx = this.ami()?.rx;
      if (rx && rx.n > vu) { vu = rx.n; fn(rx); }
    });
  }

  abandonner() {
    this.maj({ ab: true });
  }

  // Revanche (03/12/2026) : 1er appui = je la demande ; 2e appui = j'annule ma demande.
  revanche() {
    this.maj({ rv: !this.moiP.rv });
  }

  // ----- Interne -----

  private maj(patch: Partial<Presence>) {
    this.moiP = { ...this.moiP, ...patch };
    this.dernierGeste = this.horloge();
    this.publier();
    this.avancer();
  }

  private publier() {
    this.salle.publier(this.moiP);
    this.sauvegarder(this.moiP);
  }

  private amiPeer: string | null = null; // identifiant de l'ami dans la salle (son compte Firebase)
  private ami(): Presence | null {
    for (const p of this.salle.pairs()) {
      const pr = lirePresence(p.presence);
      if (pr && pr.role !== this.role) { this.amiPeer = p.peer; return pr; }
    }
    this.amiPeer = null;
    return null;
  }

  private vueVide(): Vue {
    return {
      phase: 'attente-ami', moi: this.moi, modeSalle: null, amiCoach: null, amiIdCoach: null, amiPresent: false, amiLutteur: null, monLutteur: null, amiStyle: 0, monStyle: 0, amiNiveau: null, rapide: false, enchainement: false, infini: false, epuisement: null, autoMoi: false, autoAmi: false, auto: false,
      etat: null, tours: [], graine: null, aChoisir: false, monChoix: null, maSequence: null, initiative: null, pileOuFace: false,
      attente: null, abandon: null, remplace: false, amiRemplace: false, revancheAmi: false, revancheMoi: false, desaccord: false,
    };
  }

  // Un désaccord (triche, ou téléphones qui ne calculent pas pareil) reste affiché jusqu'à la fin
  // de ce combat : sinon il disparaîtrait dès le tour suivant, avant même d'avoir été vu.
  private desaccordDe: number | null = null;
  private noterDesaccord(v: Vue) {
    v.desaccord = true;
    if (v.graine !== null) this.desaccordDe = v.graine;
  }

  private emettre(v: Vue) {
    if (v.graine !== null && v.graine === this.desaccordDe) v.desaccord = true;
    this.vue = v;
    for (const f of this.ecouteurs) f(v);
  }

  // Deux joueurs avec le même rôle (par exemple l'hôte a quitté la salle puis l'a rejointe avec le
  // code, donc comme invité) : personne n'est en face, le combat ne démarrerait jamais. Le jeton le
  // plus petit prend le rôle d'hôte, l'autre celui d'invité ; celui qui change repart d'une manche
  // neuve (il rechoisit son lutteur).
  private corrigerRole(): boolean {
    const autres = this.salle.pairs().map((p) => lirePresence(p.presence)).filter((p): p is Presence => !!p);
    if (autres.some((p) => p.role !== this.role)) return false;
    const meme = autres.find((p) => p.role === this.role);
    if (!meme) return false;
    const voulu = roleApresConflit(this.moiP, meme);
    if (voulu === this.role) return false;
    this.role = voulu;
    // Le nouvel hôte garde les règles de la salle qu'il connaît (1er/12/2026, demande de Corentin).
    const r = voulu === 'hote' ? this.regles ?? reglesDe(this.ident) : null;
    this.ident.mo = r ? r.mo ?? 'base' : null;
    this.ident.rp = r ? !!r.rp : undefined;
    this.ident.en = r ? !!r.en : undefined;
    this.ident.if = r ? !!r.if : undefined;
    this.ident.ep = r ? r.ep : undefined;
    this.moiP = { ...presenceVide(voulu, Math.max(this.moiP.m, meme.m), this.ident), jt: this.moiP.jt };
    this.secret = null;
    this.publier();
    return true;
  }

  // Recalcule tout à partir des deux présences. Appelé à chaque changement.
  avancer(): void {
    this.prendrePouls();
    if (this.enCours) return;
    this.corrigerRole();
    const v = this.vueVide();
    let ami = this.ami();
    if (ami?.role === 'hote' && ami.mo) this.regles = reglesDe(ami); // règles de la salle, à garder
    v.amiPresent = !!ami;
    v.revancheMoi = this.moiP.rv;

    // Manche : l'invité suit l'hôte ; l'hôte lance une nouvelle manche quand les deux veulent la revanche.
    if (ami && ami.m > this.moiP.m) {
      this.moiP = presenceVide(this.role, ami.m, this.ident);
      this.secret = null;
      this.publier();
    }
    if (ami && this.role === 'hote' && this.moiP.rv && ami.rv && ami.m === this.moiP.m) {
      this.moiP = presenceVide(this.role, this.moiP.m + 1, this.ident);
      this.secret = null;
      this.publier();
    }
    if (ami && ami.m !== this.moiP.m) ami = null; // l'ami est encore dans l'ancienne manche
    // Ami parti en plein combat (application fermée, 01/12/2026) : on garde sa dernière présence connue,
    // et le jeu joue à sa place jusqu'à son retour.
    const combatLance = (p: Presence | null) => !!p && !!p.lu && !!this.moiP.lu && (this.role === 'hote' ? this.moiP.g : p.g) !== null;
    if (ami && combatLance(ami)) this.dernierAmi = ami;
    else if (!ami && this.dernierAmi && this.dernierAmi.m === this.moiP.m && combatLance(this.dernierAmi)) ami = this.dernierAmi;
    else if (!ami) this.dernierAmi = null;
    const amiParti = !v.amiPresent && !!ami;

    const moi = this.moiP;
    v.modeSalle = this.role === 'hote' ? moi.mo ?? 'base' : ami?.mo ?? null;
    v.amiCoach = ami?.co ? pseudoAffichable(ami.co) : null; // audit S8
    v.amiNiveau = ami?.nc ?? null;
    v.rapide = this.role === 'hote' ? !!moi.rp : !!ami?.rp;
    v.enchainement = this.role === 'hote' ? !!moi.en : !!ami?.en;
    v.infini = this.role === 'hote' ? !!moi.if : !!ami?.if;
    v.epuisement = (this.role === 'hote' ? moi.ep : ami?.ep) ?? null;
    v.amiIdCoach = ami?.ic ?? null;
    v.autoMoi = !!moi.au;
    v.autoAmi = !!ami?.au;
    v.monLutteur = moi.lu;
    // Personnage de l'ami : sa carte est reconstruite d'après sa fiche, sous un identifiant à part.
    v.amiLutteur = ami?.lu === ID_PERSONNAGE ? (enregistrerAdverse(ami.pe) ? ID_ADVERSE : null) : ami?.lu ?? null;
    // Sa photo acceptée sur sa carte Personnage (30/11/2026) : visible au prochain affichage.
    if (v.amiLutteur === ID_ADVERSE) void appliquerPhoto(ID_ADVERSE, this.amiPeer);
    v.monStyle = moi.sy ?? 0;
    v.amiStyle = ami?.sy ?? 0;
    v.revancheAmi = v.amiPresent && !!ami?.rv; // ami parti : sa demande ne compte plus
    if (!ami) {
      v.phase = v.amiPresent ? 'choix-lutteur' : 'attente-ami';
      if (moi.lu && moi.g === null && !v.amiPresent) v.phase = 'attente-ami';
      return this.emettre(v);
    }

    const hote = this.role === 'hote' ? moi : ami;
    const invite = this.role === 'hote' ? ami : moi;
    if (!hote.lu || !invite.lu || !hote.dk || !invite.dk) {
      v.phase = 'choix-lutteur';
      return this.emettre(v);
    }
    // L'hôte tire le numéro de combat quand les deux lutteurs sont choisis.
    if (hote.g === null) {
      if (this.role === 'hote') {
        this.maj({ g: Math.floor(Math.random() * 1_000_000) + 1 });
        return;
      }
      v.phase = 'choix-lutteur';
      v.attente = 'Ton ami lance le combat…';
      return this.emettre(v);
    }

    // ----- Rejouer le combat à partir des deux historiques -----
    const graine = hote.g;
    v.graine = graine;
    const enCollection = (hote.mo ?? 'base') === 'collection';
    // Carte Personnage : reconstruite d'après sa fiche, des deux côtés (le mien garde son identifiant).
    const carte = (p: Presence) => (p.lu === ID_PERSONNAGE ? defDepuisFiche(p.pe, p === moi ? ID_PERSONNAGE : ID_ADVERSE, enCollection ? p.gr ?? 1 : 1) : trouverLutteur(p.lu!));
    if (!carte(hote) || !carte(invite)) { v.phase = 'choix-lutteur'; v.attente = 'La carte choisie n\'est pas valide.'; return this.emettre(v); }
    const def = (p: Presence) => {
      const base = enCollection ? avecGrade(carte(p)!, p.gr ?? 1, (p.et ?? {}) as Partial<Record<IdAction, number>>) : { ...carte(p)! };
      // Illustration choisie par le joueur : seulement une rareté que sa carte a atteinte.
      if (enCollection && p.il && NIVEAUX.indexOf(p.il as NiveauCarte) >= NIVEAUX.indexOf(base.rarete) && NIVEAUX.indexOf(p.il as NiveauCarte) <= NIVEAUX.indexOf(base.niveau ?? base.rarete)) base.illustration = p.il as NiveauCarte;
      // Bonus d'équipe (force), mode collection seulement, borné au plus grand bonus possible.
      const be = enCollection ? Math.min(BONUS_EQUIPE_MAXI, Math.max(0, Number(p.be) || 0)) : 0;
      if (be) base.force = Math.round(base.force * (1 + be / 100));
      const avecActions = avecDeck(base, p.dk!.map(actionDuCode).filter((a): a is IdAction => a !== 'lutte' && a !== 'souffle'));
      // Objets de lutteur (05/12/2026) : ils comptent partout, en mode collection (après le deck : le maillot vise une case).
      return enCollection ? avecObjets(avecActions, objetsDuCode(p.ob)) : avecActions;
    };
    const defHote = def(hote);
    let defInvite = def(invite);
    if (defInvite.nom === defHote.nom) defInvite = { ...defInvite, nom: `${defInvite.nom} (2)` };
    const ench = !!hote.en;
    let etat = creerCombat(defHote, defInvite, { rapide: !!hote.rp, enchainement: ench, infini: !!hote.if, epuisement: hote.ep });
    // Combat automatique (les deux l'ont demandé) : chaque téléphone calcule le même combat d'un coup.
    // L'ordinateur joue pour chacun selon son niveau de compte.
    if (hote.au && invite.au) {
      const r = combatAuto(etat, graine, [{ chanceFort: chanceFortAuto(hote.nc ?? 1) }, { chanceFort: chanceFortAuto(invite.nc ?? 1) }]);
      v.etat = r.etat;
      v.tours = r.tours.map((t) => ({ avant: t.avant, choixHumain: t.choix[this.moi], choixOrdi: t.choix[this.moi === 0 ? 1 : 0], ordiAChange: false, lignes: t.lignes }));
      v.auto = true;
      v.phase = 'fin';
      if (moi.ab || ami.ab) v.abandon = moi.ab ? 'moi' : 'ami';
      return this.emettre(v);
    }
    const hasard = new HasardRejouable(graine);
    const P: [Presence, Presence] = [hote, invite];
    // Annonces pile ou face : une par tour ; en mode Enchaînement, une par tentative dans la
    // séquence (clé « séquence.numéro »), car il peut y en avoir plusieurs.
    const tours: TourJoue[] = [];
    // Joue l'étape t (un tour, ou une séquence en mode Enchaînement) à partir des deux codes.
    // `garder` : ajouter les tours joués à l'historique affiché (pas pour un simple essai).
    const jouerT = (t: number, code0: number, code1: number, garder = true): EtatCombat => {
      const marque = hasard.marque();
      const essais: [number, number] = [0, 0];
      const choisirFace = (j: Joueur): Face => {
        const cle = ench ? `${t}.${essais[j]++}` : String(t);
        const f = P[j].fc[cle];
        if (f) return f;
        // Joueur remplacé ce tour-là : annonce calculée, la même sur les deux téléphones.
        if (P[j === 0 ? 1 : 0].rmp?.[String(t)] !== undefined || this.remplacementEnCours === `${t}:${j}`) return faceRemplacement(graine, t, cle, j);
        throw new BesoinFace(j, cle);
      };
      try {
        if (!ench) {
          const c0 = decoder(code0);
          const c1 = decoder(code1);
          const apres = jouerTour(etat, c0, c1, hasard.fn, { choisirFace });
          if (garder) tours.push({ avant: etat, choixHumain: this.moi === 0 ? c0 : c1, choixOrdi: this.moi === 0 ? c1 : c0, ordiAChange: false, lignes: apres.journal.slice(etat.journal.length) });
          return apres;
        }
        const r = jouerSequence(etat, decoderSequence(code0), decoderSequence(code1), hasard.fn, { choisirFace });
        if (garder) r.duels.forEach((d, k) => tours.push({
          avant: d.avant, choixHumain: d.choix[this.moi], choixOrdi: d.choix[this.moi === 0 ? 1 : 0], ordiAChange: false,
          lignes: d.lignes, sequence: t + 1, rupture: k === r.duels.length - 1 ? r.rupture : null,
        }));
        return r.etat;
      } catch (err) {
        hasard.revenirA(marque);
        throw err;
      }
    };
    // Historiques effectifs (01/12/2026) : les tours d'un joueur, complétés par ceux que l'autre a joués à sa
    // place (rmp) ; ami parti après avoir dévoilé son choix : ce choix compte pour ce tour.
    const H: [number[], number[]] = [hote, invite].map((p, j) => {
      const autre = j === 0 ? invite : hote;
      // Un tour joué à sa place compte, même s'il l'a joué lui-même en même temps (il était en retard).
      const r: number[] = [];
      for (;;) {
        const k = String(r.length);
        if (autre.rmp?.[k] !== undefined) r.push(autre.rmp[k]);
        else if (r.length < p.h.length) r.push(p.h[r.length]);
        // Choix dévoilé que l'autre a déjà joué (le joueur est parti ou bloqué avant de l'enregistrer) : il compte.
        else if (p.t === r.length && p.rev && autre.h.length > r.length) r.push(p.rev.c);
        else break;
      }
      return r;
    }) as [number[], number[]];
    let n = 0;
    try {
      while (!etat.termine && n < H[0].length && n < H[1].length) {
        // Un tour joué à la place d'un joueur : on vérifie que c'est bien le choix calculé (personne ne triche).
        for (const j of [0, 1] as Joueur[]) {
          if ((j === 0 ? invite : hote).rmp?.[String(n)] !== undefined && H[j][n] !== codeRemplacement(etat, j, graine, n)) throw new Error('remplacement');
        }
        etat = jouerT(n, H[0][n], H[1][n]);
        n++;
      }
    } catch {
      this.noterDesaccord(v); // un historique incohérent : on s'arrête là
    }
    v.remplace = Object.keys(ami.rmp ?? {}).length > 0;
    v.amiRemplace = amiParti || Object.keys(moi.rmp ?? {}).some((k) => Number(k) >= ami.h.length);
    v.etat = etat;
    v.tours = tours;
    if (ami.h.length === n && desaccordControle(ami.ck, n, etat)) this.noterDesaccord(v);

    // Abandon
    if (moi.ab || ami.ab) {
      v.phase = 'fin';
      v.abandon = moi.ab ? 'moi' : 'ami';
      return this.emettre(v);
    }
    if (etat.termine) {
      v.phase = 'fin';
      if (moi.ck !== controle(n, etat) && moi.h.length === n) this.maj({ ck: controle(n, etat) });
      return this.emettre(v);
    }
    v.phase = 'combat';

    // ----- Le tour en cours : n -----
    const t = n;
    // Retour après une absence (01/12/2026) : le jeu a joué des tours à ma place ; je les reprends dans
    // mon historique, puis je rejoue normalement, directement au tour en cours.
    const monH = H[this.moi];
    if (moi.h.length < monH.length || monH.some((c, i) => c !== moi.h[i])) {
      // Tours joués à ma place : le message reste un moment à l'écran (test réel du 01/12/2026 : il était
      // aussitôt remplacé). Simple rattrapage de mon propre choix dévoilé : tout de suite, sans message.
      const rattrapageRemplace = Object.keys(ami.rmp ?? {}).some((k) => Number(k) >= moi.h.length || monH[Number(k)] !== moi.h[Number(k)]);
      if (rattrapageRemplace && !this.syncPrete) {
        v.attente = 'En attente de synchronisation…';
        this.syncMinuterie ??= setTimeout(() => { this.syncMinuterie = undefined; this.syncPrete = true; this.avancer(); }, this.delais.sync);
        (this.syncMinuterie as { unref?: () => void }).unref?.();
        return this.emettre(v);
      }
      this.syncPrete = false;
      this.secret = null;
      this.maj({ h: monH, t: n, eng: null, rev: null, ap: null });
      return;
    }
    if (!this.debutTour || this.debutTour.t !== t || this.debutTour.m !== moi.m) this.debutTour = { t, m: moi.m, quand: this.horloge() };
    if (moi.h.length > t) {
      // J'ai déjà joué ce tour, j'attends que l'ami publie le sien.
      v.attente = 'Ton ami termine le tour…';
      return this.emettre(v);
    }
    if (moi.t !== t) {
      this.maj({ t, eng: null, rev: null, ap: null, ck: n > 0 ? controle(n, etat) : null });
      return;
    }
    const secret = this.secret && this.secret.t === t && this.secret.m === moi.m ? this.secret : null;
    if (!secret) {
      // Après un rechargement, on retrouve le choix déjà dévoilé dans la présence.
      if (moi.rev) {
        const seq = ench ? decoderSequence(moi.rev.c) : undefined;
        this.secret = { t, m: moi.m, choix: seq ? seq[seq.length - 1] : decoder(moi.rev.c), sel: moi.rev.s, seq };
        return this.avancer();
      }
      if (moi.eng) {
        // Choix secret perdu (rechargement avant de dévoiler) : on rejoue ce tour.
        this.maj({ eng: null });
        return;
      }
      v.aChoisir = true;
      return this.emettre(v);
    }
    v.monChoix = secret.choix;
    v.maSequence = secret.seq ?? null;
    if (!moi.eng && !moi.rev) {
      v.attente = 'Envoi de ton choix…';
      return this.emettre(v);
    }

    const moiJ = this.moi;
    const amiJ: Joueur = moiJ === 0 ? 1 : 0;
    const initMoi = etat.joueurs[moiJ].initiative;
    const initAmi = etat.joueurs[amiJ].initiative;
    const amiFini = ami.h.length > t; // l'ami a déjà enregistré ce tour
    const amiEng = amiFini || (ami.t === t && !!ami.eng);
    const amiRev = amiFini ? { c: ami.h[t], s: '' } : ami.t === t ? ami.rev : null;
    const amiAp = ami.t === t ? ami.ap : null;

    // Ami parti ou bloqué (01/12/2026) : à la fin du délai, le jeu joue à sa place (comme l'ordinateur).
    const jouerASaPlace = (): void => {
      const codeAmi = codeRemplacement(etat, amiJ, graine, t);
      if (initMoi && !moi.rev) {
        const choixAmi = ench ? decoderSequence(codeAmi) : [decoder(codeAmi)];
        const derniere = choixAmi[choixAmi.length - 1].action;
        v.initiative = ench ? [derniere] : apercuInitiative(etat, moiJ, derniere, hasardApercu(graine, t)) ?? [derniere];
        v.attente = null;
        return this.emettre(v);
      }
      const monCode = moi.rev ? moi.rev.c : secret.seq ? coderSequence(secret.seq) : coder(secret.choix);
      this.remplacementEnCours = `${t}:${amiJ}`;
      try {
        jouerT(t, moiJ === 0 ? monCode : codeAmi, moiJ === 0 ? codeAmi : monCode, false);
      } catch (err) {
        if (err instanceof BesoinFace && err.joueur === moiJ) {
          v.pileOuFace = true;
          this.faceCle = err.cle;
          if (ench) v.maSequence = decoderSequence(monCode); else v.monChoix = decoder(monCode);
          return this.emettre(v);
        }
        this.noterDesaccord(v);
        return this.emettre(v);
      } finally {
        this.remplacementEnCours = '';
      }
      this.secret = null;
      this.maj({ h: [...moi.h, monCode], rmp: { ...(moi.rmp ?? {}), [String(t)]: codeAmi } });
    };
    // Le combat attend un geste de l'ami (parti, ou présent mais qui ne joue plus : application en arrière-plan).
    // C'est le seul chemin qui mène au remplacement : un ami qui a fait sa part et qui m'attend n'est jamais remplacé.
    const cleTour = `${moi.m}:${t}`;
    const attendreAmi = (texte: string): void => {
      if (!amiFini) {
        const dejaRemplace = moi.rmp?.[String(t - 1)] !== undefined && ami.h.length < t;
        const depuis = Math.max(this.debutTour!.quand, this.eveilleDepuis, amiEng && !amiParti ? this.dernierGeste : 0);
        const finDelai = depuis + (dejaRemplace ? this.delais.suivant : this.delais.premier) * (ench ? this.delais.facteurSequence : 1);
        if (this.horloge() >= finDelai) {
          this.absentAuTour = cleTour;
          return jouerASaPlace();
        }
        this.reveiller(finDelai); // on revient voir à la fin du délai
      }
      v.attente = texte;
      return this.emettre(v);
    };
    // Délai déjà passé ce tour-ci (j'ai pu voir l'action calculée avec la Vision de jeu) : on va au bout.
    if (this.absentAuTour === cleTour && !amiFini) return jouerASaPlace();
    if (!amiEng) return attendreAmi(amiParti ? 'Ton adversaire a quitté le combat : le jeu jouera à sa place…' : 'Ton ami choisit son action…');

    // Initiative
    if (initMoi && !moi.rev) {
      if (!amiAp) return attendreAmi('Ton ami prépare ses deux actions possibles…');
      v.initiative = amiAp.map(actionDuCode);
      return this.emettre(v);
    }
    if (initAmi && !moi.ap && !moi.rev) {
      // Mode Enchaînement : l'ami voit ma dernière action.
      const ap = ench ? [secret.seq![secret.seq!.length - 1].action] : apercuInitiative(etat, amiJ, secret.choix.action, hasardApercu(graine, t)) ?? [secret.choix.action];
      this.maj({ ap: ap.map(codeAction) });
      return;
    }
    if (initAmi && !moi.rev && !amiRev) return attendreAmi('Ton ami a la Vision de jeu : il décide de garder ou de changer son action…');
    if (!moi.rev) {
      this.maj({ rev: { c: secret.seq ? coderSequence(secret.seq) : coder(secret.choix), s: secret.sel } });
      return;
    }
    if (!amiRev) return attendreAmi('Ton ami dévoile son action…');

    // Vérification de l'empreinte de l'ami (sauf s'il avait la Vision de jeu : il pouvait changer).
    // Le calcul est asynchrone : pendant ce temps, l'ami peut publier du nouveau (pile ou face,
    // tour enregistré) que ce joueur ne voit pas. On garde donc seulement le résultat du contrôle,
    // puis on reprend tout depuis le début avec les présences à jour (sinon : blocage possible).
    if (!amiFini && !initAmi && ami.eng) {
      const ref = ami.eng;
      const cle = `${t}:${amiRev.c}:${amiRev.s}:${ref}`;
      if (this.empreinteVerifiee !== cle) {
        this.enCours = true;
        empreinte(t, amiRev.c, amiRev.s).then((e) => {
          this.enCours = false;
          this.empreinteVerifiee = cle;
          this.empreinteOk = e === ref;
          this.avancer();
        });
        return;
      }
      if (!this.empreinteOk) this.noterDesaccord(v);
    }
    this.resoudre(t, moi, amiRev.c, v, jouerT, attendreAmi);
  }

  private resoudre(
    t: number, moi: Presence, codeAmi: number, v: Vue,
    jouerT: (t: number, code0: number, code1: number, garder?: boolean) => EtatCombat,
    attendreAmi: (texte: string) => void,
  ) {
    const monCode = moi.rev!.c;
    try {
      jouerT(t, this.moi === 0 ? monCode : codeAmi, this.moi === 0 ? codeAmi : monCode, false);
    } catch (err) {
      if (err instanceof BesoinFace) {
        if (err.joueur === this.moi) {
          v.pileOuFace = true;
          this.faceCle = err.cle;
          if (v.enchainement) v.maSequence = decoderSequence(monCode);
          else v.monChoix = decoder(monCode);
        } else return attendreAmi('Ton ami annonce pile ou face…');
        return this.emettre(v);
      }
      // Choix impossible (action que la carte n'a pas, par exemple) : on s'arrête là, sans planter.
      this.noterDesaccord(v);
      return this.emettre(v);
    }
    // Tour joué : je l'enregistre dans mon historique.
    this.secret = null;
    this.maj({ h: [...moi.h, monCode] });
  }
}

// ---------- Salle par relais public ----------
// Chaque joueur publie son état comme message « retenu » sur wbc/v1/<code>/p/<identifiant> :
// le relais le garde et le donne à quiconque arrive. Si la page se ferme brutalement,
// le relais efface cet état (« dernière volonté »). Un battement toutes les 10 s dit qu'on est là.

export function salleRelais(code: string, adresses: string[] = RELAIS): Salle {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const base = `wbc/v1/${code}/p/`;
  const sujet = base + id;
  const autres = new Map<string, { presence: Record<string, unknown>; vu: number; recu: number }>();
  const ecouteurs = new Set<() => void>();
  const prevenir = () => ecouteurs.forEach((f) => f());
  let mien: object | null = null;
  const message = () => JSON.stringify({ p: mien, vu: Date.now() });
  const clients = adresses.map((url, i) => {
    const c = mqtt.connect(url, {
      clientId: `wbc-${id}-${i}`, keepalive: 20, clean: true, reconnectPeriod: 3000, connectTimeout: 8000,
      will: { topic: sujet, payload: '', retain: true, qos: 0 },
    });
    c.on('connect', () => {
      c.subscribe(`${base}+`);
      if (mien) c.publish(sujet, message(), { retain: true, qos: 0 });
      prevenir();
    });
    c.on('close', prevenir);
    c.on('error', () => undefined);
    c.on('message', (topic, payload) => {
      const peer = topic.slice(base.length);
      if (peer === id || topic.indexOf(base) !== 0) return;
      if (!payload.length) {
        if (autres.delete(peer)) prevenir();
        return;
      }
      try {
        const d = JSON.parse(payload.toString()) as { p: Record<string, unknown> | null; vu: number };
        if (!d.p || typeof d.vu !== 'number' || Date.now() - d.vu > 90_000) return; // ancien état oublié
        const avant = autres.get(peer);
        if (avant && avant.vu > d.vu) return;
        autres.set(peer, { presence: d.p, vu: d.vu, recu: Date.now() });
        prevenir();
      } catch {
        // message illisible : ignoré
      }
    });
    return c;
  });
  const envoyer = () => {
    if (!mien) return;
    const m = message();
    for (const c of clients) if (c.connected) c.publish(sujet, m, { retain: true, qos: 0 });
  };
  const battement = setInterval(() => {
    envoyer();
    const limite = Date.now() - 35_000;
    let change = false;
    for (const [k, x] of autres) if (x.recu < limite) { autres.delete(k); change = true; }
    if (change) prevenir();
  }, 10_000);
  return {
    publier(p) {
      mien = p;
      envoyer();
    },
    // Le plus récent d'abord : après un rechargement, l'ancien état de l'ami est ignoré.
    pairs: () => [...autres.entries()].sort((a, b) => b[1].vu - a[1].vu).map(([peer, x]) => ({ peer, presence: x.presence })),
    surChangement(fn) {
      ecouteurs.add(fn);
      return () => ecouteurs.delete(fn);
    },
    connecte: () => clients.some((c) => c.connected),
    quitter() {
      clearInterval(battement);
      for (const c of clients) {
        if (c.connected) c.publish(sujet, '', { retain: true, qos: 0 }, () => c.end());
        else c.end(true);
      }
    },
  };
}

// ---------- Salle locale (deux onglets du même navigateur, pour les tests) ----------

export function salleLocale(code: string): Salle {
  const canal = new BroadcastChannel(`wbc-${code}`);
  const moi = Math.random().toString(36).slice(2);
  let mien: object | null = null;
  const autres = new Map<string, { presence: Record<string, unknown>; vu: number }>();
  const ecouteurs = new Set<() => void>();
  const prevenir = () => ecouteurs.forEach((f) => f());
  const envoyer = () => mien && canal.postMessage({ de: moi, presence: mien });
  canal.onmessage = (ev) => {
    const d = ev.data as { de: string; presence?: Record<string, unknown>; bonjour?: boolean; parti?: boolean };
    if (d.parti) {
      autres.delete(d.de);
      return prevenir();
    }
    if (d.bonjour) return envoyer();
    if (d.presence) {
      autres.set(d.de, { presence: d.presence, vu: Date.now() });
      prevenir();
    }
  };
  canal.postMessage({ de: moi, bonjour: true });
  const battement = setInterval(() => {
    envoyer();
    const limite = Date.now() - 6000;
    let change = false;
    for (const [k, x] of autres) if (x.vu < limite) { autres.delete(k); change = true; }
    if (change) prevenir();
  }, 2000);
  return {
    publier(p) {
      mien = p;
      envoyer();
    },
    pairs: () => [...autres.entries()].map(([peer, x]) => ({ peer, presence: x.presence })),
    surChangement(fn) {
      ecouteurs.add(fn);
      return () => ecouteurs.delete(fn);
    },
    connecte: () => true,
    quitter() {
      clearInterval(battement);
      canal.postMessage({ de: moi, parti: true });
      canal.close();
    },
  };
}

// Code de salle : 4 lettres faciles à dicter (sans I, O, L).
export function nouveauCode(): string {
  const lettres = 'abcdefghjkmnpqrstuvwxyz';
  return Array.from({ length: 4 }, () => lettres[Math.floor(Math.random() * lettres.length)]).join('');
}

export const codeValide = (c: string) => /^[a-z]{4}$/.test(c);

