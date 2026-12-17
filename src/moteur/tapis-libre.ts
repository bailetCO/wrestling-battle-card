// Le Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026) : la lutte libre en déplacement libre. Règles seulement : aucun
// affichage ici. Deux lutteurs se déplacent sur le tapis (joystick) et lancent des gestes avec trois boutons : Jambes, Projection,
// Pré-action (le geste dépend de la distance : `gesteDuBouton`). Une attaque a un élan, puis une scène filmée est jouée (réussie,
// bloquée, écrasée, contrée) ; les points tombent quand le corps touche le tapis, et le combat continue au sol ou debout.
// La défense est automatique (elle dépend de l'équilibre, de l'endurance et des atouts) ; un joueur « expert » peut aussi défendre à
// la main (sprawl, bloquer). Les deux côtés suivent les mêmes règles (en ligne plus tard : l'adversaire sera un joueur).
// Tous les chiffres : REGLES.combat3d.tapisLibre. L'ordinateur : tapis-libre-ia.ts. Version 2 (retours de Corentin du 17/12) :
// sortie du tapis, replacement en marchant chrono arrêté, trois boutons, défense automatique, jauge au sol, conseils.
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
export type Preparation = keyof typeof C.preparer;
export const PREPARATIONS = Object.keys(C.preparer) as Preparation[];
const estPreparation = (id: string): id is Preparation => id in C.preparer;
export type Bouton = 'jambes' | 'projection' | 'preparer';
export const BOUTONS: readonly Bouton[] = ['jambes', 'projection', 'preparer'];
export type Defense = 'sprawl' | 'post';
/** Ce qu'un lutteur demande à cet instant : une direction (longueur 1 au plus, repère du tapis) et, parfois, un geste. Debout : une
 *  attaque (ATTAQUES), une pré-action (PREPARATIONS), ou, pour l'expert, 'sprawl' et 'post'. Au sol : 'sol' (toucher la jauge). */
export interface Commande { x: number; z: number; geste?: string | null }
/** Les atouts d'un lutteur : une attaque réussit selon l'attaque de l'un divisée par la défense de l'autre (1 : neutre). Plus tard : sa carte. */
export interface Atouts { attaque: number; defense: number }

export interface Geste { id: string; age: number; duree: number; /** La défense à la main de l'autre, et à quel moment de l'élan (0 à 1). */ reaction: { id: string; part: number } | null; grande: boolean }
export interface Lutteur {
  pos: Point; equilibre: number; endurance: number; /** La jauge de Grande Prise. */ grande: number;
  /** Ce qu'il fait : une attaque en élan, une pré-action, un sprawl ou un blocage. */ geste: Geste | null;
  /** Secondes sans pouvoir rien lancer (il a mordu, sa tête a été claquée, il a attaqué dans le vide). */ fige: number;
  recharge: number;
  /** Secondes depuis la fin de sa feinte : un expert qui défend à ce moment-là mord. */ feinteS: number;
  /** Il est « ouvert » : secondes pendant lesquelles on l'attaque mieux, et par quelle pré-action. `dos` : on peut passer dans son dos
   *  (son bras a été tiré, ou il a sprawlé sur une feinte) : la projection devient la ceinture arrière. */ ouvert: number; ouvertPar: Preparation | null; dos: boolean;
  /** Secondes debout sans attaquer, s'il a déjà été averti, et ses passivités déjà comptées. */ calme: number; averti: boolean; passivites: number;
  /** Il se déplace (0 à 1), pour l'affichage ; `vers` : vers l'autre (1) ou en reculant (-1). */ allure: number; vers: number;
  /** Le rang de sa prochaine projection dans la liste. */ rang: number;
}
export interface Scene {
  action: string; version: Version; /** Celui qui joue l'attaquant du clip. */ meneur: Qui; titre: string;
  /** Là où le clip est posé : le milieu des deux au départ, et la direction de l'attaquant vers le défenseur. */ milieu: Point; cap: number;
  /** Le morceau du clip (secondes de clip), le temps réel passé et la durée réelle. */ de: number; jusqua: number; age: number; duree: number;
  points: { qui: Qui; n: number; raison: string; /** L'instant réel où ils tombent. */ a: number; faits: boolean } | null;
  suite: { type: 'debout' } | { type: 'sol'; dessus: Qui };
}
/** Au sol : le curseur va et vient sur la jauge (sa place se lit avec `curseurSol`) ; chacun a sa zone dorée (`zoneSol`). */
export interface Sol { dessus: Qui; age: number; centres: [number, number]; retournements: number; /** Secondes de retournement encore à jouer. */ roule: number }
/** Le replacement : chrono arrêté, les deux marchent vers leur marque ; puis l'arbitre fait signe (`signal` : secondes qui restent). */
export interface Replace { cibles: [Point, Point]; attente: number; signal: number; arrives: boolean }
export type Phase = 'debout' | 'scene' | 'sol' | 'replace' | 'fin';
export type RaisonFin = 'ecart' | 'tombe' | 'temps' | 'criteres' | 'or';
export type Ton = 'or' | 'rouge' | 'bleu' | '';
/** Ce qui vient de se passer. `effet` : un éclat sur un lutteur (or : réussi ; rouge : raté ou subi ; bleu : bloqué). `signal` : l'arbitre fait signe de lutter. `scene` : une prise part (`texte` : son nom, `qui` : celui qui la lance, `sous` : son issue). */
export interface Evenement { type: 'annonce' | 'points' | 'fin' | 'scene' | 'centre' | 'effet' | 'signal'; texte?: string; sous?: string; qui?: Qui; n?: number; ton?: Ton }
export interface EtatTapis {
  phase: Phase; /** Secondes qui restent dans la période (le chrono s'arrête pendant un replacement). */ temps: number; periode: number; orPoint: boolean;
  score: [number, number]; plusGrosse: [number, number]; dernier: Qui | null;
  l: [Lutteur, Lutteur]; scene: Scene | null; sol: Sol | null; replace: Replace | null;
  gagnant: Qui | null; fin: RaisonFin | null;
  /** L'élan des attaques de chacun, multiplié (l'ordinateur débutant attaque plus lentement : on peut le lire). */ elan: [number, number];
  atouts: [Atouts, Atouts];
  /** Qui défend à la main (réglage « expert ») : il ne mord à une feinte que s'il défend dessus. */ manuel: [boolean, boolean];
}

