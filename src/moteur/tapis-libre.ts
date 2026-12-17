// Le Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026) : la lutte libre en déplacement libre. Règles seulement : aucun
// affichage ici. Deux lutteurs se déplacent sur le tapis (joystick), lancent des gestes (boutons) ; un geste d'attaque a un élan,
// pendant lequel l'autre peut réagir ; puis une scène filmée est jouée (réussie, bloquée, écrasée, contrée), les points tombent
// quand le corps touche le tapis, et le combat continue au sol ou debout. Les deux côtés suivent les mêmes règles (en ligne plus
// tard : l'adversaire sera un joueur). Tous les chiffres : REGLES.combat3d.tapisLibre. L'ordinateur : tapis-libre-ia.ts.
//
// `avancer` modifie l'état sur place (un combat simulé fait des milliers de pas) : pour garder un instant, le copier avant.
import { avanceesAction } from './action-monde';
import { dureeClip, imageClip, versionsDe, type Version } from './clip-a-deux';
import { ACTIONS } from './clips-releves';
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { instantsForts } from './impact';

const C = REGLES.combat3d.tapisLibre, STYLE = REGLES.combat3d.styles[C.style], F = REGLES.combat3d.fichiers, G = REGLES.combat3d.clips.gabarit;
/** La taille d'un lutteur, en mètres : les clips sont écrits en tailles. */
export const TAILLE_M = 1.75;

export type Qui = 0 | 1;
export const autre = (j: Qui): Qui => (j === 0 ? 1 : 0);
export interface Point { x: number; z: number }
export const ATTAQUES: readonly string[] = Object.keys(C.attaques);
export const PROJECTIONS: readonly string[] = ATTAQUES.filter((a) => C.attaques[a].famille === 'projection');
export type Defense = 'sprawl' | 'post';
/** Ce qu'un lutteur demande à cet instant : une direction (longueur 1 au plus, repère du tapis) et, parfois, un geste. Debout : une
 *  attaque (ATTAQUES), 'sprawl', 'post', 'feinte', 'snap'. Au sol : 'retourner' et 'tenir' (dessus), 'relever' et 'bloquer' (dessous). */
export interface Commande { x: number; z: number; geste?: string | null }

export interface Geste { id: string; age: number; duree: number; /** La défense de l'autre, et à quel moment de l'élan (0 à 1). */ reaction: { id: string; part: number } | null; grande: boolean }
export interface Lutteur {
  pos: Point; equilibre: number; endurance: number; /** La jauge de Grande Prise. */ grande: number;
  /** Ce qu'il fait : une attaque en élan, une feinte, un claquement, un sprawl ou un blocage. */ geste: Geste | null;
  /** Secondes sans pouvoir rien lancer (il a mordu, sa tête a été claquée, il a attaqué dans le vide). */ fige: number;
  recharge: number;
  /** Secondes depuis la fin de sa feinte : l'autre peut encore y mordre. */ feinteS: number;
  /** Secondes pendant lesquelles son attaque passe mieux (l'autre a mordu à sa feinte). */ bonus: number;
  /** Secondes debout sans attaquer, et s'il a déjà été averti. */ calme: number; averti: boolean;
  /** Il se déplace (0 à 1), pour l'affichage ; `vers` : vers l'autre (1) ou en reculant (-1). */ allure: number; vers: number;
}
export interface Scene {
  action: string; version: Version; /** Celui qui joue l'attaquant du clip. */ meneur: Qui; titre: string;
  /** Là où le clip est posé : le milieu des deux au départ, et la direction de l'attaquant vers le défenseur. */ milieu: Point; cap: number;
  /** Le morceau du clip (secondes de clip), le temps réel passé et la durée réelle. */ de: number; jusqua: number; age: number; duree: number;
  points: { qui: Qui; n: number; raison: string; /** L'instant réel où ils tombent. */ a: number; faits: boolean } | null;
  suite: { type: 'debout' } | { type: 'sol'; dessus: Qui };
}
export interface Sol { dessus: Qui; age: number; geste: (Geste & { qui: Qui }) | null; retournements: number; /** Secondes de retournement encore à jouer. */ roule: number }
export type Phase = 'debout' | 'scene' | 'sol' | 'pause' | 'fin';
export type RaisonFin = 'ecart' | 'tombe' | 'temps' | 'criteres' | 'or';
export interface Evenement { type: 'annonce' | 'points' | 'fin' | 'scene' | 'centre'; texte?: string; sous?: string; qui?: Qui; n?: number; ton?: 'or' | 'rouge' | 'bleu' | '' }
export interface EtatTapis {
  phase: Phase; /** Secondes qui restent dans la période. */ temps: number; periode: number; orPoint: boolean;
  score: [number, number]; plusGrosse: [number, number]; dernier: Qui | null;
  l: [Lutteur, Lutteur]; scene: Scene | null; sol: Sol | null; pause: { reste: number; suite: 'debout' | 'periode' } | null;
  gagnant: Qui | null; fin: RaisonFin | null;
  /** L'élan des attaques de chacun, multiplié (l'ordinateur débutant attaque plus lentement : on peut le lire). */ elan: [number, number];
}

