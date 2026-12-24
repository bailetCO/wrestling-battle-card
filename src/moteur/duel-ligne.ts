// Le duel éclair à deux, en ligne (Corentin, QCM du 16/12/2026). Le dialogue entre les deux téléphones : ni affichage, ni réseau.
//
// Même principe que le combat au chrono à deux (tapis-ligne.ts). Le téléphone qui crée la salle est l'HÔTE : il fait tourner les
// règles (duel-eclair.ts, `duelADeux`) et il est le seul à tirer le hasard. L'INVITÉ envoie ses gestes numérotés (répétés tant que
// l'hôte ne les a pas reçus) et reçoit l'état du duel 9 fois par seconde au plus. L'hôte est le côté 0, l'invité le côté 1.
//
// Chaque toucher est jugé au moment où il a été fait, sur le téléphone de celui qui touche : l'invité joint à son geste ce qu'il
// voyait (la zone et son âge) ; l'hôte vérifie que c'est possible (jamais plus en retard que `decalageMax`) et tranche. Si les deux
// attaquent presque ensemble et que l'invité avait touché le premier, l'hôte lui rend la main (`rattrapageS`).
// Une prise filmée se joue sur les deux écrans : l'hôte attend que les deux l'aient finie (au plus `sceneMaxS`).
// L'heure est donnée par l'appelant (secondes). Chiffres : REGLES.combat3d.duel.deux.ligne.

import { REGLES } from './config';
import type { Hasard } from './hasard';
import type { Cote } from './combat3d-regles';
import {
  ATOUTS_MOYENS, STYLES_DUEL, ZONES, avancer, bouger, duelADeux, feinter, grandePrise, lus, reprendre, toucher, vue,
  type Atouts, type Cible, type EtatDuel, type Fait, type JoueurDuel, type Ouverture, type StyleDuel,
} from './duel-eclair';

const D = REGLES.combat3d.duel, L = D.deux.ligne;
const autre = (c: Cote): Cote => (c === 0 ? 1 : 0);
const borner = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

// ---------- Les gestes ----------

/** Toucher une cible, tourner, feinter, lancer la Grande Prise. */
export type GesteDuel = { g: 't'; c: Cible } | { g: 'b' } | { g: 'f' } | { g: 'g' };
/** Ce que voyait le joueur quand il a fait son geste : la zone (`o12` : sa 12e zone ouverte ; `d3-1` : la 2e zone de défense du
 *  4e échange ; `s3` : le signe de l'autre) et son âge (secondes). */
export interface Vu { k: string; a: number }
export interface ActeDuel { id: number; geste: GesteDuel; vu: Vu | null }

/** Ce que voit `qui` au moment d'un geste, dans l'état du duel tel qu'il est (côtés d'origine). */
export function vuPour(e: EtatDuel, qui: Cote, geste: GesteDuel): Vu | null {
  if (e.phase === 'defense' && e.echange && e.echange.qui !== qui && e.defense) return { k: `d${e.echanges.length}-${e.defense.rang}`, a: e.defense.age };
  if (e.phase === 'signe' && e.signe && e.signe.qui !== qui) return { k: `s${e.echanges.length}`, a: e.signe.age };
  const c = e.signe?.combo;
  if (e.phase === 'signe' && e.signe?.qui === qui && c && !c.fin) return { k: `c${e.echanges.length}-${c.rang}`, a: c.age };
  const o = e.deux?.[qui].ouverture;
  if (e.phase === 'garde' && geste.g === 't' && o && o.cible === geste.c) return { k: `o${e.deux![qui].n}`, a: o.age };
  return null;
}

/** Le temps passe sur un état reçu, en attendant le suivant : les zones vieillissent, le chrono tourne. Rien ne s'ouvre ni ne se
 *  décide ici (seul l'hôte tire le hasard). */
