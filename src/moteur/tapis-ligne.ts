// Le combat au chrono à deux, en ligne (Corentin, 11/12/2026). Règles et dialogue seulement : ni affichage, ni réseau.
//
// Le téléphone qui crée la salle est l'HÔTE : il fait tourner les règles (combat-chrono.ts) et il est le seul à tirer
// le hasard. L'INVITÉ envoie ses gestes (où il va, ce qu'il joue) et reçoit l'état du combat une dizaine de fois par
// seconde. L'hôte est le joueur 0, l'invité le joueur 1. Les messages peuvent se perdre ou arriver en retard : chaque
// envoi de l'invité répète ses actions tant que l'hôte ne les a pas reçues, et chaque état de l'hôte est complet.
// Ce fichier ne sait pas par où passent les messages (src/page s'en charge) ; l'heure lui est donnée (secondes).
// Chiffres : REGLES.combatChrono.ligne.

import { ACTIONS, REGLES, trouverLutteur } from './config';
import { occasionDos } from './combat';
import {
  avancer, creerCombatChrono, lancer, phaseChrono, prendreLeDosChrono, refusLancer, refusRepondre, refusSouffler, repondre, souffler,
  type EtatChrono, type Point,
} from './combat-chrono';
import type { Hasard } from './hasard';
import type { Choix, DefLutteur, IdAction, Joueur } from './types';

const L = REGLES.combatChrono.ligne;
const autre = (j: Joueur): Joueur => (j === 0 ? 1 : 0);

// ---------- Jouer une touche (la même fonction pour l'hôte, l'invité et le combat contre l'ordinateur) ----------

/** Le nom d'une touche : l'action, suivie de `*` pour l'action spéciale ; `souffle`, `lutte` ; `dos` : prendre le dos. */
export const cleDeChoix = (c: Choix): string => (c.speciale ? `${c.action}*` : c.action);
export function choixDeCle(cle: string): Choix | 'dos' | null {
  if (cle === 'dos') return 'dos';
  if (cle === 'souffle' || cle === 'lutte') return { action: cle };
  const speciale = cle.endsWith('*'), id = speciale ? cle.slice(0, -1) : cle;
  return Object.hasOwn(ACTIONS, id) ? { action: id as IdAction, ...(speciale ? { speciale: true } : {}) } : null;
}

/** Ce joueur touche cette touche : il répond si une technique arrive sur lui, sinon il lance (ou souffle, ou prend le
 *  dos). Rend le nouvel état, ou la raison du refus. `delaiDosMs` : temps écoulé depuis l'occasion de prendre le dos. */
export function jouerTouche(e: EtatChrono, j: Joueur, cle: string, hasard: Hasard, delaiDosMs = 0): { etat: EtatChrono; refus: string | null } {
  const c = choixDeCle(cle);
  if (!c) return { etat: e, refus: 'Touche inconnue.' };
  if (c === 'dos') return occasionDos(e.combat) === j ? { etat: prendreLeDosChrono(e, j, delaiDosMs), refus: null } : { etat: e, refus: 'Trop tard pour prendre le dos.' };
  if (c.action === 'souffle') { const r = refusSouffler(e, j); return r ? { etat: e, refus: r } : { etat: souffler(e, j), refus: null }; }
  if (phaseChrono(e) === 'fenetre' && e.echange!.attaquant !== j) { const r = refusRepondre(e, j, c); return r ? { etat: e, refus: r } : { etat: repondre(e, j, c, hasard), refus: null }; }
  const r = refusLancer(e, j, c);
  return r ? { etat: e, refus: r } : { etat: lancer(e, j, c), refus: null };
}

// ---------- Les messages ----------

/** Une action de l'invité, numérotée : l'hôte ne la joue qu'une fois, même reçue dix fois. */
export interface ActeTapis { id: number; cle: string }
/** Invité → hôte : sa carte, où il va, et ses actions pas encore reçues par l'hôte. */
export interface MessageInvite { t: 'i'; n: number; carte: string; nom: string; v: Point; actes: ActeTapis[]; quitte: boolean }
export type PhaseLigne = 'attente' | 'depart' | 'combat' | 'fin';
/** Hôte → invité : l'état complet du combat (sans les fiches des cartes ni le journal entier, trop lourds). */
export interface MessageHote {
  t: 'h'; n: number; ack: number; // `ack` : numéro de la dernière action de l'invité jouée
  phase: PhaseLigne; dans: number; // secondes avant le départ
  cartes: [string, string]; noms: [string, string]; e: EtatChrono; jn: number; jf: string[]; // `jn` lignes au journal, dont voici les dernières
  refus: string | null; // pourquoi la dernière action de l'invité a été refusée
  abandon: Joueur | null; // ce joueur a quitté : l'autre gagne
}

