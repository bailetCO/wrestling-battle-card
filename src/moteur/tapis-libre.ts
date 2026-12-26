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
import { BASSINS_CUITS, PORTES_CUITES } from './bassins-cuits';
import { dureeClip, imageClip, versionsDe, VERSIONS, type Version } from './clip-a-deux';
import { ACTIONS } from './clips-releves';
import { REGLES } from './config';
import { boudins } from './corps-solides';
import type { Hasard } from './hasard';
import { instantsForts } from './impact';
import { avancerMouvement, cheminScene, instantsDuSol, mouvoir, placeApresScene, placeDepuis, placesSol, positionAVenir, type CorpsSol } from './sol-positions';

const C = REGLES.combat3d.tapisLibre, POS = C.solPositions, FK = C.folk, RX = C.reflexe, STYLE = REGLES.combat3d.styles[C.style], F = REGLES.combat3d.fichiers, G = REGLES.combat3d.clips.gabarit;
/** La taille d'un lutteur, en mètres : les clips sont écrits en tailles. */
export const TAILLE_M = 1.75;

export type Qui = 0 | 1;
/** Les règles du combat : la lutte libre, ou le Folkstyle (lutte universitaire des États-Unis). */
export type Mode = 'libre' | 'folk' | 'reflexe';
export type Position = 'debout' | 'dessus' | 'dessous';
export const POSITIONS: readonly Position[] = ['debout', 'dessus', 'dessous'];
export const autre = (j: Qui): Qui => (j === 0 ? 1 : 0);
export interface Point { x: number; z: number }
export const ATTAQUES: readonly string[] = Object.keys(C.attaques);
const ATT: typeof C.attaques = C.attaques;
export const attaqueDe = (id: string): (typeof C.attaques)[string] | undefined => ATT[id];
export const PROJECTIONS: readonly string[] = ATTAQUES.filter((a) => C.attaques[a].famille === 'projection');
export type Preparation = keyof typeof C.preparer;
export const PREPARATIONS = Object.keys(C.preparer) as Preparation[];
const estPreparation = (id: string): id is Preparation => id in C.preparer;
export type Bouton = 'jambes' | 'projection' | 'preparer';
export const BOUTONS: readonly Bouton[] = ['jambes', 'projection', 'preparer'];
export type Defense = 'sprawl' | 'post';
/** Ce qu'un lutteur demande à cet instant : une direction (longueur 1 au plus, repère du tapis) et, parfois, un geste. Debout : une
 *  attaque (ATTAQUES), une pré-action (PREPARATIONS), ou, pour l'expert, 'sprawl' et 'post'. Au sol : 'sol' (toucher la jauge).
 *  Folkstyle, au choix de la position : 'choix-debout', 'choix-dessus', 'choix-dessous'. */
export interface Commande { x: number; z: number; geste?: string | null; /** À deux en ligne : ce que l'invité a visé sur SA jauge du sol (son écran a du retard sur celui de l'hôte). */ vise?: 'hors' | 'zone' | 'coeur' }
/** Les atouts d'un lutteur : une attaque réussit selon l'attaque de l'un divisée par la défense de l'autre (1 : neutre). Plus tard : sa carte. */
export interface Atouts { attaque: number; defense: number }

export interface Geste { /** Lancée sur un lutteur accroché qui n'a pas défendu l'accrochage : elle passe à coup sûr, sans signal. */ acquis?: boolean; /** Elle part d'une jambe déjà tenue, à cet instant du clip : la scène commence là, sans refaire l'entrée. */ tenait?: number; /** Cette attaque a surpris l'autre en pleine provocation : elle passe à coup sûr, sauf s'il interrompt sa danse. */ danse?: boolean; /** L'avancée de l'attaquant pendant son élan (m/s, vers l'autre) : il arrive à la distance où la scène commence. */ avance?: number; id: string; age: number; duree: number; /** La défense à la main de l'autre, et à quel moment de l'élan (0 à 1). */ reaction: { id: string; part: number } | null; grande: boolean }
export interface Lutteur {
  pos: Point; equilibre: number; endurance: number; /** La jauge de Grande Prise. */ grande: number;
  /** Ce qu'il fait : une attaque en élan, une pré-action, un sprawl ou un blocage. */ geste: Geste | null;
  /** Secondes sans pouvoir rien lancer (il a mordu, sa tête a été claquée, il a attaqué dans le vide). */ fige: number;
  recharge: number;
  /** Secondes depuis la fin de sa feinte : un expert qui défend à ce moment-là mord. */ feinteS: number;
  /** Il est « ouvert » : secondes pendant lesquelles on l'attaque mieux, et par quelle pré-action. `dos` : on peut passer dans son dos
   *  (son bras a été tiré, ou il a sprawlé sur une feinte) : la projection devient la ceinture arrière. */ ouvert: number; ouvertPar: string | null; dos: boolean;
  /** Secondes debout sans attaquer, s'il a déjà été averti, et ses passivités déjà comptées. `fuites` : ses sorties du tapis (Folkstyle). */ calme: number; averti: boolean; passivites: number; fuites: number;
  /** Il se déplace (0 à 1), pour l'affichage ; `vers` : vers l'autre (1) ou en reculant (-1). */ allure: number; vers: number;
  /** Le rang de sa prochaine projection dans la liste. */ rang: number;
  /** Style Réflexe : secondes sans pouvoir attaquer (son attaque vient d'être arrêtée) ; il peut défendre. */ repli: number;
  /** Secondes avant de pouvoir provoquer de nouveau. */ provoc: number;
}
export interface Scene {
  action: string; version: Version; /** Celui qui joue l'attaquant du clip. */ meneur: Qui; titre: string;
  /** Là où le clip est posé : le milieu des deux au départ, et la direction de l'attaquant vers le défenseur. */ milieu: Point; cap: number;
  /** Le morceau du clip (secondes de clip), le temps réel passé et la durée réelle. */ de: number; jusqua: number; age: number; duree: number;
  points: { qui: Qui; n: number; raison: string; /** L'instant réel où ils tombent. */ a: number; faits: boolean } | null;
  /** Le ralenti sur la chute : seulement pour les grosses prises. */ lent?: boolean;
  /** `danger` (Folkstyle) : la prise met tout de suite l'autre en danger ; le décompte part de ces secondes. `dos` : l'autre finit sur le
   *  dos, et il y est tenu, ou il roule aussitôt à plat ventre ; sans rien : il finit à plat ventre. */
  suite: { type: 'debout' } | { type: 'sol'; dessus: Qui; danger?: number; dos?: 'tenu' | 'roule' };
  /** Style Réflexe : la prise est partie d'une jambe déjà tenue. */ tenue?: boolean;
  /** Quelqu'un est sorti du cercle avant les points : la prise est arrêtée, les corps finissent leur chute, on revient au centre. */ hors?: boolean;
}
/** Au sol : le curseur va et vient sur la jauge (sa place se lit avec `curseurSol`) ; chacun a sa zone dorée (`zoneSol`). */
export interface Sol {
  dessus: Qui; age: number; centres: [number, number]; retournements: number; /** Secondes de retournement encore à jouer. */ roule: number;
  /** Depuis quand (seconde du sol) celui du dessous est dessous : sa zone grandit avec le temps. */ depuis: number;
  /** Folkstyle. `danger` : les secondes de mise en danger déjà tenues (`null` : pas en danger) ; `dangers` : celles déjà faites ;
   *  `calme`, `averti` : celui du dessus ne tente rien ; `depart` : la période
   *  a commencé au sol (position de l'arbitre). */
  danger: number | null; dangers: number; calme: number; averti: boolean; depart: boolean;
  /** Style Réflexe, sur le dos : la flèche de chacun (direction sur le tapis), le temps avant qu'elles changent, les secondes tenues par
   *  celui du dessus et celles de pont de celui du dessous. `sansAction` : secondes sans rien tenter (l'arbitre relève). */
  fleches?: [Point, Point]; flecheDans?: number; tenu?: number; pont?: number; sansAction?: number;
  /** Où sont les corps : la position, sa place sur le tapis et le passage en cours (sol-positions.ts). */ corps?: CorpsSol;
  /** Lutte libre : il a déjà été plaqué sur le dos ; il revient à plat ventre. */ plaque?: boolean;
  /** Le tombé est donné : les secondes où celui du dessus le tient encore sur le dos, avant la fin du combat (chrono arrêté). */ tombe?: number;
  /** Un geste au sol vient de gagner la période ou le combat : les secondes où on le regarde finir, avant l'annonce (chrono arrêté). */ verdict?: number;
}
/** Le replacement : chrono arrêté, les deux marchent vers leur marque ; puis l'arbitre fait signe (`signal` : secondes qui restent). */
export interface Replace { cibles: [Point, Point]; attente: number; /** Le temps donné pour se relever du sol, au départ de l'attente. */ leve?: number; signal: number; arrives: boolean; /** Style Réflexe : le compte à rebours du départ. */ rebours?: boolean; /** Folkstyle : on reprend au sol, dans la position choisie, ou dans la même après une sortie. */ sol: Qui | null; /** Folkstyle : ce que le travail au sol garde après une sortie du tapis. */ reprise?: Reprise }
/** Folkstyle, une sortie du tapis au sol : le travail reprend où il en était (`sous` : secondes déjà passées dessous). */
export interface Reprise { sous: number; dangers: number; calme: number; averti: boolean }
/** Style Réflexe, l'accrochage (Corentin, 25/12/2026) : `qui` tient l'autre à la nuque ou à la jambe (`par` : le contrôle), depuis `age`
 *  secondes. `effort` : les secondes depuis que l'autre se dégage ; null : il n'a pas défendu. */
export interface Accroche { qui: Qui; par: string; age: number; effort: number | null }
export type Phase = 'debout' | 'scene' | 'sol' | 'replace' | 'choix' | 'fin';
export type RaisonFin = 'ecart' | 'tombe' | 'temps' | 'criteres' | 'or';
export type Ton = 'or' | 'rouge' | 'bleu' | '';
/** Ce qui vient de se passer. `effet` : un éclat sur un lutteur (or : réussi ; rouge : raté ou subi ; bleu : bloqué). `signal` : l'arbitre fait signe de lutter. `scene` : une prise part (`texte` : son nom, `qui` : celui qui la lance, `sous` : son issue). */
export interface Evenement { type: 'annonce' | 'points' | 'fin' | 'scene' | 'centre' | 'effet' | 'signal' | 'erreur'; texte?: string; sous?: string; qui?: Qui; n?: number; ton?: Ton; /** Le ton de l'annonce vu par le lutteur 1 (à deux en ligne), s'il diffère. */ ton1?: Ton; /** Pareil pour le texte et la ligne du dessous. */ texte1?: string; sous1?: string }
export interface EtatTapis {
  phase: Phase; /** Secondes qui restent dans la période (le chrono s'arrête pendant un replacement). */ temps: number; periode: number; orPoint: boolean;
  score: [number, number]; plusGrosse: [number, number]; dernier: Qui | null;
  l: [Lutteur, Lutteur]; scene: Scene | null; sol: Sol | null; replace: Replace | null;
  gagnant: Qui | null; fin: RaisonFin | null;
  mode: Mode; /** Style Réflexe : l'un tient l'autre (debout seulement). */ accroche?: Accroche;
  /** Les durées des périodes choisies à l'Entraînement (19/12/2026) ; sans elles, celles du style (`periodesDe`). */ periodesS?: readonly number[];
  /** Style Réflexe, aide de l'Entraînement : la fenêtre de défense du joueur est multipliée par ce nombre (signal ralenti). */ aideSignal?: number;
  /** À deux en ligne, style Réflexe : les secondes ajoutées à la fenêtre de défense de chacun (le retard de son réseau). */ fenetrePlus?: [number, number];
  /** Folkstyle. `controle` : les secondes passées dessus par chacun ; `choix` : celui qui choisit sa position (chrono arrêté) ;
   *  `choisi` : celui qui a choisi en 2e période (l'autre choisit en 3e) ; `compte` : le point du temps de contrôle est donné. */
  controle: [number, number]; choix: { qui: Qui; age: number } | null; choisi: Qui | null; compte: boolean;
  /** L'élan des attaques de chacun, multiplié (l'ordinateur débutant attaque plus lentement : on peut le lire). */ elan: [number, number];
  atouts: [Atouts, Atouts];
  /** Qui défend à la main (réglage « expert ») : il ne mord à une feinte que s'il défend dessus. */ manuel: [boolean, boolean];
  /** Le combat continue au sol après une amenée (style Réflexe : le joueur peut l'éteindre). `erreur` : secondes avant le prochain message d'erreur de chacun. */ solActif: boolean; erreur: [number, number];
}

