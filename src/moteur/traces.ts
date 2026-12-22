// « Sur les traces de Cocoach » : les 20 missions principales de Saint-Barth (Corentin, 12/12/2026 ;
// docs/monde-ouvert/histoire-guidee.md, parties 4 et 7). Règles sans affichage ; chiffres : REGLES.traces ;
// textes des missions : traces-textes.ts.
//
// - Une mission se joue en PAS, dans l'ordre : parler à quelqu'un (« ! » doré au-dessus de sa tête), faire quelque
//   chose (battre un gardien, gagner un tournoi, trouver un objet…), puis parfois revenir voir quelqu'un (« ? »).
// - Un pas « faire » déjà fait (un pont déjà libre, un club déjà ouvert) passe tout seul : un joueur avancé revit
//   l'histoire nouvelle sans refaire ce qu'il a déjà réussi (QCM de Corentin du 12/12 : « Refaire l'histoire
//   nouvelle »). La prime d'une mission dont la tâche était déjà faite n'est pas redonnée à un joueur converti.
// - Une mission qui commence peut ouvrir un écran du menu (`ouvre`), pour que sa tâche soit possible.
// - Les 33 anciennes quêtes restent, en quêtes secondaires « Leçons » (src/page/histoire.ts).
// - L'état sauvegardé (collection.traces) garde ce qu'il ne connaît pas (champs d'une version plus récente).
import { REGLES } from './config';
import { MISSIONS_SBH } from './traces-textes';

const R = REGLES.traces;

/** Ce qu'un pas « faire » demande. `ancienne` : une ancienne quête de l'histoire (src/page/histoire.ts) ; `toucher` :
 * toucher un élément du monde ; `arrivee` : poser le pied sur Saint-Barth ; `pont` : un pont libre ; `victoire` : une première victoire ; `rival` : battre Enzo ;
 * `visite` : la visite guidée d'un monde (New York) ; `cocoach` : battre Cocoach au bunker, au niveau `grade` (3 :
 * Légendaire, 4 : Champion du Monde), en jouant soi-même (l'ancienne quête `ancienne`, déjà réussie, compte aussi) ;
 * `bientot` : la suite arrive (une mission pas encore écrite) ; `ile` : les cinq lutteurs de l'Île des Lutteurs battus dans une
 * même semaine, au moins une fois (la fin de Saint-Barth, Corentin, 22/12/2026 : « Les deux », le champion ET l'île). */
export type Tache =
  | { type: 'ancienne'; id: string } | { type: 'toucher'; id: string } | { type: 'pont'; id: string }
  | { type: 'arrivee' } | { type: 'victoire' } | { type: 'rival' } | { type: 'visite'; monde: string }
  | { type: 'cocoach'; grade: number; ancienne: string }
  // Les USA (missions 21 à 31) : `lieu` : être dans ce lieu (New York, une gare du métro) ; `arene` : avoir battu ce
  // champion de quartier ; `tour` : être arrivé à cet étage de la Tour des Champions (épreuve des étages) ; `duel` :
  // battre ce personnage (sa carte, son niveau de carte, l'ordinateur), en le touchant (« Combattre »).
  | { type: 'lieu'; lieu: string } | { type: 'arene'; id: string } | { type: 'tour'; etage: number }
  | { type: 'duel'; id: string; carte: string; grade: number; niveau: 'facile' | 'normal' | 'fort' }
  | { type: 'bientot' } | { type: 'ile' };
/** Une réplique d'un dialogue : qui parle (un élément du monde, ou « darius »), et ce qu'il dit. */
export interface Replique { qui: string; texte: string }
/**
 * Un pas. `parler` : aller voir `perso` (un élément du monde, ou un mot-clé résolu par la page : « ludo ») ; son
 * dialogue se joue, le pas est fait. `faire` : la tâche, `cible` où mène « Y aller » (élément, ou « gardien:<pont> »,
 * « rival »), `objectif` ce que dit la bande du haut. `rendre` : revenir voir quelqu'un (signe « ? »).
 */
export type Pas =
  | { type: 'parler'; perso: string; dialogue: readonly Replique[]; rendre?: boolean; objectif: string; image?: string }
  | { type: 'faire'; tache: Tache; cible: string | null; objectif: string; dialogue?: readonly Replique[] };