export function extrapoler(e: EtatDuel, dt: number): EtatDuel {
  if (dt <= 0 || e.phase === 'fini') return e;
  const G = D.deux.graceS, temps = e.enOr ? e.temps : Math.max(0, e.temps - dt);
  let x: EtatDuel = { ...e, temps };
  if (e.phase === 'signe' && e.signe) { const c = e.signe.combo; x = { ...x, signe: { ...e.signe, age: Math.min(e.signe.age + dt, e.signe.duree + G), combo: c && !c.fin ? { ...c, age: Math.min(c.age + dt, c.duree) } : c } }; }
  if (e.phase === 'defense' && e.defense) x = { ...x, defense: { ...e.defense, age: Math.min(e.defense.age + dt, e.defense.duree + D.deux.graceDefenseS) } };
  if (e.phase === 'garde' && e.deux) {
    const vieillir = (o: Ouverture | null) => o && { ...o, age: Math.min(o.age + dt, o.duree) };
    x = { ...x, deux: e.deux.map((c) => ({ ...c, ouverture: vieillir(c.ouverture) })) as EtatDuel['deux'] };
  }
  return x;
}

/** Ramène un âge annoncé à ce qui est possible : jamais dans le futur, jamais plus en retard que `decalageMax`. */
const plausible = (a: number, maintenant: number) => Math.min(maintenant, Math.max(a, maintenant - L.decalageMax));

/** Joue le geste de `qui` sur l'état de l'hôte, au moment où il l'a vu. `fermee` : sa dernière zone, si elle vient de se refermer. */
export function jouerGeste(e: EtatDuel, qui: Cote, geste: GesteDuel, vu: Vu | null, hasard: Hasard, fermee: { n: number; o: Ouverture } | null = null): EtatDuel {
  if (geste.g === 'f') return feinter(e, hasard, qui);
  if (geste.g === 'g') return grandePrise(e, hasard, qui);
  let x: EtatDuel | null = e;
  if (vu && Number.isFinite(vu.a)) {
    // Ce qu'il voyait n'existe plus chez l'hôte (la zone a changé, le signe est passé) : son geste est sans objet, il ne compte pas.
    x = null;
    const c = e.deux![qui];
    if (e.phase === 'defense' && e.defense && vu.k === `d${e.echanges.length}-${e.defense.rang}`) x = { ...e, defense: { ...e.defense, age: plausible(vu.a, e.defense.age) } };
    else if (e.phase === 'signe' && e.signe && vu.k === `s${e.echanges.length}`) x = { ...e, signe: { ...e.signe, age: plausible(vu.a, e.signe.age) } };
    else if (e.phase === 'signe' && e.signe?.combo && vu.k === `c${e.echanges.length}-${e.signe.combo.rang}`) { const co = e.signe.combo; x = { ...e, signe: { ...e.signe, combo: { ...co, age: plausible(vu.a, co.age) } } }; }
    else if (e.phase === 'garde' && vu.k === `o${c.n}`) {
      // Sa zone : encore ouverte (on la remet à l'âge qu'il voyait), ou refermée chez l'hôte pendant que son geste voyageait.
      const o = c.ouverture ?? (fermee?.n === c.n && vu.a < fermee.o.duree && fermee.o.duree - vu.a <= L.decalageMax ? { ...fermee.o, age: fermee.o.duree } : null);
      if (o) { const d = [...e.deux!] as NonNullable<EtatDuel['deux']>; d[qui] = { ...c, ouverture: { ...o, age: plausible(vu.a, o.age) } }; x = { ...e, deux: d }; }
    }
    if (!x) return e;
  }
  return geste.g === 'b' ? bouger(x, hasard, qui) : toucher(x, geste.c, hasard, qui);
}

// ---------- Les joueurs ----------