const lutteurNeuf = (x: number): Lutteur => ({ pos: { x, z: 0 }, equilibre: C.equilibre.max, endurance: C.endurance.max, grande: 0, geste: null, fige: 0, recharge: 0, feinteS: Infinity, bonus: 0, calme: 0, averti: false, allure: 0, vers: 0 });
export function tapisNeuf(o: { elan?: [number, number] } = {}): EtatTapis {
  return {
    phase: 'debout', temps: C.periodeS, periode: 1, orPoint: false, score: [0, 0], plusGrosse: [0, 0], dernier: null,
    l: [lutteurNeuf(-C.depart.ecartM / 2), lutteurNeuf(C.depart.ecartM / 2)], scene: null, sol: null, pause: null, gagnant: null, fin: null, elan: o.elan ?? [1, 1],
  };
}

// ---------- Mesures ----------
export const distance = (e: EtatTapis): number => Math.hypot(e.l[1].pos.x - e.l[0].pos.x, e.l[1].pos.z - e.l[0].pos.z);
/** La direction de `j` vers l'autre (angle : 0 vers +z, π/2 vers +x). */
export const capVers = (e: EtatTapis, j: Qui): number => { const a = e.l[j].pos, b = e.l[autre(j)].pos; return Math.atan2(b.x - a.x, b.z - a.z); };
export type Zone = 'verte' | 'orange' | 'rouge';
export const zoneEndurance = (endurance: number): Zone => { const p = endurance / C.endurance.max; return p >= C.endurance.verte ? 'verte' : p >= C.endurance.orange ? 'orange' : 'rouge'; };
const effet = (l: Lutteur) => C.endurance.effet[zoneEndurance(l.endurance)];
export const grandePrete = (l: Lutteur) => l.grande >= C.grande.max;
const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const libre = (l: Lutteur) => !l.geste && l.fige <= 0 && l.recharge <= 0;
/** Ce lutteur peut-il lancer ce geste maintenant ? (L'écran grise le bouton sinon.) */
export function peutLancer(e: EtatTapis, j: Qui, id: string): boolean {
  const l = e.l[j];
  if (e.phase === 'sol') {
    const s = e.sol!; if (s.roule > 0) return false;
    const dessus = s.dessus === j;
    if (id === 'retourner') return dessus && !s.geste && l.recharge <= 0;
    if (id === 'relever') return !dessus && !s.geste && l.recharge <= 0;
    if (id === 'tenir') return dessus && s.geste?.id === 'relever' && !s.geste.reaction;
    if (id === 'bloquer') return !dessus && s.geste?.id === 'retourner' && !s.geste.reaction;
    return false;
  }
  if (e.phase !== 'debout' || !libre(l)) return false;
  const A = C.attaques[id], d = distance(e);
  if (A) return d >= A.portee[0] - 0.25 && d <= A.portee[1];
  if (id === 'snap') return d <= C.snap.portee;
  return id === 'sprawl' || id === 'post' || id === 'feinte';
}
/** La chance qu'une attaque passe sans défense (0 à 1). */
export function chanceAttaque(e: EtatTapis, j: Qui, id: string): number {
  const A = C.attaques[id], a = e.l[j], d = e.l[autre(j)];
  const p = A.chance + A.parEquilibre * (1 - d.equilibre / C.equilibre.max) + (a.bonus > 0 ? C.bonusFeinte.chance : 0) - (a.equilibre < C.malus.equilibreBas ? C.malus.attaqueDesequilibree : 0);
  return borne(p * effet(a), 0.03, 0.95);
}

