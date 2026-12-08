// Cadeaux des personnages et quêtes mystère (Corentin, 08/12/2026), sans affichage.
// - Darius félicite le joueur toutes les `felicitationToutesLes` quêtes d'histoire réussies et lui donne un booster.
//   Lui reparler ensuite lance sa quête mystère.
// - Les autres personnages (`persosCadeau`) donnent un booster la première fois qu'on leur parle. Le facteur propose
//   sa quête juste après ; le forgeron, le gardien et le forain la proposent quand le joueur revient après les avoir
//   perdus de vue. Le forain n'existe que pendant un événement.
// - Une seule quête mystère à la fois dans tout le jeu, donc un seul personnage à la fois. Certaines sont des
//   « easter eggs » (5 au plus dans le jeu).
// - Tant que la quête est en cours, un œuf scintillant la rappelle au joueur ; JARVIS peut le ranger chez lui.
// - Quête réussie : le joueur va chercher sa récompense chez le personnage, ou à l'endroit prévu (`remise`).
import { REGLES } from './config';

export type CompteMystere = (typeof REGLES.mystere.quetes)[number]['compte'];
export interface QueteMystere {
  id: string; perso: string; easterEgg: boolean; titre: string; annonce: string; objectif: string; but: number; compte: CompteMystere;
  remise?: string; // l'élément du monde où la récompense se prend (sinon : le personnage)
  evenement?: boolean; // quête d'événement : proposée seulement pendant un événement, perdue s'il finit avant
}
export interface EtatMystere {
  felicitees: number; // paliers de quêtes d'histoire déjà félicités par Darius
  rencontres: string[]; // personnages qui ont déjà donné leur cadeau de première rencontre
  aQuitter: string[]; // ils ont donné leur cadeau : ils proposeront leur quête quand le joueur les aura perdus de vue
  aProposer: string[]; // personnages prêts à proposer leur quête mystère
  // range : l'œuf est chez JARVIS. jour : dernier jour compté (quête à faire plusieurs jours d'affilée).
  // depart : valeur de départ (quête mesurée par différence). evenement : l'événement pendant lequel elle a été confiée.
  enCours: { id: string; progres: number; range: boolean; aPrevenir?: boolean; jour?: string; depart?: number; evenement?: string } | null;
  faites: string[];
}

const M = REGLES.mystere;
export const mystereVide = (): EtatMystere => ({ felicitees: 0, rencontres: [], aQuitter: [], aProposer: [], enCours: null, faites: [] });
export const QUETES_MYSTERE: readonly QueteMystere[] = M.quetes;
export const queteMystere = (id: string | undefined) => QUETES_MYSTERE.find((q) => q.id === id) ?? null;
const persoEvenement = (perso: string) => (M.persosEvenement as readonly string[]).includes(perso);

// Lecture d'une sauvegarde : seulement des valeurs connues.
export function lireMystere(x: unknown): EtatMystere {
  const m = mystereVide();
  if (!x || typeof x !== 'object') return m;
  const b = x as Record<string, unknown>;
  const entier = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const textes = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((t): t is string => typeof t === 'string' && t.length < 60))].slice(0, 30) : []);
  m.felicitees = entier(b.felicitees);
  m.faites = textes(b.faites).filter((id) => !!queteMystere(id));
  m.rencontres = textes(b.rencontres);
  const e = b.enCours as Record<string, unknown> | null | undefined;
  const q = e && typeof e === 'object' && typeof e.id === 'string' ? queteMystere(e.id) : null;
  if (q && e && !m.faites.includes(q.id)) {
    m.enCours = { id: q.id, progres: Math.min(q.but, entier(e.progres)), range: e.range === true };
    if (e.aPrevenir === true) m.enCours.aPrevenir = true;
    if (typeof e.jour === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.jour)) m.enCours.jour = e.jour;
    if (typeof e.depart === 'number' && Number.isFinite(e.depart)) m.enCours.depart = entier(e.depart);
    if (typeof e.evenement === 'string' && e.evenement.length < 30) m.enCours.evenement = e.evenement;
  }
  // Ancienne forme (un seul personnage, en texte) acceptée.
  const pret = typeof b.aProposer === 'string' ? [b.aProposer] : textes(b.aProposer);
  m.aProposer = pret.filter((p) => !!prochaineQuete(m, p));
  m.aQuitter = textes(b.aQuitter).filter((p) => !!prochaineQuete(m, p) && !m.aProposer.includes(p));
  return m;
}

