// La montre connectée (Corentin, 10/12/2026). Règles sans affichage ; chiffres : REGLES.montre ; textes :
// montre-textes.ts (tous les textes y sont, aucun ici).
//
// - Darius remet la montre à la première arrivée sur la piste, avec Cocoach : c'est la première scène du monde.
//   TOUT LE MONDE voit cette scène d'arrivée, une fois (Corentin, 10/12/2026), même un joueur qui avait déjà avancé
//   avant la montre ; pour lui, rien de ce qu'il a déjà fait n'est rejoué ensuite (les déclencheurs déjà vrais sont
//   notés « partis » sans message). Celui qui avait reçu la montre avec l'ancien accueil court voit la scène à son
//   retour (`rattraperAccueil`).
// - La montre est une boîte de messages : chaque message vient d'un correspondant (Darius, Cocoach, JARVIS, Malik,
//   le Rival, Toto, la Maman et le Papa de Coco, Corentin, le facteur, les gardiens des ponts). Il est reçu, puis lu ;
//   l'historique est borné (REGLES.montre.historiqueMax).
// - Les déclencheurs (DECLENCHEURS_MONTRE) : quel fait du jeu fait arriver quel message. Chacun ne part qu'UNE fois : une
//   fois pour toutes (« une »), une fois par jour, une fois par semaine, ou une fois par clé (un lieu du Rival, un
//   gardien, une scène de l'histoire).
// - Le but du moment (objectifMontre) et sa cible : « Y aller » pose la flèche de la mini-carte vers le lieu
//   (versCible donne l'élément à viser depuis l'endroit où se tient le joueur : la porte, le pont, la sortie…).
import { REGLES } from './config';
import { CORRESPONDANTS, GUIDES_MONTRE, MESSAGES_MONTRE, OBJECTIFS_MONTRE, SCENES_MONTRE, type BulleMontre, type Correspondant, type SceneMontre } from './montre-textes';
import type { Lieu } from './monde';

const M = REGLES.montre;
export type { BulleMontre, Correspondant, SceneMontre };

// ---------- L'état sauvegardé ----------

/**
 * Un message reçu. `cle` : ce qui le rend unique (« malik@2026-12-10 », « histoire@h5 ») ; `texte` : son texte
 * (une clé de MESSAGES_MONTRE, ou « scene:h5 ») ; `version` : laquelle de ses versions ; `cible` : où mène « Y aller » ;
 * `mots` : les mots à glisser dans le texte ({lieu}, {gardien}…).
 */
export interface MessageMontre { cle: string; texte: string; version: number; de: Correspondant; jour: string; lu: boolean; cible?: string; mots?: Record<string, string> }
/** `recue` : le jour de la remise (« » : pas encore reçue) ; `partis` : déclencheur → jour (ou semaine) du dernier envoi. */
export interface EtatMontre { recue: string; messages: MessageMontre[]; partis: Record<string, string> }
export const montreVide = (): EtatMontre => ({ recue: '', messages: [], partis: {} });
export const montreRecue = (e: EtatMontre | undefined): boolean => !!e?.recue;

const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const CLE = /^[a-zA-Z0-9@:_.-]{1,60}$/;
// Un correspondant inconnu (ajouté par une version plus récente) est gardé tel quel : la sauvegarde n'efface rien.
const estCorrespondant = (x: unknown): x is Correspondant => typeof x === 'string' && /^[a-z]{1,20}$/.test(x);
/** Le nom et le rôle d'un correspondant (inconnu : son identifiant). */
export const correspondant = (de: Correspondant): { nom: string; role: string } => (Object.prototype.hasOwnProperty.call(CORRESPONDANTS, de) ? CORRESPONDANTS[de] : { nom: de, role: '' });

