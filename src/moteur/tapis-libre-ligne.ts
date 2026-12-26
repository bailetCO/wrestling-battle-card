// Le Tapis Libre à deux, en ligne (Corentin, 19/12/2026). Règles et dialogue seulement : ni affichage, ni réseau.
//
// Le téléphone qui crée la salle est l'HÔTE : il fait tourner les règles (tapis-libre.ts) et il est le seul à tirer le hasard.
// L'INVITÉ envoie son joystick et ses boutons, et reçoit l'état du combat une dizaine de fois par seconde. L'hôte est le
// lutteur 0, l'invité le lutteur 1 ; mais chacun se voit à gauche : l'invité regarde le combat « en miroir » (`miroir`).
// Les messages peuvent se perdre ou arriver en retard : chaque envoi de l'invité répète ses boutons tant que l'hôte ne les a pas
// reçus, et chaque état de l'hôte est complet. Ce fichier ne sait pas par où passent les messages (src/page s'en charge) ;
// l'heure lui est donnée (secondes). Chiffres : REGLES.combat3d.tapisLibre.ligne.

import { REGLES } from './config';
import type { Hasard } from './hasard';
import { angleSimple, type CorpsSol } from './sol-positions';
import { commandeIA, memoireIA, type MemoireIA } from './tapis-libre-ia';
import {
  autre, avancer, viseSol, viseFleche, zoneEndurance, BOUTONS, BOUTONS_REFLEXE, coupDEnvoi, gesteDuBouton, gesteReflexe, tapisNeuf,
  type Bouton, type BoutonReflexe, type Commande, type EtatTapis, type Evenement, type Mode, type Point, type Qui,
} from './tapis-libre';

const C = REGLES.combat3d.tapisLibre, L = C.ligne, POS = C.solPositions;
const EQ = L.equite;
const MODES: readonly Mode[] = ['libre', 'folk', 'reflexe'];
const PHASES_TAPIS = ['debout', 'scene', 'sol', 'replace', 'choix', 'fin'];
const TYPES_FAIT = ['annonce', 'points', 'fin', 'scene', 'centre', 'effet', 'signal', 'erreur'];
const TONS = ['or', 'rouge', 'bleu', ''];

// ---------- Les boutons ----------

/** Les gestes qu'un bouton envoie tels quels. */
const BRUTS: readonly string[] = ['sol', 'sprawl', 'post', 'provocation', 'choix-debout', 'choix-dessus', 'choix-dessous'];
const VISES = ['hors', 'zone', 'coeur'] as const;
/** Demander ou retirer la revanche, une fois le combat fini. */
export const CLE_REVANCHE = 'x:revanche';

/** Le nom d'un bouton : `r:impact` (un des huit du style Réflexe), `b:jambes` (un des trois de la lutte libre et du Folkstyle),
 *  `g:sol`, `g:provocation`, `g:choix-dessus`… (un geste tel quel), `s:zone` (la jauge du sol, avec ce que l'invité a visé sur
 *  son écran), `x:revanche`. */
export function cleValide(cle: string): boolean {
  const [genre, nom, trop] = cle.split(':');
  if (trop !== undefined || !nom) return false;
  return genre === 'r' ? (BOUTONS_REFLEXE as readonly string[]).includes(nom) : genre === 'b' ? (BOUTONS as readonly string[]).includes(nom)
    : genre === 'g' ? BRUTS.includes(nom) : genre === 's' ? (VISES as readonly string[]).includes(nom) : cle === CLE_REVANCHE;
}
/** Ce que ce bouton demande au moteur, pour ce lutteur, maintenant (le geste d'un bouton dépend de la situation). */
export function commandeDeCle(e: EtatTapis, j: Qui, cle: string): Pick<Commande, 'geste' | 'vise'> {
  if (!cleValide(cle)) return {};
  const [genre, nom] = cle.split(':');
  if (genre === 'r') return { geste: gesteReflexe(e, j, nom as BoutonReflexe) };
  if (genre === 'b') return { geste: gesteDuBouton(e, j, nom as Bouton) };
  if (genre === 'g') return { geste: nom };
  if (genre === 's') return { geste: 'sol', vise: nom as (typeof VISES)[number] };
  return {};
}

// ---------- La vue de l'invité : le combat en miroir ----------

const inv = <T>(p: readonly [T, T]): [T, T] => [p[1], p[0]];
const pt = (p: Point): Point => ({ x: -p.x || 0, z: -p.z || 0 });
const qui = (j: Qui | null): Qui | null => (j === null ? null : autre(j));

/** Le même combat vu de l'autre côté : les deux lutteurs échangent leur place (le tapis tourne d'un demi-tour). L'invité
 *  affiche `miroir(état)` : il est le lutteur 0, à gauche, comme dans un combat contre l'ordinateur. Deux miroirs : l'état d'origine. */
export function miroir(e: EtatTapis): EtatTapis {
  const { aideSignal: _aide, fenetrePlus, ...reste } = e;
  return {
    ...reste,
    ...(fenetrePlus ? { fenetrePlus: inv(fenetrePlus) } : {}),
    score: inv(e.score), plusGrosse: inv(e.plusGrosse), dernier: qui(e.dernier), gagnant: qui(e.gagnant), choisi: qui(e.choisi),
    controle: inv(e.controle), elan: inv(e.elan), atouts: inv(e.atouts), manuel: inv(e.manuel), erreur: inv(e.erreur),
    choix: e.choix ? { ...e.choix, qui: autre(e.choix.qui) } : null,
    ...(e.accroche ? { accroche: { ...e.accroche, qui: autre(e.accroche.qui) } } : {}),
    l: inv([0, 1].map((j) => { const l = e.l[j]; return { ...l, pos: pt(l.pos), geste: l.geste ? { ...l.geste, reaction: l.geste.reaction ? { ...l.geste.reaction } : null } : null }; }) as [EtatTapis['l'][0], EtatTapis['l'][1]]),
    scene: e.scene ? {
      ...e.scene, meneur: autre(e.scene.meneur), milieu: pt(e.scene.milieu), cap: e.scene.cap > 0 ? e.scene.cap - Math.PI : e.scene.cap + Math.PI,
      points: e.scene.points ? { ...e.scene.points, qui: autre(e.scene.points.qui) } : null,
      suite: e.scene.suite.type === 'sol' ? { ...e.scene.suite, dessus: autre(e.scene.suite.dessus) } : { type: 'debout' },
    } : null,
    sol: e.sol ? { ...e.sol, dessus: autre(e.sol.dessus), centres: inv(e.sol.centres), ...(e.sol.fleches ? { fleches: inv([pt(e.sol.fleches[0]), pt(e.sol.fleches[1])]) } : {}), ...(e.sol.corps ? { corps: { ...e.sol.corps, place: { ...e.sol.corps.place, ...pt(e.sol.corps.place), cap: angleSimple(e.sol.corps.place.cap + Math.PI) } } } : {}) } : null,
    replace: e.replace ? { ...e.replace, cibles: inv([pt(e.replace.cibles[0]), pt(e.replace.cibles[1])]), sol: qui(e.replace.sol) } : null,
  };
}
/** Un événement du combat, vu par l'invité : son lutteur est le 0, et les annonces lui parlent à lui (« Tu as mordu »). */
export function faitInvite(ev: Evenement): Evenement {
  const { ton1, texte1, sous1, ...f } = ev;
  return { ...f, ...(f.qui !== undefined ? { qui: autre(f.qui) } : {}), ...(ton1 !== undefined ? { ton: ton1 } : {}), ...(texte1 !== undefined ? { texte: texte1 } : {}), ...(sous1 !== undefined ? { sous: sous1 } : {}) };
}
/** Le même événement, vu par l'hôte : sans ce qui ne sert qu'à l'invité. */
const faitHote = (ev: Evenement): Evenement => { const { ton1: _t, texte1: _x, sous1: _s, ...f } = ev; return f; };