// ---------- Les scènes ----------
/** La scène jouée pour une prise et son issue (le soulevé n'a que sa réussite : bloqué ou écrasé, c'est la double jambe). */
export function clipPour(id: string, version: Version): string {
  if (version === 'reussie') return id;
  const a = C.scenes[id]?.[version] ?? id;
  return versionsDe(a).includes(version) ? a : 'double-jambe';
}
/** Pendant l'élan, on voit le début de la prise, jusqu'à cette seconde du clip ; la scène repart de là (les issues sont les mêmes jusque-là). */
export const elanClip = (id: string): number => Math.min(C.elan.maxS, (ACTIONS[id]?.branche ?? 0) * C.elan.part);
/** L'instant du clip où le corps tombe (le dernier choc), pour les issues où quelqu'un va au sol. */
export const chuteDe = (action: string, version: Version): number | null => (version === 'bloquee' ? null : instantsForts(action, version).at(-1) ?? null);
/** Les tranches d'une scène : [début, fin, vitesse], en secondes de clip. 20 % plus vite que la vidéo, et un ralenti sur la chute. */
function tranches(action: string, version: Version, de: number, jusqua: number): [number, number, number][] {
  const c = chuteDe(action, version), V = C.vitesse;
  if (c === null || c <= de || c >= jusqua) return [[de, jusqua, V]];
  const a = Math.max(de, c - C.ralenti.avantS * V), b = Math.min(jusqua, c + C.ralenti.apresS * C.ralenti.vitesse);
  return ([[de, a, V], [a, b, C.ralenti.vitesse], [b, jusqua, V]] as [number, number, number][]).filter(([x, y]) => y > x);
}
export const dureeScene = (action: string, version: Version, de = 0, jusqua = dureeClip(action, version)): number => tranches(action, version, de, jusqua).reduce((t, [a, b, v]) => t + (b - a) / v, 0);
/** La seconde du clip affichée après `tReel` secondes de scène, et si c'est le ralenti de la chute. */
export function horlogeScene(action: string, version: Version, tReel: number, de = 0, jusqua = dureeClip(action, version)): { tClip: number; lent: boolean } {
  let r = 0;
  for (const [a, b, v] of tranches(action, version, de, jusqua)) { const long = (b - a) / v; if (tReel < r + long) return { tClip: a + (tReel - r) * v, lent: v < 1 }; r += long; }
  return { tClip: jusqua, lent: false };
}
/** Le temps réel où la scène atteint la seconde `but` du clip. */
function tempsReel(action: string, version: Version, but: number, de: number, jusqua: number): number {
  let r = 0;
  for (const [a, b, v] of tranches(action, version, de, jusqua)) { if (but <= b) return r + Math.max(0, but - a) / v; r += (b - a) / v; }
  return r;
}
/** Les deux bassins (attaquant, défenseur) à la seconde `t` d'un clip, en mètres, dans le repère du clip (l'attaquant regarde +z). */
export function bassinsClip(action: string, version: Version, t: number): [Point, Point] {
  const p = imageClip(action, version, Math.min(t, dureeClip(action, version)), F.ecartDepart)!, av = avanceesAction(p, F.ecartDepart), B = G.pivots.bassin;
  const un = (q: typeof p.attaquant, z: number, angle: number): Point => { const a = angle + (q.tourne ?? 0), s = B * Math.sin(q.penche); return { x: ((q.cote ?? 0) + s * Math.sin(a)) * TAILLE_M, z: (z + s * Math.cos(a)) * TAILLE_M }; };
  return [un(p.attaquant, av.attaquant, 0), un(p.defenseur, F.ecartDepart - av.defenseur, Math.PI)];
}
const tourner = (p: Point, cap: number): Point => ({ x: p.x * Math.cos(cap) + p.z * Math.sin(cap), z: -p.x * Math.sin(cap) + p.z * Math.cos(cap) });
/** Où sont les deux lutteurs (0 puis 1) à l'instant réel `age` d'une scène, sur le tapis. */
export function placesScene(s: Scene, age = s.age): [Point, Point] {
  const d = bassinsClip(s.action, s.version, s.de), m0 = { x: (d[0].x + d[1].x) / 2, z: (d[0].z + d[1].z) / 2 };
  const ici = bassinsClip(s.action, s.version, horlogeScene(s.action, s.version, age, s.de, s.jusqua).tClip).map((b) => { const r = tourner({ x: b.x - m0.x, z: b.z - m0.z }, s.cap); return { x: s.milieu.x + r.x, z: s.milieu.z + r.z }; }) as [Point, Point];
  return s.meneur === 0 ? ici : [ici[1], ici[0]];
}

