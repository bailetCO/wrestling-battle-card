// Carte Personnage (29/11/2026) : le lutteur du joueur, créé au début du jeu avec Darius.
// - Illustration : celle d'une carte commune, au choix (les niveaux gagnés par fusion gardent les
//   illustrations de cette carte).
// - Chiffres (endurance, force, récupération) et style : ceux de la commune choisie (moins
//   REGLES.personnage.malusStats, aujourd'hui 0).
// - Nom : le pseudo du coach. Nation : au choix du joueur (noms locaux des actions, bonus de nation).
// - Actions : 3 au choix (au moins une de la famille spéciale de la carte), la 4e se débloque à la fin
//   du tutoriel (tout de suite si le tutoriel est déjà fini). Choix libre parmi les 15 actions
//   ordinaires, jamais d'action de Champion du Monde (30/11/2026). Au moins
//   REGLES.personnage.actionsDeLaCarte actions de la carte d'origine (0 : aucune obligation).
// Tant qu'elle n'a pas ses 4 actions, la carte n'est pas encore dans la collection (elle ne peut pas
// combattre). Elle ne se joue pas en ligne pour l'instant : l'adversaire ne la connaît pas.
// Aucune règle de combat ici : le moteur la traite comme les autres cartes.

import { ACTIONS, ACTIONS_POUR_TOUS, ACTION_CHAMPION, CARTES_SPECIALES, LUTTEURS, NATIONS, REGLES, TAILLE_DECK, type DefLutteur, type IdAction } from '../moteur';
import { ILLUSTRATIONS_STUDIO } from './illustrations-studio';
import { CARTES_STYLE_CARTE, prechargerStyle } from './style-carte-affichage';

export const ID_PERSONNAGE = 'personnage';

export interface EtatPersonnage {
  source: string; // identifiant de la carte commune dont il prend l'illustration et les chiffres
  nation: string; // nation choisie
  actions: IdAction[]; // 3 actions, puis 4 (le deck de départ)
  deblocages: IdAction[]; // actions débloquées par fusion, dans l'ordre (choisies au moment de la fusion)
  // Lots B et C (29/11/2026) :
  nations: string[]; // nations qui comptent pour lui (5 combats gagnés avec lui), dans l'ordre
  carriere: { nation: string; propre: boolean } | null; // nation de la Carrière en cours : tous ses combats gagnés avec lui jusqu'ici ?
  rejeu: { nation: string; rang: number } | null; // nation déjà battue rejouée avec lui : prochain adversaire (0 à 4)
  quete: number; // quête en cours parmi les 25 (25 : toutes réussies)
  progres: number; // avancée de la quête en cours (quêtes à compteur)
  victoires: number; // combats gagnés avec lui (tous modes)
  jour: { jour: string; progres: number[]; faites: boolean[] }; // quêtes du jour du personnage
  semaine: { semaine: string; progres: number; faite: boolean }; // quête de la semaine
  // Cycle de sa Carrière (1er/12/2026) : nations battues dans le cycle en cours, étape de la mini-saison
  // (0 à 3, après les 12 nations), cycles terminés (Jeux gagnés).
  cycleNations: string[];
  mini: number;
  cycle: number;
}

// L'état de départ (sans quêtes ni nations).
export function etatPersonnage(source: string, nation: string, actions: IdAction[]): EtatPersonnage {
  return {
    source, nation, actions: [...actions], deblocages: [], nations: [], carriere: null, rejeu: null, quete: 0, progres: 0, victoires: 0,
    jour: { jour: '', progres: [], faites: [] }, semaine: { semaine: '', progres: 0, faite: false },
    cycleNations: [], mini: 0, cycle: 0,
  };
}

// Les cartes communes dont l'illustration peut être choisie.
export const communesIllustrees = (): DefLutteur[] => LUTTEURS.filter((l) => l.rarete === 'commune' && !!ILLUSTRATIONS_STUDIO[l.id]);

