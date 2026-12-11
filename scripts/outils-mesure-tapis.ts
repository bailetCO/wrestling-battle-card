// Mesure du combat au chrono (tapis 3D) : un joueur simulé « qui sait jouer » contre l'ordinateur, de bout en bout.
// Sert à `npm run tapis`. Le joueur simulé choisit ses actions comme le joueur expérimenté des cartes
// (scripts/outils-mesure.ts) ; sur le tapis, il a des réflexes d'humain : il hésite avant de lancer, met du temps à
// répondre (et rate parfois la fenêtre de très près), recule pour souffler dans le rouge, évite le bord et la
// passivité, et s'écarte en fin de période quand il mène. Ce qu'il sait de la technique qui arrive dépend du niveau
// de l'adversaire (REGLES.combatChrono.vue) : le nom (il répond au mieux), le geste (il le reconnaît une fois sur
// deux), ou un simple signal (il ne sait rien). C'est une approximation : à confirmer au doigt, tapis affiché.

import { ACTIONS, LUTTEURS, REGLES } from '../src/moteur/config';
import { occasionDos, ordiPrendLeDos, souffleDispo, zoneEndurance } from '../src/moteur/combat';
import type { NiveauCerveau } from '../src/moteur/cerveau';
import { choixFort } from '../src/moteur/ia';
import { creerHasard, choisirParmi, type Hasard } from '../src/moteur/hasard';
import {
  avancer, creerCombatChrono, distanceLutteurs, lancer, phaseChrono, prendreLeDosChrono, refusLancer, refusRepondre,
  refusSouffler, repondre, souffler, vueDeLAttaque, type EtatChrono, type Point,
} from '../src/moteur/combat-chrono';
import { deciderTapis, memoireTapis } from '../src/moteur/cerveau-tapis';
import { styleDeLaCarte, type StyleLutte } from '../src/moteur/styles';
import type { Choix, DefLutteur } from '../src/moteur/types';
import { meilleure, type Candidat } from './outils-mesure';

const C = REGLES.combatChrono;
// Les réflexes du joueur simulé (secondes, mètres). Réglables pour voir ce qu'ils changent.
export const JOUEUR = {
  hesitation: [0.6, 1.4] as [number, number], reaction: [0.45, 0.95] as [number, number],
  reconnaitGeste: 0.5, distance: 1.2, souffle: 3, repos: 6, margeBord: 1, margePassivite: 4, finPeriode: 4, chanceDos: 0.85,
};

interface MemoireJoueur { attente: number | null; reaction: number | null; souffle: number; repos: number }
const norme = (p: Point) => Math.hypot(p.x, p.z);
const vers = (de: Point, a: Point, v: number): Point => { const d = { x: a.x - de.x, z: a.z - de.z }, n = norme(d); return n < 1e-6 ? { x: 0, z: 0 } : { x: (d.x / n) * v, z: (d.z / n) * v }; };
const estAttaque = (c: Choix) => c.action !== 'lutte' && c.action !== 'souffle' && ACTIONS[c.action].famille === 'attaque';