const lutteurNeuf = (x: number): Lutteur => ({ pos: { x, z: 0 }, equilibre: C.equilibre.max, endurance: C.endurance.max, grande: 0, geste: null, fige: 0, recharge: 0, feinteS: Infinity, ouvert: 0, ouvertPar: null, dos: false, calme: 0, averti: false, passivites: 0, allure: 0, vers: 0, rang: 0 });
const MARQUES = (): [Point, Point] => [{ x: -C.depart.ecartM / 2, z: 0 }, { x: C.depart.ecartM / 2, z: 0 }];
export function tapisNeuf(o: { elan?: [number, number]; atouts?: [Atouts, Atouts]; manuel?: [boolean, boolean] } = {}): EtatTapis {
  const [a, b] = MARQUES();
  return {
    phase: 'debout', temps: C.periodeS, periode: 1, orPoint: false, score: [0, 0], plusGrosse: [0, 0], dernier: null,
    l: [lutteurNeuf(a.x), lutteurNeuf(b.x)], scene: null, sol: null, replace: null, gagnant: null, fin: null, elan: o.elan ?? [1, 1],
    atouts: o.atouts ?? [{ attaque: 1, defense: 1 }, { attaque: 1, defense: 1 }], manuel: o.manuel ?? [false, false],
  };
}
/** Le coup d'envoi : les deux sont sur leurs marques, l'arbitre fait signe, puis le chrono part. */
export function coupDEnvoi(e: EtatTapis): Evenement[] {
  e.phase = 'replace'; e.replace = { cibles: [{ ...e.l[0].pos }, { ...e.l[1].pos }], attente: 0, signal: C.replacement.signalS, arrives: true };
  return [{ type: 'signal' }];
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
const perdre = (l: Lutteur, equilibre: number) => { l.equilibre = borne(l.equilibre + equilibre, 0, C.equilibre.max); };
const payer = (l: Lutteur, cout: number) => { l.endurance = Math.max(0, l.endurance - cout); };
const monter = (l: Lutteur, grande: number) => { l.grande = Math.min(C.grande.max, l.grande + grande); };
/** Le bord : à quelle distance du cercle rouge est ce lutteur (négatif : dehors). */
export const margeBord = (l: Lutteur): number => C.tapis.rayonM - C.tapis.piedM - Math.hypot(l.pos.x, l.pos.z);

/** Le geste que lance un bouton, selon la distance : Jambes (double de près, simple de loin), Projection (la suivante de la liste ;
 *  la ceinture arrière après une tirade de bras ; la Grande Prise), Pré-action (tête claquée au contact, tirade de bras de près,
 *  feinte de loin). `null` : rien à cette distance. */
export function gesteDuBouton(e: EtatTapis, j: Qui, bouton: Bouton): string | null {
  const d = distance(e), l = e.l[j], lui = e.l[autre(j)], B = C.boutons;
  if (bouton === 'jambes') return d <= B.doubleM ? 'double-jambe' : 'simple-jambe';
  if (bouton === 'projection') return grandePrete(l) ? B.grande : lui.ouvert > 0 && lui.dos ? B.apresTirade : B.projections[l.rang % B.projections.length];
  return d <= B.contactM ? 'snap' : d <= B.presM ? 'tirade' : d <= B.feinteM ? 'feinte' : null;
}
/** Ce lutteur peut-il lancer ce geste maintenant ? (L'écran grise le bouton sinon.) */
export function peutLancer(e: EtatTapis, j: Qui, id: string | null): boolean {
  if (!id) return false;
  const l = e.l[j];
  if (e.phase === 'sol') return id === 'sol' && e.sol!.roule <= 0 && l.recharge <= 0;
  if (e.phase !== 'debout' || !libre(l)) return false;
  const A = C.attaques[id], d = distance(e);
  if (A) return d >= A.portee[0] - 0.25 && d <= A.portee[1];
  if (id === 'snap') return d <= C.boutons.contactM + 0.3;
  if (id === 'tirade') return d <= C.boutons.presM + 0.3;
  if (id === 'feinte') return d <= C.boutons.feinteM;
  return id === 'sprawl' || id === 'post';
}
/** La chance qu'une attaque passe (0 à 1) : la prise, l'équilibre perdu par l'autre, s'il est ouvert, la fatigue, les atouts des deux. */
export function chanceAttaque(e: EtatTapis, j: Qui, id: string): number {
  const A = C.attaques[id], o = autre(j), a = e.l[j], d = e.l[o];
  const ouvert = d.ouvert > 0 ? C.ouvert.chance + (d.dos && id === C.boutons.apresTirade ? C.ouvert.enchainement : 0) : 0;
  const p = A.chance + A.parEquilibre * (1 - d.equilibre / C.equilibre.max) + ouvert - (a.equilibre < C.malus.equilibreBas ? C.malus.attaqueDesequilibree : 0);
  return borne((p * effet(a) * e.atouts[j].attaque) / e.atouts[o].defense, 0.03, 0.95);
}
/** La chance qu'une pré-action réussisse. */
export function chancePreparer(e: EtatTapis, j: Qui, id: Preparation): number {
  const o = autre(j);
  return borne((C.preparer[id].chance * effet(e.l[j]) * e.atouts[j].attaque) / e.atouts[o].defense, 0.05, 0.95);
}

// ---------- Les conseils ----------
export type Couleur = 'vert' | 'orange' | 'rouge' | 'gris';
export interface Conseil {
  /** Le bouton conseillé (il s'allume), et la phrase d'une ligne. */ bouton: Bouton | null; phrase: string;
  /** La couleur de chaque bouton : la chance de son geste (gris : impossible maintenant). */ couleurs: Record<Bouton, Couleur>;
  /** L'adversaire est à prendre maintenant (il brille). */ ouverture: boolean;
}
const couleurDe = (p: number): Couleur => (p >= C.conseil.vert ? 'vert' : p >= C.conseil.orange ? 'orange' : 'rouge');
/** Ce que l'écran conseille à ce lutteur, debout : quel bouton, pourquoi, et la couleur de chacun. */
export function conseil(e: EtatTapis, j: Qui): Conseil {
  const l = e.l[j], lui = e.l[autre(j)], d = distance(e);
  const chances = {} as Record<Bouton, number>, couleurs = {} as Record<Bouton, Couleur>;
  for (const b of BOUTONS) {
    const g = gesteDuBouton(e, j, b), ok = e.phase === 'debout' && peutLancer(e, j, g);
    chances[b] = !ok || !g ? 0 : C.attaques[g] ? (b === 'projection' && grandePrete(l) ? 1 : chanceAttaque(e, j, g)) : chancePreparer(e, j, g as Preparation);
    couleurs[b] = ok ? couleurDe(chances[b]) : 'gris';
  }
  const ouverture = e.phase === 'debout' && (lui.ouvert > 0 || lui.fige > 0 || lui.equilibre < 55);
  const rien = (phrase: string): Conseil => ({ bouton: null, phrase, couleurs, ouverture });
  if (e.phase !== 'debout') return rien('');
  if (l.fige > 0 || l.geste) return rien('');
  if (margeBord(l) < C.conseil.bordM) return rien('Attention au bord : reviens vers le centre');
  if (grandePrete(l)) return couleurs.projection !== 'gris' ? { bouton: 'projection', phrase: 'Grande Prise : vas-y !', couleurs, ouverture } : rien('Grande Prise prête : approche-toi');
  if (zoneEndurance(l.endurance) === 'rouge') return rien('Tu es épuisé : recule et souffle');
  // Le meilleur coup à jouer : les points espérés ; une attaque « verte » ou sur un adversaire ouvert passe avant la pré-action.
  const gJ = gesteDuBouton(e, j, 'jambes')!, gP = gesteDuBouton(e, j, 'projection')!;
  const espoir = { jambes: chances.jambes * C.attaques[gJ].points, projection: chances.projection * C.attaques[gP].points };
  const mieux: Bouton = espoir.projection > espoir.jambes ? 'projection' : 'jambes';
  if (couleurs[mieux] === 'vert' || (ouverture && couleurs[mieux] === 'orange')) return { bouton: mieux, phrase: lui.ouvert > 0 ? (lui.dos && mieux === 'projection' ? 'Passe dans son dos !' : 'Il est ouvert : attaque !') : 'Il est déséquilibré : attaque !', couleurs, ouverture };
  if (couleurs.preparer !== 'gris') return { bouton: 'preparer', phrase: d <= C.boutons.contactM ? 'Claque sa tête, puis attaque' : d <= C.boutons.presM ? 'Tire son bras, puis attaque' : 'Feinte, puis attaque', couleurs, ouverture };
  if (d > C.boutons.feinteM) return rien('Approche-toi');
  return rien(l.averti ? 'Passivité : attaque !' : '');
}

// ---------- Les effets ----------
/** La force des effets d'une prise réussie (REGLES.combat3d.tapisLibre.effets) : 0 pour 1 point, 1 pour 2 points, 2 pour 4 points ou
 *  un contre, 3 pour la Grande Prise ou le tombé. */
export function niveauEffet(points: number, raison = ''): 0 | 1 | 2 | 3 {
  if (raison === 'Grande Prise' || raison === 'Tombé' || points >= C.points.grande) return 3;
  if (points >= 4 || raison === 'Contre') return 2;
  return points >= 2 ? 1 : 0;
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

// ---------- Le sol ----------
/** La place du curseur sur la jauge (0 à 1) : il va et vient. */
export function curseurSol(s: Sol): number { const x = (s.age * C.sol.vitesse) % 2; return x > 1 ? 2 - x : x; }
/** La zone dorée de `j` sur la jauge : son milieu et sa largeur. Elle s'élargit quand l'autre est déséquilibré, rétrécit avec la
 *  fatigue et après chaque retournement ; celle du dessous grandit avec le temps passé au sol. */
export function zoneSol(e: EtatTapis, j: Qui): { centre: number; largeur: number } {
  const s = e.sol!, K = C.sol, o = autre(j), dessus = s.dessus === j;
  const base = dessus ? K.largeur.dessus * K.apresRetournement ** s.retournements : K.largeur.dessous + K.releverParS * s.age;
  const largeur = borne((base * (1 + K.parEquilibre * (1 - e.l[o].equilibre / C.equilibre.max)) * effet(e.l[j]) * e.atouts[j].attaque) / e.atouts[o].defense, K.min, K.max);
  return { centre: borne(s.centres[j], largeur / 2, 1 - largeur / 2), largeur };
}
export const dansLaZone = (e: EtatTapis, j: Qui): boolean => { const z = zoneSol(e, j); return Math.abs(curseurSol(e.sol!) - z.centre) <= z.largeur / 2; };

// ---------- Le combat ----------
const dire = (ev: Evenement[], texte: string, sous = '', ton: Ton = '', qui?: Qui) => { ev.push({ type: 'annonce', texte, sous, ton, qui }); };
const eclat = (ev: Evenement[], qui: Qui, ton: Ton) => { ev.push({ type: 'effet', qui, ton }); };
const repos = (e: EtatTapis) => { for (const l of e.l) { l.geste = null; l.allure = 0; l.vers = 0; l.feinteS = Infinity; } };
function finir(e: EtatTapis, ev: Evenement[], gagnant: Qui, raison: RaisonFin) {
  e.phase = 'fin'; e.gagnant = gagnant; e.fin = raison; e.scene = null; e.sol = null; e.replace = null; repos(e);
  ev.push({ type: 'fin', qui: gagnant, texte: raison });
}
function marquer(e: EtatTapis, ev: Evenement[], qui: Qui, n: number, raison: string) {
  e.score[qui] += n; e.plusGrosse[qui] = Math.max(e.plusGrosse[qui], n); e.dernier = qui;
  ev.push({ type: 'points', qui, n, texte: raison }); eclat(ev, qui, 'or'); eclat(ev, autre(qui), 'rouge');
}
/** Après des points : la victoire par l'écart, ou le point en or. Rend vrai si le combat est fini. */
function victoire(e: EtatTapis, ev: Evenement[]): boolean {
  const ecart = e.score[0] - e.score[1];
  if (STYLE.ecart !== null && Math.abs(ecart) >= STYLE.ecart) { finir(e, ev, ecart > 0 ? 0 : 1, 'ecart'); return true; }
  if (e.orPoint && ecart !== 0) { finir(e, ev, ecart > 0 ? 0 : 1, 'or'); return true; }
  return false;
}
/** Le chrono s'arrête : les deux reviennent au centre en marchant (chacun vers la marque de son côté), puis l'arbitre fait signe. */
function replacer(e: EtatTapis, ev: Evenement[], duSol = false) {
  const marques = MARQUES();
  ecarter(e, [true, true]); // ils se relèvent côte à côte, pas l'un dans l'autre
  const inverse = e.l[0].pos.x > e.l[1].pos.x;
  e.phase = 'replace'; e.scene = null; e.sol = null; repos(e);
  e.replace = { cibles: inverse ? [marques[1], marques[0]] : marques, attente: duSol ? C.replacement.leverS : C.replacement.attenteS, signal: C.replacement.signalS, arrives: false };
  ev.push({ type: 'centre' });
}
/** On reprend debout, là où l'on est (on s'écarte seulement si l'on se touche). Trop près du bord : au centre, en marchant. */
function debout(e: EtatTapis, ev: Evenement[]) {
  e.scene = null; e.sol = null; e.replace = null; repos(e);
  if (e.l.some((l) => margeBord(l) < 0.15)) return replacer(e, ev);
  ecarter(e, [true, true]);
  for (const l of e.l) l.recharge = Math.max(l.recharge, C.recharges.defense);
  e.phase = 'debout';
}
/** Deux corps ne se traversent pas : celui qui avance sur l'autre est arrêté (`avance` : qui marche vers l'autre ; personne, ou les
 *  deux : chacun recule de moitié). */
function ecarter(e: EtatTapis, avance: [boolean, boolean]) {
  const d = distance(e); if (d >= C.distance.minM) return;
  const cap = d > 1e-3 ? capVers(e, 0) : Math.PI / 2, manque = C.distance.minM - d, sx = Math.sin(cap), sz = Math.cos(cap);
  const a = avance[0] === avance[1] ? manque / 2 : avance[0] ? manque : 0, b = manque - a;
  e.l[0].pos = { x: e.l[0].pos.x - sx * a, z: e.l[0].pos.z - sz * a }; e.l[1].pos = { x: e.l[1].pos.x + sx * b, z: e.l[1].pos.z + sz * b };
}
function lancerScene(e: EtatTapis, ev: Evenement[], s: Omit<Scene, 'age' | 'duree' | 'milieu' | 'cap' | 'de' | 'jusqua'> & { de?: number; jusqua?: number }) {
  const a = e.l[s.meneur].pos, d = e.l[autre(s.meneur)].pos, de = s.de ?? 0, jusqua = s.jusqua ?? dureeClip(s.action, s.version);
  e.scene = { ...s, de, jusqua, age: 0, duree: dureeScene(s.action, s.version, de, jusqua), milieu: { x: (a.x + d.x) / 2, z: (a.z + d.z) / 2 }, cap: Math.atan2(d.x - a.x, d.z - a.z) };
  if (e.scene.points) e.scene.points.a = tempsReel(s.action, s.version, chuteDe(s.action, s.version) ?? de + (jusqua - de) * 0.75, de, jusqua);
  e.phase = 'scene'; repos(e);
  ev.push({ type: 'scene', texte: s.titre, qui: s.meneur, sous: s.version });
}
/** Un pied hors du cercle rouge : 1 point pour l'autre, puis on revient au centre. */
function sortie(e: EtatTapis, ev: Evenement[], j: Qui) {
  marquer(e, ev, autre(j), C.points.sortie, 'Sortie du tapis');
  if (!victoire(e, ev)) replacer(e, ev);
}

/** Une attaque arrive au bout de son élan : dans le vide, réussie, bloquée, écrasée ou contrée. */
function resoudreAttaque(e: EtatTapis, ev: Evenement[], j: Qui, h: Hasard) {
  const a = e.l[j], o = autre(j), d = e.l[o], g = a.geste!, A = C.attaques[g.id];
  a.geste = null; a.recharge = C.recharges.attaque;
  if (distance(e) > A.portee[1] + 0.35) { perdre(a, C.equilibre.rateeVide); a.fige = C.recharges.vide; eclat(ev, j, 'rouge'); dire(ev, 'Dans le vide', '', j === 0 ? 'rouge' : 'bleu', j); return; }
  const chance = chanceAttaque(e, j, g.id), r = g.reaction, jambes = A.famille === 'jambes', contre = C.contres.includes(g.id);
  // Sans défense à la main : l'attaque passe selon sa chance ; sinon le défenseur la bloque, l'écrase (jambes) ou la contre.
  const auto = (p: number): Version => {
    if (h() < p) return 'reussie';
    const x = h();
    return contre && x < C.auto.contre * (d.equilibre / C.equilibre.max) ? 'contree' : jambes && x < C.auto.contre + C.auto.ecrasee ? 'ecrasee' : 'bloquee';
  };
  let version: Version;
  if (g.grande) version = 'reussie';
  else if (!r) version = auto(chance);
  else if (jambes === (r.id === 'sprawl')) version = r.part >= 1 - C.defense.orPart && contre ? 'contree' : jambes ? 'ecrasee' : 'bloquee';
  else if (jambes) version = h() < C.defense.postJambes ? 'bloquee' : auto(chance);
  else version = auto(chance + C.defense.sprawlProjection);
  const action = clipPour(g.id, version);
  let points: Scene['points'] = null, suite: Scene['suite'] = { type: 'debout' };
  if (version === 'reussie') {
    points = { qui: j, n: g.grande ? C.points.grande : A.points, raison: g.grande ? 'Grande Prise' : A.points >= 4 ? 'Projection' : 'Amenée au sol', a: 0, faits: false }; suite = { type: 'sol', dessus: j };
    a.grande = g.grande ? 0 : Math.min(C.grande.max, a.grande + (jambes ? C.grande.amenee : C.grande.projection));
  } else if (version === 'contree') {
    points = { qui: o, n: C.points.contre, raison: 'Contre', a: 0, faits: false }; suite = { type: 'sol', dessus: o };
    monter(d, C.grande.contre); perdre(a, C.equilibre.ecrasee);
  } else if (version === 'ecrasee') {
    suite = { type: 'sol', dessus: o }; monter(d, C.grande.ecrasee); perdre(a, C.equilibre.ecrasee); eclat(ev, o, 'bleu'); eclat(ev, j, 'rouge');
  } else { perdre(a, jambes ? C.equilibre.bloquee : C.equilibre.projectionBloquee); eclat(ev, o, 'bleu'); eclat(ev, j, 'rouge'); }
  d.ouvert = 0; d.ouvertPar = null; d.dos = false;
  if (!g.grande && A.famille === 'projection') a.rang++;
  lancerScene(e, ev, { action, version, meneur: j, titre: g.grande ? 'Grande Prise' : A.nom, points, suite, de: action === g.id ? elanClip(g.id) : 0 });
}
/** L'autre est « ouvert » : il a mordu à la feinte, son bras a été tiré, ou sa tête claquée. */
function ouvrir(e: EtatTapis, ev: Evenement[], j: Qui, id: Preparation, equilibre: number, dos = id === 'tirade') {
  const o = autre(j), lui = e.l[o], P = C.preparer[id];
  perdre(lui, equilibre); lui.ouvert = P.ouvertS; lui.ouvertPar = id; lui.dos = dos; lui.fige = Math.max(lui.fige, P.figeS); lui.geste = null;
  monter(e.l[j], C.grande.preparer); eclat(ev, j, 'or'); eclat(ev, o, 'rouge');
}
/** Une pré-action arrive au bout de son élan. */
function resoudrePreparer(e: EtatTapis, ev: Evenement[], j: Qui, id: Preparation, h: Hasard) {
  const l = e.l[j], o = autre(j), lui = e.l[o], d = distance(e), B = C.boutons;
  l.geste = null; l.recharge = C.recharges.defense;
  if (id === 'feinte') l.feinteS = 0;
  const portee = id === 'snap' ? B.contactM + 0.45 : id === 'tirade' ? B.presM + 0.45 : B.feinteM + 0.3;
  // Elle rate si l'autre s'est écarté, s'il attaque déjà, ou au hasard de sa chance. Une feinte ne trompe pas toute seule un lutteur
  // qui défend à la main : il ne mord que s'il défend dessus.
  if (d > portee || (lui.geste && C.attaques[lui.geste.id]) || (id === 'feinte' && e.manuel[o]) || h() >= chancePreparer(e, j, id)) {
    if (id !== 'feinte') { perdre(l, C.equilibre.prepRatee); eclat(ev, j, 'rouge'); }
    return;
  }
  ouvrir(e, ev, j, id, C.equilibre[id]);
  if (id === 'feinte') return dire(ev, 'Feinte !', j === 0 ? 'Il a mordu : attaque !' : 'Tu as mordu', j === 0 ? 'or' : 'rouge', j);
  lancerScene(e, ev, id === 'snap' ? { action: 'poussee-bas', version: 'reussie', meneur: j, titre: C.preparer.snap.nom, points: null, suite: { type: 'debout' }, de: 0.45, jusqua: 2.1 }
    : { action: 'poussee-bras', version: 'reussie', meneur: j, titre: C.preparer.tirade.nom, points: null, suite: { type: 'debout' }, de: 0.5, jusqua: 2.3 });
}

/** Un geste demandé debout. */
function demander(e: EtatTapis, ev: Evenement[], j: Qui, id: string) {
  if (!peutLancer(e, j, id)) return;
  const l = e.l[j], o = autre(j), lui = e.l[o], A = C.attaques[id];
  const neuf = (duree: number, grande = false): Geste => ({ id, age: 0, duree, reaction: null, grande });
  if (A) {
    const grande = A.famille === 'projection' && grandePrete(l);
    l.geste = neuf(A.elanS * e.elan[j], grande); payer(l, A.cout); l.calme = 0; l.averti = false; l.feinteS = Infinity;
    return;
  }
  if (estPreparation(id)) { l.geste = neuf(C.preparer[id].elanS * e.elan[j]); payer(l, C.preparer[id].cout); l.calme = Math.max(0, l.calme - C.passivite.preparerS); return; }
  // La défense à la main (expert) : sprawl ou bloquer.
  const D = id as Defense;
  payer(l, C.couts[D]); l.geste = neuf(D === 'sprawl' ? C.defense.sprawlS : C.defense.postS);
  const sien = lui.geste;
  // Il attaque : la défense est notée, l'issue se décide au bout de son élan (une Grande Prise ne se défend pas).
  if (sien && C.attaques[sien.id]) { if (!sien.reaction) sien.reaction = { id: D, part: sien.age / sien.duree }; return; }
  // Il feintait : on a mordu, à coup sûr.
  if (sien?.id === 'feinte' || lui.feinteS < C.defense.mordS) {
    const duree = l.geste.duree; lui.feinteS = Infinity; if (sien) { lui.geste = null; lui.recharge = C.recharges.defense; }
    // Un sprawl sur une feinte : les hanches sont parties en arrière, l'autre peut passer dans le dos (ceinture arrière).
    ouvrir(e, ev, o, 'feinte', C.equilibre.mordu, D === 'sprawl'); l.fige = C.defense.figeS + duree; l.geste = neuf(duree);
    dire(ev, 'Feinte !', j === 0 ? 'Tu as mordu' : 'Il a mordu : attaque !', j === 0 ? 'rouge' : 'or', o); return;
  }
  // À vide. Le sprawl déséquilibre ; bloquer, de près, repousse l'autre (un pied dehors : 1 point).
  if (D === 'sprawl') { perdre(l, C.equilibre.sprawlVide); return; }
  perdre(l, C.equilibre.postVide);
  if (distance(e) <= C.post.portee && !lui.geste) {
    const cap = capVers(e, j); lui.pos = { x: lui.pos.x + Math.sin(cap) * C.recul.postM, z: lui.pos.z + Math.cos(cap) * C.recul.postM }; perdre(lui, C.equilibre.pousse);
    if (margeBord(lui) < 0) sortie(e, ev, o);
  }
}

function pasDebout(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const Q: Qui[] = [0, 1];
  for (const j of Q) {
    const l = e.l[j];
    l.recharge = Math.max(0, l.recharge - dt); l.fige = Math.max(0, l.fige - dt); l.feinteS += dt;
    if (l.ouvert > 0) { l.ouvert = Math.max(0, l.ouvert - dt); if (l.ouvert <= 0) { l.ouvertPar = null; l.dos = false; } }
    if (!l.geste) l.equilibre = Math.min(C.equilibre.max, l.equilibre + C.equilibre.remonteParS * dt);
  }
  for (const j of Q) { const g = cmds[j].geste; if (g && e.phase === 'debout') demander(e, ev, j, g); }
  if (e.phase !== 'debout') return;
  const caps = [capVers(e, 0), capVers(e, 1)], loin = distance(e) > C.passivite.loinM;
  // Les pas : pas pendant un geste. On ne se traverse pas ; un pied hors du cercle rouge donne 1 point à l'autre.
  for (const j of Q) {
    const l = e.l[j], c = cmds[j], n = Math.hypot(c.x, c.z);
    l.allure = 0; l.vers = 0;
    if (l.geste || l.fige > 0 || n < 0.05) { l.endurance = Math.min(C.endurance.max, l.endurance + (l.geste ? 0 : C.endurance.remonteParS * dt)); continue; }
    const k = Math.min(1, n), v = C.vitesseMS * effet(l) * k * dt;
    l.pos = { x: l.pos.x + (c.x / n) * v, z: l.pos.z + (c.z / n) * v }; l.allure = k;
    l.vers = ((c.x / n) * Math.sin(caps[j]) + (c.z / n) * Math.cos(caps[j])) * k;
    l.endurance = borne(l.endurance + (C.endurance.remonteParS * (1 - k) - C.endurance.bougerParS * k) * dt, 0, C.endurance.max);
  }
  // Celui qui avance sur l'autre est arrêté : on ne pousse pas quelqu'un en marchant.
  ecarter(e, [e.l[0].vers > 0.05, e.l[1].vers > 0.05]);
  for (const j of Q) if (margeBord(e.l[j]) < 0) { sortie(e, ev, j); return; }
  // Les gestes avancent ; au bout de l'élan, ils se décident. Une scène lancée arrête tout le reste.
  for (const j of Q) {
    const l = e.l[j], g = l.geste;
    if (!g || e.phase !== 'debout') continue;
    g.age += dt;
    if (g.age < g.duree) continue;
    if (C.attaques[g.id]) resoudreAttaque(e, ev, j, h);
    else if (estPreparation(g.id)) resoudrePreparer(e, ev, j, g.id, h);
    else { l.geste = null; l.recharge = C.recharges.defense; }
  }
  if (e.phase !== 'debout') return;
  // La passivité : un avertissement, puis 1 point pour l'autre. Celui qui recule est compté plus vite (fuite) ; celui qui court
  // après un fuyard n'est pas compté.
  for (const j of Q) {
    const l = e.l[j];
    l.calme += dt * (l.vers < -0.3 ? C.passivite.fuite : l.vers > 0.3 && loin ? 0 : 1);
    if (!l.averti && l.calme >= C.passivite.avertiS) { l.averti = true; dire(ev, 'Passivité', j === 0 ? 'Attaque !' : 'Il doit attaquer', j === 0 ? 'rouge' : 'bleu', j); }
    else if (l.averti && l.calme >= C.passivite.avertiS + C.passivite.pointS) { l.passivites++; l.calme = C.passivite.avertiS - C.passivite.recidiveS / l.passivites; l.averti = false; marquer(e, ev, autre(j), C.points.passivite, 'Passivité'); if (victoire(e, ev)) return; }
  }
}

function pasScene(e: EtatTapis, dt: number, h: Hasard, ev: Evenement[]) {
  const s = e.scene!;
  s.age += dt;
  if (s.points && !s.points.faits && s.age >= s.points.a) { s.points.faits = true; marquer(e, ev, s.points.qui, s.points.n, s.points.raison); }
  if (s.age < s.duree) return;
  if (s.points && !s.points.faits) { s.points.faits = true; marquer(e, ev, s.points.qui, s.points.n, s.points.raison); }
  const [a, b] = placesScene(s, s.duree);
  if (victoire(e, ev)) return;
  e.l[0].pos = a; e.l[1].pos = b;
  // Le temps est écoulé : la scène est allée au bout, la période se termine.
  if (e.temps <= 0) { e.scene = null; return finDePeriode(e, ev, s.suite.type === 'sol'); }
  if (s.suite.type === 'sol') {
    e.phase = 'sol'; e.scene = null; e.sol = { dessus: s.suite.dessus, age: 0, centres: [0.25 + 0.5 * h(), 0.25 + 0.5 * h()], retournements: 0, roule: 0 };
    for (const l of e.l) { l.recharge = 0.6; l.feinteS = Infinity; l.ouvert = 0; l.ouvertPar = null; l.dos = false; }
    dire(ev, 'Au sol', s.suite.dessus === 0 ? 'Retourne-le !' : 'Relève-toi !', s.suite.dessus === 0 ? 'or' : 'bleu', s.suite.dessus);
  } else debout(e, ev);
}

function pasSol(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const s = e.sol!, K = C.sol;
  s.age += dt;
  for (const l of e.l) { l.recharge = Math.max(0, l.recharge - dt); l.endurance = Math.min(C.endurance.max, l.endurance + (C.endurance.remonteParS / 2) * dt); l.equilibre = Math.min(C.equilibre.max, l.equilibre + (C.equilibre.remonteParS / 2) * dt); }
  if (s.roule > 0) { s.roule -= dt; if (s.roule <= 0 && s.retournements >= K.retournementsMax) { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); replacer(e, ev, true); } return; }
  for (const j of [0, 1] as Qui[]) {
    if (cmds[j].geste !== 'sol' || !peutLancer(e, j, 'sol') || e.phase !== 'sol') continue;
    const l = e.l[j], o = autre(j), dessus = s.dessus === j, touche = dansLaZone(e, j);
    payer(l, C.couts.sol); s.centres[j] = 0.15 + 0.7 * h(); // la zone change de place à chaque essai
    if (!touche) { l.recharge = K.rateS; eclat(ev, j, 'rouge'); dire(ev, 'Raté', '', j === 0 ? 'rouge' : 'bleu', j); continue; }
    if (dessus) {
      s.retournements++; s.roule = K.rouleS; l.recharge = K.rouleS; monter(l, C.grande.retournement);
      marquer(e, ev, j, C.points.retournement, 'Retournement');
      if (victoire(e, ev)) return;
      if (zoneEndurance(e.l[o].endurance) === 'rouge' && h() < K.tombe) { dire(ev, 'Tombé !', '', 'or', j); finir(e, ev, j, 'tombe'); return; }
      return;
    }
    eclat(ev, j, 'or'); dire(ev, 'Debout !', j === 0 ? 'Tu t’es relevé' : 'Il s’est relevé', j === 0 ? 'or' : 'bleu', j); perdre(e.l[o], C.equilibre.relever); debout(e, ev); return;
  }
  if (s.age >= K.maxS) { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); replacer(e, ev, true); }
}