// ---------- Le combat ----------
const dire = (ev: Evenement[], texte: string, sous = '', ton: Evenement['ton'] = '', qui?: Qui) => { ev.push({ type: 'annonce', texte, sous, ton, qui }); };
function finir(e: EtatTapis, ev: Evenement[], gagnant: Qui, raison: RaisonFin) {
  e.phase = 'fin'; e.gagnant = gagnant; e.fin = raison; e.scene = null; e.sol = null; e.pause = null;
  for (const l of e.l) { l.geste = null; l.allure = 0; }
  ev.push({ type: 'fin', qui: gagnant, texte: raison });
}
function marquer(e: EtatTapis, ev: Evenement[], qui: Qui, n: number, raison: string) {
  e.score[qui] += n; e.plusGrosse[qui] = Math.max(e.plusGrosse[qui], n); e.dernier = qui;
  ev.push({ type: 'points', qui, n, texte: raison });
}
/** Après des points : la victoire par l'écart, ou le point en or. Rend vrai si le combat est fini. */
function victoire(e: EtatTapis, ev: Evenement[]): boolean {
  const ecart = e.score[0] - e.score[1];
  if (STYLE.ecart !== null && Math.abs(ecart) >= STYLE.ecart) { finir(e, ev, ecart > 0 ? 0 : 1, 'ecart'); return true; }
  if (e.orPoint && ecart !== 0) { finir(e, ev, ecart > 0 ? 0 : 1, 'or'); return true; }
  return false;
}
/** Les deux se replacent face à face, autour d'un point (le centre du tapis si l'on est trop près du bord). */
function debout(e: EtatTapis, ev: Evenement[], a: Point, b: Point) {
  let m = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
  let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz);
  if (d < 0.2) { dx = 1; dz = 0; } else { dx /= d; dz /= d; }
  const demi = (C.depart.ecartM * 0.8) / 2;
  if (Math.hypot(m.x, m.z) + demi > C.tapis.rayonM - C.tapis.zoneRougeM) { m = { x: 0, z: 0 }; ev.push({ type: 'centre' }); }
  e.l[0].pos = { x: m.x - dx * demi, z: m.z - dz * demi }; e.l[1].pos = { x: m.x + dx * demi, z: m.z + dz * demi };
  for (const l of e.l) { l.geste = null; l.recharge = Math.max(l.recharge, C.recharges.defense); l.feinteS = Infinity; l.allure = 0; }
  e.phase = 'debout'; e.scene = null; e.sol = null; e.pause = null;
}
function lancerScene(e: EtatTapis, ev: Evenement[], s: Omit<Scene, 'age' | 'duree' | 'milieu' | 'cap' | 'de' | 'jusqua'> & { de?: number; jusqua?: number }) {
  const a = e.l[s.meneur].pos, d = e.l[autre(s.meneur)].pos, de = s.de ?? 0, jusqua = s.jusqua ?? dureeClip(s.action, s.version);
  e.scene = { ...s, de, jusqua, age: 0, duree: dureeScene(s.action, s.version, de, jusqua), milieu: { x: (a.x + d.x) / 2, z: (a.z + d.z) / 2 }, cap: Math.atan2(d.x - a.x, d.z - a.z) };
  if (e.scene.points) e.scene.points.a = tempsReel(s.action, s.version, chuteDe(s.action, s.version) ?? de + (jusqua - de) * 0.75, de, jusqua);
  e.phase = 'scene';
  for (const l of e.l) { l.geste = null; l.allure = 0; }
  ev.push({ type: 'scene', texte: s.titre, qui: s.meneur });
}