// Les actions de Champion du Monde (réservées aux Champions du Monde) : jamais pour le personnage.
export const ACTIONS_CHAMPION: ReadonlySet<IdAction> = new Set(Object.values(ACTION_CHAMPION));
// Les actions que le personnage peut prendre (les 15 actions ordinaires).
// (Le Tricotage et la Fuite stratégique, jouables par tous, ne se choisissent pas.)
export const TOUTES_ACTIONS = (Object.keys(ACTIONS) as IdAction[]).filter((a) => !ACTIONS_CHAMPION.has(a) && !ACTIONS_POUR_TOUS.includes(a));
// Les 4 actions de départ de la carte d'origine (il en garde au moins 2).
export const actionsDeLaCarte = (source: string): IdAction[] => [...(LUTTEURS.find((l) => l.id === source)?.actions ?? [])];
// Les actions qu'il peut débloquer par fusion : les actions ordinaires qu'il n'a pas encore.
export function deblocagesPossibles(p: Pick<EtatPersonnage, 'source' | 'actions' | 'deblocages'>): IdAction[] {
  return TOUTES_ACTIONS.filter((a) => !p.actions.includes(a) && !p.deblocages.includes(a));
}

// Actions données à la création (06/12/2026, choix de Corentin : le joueur ne les choisit plus) : une par
// famille (attaque, défense, contre, feinte), celle de sa carte d'origine ; si sa carte n'en a pas dans une
// famille, l'action la moins chère de cette famille.
const FAMILLES_DECK = ['attaque', 'defense', 'contre', 'feinte'] as const;
export function actionsAuto(source: string): IdAction[] {
  const carte = actionsDeLaCarte(source).filter((a) => !ACTIONS_CHAMPION.has(a));
  return FAMILLES_DECK.map((f) => carte.find((a) => ACTIONS[a].famille === f)
    ?? TOUTES_ACTIONS.filter((a) => ACTIONS[a].famille === f).sort((a, b) => ACTIONS[a].cout - ACTIONS[b].cout)[0]);
}

// Un personnage créé avec 3 actions (avant le 06/12/2026, il attendait sa 4e) : complété d'office, d'abord
// avec l'action automatique d'une famille qui lui manque.
export function completerActions(source: string, actions: IdAction[]): IdAction[] {
  const res = [...actions];
  const auto = actionsAuto(source);
  for (const a of auto) if (res.length < TAILLE_DECK && !res.includes(a) && !res.some((x) => ACTIONS[x].famille === ACTIONS[a].famille)) res.push(a);
  for (const a of [...auto, ...TOUTES_ACTIONS]) if (res.length < TAILLE_DECK && !res.includes(a)) res.push(a);
  return res;
}

// Le choix des actions est-il permis ? (null si oui, sinon la raison)
export function verifierActionsPersonnage(source: string, actions: IdAction[], nombre: number): string | null {
  const s = LUTTEURS.find((l) => l.id === source);
  if (!s) return 'Carte inconnue.';
  if (actions.length !== nombre) return `Choisis exactement ${nombre} actions.`;
  if (new Set(actions).size !== actions.length) return 'Chaque action ne peut être prise qu\'une fois.';
  if (actions.some((a) => !ACTIONS[a])) return 'Action inconnue.';
  if (actions.some((a) => ACTIONS_CHAMPION.has(a))) return 'Les actions de Champion du Monde sont réservées aux Champions du Monde.';
  if (!actions.some((a) => ACTIONS[a].famille === s.familleSpeciale)) return 'Il faut au moins une action de la famille de l\'action spéciale.';
  const min = REGLES.personnage.actionsDeLaCarte;
  if (actions.filter((a) => s.actions.includes(a)).length < min) return `Garde au moins ${min} actions de sa carte d'origine.`;
  return null;
}