/** Lecture d'une sauvegarde : valeurs sûres, tailles bornées. Rien d'utilisable : pas de montre. */
export function lireMontre(x: unknown): EtatMontre | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const b = x as Record<string, unknown>, messages: MessageMontre[] = [], partis: Record<string, string> = {};
  for (const m of Array.isArray(b.messages) ? b.messages.slice(-M.historiqueMax) : []) {
    if (!m || typeof m !== 'object') continue;
    const r = m as Record<string, unknown>;
    if (typeof r.cle !== 'string' || !CLE.test(r.cle) || typeof r.texte !== 'string' || !CLE.test(r.texte) || !estCorrespondant(r.de)) continue;
    const mots: Record<string, string> = {};
    if (r.mots && typeof r.mots === 'object') for (const [k, v] of Object.entries(r.mots as Record<string, unknown>).slice(0, 6)) if (/^[a-z]{1,12}$/.test(k) && typeof v === 'string') mots[k] = v.slice(0, 80);
    messages.push({ cle: r.cle, texte: r.texte, version: typeof r.version === 'number' && r.version >= 0 ? Math.floor(r.version) : 0, de: r.de,
      jour: typeof r.jour === 'string' && JOUR.test(r.jour) ? r.jour : '', lu: r.lu === true,
      ...(typeof r.cible === 'string' && CLE.test(r.cible) ? { cible: r.cible } : {}), ...(Object.keys(mots).length ? { mots } : {}) });
  }
  if (b.partis && typeof b.partis === 'object') {
    for (const [k, v] of Object.entries(b.partis as Record<string, unknown>).slice(-M.partisMax)) if (CLE.test(k) && typeof v === 'string' && v.length <= 10) partis[k] = v;
    // La marque de la scène d'arrivée est toujours gardée, même hors de la borne : la scène ne se voit qu'une fois.
    const vue = (b.partis as Record<string, unknown>).accueil;
    if (typeof vue === 'string' && vue.length <= 10) partis.accueil = vue;
  }
  const recue = typeof b.recue === 'string' && JOUR.test(b.recue) ? b.recue : '';
  if (!recue && !messages.length && !Object.keys(partis).length) return undefined;
  return { recue, messages, partis };
}

// ---------- Les textes d'un message ----------

/** Remplace {lieu}, {gardien}… dans un texte ; un mot manquant laisse un texte propre. */
export function remplirTexte(texte: string, mots: Record<string, string> = {}): string {
  return texte.replace(/\{([a-z]+)\}/g, (_, k: string) => mots[k] ?? '').replace(/ {2,}/g, ' ').replace(/ ([,.])/g, '$1');
}
/** La scène d'un message : ses bulles, les mots remplacés. Texte inconnu (version plus récente) : aucune bulle. */
export function sceneMessage(m: Pick<MessageMontre, 'texte' | 'version' | 'mots'>): BulleMontre[] {
  const versions = MESSAGES_MONTRE[m.texte];
  const brut: SceneMontre | undefined = m.texte.startsWith('scene:') ? SCENES_MONTRE[m.texte.slice(6)] : versions?.[m.version % versions.length];
  return (brut ?? []).map((b) => ({ ...b, texte: remplirTexte(b.texte, m.mots) }));
}
/** L'aperçu d'un message dans la liste : le début de sa première bulle. */
export function apercuMessage(m: Pick<MessageMontre, 'texte' | 'version' | 'mots'>): string {
  const t = sceneMessage(m)[0]?.texte ?? '';
  return t.length <= M.apercuMax ? t : `${t.slice(0, M.apercuMax - 1).replace(/[\s,.;:!?«»]+\S*$/, '')}…`;
}

// ---------- Les faits du jeu ----------

/**
 * Ce que la montre regarde du jeu (une photo de la sauvegarde, prise par l'écran du monde).
 * `semaine` : le lundi de la semaine ; `scenes` : les scènes de l'histoire et de la saison en cours (clés de
 * dialogues.ts) ; `gardien` : le prochain gardien de pont à battre (`perso` : son identifiant) ; `rival`, `toto`,
 * `papa` : où ils attendent (`perso` : leur identifiant dans le monde, `lieu` : le nom de l'endroit), sinon null ;
 * `mystere` : une quête mystère proposée par `perso`, ou réussie (à rendre à `perso`).
 */