/** Une attaque arrive au bout de son élan : dans le vide, réussie, bloquée, écrasée ou contrée. */
function resoudreAttaque(e: EtatTapis, ev: Evenement[], j: Qui, h: Hasard) {
  const a = e.l[j], o = autre(j), d = e.l[o], g = a.geste!, A = C.attaques[g.id];
  a.geste = null; a.recharge = C.recharges.attaque;
  if (distance(e) > A.portee[1] + 0.35) { a.equilibre = Math.max(0, a.equilibre + C.equilibre.rateeVide); a.fige = C.recharges.vide; dire(ev, 'Dans le vide', '', j === 0 ? 'rouge' : 'bleu', j); return; }
  const tirer = (p: number): Version => (h() < p ? 'reussie' : 'bloquee'), chance = chanceAttaque(e, j, g.id), r = g.reaction;
  let version: Version;
  if (g.grande) version = 'reussie';
  else if (!r) version = tirer(chance);
  else if ((A.famille === 'jambes') === (r.id === 'sprawl')) version = r.part >= 1 - C.defense.orPart && C.contres.includes(g.id) ? 'contree' : A.famille === 'jambes' ? 'ecrasee' : 'bloquee';
  else if (A.famille === 'jambes') version = h() < C.defense.postJambes ? 'bloquee' : tirer(chance);
  else version = tirer(chance + C.defense.sprawlProjection);
  const action = clipPour(g.id, version);
  let points: Scene['points'] = null, suite: Scene['suite'] = { type: 'debout' };
  if (version === 'reussie') {
    points = { qui: j, n: g.grande ? C.points.grande : A.points, raison: g.grande ? 'Grande Prise' : A.points >= 4 ? 'Projection' : 'Amenée au sol', a: 0, faits: false }; suite = { type: 'sol', dessus: j };
    a.grande = g.grande ? 0 : Math.min(C.grande.max, a.grande + (A.famille === 'jambes' ? C.grande.amenee : C.grande.projection));
  } else if (version === 'contree') {
    points = { qui: o, n: C.points.contre, raison: 'Contre', a: 0, faits: false }; suite = { type: 'sol', dessus: o };
    d.grande = Math.min(C.grande.max, d.grande + C.grande.contre); a.equilibre = Math.max(0, a.equilibre + C.equilibre.ecrasee);
  } else if (version === 'ecrasee') {
    suite = { type: 'sol', dessus: o }; d.grande = Math.min(C.grande.max, d.grande + C.grande.ecrasee); a.equilibre = Math.max(0, a.equilibre + C.equilibre.ecrasee);
  } else a.equilibre = Math.max(0, a.equilibre + (A.famille === 'projection' ? C.equilibre.projectionBloquee : C.equilibre.bloquee));
  a.bonus = 0;
  lancerScene(e, ev, { action, version, meneur: j, titre: g.grande ? 'Grande Prise' : A.nom, points, suite, de: action === g.id ? elanClip(g.id) : 0 });
}

/** Un geste demandé debout. */
function demander(e: EtatTapis, ev: Evenement[], j: Qui, id: string) {
  if (!peutLancer(e, j, id)) return;
  const l = e.l[j], o = autre(j), lui = e.l[o], A = C.attaques[id];
  const neuf = (duree: number, grande = false): Geste => ({ id, age: 0, duree, reaction: null, grande });
  if (A) {
    const grande = A.famille === 'projection' && grandePrete(l);
    l.geste = neuf(A.elanS * e.elan[j], grande); l.endurance = Math.max(0, l.endurance - A.cout); l.calme = 0; l.averti = false; l.feinteS = Infinity;
    return;
  }
  if (id === 'feinte') { l.geste = neuf(C.feinte.elanS); l.endurance = Math.max(0, l.endurance - C.feinte.cout); l.calme = Math.max(0, l.calme - C.passivite.avertiS / 3); return; }
  if (id === 'snap') { l.geste = neuf(C.snap.elanS); l.endurance = Math.max(0, l.endurance - C.snap.cout); return; }
  // Une défense : sprawl ou bloquer.
  const D = id as Defense;
  l.endurance = Math.max(0, l.endurance - C.couts[D]); l.geste = neuf(D === 'sprawl' ? C.defense.sprawlS : C.defense.postS);
  const sien = lui.geste;
  // Il attaque : la défense est notée, l'issue se décide au bout de son élan (une Grande Prise ne se défend pas).
  if (sien && C.attaques[sien.id]) { if (!sien.reaction) sien.reaction = { id: D, part: sien.age / sien.duree }; return; }
  // Il feintait : on a mordu.
  if (sien?.id === 'feinte' || lui.feinteS < C.feinte.mordS) {
    l.equilibre = Math.max(0, l.equilibre + C.equilibre.mordu); l.fige = C.feinte.figeS + l.geste.duree; lui.bonus = C.bonusFeinte.dureeS; lui.feinteS = Infinity;
    lui.grande = Math.min(C.grande.max, lui.grande + C.grande.mordu);
    dire(ev, 'Feinte !', j === 0 ? 'Tu as mordu' : 'Il a mordu', j === 0 ? 'rouge' : 'or', o); return;
  }
  // À vide. Le sprawl déséquilibre ; bloquer, de près, repousse l'autre (hors du tapis : 1 point).
  if (D === 'sprawl') { l.equilibre = Math.max(0, l.equilibre + C.equilibre.sprawlVide); return; }
  l.equilibre = Math.max(0, l.equilibre + C.equilibre.postVide);
  if (distance(e) <= C.post.portee && !lui.geste) pousser(e, ev, o, C.recul.postM, C.equilibre.pousse);
}
/** `j` est repoussé de `m` mètres, loin de l'autre. Hors du tapis : 1 point pour l'autre, et l'on revient au centre. */
function pousser(e: EtatTapis, ev: Evenement[], j: Qui, m: number, equilibre: number) {
  const l = e.l[j], cap = capVers(e, autre(j));
  l.pos = { x: l.pos.x + Math.sin(cap) * m, z: l.pos.z + Math.cos(cap) * m }; l.equilibre = Math.max(0, l.equilibre + equilibre);
  if (Math.hypot(l.pos.x, l.pos.z) <= C.tapis.rayonM) return;
  marquer(e, ev, autre(j), C.points.sortie, 'Sortie du tapis');
  if (victoire(e, ev)) return;
  e.phase = 'pause'; e.pause = { reste: 1.4, suite: 'debout' }; for (const x of e.l) { x.geste = null; x.allure = 0; }
}

