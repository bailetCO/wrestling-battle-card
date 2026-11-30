// Carte Personnage (29/11/2026) : le lutteur du joueur, créé au début du jeu avec Darius.
// - Illustration : celle d'une carte commune, au choix (les niveaux gagnés par fusion gardent les
//   illustrations de cette carte).
// - Chiffres (endurance, force, récupération) et style : ceux de la commune choisie.
// - Nom : le pseudo du coach. Nation : au choix du joueur (noms locaux des actions, bonus de nation).
// - Actions : 3 au choix parmi toutes celles du jeu (au moins une de la famille spéciale de la carte),
//   la 4e se débloque à la fin du tutoriel (tout de suite si le tutoriel est déjà fini).
// Tant qu'elle n'a pas ses 4 actions, la carte n'est pas encore dans la collection (elle ne peut pas
// combattre). Elle ne se joue pas en ligne pour l'instant : l'adversaire ne la connaît pas.
// Aucune règle de combat ici : le moteur la traite comme les autres cartes.

import { ACTIONS, CARTES_SPECIALES, LUTTEURS, NATIONS, TAILLE_DECK, type DefLutteur, type IdAction } from '../moteur';
import { ILLUSTRATIONS_STUDIO } from './illustrations-studio';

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
}

// L'état de départ (sans quêtes ni nations).
export function etatPersonnage(source: string, nation: string, actions: IdAction[]): EtatPersonnage {
  return {
    source, nation, actions: [...actions], deblocages: [], nations: [], carriere: null, rejeu: null, quete: 0, progres: 0, victoires: 0,
    jour: { jour: '', progres: [], faites: [] }, semaine: { semaine: '', progres: 0, faite: false },
  };
}

// Les cartes communes dont l'illustration peut être choisie.
export const communesIllustrees = (): DefLutteur[] => LUTTEURS.filter((l) => l.rarete === 'commune' && !!ILLUSTRATIONS_STUDIO[l.id]);

export const TOUTES_ACTIONS = Object.keys(ACTIONS) as IdAction[];

// Nombre d'actions à choisir à la création : 3, ou 4 si le tutoriel est déjà fini.
export const actionsACreer = (tutorielFini: boolean) => (tutorielFini ? TAILLE_DECK : TAILLE_DECK - 1);

// Le choix des actions est-il permis ? (null si oui, sinon la raison)
export function verifierActionsPersonnage(source: string, actions: IdAction[], nombre: number): string | null {
  const s = LUTTEURS.find((l) => l.id === source);
  if (!s) return 'Carte inconnue.';
  if (actions.length !== nombre) return `Choisis exactement ${nombre} actions.`;
  if (new Set(actions).size !== actions.length) return 'Chaque action ne peut être prise qu\'une fois.';
  if (actions.some((a) => !ACTIONS[a])) return 'Action inconnue.';
  if (!actions.some((a) => ACTIONS[a].famille === s.familleSpeciale)) return 'Il faut au moins une action de la famille de l\'action spéciale.';
  return null;
}

// Un état de personnage lu dans une sauvegarde, ou null s'il n'est pas valide.
export function personnageValide(x: unknown): EtatPersonnage | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Record<string, unknown>;
  if (typeof p.source !== 'string' || !communesIllustrees().some((l) => l.id === p.source)) return null;
  if (typeof p.nation !== 'string' || !NATIONS.some((n) => n.id === p.nation)) return null;
  const liste = (v: unknown) => (Array.isArray(v) ? v.filter((a): a is IdAction => typeof a === 'string' && a in ACTIONS) : []);
  const actions = liste(p.actions);
  if (actions.length < TAILLE_DECK - 1 || actions.length > TAILLE_DECK) return null;
  if (verifierActionsPersonnage(p.source, actions, actions.length)) return null;
  const deblocages = [...new Set(liste(p.deblocages).filter((a) => !actions.includes(a)))].slice(0, 4);
  const e = etatPersonnage(p.source, p.nation, actions);
  e.deblocages = deblocages;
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
  return e;
}

