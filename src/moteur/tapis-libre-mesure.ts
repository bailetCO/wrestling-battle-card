// La séquence officielle de mesure du Tapis Libre (Corentin, 22/12/2026, lot F2.2) : 90 secondes de lutte libre où le script pilote
// les deux lutteurs (aucune commande humaine). Elle est entièrement déterministe : les mêmes pas donnent exactement les mêmes états et
// les mêmes événements. Elle sert à mesurer la fluidité avant et après une correction (WBC-04) : un directeur créatif note chaque
// tranche de 1 à 5 (`TRANCHES_MESURE`). Aucun affichage ici. La page raconte d'abord `s.depart` (le coup d'envoi), puis, à chaque pas :
//   const ev = avancer(e, PAS, commandesMesure(s, e), hasardMesure(s)); avancerMesure(s, e, ev, PAS);
// jusqu'à `s.fini`. Les règles sont celles du combat (tapis-libre.ts, inchangé) ; le script ne fait que donner les commandes, un hasard
// fixe, et entretenir le combat (pas de passivité, l'arbitre relève plus tôt). Tous les chiffres : REGLES.combat3d.tapisLibre.mesure.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { attaqueDe, autre, avancer, coupDEnvoi, distance, peutLancer, tapisNeuf, viseSol, type Commande, type EtatTapis, type Evenement, type Point, type Qui } from './tapis-libre';

const C = REGLES.combat3d.tapisLibre, M = C.mesure;

export interface TrancheMesure { id: string; nom: string; debutS: number; finS: number }
/** Les neuf tranches de la grille de notation, dans l'ordre. */
export const TRANCHES_MESURE: readonly TrancheMesure[] = M.tranches;

export interface SequenceMesure {
  /** Secondes de la séquence (le chrono du combat, lui, s'arrête pendant les replacements). */ t: number;
  /** La tranche en cours (son rang dans TRANCHES_MESURE). */ tranche: number; fini: boolean;
  /** Les événements du départ (le coup d'envoi) : la page les raconte avant le premier pas. */ depart: Evenement[];
  /** La durée du dernier pas : au sol, le lutteur 0 vise son doré pour le pas suivant. */ pas: number;
  /** Les actions déjà faites (`tranche:lutteur`) : chacune n'est faite qu'une fois. */ faits: string[];
  /** Les places des deux lutteurs au début de la tranche en cours (la marche part de là, le cercle aussi). */ reperes: [Point, Point];
  /** La tranche de la dernière prise lancée, et le sol en cours : depuis quand (secondes de la séquence), amené par quelle prise. */
  prise: string | null; sol: { depuis: number; prise: string | null } | null;
}

const RIEN: Commande = { x: 0, z: 0 };
const EPS = 1e-9; // les secondes s'additionnent pas à pas : un cheveu de marge aux limites des tranches
const ATTAQUES = M.attaques, rangDe = (t: number) => { const i = TRANCHES_MESURE.findIndex((x) => t + EPS < x.finS); return i < 0 ? TRANCHES_MESURE.length - 1 : i; };
const copie = (e: EtatTapis): [Point, Point] => [{ ...e.l[0].pos }, { ...e.l[1].pos }];

/** Le combat de départ : la lutte libre, défense automatique des deux côtés. Le sprawl « à la main » de la tranche du contre n'a pas
 *  besoin du réglage `manuel` en lutte libre ; ce réglage ferait même rater toute feinte sur ce lutteur (il ne mord pas tout seul). */
export function etatMesure(): EtatTapis { return tapisNeuf({ mode: 'libre' }); }

/** Le début de la séquence : les deux lutteurs face à face sur leurs marques, puis le coup d'envoi (l'arbitre fait signe ; ses
 *  événements sont dans `depart`). Le chrono part après le signal. */
export function sequenceNeuve(e: EtatTapis): SequenceMesure {
  const m = C.depart.ecartM / 2;
  e.l[0].pos = { x: -m, z: 0 }; e.l[1].pos = { x: m, z: 0 };
  const depart = coupDEnvoi(e);
  return { t: 0, tranche: 0, fini: false, depart, pas: M.pasS, faits: [], reperes: copie(e), prise: null, sol: null };
}

/** Le hasard de la séquence : toujours le même tirage (`mesure.hasard` : 0, tout ce qui est tenté réussit). Jamais Math.random. */
export const hasardMesure = (_s: SequenceMesure): Hasard => () => M.hasard;

/** L'action de la tranche est-elle faite ? Garde, marche et cercle se jouent au temps : toujours faites. */
function faite(s: SequenceMesure, i: number): boolean {
  const id = TRANCHES_MESURE[i].id, A = ATTAQUES[id];
  if (id === 'feintes') return s.faits.includes('feintes:0') && s.faits.includes('feintes:1');
  if (A) return s.faits.includes(`${id}:${A.qui}`);
  return id !== 'sol' || s.faits.includes('sol:0');
}
/** La tranche dont on joue l'action : la première pas encore faite jusqu'à celle en cours. Si une prise déborde, la suivante part dès
 *  que le combat reprend debout. */