function pasDebout(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const Q: Qui[] = [0, 1];
  for (const j of Q) {
    const l = e.l[j];
    l.recharge = Math.max(0, l.recharge - dt); l.fige = Math.max(0, l.fige - dt); l.bonus = Math.max(0, l.bonus - dt); l.feinteS += dt;
    if (!l.geste) l.equilibre = Math.min(C.equilibre.max, l.equilibre + C.equilibre.remonteParS * dt);
  }
  for (const j of Q) { const g = cmds[j].geste; if (g && e.phase === 'debout') demander(e, ev, j, g); }
  if (e.phase !== 'debout') return;
  const caps = [capVers(e, 0), capVers(e, 1)], loin = distance(e) > C.passivite.loinM;
  // Les pas : pas pendant un geste. On ne se traverse pas, et l'on ne sort pas du tapis tout seul.
  for (const j of Q) {
    const l = e.l[j], c = cmds[j], n = Math.hypot(c.x, c.z);
    l.allure = 0; l.vers = 0;
    if (l.geste || l.fige > 0 || n < 0.05) { l.endurance = Math.min(C.endurance.max, l.endurance + (l.geste ? 0 : C.endurance.remonteParS * dt)); continue; }
    const k = Math.min(1, n), v = C.vitesseMS * effet(l) * k * dt;
    l.pos = { x: l.pos.x + (c.x / n) * v, z: l.pos.z + (c.z / n) * v }; l.allure = k;
    l.vers = ((c.x / n) * Math.sin(caps[j]) + (c.z / n) * Math.cos(caps[j])) * k;
    l.endurance = Math.max(0, Math.min(C.endurance.max, l.endurance + (C.endurance.remonteParS * (1 - k) - C.endurance.bougerParS * k) * dt));
    const r = Math.hypot(l.pos.x, l.pos.z), max = C.tapis.rayonM - C.tapis.mur;
    if (r > max) l.pos = { x: (l.pos.x / r) * max, z: (l.pos.z / r) * max };
  }
  const d = distance(e);
  if (d < C.distance.minM) {
    const cap = d > 1e-3 ? capVers(e, 0) : 0, manque = (C.distance.minM - d) / 2, sx = Math.sin(cap) * manque, sz = Math.cos(cap) * manque;
    e.l[0].pos = { x: e.l[0].pos.x - sx, z: e.l[0].pos.z - sz }; e.l[1].pos = { x: e.l[1].pos.x + sx, z: e.l[1].pos.z + sz };
  }
  // Les gestes avancent ; au bout de l'élan, ils se décident. Une scène lancée arrête tout le reste.
  for (const j of Q) {
    const l = e.l[j], g = l.geste;
    if (!g || e.phase !== 'debout') continue;
    g.age += dt;
    if (g.age < g.duree) continue;
    if (C.attaques[g.id]) { resoudreAttaque(e, ev, j, h); continue; }
    l.geste = null; l.recharge = C.recharges.defense;
    if (g.id === 'feinte') l.feinteS = 0;
    else if (g.id === 'snap') {
      const o = autre(j), lui = e.l[o];
      const rate = distance(e) > C.snap.portee + 0.3 || !!lui.geste || h() >= C.snap.chance * effet(l);
      if (rate) { l.equilibre = Math.max(0, l.equilibre + C.equilibre.snapRate); continue; }
      lui.equilibre = Math.max(0, lui.equilibre + C.equilibre.snap); lui.fige = C.snap.figeS;
      lancerScene(e, ev, { action: 'poussee-bas', version: 'reussie', meneur: j, titre: 'Tête claquée', points: null, suite: { type: 'debout' }, de: 0.45, jusqua: 2.1 });
    }
  }
  if (e.phase !== 'debout') return;
  // La passivité : un avertissement, puis 1 point pour l'autre. Celui qui recule est compté plus vite (fuite) ; celui qui court
  // après un fuyard n'est pas compté.
  for (const j of Q) {
    const l = e.l[j];
    l.calme += dt * (l.vers < -0.3 ? C.passivite.fuite : l.vers > 0.3 && loin ? 0 : 1);
    if (!l.averti && l.calme >= C.passivite.avertiS) { l.averti = true; dire(ev, 'Passivité', j === 0 ? 'Attaque !' : 'Il doit attaquer', j === 0 ? 'rouge' : 'bleu', j); }
    else if (l.averti && l.calme >= C.passivite.avertiS + C.passivite.pointS) { l.calme = C.passivite.avertiS - C.passivite.recidiveS; l.averti = false; marquer(e, ev, autre(j), C.points.passivite, 'Passivité'); if (victoire(e, ev)) return; }
  }
}

