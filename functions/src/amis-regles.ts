// Amis en ligne (Corentin, 04/12/2026) : règles pures, partagées par le jeu et le serveur.
// - Amitié mutuelle : chacun écrit dans la base en direct amisUid/<moi>/<son uid> = true quand il voit en ligne un
//   ami de sa liste. Deux joueurs sont amis mutuels quand les deux liens existent (vérifié par les règles de
//   Firebase pour les invitations, et par le serveur pour les messages privés).
// - Appels : appelsAmis/<destinataire>/<expéditeur> = { type, code?, pseudo, t } : invitation à un combat amical
//   ou à un échange de doubles (avec le code de la salle), nouveau message privé, ou refus. Valable appelS
//   secondes ; jamais montrée pendant un combat.
// - Messages privés : conversations/<uidA_uidB> (uids triés), les messagesGardes derniers, même filtre que le
//   chat général (plus strict pour les moins de 15 ans), signalement à JARVIS.

import { REGLES } from '../../src/moteur/config.js';

export type TypeAppel = 'combat' | 'echange' | 'message' | 'refus';
export interface Appel { type: TypeAppel; code?: string; pseudo: string; t: number }

const UID = /^[A-Za-z0-9_-]{1,128}$/;
export const uidValide = (x: unknown): x is string => typeof x === 'string' && UID.test(x);

// Identifiant d'une conversation : les deux uids triés, séparés par « _ » (les uids Firebase n'en ont pas).
export function idConversation(a: string, b: string): string | null {
  if (!uidValide(a) || !uidValide(b) || a === b || a.includes('_') || b.includes('_')) return null;
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}
export const membresConversation = (id: string) => id.split('_');

// Un appel encore valable (moins de appelS secondes, bien formé). Combat et échange portent un code de salle.
export function appelValable(x: unknown, maintenant: number): x is Appel {
  const a = x as Partial<Appel> | null;
  if (!a || typeof a.t !== 'number' || typeof a.pseudo !== 'string') return false;
  if (!['combat', 'echange', 'message', 'refus'].includes(a.type as string)) return false;
  if ((a.type === 'combat' || a.type === 'echange') && !(typeof a.code === 'string' && (/^[a-z]{4}$/.test(a.code) || (a.type === 'combat' && /^[a-z]{5}$/.test(a.code))))) return false;
  return maintenant - a.t >= -5000 && maintenant - a.t < REGLES.amisEnLigne.appelS * 1000;
}

// Les appels à montrer : valables, pas déjà vus, le plus ancien d'abord.
export function appelsAMontrer(tous: Record<string, unknown> | null, maintenant: number, vus: ReadonlySet<string> = new Set()): { de: string; appel: Appel }[] {
  return Object.entries(tous ?? {})
    .filter(([de, a]) => uidValide(de) && appelValable(a, maintenant) && !vus.has(cleAppel(de, a as Appel)))
    .map(([de, a]) => ({ de, appel: a as Appel }))
    .sort((x, y) => x.appel.t - y.appel.t);
}
export const cleAppel = (de: string, a: Pick<Appel, 't' | 'type'>) => `${de}:${a.type}:${a.t}`;

// Un ami de ma liste, vu en ligne (fiche joueursEnLigne) : en ligne s'il a été vu ces actifMin dernières minutes.
export interface AmiVu { uid: string; idCoach: string; vu: number; occupe: boolean }
export const enLigne = (a: Pick<AmiVu, 'vu'>, maintenant: number) => maintenant - a.vu < REGLES.presence.actifMin * 60_000;