// Un personnage créé avant l'équilibrage du 30/11/2026 (actions de Champion, moins de 2 actions de sa
// carte) : ses actions sont remises en règle, sa progression est gardée. Ses choix permis sont gardés
// en priorité ; le reste est complété avec les actions de sa carte d'origine.
export function actionsEnRegle(source: string, actions: IdAction[]): IdAction[] {
  if (!verifierActionsPersonnage(source, actions, actions.length)) return actions;
  const s = LUTTEURS.find((l) => l.id === source);
  if (!s) return actions;
  const n = actions.length;
  const permises = actions.filter((a) => !ACTIONS_CHAMPION.has(a));
  const res = permises.filter((a) => s.actions.includes(a));
  for (const a of s.actions) if (res.length < REGLES.personnage.actionsDeLaCarte && !res.includes(a)) res.push(a);
  // La famille spéciale en premier parmi les choix libres gardés.
  const libres = permises.filter((a) => !s.actions.includes(a)).sort((a, b) => Number(ACTIONS[b].famille === s.familleSpeciale) - Number(ACTIONS[a].famille === s.familleSpeciale));
  for (const a of libres) if (res.length < n) res.push(a);
  for (const a of s.actions) if (res.length < n && !res.includes(a)) res.push(a);
  return verifierActionsPersonnage(source, res, n) ? s.actions.slice(0, n) : res;
}

// Un état de personnage lu dans une sauvegarde, ou null s'il n'est pas valide.
export function personnageValide(x: unknown): EtatPersonnage | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Record<string, unknown>;
  if (typeof p.source !== 'string' || !communesIllustrees().some((l) => l.id === p.source)) return null;
  if (typeof p.nation !== 'string' || !NATIONS.some((n) => n.id === p.nation)) return null;
  const liste = (v: unknown) => (Array.isArray(v) ? v.filter((a): a is IdAction => typeof a === 'string' && a in ACTIONS) : []);
  const lues = liste(p.actions);
  if (lues.length < TAILLE_DECK - 1 || lues.length > TAILLE_DECK) return null;
  if (new Set(lues).size !== lues.length) return null;
  const src = LUTTEURS.find((l) => l.id === p.source)!;
  if (!lues.some((a) => ACTIONS[a].famille === src.familleSpeciale)) return null; // jamais permis : abîmé ou triché
  const actions = actionsEnRegle(p.source, lues);
  if (verifierActionsPersonnage(p.source, actions, actions.length)) return null;
  const e = etatPersonnage(p.source, p.nation, actions);
  // Actions débloquées : jamais une action de Champion du Monde (oubliée, à choisir à nouveau).
  for (const a of liste(p.deblocages)) if (e.deblocages.length < 4 && deblocagesPossibles(e).includes(a)) e.deblocages.push(a);
  const entier = (v: unknown, max = 1e9) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0);
  const nation = (v: unknown): v is string => typeof v === 'string' && NATIONS.some((n) => n.id === v);
  e.nations = [...new Set(Array.isArray(p.nations) ? p.nations.filter(nation) : [])];
  const ca = p.carriere as { nation?: unknown; propre?: unknown } | null;
  if (ca && nation(ca.nation)) e.carriere = { nation: ca.nation, propre: ca.propre === true };
  const re = p.rejeu as { nation?: unknown; rang?: unknown } | null;
  if (re && nation(re.nation)) e.rejeu = { nation: re.nation, rang: entier(re.rang, 4) };
  e.quete = entier(p.quete, 25);
  e.progres = entier(p.progres);
  e.victoires = entier(p.victoires);
  const j = p.jour as { jour?: unknown; progres?: unknown; faites?: unknown } | null;
  if (j && typeof j.jour === 'string') e.jour = { jour: j.jour, progres: Array.isArray(j.progres) ? j.progres.map((x) => entier(x)) : [], faites: Array.isArray(j.faites) ? j.faites.map((x) => x === true) : [] };
  const s = p.semaine as { semaine?: unknown; progres?: unknown; faite?: unknown } | null;
  if (s && typeof s.semaine === 'string') e.semaine = { semaine: s.semaine, progres: entier(s.progres), faite: s.faite === true };
  // Cycle (1er/12/2026) : avant, pas de cycle : les nations déjà comptées forment le 1er cycle.
  e.cycleNations = Array.isArray(p.cycleNations) ? [...new Set(p.cycleNations.filter(nation))] : [...e.nations];
  e.mini = entier(p.mini, REGLES.personnage.miniSaison.length - 1);
  e.cycle = entier(p.cycle, 10000);
  return e;
}