const lutteurNeuf = (x: number): Lutteur => ({ pos: { x, z: 0 }, equilibre: C.equilibre.max, endurance: C.endurance.max, grande: 0, geste: null, fige: 0, recharge: 0, feinteS: Infinity, ouvert: 0, ouvertPar: null, dos: false, calme: 0, averti: false, passivites: 0, fuites: 0, allure: 0, vers: 0, rang: 0, repli: 0, provoc: 0 });
const MARQUES = (): [Point, Point] => [{ x: -C.depart.ecartM / 2, z: 0 }, { x: C.depart.ecartM / 2, z: 0 }];
export function tapisNeuf(o: { elan?: [number, number]; atouts?: [Atouts, Atouts]; manuel?: [boolean, boolean]; mode?: Mode; sol?: boolean; periodesS?: readonly number[]; aideSignal?: number } = {}): EtatTapis {
  const [a, b] = MARQUES(), mode = o.mode ?? 'libre';
  const periodesS = o.periodesS?.length ? o.periodesS.map((x) => Math.max(10, x)) : undefined;
  return {
    ...(periodesS ? { periodesS } : {}), ...(o.aideSignal && o.aideSignal > 1 ? { aideSignal: o.aideSignal } : {}),
    mode, controle: [0, 0], choix: null, choisi: null, compte: false,
    solActif: o.sol ?? (mode === 'reflexe' ? RX.sol : true), erreur: [0, 0],
    phase: 'debout', temps: (periodesS ?? periodesDe(mode))[0], periode: 1, orPoint: false, score: [0, 0], plusGrosse: [0, 0], dernier: null,
    l: [lutteurNeuf(a.x), lutteurNeuf(b.x)], scene: null, sol: null, replace: null, gagnant: null, fin: null, elan: o.elan ?? [1, 1],
    atouts: o.atouts ?? [{ attaque: 1, defense: 1 }, { attaque: 1, defense: 1 }], manuel: o.manuel ?? [false, false],
  };
}
/** Le coup d'envoi : les deux sont sur leurs marques, l'arbitre fait signe, puis le chrono part. */
export function coupDEnvoi(e: EtatTapis): Evenement[] {
  e.phase = 'replace'; e.replace = { cibles: [{ ...e.l[0].pos }, { ...e.l[1].pos }], attente: 0, signal: e.mode === 'reflexe' ? RX.reboursS : C.replacement.signalS, arrives: true, sol: null, rebours: e.mode === 'reflexe' };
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
/** Les périodes du combat (secondes), et l'écart de points qui donne la victoire, selon les règles. */
/** Les durées des périodes de ce combat : celles choisies à l'Entraînement, sinon celles du style. */
export const periodesDuCombat = (e: Pick<EtatTapis, 'mode' | 'periodesS'>): readonly number[] => e.periodesS ?? periodesDe(e.mode);
export function periodesDe(mode: Mode): readonly number[] { return mode === 'folk' ? FK.periodesS : mode === 'reflexe' ? RX.periodesS : Array.from({ length: C.periodes }, () => C.periodeS); }
export const ecartDe = (mode: Mode): number => (mode === 'folk' ? FK.ecart : STYLE.ecart!);
const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
// Une provocation s'interrompt par n'importe quelle autre action (Corentin, 18/12/2026) : pendant qu'il la joue, il reste libre d'agir.
const libre = (l: Lutteur) => (!l.geste || l.geste.id === 'provocation') && l.fige <= 0 && l.recharge <= 0;
const perdre = (l: Lutteur, equilibre: number) => { l.equilibre = borne(l.equilibre + equilibre, 0, C.equilibre.max); };
const payer = (l: Lutteur, cout: number) => { l.endurance = Math.max(0, l.endurance - cout); };
const monter = (l: Lutteur, grande: number) => { l.grande = Math.min(C.grande.max, l.grande + grande); };
/** Le bord : à quelle distance du cercle rouge est ce lutteur (négatif : dehors). */
export const margeBord = (l: Lutteur): number => C.tapis.rayonM - C.tapis.piedM - Math.hypot(l.pos.x, l.pos.z);

/** Style Réflexe : `j` est-il tenu par l'autre (accroché, ou pris dans une attaque qu'il n'a pas défendue à temps) ? */
export const estTenu = (e: EtatTapis, j: Qui): boolean => e.phase === 'debout' && ((!!e.accroche && e.accroche.qui !== j) || !!e.l[autre(j)].geste?.acquis);
/** Tenu à la nuque, il contre avec son propre Hanché seulement s'il a plus d'endurance que celui qui le tient (Corentin, 25/12/2026). */
export const peutContrer = (e: EtatTapis, j: Qui): boolean => !!e.accroche && e.accroche.qui !== j && RX.controles[e.accroche.par].contre && e.l[j].endurance > e.l[autre(j)].endurance;
/** La tenue de l'accrochage d'où cette attaque peut partir sans lâcher (la jambe entre les siennes), s'il y en a une. */
export const tenueDe = (id: string) => Object.values(RX.controles).find((K) => K.tenue?.suites[id])?.tenue;
/** L'instant du clip montré après `age` secondes de tenue : il attrape la jambe à genoux, puis il se relève avec elle. */
export const montee = (T: { prendS: number; vite: readonly [number, number]; gardeS: number }, age: number): number => Math.min(T.gardeS, age * T.vite[0], T.prendS) + borne((age - T.prendS / T.vite[0]) * T.vite[1], 0, T.gardeS - T.prendS);
/** L'attaque qui suit l'accrochage : elle passe à coup sûr tant que l'autre n'a pas défendu. */
const suiteAcquise = (e: EtatTapis, j: Qui, id: string): boolean => !!e.accroche && e.accroche.qui === j && e.accroche.effort === null && RX.controles[e.accroche.par].suite === id;

/** Le geste que lance un bouton, selon la distance : Jambes (double de près, simple de loin), Projection (la suivante de la liste ;
 *  la ceinture arrière après une tirade de bras ; la Grande Prise), Pré-action (tête claquée au contact, tirade de bras de près,
 *  feinte de loin). `null` : rien à cette distance. */
export function gesteDuBouton(e: EtatTapis, j: Qui, bouton: Bouton): string | null {
  const d = distance(e), l = e.l[j], lui = e.l[autre(j)], B = C.boutons;
  if (bouton === 'jambes') return d <= B.doubleM ? 'double-jambe' : 'simple-jambe';
  if (bouton === 'projection') return grandePrete(l) ? B.grande : lui.ouvert > 0 && lui.dos ? B.apresTirade : B.projections[l.rang % B.projections.length];
  return d <= B.contactM ? 'snap' : d <= B.presM ? 'tirade' : d <= B.feinteM ? 'feinte' : null;
}
/** Style Réflexe : le hanché ne part que sur un adversaire contrôlé à la nuque, ou dans son dos, ou avec la Grande Prise. */
export function hancheOuvert(e: EtatTapis, j: Qui): boolean { const lui = e.l[autre(j)]; return grandePrete(e.l[j]) || (lui.ouvert > 0 && (lui.dos || lui.ouvertPar === 'controle-nuque')); }
/** Style Réflexe : la fenêtre de défense de `j` (secondes) : elle rétrécit quand sa barre d'équilibre baisse. */
export const fenetreDefense = (e: EtatTapis, j: Qui): number => RX.fenetreS * (RX.fenetreMin + (1 - RX.fenetreMin) * (e.l[j].equilibre / C.equilibre.max))
  * (j === 0 && e.aideSignal ? e.aideSignal : 1) // l'aide « signal ralenti » de l'Entraînement : pour le joueur seulement
  + (e.fenetrePlus?.[j] ?? 0); // à deux en ligne : le retard du réseau de chacun est rendu à sa fenêtre
/** Style Réflexe : la chance que `j`, qui se défend tout seul (l'ordinateur), arrête une attaque maintenant. */
export function chanceDefenseAuto(e: EtatTapis, j: Qui): number {
  const l = e.l[j], o = autre(j), K = RX.auto;
  if (l.fige > 0 || l.geste?.id === 'provocation') return 0;
  return borne(((K.base * e.atouts[j].defense) / e.atouts[o].attaque) * (K.min + (1 - K.min) * (l.equilibre / C.equilibre.max)) * (l.ouvert > 0 ? K.ouvert : 1) * effet(l), 0, K.max);
}
/** Ce lutteur peut-il lancer ce geste maintenant ? (L'écran grise le bouton sinon.) */
export function peutLancer(e: EtatTapis, j: Qui, id: string | null): boolean {
  if (!id) return false;
  const l = e.l[j];
  if (e.sol?.tombe !== undefined || e.sol?.verdict !== undefined) return false; // le tombé est donné, ou le geste qui gagne se finit
  if (e.phase === 'choix') return e.choix!.qui === j && POSITIONS.some((x) => id === `choix-${x}`);
  // Au sol : toucher la jauge. Folkstyle : celui du dessus ne fait rien pendant qu'il tient l'autre en danger.
  if (e.phase === 'sol' && e.mode === 'reflexe') return e.sol!.roule <= 0 && roleSol(id) !== null && (roleSol(id) === 'dessus') === (e.sol!.dessus === j) && e.sol!.danger === null && libre(l) && (l.repli <= 0 || DEFENSES_SOL.includes(id));
  if (e.phase === 'sol') return id === 'sol' && e.sol!.roule <= 0 && l.recharge <= 0 && !(e.sol!.danger !== null && e.sol!.dessus === j);
  if (e.phase !== 'debout' || !libre(l)) return false;
  const A = ATT[id], d = distance(e), K = e.accroche;
  if (l.geste === null && e.l[autre(j)].geste?.acquis) return false; // trop tard : la prise est partie
  // Accrochés : celui qui tient attaque ; l'autre se dégage, ou contre à la nuque s'il a plus d'endurance.
  if (K && K.qui === j) { if (!A) return false; if (id === RX.controles[K.par].suite) return l.repli <= 0; } else if (K) return id === 'sprawl' || id === 'post' ? K.effort === null : A?.famille === 'projection' && peutContrer(e, j);
  if (id === 'provocation') return l.provoc <= 0 && !l.geste; // dans les trois styles (Corentin, 25/12/2026)
  if (l.repli > 0 && id !== 'sprawl' && id !== 'post') return false;
  if (e.mode === 'reflexe') {
    if (RX.controles[id]) return d <= RX.controles[id].portee;
    if (id === 'double-jambe') return d <= RX.impactM;
    if (A?.famille === 'projection' && !hancheOuvert(e, j)) return false;
  }
  if (A) return d >= A.portee[0] - 0.25 && d <= A.portee[1];
  if (id === 'snap') return d <= C.boutons.contactM + 0.3;
  if (id === 'tirade') return d <= C.boutons.presM + 0.3;
  if (id === 'feinte') return d <= C.boutons.feinteM;
  return id === 'sprawl' || id === 'post';
}
/** La chance qu'une attaque passe (0 à 1) : la prise, l'équilibre perdu par l'autre, s'il est ouvert, la fatigue, les atouts des deux. */
export function chanceAttaque(e: EtatTapis, j: Qui, id: string): number {
  const A = ATT[id], o = autre(j), a = e.l[j], d = e.l[o];
  const ouvert = d.ouvert > 0 ? C.ouvert.chance + (d.dos && id === C.boutons.apresTirade ? C.ouvert.enchainement : 0) : 0;
  // Style Réflexe : l'attaque passe si l'autre ne la défend pas.
  if (e.mode === 'reflexe') return suiteAcquise(e, j, id) ? 1 : 1 - chanceDefenseAuto(e, o);
  // Il provoque : il ne défend pas, l'attaque passe à coup sûr (même règle qu'en Réflexe ; Corentin, 25/12/2026).
  // L'attaque partie pendant sa danse passe aussi, même si la danse finit avant l'élan (`danse`).
  if (d.geste?.id === 'provocation' || (a.geste?.id === id && a.geste.danse)) return 1;
  const base = A.chance;
  const p = base + A.parEquilibre * (1 - d.equilibre / C.equilibre.max) + ouvert - (a.equilibre < C.malus.equilibreBas ? C.malus.attaqueDesequilibree : 0);
  return borne((p * effet(a) * e.atouts[j].attaque) / e.atouts[o].defense, 0.03, 0.95);
}
/** La chance qu'une pré-action réussisse. */
export function chancePreparer(e: EtatTapis, j: Qui, id: Preparation): number {
  const o = autre(j);
  return borne((C.preparer[id].chance * effet(e.l[j]) * e.atouts[j].attaque) / e.atouts[o].defense, 0.05, 0.95);
}

// ---------- Le style Réflexe : huit boutons, la défense au signal ----------
// Le sol aux boutons (style Réflexe) : ce que fait chaque bouton, dessous et dessus (les autres ne font rien au sol).
const SB = RX.solBoutons;
export const BOUTONS_SOL: { dessous: Partial<Record<BoutonReflexe, string>>; dessus: Partial<Record<BoutonReflexe, string>> } = {
  dessous: { impact: 'sol-echapper', matraquage: 'sol-switch', feinte: 'sol-feinte', sprawl: 'sol-verrou' },
  dessus: { hanche: 'sol-bascule', impact: 'sol-ceinture', matraquage: 'sol-pression', sprawl: 'sol-recul', nuque: 'sol-retenir' },
};
/** L'action au sol qui arrête chaque attaque au sol, et le bouton qui la porte. */
const PARADES_SOL: Record<string, { id: string; bouton: 'sprawl' | 'nuque' }> = { 'sol-echapper': { id: 'sol-retenir', bouton: 'nuque' }, 'sol-switch': { id: 'sol-recul', bouton: 'sprawl' }, 'sol-bascule': { id: 'sol-verrou', bouton: 'sprawl' }, 'sol-ceinture': { id: 'sol-verrou', bouton: 'sprawl' } };
const DEFENSES_SOL = ['sol-verrou', 'sol-recul', 'sol-retenir'];
const roleSol = (id: string): 'dessus' | 'dessous' | null => (Object.values(BOUTONS_SOL.dessus).includes(id) ? 'dessus' : Object.values(BOUTONS_SOL.dessous).includes(id) ? 'dessous' : null);
export type BoutonReflexe = 'impact' | 'sprawl' | 'matraquage' | 'feinte' | 'single' | 'jambe' | 'hanche' | 'nuque';
export const BOUTONS_REFLEXE: readonly BoutonReflexe[] = ['impact', 'sprawl', 'matraquage', 'feinte', 'single', 'jambe', 'hanche', 'nuque'];
/** Le geste d'un des huit boutons. Hanché : le tour de hanche, la ceinture arrière quand on peut passer dans le dos, la Grande Prise
 *  quand elle est prête. Contrôle nuque : il prépare le haut du corps ; pendant un hanché de l'autre, il le bloque. */
export function gesteReflexe(e: EtatTapis, j: Qui, b: BoutonReflexe): string {
  const lui = e.l[autre(j)];
  if (e.phase === 'sol') return (e.sol!.dessus === j ? BOUTONS_SOL.dessus : BOUTONS_SOL.dessous)[b] ?? 'rien';
  if (b === 'impact') return 'double-jambe';
  if (b === 'single') return 'simple-jambe';
  if (b === 'matraquage') return 'snap';
  if (b === 'jambe') return 'controle-jambe';
  if (b === 'hanche') return grandePrete(e.l[j]) ? C.boutons.grande : lui.ouvert > 0 && lui.dos ? C.boutons.apresTirade : 'tour-de-hanche';
  if (b === 'nuque') return estTenu(e, j) || signalDefense(e, j)?.bouton === 'nuque' ? 'post' : 'controle-nuque';
  return b;
}
/** Le signal de défense pour `j` : l'autre attaque. `bouton` : celui qui l'arrête ; `maintenant` : la fenêtre est ouverte. */
export function signalDefense(e: EtatTapis, j: Qui): { bouton: 'sprawl' | 'nuque'; maintenant: boolean; reste: number; /** Une feinte ou un matraquage : le piège. */ faux: boolean } | null {
  if (e.phase === 'sol' && e.mode === 'reflexe') {
    const gs = e.l[autre(j)].geste, P = gs ? PARADES_SOL[gs.id] : undefined, piege = gs?.id === 'sol-feinte';
    if (!gs || (!P && !piege)) return null;
    return { bouton: P ? P.bouton : 'nuque', maintenant: gs.duree - gs.age <= fenetreDefense(e, j), reste: gs.duree - gs.age, faux: piege };
  }
  // Accroché : son bouton pour se dégager, tant qu'il n'a pas appuyé. Le bras qui vient le chercher se défend déjà.
  const K = e.phase === 'debout' ? e.accroche : undefined, vient = e.phase === 'debout' && !K ? e.l[autre(j)].geste : null;
  if (K) return K.qui === j || K.effort !== null ? null : { bouton: RX.controles[K.par].parade, maintenant: true, reste: RX.accroche.dureeS - K.age, faux: false };
  if (vient && RX.controles[vient.id]) return vient.reaction ? null : { bouton: RX.controles[vient.id].parade, maintenant: true, reste: vient.duree - vient.age, faux: false };
  const g = e.phase === 'debout' ? e.l[autre(j)].geste : null, A = g ? ATT[g.id] : undefined, faux = !!g && (g.id === 'feinte' || g.id === 'snap');
  if (!g || (!A && !faux) || g.grande || g.acquis) return null;
  const reste = g.duree - g.age;
  return { bouton: A?.famille === 'projection' ? 'nuque' : 'sprawl', maintenant: reste <= fenetreDefense(e, j), reste, faux };
}
/** Style Réflexe : le bouton conseillé parmi les huit, et la phrase d'une ligne. */
export function conseilReflexe(e: EtatTapis, j: Qui): { bouton: BoutonReflexe | null; phrase: string } {
  const l = e.l[j], lui = e.l[autre(j)], d = distance(e), rien = (phrase: string) => ({ bouton: null, phrase });
  if (e.phase === 'sol' && e.mode === 'reflexe') {
    const sol = e.sol!, dessus = sol.dessus === j, sg = signalDefense(e, j);
    if (sol.roule > 0 || sol.tombe !== undefined || sol.verdict !== undefined) return rien(''); // ils se relèvent, ou le tombé est donné
    if (sol.danger !== null) return rien(dessus ? 'Tiens-le : joystick dans le sens de la flèche' : 'Le pont : joystick dans le sens de la flèche');
    if (sg) return { bouton: sg.bouton, phrase: `Il bouge : ${SB.noms[PARADES_SOL[lui.geste!.id]?.id ?? 'sol-retenir']} au signal` };
    if (l.fige > 0 || l.geste) return rien('');
    if (l.repli > 0) return rien('Arrêté : défends, puis repars');
    if (dessus) return lui.equilibre < RX.seuilBas || lui.ouvert > 0 ? { bouton: 'hanche', phrase: 'Barre basse : Bascule, ou Ceinture' } : { bouton: 'matraquage', phrase: 'Pression pour faire baisser sa barre' };
    return lui.ouvert > 0 || lui.equilibre < RX.seuilBas ? { bouton: 'impact', phrase: 'Il est ouvert : Échappe-toi !' } : { bouton: 'feinte', phrase: 'Feinte, puis Échappe-toi ou Switch' };
  }
  if (e.phase !== 'debout') return rien('');
  const K = e.accroche;
  if (K?.qui === j) {
    const nuque = RX.controles[K.par].contre;
    if (K.effort !== null) return { bouton: nuque ? 'hanche' : 'single', phrase: 'Il se dégage : vite !' };
    return nuque ? { bouton: 'hanche', phrase: 'Tu le tiens : Hanché !' } : { bouton: 'single', phrase: 'Tu tiens sa jambe : Single leg, ou emmène-le dehors' };
  }
  if (K) return K.effort !== null ? rien('Tu te dégages…') : { bouton: RX.controles[K.par].parade, phrase: peutContrer(e, j) ? 'Dégage-toi, ou contre : Hanché !' : 'Il te tient : dégage-toi !' };
  const s = signalDefense(e, j);
  if (s && RX.controles[e.l[autre(j)].geste?.id ?? '']) return { bouton: s.bouton, phrase: 'Il vient t’accrocher : défends !' };
  if (s) return { bouton: s.bouton, phrase: s.bouton === 'sprawl' ? 'Il attaque : Sprawl au signal' : 'Hanché : Contrôle nuque au signal' };
  if (l.fige > 0 || l.geste) return rien('');
  if (l.repli > 0) return rien('Ton attaque est arrêtée : défends, puis repars');
  if (margeBord(l) < C.conseil.bordM) return rien('Attention au bord : reviens vers le centre');
  if (grandePrete(l)) return d <= ATT[C.boutons.grande].portee[1] ? { bouton: 'hanche', phrase: 'Grande Prise : vas-y !' } : rien('Grande Prise prête : viens au contact');
  if (zoneEndurance(l.endurance) === 'rouge') return rien('Tu es épuisé : recule et souffle');
  if (d > RX.impactM) return rien('Approche-toi');
  if (hancheOuvert(e, j) && d <= ATT['tour-de-hanche'].portee[1]) return { bouton: 'hanche', phrase: lui.dos ? 'Passe dans son dos !' : 'Tu le tiens : Hanché !' };
  if (lui.ouvert > 0 || lui.fige > 0 || lui.equilibre < RX.seuilBas) return { bouton: d <= ATT['simple-jambe'].portee[1] && d > ATT['double-jambe'].portee[1] ? 'single' : 'impact', phrase: 'Sa barre est basse : attaque !' };
  if (d <= RX.contactM + 0.3) return { bouton: 'matraquage', phrase: 'Matraque sa tête pour faire baisser sa barre' };
  return d <= RX.controles['controle-jambe'].portee ? { bouton: 'jambe', phrase: 'Attrape sa jambe, puis attaque' } : { bouton: 'feinte', phrase: 'Feinte pour faire baisser sa barre' };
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
    chances[b] = !ok || !g ? 0 : ATT[g] ? (b === 'projection' && grandePrete(l) ? 1 : chanceAttaque(e, j, g)) : chancePreparer(e, j, g as Preparation);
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
  const espoir = { jambes: chances.jambes * ATT[gJ].points, projection: chances.projection * ATT[gP].points };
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
  if (points >= 4 || raison === 'Contre' || raison === 'Projection') return 2; // en Folkstyle, une projection vaut 3 points mais se voit pareil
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
/** La seconde du clip où part la scène de l'attaque `id` quand on joue `action` : après l'élan si c'est sa propre prise, sinon au
 *  début. Un seul endroit, pour que les règles et la table des bassins (bassins-cuits.ts) ne divergent jamais. */
export const debutScene = (id: string, action: string): number => (action === id || action === POS.ventre[id] ? elanClip(id) : 0);
/** L'instant du clip où le corps tombe (le dernier choc), pour les issues où quelqu'un va au sol. */
export const chuteDe = (action: string, version: Version): number | null => (version === 'bloquee' ? null : instantsForts(action, version).at(-1) ?? null);
/** L'instant du clip où celui qui subit la prise (celui qui ne marque pas) a les deux pieds en l'air, jusqu'à sa chute : calculé à l'avance. */
export const instantPorte = (action: string, version: Version): number => PORTES_CUITES[`${action}|${version}`] ?? porteCalcule(action, version);
/** Le même, calculé (l'outil des clips le range dans la table) : on remonte depuis la chute tant qu'aucun pied ne se repose vraiment. */
export function porteCalcule(action: string, version: Version): number {
  const P = C.porte, chute = chuteDe(action, version) ?? dureeClip(action, version), qui = version === 'contree' ? 'attaquant' : 'defenseur';
  const bas = (t: number) => { const p = imageClip(action, version, t, F.ecartDepart)!; return Math.min(...boudins(p[qui], 0, 0, G).filter((b) => b.nom.startsWith('tibia')).flatMap((b) => [b.a[1], b.b[1]])) * TAILLE_M; };
  const sol = Math.min(...[0, P.pasS, 2 * P.pasS].map(bas)); let porte = chute, touche = 0;
  for (let t = chute; t > 0 && touche <= P.toucheS + 1e-9; t -= P.pasS) if (bas(t) > sol + P.airM) { porte = t; touche = 0; } else touche += P.pasS;
  return Math.round(porte * 100) / 100;
}
/** Les prises qui marquent des points (celles dont l'instant ci-dessus sert). */
export function prisesQuiMarquent(): [string, Version][] {
  const out = new Map<string, [string, Version]>(), mettre = (a: string, v: Version) => { if (versionsDe(a).includes(v)) out.set(`${a}|${v}`, [a, v]); };
  for (const id of ATTAQUES) { mettre(clipPour(id, 'reussie'), 'reussie'); mettre(clipPour(id, 'contree'), 'contree'); }
  for (const a of Object.values(POS.ventre)) mettre(a, 'reussie');
  return [...out.values()];
}
/** Les tranches d'une scène : [début, fin, vitesse], en secondes de clip. 20 % plus vite que la vidéo, et un ralenti sur la chute. */
function tranches(action: string, version: Version, de: number, jusqua: number, lent = true): [number, number, number][] {
  const c = chuteDe(action, version), V = C.vitesse;
  if (!lent || c === null || c <= de || c >= jusqua) return [[de, jusqua, V]];
  const a = Math.max(de, c - C.ralenti.avantS * V), b = Math.min(jusqua, c + C.ralenti.apresS * C.ralenti.vitesse);
  return ([[de, a, V], [a, b, C.ralenti.vitesse], [b, jusqua, V]] as [number, number, number][]).filter(([x, y]) => y > x);
}
export const dureeScene = (action: string, version: Version, de = 0, jusqua = dureeClip(action, version), lent = true): number => tranches(action, version, de, jusqua, lent).reduce((t, [a, b, v]) => t + (b - a) / v, 0);
/** La seconde du clip affichée après `tReel` secondes de scène, et si c'est le ralenti de la chute. */
export function horlogeScene(action: string, version: Version, tReel: number, de = 0, jusqua = dureeClip(action, version), lent = true): { tClip: number; lent: boolean } {
  let r = 0;
  for (const [a, b, v] of tranches(action, version, de, jusqua, lent)) { const long = (b - a) / v; if (tReel < r + long) return { tClip: a + (tReel - r) * v, lent: v < 1 }; r += long; }
  return { tClip: jusqua, lent: false };
}
/** Le temps réel où la scène atteint la seconde `but` du clip. */
function tempsReel(action: string, version: Version, but: number, de: number, jusqua: number, lent = true): number {
  let r = 0;
  for (const [a, b, v] of tranches(action, version, de, jusqua, lent)) { if (but <= b) return r + Math.max(0, but - a) / v; r += (b - a) / v; }
  return r;
}
/** La clé d'un instant de clip dans la table cuite des bassins : la seconde (au plus la fin du clip) à 5 décimales. La fin d'une
 *  scène, qui peut tomber à un cheveu de la dernière seconde, donne ainsi la même clé. */
export const cleBassins = (action: string, version: Version, t: number): string => `${action}|${version}|${Math.min(t, dureeClip(action, version)).toFixed(5)}`;
let enDirect = 0;
/** Combien de fois les règles ont dû calculer des bassins en direct (un instant absent de la table) : 0 pendant un combat (WBC-06). */
export const bassinsEnDirect = (): number => enDirect;
/** Les deux bassins (attaquant, défenseur) à la seconde `t` d'un clip, en mètres, dans le repère du clip (l'attaquant regarde +z).
 *  Lus dans la table cuite (bassins-cuits.ts, WBC-06) ; un instant qu'elle n'a pas est calculé en direct (juste, mais lent, et compté). */
export function bassinsClip(action: string, version: Version, t: number): [Point, Point] {
  const c = BASSINS_CUITS[cleBassins(action, version, t)];
  if (c) return [{ x: c[0], z: c[1] }, { x: c[2], z: c[3] }];
  enDirect++;
  return bassinsCalcules(action, version, t);
}
/** Le calcul en direct des bassins : la pose entière du clip (30 à 200 ms la première fois pour un instant). Pour fabriquer la
 *  table (outils/clips/cuire.ts) et pour les instants qu'elle n'a pas. */
export function bassinsCalcules(action: string, version: Version, t: number): [Point, Point] {
  const p = imageClip(action, version, Math.min(t, dureeClip(action, version)), F.ecartDepart)!, av = avanceesAction(p, F.ecartDepart), B = G.pivots.bassin;
  const un = (q: typeof p.attaquant, z: number, angle: number): Point => { const a = angle + (q.tourne ?? 0), s = B * Math.sin(q.penche); return { x: ((q.cote ?? 0) + s * Math.sin(a)) * TAILLE_M, z: (z + s * Math.cos(a)) * TAILLE_M }; };
  return [un(p.attaquant, av.attaquant, 0), un(p.defenseur, F.ecartDepart - av.defenseur, Math.PI)];
}
const tourner = (p: Point, cap: number): Point => ({ x: p.x * Math.cos(cap) + p.z * Math.sin(cap), z: -p.x * Math.sin(cap) + p.z * Math.cos(cap) });
/** Où sont les deux lutteurs (0 puis 1) à l'instant réel `age` d'une scène, sur le tapis. */
export const placesScene = (s: Scene, age = s.age): [Point, Point] => placesClip(s, horlogeScene(s.action, s.version, age, s.de, s.jusqua, s.lent !== false).tClip);
/** Les mêmes à la toute fin de la scène, sans passer par sa durée : chez l'invité en ligne, elle arrive arrondie au millième, et l'instant
 *  retrouvé à partir d'elle tombait à côté de la table cuite (un calcul de plus de 100 ms pendant le combat). Pour l'affichage. */
export const placesFin = (s: Scene): [Point, Point] => placesClip(s, s.jusqua);
function placesClip(s: Scene, tClip: number): [Point, Point] {
  const d = bassinsClip(s.action, s.version, s.de), m0 = { x: (d[0].x + d[1].x) / 2, z: (d[0].z + d[1].z) / 2 };
  const ici = bassinsClip(s.action, s.version, tClip).map((b) => { const r = tourner({ x: b.x - m0.x, z: b.z - m0.z }, s.cap); return { x: s.milieu.x + r.x, z: s.milieu.z + r.z }; }) as [Point, Point];
  return s.meneur === 0 ? ici : [ici[1], ici[0]];
}

/** Tous les instants (prise jouée, issue, seconde de clip) où les règles lisent des bassins : le début (`debutScene` : l'entrée de
 *  chaque attaque est le début de sa scène réussie) et la fin de chaque scène possible, pour toutes les attaques et toutes les issues,
 *  puis le début et la fin des scènes des pré-actions. La table cuite (bassins-cuits.ts) les contient tous ; un test le vérifie. */
export function instantsDesScenes(): [string, Version, number][] {
  const out: [string, Version, number][] = [];
  for (const id of ATTAQUES) for (const v of VERSIONS) {
    const a = clipPour(id, v);
    if (versionsDe(a).includes(v)) out.push([a, v, debutScene(id, a)], [a, v, dureeClip(a, v)]);
  }
  for (const [id, a] of Object.entries(POS.ventre)) out.push([a, 'reussie', debutScene(id, a)], [a, 'reussie', dureeClip(a, 'reussie')]);
  out.push(...instantsDuSol());
  for (const id of PREPARATIONS) { const P = C.preparer[id]; if ('scene' in P) out.push([P.scene.action, 'reussie', P.scene.deS], [P.scene.action, 'reussie', P.scene.jusquaS]); }
  // La Single leg qui part d'une jambe déjà tenue.
  for (const K of Object.values(RX.controles)) for (const [id, x] of Object.entries(K.tenue?.suites ?? {})) if (x.sceneS !== undefined) for (const a of [id, POS.ventre[id]]) if (a) out.push([a, 'reussie', x.sceneS]);
  // La saisie des prises bloquées sans scène à elles (src/moteur/emprunt.ts).
  for (const [id, x] of Object.entries(C.raccords.emprunt)) out.push([id, 'reussie', x.tient]);
  return out;
}

/** La distance entre les deux bassins (m) là où la scène d'une prise commence, à la fin de l'élan. */
const entrees = new Map<string, number>();
export function distanceEntree(id: string): number {
  let d = entrees.get(id);
  if (d === undefined) { const [a, b] = bassinsClip(clipPour(id, 'reussie'), 'reussie', elanClip(id)); d = Math.hypot(b.x - a.x, b.z - a.z); entrees.set(id, d); }
  return d;
}

// ---------- Le sol ----------
/** La place du curseur sur la jauge (0 à 1) : il va et vient. */
export function curseurSol(s: Sol): number { const x = (s.age * C.sol.vitesse) % 2; return x > 1 ? 2 - x : x; }
/** La zone dorée de `j` sur la jauge : son milieu et sa largeur. Elle s'élargit quand l'autre est déséquilibré, rétrécit avec la
 *  fatigue et après chaque retournement ; celle du dessous grandit avec le temps passé au sol. */
export function zoneSol(e: EtatTapis, j: Qui): { centre: number; largeur: number } {
  const s = e.sol!, K = C.sol, o = autre(j), dessus = s.dessus === j;
  const sous = s.age - s.depuis;
  const base = e.mode === 'folk' ? (dessus ? FK.largeur.dessus * FK.danger.apres ** s.dangers : (FK.largeur.dessous + FK.largeur.parS * sous) * (s.danger !== null ? FK.danger.zone : 1))
    : dessus ? K.largeur.dessus * K.apresRetournement ** s.retournements : K.largeur.dessous + K.releverParS * sous;
  const largeur = borne((base * (1 + K.parEquilibre * (1 - e.l[o].equilibre / C.equilibre.max)) * effet(e.l[j]) * e.atouts[j].attaque) / e.atouts[o].defense, K.min, K.max);
  return { centre: borne(s.centres[j], largeur / 2, 1 - largeur / 2), largeur };
}
export const dansLaZone = (e: EtatTapis, j: Qui): boolean => { const z = zoneSol(e, j); return Math.abs(curseurSol(e.sol!) - z.centre) <= z.largeur / 2; };
/** Folkstyle : le curseur est dans le cœur de la zone de celui du dessous (un renversement au lieu d'un échappement). */
export const dansLeCoeur = (e: EtatTapis, j: Qui): boolean => { const z = zoneSol(e, j); return Math.abs(curseurSol(e.sol!) - z.centre) <= (z.largeur * FK.coeur) / 2; };
/** Où sera le curseur pour `j` dans `dt` secondes (au pas suivant, quand son toucher sera compté) : hors de sa zone, dans sa zone, ou
 *  dans son cœur. Pour l'ordinateur et les joueurs simulés : ils visent ce qu'ils veulent, quelle que soit la longueur du pas. */
export function viseSol(e: EtatTapis, j: Qui, dt: number): 'hors' | 'zone' | 'coeur' {
  const s = e.sol!, z = zoneSol(e, j), ecart = Math.abs(curseurSol({ ...s, age: s.age + dt }) - z.centre);
  return ecart > z.largeur / 2 ? 'hors' : ecart <= (z.largeur * FK.coeur) / 2 ? 'coeur' : 'zone';
}
/** Folkstyle : les points d'une mise en danger tenue `s` secondes (0 avant 2 secondes). */
export const pointsDanger = (s: number): number => { let p = 0; FK.danger.secondesS.forEach((x, i) => { if (s >= x - 1e-9) p = FK.points.danger[i]; }); return p; };
const solNeuf = (dessus: Qui, h: Hasard, danger: number | null = null, depart = false): Sol => ({ dessus, age: 0, centres: [0.25 + 0.5 * h(), 0.25 + 0.5 * h()], retournements: 0, roule: 0, depuis: 0, danger, dangers: 0, calme: 0, averti: false, depart });

// ---------- Le combat ----------
/** Le ton d'une annonce dépend de celui qui regarde : `tonDe` rend celui du lutteur 0 et garde celui du lutteur 1 (`ton1`) pour le
 *  combat à deux en ligne, où l'invité voit le combat de son côté. */
let tonAutre: Ton | null = null;
/** Pareil pour un texte qui dépend de celui qui regarde (« Tu as mordu » / « Il a mordu ») : `texte1`, `sous1`. */
const vuAutre = new Map<string, string>();
/** Un conseil adressé au seul lutteur `j` (« Touche Sprawl au signal ») : à deux en ligne (les deux défendent à la main), l'autre ne le lit pas. */
const aLui = (e: EtatTapis, j: Qui, texte: string): string => (e.manuel[0] && e.manuel[1] ? vu(j, texte, '') : texte);
const vu = (j: Qui, pourLui: string, pourLAutre: string): string => { const a = j === 0 ? pourLui : pourLAutre; vuAutre.set(a, j === 1 ? pourLui : pourLAutre); return a; };
const tonDe = (j: Qui, pourLui: Ton, pourLAutre: Ton): Ton => { tonAutre = j === 1 ? pourLui : pourLAutre; return j === 0 ? pourLui : pourLAutre; };
const dire = (ev: Evenement[], texte: string, sous = '', ton: Ton = '', qui?: Qui) => { const t1 = vuAutre.get(texte), s1 = vuAutre.get(sous); ev.push({ type: 'annonce', texte, sous, ton, qui, ...(tonAutre !== null && tonAutre !== ton ? { ton1: tonAutre } : {}), ...(t1 !== undefined && t1 !== texte ? { texte1: t1 } : {}), ...(s1 !== undefined && s1 !== sous ? { sous1: s1 } : {}) }); tonAutre = null; vuAutre.clear(); };
const eclat = (ev: Evenement[], qui: Qui, ton: Ton) => { ev.push({ type: 'effet', qui, ton }); };
const repos = (e: EtatTapis) => { for (const l of e.l) { l.geste = null; l.allure = 0; l.vers = 0; l.feinteS = Infinity; } };
function finir(e: EtatTapis, ev: Evenement[], gagnant: Qui, raison: RaisonFin) {
  e.phase = 'fin'; e.gagnant = gagnant; e.fin = raison; e.scene = null; e.sol = null; e.replace = null; e.choix = null; repos(e);
  ev.push({ type: 'fin', qui: gagnant, texte: raison });
}
function marquer(e: EtatTapis, ev: Evenement[], qui: Qui, n: number, raison: string) {
  e.score[qui] += n; e.plusGrosse[qui] = Math.max(e.plusGrosse[qui], n); e.dernier = qui;
  ev.push({ type: 'points', qui, n, texte: raison }); eclat(ev, qui, 'or'); eclat(ev, autre(qui), 'rouge');
}
/** Après des points : la victoire par l'écart, ou le point en or. Rend vrai si le combat est fini. Au sol, le geste qui
 *  gagne se voit d'abord en entier (`verdict`, Corentin, 25/12/2026) : l'annonce vient après. */
function victoire(e: EtatTapis, ev: Evenement[]): boolean {
  if (e.phase !== 'sol' || !e.sol || e.temps <= 0 || !gagnee(e)) return conclure(e, ev);
  const m = e.sol.corps?.mouv; for (const l of e.l) l.geste = null;
  e.sol.danger = null; e.sol.fleches = undefined; e.sol.roule = 0;
  e.sol.verdict = POS.verdictS + (m ? m.duree - m.age : 0); return true;
}
/** Le score donne-t-il le combat ? */
const gagnee = (e: EtatTapis): boolean => (e.orPoint && e.score[0] !== e.score[1]) || Math.abs(e.score[0] - e.score[1]) >= ecartDe(e.mode);
/** Pendant que le geste qui gagne se finit : plus personne ne peut rien faire. */
function pasVerdict(e: EtatTapis, dt: number, ev: Evenement[]) {
  const s = e.sol!, c = corpsDuSol(e);
  s.age += dt; s.verdict! -= dt;
  const leve = avancerMouvement(c, dt) === 'lever';
  if (!leve && c.mouv?.type !== 'lever') [e.l[0].pos, e.l[1].pos] = placesSol({ dessus: s.dessus, ...c });
  if (leve || s.verdict! <= 1e-9) { delete s.verdict; conclure(e, ev); }
}
function conclure(e: EtatTapis, ev: Evenement[]): boolean {
  if (!gagnee(e)) return false;
  const ecart = e.score[0] - e.score[1];
  finir(e, ev, ecart > 0 ? 0 : 1, Math.abs(ecart) >= ecartDe(e.mode) ? 'ecart' : 'or'); return true;
}
/** Le chrono s'arrête : les deux reviennent au centre en marchant (chacun vers la marque de son côté), puis l'arbitre fait signe. */
function replacer(e: EtatTapis, ev: Evenement[], duSol = false, sol: Qui | null = null, reprise?: Reprise) {
  // Folkstyle, reprise au sol : les deux se rejoignent au centre, dans la position de l'arbitre.
  const marques: [Point, Point] = sol === null ? MARQUES() : [{ x: -0.45, z: 0 }, { x: 0.45, z: 0 }];
  ecarter(e, [true, true], duSol ? POS.ecartLeverM : undefined); // ils se relèvent face à face, pas l'un dans l'autre
  const inverse = e.l[0].pos.x > e.l[1].pos.x, surLeDos = e.sol?.corps?.pos === 'dos' || (e.scene?.suite.type === 'sol' && !!e.scene.suite.dos), leve = duSol ? (surLeDos ? C.replacement.leverDosS : C.replacement.leverS) : 0;
  e.phase = 'replace'; e.scene = null; e.sol = null; e.choix = null; delete e.accroche; repos(e);
  e.replace = { cibles: inverse ? [marques[1], marques[0]] : marques, attente: duSol ? leve : C.replacement.attenteS, ...(duSol ? { leve } : {}), signal: C.replacement.signalS, arrives: false, sol, ...(reprise ? { reprise } : {}) };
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
function ecarter(e: EtatTapis, avance: [boolean, boolean], minM: number = C.distance.minM) {
  const d = distance(e); if (d >= minM) return;
  const cap = d > 1e-3 ? capVers(e, 0) : Math.PI / 2, manque = minM - d, sx = Math.sin(cap), sz = Math.cos(cap);
  const a = avance[0] === avance[1] ? manque / 2 : avance[0] ? manque : 0, b = manque - a;
  e.l[0].pos = { x: e.l[0].pos.x - sx * a, z: e.l[0].pos.z - sz * a }; e.l[1].pos = { x: e.l[1].pos.x + sx * b, z: e.l[1].pos.z + sz * b };
}
function lancerScene(e: EtatTapis, ev: Evenement[], s: Omit<Scene, 'age' | 'duree' | 'milieu' | 'cap' | 'de' | 'jusqua'> & { de?: number; jusqua?: number }) {
  const a = e.l[s.meneur].pos, d = e.l[autre(s.meneur)].pos, de = s.de ?? 0, jusqua = s.jusqua ?? dureeClip(s.action, s.version);
  // Le ralenti sur la chute : seulement pour les grosses prises (4 points, contre, Grande Prise).
  const lent = !!s.points && niveauEffet(s.points.n, s.points.raison) >= C.ralenti.niveauMin;
  // La scène est posée sur le défenseur, dans l'axe réel des deux : il reste exactement à sa place, et l'attaquant, arrivé à la bonne
  // distance pendant son élan, aussi (pas de saut au départ de la prise).
  const [ba, bd] = bassinsClip(s.action, s.version, de), m0 = { x: (ba.x + bd.x) / 2, z: (ba.z + bd.z) / 2 };
  const cap = Math.atan2(d.x - a.x, d.z - a.z) - Math.atan2(bd.x - ba.x, bd.z - ba.z), ecartDef = tourner({ x: bd.x - m0.x, z: bd.z - m0.z }, cap);
  e.scene = { ...s, lent, de, jusqua, age: 0, duree: dureeScene(s.action, s.version, de, jusqua, lent), milieu: { x: d.x - ecartDef.x, z: d.z - ecartDef.z }, cap };
  // Un passage derrière se compte quand il est fini (il contrôle), pas à l'écrasement.
  if (e.scene.points) e.scene.points.a = tempsReel(s.action, s.version, (s.version === 'ecrasee' ? null : chuteDe(s.action, s.version)) ?? de + (jusqua - de) * (s.version === 'ecrasee' ? C.passageA : 0.75), de, jusqua, lent);
  e.phase = 'scene'; repos(e);
  ev.push({ type: 'scene', texte: s.titre, qui: s.meneur, sous: s.version });
}
/** `j` est sorti du cercle rouge : 1 point pour l'autre. Folkstyle : un avertissement la première fois, puis 1 point (fuite du tapis). */
function siffler(e: EtatTapis, ev: Evenement[], j: Qui) {
  if (e.mode !== 'folk') return marquer(e, ev, autre(j), C.points.sortie, 'Sortie du tapis');
  if (++e.l[j].fuites === 1) { eclat(ev, j, 'rouge'); dire(ev, 'Fuite du tapis', 'Avertissement', tonDe(j, 'rouge', 'bleu'), j); }
  else marquer(e, ev, autre(j), FK.points.fuite, 'Fuite du tapis');
}
/** Un pied hors du cercle rouge : l'arbitre siffle, puis on revient au centre. */
function sortie(e: EtatTapis, ev: Evenement[], j: Qui) { siffler(e, ev, j); if (!victoire(e, ev)) replacer(e, ev); }
const dehors = (pos: Point): boolean => margeBord({ pos } as Lutteur) < 0;
/** Le bord pendant une prise lancée debout. Réussie ou contrée, elle est partie dans le cercle : elle va au bout, ses points comptent, puis
 *  on revient au centre (Corentin, 25/12/2026 ; avant : seulement si celui qui la subit avait déjà les pieds en l'air). Une attaque arrêtée
 *  (bloquée, écrasée) garde la règle du 24/12/2026 : 1 point pour celui qui est encore dans le cercle (les deux dehors en même temps :
 *  personne) ; un corps déjà penché ou couché finit sa chute. Une fois au sol, une sortie ne donne rien (`pasCorps`).
 *  Rend vrai si la scène s'arrête tout de suite. */
function bordScene(e: EtatTapis, h: Hasard, ev: Evenement[]): boolean {
  const s = e.scene!, chute = chuteDe(s.action, s.version);
  if (s.hors || s.age >= (s.points && s.version !== 'ecrasee' ? s.points.a : chute === null || s.suite.type === 'debout' ? s.duree : tempsReel(s.action, s.version, chute, s.de, s.jusqua, s.lent))) return false;
  const c = cheminScene(s), [a, b] = c.places.map(dehors);
  if (!a && !b) return false;
  s.hors = true;
  if (s.points && s.version !== 'ecrasee') return false;
  s.points = null;
  if (a !== b) siffler(e, ev, a ? 0 : 1); else dire(ev, 'Hors du tapis', 'Les deux sont sortis');
  if (!c.debout) return false;
  [e.l[0].pos, e.l[1].pos] = c.places;
  if (victoire(e, ev)) return true;
  if (e.temps <= 0) finDePeriode(e, ev, h, false); else replacer(e, ev); // le temps était déjà écoulé : la période se termine là
  return true;
}

/** Une attaque arrive au bout de son élan : dans le vide, réussie, bloquée, écrasée ou contrée. */
function resoudreAttaque(e: EtatTapis, ev: Evenement[], j: Qui, h: Hasard) {
  const a = e.l[j], o = autre(j), d = e.l[o], g = a.geste!, rx = e.mode === 'reflexe'; let A = ATT[g.id];
  a.geste = null; a.recharge = C.recharges.attaque;
  if (!g.acquis && distance(e) > distanceEntree(g.id) + C.entree.margeM) { perdre(a, C.equilibre.rateeVide); a.fige = C.recharges.vide; eclat(ev, j, 'rouge'); dire(ev, 'Dans le vide', '', tonDe(j, 'rouge', 'bleu'), j); return; }
  // `danse` : partie pendant sa provocation, elle passe à coup sûr même si la danse vient de finir.
  const chance = g.danse || g.acquis ? 1 : chanceAttaque(e, j, g.id), r = g.reaction, jambes = A.famille === 'jambes', contre = C.contres.includes(g.id), defenseAuto = rx && !g.danse && !g.acquis ? chanceDefenseAuto(e, o) : 0;
  // Sans défense à la main : l'attaque passe selon sa chance ; sinon le défenseur la bloque, l'écrase (jambes) ou la contre.
  const auto = (p: number): Version => {
    if (h() < p) return 'reussie';
    const x = h();
    return contre && x < C.auto.contre * (d.equilibre / C.equilibre.max) ? 'contree' : jambes && x < C.auto.contre + C.auto.ecrasee ? 'ecrasee' : 'bloquee';
  };
  let version: Version, parfait = false, sansPunir = false, sprawle = false; // `sprawle` : arrêtée par un sprawl, sans que le défenseur passe derrière
  if (g.grande || g.acquis) { version = 'reussie'; if (g.acquis && e.manuel[o]) dire(ev, 'Accroché', aLui(e, o, 'Dégage-toi dès qu’il te tient'), tonDe(o, 'rouge', 'bleu'), o); }
  else if (rx) {
    // Style Réflexe : l'attaque passe si l'autre ne l'a pas défendue. À la main : le bon bouton dans la fenêtre du signal (elle
    // rétrécit quand sa barre baisse). L'ordinateur : selon sa chance. Le défenseur lit pourquoi il a pris l'attaque.
    const fen = Math.min(1, fenetreDefense(e, o) / g.duree), bon = jambes ? 'sprawl' : 'post', nomBon = jambes ? 'Sprawl' : 'Contrôle nuque';
    const defendu = e.manuel[o] ? !!r && r.id === bon && r.part >= 1 - fen : h() < defenseAuto;
    // Une attaque aux jambes défendue s'arrête là, debout ; au Sprawl parfait (l'ordinateur : `auto.derriere`), le défenseur passe derrière.
    if (defendu) { parfait = e.manuel[o] && r!.part >= 1 - Math.min(1, (fenetreDefense(e, o) - (e.fenetrePlus?.[o] ?? 0)) / g.duree) * RX.parfait; /* le retard rendu à l'invité élargit sa fenêtre, pas le « parfait » */ version = jambes && (!e.solActif || parfait || (!e.manuel[o] && h() < RX.auto.derriere)) ? 'ecrasee' : 'bloquee'; sprawle = jambes && version === 'bloquee'; }
    else {
      version = 'reussie';
      if (e.manuel[o]) {
        if (r && r.id === bon) dire(ev, 'Trop tôt', aLui(e, o, `${nomBon} parti ${((1 - fen - r.part) * g.duree).toFixed(1).replace('.', ',')} s trop tôt`), tonDe(o, 'rouge', 'bleu'), o);
        else if (r) dire(ev, 'Mauvais bouton', aLui(e, o, jambes ? 'Contre les jambes : Sprawl' : 'Contre un hanché : Contrôle nuque'), tonDe(o, 'rouge', 'bleu'), o);
        else dire(ev, jambes ? 'Pas de sprawl' : 'Pas de contrôle nuque', aLui(e, o, `Touche ${nomBon} au signal « Maintenant »`), tonDe(o, 'rouge', 'bleu'), o);
      }
      // Sprawler sur un hanché : il est trop bas, le hanché ne part pas ; mais une fois sur deux l'attaquant passe dans son dos
      // (la ceinture arrière, 2 points). Sinon rien : bloqué, sans punir l'attaquant.
      if (!jambes && r?.id === 'sprawl' && r.part >= 1 - fen) { if (h() < RX.sprawlDos) { g.id = C.boutons.apresTirade; A = ATT[g.id]; } else { version = 'bloquee'; sansPunir = true; } }
    }
  }
  else if (!r) version = auto(chance);
  else if (jambes === (r.id === 'sprawl')) {
    // Le bon geste l'arrête à coup sûr ; au dernier moment, il marque : un contre, ou le passage derrière si la prise ne se contre pas.
    const or = r.part >= 1 - C.defense.orPart;
    version = or && contre ? 'contree' : or && jambes ? 'ecrasee' : 'bloquee'; sprawle = jambes && version === 'bloquee';
  }
  else if (jambes) version = h() < C.defense.postJambes ? 'bloquee' : auto(chance);
  else version = auto(chance + C.defense.sprawlProjection);
  let action = clipPour(g.id, version);
  let points: Scene['points'] = null, suite: Scene['suite'] = { type: 'debout' };
  if (version === 'reussie') {
    // Folkstyle : toute amenée vaut 3 points ; une projection sur le dos met tout de suite l'autre en danger.
    const folk = e.mode === 'folk', n = folk ? FK.points.amenee : g.grande ? C.points.grande : (rx ? RX.points[g.id] : undefined) ?? A.points;
    points = { qui: j, n, raison: g.grande ? 'Grande Prise' : rx && g.id === 'double-jambe' ? 'Sur le dos' : A.points >= 4 ? 'Projection' : 'Amenée au sol', a: 0, faits: false };
    // À 4 points (ou plus), il finit sur le dos ; à 2 points, il tourne pendant la chute et finit à plat ventre (Corentin, 24/12/2026).
    const dos = g.grande || A.points >= 4 || (!folk && n >= 4);
    const bloque = rx && dos && e.solActif && d.equilibre < RX.bloqueDos; // sa barre est basse : bloqué en tombant, sinon il roule
    suite = { type: 'sol', dessus: j, ...((folk && dos) || bloque ? { danger: folk && g.grande ? FK.danger.grandeS : 0 } : {}), ...(dos ? { dos: rx && !bloque ? 'roule' : 'tenu' } : {}) };
    if (!dos) action = POS.ventre[g.id] ?? action;
    a.grande = g.grande ? 0 : Math.min(C.grande.max, a.grande + (jambes ? C.grande.amenee : C.grande.projection));
  } else if (version === 'contree') {
    points = { qui: o, n: e.mode === 'folk' ? FK.points.contre : C.points.contre, raison: 'Contre', a: 0, faits: false }; suite = { type: 'sol', dessus: o, dos: 'roule' };
    monter(d, C.grande.contre); perdre(a, C.equilibre.ecrasee);
  } else if (version === 'ecrasee') {
    // Passer derrière celui qu'on écrase est une amenée au sol : des points, comme les autres (Corentin, 25/12/2026). Sans le sol, rien.
    if (e.solActif) points = { qui: o, n: e.mode === 'folk' ? FK.points.passage : C.points.passage, raison: 'Passage derrière', a: 0, faits: false };
    suite = { type: 'sol', dessus: o }; monter(d, C.grande.ecrasee); perdre(a, C.equilibre.ecrasee); eclat(ev, o, 'bleu'); eclat(ev, j, 'rouge');
  } else { if (sprawle) monter(d, C.grande.ecrasee); perdre(a, sprawle ? C.equilibre.ecrasee : jambes ? C.equilibre.bloquee : C.equilibre.projectionBloquee); eclat(ev, o, 'bleu'); eclat(ev, j, 'rouge'); }
  d.ouvert = 0; d.ouvertPar = null; d.dos = false;
  // Style Réflexe : une attaque arrêtée se paie, l'attaquant reste ouvert ; une défense parfaite l'ouvre davantage.
  if (e.mode === 'reflexe' && (version === 'bloquee' || version === 'ecrasee') && !sansPunir) {
    a.ouvert = parfait ? RX.puni.parfaitS : RX.puni.ouvertS; a.ouvertPar = null; a.dos = false; a.fige = Math.max(a.fige, RX.puni.figeS); a.repli = RX.puni.repliS;
    if (parfait) { perdre(a, RX.puni.parfaitEquilibre); dire(ev, jambes ? 'Sprawl parfait' : 'Blocage parfait', vu(o, 'Il est grand ouvert : attaque !', ''), tonDe(o, 'or', 'bleu'), o); }
    else if (e.manuel[o] && r) dire(ev, 'Défendu', '', tonDe(o, 'or', 'bleu'), o);
  }
  if (!g.grande && A.famille === 'projection') a.rang++;
  const tient = g.tenait !== undefined && version === 'reussie'; // il tenait déjà la jambe : la prise continue de là
  lancerScene(e, ev, { action, version, meneur: j, titre: g.grande ? 'Grande Prise' : (rx ? RX.noms[g.id] : undefined) ?? A.nom, points, suite, de: (tient && tenueDe(g.id)?.suites[g.id].sceneS) || debutScene(g.id, action), ...(tient ? { tenue: true } : {}) });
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
  if (d > portee || (lui.geste && ATT[lui.geste.id]) || (id === 'feinte' && e.manuel[o]) || h() >= chancePreparer(e, j, id)) {
    if (id !== 'feinte') { perdre(l, C.equilibre.prepRatee); eclat(ev, j, 'rouge'); }
    return;
  }
  ouvrir(e, ev, j, id, C.equilibre[id]);
  if (id === 'feinte') return dire(ev, 'Feinte !', vu(j, 'Il a mordu : attaque !', 'Tu as mordu'), tonDe(j, 'or', 'rouge'), j);
  // La scène jouée : écrite dans la configuration (REGLES.combat3d.tapisLibre.preparer.<id>.scene).
  const S = C.preparer[id].scene;
  lancerScene(e, ev, { action: S.action, version: 'reussie', meneur: j, titre: id === 'snap' && e.mode === 'reflexe' ? RX.noms.snap : C.preparer[id].nom, points: null, suite: { type: 'debout' }, de: S.deS, jusqua: S.jusquaS });
}

/** Style Réflexe : un contrôle (jambe, nuque) arrive au bout de son élan. Au contact, il prend toujours, sauf si l'autre attaque : les deux
 *  sont accrochés (Corentin, 25/12/2026 ; avant : une chance sur deux ou trois, et l'autre tenu deux secondes). */
function resoudreControle(e: EtatTapis, ev: Evenement[], j: Qui, id: string) {
  const l = e.l[j], o = autre(j), lui = e.l[o], K = RX.controles[id], defendu = !!l.geste?.reaction || lui.geste?.id === 'sprawl' || lui.geste?.id === 'post', entre = (l.geste?.avance ?? 0) * (l.geste?.duree ?? 0);
  l.geste = null; l.recharge = C.recharges.defense;
  // (`entre` : le chemin fait en entrant dans les jambes ; il ne rallonge pas la portée.)
  if (distance(e) + entre > K.portee + 0.4 || (lui.geste && ATT[lui.geste.id])) {
    // Raté : il s'est découvert. Il reste ouvert et ne peut plus attaquer un moment.
    perdre(l, C.equilibre.prepRatee); l.ouvert = RX.puni.ouvertS * RX.puni.controleRate; l.ouvertPar = null; l.dos = false; l.repli = RX.puni.repliS * RX.puni.controleRate;
    eclat(ev, j, 'rouge'); dire(ev, 'Raté', '', tonDe(j, 'rouge', 'bleu'), j); return;
  }
  // En ligne, le retard du réseau est rendu à celui qui est tenu : l'autre attend d'autant avant d'attaquer.
  l.recharge += e.fenetrePlus?.[o] ?? 0;
  perdre(lui, K.equilibre); lui.ouvert = K.tenuS; lui.ouvertPar = id; lui.dos = false; lui.fige = 0; lui.recharge = 0; lui.geste = null;
  e.accroche = { qui: j, par: id, age: 0, effort: defendu ? 0 : null };
  monter(l, C.grande.preparer); eclat(ev, j, 'or'); eclat(ev, o, 'rouge');
  dire(ev, K.nom, vu(j, K.contre ? 'Tu le tiens : Hanché !' : 'Tu tiens sa jambe : Single leg !', 'Il te tient : dégage-toi'), tonDe(j, 'or', 'rouge'), j);
}
/** L'accrochage s'arrête : l'autre s'est dégagé, ou personne n'a rien fait. Les deux s'écartent d'un pas, sans sortir du tapis. */
function lacher(e: EtatTapis, ev: Evenement[], degage: boolean) {
  const { qui: j } = e.accroche!, o = autre(j), l = e.l[j], lui = e.l[o]; delete e.accroche;
  lui.ouvert = 0; lui.ouvertPar = null; l.recharge = lui.recharge = C.recharges.defense;
  for (const k of [j, o]) {
    const cap = capVers(e, k), p = e.l[k].pos, q = { x: p.x - Math.sin(cap) * RX.accroche.ecarteM, z: p.z - Math.cos(cap) * RX.accroche.ecarteM };
    if (margeBord({ pos: q } as Lutteur) > 0.1) e.l[k].pos = q;
  }
  if (degage) { l.repli = RX.accroche.repliS; l.ouvert = RX.accroche.ouvertS; l.ouvertPar = null; l.dos = false; eclat(ev, o, 'bleu'); dire(ev, 'Dégagé !', '', tonDe(o, 'or', 'bleu'), o); } else dire(ev, 'Lâché', '');
}
/** Accrochés : la jambe tenue, celui qui tient emmène les deux ; à la nuque, les deux poussent, et le plus endurant pousse plus fort. */
function pasAccroche(e: EtatTapis, ev: Evenement[], dt: number, cmds: readonly [Commande, Commande]) {
  const a = e.accroche!, j = a.qui, o = autre(j), K = RX.controles[a.par], X = RX.accroche, lui = e.l[o];
  a.age += dt; if (a.effort !== null) a.effort += dt;
  // Dès qu'il se dégage, il retrouve sa défense entière : la prise se défend comme d'habitude.
  lui.ouvert = a.effort === null ? K.tenuS : 0; lui.ouvertPar = a.effort === null ? a.par : null;
  if (a.effort !== null && a.effort >= X.effortS) return lacher(e, ev, true);
  if (a.age >= X.dureeS) return lacher(e, ev, false);
  let x = 0, z = 0;
  for (const k of [j, o]) {
    const c = cmds[k], n = Math.max(1, Math.hypot(c.x, c.z)), ecart = (e.l[k].endurance - e.l[autre(k)].endurance) / C.endurance.max;
    const force = K.contre ? borne(0.5 + ecart * X.parEndurance, X.forceMin, 1) : k === j ? 1 : 0;
    x += (c.x / n) * force; z += (c.z / n) * force;
    e.l[k].endurance = Math.max(0, e.l[k].endurance - (force ? Math.min(1, Math.hypot(c.x, c.z)) * X.coutParS * dt : 0));
  }
  const v = Math.hypot(x, z), caps = [capVers(e, 0), capVers(e, 1)], serre = borne(distance(e) - K.tientM, -X.serreMS * dt, X.serreMS * dt) / 2;
  for (const k of [0, 1] as Qui[]) {
    const l = e.l[k], s = Math.sin(caps[k]), c = Math.cos(caps[k]);
    l.pos = { x: l.pos.x + x * X.vitesseMS * dt + s * serre, z: l.pos.z + z * X.vitesseMS * dt + c * serre };
    l.allure = v < 0.05 ? 0 : Math.min(1, v) * X.allure; l.vers = v < 0.05 ? 0 : (x * s + z * c) * X.allure;
  }
}
/** Style Réflexe : pourquoi ce geste ne part pas (rien à dire s'il est seulement occupé). */
export function pourquoiPas(e: EtatTapis, j: Qui, id: string): { titre: string; conseil: string } | null {
  if (e.phase !== 'debout' || !libre(e.l[j])) return null;
  if (e.accroche?.qui === j) return ATT[id] ? null : { titre: 'Tu le tiens', conseil: RX.controles[e.accroche.par].contre ? 'Lance ton Hanché' : 'Single leg, ou emmène-le dehors' };
  if (e.accroche) return e.accroche.effort === null ? { titre: 'Il te tient', conseil: `Dégage-toi : ${RX.controles[e.accroche.par].parade === 'nuque' ? 'Contrôle nuque' : 'Sprawl'}` } : null;
  if (e.l[j].repli > 0) return null;
  const A = ATT[id], d = distance(e), loin = (conseil: string) => ({ titre: 'Trop loin', conseil }), K = RX.controles[id];
  if (K) return d > K.portee ? loin(id === 'controle-nuque' ? 'Viens au contact pour prendre sa nuque' : 'Approche-toi pour attraper sa jambe') : null;
  if (id === 'double-jambe') return d > RX.impactM ? loin('Approche-toi : ton impact n’arrive pas jusqu’à lui') : null;
  if (A) {
    if (d > A.portee[1]) return loin(A.famille === 'projection' ? 'Viens au contact, poitrine contre poitrine' : 'Approche-toi à longueur de bras');
    if (d < A.portee[0] - 0.25) return { titre: 'Trop près', conseil: 'Recule d’un pas' };
    if (A.famille === 'projection' && !hancheOuvert(e, j)) return { titre: 'Pas de contrôle', conseil: 'Prends d’abord sa nuque : Contrôle nuque' };
    return null;
  }
  if (id === 'snap' && d > C.boutons.contactM + 0.3) return loin('Sa tête est hors de portée : approche-toi');
  if (id === 'tirade' && d > C.boutons.presM + 0.3) return loin('Son bras est hors de portée : approche-toi');
  if (id === 'feinte' && d > C.boutons.feinteM) return loin('Il ne voit pas ta feinte : approche-toi');
  return null;
}
/** Un geste demandé debout. */
function demander(e: EtatTapis, ev: Evenement[], j: Qui, id: string) {
  // Une autre action pendant sa provocation : il l'interrompt (sans le gain de Grande Prise) et agit.
  if (e.l[j].geste?.id === 'provocation' && id !== 'provocation' && peutLancer(e, j, id)) { e.l[j].geste = null; const g = e.l[autre(j)].geste; if (g) delete g.danse; }
  const K = e.accroche, tenu = !!K && K.qui !== j;
  // Tenu à la nuque, il tente son Hanché sans avoir plus d'endurance que l'autre : ça échoue, et il se fatigue.
  if (tenu && ATT[id]?.famille === 'projection' && RX.controles[K.par].contre && libre(e.l[j]) && !peutContrer(e, j)) {
    payer(e.l[j], ATT[id].cout); perdre(e.l[j], C.equilibre.projectionBloquee); e.l[j].recharge = RX.accroche.echecS; eclat(ev, j, 'rouge');
    dire(ev, 'Contre raté', vu(j, 'Il a plus d’endurance que toi', 'Tu as plus d’endurance que lui'), tonDe(j, 'rouge', 'bleu'), j); return;
  }
  if (!peutLancer(e, j, id)) {
    // Style Réflexe : le jeu dit pourquoi le geste ne part pas.
    const p = e.mode === 'reflexe' && e.erreur[j] <= 0 ? pourquoiPas(e, j, id) : null;
    if (p) { e.erreur[j] = RX.erreurS; ev.push({ type: 'erreur', qui: j, texte: p.titre, sous: p.conseil }); }
    return;
  }
  const l = e.l[j], o = autre(j), lui = e.l[o], A = ATT[id];
  // Accroché, il se dégage : un court effort, pendant lequel l'autre peut encore attaquer, mais plus à coup sûr.
  if (tenu && !A) { payer(l, C.couts[id as Defense]); K.effort = Math.min(RX.accroche.effortS * 0.6, e.fenetrePlus?.[j] ?? 0); eclat(ev, j, 'bleu'); return; }
  const acquis = suiteAcquise(e, j, id), tenait = K && !tenu && RX.controles[K.par].tenue?.suites[id] ? RX.controles[K.par].tenue : undefined, tenaitA = tenait ? montee(tenait, K!.age) : 0;
  if (K && A) { delete e.accroche; if (tenu) { l.ouvert = 0; l.ouvertPar = null; dire(ev, 'Contre !', '', tonDe(j, 'or', 'rouge'), j); } }
  const neuf = (duree: number, grande = false): Geste => ({ id, age: 0, duree, reaction: null, grande });
  if (A) {
    const grande = A.famille === 'projection' && grandePrete(l);
    l.geste = neuf(A.elanS * e.elan[j] * (e.mode === 'reflexe' && !acquis ? RX.elan : 1), grande); if (acquis) l.geste.acquis = true; if (tenait) l.geste.tenait = tenaitA; payer(l, A.cout);
    // Il fonce vers l'autre pendant son élan, pour arriver là où la scène filmée commence.
    l.geste.avance = borne((distance(e) - (tenait?.suites[id].sceneS ? RX.controles[K!.par].tientM : distanceEntree(id))) / l.geste.duree, -C.entree.vitesseMS, C.entree.vitesseMS); l.calme = 0; l.averti = false; l.feinteS = Infinity;
    if (lui.geste?.id === 'provocation') l.geste.danse = true;
    return;
  }
  // La Provocation : il joue sa célébration, sans défense.
  if (id === 'provocation') { l.geste = neuf(RX.provocation.dureeS); l.provoc = RX.provocation.rechargeS; if (lui.geste && ATT[lui.geste.id]) lui.geste.danse = true; dire(ev, 'Provocation', '', tonDe(j, 'or', 'bleu'), j); return; }
  if (RX.controles[id]) { const K = RX.controles[id]; l.geste = neuf(K.elanS * e.elan[j]); payer(l, K.cout);
    // La jambe : il entre dans les jambes comme pour sa prise, et arrive sur lui.
    if (K.tenue) l.geste.avance = borne((distance(e) - distanceEntree(K.suite)) / l.geste.duree, 0, C.entree.vitesseMS);
    l.calme = Math.max(0, l.calme - C.passivite.preparerS); return; }
  if (estPreparation(id)) { l.geste = neuf(C.preparer[id].elanS * e.elan[j]); payer(l, C.preparer[id].cout); l.calme = Math.max(0, l.calme - C.passivite.preparerS); return; }
  // La défense à la main (expert) : sprawl ou bloquer.
  const D = id as Defense;
  payer(l, C.couts[D]); l.geste = neuf(D === 'sprawl' ? C.defense.sprawlS : C.defense.postS);
  const sien = lui.geste;
  // Il attaque : la défense est notée, l'issue se décide au bout de son élan (une Grande Prise ne se défend pas).
  if (sien && ATT[sien.id]) { if (!sien.reaction) sien.reaction = { id: D, part: sien.age / sien.duree }; return; }
  // Il vient l'accrocher : la défense est notée, l'effort commencera dès qu'il sera tenu.
  if (sien && RX.controles[sien.id]) { sien.reaction ??= { id: D, part: sien.age / sien.duree }; return; }
  // Il feintait : on a mordu, à coup sûr.
  if (sien?.id === 'feinte' || (e.mode === 'reflexe' && sien?.id === 'snap' && D === 'sprawl') || lui.feinteS < C.defense.mordS) {
    const duree = l.geste.duree; lui.feinteS = Infinity; if (sien) { lui.geste = null; lui.recharge = C.recharges.defense; }
    // Un sprawl sur une feinte : les hanches sont parties en arrière, l'autre peut passer dans le dos (ceinture arrière).
    ouvrir(e, ev, o, 'feinte', C.equilibre.mordu, D === 'sprawl'); l.fige = C.defense.figeS + duree; l.geste = neuf(duree);
    dire(ev, 'Feinte !', vu(j, 'Tu as mordu', 'Il a mordu : attaque !'), tonDe(j, 'rouge', 'or'), o); return;
  }
  // À vide. Le sprawl déséquilibre ; bloquer, de près, repousse l'autre (un pied dehors : 1 point).
  if (D === 'sprawl') { perdre(l, C.equilibre.sprawlVide); return; }
  perdre(l, C.equilibre.postVide);
  if (distance(e) <= C.post.portee && (!lui.geste || lui.geste.id === 'provocation')) { // danser ne protège pas de la poussée
    const cap = capVers(e, j); lui.pos = { x: lui.pos.x + Math.sin(cap) * C.recul.postM, z: lui.pos.z + Math.cos(cap) * C.recul.postM }; perdre(lui, C.equilibre.pousse);
    if (margeBord(lui) < 0) sortie(e, ev, o);
  }
}

/** Qui passe d'abord à ce pas de calcul : chacun son tour (un pas sur deux). Avant le 25/12/2026, le lutteur 0, donc l'hôte en ligne,
 *  gagnait toutes les égalités. */
const ordre = (e: EtatTapis): Qui[] => (Math.round(e.temps * 60) & 1 ? [1, 0] : [0, 1]);
/** À égalité parfaite : le plus frais ; aussi frais l'un que l'autre : le dernier qui a marqué, sinon au hasard. */
const auSouffle = (e: EtatTapis, h: Hasard): Qui => { const d = e.l[0].endurance - e.l[1].endurance; return Math.abs(d) > 1e-9 ? (d > 0 ? 0 : 1) : e.dernier ?? (h() < 0.5 ? 0 : 1); };
function pasDebout(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const Q = ordre(e);
  for (const j of Q) {
    const l = e.l[j];
    l.recharge = Math.max(0, l.recharge - dt); l.fige = Math.max(0, l.fige - dt); l.feinteS += dt; e.erreur[j] = Math.max(0, e.erreur[j] - dt); l.repli = Math.max(0, l.repli - dt); l.provoc = Math.max(0, l.provoc - dt);
    if (l.ouvert > 0) { l.ouvert = Math.max(0, l.ouvert - dt); if (l.ouvert <= 0) { l.ouvertPar = null; l.dos = false; } }
    if (!l.geste && !estTenu(e, j)) l.equilibre = Math.min(C.equilibre.max, l.equilibre + C.equilibre.remonteParS * dt);
  }
  for (const j of Q) { const g = cmds[j].geste; if (g && e.phase === 'debout') demander(e, ev, j, g); }
  if (e.phase !== 'debout') return;
  const colles = !!e.accroche; if (colles) pasAccroche(e, ev, dt, cmds);
  const caps = [capVers(e, 0), capVers(e, 1)], loin = distance(e) > C.passivite.loinM;
  // Les pas : pas pendant un geste. On ne se traverse pas ; un pied hors du cercle rouge donne 1 point à l'autre.
  for (const j of Q) {
    const l = e.l[j], c = cmds[j], n = Math.hypot(c.x, c.z);
    if (colles) continue; // accrochés : ils bougent ensemble (`pasAccroche`)
    l.allure = 0; l.vers = 0;
    if (l.geste || l.fige > 0 || estTenu(e, j) || n < 0.05) { l.endurance = Math.min(C.endurance.max, l.endurance + (l.geste ? 0 : C.endurance.remonteParS * dt)); continue; }
    const k = Math.min(1, n), v = C.vitesseMS * effet(l) * k * dt;
    l.pos = { x: l.pos.x + (c.x / n) * v, z: l.pos.z + (c.z / n) * v }; l.allure = k;
    l.vers = ((c.x / n) * Math.sin(caps[j]) + (c.z / n) * Math.cos(caps[j])) * k;
    l.endurance = borne(l.endurance + (C.endurance.remonteParS * (1 - k) - C.endurance.bougerParS * k) * dt, 0, C.endurance.max);
  }
  // Celui qui avance sur l'autre est arrêté : on ne pousse pas quelqu'un en marchant.
  if (!colles) ecarter(e, [e.l[0].vers > 0.05, e.l[1].vers > 0.05]);
  const hors = Q.filter((j) => margeBord(e.l[j]) < 0);
  if (hors.length === 2) { dire(ev, 'Hors du tapis', 'Les deux sont sortis'); return replacer(e, ev); }
  if (hors.length) { sortie(e, ev, hors[0]); return; }
  // Les gestes avancent ; au bout de l'élan, ils se décident. Une scène lancée arrête tout le reste.
  for (const j of Q) {
    const l = e.l[j], g = l.geste;
    if (!g || e.phase !== 'debout') continue;
    if (g.avance) { const cap = capVers(e, j), pas = g.avance * Math.min(dt, g.duree - g.age); l.pos = { x: l.pos.x + Math.sin(cap) * pas, z: l.pos.z + Math.cos(cap) * pas }; }
    g.age += dt;
    if (g.age < g.duree) continue;
    if (ATT[g.id]) resoudreAttaque(e, ev, j, h);
    else if (RX.controles[g.id]) resoudreControle(e, ev, j, g.id);
    else if (estPreparation(g.id)) resoudrePreparer(e, ev, j, g.id, h);
    else if (g.id === 'provocation') { l.geste = null; l.recharge = C.recharges.defense; monter(l, RX.provocation.grande); eclat(ev, j, 'or'); }
    else { l.geste = null; l.recharge = C.recharges.defense; }
  }
  if (e.phase !== 'debout') return;
  // La passivité : un avertissement, puis 1 point pour l'autre. Celui qui recule est compté plus vite (fuite) ; celui qui court
  // après un fuyard n'est pas compté.
  for (const j of Q) {
    const l = e.l[j];
    if (estTenu(e, j)) continue; // tenu, il ne peut pas attaquer : son temps ne compte pas
    l.calme += dt * (l.vers < -0.3 ? C.passivite.fuite : l.vers > 0.3 && loin ? 0 : 1);
    if (!l.averti && l.calme >= C.passivite.avertiS) { l.averti = true; dire(ev, 'Passivité', vu(j, 'Attaque !', 'Il doit attaquer'), tonDe(j, 'rouge', 'bleu'), j); }
    else if (l.averti && l.calme >= C.passivite.avertiS + C.passivite.pointS) { l.passivites++; l.calme = C.passivite.avertiS - C.passivite.recidiveS / l.passivites; l.averti = false; marquer(e, ev, autre(j), C.points.passivite, 'Passivité'); if (victoire(e, ev)) return; }
  }
}

function pasScene(e: EtatTapis, dt: number, h: Hasard, ev: Evenement[]) {
  const s = e.scene!;
  s.age += dt;
  if (bordScene(e, h, ev)) return;
  if (s.points && !s.points.faits && s.age >= s.points.a) { s.points.faits = true; marquer(e, ev, s.points.qui, s.points.n, s.points.raison); }
  if (s.age < s.duree) return;
  if (s.points && !s.points.faits) { s.points.faits = true; marquer(e, ev, s.points.qui, s.points.n, s.points.raison); }
  const [a, b] = placesScene(s, s.duree);
  if (victoire(e, ev)) return;
  e.l[0].pos = a; e.l[1].pos = b;
  // Le temps est écoulé : la scène est allée au bout, la période se termine.
  if (e.temps <= 0) return finDePeriode(e, ev, h, s.suite.type === 'sol');
  if (s.hors) {
    if (s.points && s.suite.type === 'sol') return sortieAuSol(e, ev, s.suite.dessus, 'La prise compte, retour au centre');
    if (s.points) dire(ev, 'Hors du tapis', 'La prise compte, retour au centre');
    return replacer(e, ev, s.suite.type === 'sol');
  }
  // Le sol en option (style Réflexe) : après des points, on revient au centre ; sinon on reprend debout, là où l'on est.
  if (s.suite.type === 'sol' && !e.solActif) { if (s.points) replacer(e, ev, true); else debout(e, ev); return; }
  if (s.suite.type === 'sol') {
    const danger = s.suite.danger ?? null, { dessus, dos } = s.suite;
    if (e.l.some((l) => dehors(l.pos))) return sortieAuSol(e, ev, dessus);
    e.phase = 'sol'; e.sol = solNeuf(dessus, h, danger);
    // Celui du dessous reste où il est tombé ; l'autre s'installe : en travers s'il est sur le dos, à côté s'il est à plat ventre.
    e.sol.corps = { pos: dos ? 'dos' : 'ventre', place: placeApresScene(s, dessus, [a, b]), mouv: null };
    if (dos === 'roule') mouvoir(e.sol.corps, 'sortie');
    e.scene = null;
    for (const l of e.l) { l.recharge = POS.installeS; l.feinteS = Infinity; l.ouvert = 0; l.ouvertPar = null; l.dos = false; }
    if (dos === 'tenu' && danger === null) dire(ev, 'Sur le dos !', vu(dessus, 'Plaque-le !', 'Sors de là !'), tonDe(dessus, 'or', 'rouge'), dessus);
    else if (danger !== null && e.mode === 'reflexe') dire(ev, 'Sur le dos !', vu(dessus, 'Tiens-le : suis ta flèche', 'Le pont : suis ta flèche'), tonDe(dessus, 'or', 'rouge'), dessus);
    else if (danger !== null) dire(ev, 'En danger !', vu(s.suite.dessus, 'Tu le tiens sur le dos', 'Dégage-toi !'), tonDe(s.suite.dessus, 'or', 'rouge'), s.suite.dessus);
    else if (e.mode === 'folk') dire(ev, 'Au sol', vu(s.suite.dessus, 'Bascule-le !', 'Échappe-toi !'), tonDe(s.suite.dessus, 'or', 'bleu'), s.suite.dessus);
    else dire(ev, 'Au sol', vu(s.suite.dessus, 'Ceinture-le !', 'Relève-toi !'), tonDe(s.suite.dessus, 'or', 'bleu'), s.suite.dessus);
  } else debout(e, ev);
}

/** Sortis du cercle au sol : on revient au centre. Folkstyle : la même position au sol, et le travail reprend où il en était (Corentin,
 *  25/12/2026) ; lutte libre et Olympique : debout. */
function sortieAuSol(e: EtatTapis, ev: Evenement[], dessus: Qui, texte?: string, reprise?: Reprise) {
  const folk = e.mode === 'folk';
  dire(ev, 'Hors du tapis', texte ?? (folk ? 'On reprend au sol, au centre' : 'On reprend debout, au centre'));
  replacer(e, ev, true, folk ? dessus : null, folk ? reprise : undefined);
}
/** Où sont les corps au sol. Sans scène avant (position de l'arbitre, essai du glossaire) : côte à côte, comme ils sont. */
function corpsDuSol(e: EtatTapis): CorpsSol {
  const s = e.sol!;
  return (s.corps ??= { pos: s.depart ? 'quatre' : 'ventre', place: placeDepuis([e.l[0].pos, e.l[1].pos], s.dessus, capVers(e, autre(s.dessus)) + Math.PI / 2), mouv: null });
}
/** Au sol, les corps bougent avec leurs passages. Rend vrai si le travail au sol est fini : ils sont debout, ou l'un est sorti du cercle
 *  (pas de point au sol : retour au centre, `sortieAuSol` ; un passage en cours va au bout). */
function pasCorps(e: EtatTapis, dt: number, ev: Evenement[]): boolean {
  const s = e.sol!, c = corpsDuSol(e);
  if (avancerMouvement(c, dt) === 'lever') { debout(e, ev); return true; }
  if (c.mouv?.type === 'lever') return false;
  [e.l[0].pos, e.l[1].pos] = placesSol({ dessus: s.dessus, ...c });
  if (c.mouv || !e.l.some((l) => dehors(l.pos))) return false;
  // Folkstyle : les secondes de mise en danger déjà tenues comptent (elles étaient perdues jusqu'au 25/12/2026).
  const n = e.mode === 'folk' ? pointsDanger(s.danger ?? 0) : 0;
  if (n) { marquer(e, ev, s.dessus, n, 'Mise en danger'); if (victoire(e, ev)) return true; }
  sortieAuSol(e, ev, s.dessus, undefined, { sous: s.age - s.depuis, dangers: s.dangers + (s.danger !== null ? 1 : 0), calme: s.danger !== null ? 0 : s.calme, averti: s.danger === null && s.averti }); return true;
}
/** Ils se relèvent là où ils sont : personne ne peut rien lancer, puis on reprend debout. */
function seLever(e: EtatTapis) { ecarter(e, [true, true], C.solPositions.ecartLeverM); e.sol!.roule = mouvoir(corpsDuSol(e), 'lever'); }

/** Le tombé : celui du dessous est tenu sur le dos (à plat ventre, l'autre le bascule d'abord), l'arbitre compte, puis le combat finit. */
function tomber(e: EtatTapis, ev: Evenement[]) {
  const s = e.sol!, c = corpsDuSol(e), j = s.dessus;
  dire(ev, 'Tombé !', '', tonDe(j, 'or', 'rouge'), j);
  for (const l of e.l) l.geste = null;
  s.danger = null; s.fleches = undefined; s.roule = 0;
  s.tombe = POS.tombeS + (positionAVenir(c) === 'dos' ? (c.mouv ? c.mouv.duree - c.mouv.age : 0) : mouvoir(c, 'basculer'));
}
/** Pendant la tenue du tombé : plus personne ne peut rien faire. */
function pasTombe(e: EtatTapis, dt: number, ev: Evenement[]) {
  const s = e.sol!, c = corpsDuSol(e);
  s.age += dt; s.tombe! -= dt; avancerMouvement(c, dt); [e.l[0].pos, e.l[1].pos] = placesSol({ dessus: s.dessus, ...c });
  if (s.tombe! <= 1e-9) finir(e, ev, s.dessus, 'tombe');
}

/** Folkstyle : la mise en danger se termine (il s'est dégagé, ou elle est allée au bout). Rend vrai si le combat est fini. */
function finDanger(e: EtatTapis, ev: Evenement[], h: Hasard, auBout: boolean): boolean {
  const s = e.sol!, dessous = autre(s.dessus), n = pointsDanger(s.danger ?? 0);
  s.danger = null; s.dangers++; s.calme = 0; s.averti = false; e.l[s.dessus].recharge = 0.8;
  if (n) { marquer(e, ev, s.dessus, n, 'Mise en danger'); monter(e.l[s.dessus], C.grande.retournement); if (victoire(e, ev)) return true; }
  if (auBout && zoneEndurance(e.l[dessous].endurance) === 'rouge' && h() < FK.danger.tombe) { tomber(e, ev); return true; }
  if (corpsDuSol(e).pos === 'dos' || s.corps!.mouv?.type === 'basculer') mouvoir(s.corps!, 'sortie'); // il revient à plat ventre
  if (!auBout) { eclat(ev, dessous, 'bleu'); dire(ev, 'Dégagé !', '', tonDe(dessous, 'or', 'bleu'), dessous); }
  return false;
}
/** Le sol du Folkstyle : on ne relève pas les lutteurs. Celui du dessus accumule du temps de contrôle et met l'autre en danger
 *  (2, 3, 4 points selon le temps tenu) ; celui du dessous s'échappe (1 point) ou renverse (2 points, au cœur de sa zone). */
function pasSolFolk(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const s = e.sol!, K = C.sol;
  s.age += dt; if (s.corps?.mouv?.type !== 'lever') e.controle[s.dessus] += dt; // celui qui se relève n'est plus contrôlé
  if (pasCorps(e, dt, ev)) return;
  for (const l of e.l) { l.recharge = Math.max(0, l.recharge - dt); l.endurance = Math.min(C.endurance.max, l.endurance + (C.endurance.remonteParS / 2) * dt); l.equilibre = Math.min(C.equilibre.max, l.equilibre + (C.equilibre.remonteParS / 2) * dt); }
  if (s.roule > 0) { s.roule -= dt; return; }
  if (s.danger !== null) { s.danger += dt; if (s.danger >= FK.danger.secondesS.at(-1)! && finDanger(e, ev, h, true)) return; }
  for (const j of ordre(e)) {
    if (cmds[j].geste !== 'sol' || !peutLancer(e, j, 'sol') || e.phase !== 'sol') continue;
    const l = e.l[j], o = autre(j), touche = cmds[j].vise ? cmds[j].vise !== 'hors' : dansLaZone(e, j), coeur = touche && (cmds[j].vise ? cmds[j].vise === 'coeur' : dansLeCoeur(e, j));
    payer(l, C.couts.sol); s.centres[j] = 0.15 + 0.7 * h();
    if (s.dessus === j) s.calme = 0, s.averti = false; // il a tenté quelque chose
    if (!touche) { l.recharge = K.rateS; eclat(ev, j, 'rouge'); dire(ev, 'Raté', '', tonDe(j, 'rouge', 'bleu'), j); continue; }
    // Dessus : au cœur de sa zone il le renverse sur le dos (mise en danger, tombé possible) ; ailleurs dans sa zone il le ceinture,
    // roule avec lui et revient à la position de départ.
    if (s.dessus === j && !coeur) {
      s.dangers++; monter(l, C.grande.retournement); marquer(e, ev, j, FK.points.ceinture, 'Ceinture');
      s.roule = mouvoir(corpsDuSol(e), 'ceinture') + POS.suiteS; if (victoire(e, ev)) return; return;
    }
    if (s.dessus === j) { s.danger = 0; mouvoir(corpsDuSol(e), 'basculer'); eclat(ev, j, 'or'); eclat(ev, o, 'rouge'); dire(ev, 'En danger !', vu(j, 'Tu le tiens sur le dos', 'Dégage-toi !'), tonDe(j, 'or', 'rouge'), j); continue; }
    if (s.danger !== null) { if (finDanger(e, ev, h, false)) return; continue; }
    if (coeur) {
      // Le renversement : il passe dessus.
      marquer(e, ev, j, FK.points.renversement, 'Renversement');
      s.dessus = j; s.roule = mouvoir(corpsDuSol(e), 'switch') + POS.suiteS; if (victoire(e, ev)) return; s.depuis = s.age; s.dangers = 0; s.calme = 0; s.averti = false;
      return;
    }
    marquer(e, ev, j, FK.points.echappement, 'Échappement');
    perdre(e.l[o], C.equilibre.relever); seLever(e); victoire(e, ev); return;
  }
  // Celui du dessus doit travailler : sans rien tenter, un avertissement, puis 1 point pour l'autre.
  if (s.danger !== null) return;
  s.calme += dt;
  if (!s.averti && s.calme >= FK.solPassif.avertiS) { s.averti = true; dire(ev, 'Passivité', vu(s.dessus, 'Bascule-le !', 'Il doit travailler'), tonDe(s.dessus, 'rouge', 'bleu'), s.dessus); }
  else if (s.averti && s.calme >= FK.solPassif.avertiS + FK.solPassif.pointS) { s.calme = 0; s.averti = false; marquer(e, ev, autre(s.dessus), FK.points.passivite, 'Passivité'); victoire(e, ev); }
}

/** Met le combat au sol tout de suite, `dessus` dessus (l'essai d'une prise au sol, dans le glossaire). */
export function mettreAuSol(e: EtatTapis, dessus: Qui, h: Hasard): void {
  e.phase = 'sol'; e.scene = null; e.replace = null; e.choix = null; repos(e); e.sol = solNeuf(dessus, h, null, true);
  e.l[0].pos = { x: -0.45, z: 0 }; e.l[1].pos = { x: 0.45, z: 0 };
  for (const l of e.l) { l.recharge = 0.4; l.fige = 0; l.repli = 0; l.ouvert = 0; l.ouvertPar = null; l.dos = false; l.equilibre = C.equilibre.max; }
}
/** Une des quatre flèches du tapis, au hasard. */
const flecheAuHasard = (h: Hasard): Point => { const a = Math.floor(h() * 4) * (Math.PI / 2); return { x: Math.round(Math.sin(a)), z: Math.round(Math.cos(a)) }; };
/** Le joystick de ce lutteur vise-t-il sa flèche ? */
export const viseFleche = (c: Commande, f: Point): boolean => { const n = Math.hypot(c.x, c.z); return n > 0.3 && (c.x * f.x + c.z * f.z) / n >= SB.viseCos; };
/** Style Réflexe, le sol aux boutons : mêmes boutons que debout, même règle (une action passe si l'autre ne l'a pas défendue au signal). */
function pasSolReflexe(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  const s = e.sol!, Q = ordre(e);
  s.age += dt; s.sansAction = (s.sansAction ?? 0) + dt;
  if (pasCorps(e, dt, ev)) return;
  for (const j of Q) { const l = e.l[j]; l.recharge = Math.max(0, l.recharge - dt); l.fige = Math.max(0, l.fige - dt); l.repli = Math.max(0, l.repli - dt); e.erreur[j] = Math.max(0, e.erreur[j] - dt); if (l.ouvert > 0) l.ouvert = Math.max(0, l.ouvert - dt); l.feinteS += dt;
    l.endurance = Math.min(C.endurance.max, l.endurance + (C.endurance.remonteParS / 2) * dt); if (!l.geste) l.equilibre = Math.min(C.equilibre.max, l.equilibre + (C.equilibre.remonteParS / 2) * dt); }
  // Ils se relèvent, ou roulent ceinturés ; après `ceintureMax` ceintures, l'arbitre relève.
  if (s.roule > 0) { s.roule -= dt; if (s.roule <= 0 && s.retournements >= SB.ceintureMax && s.corps?.mouv?.type !== 'lever') { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); replacer(e, ev, true); } return; }
  // Sur le dos : le tombé se joue à la flèche.
  if (s.danger !== null) {
    const dessus = s.dessus, dessous = autre(dessus);
    s.danger += dt; s.flecheDans = (s.flecheDans ?? 0) - dt;
    if (!s.fleches || s.flecheDans <= 0) { s.fleches = [flecheAuHasard(h), flecheAuHasard(h)]; s.flecheDans = SB.flecheS; }
    s.tenu = (s.tenu ?? 0) + dt * (viseFleche(cmds[dessus], s.fleches[dessus]) ? 1 : SB.tenirSans);
    if (viseFleche(cmds[dessous], s.fleches[dessous])) s.pont = (s.pont ?? 0) + dt;
    if (s.pont! >= SB.pontS || s.danger >= SB.dangerMaxS) {
      const sorti = s.pont! >= SB.pontS; s.danger = null; s.fleches = undefined; s.tenu = 0; s.pont = 0; s.sansAction = 0; for (const l of e.l) l.recharge = 0.5;
      if (sorti) eclat(ev, dessous, 'bleu');
      if (sorti) dire(ev, 'Dégagé !', '', tonDe(dessous, 'or', 'bleu'), dessous); else dire(ev, 'Arrêtez !', 'L’arbitre arrête la mise en danger'); replacer(e, ev, true); return;
    }
    if (s.tenu >= SB.tombeS) tomber(e, ev);
    return;
  }
  // Les demandes : une attaque ou une préparation part avec son élan ; une défense est notée sur l'attaque en cours.
  for (const j of Q) {
    const id = cmds[j].geste, l = e.l[j], o = autre(j), lui = e.l[o];
    if (!id || e.phase !== 'sol' || !peutLancer(e, j, id)) continue;
    s.sansAction = 0;
    if (!DEFENSES_SOL.includes(id)) { l.geste = { id, age: 0, duree: SB.elanS[id] * e.elan[j] * RX.elan, reaction: null, grande: false }; payer(l, SB.cout[id]); continue; }
    l.geste = { id, age: 0, duree: SB.videS, reaction: null, grande: false };
    const sien = lui.geste;
    if (sien && PARADES_SOL[sien.id]) { if (!sien.reaction) sien.reaction = { id, part: sien.age / sien.duree }; continue; }
    // Il feintait : on a mordu.
    if (sien?.id === 'sol-feinte' || lui.feinteS < C.defense.mordS) { lui.geste = null; lui.feinteS = Infinity; perdre(l, SB.feinte.equilibre); l.ouvert = SB.feinte.ouvertS; l.ouvertPar = 'feinte'; l.fige = SB.videS; eclat(ev, o, 'or'); eclat(ev, j, 'rouge'); dire(ev, 'Feinte !', vu(j, 'Tu as mordu', 'Il a mordu : pars !'), tonDe(j, 'rouge', 'or'), o); continue; }
    perdre(l, SB.videEquilibre);
  }
  // Les gestes avancent ; au bout de l'élan, ils se décident.
  for (const j of Q) {
    const l = e.l[j], g = l.geste, o = autre(j), lui = e.l[o];
    if (!g || e.phase !== 'sol') continue;
    g.age += dt; if (g.age < g.duree) continue;
    l.geste = null; l.recharge = C.recharges.defense;
    if (DEFENSES_SOL.includes(g.id)) continue;
    if (g.id === 'sol-feinte') { l.feinteS = 0; continue; }
    if (g.id === 'sol-pression') {
      const p = borne((SB.pression.chance * effet(l) * e.atouts[j].attaque) / e.atouts[o].defense, 0.05, 0.95);
      if (h() < p) { perdre(lui, SB.pression.equilibre); lui.fige = Math.max(lui.fige, SB.pression.figeS); lui.geste = null; eclat(ev, j, 'or'); eclat(ev, o, 'rouge'); dire(ev, 'Pression', vu(j, 'Sa barre baisse : retourne-le !', 'Il t’écrase'), tonDe(j, 'or', 'rouge'), j); }
      else { eclat(ev, j, 'rouge'); dire(ev, 'Raté', '', tonDe(j, 'rouge', 'bleu'), j); }
      continue;
    }
    // Une attaque au sol : elle passe si l'autre ne l'a pas défendue (à la main : le bon bouton dans la fenêtre du signal).
    const P = PARADES_SOL[g.id], fen = Math.min(1, fenetreDefense(e, o) / g.duree), r = g.reaction, nom = SB.noms[g.id];
    const defendu = e.manuel[o] ? !!r && r.id === P.id && r.part >= 1 - fen : h() < chanceDefenseAuto(e, o);
    if (defendu) {
      l.ouvert = SB.puniS; l.ouvertPar = null; l.repli = SB.puniS; perdre(l, C.equilibre.bloquee); eclat(ev, o, 'bleu'); eclat(ev, j, 'rouge');
      dire(ev, SB.noms[P.id], vu(j, `Ton ${nom} est arrêté`, 'Défendu'), tonDe(o, 'or', 'bleu'), o); continue;
    }
    if (e.manuel[o]) dire(ev, r && r.id === P.id ? 'Trop tôt' : r ? 'Mauvais bouton' : `Pas de ${SB.noms[P.id].toLowerCase()}`, aLui(e, o, `Contre ${nom === 'Échapper' ? 'son Échappée' : nom === 'Switch' ? 'son Switch' : `sa ${nom}`} : ${SB.noms[P.id]} au signal`), tonDe(o, 'rouge', 'bleu'), o);
    lui.geste = null; lui.ouvert = 0; lui.ouvertPar = null;
    if (g.id === 'sol-echapper') { eclat(ev, j, 'or'); dire(ev, 'Échappé !', vu(j, 'Tu t’es relevé', 'Il s’est relevé'), tonDe(j, 'or', 'bleu'), j); perdre(lui, C.equilibre.relever); for (const x of e.l) x.geste = null; seLever(e); return; }
    if (g.id === 'sol-switch') { s.dessus = j; s.depuis = s.age; const tempsSwitch = mouvoir(corpsDuSol(e), 'switch'); for (const x of e.l) x.recharge = Math.max(x.recharge, tempsSwitch); marquer(e, ev, j, SB.points.switch, 'Switch'); if (victoire(e, ev)) return; continue; }
    // La Ceinture : il l'enserre, fait le pont et roule avec lui ; 2 points, et l'autre revient à plat ventre.
    if (g.id === 'sol-ceinture') {
      s.retournements++; s.sansAction = 0; marquer(e, ev, j, SB.points.ceinture, 'Ceinture'); monter(l, C.grande.retournement);
      s.roule = mouvoir(corpsDuSol(e), 'ceinture') + POS.suiteS; for (const x of e.l) x.geste = null; victoire(e, ev); return;
    }
    // La Bascule : sur le dos, 2 points, puis le tombé à la flèche.
    marquer(e, ev, j, SB.points.bascule, 'Bascule'); mouvoir(corpsDuSol(e), 'basculer'); if (victoire(e, ev)) return;
    s.danger = 0; s.tenu = 0; s.pont = 0; s.fleches = [flecheAuHasard(h), flecheAuHasard(h)]; s.flecheDans = SB.flecheS; for (const x of e.l) x.geste = null;
    dire(ev, 'Sur le dos !', vu(j, 'Tiens-le : suis ta flèche', 'Le pont : suis ta flèche'), tonDe(j, 'or', 'rouge'), j); return;
  }
  if (e.phase === 'sol' && s.sansAction >= SB.maxS) { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); replacer(e, ev, true); }
}

function pasSol(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard, ev: Evenement[]) {
  if (e.mode === 'folk') return pasSolFolk(e, dt, cmds, h, ev);
  if (e.mode === 'reflexe') return pasSolReflexe(e, dt, cmds, h, ev);
  const s = e.sol!, K = C.sol;
  s.age += dt;
  if (pasCorps(e, dt, ev)) return;
  for (const l of e.l) { l.recharge = Math.max(0, l.recharge - dt); l.endurance = Math.min(C.endurance.max, l.endurance + (C.endurance.remonteParS / 2) * dt); l.equilibre = Math.min(C.equilibre.max, l.equilibre + (C.equilibre.remonteParS / 2) * dt); }
  if (s.roule > 0) { s.roule -= dt; if (s.roule <= 0 && s.retournements >= K.retournementsMax) { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); replacer(e, ev, true); } return; }
  for (const j of ordre(e)) {
    if (cmds[j].geste !== 'sol' || !peutLancer(e, j, 'sol') || e.phase !== 'sol') continue;
    const l = e.l[j], o = autre(j), dessus = s.dessus === j, dos = positionAVenir(corpsDuSol(e)) === 'dos'; // ce que le bouton annonce
    const touche = cmds[j].vise ? cmds[j].vise !== 'hors' : dansLaZone(e, j), coeur = touche && (cmds[j].vise ? cmds[j].vise === 'coeur' : dansLeCoeur(e, j));
    payer(l, C.couts.sol); s.centres[j] = 0.15 + 0.7 * h(); // la zone change de place à chaque essai
    if (!touche) { l.recharge = K.rateS; eclat(ev, j, 'rouge'); dire(ev, 'Raté', '', tonDe(j, 'rouge', 'bleu'), j); continue; }
    if (dessus) {
      // À plat ventre : il le ceinture et roule avec lui. Sur le dos : il écrase son pont et le tient, les épaules vers le tapis.
      // Le plaquage ne rapporte rien (la projection a déjà compté) : il cherche le tombé, une fois ; sinon l'autre revient à plat ventre.
      monter(l, C.grande.retournement);
      if (dos) s.plaque = true; else { s.retournements++; marquer(e, ev, j, C.points.retournement, 'Ceinture'); }
      const tombe = !gagnee(e) && zoneEndurance(e.l[o].endurance) === 'rouge' && h() < K.tombe;
      if (dos || !tombe) l.recharge = s.roule = mouvoir(s.corps!, dos ? 'ecraser' : 'ceinture');
      if (!dos && victoire(e, ev)) return;
      if (tombe) return tomber(e, ev); // à plat ventre, il est basculé sur le dos au lieu de rouler
      if (dos) { eclat(ev, j, 'or'); eclat(ev, o, 'rouge'); dire(ev, 'Plaqué !', vu(j, 'Il résiste : pas de tombé', 'Tu résistes : pas de tombé'), tonDe(j, 'or', 'rouge'), j); }
      return;
    }
    eclat(ev, j, 'or');
    // Sur le dos : il sort de là en roulant à plat ventre, l'autre le suit et ça continue au sol ; au cœur de sa zone, il se relève d'un coup.
    if (dos && !(POS.sortieDirecte && coeur)) {
      s.roule = mouvoir(s.corps!, 'sortie') + POS.suiteS;
      dire(ev, 'Sorti !', vu(j, 'À plat ventre : relève-toi !', 'Il est à plat ventre : retourne-le !'), tonDe(j, 'or', 'bleu'), j); return;
    }
    dire(ev, 'Debout !', vu(j, 'Tu t’es relevé', 'Il s’est relevé'), tonDe(j, 'or', 'bleu'), j); perdre(e.l[o], C.equilibre.relever); seLever(e); return;
  }
  if (s.age >= K.maxS) { dire(ev, 'Debout !', 'L’arbitre relève les lutteurs'); return replacer(e, ev, true); }
  // Projeté sur le dos et pas plaqué à temps : il revient à plat ventre (même règle dans les trois styles ; Corentin, 25/12/2026).
  if (s.corps?.pos === 'dos' && !s.corps.mouv && (s.plaque || s.age >= POS.retourVentreS)) {
    const o = autre(s.dessus); s.roule = mouvoir(s.corps, 'sortie') + POS.suiteS;
    dire(ev, 'À plat ventre', vu(o, 'Relève-toi !', 'Il est revenu : ceinture-le !'), tonDe(o, 'or', 'bleu'), o);
  }
}