export interface FaitsMontre {
  jour: string; semaine: string;
  victoires: number; pieces: number; medailles: number; cartes: number;
  cadeau: boolean; recompenses: number;
  equipe: number; placesEquipe: number; fusion: boolean;
  ponts: number; gardien: { perso: string; nom: string; ile: string } | null;
  malik: number; rival: { perso: string; lieu: string } | null; toto: { perso: string; lieu: string } | null; papa: { perso: string; lieu: string } | null;
  maman: boolean; mystere: { etat: 'proposee' | 'reussie'; perso: string; id: string; titre: string } | null;
  nouveautes: number; scenes: readonly string[];
  // Le but du moment (même ordre que le conseil de Darius).
  tournoiNoel: 'inscription' | 'combat' | 'recompense' | null; championnat: number;
  histoire: { id: string; titre: string; objectif: string } | null; quete: { texte: string; reste: number } | null;
  /** Le monde où Darius invite le joueur (mi-parcours atteint, visite guidée pas encore faite) : src/moteur/mondes.ts. */
  mondeSuivant?: { id: string; nom: string } | null;
}
/** Des faits vides (un joueur qui arrive), pour les tests et comme base. */
export const faitsMontreVides = (jour = '2026-12-10', semaine = '2026-12-07'): FaitsMontre => ({
  jour, semaine, victoires: 0, pieces: 0, medailles: 0, cartes: 0, cadeau: false, recompenses: 0, equipe: 0, placesEquipe: 5, fusion: false,
  ponts: 0, gardien: null, malik: 0, rival: null, toto: null, papa: null, maman: false, mystere: null, nouveautes: 0, scenes: [],
  tournoiNoel: null, championnat: 0, histoire: null, quete: null,
});

// ---------- Les déclencheurs ----------

/** Ce qu'un déclencheur envoie : la clé qui le rend unique (« » : une fois pour toutes), le texte, la cible, les mots. */
interface Envoi { cle: string; texte?: string; cible?: string | null; mots?: Record<string, string> }
/**
 * `rythme` : « une » (une fois pour toutes), « jour », « semaine », « cle » (une fois par clé donnée par `quand`).
 * `quand` : les envois dus d'après les faits (aucun : rien à envoyer).
 */
export interface DeclencheurMontre { id: string; de: Correspondant; rythme: 'une' | 'jour' | 'semaine' | 'cle'; quand: (f: FaitsMontre) => Envoi[] }

const S = M.seuils, C = M.cibles;
const si = (oui: boolean, cible?: string | null, mots?: Record<string, string>): Envoi[] => (oui ? [{ cle: '', cible, mots }] : []);
const lance = (f: FaitsMontre) => f.victoires >= 1; // le joueur a gagné son premier combat : les autres peuvent écrire

