// Questions de JARVIS à l'administrateur (03/12/2026, demande de Corentin), règles partagées par le jeu et le
// serveur (sans Firebase). Quand /signalement traite un signalement de Corentin et a besoin de sa validation ou
// d'une précision, JARVIS envoie une question à choix (QCM + « Autre » à écrire soi-même) par sa porte à clé.
// Le jeu de Corentin l'affiche dans une fenêtre prioritaire et dans le tableau de bord ; sa réponse est lue au
// passage suivant de /signalement. Une fois la modification en ligne, JARVIS envoie le résultat (« fait »), que
// le jeu de Corentin lui montre (avec « Recharger le jeu »).
// Firestore : questionsJarvis/<id>, lisible et modifiable (réponse, « vu ») seulement par l'administrateur.

export type StatutQuestion = 'attente' | 'repondu' | 'en-cours' | 'fait';
export const STATUTS_QUESTION: StatutQuestion[] = ['attente', 'repondu', 'en-cours', 'fait'];

export const LIMITES_QUESTION = {
  titreMax: 120, questionMax: 800, choixMin: 2, choixMax: 6, choixTexteMax: 160, reponseMax: 500, resultatMax: 600,
} as const;

// « Autre » : la réponse écrite par Corentin lui-même.
export const AUTRE = -1;

const couper = (t: unknown, max: number) => (typeof t === 'string' ? t.trim().replace(/[ \t]+\n/g, '\n').slice(0, max) : '');
const idValide = (x: unknown) => (typeof x === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(x) ? x : '');
const VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;

export interface DemandeQuestion { signalement: string; titre: string; question: string; choix: string[] }

// Question envoyée par JARVIS : le signalement concerné, un titre court, la question et 2 à 6 choix.
export function validerQuestion(d: Record<string, unknown>): DemandeQuestion | string {
  const L = LIMITES_QUESTION;
  const signalement = idValide(d.signalement);
  if (!signalement) return 'Signalement inconnu.';
  const titre = couper(d.titre, L.titreMax);
  if (titre.length < 3) return 'Il faut un titre.';
  const question = couper(d.question, L.questionMax);
  if (question.length < 5) return 'Il faut une question.';
  const choix = Array.isArray(d.choix) ? d.choix.map((c) => couper(c, L.choixTexteMax)).filter(Boolean) : [];
  if (choix.length < L.choixMin || choix.length > L.choixMax) return `De ${L.choixMin} à ${L.choixMax} choix.`;
  if (new Set(choix).size !== choix.length) return 'Deux choix identiques.';
  return { signalement, titre, question, choix };
}

export interface DemandeResultat { id: string; statut: 'en-cours' | 'fait'; resultat: string; version: string }

// Suivi d'une question par JARVIS : « en-cours » (réponse lue, modification en préparation) ou « fait » (en ligne).
export function validerResultat(d: Record<string, unknown>): DemandeResultat | string {
  const id = idValide(d.id);
  if (!id) return 'Question inconnue.';
  if (d.statut !== 'en-cours' && d.statut !== 'fait') return 'Statut inconnu.';
  const resultat = couper(d.resultat, LIMITES_QUESTION.resultatMax);
  const version = couper(d.version, 12);
  if (d.statut === 'fait' && (!resultat || !VERSION.test(version))) return 'Il faut le résultat et la version en ligne.';
  return { id, statut: d.statut, resultat, version: VERSION.test(version) ? version : '' };
}

export interface DemandeAnnonce { signalement: string; titre: string; resultat: string; version: string }

// Annonce sans question : un signalement de Corentin traité et en ligne (il est prévenu dans le jeu).
export function validerAnnonce(d: Record<string, unknown>): DemandeAnnonce | string {
  const signalement = idValide(d.signalement);
  if (!signalement) return 'Signalement inconnu.';
  const titre = couper(d.titre, LIMITES_QUESTION.titreMax);
  const resultat = couper(d.resultat, LIMITES_QUESTION.resultatMax);
  const version = couper(d.version, 12);
  if (titre.length < 3 || !resultat || !VERSION.test(version)) return 'Il faut un titre, le résultat et la version en ligne.';
  return { signalement, titre, resultat, version };
}

// Réponse de Corentin : un des choix, ou « Autre » avec son propre texte (un texte peut aussi préciser un choix).
export function validerReponse(choix: number, texte: string, nbChoix: number): { choix: number; texte: string } | string {
  const t = couper(texte, LIMITES_QUESTION.reponseMax);
  if (!Number.isInteger(choix) || choix < AUTRE || choix >= nbChoix) return 'Choisis une réponse.';
  if (choix === AUTRE && t.length < 2) return 'Écris ta réponse dans « Autre ».';
  return { choix, texte: t };
}

export interface QuestionJarvis {
  id: string; signalement: string; titre: string; question: string; choix: string[]; statut: StatutQuestion;
  reponseChoix: number | null; reponseTexte: string; resultat: string; version: string; creee: number; vu: boolean;
}

// La réponse en clair (pour le tableau de bord et pour JARVIS).
export function texteReponse(q: Pick<QuestionJarvis, 'choix' | 'reponseChoix' | 'reponseTexte'>): string {
  if (q.reponseChoix === null) return '';
  const base = q.reponseChoix === AUTRE ? 'Autre' : q.choix[q.reponseChoix] ?? '?';
  return q.reponseTexte ? `${base} : ${q.reponseTexte}` : base;
}

// Ce que la fenêtre prioritaire montre à l'ouverture : d'abord les questions en attente (les plus anciennes
// d'abord), puis les modifications en ligne pas encore vues.
export function aMontrer(l: QuestionJarvis[]): QuestionJarvis[] {
  const parDate = (a: QuestionJarvis, b: QuestionJarvis) => a.creee - b.creee;
  return [...l.filter((q) => q.statut === 'attente').sort(parDate), ...l.filter((q) => q.statut === 'fait' && !q.vu).sort(parDate)];
}

// Fenêtre prioritaire : pour la quitter sans répondre, il faut appuyer deux fois sur « Retour » ou « Suivant ».
export const APPUIS_POUR_QUITTER = 2;

// Prochain passage automatique de /signalement (tâches planifiées toutes les `intervalleMin` minutes, à `minute`
// après l'heure) : l'heure du prochain passage, en ms, strictement après `maintenant`.
export function prochainPassage(maintenant: number, minute: number, intervalleMin = 60): number {
  const d = new Date(maintenant);
  d.setUTCSeconds(0, 0);
  d.setUTCMinutes(minute);
  let t = d.getTime();
  while (t <= maintenant) t += intervalleMin * 60_000;
  while (t - intervalleMin * 60_000 > maintenant) t -= intervalleMin * 60_000;
  return t;
}

// « dans 23 min », « dans 1 min », « maintenant ».
export const texteAttente = (ms: number) => {
  const min = Math.ceil(ms / 60_000);
  return min <= 0 ? 'maintenant' : `dans ${min} min`;
};