export interface MissionSbh { n: number; acte: number; titre: string; pas: readonly Pas[]; ouvre?: readonly string[] }

/** `mission` : la mission en cours (0 à 20 ; 21 : Saint-Barth fini) ; `pas` : le pas en cours ; `converti` : venu de
 * l'ancienne histoire ; `sansPrime` : la mission en cours ne donne pas sa prime ; `repere` : victoires contre Enzo au
 * début de la mission du Rival ; `faits` : tâches réussies retenues (anciennes quêtes, éléments touchés). */
export interface EtatTraces { mission: number; pas: number; converti: boolean; sansPrime: boolean; repere: number; faits: string[]; [inconnu: string]: unknown }
export const tracesVides = (): EtatTraces => ({ mission: 0, pas: 0, converti: false, sansPrime: false, repere: 0, faits: [] });

export const MISSIONS: readonly MissionSbh[] = MISSIONS_SBH;
export const NB_MISSIONS = MISSIONS.length;
/** La dernière mission de Saint-Barth (le champion) et celle des USA (le champion universitaire). */
export const FIN_SBH = R.finSbh, FIN_USA = R.finUsa;
export const sbhFini = (e: EtatTraces | undefined): boolean => (e?.mission ?? 0) > FIN_SBH;
export const usaFini = (e: EtatTraces | undefined): boolean => (e?.mission ?? 0) > FIN_USA;
/** Le fait retenu quand le joueur gagne un duel d'histoire. */
export const faitDuel = (id: string): string => `duel:${id}`;
/** Le quad de Cocoach est réparé (mission 15 finie). */
export const aLeQuad = (e: EtatTraces | undefined): boolean => (e?.mission ?? 0) > R.missionQuad;
/** Le bunker est ouvert (mission du cocotier tombé finie) : Cocoach y attend le joueur. */
export const bunkerOuvertTraces = (e: EtatTraces | undefined): boolean => (e?.mission ?? 0) >= R.missionBunker;
/** Le fait retenu quand le joueur bat les cinq lutteurs de l'Île des Lutteurs dans une même semaine (une fois suffit). */
export const FAIT_ILE = 'ile-lutteurs';
/** Le fait retenu quand le joueur bat Cocoach au bunker à ce niveau. */
export const faitCocoach = (grade: number): string => `cocoach:${grade}`;
/** Le duel d'histoire que demande le pas en cours (qui, sa carte, son niveau), sinon null. */
export function duelTraces(e: EtatTraces | undefined): Extract<Tache, { type: 'duel' }> | null {
  const p = pasDe(e);
  return p?.type === 'faire' && p.tache.type === 'duel' ? p.tache : null;
}
/** Le combat de Cocoach que demande le pas en cours (son niveau), sinon null. */
export function epreuveCocoach(e: EtatTraces | undefined): number | null {
  const p = pasDe(e);
  return p?.type === 'faire' && p.tache.type === 'cocoach' ? p.tache.grade : null;
}

const ID = /^[a-zA-Z0-9@:_.-]{1,60}$/;
const INTERDITS = new Set(['__proto__', 'constructor', 'prototype']);
const entier = (x: unknown, min: number, max: number): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, Math.floor(x))) : min);

/** Lecture d'une sauvegarde : valeurs sûres, bornées ; un champ inconnu est gardé tel quel. */
export function lireTraces(x: unknown): EtatTraces | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
  const b = x as Record<string, unknown>, e = tracesVides();
  for (const [k, v] of Object.entries(b)) if (!INTERDITS.has(k) && !(k in e) && v !== undefined) e[k] = v;
  // Une mission d'une version plus récente (au-delà de la nôtre) est gardée : on ne recule jamais le joueur.
  e.mission = entier(b.mission, 0, R.missionMax);
  e.pas = entier(b.pas, 0, 9);
  e.converti = b.converti === true;
  e.sansPrime = b.sansPrime === true;
  e.repere = entier(b.repere, 0, 1e6);
  e.faits = Array.isArray(b.faits) ? [...new Set(b.faits.filter((v): v is string => typeof v === 'string' && ID.test(v)))].slice(-R.faitsMax) : [];
  return e;
}