export const personnageComplet = (p: EtatPersonnage | null): p is EtatPersonnage => !!p && p.actions.length === TAILLE_DECK;

// La carte du personnage (null tant qu'il n'a pas ses 4 actions).
export function defPersonnage(p: EtatPersonnage | null, coach: string | null): DefLutteur | null {
  if (!personnageComplet(p)) return null;
  const s = LUTTEURS.find((l) => l.id === p.source)!;
  const n = NATIONS.find((x) => x.id === p.nation)!;
  return {
    ...s, id: ID_PERSONNAGE, nom: coach || 'Mon lutteur', origine: n.nom, nation: n.id, rarete: 'commune', depart: false,
    actions: [...p.actions], actionsPossibles: [...p.actions], deblocages: [...p.deblocages], actionChampion: undefined,
  };
}

// Rend la carte connue du jeu (collection, combats, sauvegarde), ou l'oublie s'il n'y en a pas
// (autre compte sur le même téléphone). À rappeler après chaque changement (pseudo, actions).
export function enregistrerPersonnage(p: EtatPersonnage | null, coach: string | null): DefLutteur | null {
  const i = CARTES_SPECIALES.findIndex((l) => l.id === ID_PERSONNAGE);
  if (i >= 0) CARTES_SPECIALES.splice(i, 1);
  delete ILLUSTRATIONS_STUDIO[ID_PERSONNAGE];
  const def = defPersonnage(p, coach);
  if (!def) return null;
  CARTES_SPECIALES.push(def);
  const studio = ILLUSTRATIONS_STUDIO[p!.source];
  if (studio) ILLUSTRATIONS_STUDIO[ID_PERSONNAGE] = studio;
  return def;
}

// ---------- Création et 4e action (modifient la collection) ----------

// Ce qu'il faut savoir de la collection (type à part : pas d'import circulaire avec collection.ts).
interface CollectionPerso {
  coach: string | null;
  tutorielFini: boolean;
  personnage: EtatPersonnage | null;
  exemplaires: Record<string, number>;
}

// Crée le personnage (3 actions, ou 4 si le tutoriel est déjà fini). null si c'est fait, sinon la raison.
export function creerPersonnage(c: CollectionPerso, source: string, nation: string, actions: IdAction[]): string | null {
  if (c.personnage) return 'Ton personnage est déjà créé.';
  if (!communesIllustrees().some((l) => l.id === source)) return 'Choisis une illustration.';
  if (!NATIONS.some((n) => n.id === nation)) return 'Choisis ta nation.';
  const erreur = verifierActionsPersonnage(source, actions, actionsACreer(c.tutorielFini));
  if (erreur) return erreur;
  c.personnage = etatPersonnage(source, nation, actions);
  terminer(c);
  return null;
}

// La 4e action, à la fin du tutoriel. null si c'est fait, sinon la raison.
export function choisirQuatriemeAction(c: CollectionPerso, action: IdAction): string | null {
  const p = c.personnage;
  if (!p) return 'Crée d\'abord ton personnage.';
  if (p.actions.length >= TAILLE_DECK) return 'Ton personnage a déjà ses 4 actions.';
  if (!c.tutorielFini) return 'Termine d\'abord le tutoriel.';
  if (!(action in ACTIONS) || p.actions.includes(action)) return 'Choisis une autre action.';
  p.actions = [...p.actions, action];
  terminer(c);
  return null;
}

// Le personnage attend sa 4e action (tutoriel fini, ou à finir).
export const attendQuatriemeAction = (c: CollectionPerso) => !!c.personnage && c.personnage.actions.length < TAILLE_DECK;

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
  const def = defDepuisFiche(f, id, grade);
  if (!def) return null;
  CARTES_SPECIALES.push(def);
  const studio = ILLUSTRATIONS_STUDIO[(f as FichePerso).s];
  if (studio) ILLUSTRATIONS_STUDIO[id] = studio;
  return def;
}
export const enregistrerAdverse = (f: unknown) => enregistrerFiche(f, ID_ADVERSE, 5);
