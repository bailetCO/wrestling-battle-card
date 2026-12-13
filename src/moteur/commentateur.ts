// Le commentateur du monde ouvert (Corentin, 09/12/2026). Règles sans affichage.
// - Toujours enthousiaste, il se tient près des lieux de combat (à côté de l'arbitre des tournois, à l'entrée de
//   l'Île des Lutteurs) et donne une astuce de combat, une par jour, la même pour tous.
// - L'avis : après la première discussion et un petit délai (`delaiAvisJours`), il propose de laisser un avis sur le
//   jeu (une note de 1 à 5 étoiles et un message), une seule fois. L'avis reste « en attente » jusqu'à ce que Corentin
//   le valide ; tout avis validé donne une carte mystère Légendaire. Un avis refusé (insulte, hors sujet) ne donne
//   rien, et on ne dit rien au joueur. Un message vide n'est pas envoyé.
// - Le partage : une fois l'avis déposé, il propose de partager un moment fort (au choix du joueur). La récompense
//   (pièces et booster) est donnée à l'ouverture de la fenêtre de partage, une fois par jour.
import { LUTTEURS, REGLES } from './config';
import type { Hasard } from './hasard';

const C = REGLES.commentateur;

/** `non` : pas encore déposé ; `attente` : déposé, pas encore validé ; `valide` : validé, carte à remettre ; `recu` : carte remise. */
export type AvisCommentateur = 'non' | 'attente' | 'valide' | 'recu';
export const MOMENTS_FORTS = ['victoire', 'carte', 'niveau'] as const;
export type MomentFort = (typeof MOMENTS_FORTS)[number];

/** `premier` : le jour de la première discussion ; `partage` : le dernier jour où le partage a été récompensé. */
export interface EtatCommentateur { premier: string; avis: AvisCommentateur; note: number; message: string; partage: string }
export const commentateurVide = (): EtatCommentateur => ({ premier: '', avis: 'non', note: 0, message: '', partage: '' });

const estJour = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** Lecture d'une sauvegarde : valeurs sûres. */
export function lireCommentateur(x: unknown): EtatCommentateur {
  const b = (x ?? {}) as Partial<EtatCommentateur>;
  const avis = (['non', 'attente', 'valide', 'recu'] as const).find((a) => a === b.avis) ?? 'non';
  const note = typeof b.note === 'number' && Number.isInteger(b.note) && b.note >= 1 && b.note <= 5 ? b.note : 0;
  return { premier: estJour(b.premier) ? b.premier : '', avis, note, message: typeof b.message === 'string' ? b.message.slice(0, C.messageMax) : '', partage: estJour(b.partage) ? b.partage : '' };
}

const numeroDuJour = (jour: string): number => Math.floor(Date.parse(`${jour}T12:00:00Z`) / 86400000);

/** Est-ce le commentateur ? (il se tient à plusieurs endroits) */
export const estCommentateur = (id: string): boolean => (C.persos as readonly string[]).includes(id);

/** L'astuce de combat du jour : la même pour tous, une nouvelle chaque jour, dans l'ordre de la liste. */
export function astuceCommentateur(jour: string, astuces: readonly string[] = C.astuces): string {
  const n = numeroDuJour(jour);
  return astuces[((n % astuces.length) + astuces.length) % astuces.length];
}

/** Le joueur parle au commentateur : la première discussion est datée (le délai de l'avis part de là). */
export function noterDiscussion(e: EtatCommentateur | undefined, jour: string): EtatCommentateur {
  const s = e ?? commentateurVide();
  return s.premier ? s : { ...s, premier: jour };
}

/** L'avis est-il proposé aujourd'hui ? Seulement après la première discussion et le délai, et une seule fois. */
export function avisProposable(e: EtatCommentateur | undefined, jour: string): boolean {
  return !!e && !!e.premier && e.avis === 'non' && numeroDuJour(jour) - numeroDuJour(e.premier) >= C.delaiAvisJours;
}

/** Pourquoi l'avis ne peut pas partir (rien : il peut). Un message vide ou trop court n'est jamais envoyé. */
export function refusAvis(e: EtatCommentateur | undefined, jour: string, note: number, message: string): string | null {
  if (!avisProposable(e, jour)) return 'Ton avis a déjà été déposé.';
  if (!Number.isInteger(note) || note < 1 || note > 5) return 'Choisis une note, de 1 à 5 étoiles.';
  if (message.trim().length < C.messageMin) return `Écris quelques mots (au moins ${C.messageMin} lettres) : c’est ce qui nous aide le plus.`;
  return null;
}

/** Le joueur dépose son avis : il passe « en attente » de validation. */
export function deposerAvis(e: EtatCommentateur | undefined, jour: string, note: number, message: string): { etat: EtatCommentateur; depose: boolean } {
  const s = e ?? commentateurVide();
  if (refusAvis(e, jour, note, message)) return { etat: s, depose: false };
  return { etat: { ...s, avis: 'attente', note, message: message.trim().slice(0, C.messageMax) }, depose: true };
}

/** Corentin a validé l'avis : la carte est à remettre. Sans effet si aucun avis n'attend. */
export function validerAvis(e: EtatCommentateur | undefined): EtatCommentateur {
  const s = e ?? commentateurVide();
  return s.avis === 'attente' ? { ...s, avis: 'valide' } : s;
}

/** Les cartes possibles pour la carte mystère de l'avis : les Légendaires de la série de base. */
export const cartesAvis = (): string[] => LUTTEURS.filter((l) => l.rarete === 'legendaire').map((l) => l.id);

/** Le commentateur remet la carte mystère Légendaire d'un avis validé : une seule fois. */
export function remettreCarteAvis(e: EtatCommentateur | undefined, hasard: Hasard): { etat: EtatCommentateur; carte: string | null } {
  const s = e ?? commentateurVide(), l = cartesAvis();
  if (s.avis !== 'valide' || !l.length) return { etat: s, carte: null };
  return { etat: { ...s, avis: 'recu' }, carte: l[Math.min(l.length - 1, Math.floor(hasard() * l.length))] };
}

/** Le partage est-il proposé ? Une fois l'avis déposé (les « autres fois »). */
export const partagePropose = (e: EtatCommentateur | undefined): boolean => !!e && e.avis !== 'non';

/** Le partage rapporte-t-il encore aujourd'hui ? */
export const partageRecompense = (e: EtatCommentateur | undefined, jour: string): boolean => partagePropose(e) && e!.partage !== jour;

/** Le joueur ouvre la fenêtre de partage : la récompense du jour, une seule fois par jour. */
export function noterPartage(e: EtatCommentateur | undefined, jour: string): { etat: EtatCommentateur; pieces: number; booster: boolean } {
  const s = e ?? commentateurVide();
  if (!partageRecompense(e, jour)) return { etat: s, pieces: 0, booster: false };
  return { etat: { ...s, partage: jour }, pieces: C.partage.pieces, booster: true };
}