/** Le replacement : après un temps (se relever), chacun marche vers sa marque ; quand les deux y sont, l'arbitre fait signe ; puis on lutte. */
function pasReplace(e: EtatTapis, dt: number, h: Hasard, ev: Evenement[]) {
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
  // Folkstyle : la période commence au sol, dans la position choisie ; après une sortie, on y revient.
  if (r.sol !== null) { e.phase = 'sol'; e.replace = null; e.sol = solNeuf(r.sol, h, null, true); if (r.reprise) { const { sous, ...garde } = r.reprise; Object.assign(e.sol, garde, { depuis: -sous }); } for (const l of e.l) l.recharge = 0.5; dire(ev, 'Luttez !', vu(r.sol, 'Tu es dessus', 'Tu es dessous'), 'or'); return; }
  e.phase = 'debout'; e.replace = null; dire(ev, 'Luttez !', '', 'or');
}

/** Folkstyle : celui qui a le choix prend sa position (debout, dessus, dessous) ; le chrono est arrêté. */
function pasChoix(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], ev: Evenement[]) {
  const c = e.choix!, g = cmds[c.qui].geste; c.age += dt;
  // Sans réponse, on reprend debout : un joueur parti ou distrait ne bloque pas l'autre (25/12/2026).
  const position = POSITIONS.find((x) => g === `choix-${x}`) ?? (c.age >= FK.choixS ? 'debout' : undefined);
  if (!position) return;
  dire(ev, position === 'debout' ? 'Debout' : position === 'dessus' ? 'Dessus' : 'Dessous', vu(c.qui, 'Ton choix', 'Son choix'), tonDe(c.qui, 'or', 'bleu'));
  replacer(e, ev, false, position === 'debout' ? null : position === 'dessus' ? c.qui : autre(c.qui));
}
/** Folkstyle : la fin d'une période. Une mise en danger en cours compte pour ce qui a été tenu ; un tirage au sort dit qui choisit sa
 *  position en 2e période, l'autre choisit en 3e. Après la 3e : le point du temps de contrôle, puis la mort subite à égalité. */