const arrondi = (_: string, v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1000) / 1000 : v);
export const encoderMessage = (m: MessageInvite | MessageHote): string => JSON.stringify(m, arrondi);

const nombre = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const point = (x: unknown): Point | null => {
  const p = x as Point | null;
  return p && nombre(p.x) && nombre(p.z) ? { x: p.x, z: p.z } : null;
};
/** Un nom de joueur venu du réseau : du texte court, sans plus (l'écran l'échappe avant de l'afficher). */
export const nomPropre = (x: unknown): string => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 24) : '');
const objet = (texte: string): Record<string, unknown> | null => {
  if (texte.length > L.tailleMax) return null;
  try { const o = JSON.parse(texte) as unknown; return o && typeof o === 'object' && !Array.isArray(o) ? (o as Record<string, unknown>) : null; } catch { return null; }
};

/** Lit un message de l'invité (texte venu du réseau) : champ par champ, rien n'est cru sur parole. null : illisible. */
export function lireMessageInvite(texte: string): MessageInvite | null {
  const o = objet(texte), v = point(o?.v);
  if (!o || o.t !== 'i' || !nombre(o.n) || typeof o.carte !== 'string' || o.carte.length > 60 || !v || !Array.isArray(o.actes) || o.actes.length > L.actesMax) return null;
  const actes: ActeTapis[] = [];
  for (const a of o.actes as Partial<ActeTapis>[]) {
    if (!a || !nombre(a.id) || !Number.isInteger(a.id) || typeof a.cle !== 'string' || !choixDeCle(a.cle)) return null;
    actes.push({ id: a.id, cle: a.cle });
  }
  return { t: 'i', n: o.n, carte: o.carte, nom: nomPropre(o.nom), v, actes, quitte: o.quitte === true };
}

/** Lit un état envoyé par l'hôte. L'invité ne fait que l'afficher : on vérifie sa forme, pas ses règles. */
export function lireMessageHote(texte: string): MessageHote | null {
  const o = objet(texte) as Partial<MessageHote> | null;
  if (!o || o.t !== 'h' || !nombre(o.n) || !nombre(o.ack) || !nombre(o.dans) || !nombre(o.jn)) return null;
  if (!(['attente', 'depart', 'combat', 'fin'] as unknown[]).includes(o.phase)) return null;
  if (!Array.isArray(o.cartes) || o.cartes.length !== 2 || o.cartes.some((c) => typeof c !== 'string')) return null;
  if (o.noms !== undefined && !Array.isArray(o.noms)) return null;
  if (!Array.isArray(o.jf) || o.jf.some((l) => typeof l !== 'string')) return null;
  if (o.abandon !== null && o.abandon !== 0 && o.abandon !== 1) return null;
  if (o.refus !== null && typeof o.refus !== 'string') return null;
  const e = o.e;
  if (!e || !nombre(e.reste) || !nombre(e.cinematique) || !nombre(e.reprise)) return null;
  for (const liste of [e.pos, e.recharges, e.sansAttaque, e.souffle, e.combat?.joueurs]) if (!Array.isArray(liste) || liste.length !== 2) return null;
  if (!point(e.pos[0]) || !point(e.pos[1]) || !e.sansAttaque.every(nombre) || !e.souffle.every(nombre)) return null;
  if (e.combat.joueurs.some((l) => !l || !nombre(l.score) || !nombre(l.endurance) || !nombre(l.periodesGagnees))) return null;
  if (!nombre(e.combat.periode) || typeof e.combat.termine !== 'boolean') return null;
  return { ...(o as MessageHote), noms: [nomPropre(o.noms?.[0]), nomPropre(o.noms?.[1])] };
}

// Les fiches des deux cartes ne voyagent pas (chaque téléphone les connaît) : on les ôte à l'envoi, on les remet à l'arrivée.
function sansFiches(e: EtatChrono): EtatChrono {
  const combat = { ...e.combat, journal: [], joueurs: e.combat.joueurs.map((l) => ({ ...l, def: null })) };
  return { ...e, combat } as unknown as EtatChrono;
}

// ---------- L'hôte ----------

export interface EntreesLocales { vitesse: Point; touches: string[] }

/** Le combat côté hôte. À chaque image : `avancer(maintenant, entrees)` ; à chaque message reçu : `recevoir` ;
 *  `message(maintenant)` rend l'état à envoyer quand c'est le moment (sinon null). */
export class HoteTapis {
  etat: EtatChrono | null = null;
  phase: PhaseLigne = 'attente';
  abandon: Joueur | null = null;
  refusLocal: string | null = null; // pourquoi la dernière touche de l'hôte a été refusée
  private carteInvite: string | null = null;
  nomInvite = '';
  private vInvite: Point = { x: 0, z: 0 };
  private aJouer: ActeTapis[] = [];
  private ack = 0;
  private refusInvite: string | null = null;
  private vuInvite = -1; // heure du dernier message de l'invité
  private dernierN = -1;
  private horloge = -1;
  private departA = 0;
  private envoiA = -1;
  private n = 0;
  private dosDepuis = 0;
  private tourVu = 0;

