// Signalements de problèmes par les joueurs (02/12/2026, demande de Corentin), règles partagées par le jeu
// et le serveur (sans Firebase). Un signalement : un thème, un commentaire, une capture du jeu prise par le
// jeu lui-même (et, en option, une capture du téléphone au format d'un écran), plus le contexte (version,
// écran, appareil, dernier combat). Le serveur l'enregistre dans signalements/, prévient Corentin (ntfy) ;
// JARVIS les lit par la fonction « signalements » (clé secrète) pour les étudier et proposer une correction.

export const THEMES_SIGNALEMENT = [
  { id: 'affichage', nom: 'Affichage (écran, boutons, images)' },
  { id: 'combat', nom: 'Combat et règles' },
  { id: 'cartes', nom: 'Cartes et collection' },
  { id: 'boutique', nom: 'Boutique, pièces et récompenses' },
  { id: 'en-ligne', nom: 'En ligne, amis, pôles' },
  { id: 'textes', nom: 'Textes et dialogues' },
  { id: 'autre', nom: 'Autre' },
  // Idée pour le jeu (page Support, 02/12/2026). Depuis le 03/12/2026, la capture est facultative pour tous.
  { id: 'idee', nom: 'Une idée pour le jeu' },
] as const;
export type ThemeSignalement = (typeof THEMES_SIGNALEMENT)[number]['id'];

// Sujets que le joueur aimerait voir s'améliorer (Corentin, 02/12/2026) : jusqu'à 3 au choix dans le signalement,
// facultatifs depuis le 03/12/2026 (signalement de Corentin).
export const SUJETS_AMELIORATION = [
  { id: 'combats', nom: 'Les combats' },
  { id: 'cartes', nom: 'Les cartes et la collection' },
  { id: 'histoire', nom: 'Le mode histoire' },
  { id: 'en-ligne', nom: 'Le jeu en ligne' },
  { id: 'poles', nom: 'Les pôles et les amis' },
  { id: 'recompenses', nom: 'Les récompenses et la boutique' },
  { id: 'evenements', nom: 'Les événements' },
  { id: 'graphismes', nom: 'Les graphismes et l\'affichage' },
  { id: 'rapidite', nom: 'La rapidité du jeu' },
] as const;
export const SUJETS_MIN = 0;
export const SUJETS_MAX = 3;

export const LIMITES_SIGNALEMENT = {
  texteMin: 5, texteMax: 1000,
  capture: 300_000, // octets : capture prise par le jeu
  capture2: 450_000, // octets : capture du téléphone (facultative)
  delaiS: 120, // secondes entre deux signalements d'un même joueur
  // Capture du téléphone : format d'un écran (hauteur / largeur), en hauteur ou en largeur.
  ratioMin: 1.6, ratioMax: 2.4,
  noteMax: 500,
} as const;

export type StatutSignalement = 'nouveau' | 'en-cours' | 'traite';
export const STATUTS_SIGNALEMENT: StatutSignalement[] = ['nouveau', 'en-cours', 'traite'];

export interface DemandeSignalement {
  theme: ThemeSignalement; texte: string; pseudo: string; age15: boolean; email: string;
  version: string; ecranJeu: string; appareil: string; ecran: string; combat: string;
  capture: string; capture2: string; // images en base64 (jpeg, png ou webp), capture2 peut être vide
  sujets: string[]; // 0 à 3 sujets à améliorer (SUJETS_AMELIORATION)
}

const couper = (t: unknown, max: number) => (typeof t === 'string' ? t.trim().replace(/\s+\n/g, '\n').slice(0, max) : '');
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,100}\.[a-z]{2,}$/i;

// Taille en octets d'une image en base64 (sans la décoder).
export const octetsBase64 = (b64: string) => Math.floor((b64.length * 3) / 4) - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0);
// Le début d'une image jpeg, png ou webp (en base64) : refuse tout autre fichier.
export const imageReconnue = (b64: string) => /^(\/9j\/|iVBORw0KGgo|UklGR)/.test(b64);
// Une capture d'écran a le format d'un écran de téléphone (ou de tablette tenue en largeur).
export function formatEcran(largeur: number, hauteur: number): boolean {
  if (!(largeur > 0 && hauteur > 0)) return false;
  const r = Math.max(largeur, hauteur) / Math.min(largeur, hauteur);
  return r >= LIMITES_SIGNALEMENT.ratioMin && r <= LIMITES_SIGNALEMENT.ratioMax;
}