/** Ce que chaque joueur apporte : « Mon lutteur » (ses atouts, son style) et le niveau de sa division. */
export interface ProfilDuel { atouts: Atouts; style: StyleDuel; niveau: number }
/** Un profil venu du réseau : borné comme les cartes du jeu (atoutsDeCarte), rien n'est cru sur parole. */
export function profilPropre(x: unknown): ProfilDuel | null {
  const p = x as Partial<ProfilDuel> | null, a = p?.atouts as Partial<Atouts> | undefined;
  if (!p || !a || !STYLES_DUEL.includes(p.style as StyleDuel) || ![a.endurance, a.force, a.recuperation, p.niveau].every((v) => typeof v === 'number' && Number.isFinite(v))) return null;
  return {
    atouts: { endurance: Math.round(borner(a.endurance!, 80, 130)), force: borner(a.force!, 0.88, 1.12), recuperation: borner(a.recuperation!, 0.75, 1.25) },
    style: p.style as StyleDuel, niveau: Math.round(borner(p.niveau!, 0, D.niveaux.length - 1)),
  };
}
export const PROFIL_MOYEN: ProfilDuel = { atouts: ATOUTS_MOYENS, style: 'technicien', niveau: 0 };

// ---------- Les messages ----------

export type PhaseDuelLigne = 'attente' | 'depart' | 'duel' | 'fin';
/** Un fait numéroté : l'invité ne le lit qu'une fois, même reçu dans plusieurs messages. */
export interface FaitNumerote { k: number; f: Fait }
/** Invité → hôte. `scenes` : combien de prises il a fini de jouer ; `revanche` : il en veut une. */
export interface MessageInviteDuel {
  t: 'di'; n: number; nom: string; profil: ProfilDuel; actes: ActeDuel[]; scenes: number; revanche: boolean; quitte: boolean;
}
/** Hôte → invité : l'état complet du duel (sans ce que l'invité ne doit pas voir : voir `pourInvite`). */
export interface MessageHoteDuel {
  t: 'dh'; n: number; ack: number; phase: PhaseDuelLigne; dans: number;
  noms: [string, string]; e: EtatDuel; faits: FaitNumerote[]; revanche: [boolean, boolean]; abandon: Cote | null; partie: number;
}

const arrondi = (_: string, v: unknown) => (typeof v === 'number' ? (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : v === Infinity ? 1e9 : 0) : v);
export const encoderMessageDuel = (m: MessageInviteDuel | MessageHoteDuel): string => JSON.stringify(m, arrondi);

const nombre = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
export const nomPropre = (x: unknown): string => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 24) : '');
const objet = (texte: string): Record<string, unknown> | null => {
  if (texte.length > L.tailleMax) return null;
  try { const o = JSON.parse(texte) as unknown; return o && typeof o === 'object' && !Array.isArray(o) ? (o as Record<string, unknown>) : null; } catch { return null; }
};
const CIBLES: string[] = [...ZONES, 'pression', 'pivot'];
function gestePropre(a: Record<string, unknown>): GesteDuel | null {
  if (a.g === 't') return typeof a.c === 'string' && CIBLES.includes(a.c) ? { g: 't', c: a.c as Cible } : null;
  return a.g === 'b' || a.g === 'f' || a.g === 'g' ? { g: a.g } : null;
}

/** Lit un message de l'invité, champ par champ. null : illisible. */
export function lireMessageInviteDuel(texte: string): MessageInviteDuel | null {
  const o = objet(texte), profil = profilPropre(o?.profil);
  if (!o || o.t !== 'di' || !nombre(o.n) || !profil || !nombre(o.scenes) || !Array.isArray(o.actes) || o.actes.length > L.actesMax) return null;
  const actes: ActeDuel[] = [];
  for (const brut of o.actes as Record<string, unknown>[]) {
    const geste = brut && typeof brut === 'object' ? gestePropre((brut.geste ?? {}) as Record<string, unknown>) : null;
    if (!geste || !nombre(brut.id) || !Number.isInteger(brut.id)) return null;
    const v = brut.vu as Partial<Vu> | null;
    actes.push({ id: brut.id, geste, vu: v && typeof v.k === 'string' && v.k.length <= 12 && nombre(v.a) ? { k: v.k, a: v.a } : null });
  }
  return { t: 'di', n: o.n, nom: nomPropre(o.nom), profil, actes, scenes: o.scenes, revanche: o.revanche === true, quitte: o.quitte === true };
}