// Ce que montre la ligne d'un ami : rien (pas mutuel), 💬 seulement (mutuel, hors ligne ou occupé : il lira plus
// tard), ou ⚔️ 🔄 💬 (mutuel et libre en ligne). Le message privé demande un compte.
export interface ActionsAmi { combat: boolean; echange: boolean; message: boolean; etat: 'hors-ligne' | 'en-ligne' | 'occupe' }
export function actionsAmi(mutuel: boolean, vu: AmiVu | null, maintenant: number, monCompte: boolean): ActionsAmi {
  const etat = !vu || !enLigne(vu, maintenant) ? 'hors-ligne' : vu.occupe ? 'occupe' : 'en-ligne';
  const libre = mutuel && etat === 'en-ligne';
  return { combat: libre, echange: libre, message: mutuel && monCompte, etat };
}

// Ne garder que les `n` derniers messages : renvoie les identifiants à effacer (les plus anciens).
export function messagesAEffacer(liste: { id: string; quand: number }[], n = REGLES.amisEnLigne.messagesGardes): string[] {
  return [...liste].sort((a, b) => b.quand - a.quand).slice(n).map((m) => m.id);
}

// Profil vu par les amis mutuels (« Voir le profil », Corentin, 04/12/2026) : pseudo, niveau du compte et fiche de
// la carte Personnage (vérifiée encore par le jeu à la lecture). Publié par le joueur, gardé par le serveur dans
// profilsAmis/<uid> (illisible directement), rendu seulement à un ami mutuel. null si le profil est abîmé.
// stats / badges (0.93.0) : chiffres du profil (victoires, série, meilleure série, cartes, division max, carte
// préférée) et badges gagnés, absents pour un profil publié par une version plus ancienne.
export interface StatsAmi { v: number; s: number; ms: number; ca: number; dm: number; cp: string | null }
export interface ProfilAmi { pseudo: string; niveau: number; perso: Record<string, unknown> | null; stats?: StatsAmi; badges?: string[] }
const nombre = (x: unknown, max: number) => { const n = Number(x); return Number.isInteger(n) && n >= 0 ? Math.min(n, max) : 0; };
export function statsAmiValides(x: unknown): StatsAmi | null {
  const t = x as Record<string, unknown> | null;
  if (!t || typeof t !== 'object') return null;
  const cp = typeof t.cp === 'string' && /^[\w-]{1,60}$/.test(t.cp) ? t.cp : null;
  return { v: nombre(t.v, 1e7), s: nombre(t.s, 1e6), ms: nombre(t.ms, 1e6), ca: nombre(t.ca, 1000), dm: nombre(t.dm, 5), cp };
}
const texteCourt = (x: unknown, n: number) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, n).trim() : null);
const listeCourte = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && /^[a-z_]{1,30}$/.test(v)).slice(0, 12) : []);
export function profilAmiValide(x: unknown): ProfilAmi | null {
  const p = x as Record<string, unknown> | null;
  if (!p || typeof p !== 'object') return null;
  const pseudo = texteCourt(p.pseudo, 16);
  const niveau = Number(p.niveau);
  if (!pseudo || !Number.isInteger(niveau) || niveau < 1 || niveau > 9999) return null;
  let perso: Record<string, unknown> | null = null;
  const f = p.perso as Record<string, unknown> | null;
  if (f && typeof f === 'object') {
    const s = texteCourt(f.s, 40), n = texteCourt(f.n, 30);
    const gr = Number(f.gr);
    if (s && n && /^[a-z0-9-]+$/.test(s) && /^[a-z0-9-]+$/.test(n)) {
      perso = { s, n, a: listeCourte(f.a), d: listeCourte(f.d), no: texteCourt(f.no, 16) ?? 'Lutteur', gr: Number.isInteger(gr) && gr >= 1 && gr <= 5 ? gr : 1 };
    }
  }
  const stats = statsAmiValides(p.stats);
  const badges = Array.isArray(p.badges) ? [...new Set(p.badges.filter((v): v is string => typeof v === 'string' && /^[a-z_]{1,30}$/.test(v)))].slice(0, 40) : null;
  return { pseudo, niveau, perso, ...(stats ? { stats } : {}), ...(badges ? { badges } : {}) };
}
