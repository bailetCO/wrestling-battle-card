// L'ordinateur sur le tapis du combat au chrono (Corentin, 11/12/2026). Règles seulement : aucun affichage.
//
// QUELLE action jouer : c'est toujours le cerveau des combats du monde (cerveau.ts, niveaux et styles). Ici, on décide
// seulement OÙ il va (selon son style et son niveau), QUAND il lance (il hésite plus ou moins selon son niveau), quand
// il recule pour souffler (zone rouge, pas le niveau facile), quand il prend son Second souffle, et ce qu'il fait du
// bord du cercle (selon son niveau). La Lutte : son secours quand il ne peut plus rien payer, comme en cartes.
// Tous les chiffres : REGLES.combatChrono.ordi.

import { ACTIONS, REGLES } from './config';
import { choixCerveau, choixPossibles, coutChoix, type NiveauCerveau } from './cerveau';
import { souffleDispo, zoneEndurance } from './combat';
import { puissancePoussee,
  avancer, distanceLutteurs, lancer, phaseChrono, refusLancer, refusRepondre, refusSouffler, repondre, souffler,
  type EtatChrono, type OptionsChrono, type Point,
} from './combat-chrono';
import type { Hasard } from './hasard';
import type { StyleLutte } from './styles';
import type { Choix, Joueur } from './types';

const C = REGLES.combatChrono;
const O = C.ordi;
const autre = (j: Joueur): Joueur => (j === 0 ? 1 : 0);

// Ce dont il se souvient d'une image à la suivante.
export interface MemoireTapis {
  attente: number | null; // secondes d'hésitation qui restent avant de lancer (null : pas encore à portée)
  souffle: number; // secondes de recul qui restent (il souffle)
  repos: number; // secondes avant de pouvoir souffler de nouveau
  sansEchange: number; // secondes depuis le dernier échange (patience du style « attend »)
  ressort: number; // secondes hors de portée qui restent après un échange (style « entreSort »)
  reaction: number | null; // secondes avant de répondre à la technique qui arrive (null : rien n'arrive)
  oubliPassivite: boolean | null; // la pénalité de passivité approche : y pense-t-il ? (null : pas encore tiré)
}
export const memoireTapis = (): MemoireTapis => ({ attente: null, souffle: 0, repos: 0, sansEchange: 0, ressort: 0, reaction: null, oubliPassivite: null });

// `souffler` : il prend son Second souffle maintenant (il reste immobile, REGLES.combatChrono.souffle).
export interface DecisionTapis { vitesse: Point; lancer: Choix | null; repondre: Choix | null; souffler: boolean; memoire: MemoireTapis }

const norme = (p: Point): number => Math.hypot(p.x, p.z);
const vers = (de: Point, a: Point, vitesse: number): Point => {
  const d = { x: a.x - de.x, z: a.z - de.z }, n = norme(d);
  return n < 1e-6 ? { x: 0, z: 0 } : { x: (d.x / n) * vitesse, z: (d.z / n) * vitesse };
};

// Le choix du cerveau, parmi les touches prêtes. Il ne fuit jamais ; Lutte et Second souffle ne se jouent pas ici.
function choisir(e: EtatChrono, j: Joueur, niveau: NiveauCerveau, style: StyleLutte | null, hasard: Hasard, refus: (c: Choix) => string | null): Choix | null {
  const voulu = choixCerveau(e.combat, j, hasard, niveau, style);
  if (refus(voulu) === null) return voulu;
  return choixPossibles(e.combat, j).find((c) => refus(c) === null) ?? null;
}

// Où il veut se tenir : à `distance` de l'adversaire. Les niveaux qui poussent se placent entre le centre et lui.
function place(e: EtatChrono, j: Joueur, niveau: NiveauCerveau, distance: number): Point {
  const moi = e.pos[j], lui = e.pos[autre(j)];
  let dir = { x: moi.x - lui.x, z: moi.z - lui.z }; // de lui vers moi : je reste de mon côté
  if (O.bord.pousse.includes(niveau) && norme(lui) > 0.3) dir = { x: -lui.x, z: -lui.z }; // de lui vers le centre
  const n = norme(dir) || 1;
  return { x: lui.x + (dir.x / n) * distance, z: lui.z + (dir.z / n) * distance };
}