/** Lit un état envoyé par l'hôte. L'invité ne fait que l'afficher : on vérifie sa forme, pas ses règles. */
export function lireMessageHoteDuel(texte: string): MessageHoteDuel | null {
  const o = objet(texte) as Partial<MessageHoteDuel> | null;
  if (!o || o.t !== 'dh' || !nombre(o.n) || !nombre(o.ack) || !nombre(o.dans) || !nombre(o.partie)) return null;
  if (!(['attente', 'depart', 'duel', 'fin'] as unknown[]).includes(o.phase)) return null;
  if (!Array.isArray(o.faits) || !Array.isArray(o.revanche) || o.revanche.length !== 2) return null;
  if (o.abandon !== null && o.abandon !== 0 && o.abandon !== 1) return null;
  const e = o.e;
  if (!e || !(['garde', 'signe', 'defense', 'scene', 'fini'] as unknown[]).includes(e.phase) || !nombre(e.temps) || !nombre(e.terrain)) return null;
  for (const liste of [e.lutteurs, e.deux, e.score?.points]) if (!Array.isArray(liste) || liste.length !== 2) return null;
  if (!Array.isArray(e.echanges) || e.lutteurs.some((l) => !l || !nombre(l.endurance) || !nombre(l.ascendant))) return null;
  // Le JSON ne connaît pas l'infini : ce qui n'a pas de sens à deux revient à sa valeur.
  return { ...(o as MessageHoteDuel), noms: [nomPropre(o.noms?.[0]), nomPropre(o.noms?.[1])], e: { ...e, attaqueDans: Infinity, faits: [] } };
}

/** L'état tel que l'invité a le droit de le voir : la zone que l'hôte voit s'ouvrir sur lui, la feinte et la qualité de l'attaque
 *  de l'hôte restent cachées. */
export function pourInvite(e: EtatDuel): EtatDuel {
  const signe = e.signe && e.signe.qui === 0 ? { ...e.signe, feinte: undefined, qualite: undefined } : e.signe;
  return { ...e, signe, faits: [], deux: e.deux && [{ ...e.deux[0], ouverture: null }, e.deux[1]] };
}

// ---------- L'hôte ----------

/** Le duel côté hôte. À chaque image : `avancer(maintenant, gestes)` ; à chaque message : `recevoir` ; `message(maintenant)` rend
 *  l'état à envoyer quand c'est le moment. L'écran de l'hôte lit `vu()` et `faits()`, et dit `sceneFinie()` à la fin d'une prise. */
export class HoteDuel {
  etat: EtatDuel | null = null;
  phase: PhaseDuelLigne = 'attente';
  abandon: Cote | null = null;
  nomInvite = '';
  partie = 0;
  private profilInvite: ProfilDuel | null = null;
  private aJouer: ActeDuel[] = [];
  private ack = 0;
  private vuInvite = -1;
  private dernierN = -1;
  private horloge = -1;
  private departA = 0;
  private envoiA = -1;
  private n = 0;
  private seq = 0;
  private journal: FaitNumerote[] = [];
  private lusHote = 0;
  private scenesInvite = 0;
  private sceneHote = -1; // le numéro de la prise que l'écran de l'hôte a fini de jouer
  private sceneA = -1;
  private revanches: [boolean, boolean] = [false, false];
  private fermees: [{ n: number; o: Ouverture } | null, { n: number; o: Ouverture } | null] = [null, null];
  private ouvertes: [{ n: number; o: Ouverture } | null, { n: number; o: Ouverture } | null] = [null, null];
  private avantMoi: { e: EtatDuel; a: number } | null = null; // l'état juste avant le dernier geste de l'hôte, pour rendre la main

  constructor(private readonly profil: ProfilDuel, private readonly hasard: Hasard, private readonly nom = '') {}