// ---------- Les messages ----------

/** Ce que chacun montre de lui : son nom, le modèle 3D de son lutteur (tenue ou skin), le tag de son club et ses deux couleurs
 *  (fond, bord ; `#rrggbb` ou rien), sa célébration, et l'animation choisie pour ses boutons (absente : celles d'origine, ou une version
 *  d'avant ; l'affichage seul la lit, et vérifie les noms). */
export interface Profil { nom: string; modele: string; tag: string; couleurs: [string, string]; celebration: string; prises?: Record<string, string>; /** Sa tenue de nation : à part, pour qu'une version d'avant montre au moins la tenue de sport. */ nation?: string }
export const PROFIL_VIDE: Profil = { nom: '', modele: '', tag: '', couleurs: ['', ''], celebration: '' };
/** Un bouton de l'invité, numéroté : l'hôte ne le joue qu'une fois, même reçu dix fois. */
export interface ActeLibre { id: number; cle: string }
/** Invité → hôte. `x`, `z` : son joystick, dans SA vue. `vu`, `depuis` : le dernier état reçu et depuis combien de secondes
 *  (l'hôte en déduit le retard du réseau). */
export interface MessageInviteLibre {
  t: 'i'; /** Le numéro du dialogue (REGLES…ligne.protocole ; 1 : une version sans numéro). */ p: number; n: number; moi: Profil; x: number; z: number; actes: ActeLibre[]; vu: number; depuis: number; quitte: boolean; /** Son écran est prêt (la scène 3D est chargée). */ pret: boolean;
  /** F3 bis (J7, J9) : il vient de quitter l'appli (autre appli, écran verrouillé) ; faux dès son retour. */ cache: boolean;
}
export type PhaseLigne = 'attente' | 'depart' | 'combat' | 'fin';
/** F3 bis (relecture du 22/12/2026) : COMMENT le combat a fini, décidé par l'hôte (il fait tourner les règles) et envoyé à l'invité :
 *  chacun lit ce motif au lieu de le deviner d'après ses propres absences. `combat` : fin normale ; `quitte` : l'un a quitté (bouton) ;
 *  `depart` : l'invité absent 10 s APRÈS avoir dit quitter l'appli ; `coupure` : l'invité muet 10 s sans rien dire (réseau) ;
 *  `parti` : l'hôte est revenu sur l'appli après plus de 10 s. */
export type FinLigne = 'combat' | 'quitte' | 'depart' | 'coupure' | 'parti';
const FINS_LIGNE: readonly FinLigne[] = ['combat', 'quitte', 'depart', 'coupure', 'parti'];
/** Hôte → invité : l'état complet du combat. `partie` : le numéro du combat dans la salle (une revanche en ouvre un nouveau) ;
 *  `fn` : le numéro du dernier événement, `f` : les derniers événements ; `revanche` : qui la demande (hôte, invité). */
export interface MessageHoteLibre {
  t: 'h'; /** Le numéro du dialogue, comme pour l'invité. */ p: number; n: number; ack: number; partie: number; phase: PhaseLigne; dans: number; profils: [Profil, Profil]; reglage: ReglageLigne;
  e: EtatTapis | null; fn: number; f: Evenement[]; abandon: Qui | null; revanche: [boolean, boolean];
  /** F3 bis (J9) : l'hôte vient de quitter l'appli ; faux dès son retour. */ cache: boolean;
  /** F3 bis : comment le combat a fini (null : pas fini). */ finPar: FinLigne | null;
  /** L'heure de l'hôte et l'aller-retour mesuré (s) ; absents : une version d'avant. */ h?: number; r?: number;
}

// Les nombres sont arrondis au millième ; un nombre sans fin (« jamais ») voyage comme un très grand nombre.
const arrondi = (_: string, v: unknown) => (typeof v === 'number' ? (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 1e9) : v);
export const encoderLigne = (m: MessageInviteLibre | MessageHoteLibre): string => JSON.stringify(m, arrondi);