export const personnageComplet = (p: EtatPersonnage | null): p is EtatPersonnage => !!p && p.actions.length === TAILLE_DECK;

// La carte du personnage (null tant qu'il n'a pas ses 4 actions).
export function defPersonnage(p: EtatPersonnage | null, coach: string | null): DefLutteur | null {
  if (!personnageComplet(p)) return null;
  const s = LUTTEURS.find((l) => l.id === p.source)!;
  const n = NATIONS.find((x) => x.id === p.nation)!;
  const k = 1 - REGLES.personnage.malusStats;
  return {
    ...s, enduranceMax: Math.round(s.enduranceMax * k), force: Math.round(s.force * k), recuperation: Math.round(s.recuperation * k * 100) / 100,
    id: ID_PERSONNAGE, nom: coach || 'Mon lutteur', origine: n.nom, nation: n.id, rarete: 'commune', depart: false,
    actions: [...p.actions], actionsPossibles: [...p.actions], deblocages: [...p.deblocages], actionChampion: undefined,
  };
}

// Rend la carte connue du jeu (collection, combats, sauvegarde), ou l'oublie s'il n'y en a pas
// (autre compte sur le même téléphone). À rappeler après chaque changement (pseudo, actions).
// Toutes les illustrations d'une carte Personnage (chaque rareté, présentation, visage), préparées au
// style dessiné à l'avance (30/11/2026) : au lancement pour ma carte, avant le combat pour un adversaire.
function prechargerIllustrations(source: string) {
  const s = ILLUSTRATIONS_STUDIO[source];
  if (!s) return;
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './'; // même adresse que portrait.ts
  const dossier = `${base}${s.dossier}`;
  prechargerStyle([...s.niveaux.map((n) => `${dossier}${n}.webp`), `${dossier}presentation-mini.webp`, `${dossier}visage.webp`]);
}

// La commune d'origine de chaque carte Personnage connue du jeu (la mienne, adversaire en ligne, lutteurs
// d'un clan), par identifiant de carte : sa puissance affichée est celle de cette commune (30/11/2026).
export const SOURCES_PERSONNAGE: Record<string, string> = {};

export function enregistrerPersonnage(p: EtatPersonnage | null, coach: string | null): DefLutteur | null {
  const i = CARTES_SPECIALES.findIndex((l) => l.id === ID_PERSONNAGE);
  if (i >= 0) CARTES_SPECIALES.splice(i, 1);
  delete ILLUSTRATIONS_STUDIO[ID_PERSONNAGE];
  CARTES_STYLE_CARTE.delete(ID_PERSONNAGE);
  const def = defPersonnage(p, coach);
  if (!def) return null;
  CARTES_STYLE_CARTE.add(ID_PERSONNAGE); // filtre « style carte » sur ses illustrations
  prechargerIllustrations(p!.source);
  CARTES_SPECIALES.push(def);
  SOURCES_PERSONNAGE[ID_PERSONNAGE] = p!.source;
  const studio = ILLUSTRATIONS_STUDIO[p!.source];
  if (studio) ILLUSTRATIONS_STUDIO[ID_PERSONNAGE] = studio;
  return def;
}

// ---------- Création (modifient la collection) ----------

// Ce qu'il faut savoir de la collection (type à part : pas d'import circulaire avec collection.ts).
interface CollectionPerso {
  coach: string | null;
  tutorielFini: boolean;
  personnage: EtatPersonnage | null;
  exemplaires: Record<string, number>;
}

// Crée le personnage : ses 4 actions sont données d'office (actionsAuto). null si c'est fait, sinon la raison.
export function creerPersonnage(c: CollectionPerso, source: string, nation: string, actions: IdAction[] = actionsAuto(source)): string | null {
  if (c.personnage) return 'Ton personnage est déjà créé.';
  if (!communesIllustrees().some((l) => l.id === source)) return 'Choisis une illustration.';
  if (!NATIONS.some((n) => n.id === nation)) return 'Choisis ta nation.';
  const erreur = verifierActionsPersonnage(source, actions, TAILLE_DECK);
  if (erreur) return erreur;
  c.personnage = etatPersonnage(source, nation, actions);
  terminer(c);
  return null;
}