function pasScene(e: EtatTapis, dt: number, ev: Evenement[]) {
  const s = e.scene!;
  s.age += dt;
  if (s.points && !s.points.faits && s.age >= s.points.a) { s.points.faits = true; marquer(e, ev, s.points.qui, s.points.n, s.points.raison); }
  if (s.age < s.duree) return;
  if (s.points && !s.points.faits) { s.points.faits = true; marquer(e, ev, s.points.qui, s.points.n, s.points.raison); }
  const [a, b] = placesScene(s, s.duree);
  if (victoire(e, ev)) return;
  if (s.suite.type === 'sol' && e.temps > 0) {
    e.l[0].pos = a; e.l[1].pos = b; e.phase = 'sol'; e.scene = null; e.sol = { dessus: s.suite.dessus, age: 0, geste: null, retournements: 0, roule: 0 };
    for (const l of e.l) { l.recharge = 0.5; l.feinteS = Infinity; }
    dire(ev, 'Au sol', s.suite.dessus === 0 ? 'Retourne-le !' : 'Relève-toi !', s.suite.dessus === 0 ? 'or' : 'bleu', s.suite.dessus);
  } else debout(e, ev, a, b);
}

function pasSol(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const s = e.sol!, K = C.sol, dessus = e.l[s.dessus], dessousQ = autre(s.dessus), dessous = e.l[dessousQ];
  s.age += dt;
  for (const l of e.l) { l.recharge = Math.max(0, l.recharge - dt); l.endurance = Math.min(C.endurance.max, l.endurance + (C.endurance.remonteParS / 2) * dt); l.equilibre = Math.min(C.equilibre.max, l.equilibre + (C.equilibre.remonteParS / 2) * dt); }
  if (s.roule > 0) { s.roule -= dt; if (s.roule <= 0 && s.retournements >= K.retournementsMax) { dire(ev, 'Debout !'); debout(e, ev, e.l[0].pos, e.l[1].pos); } return; }
  for (const j of [0, 1] as Qui[]) {
    const id = cmds[j].geste; if (!id || !peutLancer(e, j, id)) continue;
    const l = e.l[j];
    if (id === 'retourner' || id === 'relever') { s.geste = { id, qui: j, age: 0, duree: K.elanS * e.elan[j], reaction: null, grande: false }; l.endurance = Math.max(0, l.endurance - C.couts[id]); }
    else { s.geste!.reaction = { id, part: s.geste!.age / s.geste!.duree }; l.endurance = Math.max(0, l.endurance - C.couts[id as 'tenir' | 'bloquer']); }
  }
  const g = s.geste;
  if (g) {
    g.age += dt;
    if (g.age >= g.duree) {
      s.geste = null;
      const acteur = e.l[g.qui], cible = e.l[autre(g.qui)]; acteur.recharge = C.recharges.attaque;
      const or = !!g.reaction && g.reaction.part >= 1 - K.orPart, frein = g.reaction ? (or ? 0 : K.bloque) : 1;
      if (g.id === 'retourner') {
        const p = (K.retourner + K.parEquilibre * (1 - cible.equilibre / C.equilibre.max)) * effet(acteur) * frein;
        if (h() < p) {
          s.retournements++; s.roule = K.rouleS; acteur.grande = Math.min(C.grande.max, acteur.grande + C.grande.retournement);
          marquer(e, ev, g.qui, C.points.retournement, 'Retournement');
          if (victoire(e, ev)) return;
          if (zoneEndurance(dessous.endurance) === 'rouge' && h() < K.tombe) { dire(ev, 'Tombé !', '', 'or', g.qui); finir(e, ev, g.qui, 'tombe'); return; }
        } else dire(ev, or ? 'Bloqué !' : 'Il résiste', '', g.qui === 0 ? 'rouge' : 'bleu', autre(g.qui));
      } else {
        const p = (K.relever + K.releverParS * s.age + K.parEquilibre * (1 - cible.equilibre / C.equilibre.max)) * effet(acteur) * frein;
        if (h() < p) { dire(ev, 'Debout !', g.qui === 0 ? 'Tu t’es relevé' : 'Il s’est relevé', g.qui === 0 ? 'or' : 'bleu', g.qui); dessus.equilibre = Math.max(0, dessus.equilibre + C.equilibre.relever); debout(e, ev, e.l[0].pos, e.l[1].pos); return; }
        dire(ev, or ? 'Tenu !' : 'Il te tient', '', g.qui === 0 ? 'rouge' : 'bleu', autre(g.qui));
      }
    }
  }
  if (e.phase === 'sol' && s.age >= K.maxS && !s.geste && s.roule <= 0) { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); debout(e, ev, e.l[0].pos, e.l[1].pos); }
}