  /** `carte` : la carte de l'hôte ; `accepte` : une carte que l'invité a le droit de jouer (les cartes de base). */
  constructor(private readonly carte: string, private readonly hasard: Hasard, private readonly accepte: (carte: string) => boolean = () => true, private readonly nom = '') {}

  recevoir(m: MessageInvite, maintenant: number) {
    this.vuInvite = maintenant;
    if (m.n <= this.dernierN) return; // un vieux message arrivé en retard
    this.dernierN = m.n;
    this.vInvite = m.v;
    if (m.quitte && this.phase !== 'fin' && this.etat) { this.abandon = 1; this.phase = 'fin'; return; }
    if (this.phase === 'attente' && this.accepte(m.carte)) {
      this.carteInvite = m.carte;
      this.nomInvite = m.nom;
      this.etat = creerCombatChrono(trouverLutteur(this.carte), trouverLutteur(m.carte));
      this.tourVu = this.etat.combat.tourGlobal;
      this.phase = 'depart';
      this.departA = maintenant + L.departS;
    }
    for (const a of m.actes) if (a.id > this.ack && !this.aJouer.some((x) => x.id === a.id)) this.aJouer.push(a);
    this.aJouer.sort((a, b) => a.id - b.id);
  }

  private toucher(j: Joueur, cle: string, maintenant: number): string | null {
    const r = jouerTouche(this.etat!, j, cle, this.hasard, (maintenant - this.dosDepuis) * 1000);
    this.etat = r.etat;
    return r.refus;
  }

  avancer(maintenant: number, entrees: EntreesLocales) {
    const dt = this.horloge < 0 ? 0 : Math.min(L.retardMax, maintenant - this.horloge);
    this.horloge = maintenant;
    if (this.phase === 'depart' && maintenant >= this.departA) this.phase = 'combat';
    if (this.phase !== 'combat' || !this.etat) return;
    // L'invité se tait : il ne bouge plus ; trop longtemps : il a quitté le combat.
    const silence = maintenant - this.vuInvite;
    if (silence > L.absenceS) { this.abandon = 1; this.phase = 'fin'; return; }
    for (const cle of entrees.touches) this.refusLocal = this.toucher(0, cle, maintenant);
    for (const a of this.aJouer) { this.refusInvite = this.toucher(1, a.cle, maintenant); this.ack = a.id; }
    this.aJouer = [];
    const vi = silence > L.silenceS ? { x: 0, z: 0 } : this.vInvite;
    for (let reste = dt; reste > 1e-6 && !this.etat.combat.termine;) {
      const pas = Math.min(L.pasS, reste);
      this.etat = avancer(this.etat, pas, [entrees.vitesse, vi], this.hasard);
      reste -= pas;
    }
    if (this.etat.combat.tourGlobal !== this.tourVu) { this.tourVu = this.etat.combat.tourGlobal; if (occasionDos(this.etat.combat) !== null) this.dosDepuis = maintenant; }
    if (this.etat.combat.termine) this.phase = 'fin';
  }

  /** Secondes depuis le dernier message de l'invité (0 tant qu'il n'est pas venu). */
  silence(maintenant: number): number { return this.vuInvite < 0 ? 0 : Math.max(0, maintenant - this.vuInvite); }

  /** Secondes avant le départ (le compte à rebours). */
  dans(maintenant: number): number { return this.phase === 'depart' ? Math.max(0, this.departA - maintenant) : 0; }

  /** L'hôte quitte le combat : l'invité gagne. */
  quitter() { if (this.phase !== 'fin') { this.abandon = 0; this.phase = 'fin'; } }

  /** L'état à envoyer à l'invité, au rythme prévu (`force` : tout de suite). null : pas encore. */
  message(maintenant: number, force = false): MessageHote | null {
    if (!this.etat || !this.carteInvite) return null;
    if (!force && this.envoiA >= 0 && maintenant - this.envoiA < 1 / L.envoiHoteHz) return null;
    this.envoiA = maintenant;
    const journal = this.etat.combat.journal;
    return {
      t: 'h', n: ++this.n, ack: this.ack, phase: this.phase, dans: Math.max(0, this.departA - maintenant),
      cartes: [this.carte, this.carteInvite], noms: [this.nom, this.nomInvite], e: sansFiches(this.etat), jn: journal.length, jf: journal.slice(-L.journalFin),
      refus: this.refusInvite, abandon: this.abandon,
    };
  }