// Vérifie un signalement reçu : la demande propre, ou une phrase pour le joueur.
export function validerSignalement(d: Record<string, unknown>): DemandeSignalement | string {
  const L = LIMITES_SIGNALEMENT;
  const theme = THEMES_SIGNALEMENT.find((t) => t.id === d.theme)?.id;
  if (!theme) return 'Choisis le thème du problème.';
  const texte = couper(d.texte, L.texteMax);
  if (texte.length < L.texteMin) return 'Décris le problème en quelques mots.';
  // Captures facultatives (03/12/2026, signalement de Corentin) : celle du jeu (prise par le jeu), et/ou celle du
  // téléphone. Elles aident à voir le problème, mais un signalement sans capture est accepté.
  const capture = typeof d.capture === 'string' ? d.capture : '';
  const capture2 = typeof d.capture2 === 'string' ? d.capture2 : '';
  if (capture && (!imageReconnue(capture) || octetsBase64(capture) > L.capture)) return 'La capture du jeu est trop lourde.';
  if (capture2 && (!imageReconnue(capture2) || octetsBase64(capture2) > L.capture2)) return 'Ta capture d\'écran est trop lourde ou n\'est pas une image.';
  const age15 = d.age15 === true;
  const email = age15 ? couper(d.email, 120) : '';
  if (email && !EMAIL.test(email)) return 'Ton adresse e-mail a l\'air incomplète.';
  const sujets = [...new Set(Array.isArray(d.sujets) ? d.sujets.filter((x): x is string => SUJETS_AMELIORATION.some((t) => t.id === x)) : [])];
  if (sujets.length < SUJETS_MIN || sujets.length > SUJETS_MAX) return `Choisis au plus ${SUJETS_MAX} sujets que tu aimerais voir s'améliorer.`;
  let combat = couper(d.combat, 20_000);
  if (combat.length >= 20_000) combat = '';
  return {
    theme, texte, pseudo: couper(d.pseudo, 16) || 'Sans pseudo', age15, email,
    version: couper(d.version, 20), ecranJeu: couper(d.ecranJeu, 40) || 'menu', appareil: couper(d.appareil, 300), ecran: couper(d.ecran, 20), combat,
    capture, capture2, sujets,
  };
}

// Texte de la notification envoyée sur le téléphone de Corentin (ntfy).
export function texteNotification(d: Pick<DemandeSignalement, 'theme' | 'texte' | 'pseudo' | 'version'>): { titre: string; message: string } {
  const theme = THEMES_SIGNALEMENT.find((t) => t.id === d.theme)?.nom ?? d.theme;
  return { titre: `🐞 Signalement : ${theme}`, message: `${d.pseudo} (v${d.version}) : ${d.texte.slice(0, 200)}` };
}

// Changement de statut demandé par JARVIS ou l'administrateur.
export function validerSuivi(d: Record<string, unknown>): { id: string; statut: StatutSignalement; note: string } | string {
  const id = typeof d.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(d.id) ? d.id : '';
  if (!id) return 'Signalement inconnu.';
  const statut = STATUTS_SIGNALEMENT.find((s) => s === d.statut);
  if (!statut) return 'Statut inconnu.';
  return { id, statut, note: couper(d.note, LIMITES_SIGNALEMENT.noteMax) };
}

// Accord de Corentin (03/12/2026) : le signalement ou l'idée d'un joueur ne déclenche AUCUNE action (serveur,
// GitHub, Claude) tant que Corentin ne l'a pas approuvé dans son tableau de bord (champ « jarvis »). JARVIS (sa
// porte à clé, et donc le passage automatique de /signalement) ne voit que ceux de l'administrateur et ceux
// approuvés : le texte d'un joueur n'arrive jamais à Claude avant que Corentin l'ait lu.
// « corriger » (04/12/2026, JARVIS dans le jeu, étape 2) : Corentin demande directement la correction. Le passage
// horaire la fait (tests compris) et ouvre la demande de fusion sans reposer la question du plan ; Corentin fusionne.
export type DecisionJarvis = 'approuve' | 'refuse' | 'corriger';
export const DECISIONS_JARVIS: DecisionJarvis[] = ['approuve', 'refuse', 'corriger'];
export const visiblePourJarvis = (admin: boolean, decision: unknown) => admin === true || decision === 'approuve' || decision === 'corriger';
export const NOTE_REFUS = 'Merci pour ton message ! Ce n\'est pas prévu pour l\'instant.';

// Comparaison de clés en temps constant (la porte d'accès de JARVIS).
export function memeCle(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

// E-mail gardé avec le signalement (Corentin, 02/12/2026) : avec un compte, l'adresse de la connexion (donnée par
// Firebase, pas par le joueur) ; sans compte, celle du formulaire (seulement à 15 ans et plus : déjà vérifié).
export function emailRetenu(compte: boolean, emailConnexion: unknown, emailFormulaire: string): string | null {
  if (compte && typeof emailConnexion === 'string' && EMAIL.test(emailConnexion)) return emailConnexion.slice(0, 120);
  return emailFormulaire || null;
}