/**
 * Le premier état d'un joueur. Un joueur neuf commence au départ (mission 0). Un joueur qui avait déjà commencé
 * l'ancienne histoire (ou gagné un combat) est déjà sur l'île : il commence à la mission 1, Quentin.
 */
export function convertirTraces(ancien: { etape: number; victoires: number }): EtatTraces {
  const deja = ancien.etape > 0 || ancien.victoires > 0;
  return { ...tracesVides(), mission: deja ? 1 : 0, converti: deja };
}

// ---------- Où en est le joueur ----------

/** Les faits qui décident des tâches. `anciennes` : ids des anciennes quêtes réussies ; `pontsLibres` : ids des ponts
 * libres ; `visites` : mondes dont la visite guidée est faite ; `rival` : victoires contre Enzo ; `surIle` : le joueur
 * a posé le pied sur Saint-Barth. */
export interface FaitsTraces {
  victoires: number; anciennes: readonly string[]; pontsLibres: readonly string[]; visites: readonly string[]; rival: number; surIle: boolean;
  /** Les USA : le lieu où est le joueur, les champions de quartier battus, l'étage atteint dans la tour. */
  ici?: string | null; arenes?: readonly string[]; etageTour?: number;
  /** L'Île des Lutteurs : la sauvegarde de l'île montre une semaine où les cinq ont été battus (src/moteur/ile-lutteurs.ts). */
  ileLutteurs?: boolean;
}
export const faitsTracesVides = (): FaitsTraces => ({ victoires: 0, anciennes: [], pontsLibres: [], visites: [], rival: 0, surIle: false, ici: null, arenes: [], etageTour: 1 });

export function tacheFaite(t: Tache, e: EtatTraces, f: FaitsTraces): boolean {
  switch (t.type) {
    case 'ancienne': return f.anciennes.includes(t.id) || e.faits.includes(t.id);
    case 'toucher': return e.faits.includes(`toucher:${t.id}`);
    case 'pont': return f.pontsLibres.includes(t.id);
    case 'arrivee': return f.surIle;
    case 'victoire': return f.victoires >= 1 && f.surIle;
    case 'rival': return f.rival > e.repere;
    case 'visite': return f.visites.includes(t.monde);
    case 'cocoach': return e.faits.includes(faitCocoach(t.grade)) || f.anciennes.includes(t.ancienne);
    case 'lieu': return f.ici === t.lieu;
    case 'arene': return !!f.arenes?.includes(t.id);
    case 'tour': return (f.etageTour ?? 1) >= t.etage;
    case 'duel': return e.faits.includes(faitDuel(t.id));
    case 'bientot': return false;
    case 'ile': return e.faits.includes(FAIT_ILE) || !!f.ileLutteurs;
  }
}

export const missionDe = (e: EtatTraces | undefined): MissionSbh | null => MISSIONS[e?.mission ?? 0] ?? null;
export const pasDe = (e: EtatTraces | undefined): Pas | null => missionDe(e)?.pas[e?.pas ?? 0] ?? null;

/** Une mission terminée : son numéro, sa prime (0 : pas redonnée). */
export interface MissionFinie { n: number; titre: string; pieces: number }

/** Passe au pas suivant ; une mission finie passe à la suivante (et ce qui s'ouvre est noté). */
function suivant(e: EtatTraces, f: FaitsTraces, finies: MissionFinie[], ouverts: string[]): EtatTraces {
  const m = missionDe(e)!;
  if (e.pas + 1 < m.pas.length) return { ...e, pas: e.pas + 1 };
  finies.push({ n: m.n, titre: m.titre, pieces: e.sansPrime ? 0 : (R.primes[m.n] ?? 0) });
  return commencer({ ...e, mission: e.mission + 1, pas: 0 }, f, ouverts);
}

