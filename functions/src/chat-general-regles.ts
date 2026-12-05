// Chat général, tenu par JARVIS (Corentin, 04/12/2026). Règles pures, partagées par le serveur et le jeu.
// - Tout joueur avec un compte écrit (pas les visiteurs sans compte). Messages de 300 caractères au plus, un toutes
//   les 3 secondes, les 100 derniers gardés (les messages épinglés restent).
// - Filtre pour tous (comme le chat du pôle) : gros mots, liens, réseaux sociaux, numéros de téléphone.
// - Moins de 15 ans (âge déclaré dans le jeu) : filtre plus strict, pour ne rien dire de soi à des inconnus :
//   ni âge, ni ville ou école, ni adresse, ni « ajoute-moi » ou rendez-vous en privé.
// - Signalement par les joueurs : au 3e joueur différent, le message est masqué en attendant la décision de
//   l'administrateur (son texte part dans chatMasques/, lisible seulement par lui).
// - Administrateur : message « Équipe WBC », épingler / désépingler, supprimer, rendre muet 24 h ou pour toujours,
//   rétablir un message masqué.

import { TAILLE_MESSAGE, verifierMessage } from './clans-regles.js';

export const MAX_MESSAGES_CHAT = 100;
export const DELAI_CHAT = 3000; // ms entre deux messages d'un même joueur
export const SEUIL_MASQUE = 3; // signalements de joueurs différents avant de masquer un message
export const MUET_TOUJOURS = -1;
export const DUREE_MUET_24H = 24 * 3_600_000;
export const PSEUDO_EQUIPE = 'Équipe WBC';
export const PSEUDO_JARVIS = 'JARVIS';

export type TypeMessageChat = 'joueur' | 'jarvis' | 'equipe';
export interface MessageChat {
  uid: string; // auteur ('jarvis' pour JARVIS)
  pseudo: string;
  texte: string;
  quand: number;
  type: TypeMessageChat;
  epingle?: boolean;
  cite?: { pseudo: string; texte: string }; // JARVIS répond à un joueur
  signalePar?: string[]; // ancien emplacement (avant 0.80.1) ; désormais dans chatSignales/<id>, serveur seulement
  nbSignales?: number;
  masque?: boolean;
  // Annonce de JARVIS (publication Instagram du Kit communication, src/page/annonces-chat.ts) :
  annonce?: string; // identifiant de l'annonce
  image?: string; // annonces/<nom>.webp
  lien?: string; // écran du jeu ('#collection'…)
  bouton?: string; // texte du bouton
  epingleJusqua?: number; // épinglée jusqu'à cette date (ms), puis message normal
  reaction?: string; // réaction (0.97.0) : son identifiant (REACTIONS) ; le texte est sa phrase
}

// Annonces de JARVIS (Corentin, 04/12/2026) : les 3 dernières restent épinglées, 5 jours au plus ; une plus
// ancienne quitte le haut du chat dès qu'une nouvelle arrive.
export const MAX_ANNONCES_EPINGLEES = 3;
export const DUREE_EPINGLE_ANNONCE = 5 * 24 * 3_600_000;
// Une annonce se programme au plus 90 jours à l'avance.
export const PROGRAMMATION_MAX = 90 * 24 * 3_600_000;
// Épinglé pour de bon, ou annonce encore dans ses 24 h.
export const estEpingle = (m: Pick<MessageChat, 'epingle' | 'epingleJusqua'>, maintenant: number) =>
  m.epingle === true && (typeof m.epingleJusqua !== 'number' || m.epingleJusqua > maintenant);
// Les épinglés à montrer : ceux posés à la main, et les MAX_ANNONCES_EPINGLEES annonces les plus récentes encore
// dans leurs 5 jours. Du plus récent au plus ancien.
export function epinglesVisibles<T extends Pick<MessageChat, 'epingle' | 'epingleJusqua' | 'annonce' | 'quand'>>(liste: T[], maintenant: number): T[] {
  const tries = liste.filter((m) => estEpingle(m, maintenant)).sort((a, b) => b.quand - a.quand);
  const annonces = tries.filter((m) => m.annonce).slice(0, MAX_ANNONCES_EPINGLEES);
  return tries.filter((m) => !m.annonce || annonces.includes(m));
}
// Date de programmation d'une annonce (ms) : dans le futur (5 minutes de marge), 90 jours au plus. null sinon.
export function verifierProgrammation(x: unknown, maintenant: number): number | null {
  if (typeof x !== 'number' || !Number.isFinite(x)) return null;
  return x >= maintenant - 300_000 && x <= maintenant + PROGRAMMATION_MAX ? Math.round(x) : null;
}