const actionEnCours = (s: SequenceMesure): number => { for (let i = 0; i < s.tranche; i++) if (!faite(s, i)) return i; return s.tranche; };

/** Le joystick qui mène `j` vers le point `but`, plus doucement à l'arrivée, au plus `max`. `suivre` : la vitesse (m/s) d'un but qui
 *  bouge, ajoutée telle quelle (le cercle). */
function vers(e: EtatTapis, j: Qui, but: Point, max: number, suivre: Point = { x: 0, z: 0 }): Commande {
  const p = e.l[j].pos, x = suivre.x / C.vitesseMS + (but.x - p.x) * M.gain, z = suivre.z / C.vitesseMS + (but.z - p.z) * M.gain, n = Math.hypot(x, z);
  const k = n > max ? max / n : 1;
  return { x: x * k, z: z * k };
}
/** Marche et recul : le lutteur 0 avance vers l'autre, qui recule d'autant (la distance ne change pas), puis ils reviennent. */
function marche(s: SequenceMesure, e: EtatTapis, dans: number): [Commande, Commande] {
  const K = M.marche;
  if (dans < K.avanceS) return [RIEN, RIEN];
  const [a, b] = s.reperes, d = Math.hypot(b.x - a.x, b.z - a.z) || 1, k = dans < K.reculS ? K.ecartM / d : 0, u = { x: (b.x - a.x) * k, z: (b.z - a.z) * k };
  return [vers(e, 0, { x: a.x + u.x, z: a.z + u.z }, K.joystick), vers(e, 1, { x: b.x + u.x, z: b.z + u.z }, K.joystick)];
}
/** Les déplacements circulaires : chacun suit sa place sur un cercle autour du centre du tapis, face à face, en tournant. */
function cercle(s: SequenceMesure, e: EtatTapis, dans: number): [Commande, Commande] {
  const K = M.cercle, long = K.finS - K.debutS, w = (2 * Math.PI * K.tours) / long, tourne = dans >= K.debutS && dans < K.finS;
  const a = Math.atan2(s.reperes[0].z, s.reperes[0].x) + w * Math.min(long, Math.max(0, dans - K.debutS));
  const place = (j: Qui): Commande => {
    const c = Math.cos(a + j * Math.PI), sn = Math.sin(a + j * Math.PI), v = tourne ? w * K.rayonM : 0;
    return vers(e, j, { x: K.rayonM * c, z: K.rayonM * sn }, K.joystick, { x: -sn * v, z: c * v });
  };
  return [place(0), place(1)];
}
/** Réactivité et feintes : en garde, chacun feinte à son tour (Pré-action de loin) ; aucune attaque. */
function feintes(s: SequenceMesure, e: EtatTapis, dans: number): [Commande, Commande] {
  const une = (j: Qui): Commande => (!s.faits.includes(`feintes:${j}`) && dans >= M.feintes[j] && peutLancer(e, j, 'feinte') ? { ...RIEN, geste: 'feinte' } : RIEN);
  return [une(0), une(1)];
}
/** Une prise : l'attaquant se place à sa distance, l'autre l'attend en garde, puis il la lance. Tranche du contre : le défenseur
 *  sprawle à la main à la fin de l'élan (`sprawlPart`), au moment du contre. */
function attaque(s: SequenceMesure, e: EtatTapis, id: string, dans: number): [Commande, Commande] {
  const A = ATTAQUES[id], j = A.qui, o = autre(j), cmds: [Commande, Commande] = [RIEN, RIEN], g = e.l[j].geste;
  if (id === 'sprawl-contre' && g && attaqueDe(g.id) && g.age / g.duree >= M.sprawlPart && peutLancer(e, o, 'sprawl')) cmds[o] = { ...RIEN, geste: 'sprawl' };
  if (s.faits.includes(`${id}:${j}`) || dans < M.departS || g) return cmds;
  const lui = e.l[o].pos, moi = e.l[j].pos, d = distance(e) || 1, k = A.distanceM / d;
  cmds[j] = Math.abs(d - A.distanceM) <= M.presM && peutLancer(e, j, A.prise) ? { ...RIEN, geste: A.prise }
    : vers(e, j, { x: lui.x + (moi.x - lui.x) * k, z: lui.z + (moi.z - lui.z) * k }, M.joystick);
  return cmds;
}
/** Passage au sol : le lutteur 0, dessus, touche dès que le curseur est dans son doré (au pas suivant, quand le toucher compte). */
function retourner(s: SequenceMesure, e: EtatTapis, dans: number): Commande {
  if (s.faits.includes('sol:0') || e.sol!.dessus !== 0 || dans < M.retournementS || !peutLancer(e, 0, 'sol') || viseSol(e, 0, s.pas) === 'hors') return RIEN;
  return { ...RIEN, geste: 'sol' };
}

