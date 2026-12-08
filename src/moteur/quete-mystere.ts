// Félicitations des personnages et quêtes mystère (Corentin, 08/12/2026), sans affichage.
// - Darius félicite le joueur toutes les `felicitationToutesLes` quêtes d'histoire réussies et lui donne un booster.
// - Lui reparler ensuite lance une quête mystère : une seule à la fois dans tout le jeu, donc un seul personnage à
//   la fois. Certaines sont des « easter eggs » (5 au plus dans le jeu).
// - Tant que la quête est en cours, un œuf scintillant la rappelle au joueur ; JARVIS peut le ranger chez lui.
// - Quête réussie : le joueur retourne voir le personnage, qui lui remet sa récompense.
import { REGLES } from './config';

export type CompteMystere = (typeof REGLES.mystere.quetes)[number]['compte'];
export interface QueteMystere { id: string; perso: string; easterEgg: boolean; titre: string; annonce: string; objectif: string; but: number; compte: CompteMystere }
export interface EtatMystere {
  felicitees: number; // paliers de quêtes d'histoire déjà félicités par Darius
  aProposer: string | null; // personnage qui vient de féliciter : lui reparler lance sa quête mystère
  enCours: { id: string; progres: number; range: boolean; aPrevenir?: boolean } | null; // range : l'œuf est chez JARVIS
  faites: string[];
}

export const mystereVide = (): EtatMystere => ({ felicitees: 0, aProposer: null, enCours: null, faites: [] });
export const QUETES_MYSTERE: readonly QueteMystere[] = REGLES.mystere.quetes;
export const queteMystere = (id: string | undefined) => QUETES_MYSTERE.find((q) => q.id === id) ?? null;

// Lecture d'une sauvegarde : seulement des valeurs connues.
export function lireMystere(x: unknown): EtatMystere {
  const m = mystereVide();
  if (!x || typeof x !== 'object') return m;
  const b = x as Record<string, unknown>;
  const entier = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  m.felicitees = entier(b.felicitees);
  if (Array.isArray(b.faites)) m.faites = [...new Set(b.faites.filter((v): v is string => typeof v === 'string' && !!queteMystere(v)))];
  const e = b.enCours as Record<string, unknown> | null | undefined;
  const q = e && typeof e === 'object' && typeof e.id === 'string' ? queteMystere(e.id) : null;
  if (q && e && !m.faites.includes(q.id)) m.enCours = { id: q.id, progres: Math.min(q.but, entier(e.progres)), range: e.range === true, ...(e.aPrevenir === true ? { aPrevenir: true } : {}) };
  if (typeof b.aProposer === 'string' && !m.enCours && prochaineQuete(m, b.aProposer)) m.aProposer = b.aProposer;
  return m;
}

// ---------- Félicitations ----------

const paliers = (etapeHistoire: number) => Math.floor(Math.max(0, etapeHistoire) / REGLES.mystere.felicitationToutesLes);

// Darius a-t-il des félicitations à faire ? (`etapeHistoire` : nombre de quêtes d'histoire réussies.)
export const felicitationDue = (m: EtatMystere, etapeHistoire: number) => paliers(etapeHistoire) > m.felicitees;

// Darius félicite : un seul booster, même si plusieurs paliers ont été franchis depuis la dernière visite. Lui
// reparler proposera sa quête mystère, s'il en a une et qu'aucune n'est en cours. Renvoie false s'il n'y avait rien.
export function feliciter(m: EtatMystere, etapeHistoire: number, perso: string): boolean {
  if (!felicitationDue(m, etapeHistoire)) return false;
  m.felicitees = paliers(etapeHistoire);
  if (!m.enCours && prochaineQuete(m, perso)) m.aProposer = perso;
  return true;
}

// ---------- Quête mystère ----------

// La prochaine quête mystère de ce personnage (dans l'ordre de la liste), ou rien s'il les a toutes données.
export const prochaineQuete = (m: EtatMystere, perso: string) => QUETES_MYSTERE.find((q) => q.perso === perso && !m.faites.includes(q.id)) ?? null;

// Ce personnage propose-t-il sa quête mystère maintenant ? Une seule quête à la fois, un seul personnage à la fois.
export const queteProposee = (m: EtatMystere, perso: string) => (!m.enCours && m.aProposer === perso ? prochaineQuete(m, perso) : null);

export function accepterQuete(m: EtatMystere, perso: string): QueteMystere | null {
  const q = queteProposee(m, perso);
  if (!q) return null;
  m.enCours = { id: q.id, progres: 0, range: false };
  m.aProposer = null;
  return q;
}

export const queteEnCours = (m: EtatMystere) => queteMystere(m.enCours?.id);
export const queteReussie = (m: EtatMystere) => { const q = queteEnCours(m); return !!q && m.enCours!.progres >= q.but; };

// Un événement du jeu fait avancer la quête en cours s'il est du bon type. Renvoie true si elle a avancé.
export function noterMystere(m: EtatMystere, compte: CompteMystere, n = 1): boolean {
  const q = queteEnCours(m);
  if (!q || q.compte !== compte || queteReussie(m) || !(n > 0)) return false;
  m.enCours!.progres = Math.min(q.but, m.enCours!.progres + Math.floor(n));
  return true;
}

// Le personnage qui a donné la quête remet la récompense : la quête est rangée dans les quêtes faites.
export function terminerQuete(m: EtatMystere, perso: string): QueteMystere | null {
  const q = queteEnCours(m);
  if (!q || q.perso !== perso || !queteReussie(m)) return null;
  m.faites.push(q.id);
  m.enCours = null;
  return q;
}

// L'œuf : visible autour du rond de Darius tant qu'une quête est en cours et que JARVIS ne l'a pas rangé.
export const oeufVisible = (m: EtatMystere) => !!m.enCours && !m.enCours.range;
export const oeufRange = (m: EtatMystere) => !!m.enCours?.range;

// JARVIS attrape l'œuf (joueur inactif) : il le garde, et préviendra le joueur à sa reprise.
export function rangerOeuf(m: EtatMystere): boolean {
  if (!oeufVisible(m)) return false;
  m.enCours!.range = true;
  m.enCours!.aPrevenir = true;
  return true;
}

// À la reprise du joueur : JARVIS prévient une seule fois.
export function oeufAPrevenir(m: EtatMystere): boolean {
  if (!m.enCours?.aPrevenir) return false;
  delete m.enCours.aPrevenir;
  return true;
}

// Les personnages chez qui quelque chose attend le joueur (alerte dans le monde).
export function persosEnAttente(m: EtatMystere, etapeHistoire: number): string[] {
  const ids = new Set<string>();
  if (felicitationDue(m, etapeHistoire)) ids.add(REGLES.mystere.persoFelicitations);
  if (m.aProposer && queteProposee(m, m.aProposer)) ids.add(m.aProposer);
  const q = queteEnCours(m);
  if (q && queteReussie(m)) ids.add(q.perso);
  return [...ids];
}