/** Tous les déclencheurs, dans l'ordre de priorité (le premier dû arrive le premier). */
export const DECLENCHEURS_MONTRE: readonly DeclencheurMontre[] = [
  { id: 'premiereVictoire', de: 'darius', rythme: 'une', quand: (f) => si(lance(f), C.premiereVictoire) },
  { id: 'histoire', de: 'darius', rythme: 'cle', quand: (f) => (lance(f) ? f.scenes.filter((k) => !!SCENES_MONTRE[k]).map((k) => ({ cle: k.replace(/_ami$/, ''), texte: `scene:${k}` })) : []) },
  { id: 'recompense', de: 'darius', rythme: 'une', quand: (f) => si(f.recompenses > 0, C.recompense) },
  { id: 'colis', de: 'facteur', rythme: 'jour', quand: (f) => si(f.cadeau && lance(f), C.colis) },
  { id: 'equipe', de: 'darius', rythme: 'une', quand: (f) => si(lance(f) && f.cartes >= S.cartesEquipe && f.equipe < f.placesEquipe, C.equipe) },
  { id: 'mystere', de: 'darius', rythme: 'cle', quand: (f) => (f.mystere?.etat === 'proposee' ? [{ cle: f.mystere.id, cible: f.mystere.perso }] : []) },
  { id: 'mystereReussie', de: 'darius', rythme: 'cle', quand: (f) => (f.mystere?.etat === 'reussie' ? [{ cle: f.mystere.id, cible: f.mystere.perso, mots: { quete: f.mystere.titre } }] : []) },
  { id: 'club', de: 'darius', rythme: 'une', quand: (f) => si(f.medailles >= REGLES.club.medaillesOuverture, C.club) },
  { id: 'gardien', de: 'gardien', rythme: 'cle', quand: (f) => (f.gardien && f.victoires >= S.pont
    ? [{ cle: f.gardien.perso, texte: f.ponts === 0 && MESSAGES_MONTRE[`gardien:${f.gardien.perso}`] ? `gardien:${f.gardien.perso}` : 'gardien', cible: f.gardien.perso, mots: { gardien: f.gardien.nom, ile: f.gardien.ile } }] : []) },
  { id: 'mondeSuivant', de: 'darius', rythme: 'cle', quand: (f) => (f.mondeSuivant ? [{ cle: f.mondeSuivant.id, cible: C.mondeSuivant, mots: { monde: f.mondeSuivant.nom } }] : []) },
  { id: 'premierPont', de: 'darius', rythme: 'une', quand: (f) => si(f.ponts >= 1, C.premierPont) },
  { id: 'route', de: 'cocoach', rythme: 'une', quand: (f) => si(f.victoires >= S.route, C.route) },
  { id: 'malik', de: 'malik', rythme: 'jour', quand: (f) => si(f.malik > 0 && lance(f), C.malik) },
  { id: 'rival', de: 'rival', rythme: 'cle', quand: (f) => (f.rival ? [{ cle: f.rival.perso, cible: f.rival.perso, mots: { lieu: f.rival.lieu } }] : []) },
  { id: 'fusion', de: 'darius', rythme: 'une', quand: (f) => si(f.fusion && lance(f), C.fusion) },
  { id: 'boutique', de: 'cocoach', rythme: 'une', quand: (f) => si(lance(f) && f.pieces >= S.piecesBoutique, C.boutique) },
  { id: 'toto', de: 'toto', rythme: 'semaine', quand: (f) => (f.toto && f.victoires >= S.proches ? [{ cle: '', cible: f.toto.perso, mots: { lieu: f.toto.lieu } }] : []) },
  { id: 'maman', de: 'maman', rythme: 'semaine', quand: (f) => si(f.maman && f.victoires >= S.proches, C.maman) },
  { id: 'papa', de: 'papa', rythme: 'cle', quand: (f) => (f.papa ? [{ cle: f.papa.perso, cible: f.papa.perso, mots: { lieu: f.papa.lieu } }] : []) },
  { id: 'corentin', de: 'corentin', rythme: 'une', quand: (f) => si(f.victoires >= S.corentin, C.corentin) },
  { id: 'nouveautes', de: 'jarvis', rythme: 'semaine', quand: (f) => si(f.nouveautes > 0 && lance(f), C.nouveautes) },
];
/** Les messages envoyés par un événement de l'écran (pas par les faits) : la remise, un endroit fermé. */
export const HORS_FAITS_MONTRE: Readonly<Record<string, Correspondant>> = { accueil: 'darius', retrouvailles: 'darius', ferme: 'jarvis' };

/** Un message prêt à arriver. `parti` : la clé à noter dans `partis`, et sa valeur. */
export interface ArriveeMontre { message: Omit<MessageMontre, 'lu'>; parti: [string, string] }

