// Règles des clans (étape C1, 29/11/2026), sans accès au serveur : utilisées par la fonction « clan »
// (functions/src/index.ts), par le jeu pour l'affichage et par les tests. Aucun import : ce fichier
// est lu tel quel par le serveur (Node) et par le jeu (Vite).
//
// Choix de Corentin : 30 membres au plus ; Coach (créateur) et Coachs adjoints (promus par le Coach)
// acceptent les demandes, invitent et excluent ; Élève = membre depuis plus d'un jour, Stagiaire =
// nouveau ; un joueur rejoint un clan par une demande acceptée ou par le lien d'invitation du clan ;
// si le Coach part, le rôle passe au plus ancien adjoint, sinon au plus ancien membre.

export type Role = 'coach' | 'adjoint' | 'membre';
export interface Membre {
  pseudo: string;
  idCoach: string;
  role: Role;
  depuis: number; // date d'entrée (ms)
  perso: Record<string, unknown> | null; // fiche de sa carte Personnage (vérifiée par le jeu à la lecture)
}
export interface Clan {
  nom: string;
  nomCle: string; // nom sans accents ni espaces, en minuscules : unique
  code: string; // code du lien d'invitation (6 caractères)
  membres: Record<string, Membre>; // par identifiant de joueur (uid)
  cree: number;
}
export interface Demande { pseudo: string; idCoach: string; perso: Record<string, unknown> | null; quand: number }

export const MAX_MEMBRES = 30;
export const JOUR = 24 * 3600 * 1000;
export const TAILLE_NOM = { min: 3, max: 20 };
export const TAILLE_FICHE = 1500; // caractères, une fois la fiche du personnage mise en texte

// Mots refusés dans les noms de clan (et plus tard dans le chat). Liste courte, à compléter.
const GROS_MOTS = [
  'merde', 'putain', 'pute', 'connard', 'connasse', 'salope', 'encule', 'enculer', 'batard', 'bite', 'couille', 'nique', 'niquer',
  'pd', 'tapette', 'negre', 'bougnoul', 'nazi', 'hitler', 'fuck', 'shit', 'bitch', 'cunt', 'dick', 'pussy', 'nigger', 'nigga', 'fdp', 'ntm',
];

export const sansAccents = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const normaliserNom = (n: string) => n.trim().replace(/\s+/g, ' ');
export const cleNom = (n: string) => sansAccents(normaliserNom(n)).toLowerCase().replace(/[^a-z0-9]/g, '');

// Un gros mot, même collé à d'autres lettres ou écrit avec des accents.
export function contientGrosMot(t: string): boolean {
  const mots = sansAccents(t).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const colle = mots.join('');
  return GROS_MOTS.some((g) => mots.includes(g) || (g.length >= 5 && colle.includes(g)));
}

// null si le nom est permis, sinon la raison.
export function verifierNom(nom: unknown): string | null {
  if (typeof nom !== 'string') return 'Choisis un nom de clan.';
  const n = normaliserNom(nom);
  if (n.length < TAILLE_NOM.min || n.length > TAILLE_NOM.max) return `Le nom fait ${TAILLE_NOM.min} à ${TAILLE_NOM.max} caractères.`;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} '\-]*$/u.test(n)) return 'Lettres, chiffres, espaces, apostrophes et tirets seulement.';
  if (cleNom(n).length < TAILLE_NOM.min) return `Il faut au moins ${TAILLE_NOM.min} lettres ou chiffres.`;
  if (contientGrosMot(n)) return 'Ce nom n\'est pas permis.';
  return null;
}

const LETTRES_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans O, 0, I, 1 (confusions)
export const codeValide = (c: unknown): c is string => typeof c === 'string' && /^[A-HJ-NP-Z2-9]{6}$/.test(c);
export function nouveauCode(hasard: () => number): string {
  let c = '';
  for (let i = 0; i < 6; i++) c += LETTRES_CODE[Math.floor(hasard() * LETTRES_CODE.length)];
  return c;
}