/** Une mission commence : ce qu'elle ouvre, le repère du Rival, et la prime d'un joueur converti dont la tâche est déjà faite. */
function commencer(e: EtatTraces, f: FaitsTraces, ouverts: string[]): EtatTraces {
  const m = missionDe(e);
  if (!m) return { ...e, sansPrime: false };
  ouverts.push(...(m.ouvre ?? []));
  const taches = m.pas.flatMap((p) => (p.type === 'faire' ? [p.tache] : []));
  const repere = taches.some((t) => t.type === 'rival') ? f.rival : e.repere;
  const deja = taches.length > 0 && taches.every((t) => tacheFaite(t, { ...e, repere }, f));
  return { ...e, repere, sansPrime: e.converti && deja };
}

export interface Avancee { etat: EtatTraces; finies: MissionFinie[]; ouverts: string[] }

/** Fait passer tous les pas « faire » déjà réussis (sans toucher aux dialogues, qui demandent d'aller voir quelqu'un). */
export function avancerTraces(e0: EtatTraces, f: FaitsTraces): Avancee {
  let e = e0;
  const finies: MissionFinie[] = [], ouverts: string[] = [];
  for (let garde = 0; garde < 100; garde++) {
    const p = pasDe(e);
    if (!p || p.type !== 'faire' || !tacheFaite(p.tache, e, f)) break;
    e = suivant(e, f, finies, ouverts);
  }
  return { etat: e, finies, ouverts };
}

/**
 * Le joueur parle à `perso` (ou touche l'élément `perso`). Si c'est le pas en cours, rend le dialogue à jouer et
 * l'avancée ; sinon null. `alias` : les mots-clés de personnages résolus par la page (« ludo » → l'étal de la semaine).
 */
export function parlerTraces(e: EtatTraces, perso: string, f: FaitsTraces, alias: Record<string, string | null> = {}): { dialogue: readonly Replique[]; image?: string; avancee: Avancee } | null {
  const p = pasDe(e);
  if (!p) return null;
  if (p.type === 'parler') {
    if ((alias[p.perso] ?? p.perso) !== perso) return null;
    const ouverts: string[] = [], finies: MissionFinie[] = [];
    const apres = avancerTraces(suivant(e, f, finies, ouverts), f);
    return { dialogue: p.dialogue, image: p.image, avancee: { etat: apres.etat, finies: [...finies, ...apres.finies], ouverts: [...ouverts, ...apres.ouverts] } };
  }
  if (p.tache.type === 'toucher' && p.tache.id === perso) {
    const fait = { ...e, faits: [...e.faits, `toucher:${perso}`].slice(-R.faitsMax) };
    return { dialogue: p.dialogue ?? [], avancee: avancerTraces(fait, f) };
  }
  return null;
}

/** Retient une ancienne quête réussie pendant la partie (même si l'ancienne histoire n'en est pas encore là). */
export function noterFaitTraces(e: EtatTraces, id: string): EtatTraces {
  return e.faits.includes(id) ? e : { ...e, faits: [...e.faits, id].slice(-R.faitsMax) };
}

/** Les anciennes quêtes que les missions demandent (à surveiller pendant la partie). */
export const ANCIENNES_SUIVIES: readonly string[] = [...new Set(MISSIONS.flatMap((m) => m.pas.flatMap((p) => (p.type === 'faire' && p.tache.type === 'ancienne' ? [p.tache.id] : []))))];

/** Ce que montre la bande du haut : la mission, le pas, où aller, qui porte le signe, et s'il faut revenir le voir. */
export interface VueTraces { n: number; titre: string; objectif: string; cible: string | null; perso: string | null; rendre: boolean }
export function vueTraces(e: EtatTraces | undefined, alias: Record<string, string | null> = {}): VueTraces | null {
  const m = missionDe(e), p = pasDe(e);
  if (!m || !p) return null;
  const res = (x: string | null) => (x === null ? null : x in alias ? alias[x] : x);
  if (p.type === 'parler') { const qui = res(p.perso); return { n: m.n, titre: m.titre, objectif: p.objectif, cible: qui, perso: qui, rendre: !!p.rendre }; }
  const cible = res(p.cible);
  // Pas de signe au-dessus d'un fantôme de l'Île des Lutteurs : c'est au joueur de trouver celui du jour.
  return { n: m.n, titre: m.titre, objectif: p.objectif, cible, perso: p.tache.type === 'toucher' || p.tache.type === 'ile' ? null : cible, rendre: false };
}