const periode = (d: DeclencheurMontre, f: FaitsMontre): string => (d.rythme === 'semaine' ? f.semaine : f.jour);
const clePartie = (d: DeclencheurMontre, e: Envoi): string => (d.rythme === 'cle' ? `${d.id}@${e.cle}` : d.id);
const dejaParti = (etat: EtatMontre, d: DeclencheurMontre, e: Envoi, f: FaitsMontre): boolean => {
  const v = etat.partis[clePartie(d, e)];
  return d.rythme === 'une' || d.rythme === 'cle' ? v !== undefined : v === periode(d, f);
};
// Une version d'un texte, toujours la même pour une clé donnée (sans hasard) : elle change d'un jour à l'autre.
const versionDe = (texte: string, cle: string): number => {
  const n = MESSAGES_MONTRE[texte]?.length ?? 1;
  let h = 0;
  for (const ch of cle) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return n > 1 ? h % n : 0;
};

/** Les messages dus d'après les faits, dans l'ordre de priorité. Rien tant que la montre n'est pas remise. */
export function messagesDus(etat: EtatMontre | undefined, f: FaitsMontre, D: readonly DeclencheurMontre[] = DECLENCHEURS_MONTRE): ArriveeMontre[] {
  if (!etat || !montreRecue(etat)) return [];
  const dus: ArriveeMontre[] = [];
  for (const d of D) for (const e of d.quand(f)) {
    if (dejaParti(etat, d, e, f)) continue;
    const texte = e.texte ?? d.id, unique = d.rythme === 'cle' ? `${d.id}@${e.cle}` : d.rythme === 'une' ? d.id : `${d.id}@${periode(d, f)}`;
    dus.push({ message: { cle: unique, texte, version: versionDe(texte, unique), de: d.de, jour: f.jour, ...(e.cible ? { cible: e.cible } : {}), ...(e.mots ? { mots: e.mots } : {}) },
      parti: [clePartie(d, e), periode(d, f)] });
  }
  return dus;
}

const borner = (messages: MessageMontre[]): MessageMontre[] => messages.slice(-M.historiqueMax);
// La scène d'arrivée ne se voit qu'une fois : sa marque (« accueil ») n'est jamais effacée par la borne.
const bornerPartis = (partis: Record<string, string>): Record<string, string> => {
  const gardes = Object.entries(partis).slice(-M.partisMax);
  return Object.fromEntries(partis.accueil !== undefined && !gardes.some(([k]) => k === 'accueil') ? [['accueil', partis.accueil], ...gardes] : gardes);
};

/** Un message arrive : il est rangé (non lu) et son déclencheur est noté parti. Déjà reçu : seul le déclencheur est noté. */
export function recevoirMessage(etat: EtatMontre, a: ArriveeMontre): EtatMontre {
  const partis = bornerPartis({ ...etat.partis, [a.parti[0]]: a.parti[1] });
  if (!montreRecue(etat) || etat.messages.some((m) => m.cle === a.message.cle)) return { ...etat, partis };
  return { ...etat, messages: borner([...etat.messages, { ...a.message, lu: false }]), partis };
}

/** Un message envoyé par l'écran (« ferme » : JARVIS, au premier endroit fermé). Une seule fois ; null : déjà parti, ou pas de montre. */
export function signalerMontre(etat: EtatMontre | undefined, id: string, jour: string, cible?: string): EtatMontre | null {
  if (!etat || !montreRecue(etat) || !HORS_FAITS_MONTRE[id] || etat.partis[id] !== undefined) return null;
  return recevoirMessage(etat, { message: { cle: id, texte: id, version: 0, de: HORS_FAITS_MONTRE[id], jour, ...(cible ? { cible } : {}) }, parti: [id, jour] });
}

/**
 * La remise de la montre : la scène d'accueil, pour tout le monde (Corentin, 10/12/2026). `ancien` : le joueur avait
 * déjà avancé dans le monde avant elle : il voit la même scène d'arrivée, mais tout ce qui est déjà vrai pour lui est
 * noté parti sans message (rien n'est rejoué) ; `scenesVues` : les scènes de l'histoire qu'il a déjà vues dans
 * l'ancienne version. Nouveau joueur : la scène contient le premier but, donc la première scène de l'histoire
 * n'arrive pas en plus. Déjà remise : rien ne change.
 */