const nombre = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const paire = (x: unknown, ok: (v: unknown) => boolean): boolean => Array.isArray(x) && x.length === 2 && x.every(ok);
const point = (x: unknown): boolean => { const p = x as Point | null; return !!p && nombre(p.x) && nombre(p.z); };
/** Un texte venu de l'autre téléphone : court, sans caractère de commande (l'écran l'échappe avant de l'afficher). */
export const textePropre = (x: unknown, max: number = L.texteMax): string => (typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');
const nomSimple = (x: unknown): string => { const t = textePropre(x); return /^[a-z0-9-]*$/.test(t) ? t : ''; }; // un nom de modèle ou de célébration
const couleur = (x: unknown): string => (typeof x === 'string' && /^#[0-9a-fA-F]{6}$/.test(x) ? x : '');
const prisesPropres = (x: unknown): { prises?: Record<string, string> } => { const l = x && typeof x === 'object' && !Array.isArray(x) ? Object.entries(x).slice(0, 12).map(([k, v]) => [nomSimple(k), nomSimple(v)]).filter(([k, v]) => k && v) : []; return l.length ? { prises: Object.fromEntries(l) as Record<string, string> } : {}; };
const profilPropre = (x: unknown): Profil => { const p = (x ?? {}) as Partial<Profil>, c = Array.isArray(p.couleurs) ? p.couleurs : []; return { nom: textePropre(p.nom, L.nomMax), modele: nomSimple(p.modele), tag: textePropre(p.tag, 8), couleurs: [couleur(c[0]), couleur(c[1])], celebration: nomSimple(p.celebration), ...prisesPropres(p.prises), ...(nomSimple(p.nation) ? { nation: nomSimple(p.nation) } : {}) }; };
const objet = (texte: string): Record<string, unknown> | null => {
  if (texte.length > L.tailleMax) return null;
  try { const o = JSON.parse(texte) as unknown; return o && typeof o === 'object' && !Array.isArray(o) ? (o as Record<string, unknown>) : null; } catch { return null; }
};

const protocoleDe = (x: unknown): number => (nombre(x) ? x : 1); // avant la 0.138.0, les messages ne le disaient pas

/** Lit un message de l'invité (texte venu du réseau) : champ par champ, rien n'est cru sur parole. null : illisible. */
export function lireMessageInviteLibre(texte: string): MessageInviteLibre | null {
  const o = objet(texte);
  if (!o || o.t !== 'i' || !nombre(o.n) || !nombre(o.x) || !nombre(o.z) || !nombre(o.vu) || !nombre(o.depuis) || !Array.isArray(o.actes) || o.actes.length > L.actesMax) return null;
  const actes: ActeLibre[] = [];
  for (const a of o.actes as Partial<ActeLibre>[]) {
    if (!a || !nombre(a.id) || !Number.isInteger(a.id) || typeof a.cle !== 'string' || !cleValide(a.cle)) return null;
    actes.push({ id: a.id, cle: a.cle });
  }
  // Le joystick : jamais plus fort que « à fond ».
  const force = Math.hypot(o.x, o.z), k = force > 1 ? 1 / force : 1;
  return { t: 'i', p: protocoleDe(o.p), n: o.n, moi: profilPropre(o.moi), x: o.x * k, z: o.z * k, actes, vu: o.vu, depuis: Math.max(0, o.depuis), quitte: o.quitte === true, pret: o.pret === true, cache: o.cache === true };
}

/** Les positions du sol : une position et un passage connus, sinon l'affichage ne saurait pas quelle scène jouer. */
function corpsLisible(c: Partial<CorpsSol> | null): boolean {
  return !!c && Object.hasOwn(POS.boucles, c.pos as string) && point(c.place) && nombre(c.place!.cap) && (c.place!.cote === 1 || c.place!.cote === -1)
    && (c.mouv === null || (!!c.mouv && (c.mouv.type === 'lever' || Object.hasOwn(POS.mouvements, c.mouv.type)) && nombre(c.mouv.age) && nombre(c.mouv.duree) && c.mouv.duree > 0));
}
export function etatLisible(x: unknown): x is EtatTapis {
  const e = x as Partial<EtatTapis> | null;
  if (!e || !PHASES_TAPIS.includes(e.phase as string) || !MODES.includes(e.mode as Mode) || !nombre(e.temps) || !nombre(e.periode)) return false;
  for (const p of [e.score, e.plusGrosse, e.controle, e.elan, e.erreur]) if (!paire(p, nombre)) return false;
  if (!paire(e.manuel, (v) => typeof v === 'boolean') || !paire(e.atouts, (a) => nombre((a as { attaque?: unknown })?.attaque) && nombre((a as { defense?: unknown })?.defense))) return false;
  if (!paire(e.l, (l) => { const v = l as EtatTapis['l'][0] | null; return !!v && point(v.pos) && [v.equilibre, v.endurance, v.grande, v.fige, v.recharge, v.ouvert, v.allure, v.vers, v.repli, v.provoc].every(nombre) && (v.geste === null || (typeof v.geste?.id === 'string' && nombre(v.geste.age) && nombre(v.geste.duree) && (v.geste.tenait === undefined || nombre(v.geste.tenait)))); })) return false;
  if (e.scene !== null && !(e.scene && typeof e.scene.action === 'string' && typeof e.scene.version === 'string' && point(e.scene.milieu) && [e.scene.cap, e.scene.de, e.scene.jusqua, e.scene.age, e.scene.duree].every(nombre) && e.scene.suite && (e.scene.meneur === 0 || e.scene.meneur === 1))) return false;
  if (e.sol?.corps !== undefined && !corpsLisible(e.sol.corps)) return false;
  if (e.sol?.tombe !== undefined && !nombre(e.sol.tombe)) return false;
  if (e.sol?.verdict !== undefined && !nombre(e.sol.verdict)) return false;
  if (e.sol !== null && !(e.sol && (e.sol.dessus === 0 || e.sol.dessus === 1) && nombre(e.sol.age) && paire(e.sol.centres, nombre) && (e.sol.fleches === undefined || paire(e.sol.fleches, point)))) return false;
  if (e.replace !== null && !(e.replace && paire(e.replace.cibles, point) && nombre(e.replace.signal) && nombre(e.replace.attente) && (e.replace.leve === undefined || (nombre(e.replace.leve) && e.replace.leve >= 0)) && (e.replace.reprise === undefined || (nombre(e.replace.reprise?.sous) && nombre(e.replace.reprise.dangers))))) return false;
  if (e.accroche !== undefined && !(e.accroche && (e.accroche.qui === 0 || e.accroche.qui === 1) && Object.hasOwn(C.reflexe.controles, e.accroche.par) && nombre(e.accroche.age) && (e.accroche.effort === null || nombre(e.accroche.effort)))) return false;
  if (e.choix !== null && !(e.choix && (e.choix.qui === 0 || e.choix.qui === 1) && nombre(e.choix.age))) return false;
  return (e.gagnant === null || e.gagnant === 0 || e.gagnant === 1) && (e.fenetrePlus === undefined || paire(e.fenetrePlus, nombre)) && (e.periodesS === undefined || (Array.isArray(e.periodesS) && e.periodesS.every(nombre)));
}

/** Lit un état envoyé par l'hôte. L'invité ne fait que l'afficher : on vérifie sa forme, pas ses règles. */
export function lireMessageHoteLibre(texte: string): MessageHoteLibre | null {
  const o = objet(texte) as Partial<MessageHoteLibre> | null;
  if (!o || o.t !== 'h' || !nombre(o.n) || !nombre(o.ack) || !nombre(o.partie) || !nombre(o.dans) || !nombre(o.fn)) return null;
  if (!(['attente', 'depart', 'combat', 'fin'] as unknown[]).includes(o.phase)) return null;
  if (o.abandon !== null && o.abandon !== 0 && o.abandon !== 1) return null;
  if (!Array.isArray(o.profils) || o.profils.length !== 2 || !paire(o.revanche, (v) => typeof v === 'boolean')) return null;
  if (!Array.isArray(o.f) || o.f.length > L.faitsMax) return null;
  const f: Evenement[] = [];
  for (const x of o.f as Partial<Evenement>[]) {
    if (!x || !TYPES_FAIT.includes(x.type as string) || (x.qui !== undefined && x.qui !== 0 && x.qui !== 1) || (x.n !== undefined && !nombre(x.n))) return null;
    const ton = (t: unknown) => (TONS.includes(t as string) ? (t as Evenement['ton']) : '');
    f.push({
      type: x.type!, ...(x.qui !== undefined ? { qui: x.qui } : {}), ...(x.n !== undefined ? { n: x.n } : {}),
      ...(x.texte !== undefined ? { texte: textePropre(x.texte, 80) } : {}), ...(x.sous !== undefined ? { sous: textePropre(x.sous, 120) } : {}), ...(x.ton !== undefined ? { ton: ton(x.ton) } : {}),
      ...(x.texte1 !== undefined ? { texte1: textePropre(x.texte1, 80) } : {}), ...(x.sous1 !== undefined ? { sous1: textePropre(x.sous1, 120) } : {}), ...(x.ton1 !== undefined ? { ton1: ton(x.ton1) } : {}),
    });
  }
  if (o.e !== null && !etatLisible(o.e)) return null;
  const r = o.reglage as Partial<ReglageLigne> | undefined;
  if (!r || !MODES.includes(r.mode as Mode)) return null;
  return { t: 'h', p: protocoleDe(o.p), n: o.n, ack: o.ack, partie: o.partie, phase: o.phase!, dans: o.dans, profils: [profilPropre(o.profils[0]), profilPropre(o.profils[1])], reglage: { mode: r.mode!, sol: r.sol === true }, e: o.e ?? null, fn: o.fn, f, abandon: o.abandon ?? null, revanche: o.revanche as [boolean, boolean], cache: o.cache === true, finPar: FINS_LIGNE.includes(o.finPar as FinLigne) ? o.finPar! : null, ...(nombre(o.h) ? { h: o.h } : {}), ...(nombre(o.r) ? { r: Math.max(0, Math.min(1, o.r)) } : {}) };
}

// ---------- L'hôte ----------

/** Ce que l'hôte fait sur son propre téléphone : son joystick et les boutons qu'il vient de toucher. */
export interface EntreesLocales { x: number; z: number; touches: string[] }
/** Le style choisi par celui qui crée la salle ; `sol` : style Réflexe, le combat continue au sol. */
export interface ReglageLigne { mode: Mode; sol?: boolean }

/** Le combat côté hôte. À chaque image : `avancer(maintenant, entrees)` (rend ce qui vient de se passer, pour son écran) ;
 *  à chaque message reçu : `recevoir` ; `message(maintenant)` rend l'état à envoyer quand c'est le moment (sinon null). */
export class HoteLibre {
  etat: EtatTapis | null = null;
  phase: PhaseLigne = 'attente';
  abandon: Qui | null = null;
  partie = 0;
  profilInvite: Profil | null = null;
  revanche: [boolean, boolean] = [false, false];
  /** L'invité a quitté la salle. */ inviteParti = false;
  /** L'invité a un jeu d'une autre version : le combat ne part pas, l'écran le dit. */ autreVersion = false;
  /** F3 bis (J7) : l'ordinateur joue à la place de l'invité (il a quitté l'appli, ou ne répond plus). */ remplace = false;
  /** F3 bis : comment le combat a fini (null : pas fini). */ finPar: FinLigne | null = null;
  /** F3 bis : l'invité a dit quitter l'appli (son dernier message). */ private inviteCache = false;
  /** F3 bis (J9) : l'hôte a quitté l'appli (dit à l'invité dans ses messages). */ private cache = false;
  private memoireRemplacant: MemoireIA | null = null;
  private prets: [boolean, boolean] = [false, false];
  private v: Point = { x: 0, z: 0 };
  private aJouer: ActeLibre[] = [];
  private touches: string[] = [];
  private ack = 0;
  private vuInvite = -1; // heure du dernier message de l'invité
  private commandeA = -1; // F3 : heure d'arrivée de son dernier joystick (message le plus récent) ; trop vieux, il ne vaut plus
  private dernierN = -1;
  private horloge = -1;
  private departA = 0;
  private envoiA = -1;
  private n = 0;
  private faits: Evenement[] = [];
  private fn = 0;
  private envois = new Map<number, number>(); // heure d'envoi des derniers états
  private retard: number | null = null; // aller et retour du réseau, lissé (secondes)

  constructor(private readonly moi: Profil, private readonly hasard: Hasard, private reglage: ReglageLigne) {}

  /** Le créateur change de style tant que le combat n'est pas parti. */
  regler(r: ReglageLigne) { if (this.phase === 'attente') this.reglage = r; }
  /** L'écran de l'hôte est prêt (sa scène 3D est chargée) : le compte à rebours part quand celui de l'invité l'est aussi. */
  pret() { this.prets[0] = true; }

  private ouvrir(maintenant: number) {
    const m = this.reglage.mode, rx = m === 'reflexe';
    // À deux, tout le monde est à égalité : mêmes atouts, même élan. Style Réflexe : chacun défend lui-même au signal.
    this.etat = tapisNeuf({ mode: m, manuel: [rx, rx], ...(rx ? { sol: this.reglage.sol ?? C.reflexe.sol } : {}) });
    this.partie++; this.phase = 'depart'; this.departA = maintenant + L.departS; this.abandon = null; this.revanche = [false, false];
    this.remplace = false; this.finPar = null; this.memoireRemplacant = null;
    this.aJouer = []; this.touches = []; this.faits = []; // les événements du combat d'avant ne sont pas rejoués
  }

  recevoir(m: MessageInviteLibre, maintenant: number) {
    if (m.p !== L.protocole) {
      // Une version d'avant n'a pas de réponse (elle cherche sa salle, puis dit qu'elle est introuvable) ; une version d'après l'apprend.
      if (this.phase === 'attente') { this.autreVersion = true; if (m.p > 1) this.profilInvite = m.moi; }
      return;
    }
    this.autreVersion = false; this.vuInvite = maintenant;
    if (m.n <= this.dernierN) return; // un vieux message arrivé en retard (il dit « je suis là », mais ne relance pas la commande)
    this.dernierN = m.n; this.commandeA = maintenant; this.inviteCache = m.cache;
    this.v = { x: -m.x || 0, z: -m.z || 0 }; // son joystick est dans sa vue en miroir
    const envoye = this.envois.get(m.vu);
    if (envoye !== undefined) { const r = Math.max(0, maintenant - envoye - m.depuis); this.retard = this.retard === null ? r : this.retard * 0.8 + r * 0.2; }
    // Il quitte : pendant le combat, l'hôte gagne ; après la fin, il n'y aura pas de revanche.
    if (m.quitte) { this.inviteParti = true; this.revanche = [false, false]; if (this.phase === 'depart' || this.phase === 'combat') this.finir(1, 'quitte'); return; }
    if (this.phase === 'attente') { this.profilInvite = m.moi; this.prets[1] = m.pret; }
    for (const a of m.actes) if (a.id > this.ack && !this.aJouer.some((x) => x.id === a.id)) this.aJouer.push(a);
    this.aJouer.sort((a, b) => a.id - b.id);
  }

  /** F3 (22/12/2026) : l'hôte revient sur le jeu. Ses règles se sont arrêtées avec sa page cachée : le combat reprend où il
   *  était, sans rattraper d'un coup `retardMax` (le lutteur de l'invité faisait un bond de près de 1 m). */
  reprendre(maintenant: number) {
    if (this.horloge >= 0) this.horloge = maintenant;
    this.cache = false;
    // Relecture : ses règles se sont arrêtées aussi pour l'invité ; ses messages ont pu ne pas être lus pendant ce temps. Il n'est pas
    // compté muet (l'ordinateur ne le reprend pas, le combat ne s'arrête pas pour lui) avant d'avoir eu le temps de se faire entendre.
    if (this.vuInvite >= 0) this.vuInvite = Math.max(this.vuInvite, maintenant);
  }
  /** F3 bis (J8, J9) : l'hôte revient après plus de `absenceS` hors de l'appli, en plein combat : c'est lui qui est parti. */
  revenuTropTard() { if (this.phase === 'depart' || this.phase === 'combat') this.finir(0, 'parti'); }
  /** La fin d'un combat qui ne va pas au bout : celui qui part (`abandon`) et comment. */
  private finir(abandon: Qui, par: FinLigne) { this.abandon = abandon; this.phase = 'fin'; this.finPar = par; this.remplace = false; }

  /** F3 bis (J9) : l'hôte quitte l'appli ; un message part tout de suite pour le dire à l'invité (sa page cachée se tait ensuite :
   *  sans ce mot, l'invité ne saurait pas que c'est un départ et non une coupure de réseau). null : personne à qui l'envoyer. */
  cacher(maintenant: number): MessageHoteLibre | null { this.cache = true; return this.message(maintenant, true); }

  /** Style Réflexe : les secondes rendues à la fenêtre de défense de l'invité (son écran a du retard sur celui de l'hôte). */
  fenetrePlusInvite(): number { return this.retard === null ? 0 : Math.min(L.fenetrePlusMaxS, this.retard + EQ.plus); }

  /** Ce que l'invité perd sur l'hôte entre voir et agir : l'aller-retour mesuré et l'attente moyenne des envois. */
  ecartS(): number { return this.retard === null || this.memoireRemplacant ? 0 /* l'ordinateur qui le remplace n'a pas de retard */ : Math.min(EQ.max, this.retard + 0.5 / L.envoiHoteHz + EQ.attenteS); }
  /** Au sol, le toucher de l'hôte est visé tout de suite mais compte un peu plus tard (le trajet de l'invité). */ private solHote: { a: number; cle: string }[] = [];
  private flecheVue: { f: Point; depuis: number; avant: Point | null } | null = null;
  /** Un geste offensif vient de partir : celui de l'hôte dure un peu plus, celui de l'invité est déjà commencé. */
  private egaliser(e: EtatTapis, j: Qui, avant: unknown) {
    const g = e.l[j].geste, E = this.ecartS(); if (!g || g === avant || g.age > 0.05 || E <= 0 || ['sprawl', 'post', 'provocation'].includes(g.id) || ['sol-verrou', 'sol-recul', 'sol-retenir'].includes(g.id)) return;
    const rx = e.mode === 'reflexe', duel = rx && j === 1 && !!e.l[0].geste && !!C.attaques[e.l[0].geste.id as keyof typeof C.attaques], a = duel ? Math.min(E, (this.retard ?? 0) * EQ.duel, g.duree * 0.6) : Math.min(E, rx ? EQ.inviteReflexe : EQ.invite, g.duree * 0.5), b = rx ? Math.min(EQ.hoteReflexe, Math.max(0, (this.retard ?? 0) - EQ.horsReseauS), Math.max(0, C.reflexe.fenetreS + this.fenetrePlusInvite() + EQ.besoin - g.duree)) : Math.min(E - a, rx ? EQ.hoteReflexe : EQ.hote), d = g.duree;
    if (j === 1) { g.age += a; if (g.avance) g.avance = Math.max(-5, Math.min(5, g.avance * d / (d - a))); } else { g.duree += b; if (g.avance) g.avance *= d / g.duree; }
  }
  private noter(ev: Evenement[]) { for (const x of ev) { this.faits.push(x); this.fn++; } if (this.faits.length > L.faitsMax) this.faits.splice(0, this.faits.length - L.faitsMax); }

  avancer(maintenant: number, entrees: EntreesLocales): Evenement[] {
    const dt = this.horloge < 0 ? 0 : Math.min(L.retardMax, maintenant - this.horloge);
    this.horloge = maintenant;
    const vus: Evenement[] = [];
    for (const t of entrees.touches) if (cleValide(t) && this.touches.length < L.actesMax) this.touches.push(t);
    // Les deux sont là et leurs écrans sont prêts : le compte à rebours part.
    if (this.phase === 'attente') { this.touches = []; this.aJouer = []; if (this.profilInvite && this.prets[0] && this.prets[1] && maintenant - this.vuInvite <= L.silenceS) this.ouvrir(maintenant); return vus; }
    if (this.phase === 'fin') {
      // La revanche : chacun la demande ; elle part quand les deux la veulent (jamais après un abandon).
      if (this.touches.includes(CLE_REVANCHE)) this.revanche[0] = !this.revanche[0];
      for (const a of this.aJouer) { if (a.cle === CLE_REVANCHE) this.revanche[1] = !this.revanche[1]; this.ack = a.id; }
      this.touches = []; this.aJouer = [];
      if (this.abandon === null && !this.inviteParti && this.revanche[0] && this.revanche[1] && maintenant - this.vuInvite <= L.silenceS) this.ouvrir(maintenant);
      return vus;
    }
    if (this.phase === 'depart') {
      this.touches = []; for (const a of this.aJouer) this.ack = a.id; this.aJouer = []; // rien ne se joue avant le signal
      if (maintenant - this.vuInvite > L.absenceS) { this.finir(1, this.inviteCache ? 'depart' : 'coupure'); return vus; }
      if (maintenant < this.departA) return vus;
      this.phase = 'combat';
      const ev = coupDEnvoi(this.etat!);
      // Le compte à rebours de la salle a déjà eu lieu : le style Réflexe ne recompte pas, l'arbitre fait signe.
      if (this.etat!.replace?.rebours) { this.etat!.replace.rebours = false; this.etat!.replace.signal = C.replacement.signalS; }
      this.noter(ev); vus.push(...ev.map(faitHote));
      return vus;
    }
    if (this.phase !== 'combat' || !this.etat) return vus;
    const e = this.etat;
    // L'invité se tait : son dernier joystick ne vaut que `commandeMaxS` (F3, 22/12/2026 : avant, 3 s, et son lutteur sortait du
    // tapis tout seul) ; trop longtemps : il a quitté le combat (J9 : un départ s'il l'avait dit, sinon une coupure).
    if (maintenant - this.vuInvite > L.absenceS) { this.finir(1, this.inviteCache ? 'depart' : 'coupure'); return vus; }
    // F3 bis (J7) : il a quitté l'appli (il l'a dit), ou ne répond plus depuis `alerteS` : l'ordinateur joue à sa place, défense
    // automatique comprise (style Réflexe), jusqu'à son retour. Il reprend la main dès son premier message.
    const remplace = this.inviteCache || maintenant - this.vuInvite > L.alerteS;
    if (remplace && !this.memoireRemplacant) this.memoireRemplacant = memoireIA(this.hasard, this.niveauRemplacant(e), e.mode);
    if (!remplace) this.memoireRemplacant = null;
    this.remplace = remplace;
    if (e.mode === 'reflexe') e.manuel = [e.manuel[0], !remplace];
    const vi = maintenant - this.commandeA > L.commandeMaxS ? { x: 0, z: 0 } : this.v;
    if (e.mode === 'reflexe') e.fenetrePlus = [0, this.fenetrePlusInvite()];
    for (let reste = dt; reste > 1e-6 && e.phase !== 'fin';) {
      const pas = Math.min(L.pasS, reste);
      // Un bouton par pas et par joueur, dans l'ordre où ils ont été touchés (ceux de l'invité remplacé, en retard, sont oubliés).
      let mien = this.touches.shift(); const sien = this.aJouer.shift();
      if (mien === 'g:sol' && e.phase === 'sol' && e.mode !== 'reflexe' && this.ecartS() > 0) { if (!this.solHote.length) this.solHote.push({ a: maintenant + Math.min(EQ.solS, this.ecartS()), cle: `s:${viseSol(e, 0, 0)}` }); mien = undefined; }
      if (e.phase !== 'sol') this.solHote = []; else if (!mien && this.solHote.length && this.solHote[0].a <= maintenant) mien = this.solHote.shift()!.cle;
      const avantG = [e.l[0].geste, e.l[1].geste];
      if (sien) this.ack = sien.id;
      const lui: Commande = this.memoireRemplacant
        ? commandeIA(e, 1, this.niveauRemplacant(e), this.memoireRemplacant, pas, this.hasard)
        : { ...this.flecheVueParLui(e, vi, maintenant), ...(sien ? commandeDeCle(e, 1, sien.cle) : {}) };
      const ev = avancer(e, pas, [{ x: entrees.x, z: entrees.z, ...(mien ? commandeDeCle(e, 0, mien) : {}) }, lui], this.hasard);
      if (e.phase === 'debout' || e.phase === 'sol') { this.egaliser(e, 0, avantG[0]); if (!this.memoireRemplacant) this.egaliser(e, 1, avantG[1]); }
      this.noter(ev); vus.push(...ev.map(faitHote));
      reste -= pas;
    }
    if (e.phase === 'fin') { this.phase = 'fin'; this.finPar = 'combat'; this.remplace = false; }
    return vus;
  }

  /** Sur le dos (style Réflexe) : la flèche vient de changer et l'invité ne l'a pas encore vue : suivre l'ancienne compte encore. */
  private flecheVueParLui(e: EtatTapis, v: Point, maintenant: number): Point {
    const f = e.sol?.fleches?.[1]; if (!f) { this.flecheVue = null; return { x: v.x, z: v.z }; }
    if (this.flecheVue?.f !== f) this.flecheVue = { f, depuis: maintenant, avant: this.flecheVue?.f ?? null };
    const k = this.flecheVue; return k.avant && maintenant - k.depuis < this.ecartS() && viseFleche({ x: v.x, z: v.z }, k.avant) ? { x: f.x, z: f.z } : { x: v.x, z: v.z };
  }
  /** F3 bis (J7) : le niveau de l'ordinateur qui joue à la place de l'invité (REGLES…ligne.remplacant). */
  private niveauRemplacant(e: EtatTapis): number { return e.mode === 'reflexe' ? L.remplacant.niveauReflexe : L.remplacant.niveau; }

  /** Secondes depuis le dernier message de l'invité (0 tant qu'il n'est pas venu). */
  silence(maintenant: number): number { return this.vuInvite < 0 ? 0 : Math.max(0, maintenant - this.vuInvite); }
  /** Secondes avant le départ (le compte à rebours). */
  dans(maintenant: number): number { return this.phase === 'depart' ? Math.max(0, this.departA - maintenant) : 0; }
  /** L'hôte quitte le combat : l'invité gagne. */
  quitter() { if (this.phase !== 'fin') this.finir(0, 'quitte'); this.revanche = [false, false]; }

  /** L'état à envoyer à l'invité, au rythme prévu (`force` : tout de suite). null : pas encore, ou personne à qui l'envoyer. */
  message(maintenant: number, force = false): MessageHoteLibre | null {
    if (!this.profilInvite) return null;
    if (!force && this.envoiA >= 0 && maintenant - this.envoiA < 1 / L.envoiHoteHz) return null;
    this.envoiA = maintenant; this.n++;
    this.envois.set(this.n, maintenant); if (this.envois.size > 64) this.envois.delete(this.n - 64);
    return { t: 'h', p: L.protocole, n: this.n, ack: this.ack, partie: this.partie, phase: this.phase, dans: this.dans(maintenant), profils: [this.moi, this.profilInvite], reglage: { mode: this.reglage.mode, sol: this.reglage.sol === true }, e: this.etat, fn: this.fn, f: [...this.faits], abandon: this.abandon, revanche: [...this.revanche], cache: this.cache, finPar: this.finPar, h: maintenant, ...(this.retard === null ? {} : { r: this.retard }) };
  }

  /** Le vainqueur (null : pas fini). Un abandon donne la victoire à l'autre. */
  vainqueur(): Qui | null { return this.abandon !== null ? autre(this.abandon) : this.phase === 'fin' ? this.etat?.gagnant ?? null : null; }
}

// ---------- L'invité ----------

export type Places = [{ x: number; z: number }, { x: number; z: number }];

/** Le combat côté invité : il envoie son joystick et ses boutons, affiche le dernier état reçu (en miroir : il est le lutteur 0). */
export class InviteLibre {
  phase: PhaseLigne = 'attente';
  dans = 0;
  partie = 0;
  /** Celui qui a quitté, dans la vue de l'invité (0 : lui-même). */
  abandon: Qui | null = null;
  /** Lui d'abord, l'hôte ensuite. */
  profils: [Profil, Profil];
  /** F3 bis (J9) : l'hôte a dit quitter l'appli (son dernier message) : son silence est un départ, pas une coupure. */ hoteCache = false;
  /** F3 bis : comment le combat a fini, dit par l'hôte (null : pas fini, ou pas encore su). */ finPar: FinLigne | null = null;
  /** F3 bis (J7) : l'invité a quitté l'appli (dit à l'hôte dans ses messages). */ private cache = false;
  /** Qui demande la revanche : lui d'abord, l'hôte ensuite. */
  revanche: [boolean, boolean] = [false, false];
  /** L'hôte a un jeu d'une autre version : le combat ne part pas, l'écran le dit. */ autreVersion = false;
  private quitte = false;
  private recu: EtatTapis | null = null;
  private recuA = -1;
  private dernierN = -1;
  private fn = 0;
  private attente: Evenement[] = [];
  private actes: ActeLibre[] = [];
  private prochain = 1;
  private n = 0;
  private envoiA = -1;
  private decalage: number | null = null; private hRecu: number | null = null; private trajet: number | null = null; private vites: [Point, Point] = [{ x: 0, z: 0 }, { x: 0, z: 0 }];
  private affiche: Places | null = null; private ecarts: [Point, Point] = [{ x: 0, z: 0 }, { x: 0, z: 0 }]; private neuf = false; private cible: Places | null = null; private elanAff: [Point, Point] = [{ x: 0, z: 0 }, { x: 0, z: 0 }]; private pas: { t: number; x: number; z: number }[] = [];
  private jetons = 2; private jetonsA = -1; private acteEnvoye = 0; private envoye: Point = { x: 0, z: 0 };
  /** Le style choisi par l'hôte (connu dès son premier message). */ reglage: ReglageLigne | null = null;
  /** Son écran est prêt (la scène 3D est chargée) : à mettre à vrai, l'hôte attend ce signal pour lancer le compte à rebours. */ pret = false;

  constructor(private readonly moi: Profil) { this.profils = [moi, PROFIL_VIDE]; }

  recevoir(m: MessageHoteLibre, maintenant: number) {
    this.autreVersion = m.p !== L.protocole; if (this.autreVersion) return;
    if (m.n <= this.dernierN) return;
    this.dernierN = m.n; this.recuA = maintenant; this.hoteCache = m.cache; this.finPar = m.finPar;
    if (this.quitte) return;
    // Une revanche : un nouveau combat, on repart de zéro.
    if (m.partie !== this.partie) { this.partie = m.partie; this.fn = m.fn - m.f.length; this.attente = []; }
    this.phase = m.phase; this.dans = m.dans; this.abandon = qui(m.abandon); this.profils = inv(m.profils); this.revanche = inv(m.revanche); this.reglage = m.reglage;
    this.actes = this.actes.filter((a) => a.id > m.ack);
    // Les événements pas encore vus (ceux perdus en route au-delà des derniers joints ne reviennent pas).
    const manque = Math.min(m.f.length, Math.max(0, m.fn - this.fn));
    if (manque > 0) this.attente.push(...m.f.slice(-manque).map(faitInvite));
    this.fn = Math.max(this.fn, m.fn);
    const avant = this.recu, hA = this.hRecu, e = m.e ? miroir(m.e) : null;
    if (m.h !== undefined) { const o = maintenant - m.h; this.decalage = this.decalage === null || Math.abs(o - this.decalage) > 1 ? o : this.decalage + (o - this.decalage) * (o < this.decalage ? 0.3 : 0.05); this.hRecu = m.h; } else { this.decalage = null; this.hRecu = null; }
    this.trajet = m.r ?? null; this.neuf = true;
    const dts = this.hRecu !== null && hA !== null ? this.hRecu - hA : avant && e && avant.phase === 'debout' && avant.periode === e.periode ? avant.temps - e.temps : 0;
    this.vites = [0, 1].map((j) => { const a = avant?.l[j], b = e?.l[j]; if (!a || !b || avant!.phase !== e!.phase || (e!.phase !== 'debout' && e!.phase !== 'replace') || dts < 0.02 || dts > 0.6 || b.geste || a.geste || b.fige > 0 || b.allure < 0.05) return { x: 0, z: 0 };
      const v = { x: (b.pos.x - a.pos.x) / dts, z: (b.pos.z - a.pos.z) / dts }, n = Math.hypot(v.x, v.z), m = C.vitesseMS * 1.1; return n > m ? { x: v.x * m / n, z: v.z * m / n } : v; }) as [Point, Point];
    this.recu = e;
  }

  private age(maintenant: number): number { return Math.max(0, Math.min(L.avanceMaxS, this.decalage !== null && this.hRecu !== null ? maintenant - this.hRecu - this.decalage : maintenant - this.recuA)); }
  /** Où montrer les deux lutteurs, à chaque image : la place reçue prolongée à la même vitesse ; le mien, en plus, avance tout de suite avec
   *  mon joystick (ce que l'hôte n'a pas encore pu me renvoyer). Un écart avec la place reçue se rattrape en glissant, jamais d'un coup. */
  places(e: EtatTapis, maintenant: number, dt: number, moi: Point): Places {
    if (this.phase !== 'combat' || (e.phase !== 'debout' && e.phase !== 'replace')) { this.affiche = null; this.cible = null; this.elanAff = [{ x: 0, z: 0 }, { x: 0, z: 0 }]; this.pas = []; return [e.l[0].pos, e.l[1].pos]; }
    if (this.affiche && !(dt > 1e-4)) return this.affiche; // deux images au même instant : rien n'a bougé
    const l = e.l[0], n = Math.hypot(moi.x, moi.z), marche = e.phase === 'debout' && this.trajet !== null && !l.geste && l.fige <= 0 && !e.accroche && n >= 0.05; // accrochés, ils bougent ensemble : l'hôte seul le calcule
    const v = marche ? C.vitesseMS * C.endurance.effet[zoneEndurance(l.endurance)] * Math.min(1, n) * dt : 0; this.pas.push({ t: maintenant, x: v ? (moi.x / n) * v : 0, z: v ? (moi.z / n) * v : 0 });
    if (e.accroche) this.pas = [];
    const age = this.age(maintenant), W = Math.min(0.9, age + (this.trajet ?? 0) + 0.04); while (this.pas.length && this.pas[0].t <= maintenant - W) this.pas.shift();
    let lui: Point = { x: e.l[1].pos.x + this.vites[1].x * age, z: e.l[1].pos.z + this.vites[1].z * age };
    // Personne ne traverse l'autre : ni lui en avançant vers moi, ni moi pas après pas (comme chez l'hôte : ils se poussent, sans se croiser).
    const min = Math.min(C.distance.minM, Math.hypot(l.pos.x - e.l[1].pos.x, l.pos.z - e.l[1].pos.z));
    const hors = (p: Point, o: Point, cote: Point): Point => { let x = p.x - o.x, z = p.z - o.z; if (x * cote.x + z * cote.z <= 0) { x = cote.x; z = cote.z; } const d = Math.hypot(x, z); return d >= min || d < 1e-6 ? (d < 1e-6 ? p : { x: o.x + x, z: o.z + z }) : { x: o.x + (x / d) * min, z: o.z + (z / d) * min }; };
    lui = hors(lui, l.pos, { x: e.l[1].pos.x - l.pos.x, z: e.l[1].pos.z - l.pos.z });
    let mien = marche || this.pas.some((p) => p.x || p.z) ? { x: l.pos.x, z: l.pos.z } : { x: l.pos.x + this.vites[0].x * age, z: l.pos.z + this.vites[0].z * age };
    if (!l.geste && l.fige <= 0 && e.phase === 'debout') { mien = hors(mien, lui, { x: l.pos.x - lui.x, z: l.pos.z - lui.z }); for (const p of this.pas) mien = hors({ x: mien.x + p.x, z: mien.z + p.z }, lui, { x: mien.x - lui.x, z: mien.z - lui.z }); }
    const R = C.tapis.rayonM - C.tapis.piedM, rm = Math.hypot(mien.x, mien.z); if (rm > R) mien = { x: mien.x * R / rm, z: mien.z * R / rm };
    const cibles = [mien, lui] as Places;
    if (!this.affiche) this.ecarts = [{ x: 0, z: 0 }, { x: 0, z: 0 }];
    else if (this.neuf) this.ecarts = cibles.map((c, j) => { const a = this.affiche![j], v = this.elanAff[j], x = a.x + v.x * dt - c.x, z = a.z + v.z * dt - c.z; return Math.hypot(x, z) > 1.2 ? { x: 0, z: 0 } : { x, z }; }) as [Point, Point];
    if (this.cible && !this.neuf) this.elanAff = cibles.map((c, j) => ({ x: (c.x - this.cible![j].x) / dt, z: (c.z - this.cible![j].z) / dt })) as [Point, Point];
    this.cible = cibles; this.neuf = false; const k = Math.exp(-dt * 7);
    this.ecarts = this.ecarts.map((q) => ({ x: q.x * k, z: q.z * k })) as [Point, Point];
    this.affiche = cibles.map((c, j) => ({ x: c.x + this.ecarts[j].x, z: c.z + this.ecarts[j].z })) as Places;
    return this.affiche;
  }
  /** Ce qui vient de se passer, une seule fois (annonces, points, sons), dans la vue de l'invité. */
  evenements(): Evenement[] { const f = this.attente; this.attente = []; return f; }

  /** F3 (22/12/2026) : l'invité cache son appli ; un message part tout de suite, joystick au neutre (ses boutons en attente y
   *  restent). Sa page cachée n'envoie plus rien : sans ce dernier mot, l'hôte garderait sa direction. */
  cacher(maintenant: number): MessageInviteLibre { this.cache = true; return this.message(maintenant, 0, 0, true)!; }
  /** F3 bis (J7) : l'invité revient sur l'appli : ses messages ne disent plus qu'il est parti, il reprend la main sur son lutteur.
   *  Relecture : sa page n'a rien lu pendant son absence ; il laisse `silenceS` à l'hôte pour se faire entendre avant de le croire
   *  perdu (sinon il croirait l'hôte parti, alors que le combat l'attend encore ou que l'hôte a dit comment il a fini). */
  revenir(maintenant: number) { this.cache = false; if (this.recuA >= 0) this.recuA = Math.max(this.recuA, maintenant - L.absenceS + L.silenceS); }

  /** L'invité touche un bouton : il part au prochain envoi, et sera répété jusqu'à ce que l'hôte l'ait reçu. */
  jouer(cle: string) { if (cleValide(cle) && this.actes.length < L.actesMax) this.actes.push({ id: this.prochain++, cle }); }

  /** Le message à envoyer à l'hôte, au rythme prévu (`force` : tout de suite). null : pas encore. */
  message(maintenant: number, x: number, z: number, force = false): MessageInviteLibre | null {
    // Un bouton ou un changement de direction part au plus vite ; sinon `envoiInviteHz` messages par seconde. Jamais plus de 9 dans une seconde (relais).
    this.jetons = this.jetonsA < 0 ? L.jetonsMax : Math.min(L.jetonsMax, this.jetons + (maintenant - this.jetonsA) * L.jetonsParS); this.jetonsA = maintenant;
    const presse = this.prochain - 1 > this.acteEnvoye || Math.hypot(x - this.envoye.x, z - this.envoye.z) > 0.45;
    if (!force && (this.jetons < 1 || (!presse && this.envoiA >= 0 && maintenant - this.envoiA < 1 / L.envoiInviteHz))) return null;
    this.jetons = Math.max(0, this.jetons - 1); this.acteEnvoye = this.prochain - 1; this.envoye = { x, z };
    this.envoiA = maintenant;
    return { t: 'i', p: L.protocole, n: ++this.n, moi: this.moi, x, z, actes: [...this.actes], vu: Math.max(0, this.dernierN), depuis: this.recuA < 0 ? 0 : Math.max(0, maintenant - this.recuA), quitte: this.quitte, pret: this.pret, cache: this.cache };
  }

  /** L'invité quitte le combat : ses prochains messages le disent à l'hôte, qui gagne. */
  quitter() { this.quitte = true; if (this.phase !== 'fin') { this.abandon = 0; this.phase = 'fin'; } }

  /** Secondes depuis le dernier état reçu de l'hôte (0 tant qu'on n'a rien reçu). */
  silence(maintenant: number): number { return this.recuA < 0 ? 0 : Math.max(0, maintenant - this.recuA); }
  /** L'hôte ne répond plus depuis trop longtemps. */
  hotePerdu(maintenant: number): boolean { return this.recuA >= 0 && maintenant - this.recuA > L.absenceS; }

  /** L'état à afficher : le dernier reçu, dont les chronos continuent de tourner un court instant en attendant le suivant
   *  (au-delà, l'image se fige plutôt que d'inventer). Les positions, elles, ne sont jamais inventées. */
  etat(maintenant: number): EtatTapis | null {
    const e = this.recu;
    if (!e) return null;
    const dt = this.phase === 'combat' ? this.age(maintenant) : 0;
    if (dt === 0 || e.phase === 'fin' || e.phase === 'choix') return e;
    const geste = (l: EtatTapis['l'][0]) => ({ ...l, recharge: Math.max(0, l.recharge - dt), ...(l.geste ? { geste: { ...l.geste, age: Math.min(l.geste.duree, l.geste.age + dt) } } : {}) });
    if (e.phase === 'replace') return { ...e, replace: !e.replace ? null : e.replace.arrives ? { ...e.replace, signal: Math.max(0, e.replace.signal - dt) } : e.replace.attente > 0 ? { ...e.replace, attente: Math.max(1e-3, e.replace.attente - dt) } : e.replace };
    return {
      ...e, temps: e.sol?.tombe !== undefined || e.sol?.verdict !== undefined ? e.temps : Math.max(0, e.temps - dt), l: [geste(e.l[0]), geste(e.l[1])],
      scene: e.scene ? { ...e.scene, age: Math.min(e.scene.duree, e.scene.age + dt) } : null,
      sol: e.sol ? { ...e.sol, age: e.sol.age + dt, roule: Math.max(0, e.sol.roule - dt), ...(e.sol.corps?.mouv ? { corps: { ...e.sol.corps, mouv: { ...e.sol.corps.mouv, age: Math.min(e.sol.corps.mouv.duree, e.sol.corps.mouv.age + dt) } } } : {}) } : null,
    };
  }

  /** Le vainqueur dans la vue de l'invité (0 : lui-même ; null : pas fini). */
  vainqueur(): Qui | null { return this.abandon !== null ? autre(this.abandon) : this.phase === 'fin' ? this.recu?.gagnant ?? null : null; }
}