  /** Le vainqueur (null : pas fini). Un abandon donne la victoire à l'autre. */
  vainqueur(): Joueur | null {
    if (this.abandon !== null) return autre(this.abandon);
    return this.etat?.combat.termine ? this.etat.combat.vainqueur : null;
  }
}

// ---------- L'invité ----------

/** Le combat côté invité : il envoie ses gestes, affiche le dernier état reçu. */
export class InviteTapis {
  phase: PhaseLigne = 'attente';
  dans = 0;
  abandon: Joueur | null = null;
  refus: string | null = null;
  noms: [string, string] = ['', ''];
  private quitte = false;
  private recu: EtatChrono | null = null;
  private recuA = -1;
  private dernierN = -1;
  private journal: string[] = [];
  private fiches: [DefLutteur, DefLutteur] | null = null;
  private actes: ActeTapis[] = [];
  private prochain = 1;
  private n = 0;
  private envoiA = -1;

  constructor(private readonly carte: string, private readonly nom = '') {}

  recevoir(m: MessageHote, maintenant: number) {
    if (m.n <= this.dernierN) return;
    this.dernierN = m.n;
    this.recuA = maintenant;
    if (this.quitte) return;
    this.phase = m.phase; this.dans = m.dans; this.abandon = m.abandon; this.refus = m.refus; this.noms = m.noms;
    this.actes = this.actes.filter((a) => a.id > m.ack);
    if (!this.fiches) { try { this.fiches = [trouverLutteur(m.cartes[0]), trouverLutteur(m.cartes[1])]; } catch { return; } }
    // Le journal : les lignes manquantes sont reprises de la fin envoyée ; celles perdues en route restent vides.
    if (m.jn < this.journal.length) this.journal = [];
    const manque = m.jn - this.journal.length, fin = m.jf.slice(-manque);
    for (let i = 0; i < manque - fin.length; i++) this.journal.push('');
    if (manque > 0) this.journal.push(...fin);
    const fiches = this.fiches;
    this.recu = { ...m.e, combat: { ...m.e.combat, journal: this.journal, joueurs: m.e.combat.joueurs.map((l, j) => ({ ...l, def: fiches[j] })) } } as EtatChrono;
  }

  /** L'invité touche une touche : elle part au prochain envoi, et sera répétée jusqu'à ce que l'hôte l'ait reçue. */
  jouer(cle: string) { if (this.actes.length < L.actesMax) this.actes.push({ id: this.prochain++, cle }); }

  /** Le message à envoyer à l'hôte, au rythme prévu (`force` : tout de suite). null : pas encore. */
  message(maintenant: number, vitesse: Point, force = false): MessageInvite | null {
    if (!force && this.envoiA >= 0 && maintenant - this.envoiA < 1 / L.envoiInviteHz) return null;
    this.envoiA = maintenant;
    return { t: 'i', n: ++this.n, carte: this.carte, nom: this.nom, v: vitesse, actes: [...this.actes], quitte: this.quitte };
  }

  /** L'invité quitte le combat : ses prochains messages le disent à l'hôte, qui gagne. */
  quitter() { this.quitte = true; if (this.phase !== 'fin') { this.abandon = 1; this.phase = 'fin'; } }

  /** Secondes depuis le dernier état reçu de l'hôte (0 tant qu'on n'a rien reçu). */
  silence(maintenant: number): number { return this.recuA < 0 ? 0 : Math.max(0, maintenant - this.recuA); }

  /** L'hôte ne répond plus depuis trop longtemps. */
  hotePerdu(maintenant: number): boolean { return this.recuA >= 0 && maintenant - this.recuA > L.absenceS; }

  /** L'état à afficher : le dernier reçu, avec les chronos qui continuent de tourner en attendant le suivant
   *  (une seconde au plus : au-delà, l'image se fige plutôt que d'inventer). */
  etat(maintenant: number): EtatChrono | null {
    if (!this.recu) return null;
    const e = this.recu, dt = this.phase === 'combat' ? Math.max(0, Math.min(1, maintenant - this.recuA)) : 0;
    if (dt === 0 || e.combat.termine) return e;
    const moins = (x: number) => Math.max(0, x - dt);
    return {
      ...e, reste: moins(e.reste), cinematique: moins(e.cinematique), reprise: e.cinematique > 0 || e.echange ? e.reprise : moins(e.reprise),
      echange: e.echange ? { ...e.echange, reste: moins(e.echange.reste) } : null,
      recharges: e.recharges.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, moins(v)]))) as EtatChrono['recharges'],
      souffle: e.souffle.map(moins) as [number, number],
    };
  }

  vainqueur(): Joueur | null {
    if (this.abandon !== null) return autre(this.abandon);
    return this.recu?.combat.termine ? this.recu.combat.vainqueur : null;
  }
}