// Ce que fait l'ordinateur pendant les `dt` prochaines secondes.
export function deciderTapis(
  e: EtatChrono, j: Joueur, niveau: NiveauCerveau, style: StyleLutte | null, memoire: MemoireTapis, dt: number, hasard: Hasard,
): DecisionTapis {
  const m: MemoireTapis = { ...memoire };
  const rien = { x: 0, z: 0 };
  const phase = phaseChrono(e);
  m.repos = Math.max(0, m.repos - dt);
  if (e.combat.termine || e.souffle[j] > 0) return { vitesse: rien, lancer: null, repondre: null, souffler: false, memoire: m };

  // Une technique arrive : il répond tout de suite, avec le choix du cerveau.
  if (phase === 'fenetre') {
    m.sansEchange = 0;
    m.attente = null;
    m.ressort = O.ressort;
    if (e.echange!.attaquant === j) return { vitesse: rien, lancer: null, repondre: null, souffler: false, memoire: m };
    // Son temps de réaction, selon son niveau ; plus long que la fenêtre : il ne répond pas à temps.
    if (m.reaction === null) {
      const [min, max] = O.reponse[niveau];
      m.reaction = min + (max - min) * hasard();
    }
    m.reaction -= dt;
    const rep = m.reaction <= 0 ? choisir(e, j, niveau, style, hasard, (c) => refusRepondre(e, j, c)) : null;
    return { vitesse: rien, lancer: null, repondre: rep, souffler: false, memoire: m };
  }
  m.reaction = null;
  if (phase === 'cinematique') return { vitesse: rien, lancer: null, repondre: null, souffler: false, memoire: m };

  m.sansEchange += dt;
  const l = e.combat.joueurs[j];
  const maniere = O.styles[style ?? 'equilibre'];
  const vitesse = C.vitesse * O.vitesse[niveau];
  const d = distanceLutteurs(e);
  const moi = e.pos[j], lui = e.pos[autre(j)];

  // Souffler : dans le rouge, il recule hors de portée quelques secondes (pas le niveau facile).
  if (!(e.sansAttaque[j] >= C.passivite.secondes - O.passivite.marge) && m.souffle <= 0 && m.repos <= 0 && O.souffle.niveaux.includes(niveau) && zoneEndurance(l.endurance, l.def.enduranceMax, l.def) === 'rouge') {
    m.souffle = O.souffle.duree;
    m.repos = O.souffle.duree + O.souffle.repos;
  }
  // Passivité : quand la pénalité approche, il va au contact et lance une attaque (s'il y pense).
  // (Les deux passivités : 15 s sans attaque, ou encore un échange sans attaquer et ce serait le 3e de suite.)
  const menace = e.sansAttaque[j] >= C.passivite.secondes - O.passivite.marge || l.toursSansAttaque >= REGLES.pression.tours - 1;
  if (!menace) m.oubliPassivite = null;
  else if (m.oubliPassivite === null) m.oubliPassivite = hasard() < (O.passivite.oubli[niveau] ?? 0);
  // L'adversaire prend son Second souffle : les niveaux qui le savent foncent et attaquent (1 point de plus).
  const proie = e.souffle[autre(j)] > 0 && O.souffle.punit.includes(niveau);
  const presse = (menace && m.oubliPassivite === false) || proie;
  // Son propre Second souffle : ces niveaux s'écartent d'abord, puis le prennent hors de portée.
  const secondSouffle = !presse && phase === 'libre' && souffleDispo(e.combat, j);
  let souffle = false;
  let but: Point;
  let lance = true;
  if (presse) {
    m.souffle = 0;
    but = place(e, j, niveau, O.distance.presse);
  } else if (secondSouffle && O.souffle.niveaux.includes(niveau)) {
    but = place(e, j, 'normal', O.souffle.distance);
    lance = false;
    souffle = d >= O.souffle.distance - O.souffle.marge && refusSouffler(e, j) === null;
  } else if (m.souffle > 0) {
    m.souffle = Math.max(0, m.souffle - dt);
    but = place(e, j, 'normal', O.souffle.distance); // il s'écarte de son côté, sans chercher à pousser
    lance = false;
  } else if (maniere === 'entreSort' && m.ressort > 0) {
    m.ressort = Math.max(0, m.ressort - dt);
    but = place(e, j, niveau, C.portee + 0.5);
    lance = false;
  } else if (maniere === 'attend' && m.sansEchange < O.patience && d > C.portee) {
    but = { x: 0, z: 0 }; // il tient le centre et laisse venir
  } else if (d <= C.portee && O.pousse.niveaux.includes(niveau) && zoneEndurance(l.endurance, l.def.enduranceMax, l.def) === 'verte'
    && puissancePoussee(e, j) >= puissancePoussee(e, autre(j)) * O.pousse.marge) {
    but = lui; // il domine au contact : il avance sur lui pour le faire reculer (et le sortir du cercle)
  } else {
    but = place(e, j, niveau, O.distance[maniere]);
  }

  // Le bord : près du bord, les niveaux qui y font attention reviennent d'abord vers le centre.
  // Il s'arrête quand il est à peu près en place, et ralentit en arrivant : sans cela, deux lutteurs qui se cherchent
  // se dépassent et repartent sans fin (vu en simulation : aucun échange, seulement des passivités).
  const ecart = norme({ x: but.x - moi.x, z: but.z - moi.z });
  let v = ecart < O.tolerance ? rien : vers(moi, but, Math.min(vitesse, (0.5 * ecart) / dt));
  if (O.bord.evite.includes(niveau)) {
    const apres = { x: moi.x + v.x * dt, z: moi.z + v.z * dt };
    const limite = C.tapis.rayon - O.bord.marge;
    if (norme(apres) > limite && norme(apres) >= norme(moi)) {
      // Il glisse le long du bord, en s'éloignant de l'adversaire, plutôt que de sortir.
      const tangente = { x: -moi.z, z: moi.x };
      const sens = tangente.x * (moi.x - lui.x) + tangente.z * (moi.z - lui.z) >= 0 ? 1 : -1;
      const dedans = vers(moi, { x: 0, z: 0 }, vitesse * 0.6), cote = vers({ x: 0, z: 0 }, tangente, vitesse * 0.8 * sens);
      v = { x: dedans.x + cote.x, z: dedans.z + cote.z };
    }
  }

  // Lancer : à portée, après son temps d'hésitation.
  let choix: Choix | null = null;
  if (!lance || d > C.portee) m.attente = null;
  else {
    if (m.attente === null) {
      const [min, max] = O.attente[niveau];
      m.attente = min + (max - min) * hasard();
    }
    m.attente -= dt;
    if (presse) {
      // Une attaque, tout de suite : celle du cerveau si c'en est une, sinon la moins chère de ses attaques prêtes.
      const attaque = (c: Choix): string | null => (c.action !== 'lutte' && c.action !== 'souffle' && ACTIONS[c.action].famille === 'attaque' ? refusLancer(e, j, c) : 'pas une attaque');
      const pretes = choixPossibles(e.combat, j).filter((c) => attaque(c) === null).sort((a, b) => coutChoix(e.combat, j, a) - coutChoix(e.combat, j, b));
      const voulu = choixCerveau(e.combat, j, hasard, niveau, style);
      choix = attaque(voulu) === null ? voulu : pretes[0] ?? null;
    } else if (m.attente <= 0 && secondSouffle && choixCerveau(e.combat, j, hasard, niveau, style).action === 'souffle' && refusSouffler(e, j) === null) {
      souffle = true; // le facile le prend là où il est, quand son cerveau le choisit : à portée, c'est risqué
      m.attente = null;
    } else if (m.attente <= 0) {
      choix = choisir(e, j, niveau, style, hasard, (c) => refusLancer(e, j, c));
      if (choix) m.attente = null; // sinon : ses touches rechargent, il réessaie à l'image suivante
    }
  }
  return { vitesse: souffle ? rien : v, lancer: souffle ? null : choix, repondre: null, souffler: souffle, memoire: m };
}