function terminer(c: CollectionPerso) {
  const def = enregistrerPersonnage(c.personnage, c.coach);
  if (def) c.exemplaires[ID_PERSONNAGE] = Math.max(1, c.exemplaires[ID_PERSONNAGE] ?? 0);
}

// ---------- En ligne (29/11/2026) ----------
// L'autre téléphone ne connaît pas la carte Personnage : on lui envoie sa fiche avec le choix du
// lutteur. Il la vérifie et la reconstruit (chiffres de la commune d'origine : rien à gonfler), sous
// un identifiant à part (les deux joueurs peuvent avoir chacun leur personnage).

export const ID_ADVERSE = 'personnage-ami';

export interface FichePerso { s: string; n: string; a: IdAction[]; d: IdAction[]; no: string }

export function fichePersonnage(p: EtatPersonnage | null, coach: string | null): FichePerso | null {
  if (!personnageComplet(p)) return null;
  return { s: p.source, n: p.nation, a: [...p.actions], d: [...p.deblocages], no: coach || 'Mon lutteur' };
}

// La carte décrite par une fiche reçue (vérifiée), avec cet identifiant ; null si la fiche n'est pas
// valide. `grade` : celui annoncé (les actions débloquées en plus sont ignorées).
export function defDepuisFiche(f: unknown, id: string, grade = 1): DefLutteur | null {
  if (!f || typeof f !== 'object') return null;
  const x = f as Record<string, unknown>;
  const p = personnageValide({ source: x.s, nation: x.n, actions: x.a, deblocages: x.d });
  if (!personnageComplet(p)) return null;
  p.deblocages = p.deblocages.slice(0, Math.max(0, Math.floor(grade) - 1));
  const nom = typeof x.no === 'string' && x.no.trim() ? x.no.trim().slice(0, 16) : 'Lutteur';
  return { ...defPersonnage(p, nom)!, id };
}

// Rend connue la carte décrite par une fiche, sous cet identifiant (son illustration comprise).
// null si la fiche n'est pas valide. Sert à l'adversaire en ligne et aux lutteurs de la guerre de clan.
export function enregistrerFiche(f: unknown, id: string, grade: number): DefLutteur | null {
  const i = CARTES_SPECIALES.findIndex((l) => l.id === id);
  if (i >= 0) CARTES_SPECIALES.splice(i, 1);
  delete ILLUSTRATIONS_STUDIO[id];
  CARTES_STYLE_CARTE.delete(id);
  const def = defDepuisFiche(f, id, grade);
  if (!def) return null;
  CARTES_SPECIALES.push(def);
  CARTES_STYLE_CARTE.add(id); // filtre « style carte » sur ses illustrations
  prechargerIllustrations((f as FichePerso).s);
  SOURCES_PERSONNAGE[id] = (f as FichePerso).s;
  const studio = ILLUSTRATIONS_STUDIO[(f as FichePerso).s];
  if (studio) ILLUSTRATIONS_STUDIO[id] = studio;
  return def;
}
export const enregistrerAdverse = (f: unknown) => enregistrerFiche(f, ID_ADVERSE, 5);

// Aperçu de la carte pendant la création (30/11/2026) : identifiant à part, pour que l'illustration choisie
// y prenne le filtre « style carte » sans toucher la carte commune d'origine.
export const ID_APERCU_PERSO = 'personnage-apercu';
export function apercuPersonnage(def: DefLutteur): DefLutteur {
  delete ILLUSTRATIONS_STUDIO[ID_APERCU_PERSO];
  const studio = ILLUSTRATIONS_STUDIO[def.id];
  if (studio) ILLUSTRATIONS_STUDIO[ID_APERCU_PERSO] = studio;
  SOURCES_PERSONNAGE[ID_APERCU_PERSO] = def.id;
  CARTES_STYLE_CARTE.add(ID_APERCU_PERSO);
  return { ...def, id: ID_APERCU_PERSO };
}