// ---------- Félicitations de Darius ----------

const paliers = (etapeHistoire: number) => Math.floor(Math.max(0, etapeHistoire) / M.felicitationToutesLes);

// Darius a-t-il des félicitations à faire ? (`etapeHistoire` : nombre de quêtes d'histoire réussies.)
export const felicitationDue = (m: EtatMystere, etapeHistoire: number) => paliers(etapeHistoire) > m.felicitees;

// Darius félicite : un seul booster, même si plusieurs paliers ont été franchis depuis la dernière visite. Lui
// reparler proposera sa quête mystère, s'il en a une. Renvoie false s'il n'y avait rien.
export function feliciter(m: EtatMystere, etapeHistoire: number, perso: string): boolean {
  if (!felicitationDue(m, etapeHistoire)) return false;
  m.felicitees = paliers(etapeHistoire);
  const q = prochaineQuete(m, perso);
  if (q && q.id !== m.enCours?.id && !m.aProposer.includes(perso)) m.aProposer.push(perso);
  return true;
}

// ---------- Cadeau de première rencontre ----------

// Ce personnage a-t-il un cadeau à donner ? (`evenements` : les événements en cours.)
export const cadeauDu = (m: EtatMystere, perso: string, evenements: readonly string[] = []) =>
  (M.persosCadeau as readonly string[]).includes(perso) && !m.rencontres.includes(perso) && (!persoEvenement(perso) || evenements.length > 0);

// Le personnage donne son cadeau. Il proposera sa quête tout de suite (facteur) ou quand le joueur l'aura perdu de vue.
export function donnerCadeau(m: EtatMystere, perso: string, evenements: readonly string[] = []): boolean {
  if (!cadeauDu(m, perso, evenements)) return false;
  m.rencontres.push(perso);
  if (prochaineQuete(m, perso)) ((M.propositionImmediate as readonly string[]).includes(perso) ? m.aProposer : m.aQuitter).push(perso);
  return true;
}

// Le joueur ne voit-il plus ce personnage ? Autre lieu, ou trop loin (`distancePerduDeVue`).
export const perduDeVue = (lieuJoueur: string, x: number, z: number, lieuPerso: string, px: number, pz: number) =>
  lieuJoueur !== lieuPerso || Math.hypot(x - px, z - pz) > M.distancePerduDeVue;

// Le joueur a perdu de vue ce personnage : il proposera sa quête à son retour. Renvoie true si quelque chose a changé.
export function noterEloignement(m: EtatMystere, perso: string): boolean {
  if (!m.aQuitter.includes(perso)) return false;
  m.aQuitter = m.aQuitter.filter((p) => p !== perso);
  if (prochaineQuete(m, perso) && !m.aProposer.includes(perso)) m.aProposer.push(perso);
  return true;
}

// ---------- Quête mystère ----------

// La prochaine quête mystère de ce personnage (dans l'ordre de la liste), ou rien s'il les a toutes données.
export const prochaineQuete = (m: EtatMystere, perso: string) => QUETES_MYSTERE.find((q) => q.perso === perso && !m.faites.includes(q.id)) ?? null;

// Ce personnage propose-t-il sa quête mystère maintenant ? Une seule quête à la fois, un seul personnage à la fois ;
// une quête d'événement ne se propose que pendant un événement.
export function queteProposee(m: EtatMystere, perso: string, evenements: readonly string[] = []): QueteMystere | null {
  if (m.enCours || !m.aProposer.includes(perso)) return null;
  const q = prochaineQuete(m, perso);
  return q && (!q.evenement || evenements.length > 0) ? q : null;
}