  recevoir(m: MessageInviteDuel, maintenant: number) {
    this.vuInvite = maintenant;
    if (m.n <= this.dernierN) return;
    this.dernierN = m.n;
    this.scenesInvite = Math.max(this.scenesInvite, m.scenes);
    this.revanches[1] = m.revanche;
    if (m.quitte && this.phase !== 'fin' && this.etat) { this.abandon = 1; this.phase = 'fin'; return; }
    if (this.phase === 'attente') { this.profilInvite = m.profil; this.nomInvite = m.nom; this.commencer(maintenant); }
    for (const a of m.actes) if (a.id > this.ack && !this.aJouer.some((x) => x.id === a.id)) this.aJouer.push(a);
    this.aJouer.sort((a, b) => a.id - b.id);
  }

  private commencer(maintenant: number) {
    const j = (p: ProfilDuel): JoueurDuel => ({ atouts: p.atouts, style: p.style, niveau: p.niveau });
    this.etat = duelADeux(this.hasard, [j(this.profil), j(this.profilInvite!)]);
    this.phase = 'depart'; this.departA = maintenant + L.departS; this.partie++;
    this.abandon = null; this.revanches = [false, false]; this.scenesInvite = 0; this.sceneHote = -1; this.sceneA = -1;
    this.fermees = [null, null]; this.ouvertes = [null, null]; this.avantMoi = null;
  }

  /** Qui veut une revanche (l'hôte, l'invité). */
  revanchesVoulues(): [boolean, boolean] { return [...this.revanches]; }
  /** L'hôte veut une revanche (à la fin) : elle part quand l'invité en veut une aussi. */
  revanche() { if (this.phase === 'fin' && this.abandon === null) this.revanches[0] = true; }

  /** L'écran de l'hôte a fini de jouer la prise en cours. */
  sceneFinie() { if (this.etat?.phase === 'scene') this.sceneHote = this.etat.echanges.length; }

  private noter() {
    const e = this.etat!;
    for (const f of e.faits) { this.journal.push({ k: ++this.seq, f }); }
    if (this.journal.length > 4 * L.faitsMax) this.journal = this.journal.slice(-2 * L.faitsMax);
    this.etat = lus(e);
  }

  /** Les faits nouveaux pour l'écran de l'hôte (à lire une fois). */
  faits(): Fait[] { const r = this.journal.filter((x) => x.k > this.lusHote).map((x) => x.f); this.lusHote = this.seq; return r; }

  /** Le duel vu par l'hôte (il est le côté 0). */
  vu(): EtatDuel | null { return this.etat && vue(this.etat, 0); }

  private suivreZones(maintenant: number) {
    const e = this.etat!;
    for (const q of [0, 1] as const) {
      const c = e.deux![q], avant = this.ouvertes[q];
      if (avant && (!c.ouverture || c.n !== avant.n)) this.fermees[q] = avant;
      this.ouvertes[q] = c.ouverture ? { n: c.n, o: c.ouverture } : null;
    }
    if (this.avantMoi && maintenant - this.avantMoi.a > L.rattrapageS) this.avantMoi = null;
  }

  private jouer(qui: Cote, acte: Omit<ActeDuel, 'id'>, maintenant: number) {
    let e = this.etat!;
    const phase = e.phase;
    // Les deux ont attaqué presque ensemble : si l'invité avait touché sa zone avant que l'hôte ne touche la sienne, la main est à lui.
    const snap = this.avantMoi;
    if (qui === 1 && acte.geste.g === 't' && acte.vu?.k.startsWith('o') && snap && e.phase !== 'garde' && e.echange?.qui !== 1 && (e.signe?.qui ?? e.echange?.qui) === 0) {
      const o = snap.e.deux![1].ouverture;
      // Chacun est jugé sur ce qu'il voyait (Corentin) : il a touché sa zone plus jeune que l'hôte la sienne.
      if (o && acte.vu.k === `o${snap.e.deux![1].n}` && acte.vu.a < o.age) {
        let x = jouerGeste(snap.e, 1, acte.geste, acte.vu, this.hasard);
        if (x.phase === 'signe') {
          for (let reste = maintenant - snap.a; reste > 1e-6;) { const pas = Math.min(L.pasS, reste); x = avancer(x, pas, this.hasard); reste -= pas; }
          this.etat = x; this.avantMoi = null; this.noter(); return;
        }
      }
    }
    if (qui === 0 && phase === 'garde') this.avantMoi = { e, a: maintenant };
    e = jouerGeste(e, qui, acte.geste, acte.vu, this.hasard, this.fermees[qui]);
    if (qui === 0 && e.phase === 'garde') this.avantMoi = null;
    this.etat = e;
    this.noter();
  }