// Profil d'un joueur envoyé au serveur (pseudo, identifiant de coach, fiche du personnage) : vérifié.
export function verifierProfil(x: unknown): { pseudo: string; idCoach: string; perso: Record<string, unknown> | null } | string {
  if (!x || typeof x !== 'object') return 'Profil manquant.';
  const p = x as Record<string, unknown>;
  if (typeof p.pseudo !== 'string' || p.pseudo.trim().length < 3 || p.pseudo.trim().length > 16) return 'Pseudo invalide.';
  if (typeof p.idCoach !== 'string' || !p.idCoach || p.idCoach.length > 40) return 'Identifiant de coach invalide.';
  if (!p.perso || typeof p.perso !== 'object' || Array.isArray(p.perso)) return 'Il faut avoir créé ton lutteur pour entrer dans un clan.';
  if (JSON.stringify(p.perso).length > TAILLE_FICHE) return 'Fiche du lutteur trop grande.';
  return { pseudo: p.pseudo.trim(), idCoach: p.idCoach, perso: p.perso as Record<string, unknown> };
}

export const nbMembres = (c: Clan) => Object.keys(c.membres).length;
export const roleDe = (c: Clan, uid: string): Role | null => c.membres[uid]?.role ?? null;
export const peutGerer = (c: Clan, uid: string) => roleDe(c, uid) === 'coach' || roleDe(c, uid) === 'adjoint';

// Rôle affiché : Coach, Coach adjoint, Élève (membre depuis plus d'un jour) ou Stagiaire.
export function roleAffiche(m: Membre, maintenant: number): string {
  if (m.role === 'coach') return 'Coach';
  if (m.role === 'adjoint') return 'Coach adjoint';
  return maintenant - m.depuis >= JOUR ? 'Élève' : 'Stagiaire';
}

export function nouveauClan(uid: string, nom: string, profil: Omit<Membre, 'role' | 'depuis'>, code: string, maintenant: number): Clan {
  return { nom: normaliserNom(nom), nomCle: cleNom(nom), code, cree: maintenant, membres: { [uid]: { ...profil, role: 'coach', depuis: maintenant } } };
}

// Ajoute un membre (Stagiaire). null si c'est fait, sinon la raison.
export function ajouterMembre(c: Clan, uid: string, profil: Omit<Membre, 'role' | 'depuis'>, maintenant: number): string | null {
  if (c.membres[uid]) return 'Tu fais déjà partie de ce clan.';
  if (nbMembres(c) >= MAX_MEMBRES) return `Ce clan est complet (${MAX_MEMBRES} membres).`;
  c.membres[uid] = { ...profil, role: 'membre', depuis: maintenant };
  return null;
}

// Le plus ancien parmi ces membres (à égalité, l'identifiant le plus petit : toujours le même choix).
function plusAncien(c: Clan, uids: string[]): string | null {
  return [...uids].sort((a, b) => c.membres[a].depuis - c.membres[b].depuis || (a < b ? -1 : 1))[0] ?? null;
}

// Retire un membre. Si c'était le Coach, le rôle passe au plus ancien adjoint, sinon au plus ancien
// membre. Rend false si le clan est vide (à dissoudre).
export function retirerMembre(c: Clan, uid: string): boolean {
  const etait = c.membres[uid]?.role;
  delete c.membres[uid];
  const restants = Object.keys(c.membres);
  if (!restants.length) return false;
  if (etait === 'coach') {
    const adjoints = restants.filter((u) => c.membres[u].role === 'adjoint');
    const nouveau = plusAncien(c, adjoints.length ? adjoints : restants)!;
    c.membres[nouveau].role = 'coach';
  }
  return true;
}

// Exclusion : le Coach exclut n'importe qui (sauf lui-même) ; un adjoint, seulement un simple membre.
export function peutExclure(c: Clan, par: string, cible: string): string | null {
  if (!c.membres[cible]) return 'Ce joueur ne fait pas partie du clan.';
  if (par === cible) return 'Pour partir, utilise « Quitter le clan ».';
  const r = roleDe(c, par);
  if (r === 'coach') return null;
  if (r === 'adjoint' && c.membres[cible].role === 'membre') return null;
  return 'Tu n\'as pas le droit d\'exclure ce membre.';
}

// Le Coach nomme ou retire un Coach adjoint.
export function promouvoir(c: Clan, par: string, cible: string, adjoint: boolean): string | null {
  if (roleDe(c, par) !== 'coach') return 'Seul le Coach peut nommer des Coachs adjoints.';
  const m = c.membres[cible];
  if (!m || m.role === 'coach') return 'Choisis un membre du clan.';
  m.role = adjoint ? 'adjoint' : 'membre';
  return null;
}