/** Le replacement : après un temps (se relever), chacun marche vers sa marque ; quand les deux y sont, l'arbitre fait signe ; puis on lutte. */
function pasReplace(e: EtatTapis, dt: number, ev: Evenement[]) {
  const r = e.replace!;
  if (r.attente > 0) { r.attente -= dt; return; }
  let arrives = true;
  if (!r.arrives) for (const j of [0, 1] as Qui[]) {
    const l = e.l[j], c = r.cibles[j], dx = c.x - l.pos.x, dz = c.z - l.pos.z, d = Math.hypot(dx, dz), pas = C.replacement.vitesseMS * dt;
    if (d <= pas) { l.pos = { ...c }; l.allure = 0; continue; }
    l.pos = { x: l.pos.x + (dx / d) * pas, z: l.pos.z + (dz / d) * pas }; l.allure = 1; arrives = false;
  }
  if (!arrives) return;
  if (!r.arrives) { r.arrives = true; ev.push({ type: 'signal' }); }
  r.signal -= dt;
  if (r.signal > 0) return;
  for (const l of e.l) { l.equilibre = Math.max(l.equilibre, C.equilibre.max * 0.6); l.fige = 0; l.recharge = 0; l.ouvert = 0; l.ouvertPar = null; l.dos = false; l.allure = 0; }
  e.phase = 'debout'; e.replace = null; dire(ev, 'Luttez !', '', 'or');
}