  avancer(maintenant: number, gestes: GesteDuel[] = []) {
    const dt = this.horloge < 0 ? 0 : Math.min(L.retardMax, maintenant - this.horloge);
    this.horloge = maintenant;
    if (this.phase === 'fin' && this.revanches[0] && this.revanches[1] && this.profilInvite) this.commencer(maintenant);
    if (this.phase === 'depart' && maintenant >= this.departA) this.phase = 'duel';
    if (this.phase !== 'duel' || !this.etat) return;
    if (maintenant - this.vuInvite > L.absenceS) { this.abandon = 1; this.phase = 'fin'; return; }
    for (const g of gestes) this.jouer(0, { geste: g, vu: null }, maintenant);
    for (const a of this.aJouer) { this.jouer(1, a, maintenant); this.ack = a.id; }
    this.aJouer = [];
    // Une prise se joue : on attend la fin sur les deux écrans (ou `sceneMaxS`).
    let e = this.etat;
    if (e.phase === 'scene') {
      if (this.sceneA < 0) this.sceneA = maintenant;
      const k = e.echanges.length;
      if ((this.sceneHote >= k && this.scenesInvite >= k) || maintenant - this.sceneA > L.sceneMaxS) { this.etat = reprendre(e); this.sceneA = -1; this.noter(); }
    }
    for (let reste = dt; reste > 1e-6 && this.etat.phase !== 'fini';) {
      const pas = Math.min(L.pasS, reste);
      this.etat = avancer(this.etat, pas, this.hasard); this.noter(); this.suivreZones(maintenant);
      reste -= pas;
    }
    e = this.etat;
    if (e.phase === 'scene' && this.sceneA < 0) this.sceneA = maintenant;
    if (e.phase === 'fini') this.phase = 'fin';
  }

  silence(maintenant: number): number { return this.vuInvite < 0 ? 0 : Math.max(0, maintenant - this.vuInvite); }
  dans(maintenant: number): number { return this.phase === 'depart' ? Math.max(0, this.departA - maintenant) : 0; }
  /** L'hôte quitte le duel : l'invité gagne. */
  quitter() { if (this.phase !== 'fin') { this.abandon = 0; this.phase = 'fin'; } }

  message(maintenant: number, force = false): MessageHoteDuel | null {
    if (!this.etat) return null;
    if (!force && this.envoiA >= 0 && maintenant - this.envoiA < 1 / L.envoiHoteHz) return null;
    this.envoiA = maintenant;
    return {
      t: 'dh', n: ++this.n, ack: this.ack, phase: this.phase, dans: this.dans(maintenant), noms: [this.nom, this.nomInvite],
      e: pourInvite(this.etat), faits: this.journal.slice(-L.faitsMax), revanche: [...this.revanches], abandon: this.abandon, partie: this.partie,
    };
  }

  vainqueur(): Cote | null {
    if (this.abandon !== null) return autre(this.abandon);
    return this.etat?.phase === 'fini' ? this.etat.score.vainqueur : null;
  }
}

// ---------- L'invité ----------