/** Ce que font les deux lutteurs à ce pas, selon la tranche (directions dans le repère du tapis, comme le joystick). */
export function commandesMesure(s: SequenceMesure, e: EtatTapis): [Commande, Commande] {
  if (s.fini) return [RIEN, RIEN];
  const T = TRANCHES_MESURE[actionEnCours(s)], dans = s.t - T.debutS;
  if (e.phase === 'sol') return [T.id === 'sol' ? retourner(s, e, dans) : RIEN, RIEN];
  if (e.phase !== 'debout') return [RIEN, RIEN];
  if (T.id === 'marche') return marche(s, e, dans);
  if (T.id === 'cercle') return cercle(s, e, dans);
  if (T.id === 'feintes') return feintes(s, e, dans);
  return ATTAQUES[T.id] ? attaque(s, e, T.id, dans) : [RIEN, RIEN]; // garde, ou après la prise : on attend en garde
}

/** À appeler après chaque pas du combat, avec ce qui vient de se passer : le temps, la tranche, les actions faites, la fin à 90 s.
 *  Entretient le combat : personne n'est passif ; l'endurance reste dans le vert (pas de tombé, mêmes vitesses) ; le sol amené par les
 *  prises de `arbitre` est relevé après `arbitreS` secondes. */
export function avancerMesure(s: SequenceMesure, e: EtatTapis, ev: readonly Evenement[], dt: number): void {
  if (s.fini) return;
  // Ce qui a été fait à ce pas : la feinte réussie, la prise partie (sa scène), le retournement.
  const T = TRANCHES_MESURE[actionEnCours(s)], A = ATTAQUES[T.id], fait = (x: string) => { if (!s.faits.includes(x)) s.faits.push(x); };
  for (const x of ev) {
    if (T.id === 'feintes' && x.type === 'annonce' && x.texte === 'Feinte !' && x.qui !== undefined) fait(`feintes:${x.qui}`);
    if (A && x.type === 'scene' && x.qui === A.qui) { fait(`${T.id}:${A.qui}`); s.prise = T.id; }
    if (T.id === 'sol' && x.type === 'points' && x.qui === 0 && x.texte === 'Ceinture') fait('sol:0');
    if (T.id === 'sol' && x.type === 'annonce' && x.qui === 0 && x.texte === 'Plaqué !') fait('sol:0');
  }
  s.t += dt; s.pas = dt;
  const rang = rangDe(s.t);
  if (rang !== s.tranche) { s.tranche = rang; s.reperes = copie(e); }
  for (const l of e.l) { l.calme = 0; l.endurance = Math.max(l.endurance, C.endurance.max * C.endurance.verte); }
  // Le sol : l'arbitre relève plus tôt. On avance l'horloge du sol d'un nombre entier d'allers-retours du curseur (le curseur et les
  // deux zones dorées restent exactement à leur place : rien ne saute à l'écran) ; au pas suivant, `sol.maxS` est atteint et l'arbitre
  // relève les lutteurs, comme dans un combat normal (« Debout ! », retour au centre en marchant, signal, « Luttez ! »).
  if (e.phase !== 'sol') s.sol = null;
  else {
    s.sol ??= { depuis: s.t, prise: s.prise };
    const sol = e.sol!, tour = 2 / C.sol.vitesse;
    if (s.sol.prise !== null && M.arbitre.includes(s.sol.prise) && s.t - s.sol.depuis + EPS >= M.arbitreS && sol.roule <= 0 && sol.age < C.sol.maxS) {
      const saut = Math.ceil((C.sol.maxS - sol.age) / tour) * tour;
      sol.age += saut; sol.depuis += saut;
    }
  }
  if (s.t + EPS >= M.dureeS) s.fini = true;
}

/** La séquence entière, sans affichage (pour les tests et les mesures hors de la page). `journal` : chaque événement avec l'instant de
 *  la séquence à la fin de son pas (le coup d'envoi à 0). */
export function jouerMesure(pas: number = M.pasS): { journal: { t: number; ev: Evenement }[]; score: [number, number]; etat: EtatTapis } {
  const e = etatMesure(), s = sequenceNeuve(e), journal = s.depart.map((ev) => ({ t: 0, ev }));
  while (!s.fini) {
    const ev = avancer(e, pas, commandesMesure(s, e), hasardMesure(s));
    avancerMesure(s, e, ev, pas);
    for (const x of ev) journal.push({ t: s.t, ev: x });
  }
  return { journal, score: [e.score[0], e.score[1]], etat: e };
}