function finDePeriodeFolk(e: EtatTapis, ev: Evenement[], h: Hasard) {
  if (e.sol?.danger != null) { const n = pointsDanger(e.sol.danger); e.sol.danger = null; if (n) { marquer(e, ev, e.sol.dessus, n, 'Mise en danger'); if (victoire(e, ev)) return; } }
  if (e.periode < periodesDuCombat(e).length) {
    e.periode++; e.temps = periodesDuCombat(e)[e.periode - 1];
    for (const l of e.l) { l.calme = 0; l.averti = false; }
    const qui: Qui = e.choisi === null ? (h() < 0.5 ? 0 : 1) : autre(e.choisi);
    dire(ev, `${e.periode}e période`, e.choisi === null ? (vu(qui, 'Tirage au sort : tu choisis ta position', 'Tirage au sort : il choisit sa position')) : vu(qui, 'À toi de choisir ta position', 'À lui de choisir sa position'), 'or');
    e.choisi ??= qui; e.phase = 'choix'; e.choix = { qui, age: 0 }; e.scene = null; e.sol = null; repos(e); ecarter(e, [true, true], POS.ecartLeverM); return;
  }
  // Le temps de contrôle : 1 point à celui qui est resté dessus `controleS` secondes de plus que l'autre.
  const avance = e.controle[0] - e.controle[1];
  if (!e.compte) { e.compte = true; if (Math.abs(avance) >= FK.controleS) { marquer(e, ev, avance > 0 ? 0 : 1, FK.points.controle, 'Temps de contrôle'); if (victoire(e, ev)) return; } }
  const [a, b] = e.score;
  if (a !== b) return finir(e, ev, a > b ? 0 : 1, 'temps');
  if (e.orPoint) return finir(e, ev, avance !== 0 ? (avance > 0 ? 0 : 1) : e.dernier ?? auSouffle(e, h), 'criteres');
  const duSol = e.phase === 'sol';
  e.orPoint = true; e.temps = FK.mortSubiteS; dire(ev, 'Mort subite', 'Le premier qui marque gagne', 'or'); replacer(e, ev, duSol);
}