/** Le duel côté invité : il envoie ses gestes (avec ce qu'il voyait), affiche le dernier état reçu, vieilli en attendant le suivant. */
export class InviteDuel {
  phase: PhaseDuelLigne = 'attente';
  dans = 0;
  abandon: Cote | null = null;
  noms: [string, string] = ['', ''];
  revanches: [boolean, boolean] = [false, false];
  partie = 0;
  private recu: EtatDuel | null = null;
  private recuA = -1;
  private dernierN = -1;
  private actes: ActeDuel[] = [];
  private prochain = 1;
  private n = 0;
  private envoiA = -1;
  private quitte = false;
  private veutRevanche = false;
  private scenes = 0;
  private lus = 0;
  private nouveaux: Fait[] = [];

  constructor(private readonly profil: ProfilDuel, private readonly nom = '') {}

  recevoir(m: MessageHoteDuel, maintenant: number) {
    if (m.n <= this.dernierN) return;
    this.dernierN = m.n; this.recuA = maintenant;
    if (this.quitte) return;
    if (m.partie !== this.partie) { this.partie = m.partie; this.scenes = 0; this.veutRevanche = false; this.lus = 0; this.actes = []; }
    this.phase = m.phase; this.dans = m.dans; this.abandon = m.abandon; this.noms = m.noms; this.revanches = m.revanche;
    this.actes = this.actes.filter((a) => a.id > m.ack);
    for (const x of m.faits) if (x.k > this.lus) { this.nouveaux.push(x.f); this.lus = x.k; }
    this.recu = m.e;
  }

  /** L'état reçu, vieilli jusqu'à maintenant (une demi-seconde au plus : au-delà, l'image se fige). Côtés d'origine. */
  etat(maintenant: number): EtatDuel | null {
    if (!this.recu) return null;
    return this.phase === 'duel' ? extrapoler(this.recu, Math.min(L.retardMax, Math.max(0, maintenant - this.recuA))) : this.recu;
  }
  /** Le duel vu par l'invité (il est le côté 0 de son écran). */
  vu(maintenant: number): EtatDuel | null { const e = this.etat(maintenant); return e && vue(e, 1); }

  /** Les faits nouveaux, vus de l'invité (à lire une fois). */
  faits(): Fait[] { const r = this.nouveaux.map((f) => ({ ...f, qui: autre(f.qui) })); this.nouveaux = []; return r; }

  /** L'invité fait un geste : il part au prochain envoi avec ce qu'il voyait, et sera répété jusqu'à ce que l'hôte l'ait reçu. */
  jouer(geste: GesteDuel, maintenant: number) {
    const e = this.etat(maintenant);
    if (this.phase !== 'duel' || !e || this.actes.length >= L.actesMax) return;
    this.actes.push({ id: this.prochain++, geste, vu: vuPour(e, 1, geste) });
  }

  /** L'écran de l'invité a fini de jouer la prise en cours. */
  sceneFinie(maintenant: number) { const e = this.etat(maintenant); if (e?.phase === 'scene') this.scenes = Math.max(this.scenes, e.echanges.length); }
  revanche() { if (this.phase === 'fin' && this.abandon === null) this.veutRevanche = true; }

  message(maintenant: number, force = false): MessageInviteDuel | null {
    if (!force && this.envoiA >= 0 && maintenant - this.envoiA < 1 / L.envoiInviteHz) return null;
    this.envoiA = maintenant;
    return { t: 'di', n: ++this.n, nom: this.nom, profil: this.profil, actes: [...this.actes], scenes: this.scenes, revanche: this.veutRevanche, quitte: this.quitte };
  }

  /** L'invité quitte le duel : ses prochains messages le disent à l'hôte, qui gagne. */
  quitter() { this.quitte = true; if (this.phase !== 'fin') { this.abandon = 1; this.phase = 'fin'; } }
  silence(maintenant: number): number { return this.recuA < 0 ? 0 : Math.max(0, maintenant - this.recuA); }
  hotePerdu(maintenant: number): boolean { return this.recuA >= 0 && maintenant - this.recuA > L.absenceS; }

  vainqueur(): Cote | null {
    if (this.abandon !== null) return autre(this.abandon);
    return this.recu?.phase === 'fini' ? this.recu.score.vainqueur : null;
  }
}