function decisionJoueur(e: EtatChrono, m: MemoireJoueur, dt: number, h: Hasard, niveauAdverse: NiveauCerveau) {
  const rien = { x: 0, z: 0 };
  const sortie = { vitesse: rien as Point, lancer: null as Choix | null, repondre: null as Choix | null, souffler: false };
  if (e.souffle[0] > 0) return sortie;
  m.repos = Math.max(0, m.repos - dt);
  const phase = phaseChrono(e);
  if (phase === 'fenetre') {
    m.attente = null;
    if (e.echange!.attaquant === 0) return sortie;
    if (m.reaction === null) m.reaction = JOUEUR.reaction[0] + (JOUEUR.reaction[1] - JOUEUR.reaction[0]) * h();
    m.reaction -= dt;
    if (m.reaction > 0) return sortie;
    const vue = vueDeLAttaque(niveauAdverse);
    const sait = e.echange!.choix.action !== 'lutte' && (vue === 'nom' || (vue === 'geste' && h() < JOUEUR.reconnaitGeste));
    const pret = (c: Candidat) => refusRepondre(e, 0, c) === null;
    const venue = e.echange!.choix as Candidat;
    let rep = sait ? meilleure(e.combat, 0, [{ action: venue.action, speciale: !!venue.speciale }], pret) : choixFort(e.combat, 0, h);
    if (!rep || refusRepondre(e, 0, rep) !== null) rep = meilleure(e.combat, 0, [{ action: 'attaque_base', speciale: false }], pret);
    if (!rep && refusRepondre(e, 0, { action: 'lutte' }) === null) rep = { action: 'lutte' };
    sortie.repondre = rep;
    return sortie;
  }
  m.reaction = null;
  if (phase === 'cinematique') return sortie;

  const l = e.combat.joueurs[0], adv = e.combat.joueurs[1], moi = e.pos[0], lui = e.pos[1], d = distanceLutteurs(e);
  // Il fonce aussi sur l'ordinateur qui prend son Second souffle, pour l'attaquer.
  const menace = e.sansAttaque[0] >= C.passivite.secondes - JOUEUR.margePassivite || e.souffle[1] > 0;
  const secondSouffle = !menace && phase === 'libre' && souffleDispo(e.combat, 0);
  if (!menace && m.souffle <= 0 && m.repos <= 0 && zoneEndurance(l.endurance, l.def.enduranceMax, l.def) === 'rouge') { m.souffle = JOUEUR.souffle; m.repos = JOUEUR.souffle + JOUEUR.repos; }
  const gereLaFin = !menace && l.score > adv.score && e.reste <= JOUEUR.finPeriode;
  let distance = JOUEUR.distance, lance = true;
  if (menace) m.souffle = 0;
  if (secondSouffle) {
    distance = 2.5; lance = false;
    if (d >= 2.3 && refusSouffler(e, 0) === null) { sortie.souffler = true; return sortie; }
  } else if (m.souffle > 0 || gereLaFin) { m.souffle = Math.max(0, m.souffle - dt); distance = 2.5; lance = false; }
  const dir = { x: moi.x - lui.x, z: moi.z - lui.z }, n = norme(dir) || 1;
  const but = { x: lui.x + (dir.x / n) * distance, z: lui.z + (dir.z / n) * distance };
  const ecart = norme({ x: but.x - moi.x, z: but.z - moi.z });
  let v = ecart < 0.15 ? rien : vers(moi, but, Math.min(C.vitesse, (0.5 * ecart) / dt));
  const apres = { x: moi.x + v.x * dt, z: moi.z + v.z * dt };
  if (norme(apres) > C.tapis.rayon - JOUEUR.margeBord && norme(apres) >= norme(moi)) {
    const t = { x: -moi.z, z: moi.x }, sens = t.x * dir.x + t.z * dir.z >= 0 ? 1 : -1;
    const dedans = vers(moi, { x: 0, z: 0 }, C.vitesse * 0.6), cote = vers({ x: 0, z: 0 }, t, C.vitesse * 0.8 * sens);
    v = { x: dedans.x + cote.x, z: dedans.z + cote.z };
  }
  sortie.vitesse = v;
  if (!lance || d > C.portee) { m.attente = null; return sortie; }
  if (m.attente === null) m.attente = JOUEUR.hesitation[0] + (JOUEUR.hesitation[1] - JOUEUR.hesitation[0]) * h();
  m.attente -= dt;
  if (m.attente > 0 && !menace) return sortie;
  const pret = (c: Candidat) => refusLancer(e, 0, c) === null && (!menace || estAttaque(c));
  let choix: Choix | null = choixFort(e.combat, 0, h);
  if (!pret(choix as Candidat)) choix = meilleure(e.combat, 0, [{ action: 'defense', speciale: false }, { action: 'attaque_base', speciale: false }, { action: 'contre', speciale: false }], pret);
  if (!choix && refusLancer(e, 0, { action: 'lutte' }) === null) choix = { action: 'lutte' };
  if (choix) m.attente = null;
  sortie.lancer = choix;
  return sortie;
}

export interface ResultatTapis {
  gagne: boolean; duree: number; echanges: number; periodes: number; auTemps: number; aLEcart: number; tombe: boolean;
  sorties: [number, number]; passivites: [number, number]; sansReponse: [number, number];
  souffles: [number, number]; soufflesPunis: [number, number]; luttes: [number, number]; // pris par ce lutteur
}