/** La fin d'une période : la suivante, ou la décision. À égalité : la plus grosse prise, puis le dernier point ; à 0-0, le point en or. */
function finDePeriode(e: EtatTapis, ev: Evenement[], h: Hasard, duSol = e.phase === 'sol') {
  if (e.mode === 'folk') return finDePeriodeFolk(e, ev, h);
  const P = periodesDuCombat(e);
  if (e.periode < P.length) {
    e.periode++; e.temps = P[e.periode - 1];
    for (const l of e.l) { l.calme = 0; l.averti = false; }
    dire(ev, `${e.periode}e période`, '', 'or'); replacer(e, ev, duSol); return;
  }
  const [a, b] = e.score;
  if (a !== b) return finir(e, ev, a > b ? 0 : 1, 'temps');
  if (e.orPoint) return finir(e, ev, auSouffle(e, h), 'criteres');
  if (a > 0) return finir(e, ev, e.plusGrosse[0] !== e.plusGrosse[1] ? (e.plusGrosse[0] > e.plusGrosse[1] ? 0 : 1) : e.dernier ?? 0, 'criteres');
  e.orPoint = true; e.temps = e.mode === 'reflexe' ? RX.orS : 60; dire(ev, 'Point en or', 'Le premier qui marque gagne', 'or'); replacer(e, ev, duSol);
}