export interface CoteTapis { niveau: NiveauCerveau; style: StyleLutte | null }

// Un pas de combat entre deux lutteurs dirigés par l'ordinateur (essais et simulation).
export function pasOrdiContreOrdi(
  etat: EtatChrono, cotes: [CoteTapis, CoteTapis], memoires: [MemoireTapis, MemoireTapis], dt: number, hasard: Hasard, options: OptionsChrono = {},
): { etat: EtatChrono; memoires: [MemoireTapis, MemoireTapis] } {
  let e = etat;
  const d = ([0, 1] as Joueur[]).map((j) => deciderTapis(e, j, cotes[j].niveau, cotes[j].style, memoires[j], dt, hasard)) as [DecisionTapis, DecisionTapis];
  for (const j of [0, 1] as Joueur[]) {
    if (d[j].repondre && refusRepondre(e, j, d[j].repondre!) === null) e = repondre(e, j, d[j].repondre!, hasard, options);
    else if (d[j].souffler && refusSouffler(e, j) === null) e = souffler(e, j);
    else if (d[j].lancer && refusLancer(e, j, d[j].lancer!) === null) e = lancer(e, j, d[j].lancer!);
  }
  e = avancer(e, dt, [d[0].vitesse, d[1].vitesse], hasard, options);
  return { etat: e, memoires: [d[0].memoire, d[1].memoire] };
}