// Seuls une image d'annonce et un écran du jeu sont acceptés (rien venu d'ailleurs).
export const imageAnnonceValide = (x: unknown): x is string => typeof x === 'string' && /^annonces\/[a-z0-9-]{1,60}\.webp$/.test(x);
export const lienAnnonceValide = (x: unknown): x is string => typeof x === 'string' && /^#[a-z-]{1,30}$/.test(x);

const sansAccents = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '\'');

// Moins de 15 ans : ce qui dit qui l'on est ou où l'on est, ou invite à se retrouver ailleurs.
const AGE = /\b(j'?ai|jai|g|age|âge)\s*:?\s*\d{1,2}\s*ans\b|\b\d{1,2}\s*ans\b/;
const LIEU = /\b(j'?habite|jhabite|je (vis|suis) (a|au|en|dans)|ma ville|mon village|mon quartier|mon adresse|mon ecole|mon college|mon lycee|ma classe|en (cm\d|6e|5e|4e|3e|6eme|5eme|4eme|3eme|sixieme|cinquieme|quatrieme|troisieme)|rue |avenue|boulevard)\b/;
const CONTACT = /\b(ajoute[- ]?moi|ajoutez[- ]?moi|add[- ]?moi|en (mp|prive)|message prive|ecris[- ]?moi (sur|en)|mon (numero|tel|telephone|mail|e-?mail|adresse)|on se voit|rendez[- ]?vous|rdv)\b/;
const EMAIL = /[a-z0-9._-]+\s?(@|\(at\)|\[at\])\s?[a-z0-9-]+\s?(\.|\(point\)|point)\s?[a-z]{2,}/;

// Le texte d'un message, nettoyé, ou la raison du refus (dite par JARVIS au joueur).
export function verifierMessageChat(x: unknown, moins15: boolean): { texte: string } | string {
  const m = verifierMessage(x);
  if (typeof m === 'string') return m;
  const t = sansAccents(m.texte);
  if (EMAIL.test(t)) return 'Les adresses e-mail ne sont pas permises dans le chat.';
  if (moins15) {
    if (AGE.test(t)) return 'Ici, on ne donne pas son âge : c\'est pour te protéger.';
    if (LIEU.test(t)) return 'Ici, on ne dit pas où l\'on habite ni son école : c\'est pour te protéger.';
    if (CONTACT.test(t)) return 'Ici, on ne se donne pas rendez-vous ailleurs : reste dans le chat du jeu.';
  }
  return m;
}
export { TAILLE_MESSAGE };

// Pseudo affiché : celui du profil, 3 à 16 caractères ; les noms réservés sont refusés.
// Cocoach et Darius (personnages du jeu) : réservés aussi, sauf pour l'administrateur (contrôle JARVIS, 04/12/2026).
const RESERVES_JOUEURS = ['cocoach', 'darius'];
export function verifierPseudoChat(x: unknown, admin = false): string | null {
  if (typeof x !== 'string') return null;
  const p = x.replace(/\s+/g, ' ').trim();
  if (p.length < 3 || p.length > 16) return null;
  const s = sansAccents(p).replace(/\s/g, '');
  if (s.includes('jarvis') || s.includes('equipewbc') || s === 'admin' || s === 'moderateur') return null;
  if (!admin && RESERVES_JOUEURS.some((r) => s.includes(r))) return null;
  return p;
}

// Muet : -1 = pour toujours, sinon jusqu'à cette date (ms).
export const estMuet = (muetJusqua: number | undefined, maintenant: number) => muetJusqua === MUET_TOUJOURS || (typeof muetJusqua === 'number' && muetJusqua > maintenant);
export function finMuet(duree: unknown, maintenant: number): number | null {
  if (duree === '24h') return maintenant + DUREE_MUET_24H;
  if (duree === 'toujours') return MUET_TOUJOURS;
  if (duree === 'aucun') return 0;
  return null;
}

// Signalement d'un message : un seul par joueur, jamais le sien ni celui de JARVIS ou de l'équipe ;
// masqué au SEUIL_MASQUE-ième joueur différent.
export function signalerMessage(m: MessageChat, par: string): { signalePar: string[]; masque: boolean } | string {
  if (m.type !== 'joueur') return 'Ce message ne peut pas être signalé.';
  if (m.uid === par) return 'Tu ne peux pas signaler ton propre message.';
  const liste = [...new Set([...(m.signalePar ?? []), par])];
  return { signalePar: liste, masque: m.masque === true || liste.length >= SEUIL_MASQUE };
}

export const peutSupprimerChat = (m: MessageChat, uid: string, admin: boolean) => admin || (m.type === 'joueur' && m.uid === uid);