// `depart` : la valeur de départ d'une quête mesurée par différence (quêtes d'événement déjà faites, par exemple).
export function accepterQuete(m: EtatMystere, perso: string, evenements: readonly string[] = [], depart = 0): QueteMystere | null {
  const q = queteProposee(m, perso, evenements);
  if (!q) return null;
  m.enCours = { id: q.id, progres: 0, range: false };
  if (q.evenement) { m.enCours.evenement = evenements[0]; m.enCours.depart = depart; }
  m.aProposer = m.aProposer.filter((p) => p !== perso);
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

// Quête mesurée sur l'état du joueur (cartes possédées, quêtes d'événement faites depuis le départ) : on fixe son
// avancée. Une quête réussie le reste. Renvoie true si l'avancée a changé.
export function fixerMystere(m: EtatMystere, compte: CompteMystere, valeur: number): boolean {
  const q = queteEnCours(m);
  if (!q || q.compte !== compte || queteReussie(m)) return false;
  const v = Math.max(0, Math.min(q.but, Math.floor(valeur - (m.enCours!.depart ?? 0))));
  if (v === m.enCours!.progres) return false;
  m.enCours!.progres = v;
  return true;
}

// Quête « plusieurs jours d'affilée » (jours sous la forme 2026-12-08).
const lendemain = (jour: string) => { const d = new Date(`${jour}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
// Un jour réussi : le lendemain du dernier jour compté, la série continue ; après un jour manqué, elle repart à 1.
export function noterMystereJour(m: EtatMystere, compte: CompteMystere, jour: string): boolean {
  const q = queteEnCours(m), e = m.enCours;
  if (!q || !e || q.compte !== compte || queteReussie(m) || e.jour === jour) return false;
  e.progres = e.jour && lendemain(e.jour) === jour ? Math.min(q.but, e.progres + 1) : 1;
  e.jour = jour;
  return true;
}
// L'avancée à montrer aujourd'hui : une série interrompue (un jour manqué) est retombée à zéro.
export function progresMystere(m: EtatMystere, jour: string): number {
  const e = m.enCours;
  if (!e) return 0;
  if (!e.jour || queteReussie(m)) return e.progres;
  return e.jour === jour || lendemain(e.jour) === jour ? e.progres : 0;
}

// Quête d'événement : si son événement est fini avant qu'elle soit réussie, elle est perdue (le personnage pourra
// la reproposer au prochain événement). Renvoie true si elle vient d'être perdue.
export function verifierEvenement(m: EtatMystere, evenements: readonly string[]): boolean {
  const q = queteEnCours(m);
  if (!q?.evenement || queteReussie(m) || (m.enCours!.evenement && evenements.includes(m.enCours!.evenement))) return false;
  m.enCours = null;
  if (!m.aProposer.includes(q.perso)) m.aProposer.push(q.perso);
  return true;
}

// L'élément du monde où se prend la récompense de la quête.
export const lieuRemise = (q: QueteMystere) => q.remise ?? q.perso;

// La récompense est remise (par le personnage, ou à l'endroit prévu) : la quête est rangée dans les quêtes faites.
export function terminerQuete(m: EtatMystere, element: string): QueteMystere | null {
  const q = queteEnCours(m);
  if (!q || lieuRemise(q) !== element || !queteReussie(m)) return null;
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

// Les éléments du monde où quelque chose attend le joueur (alerte) : félicitations, cadeau de première rencontre,
// quête à proposer, récompense à prendre.
/** Le joueur vient de parler à un personnage de premier contact : son alerte s'éteint. Vrai si c'était la première fois. */
export function noterRencontre(m: EtatMystere, perso: string): boolean {
  if (!(M.premierContact as readonly string[]).includes(perso) || m.rencontres.includes(perso)) return false;
  m.rencontres.push(perso);
  return true;
}

export function persosEnAttente(m: EtatMystere, etapeHistoire: number, evenements: readonly string[] = []): string[] {
  const ids = new Set<string>();
  if (felicitationDue(m, etapeHistoire)) ids.add(M.persoFelicitations);
  for (const p of M.persosCadeau) if (cadeauDu(m, p, evenements)) ids.add(p);
  for (const p of M.premierContact) if (!m.rencontres.includes(p)) ids.add(p);
  for (const p of m.aProposer) if (queteProposee(m, p, evenements)) ids.add(p);
  const q = queteEnCours(m);
  if (q && queteReussie(m)) ids.add(lieuRemise(q));
  return [...ids];
}