// Un combat entier : le joueur simulé (0) contre l'ordinateur (1). `pas` : secondes par image.
export function combatTapis(graine: number, niveau: NiveauCerveau, cartes?: [DefLutteur, DefLutteur], style?: StyleLutte | null, pas = 0.1): ResultatTapis {
  const h = creerHasard(graine), hj = creerHasard((graine * 31 + 17) >>> 0);
  const a = cartes?.[0] ?? choisirParmi(hj, LUTTEURS), b = cartes?.[1] ?? choisirParmi(hj, LUTTEURS);
  const styleOrdi = style === undefined ? styleDeLaCarte(b) : style;
  let e = creerCombatChrono(a, b), mo = memoireTapis(), t = 0, vus = 0;
  const mj: MemoireJoueur = { attente: null, reaction: null, souffle: 0, repos: 0 };
  while (!e.combat.termine && t < 600) {
    const dj = decisionJoueur(e, mj, pas, hj, niveau), dord = deciderTapis(e, 1, niveau, styleOrdi, mo, pas, h);
    mo = dord.memoire;
    const avant = e.combat.tourGlobal;
    if (dj.repondre && refusRepondre(e, 0, dj.repondre) === null) e = repondre(e, 0, dj.repondre, h);
    else if (dord.repondre && refusRepondre(e, 1, dord.repondre) === null) e = repondre(e, 1, dord.repondre, h);
    else {
      if (dj.souffler && refusSouffler(e, 0) === null) e = souffler(e, 0);
      if (dord.souffler && refusSouffler(e, 1) === null) e = souffler(e, 1);
      if (dj.lancer && refusLancer(e, 0, dj.lancer) === null) e = lancer(e, 0, dj.lancer);
      else if (dord.lancer && refusLancer(e, 1, dord.lancer) === null) e = lancer(e, 1, dord.lancer);
    }
    e = avancer(e, pas, [dj.vitesse, dord.vitesse], h);
    if (e.combat.tourGlobal !== avant) {
      const dos = occasionDos(e.combat);
      if (dos === 0) { if (hj() < JOUEUR.chanceDos) e = prendreLeDosChrono(e, 0, 400); }
      else if (dos === 1 && ordiPrendLeDos(e.combat, 1, h, niveau)) e = prendreLeDosChrono(e, 1, 0);
    }
    t += pas;
    vus = e.combat.journal.length;
  }
  void vus;
  const J = e.combat.journal, noms = [a.nom, b.nom];
  const compte = (re: RegExp, j: number) => J.filter((l) => re.test(l) && l.startsWith(noms[j])).length;
  return {
    gagne: e.combat.vainqueur === 0, duree: t, echanges: e.combat.tourGlobal - 1,
    periodes: J.filter((l) => /^Période \d gagnée/.test(l)).length,
    auTemps: J.filter((l) => /^Période \d gagnée.*temps écoulé/.test(l)).length,
    aLEcart: J.filter((l) => /^Période \d gagnée.*supériorité/.test(l)).length,
    tombe: e.combat.finPar === 'tombe',
    // Points marqués PAR ce lutteur grâce à la sortie ou à la passivité de l'autre.
    sorties: [compte(/marque .*\(sortie de zone\)/, 0), compte(/marque .*\(sortie de zone\)/, 1)],
    passivites: [compte(/marque .*\(passivité adverse\)/, 0), compte(/marque .*\(passivité adverse\)/, 1)],
    sansReponse: [compte(/ne répond pas à temps/, 0), compte(/ne répond pas à temps/, 1)],
    souffles: [compte(/reprend son souffle/, 0), compte(/reprend son souffle/, 1)],
    soufflesPunis: [0, 1].map((j) => J.filter((l) => l.includes(`(${noms[j]} souffle pendant l'attaque)`)).length) as [number, number],
    luttes: [0, 1].map((j) => J.filter((l) => /^Période/.test(l) && l.includes(`${noms[j]} (Lutte)`)).length) as [number, number],
  };
}