export function remettreMontre(etat: EtatMontre | undefined, f: FaitsMontre, ancien: boolean, scenesVues: readonly string[] = []): EtatMontre {
  if (etat && montreRecue(etat)) return etat;
  const id = 'accueil';
  let e: EtatMontre = { recue: f.jour, messages: [], partis: { ...(etat?.partis ?? {}), [id]: f.jour } };
  if (ancien) {
    for (const a of messagesDus(e, f)) {
      const regle = DECLENCHEURS_MONTRE.find((x) => x.id === a.parti[0].split('@')[0]);
      if (!regle || regle.rythme === 'jour' || regle.rythme === 'semaine') continue; // les messages du jour restent d'actualité
      if (regle.id === 'histoire' && !scenesVues.includes(a.message.cle.slice('histoire@'.length))) continue; // sa scène en cours, pas encore vue : c'est son but
      e = { ...e, partis: { ...e.partis, [a.parti[0]]: a.parti[1] } };
    }
  } else e.partis['histoire@h0'] = f.jour;
  e.messages = [{ cle: id, texte: id, version: 0, de: HORS_FAITS_MONTRE[id], jour: f.jour, lu: false, cible: C.accueil }];
  return { ...e, partis: bornerPartis(e.partis) };
}

/**
 * Le joueur a déjà sa montre, mais n'a jamais eu la scène d'arrivée (il l'avait reçue avec l'ancien accueil court) :
 * elle lui est due, une fois. Rend l'état avec la scène ajoutée à sa boîte (rien d'autre ne change : ses messages,
 * ses déclencheurs et tout ce qu'une version plus récente y a mis sont gardés) ; null : rien à rattraper.
 */
export function rattraperAccueil(etat: EtatMontre | undefined, jour: string): EtatMontre | null {
  if (!etat || !montreRecue(etat) || etat.partis.accueil !== undefined) return null;
  return recevoirMessage(etat, { message: { cle: 'accueil', texte: 'accueil', version: 0, de: HORS_FAITS_MONTRE.accueil, jour, cible: C.accueil }, parti: ['accueil', jour] });
}

// ---------- Lire ----------

export const nonLusMontre = (e: EtatMontre | undefined): number => e?.messages.filter((m) => !m.lu).length ?? 0;
/** Marque un message lu (rend le même état s'il l'était déjà, ou s'il est inconnu). */
export function lireMessage(etat: EtatMontre, cle: string): EtatMontre {
  if (!etat.messages.some((m) => m.cle === cle && !m.lu)) return etat;
  return { ...etat, messages: etat.messages.map((m) => (m.cle === cle ? { ...m, lu: true } : m)) };
}
/** Le dernier message non lu (celui dont la montre montre le visage), sinon null. */
export const dernierNonLu = (e: EtatMontre | undefined): MessageMontre | null => [...(e?.messages ?? [])].reverse().find((m) => !m.lu) ?? null;

/** Une conversation : un correspondant, ses messages du plus ancien au plus récent, ses non-lus. */
export interface ConversationMontre { de: Correspondant; nom: string; role: string; messages: MessageMontre[]; nonLus: number; dernier: MessageMontre }
/** Les conversations, celle du message le plus récent d'abord. */
export function conversationsMontre(e: EtatMontre | undefined): ConversationMontre[] {
  const tous = e?.messages ?? [], par = new Map<Correspondant, MessageMontre[]>();
  for (const m of tous) par.set(m.de, [...(par.get(m.de) ?? []), m]);
  return [...par.entries()].map(([de, messages]) => ({ de, nom: correspondant(de).nom, role: correspondant(de).role, messages, nonLus: messages.filter((m) => !m.lu).length, dernier: messages[messages.length - 1] }))
    .sort((a, b) => tous.indexOf(b.dernier) - tous.indexOf(a.dernier));
}

// ---------- Le but du moment ----------