/** La fin d'une période : la suivante, ou la décision. À égalité : la plus grosse prise, puis le dernier point ; à 0-0, le point en or. */
function finDePeriode(e: EtatTapis, ev: Evenement[]) {
  if (e.periode < C.periodes) {
    e.periode++; e.temps = C.periodeS; e.phase = 'pause'; e.pause = { reste: C.entreDeuxS, suite: 'periode' }; e.sol = null;
    for (const l of e.l) { l.geste = null; l.allure = 0; l.calme = 0; l.averti = false; }
    dire(ev, `${e.periode}e période`, '', 'or'); return;
  }
  const [a, b] = e.score;
  if (a !== b) return finir(e, ev, a > b ? 0 : 1, 'temps');
  if (e.orPoint) return finir(e, ev, e.l[0].endurance >= e.l[1].endurance ? 0 : 1, 'criteres');
  if (a > 0) return finir(e, ev, e.plusGrosse[0] !== e.plusGrosse[1] ? (e.plusGrosse[0] > e.plusGrosse[1] ? 0 : 1) : e.dernier ?? 0, 'criteres');
  e.orPoint = true; e.temps = 60; dire(ev, 'Point en or', 'Le premier qui marque gagne', 'or');
  if (e.phase === 'sol') debout(e, ev, e.l[0].pos, e.l[1].pos);
}

/** Avance le combat de `dt` secondes avec les demandes des deux lutteurs. Modifie `e` ; rend ce qui vient de se passer. */
export function avancer(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard): Evenement[] {
  const ev: Evenement[] = [];
  if (e.phase === 'fin') return ev;
  if (e.phase === 'pause') {
    const p = e.pause!; p.reste -= dt;
    if (p.reste <= 0) { debout(e, ev, { x: -1, z: 0 }, { x: 1, z: 0 }); e.l[0].pos = { x: -C.depart.ecartM / 2, z: 0 }; e.l[1].pos = { x: C.depart.ecartM / 2, z: 0 }; dire(ev, 'Luttez !', '', 'or'); }
    return ev;
  }
  if (e.phase === 'debout') pasDebout(e, dt, cmds, h, ev);
  else if (e.phase === 'scene') pasScene(e, dt, ev);
  else if (e.phase === 'sol') pasSol(e, dt, cmds, h, ev);
  if ((e.phase as Phase) === 'fin' || (e.phase as Phase) === 'pause') return ev;
  // Le chrono tourne tout le temps ; une scène en cours se termine avant la fin de la période.
  e.temps = Math.max(0, e.temps - dt);
  if (e.temps <= 0 && e.phase !== 'scene') finDePeriode(e, ev);
  return ev;
}