/** La fin d'une période : la suivante, ou la décision. À égalité : la plus grosse prise, puis le dernier point ; à 0-0, le point en or. */
function finDePeriode(e: EtatTapis, ev: Evenement[], duSol = e.phase === 'sol') {
  if (e.periode < C.periodes) {
    e.periode++; e.temps = C.periodeS;
    for (const l of e.l) { l.calme = 0; l.averti = false; }
    dire(ev, `${e.periode}e période`, '', 'or'); replacer(e, ev, duSol); return;
  }
  const [a, b] = e.score;
  if (a !== b) return finir(e, ev, a > b ? 0 : 1, 'temps');
  if (e.orPoint) return finir(e, ev, e.l[0].endurance >= e.l[1].endurance ? 0 : 1, 'criteres');
  if (a > 0) return finir(e, ev, e.plusGrosse[0] !== e.plusGrosse[1] ? (e.plusGrosse[0] > e.plusGrosse[1] ? 0 : 1) : e.dernier ?? 0, 'criteres');
  e.orPoint = true; e.temps = 60; dire(ev, 'Point en or', 'Le premier qui marque gagne', 'or'); replacer(e, ev, duSol);
}

/** Avance le combat de `dt` secondes avec les demandes des deux lutteurs. Modifie `e` ; rend ce qui vient de se passer. */
export function avancer(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard): Evenement[] {
  const ev: Evenement[] = [];
  if (e.phase === 'fin') return ev;
  if (e.phase === 'replace') { pasReplace(e, dt, ev); return ev; } // chrono arrêté
  if (e.phase === 'debout') pasDebout(e, dt, cmds, h, ev);
  else if (e.phase === 'scene') pasScene(e, dt, h, ev);
  else if (e.phase === 'sol') pasSol(e, dt, cmds, h, ev);
  if ((e.phase as Phase) === 'fin' || (e.phase as Phase) === 'replace') return ev;
  // Le chrono tourne debout, au sol et pendant une prise ; une scène en cours se termine avant la fin de la période.
  e.temps = Math.max(0, e.temps - dt);
  if (e.temps <= 0 && e.phase !== 'scene') finDePeriode(e, ev);
  return ev;
}