/** Avance le combat de `dt` secondes avec les demandes des deux lutteurs. Modifie `e` ; rend ce qui vient de se passer. */
export function avancer(e: EtatTapis, dt: number, cmds: readonly [Commande, Commande], h: Hasard): Evenement[] {
  const ev: Evenement[] = [];
  if (e.phase === 'fin') return ev;
  if (e.phase === 'replace') { pasReplace(e, dt, h, ev); return ev; } // chrono arrêté
  if (e.sol?.tombe !== undefined) { pasTombe(e, dt, ev); return ev; } // chrono arrêté
  if (e.sol?.verdict !== undefined) { pasVerdict(e, dt, ev); return ev; } // chrono arrêté
  if (e.phase === 'choix') { pasChoix(e, dt, cmds, ev); return ev; } // chrono arrêté
  if (e.phase === 'debout') pasDebout(e, dt, cmds, h, ev);
  else if (e.phase === 'scene') pasScene(e, dt, h, ev);
  else if (e.phase === 'sol') pasSol(e, dt, cmds, h, ev);
  if (e.accroche && (e.phase as Phase) !== 'debout') delete e.accroche;
  if ((e.phase as Phase) === 'fin' || (e.phase as Phase) === 'replace' || (e.phase as Phase) === 'choix' || e.sol?.tombe !== undefined || e.sol?.verdict !== undefined) return ev;
  // Le chrono tourne debout, au sol et pendant une prise ; une scène en cours se termine avant la fin de la période.
  e.temps = Math.max(0, e.temps - dt);
  if (e.temps <= 0 && e.phase !== 'scene') finDePeriode(e, ev, h);
  return ev;
}