/** `court` : une ligne, en haut du monde ; `texte` : ce qu'en dit Darius ; `cible` : où mène « Y aller » (null : nulle part). */
export interface ObjectifMontre { id: string; court: string; texte: string; cible: string | null }
const nombre = (t: string, n: number) => t.replace('{n}', String(n)).replace(/\(s\)/g, n > 1 ? 's' : '');
const minuscule = (t: string) => `${t.charAt(0).toLowerCase()}${t.slice(1)}`;
/** Les faits qui décident du but du moment. */
export type FaitsObjectif = Pick<FaitsMontre, 'victoires' | 'cadeau' | 'recompenses' | 'tournoiNoel' | 'championnat' | 'histoire' | 'quete'>;

/**
 * Un seul but à la fois, dans cet ordre : le premier combat (tant qu'aucun n'est gagné), le colis du jour, les
 * récompenses à ouvrir, le Tournoi de Noël où l'on est engagé, le Championnat, la quête de l'histoire, les
 * inscriptions de Noël, la quête du jour, sinon la Route des Nations.
 */
export function objectifMontre(f: FaitsObjectif): ObjectifMontre {
  const O = OBJECTIFS_MONTRE;
  const but = (id: keyof typeof O, cible: string | null, n = 0, mots: Record<string, string> = {}): ObjectifMontre =>
    ({ id, court: nombre(O[id].court, n), texte: remplirTexte(nombre(O[id].texte, n), mots), cible });
  if (f.victoires < 1) return but('premierCombat', C.premierCombat);
  if (f.cadeau) return but('cadeau', C.cadeau);
  if (f.recompenses > 0) return but('recompense', C.recompense, f.recompenses);
  if (f.tournoiNoel === 'combat') return but('noelCombat', C.noel);
  if (f.tournoiNoel === 'recompense') return but('noelRecompense', C.noel);
  if (f.championnat > 0) return but('championnat', C.championnat, f.championnat);
  if (f.histoire) return { id: `histoire:${f.histoire.id}`, court: `Histoire : ${f.histoire.titre}`, texte: `${f.histoire.objectif}. ${GUIDES_MONTRE[f.histoire.id] ?? ''}`.trim(), cible: M.histoire[f.histoire.id] ?? null };
  if (f.tournoiNoel === 'inscription') return but('noelInscription', C.noel);
  if (f.quete) return but('quete', C.quete, 0, { quete: `${minuscule(f.quete.texte)}${f.quete.reste > 1 ? ` (encore ${f.quete.reste})` : ''}` });
  return but('route', C.carriere);
}

// ---------- « Y aller » ----------

/**
 * L'élément à viser dans le lieu `ici` pour rejoindre `cible` : la cible elle-même si elle est là, sinon le premier
 * pas du plus court chemin (la porte du bâtiment, la sortie de la salle, l'entrée du pont, le bateau). Null : cible
 * inconnue, ou aucun chemin à pied.
 */
export function versCible(cible: string | null | undefined, lieux: Record<string, Lieu>, ici: string): string | null {
  if (!cible || !lieux[ici]) return null;
  const but = Object.values(lieux).find((l) => l.objets.some((o) => o.id === cible))?.id;
  if (!but) return null;
  if (but === ici) return cible;
  // Les passages d'un lieu : une porte (interieur), un pont ou un bateau (vers), la sortie d'une salle (dehors).
  const passages = (l: Lieu): { par: string; vers: string }[] => l.objets.flatMap((o) =>
    (o.interieur ? [{ par: o.id, vers: o.interieur }] : o.vers ? [{ par: o.id, vers: o.vers.lieu }] : o.sortie && l.dehors ? [{ par: o.id, vers: l.dehors.lieu }] : []));
  const vus = new Set([ici]);
  let file = passages(lieux[ici]).map((p) => ({ premier: p.par, lieu: p.vers }));
  while (file.length) {
    const suite: typeof file = [];
    for (const p of file) {
      if (vus.has(p.lieu) || !lieux[p.lieu]) continue;
      if (p.lieu === but) return p.premier;
      vus.add(p.lieu);
      for (const q of passages(lieux[p.lieu])) suite.push({ premier: p.premier, lieu: q.vers });
    }
    file = suite;
  }
  return null;
}
