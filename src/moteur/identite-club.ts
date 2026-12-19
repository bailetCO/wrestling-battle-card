// Mon lutteur, étape 7 (Corentin, 19/12/2026, QCM) : l'identité de Mon Club. Le tag (3 à 5 lettres ou chiffres) se met devant
// le pseudo ; il se change gratuitement, une fois par semaine ; les gros mots sont refusés. Les 2 couleurs du club se choisissent
// dans une palette. Sans affichage : src/page/ecrans/tag-club.ts (le badge) et src/page/ecrans/lutteur.ts (l'onglet Profil).
import { contientGrosMot } from '../../functions/src/clans-regles';
import { REGLES } from './config';

const I = REGLES.primeTime.lutteur.identite;
export interface IdentiteClub { tag?: string; /** Le jour du dernier changement de tag (« 2026-12-19 »). */ change?: string; couleurs: [string, string] }

const PALETTE = I.palette.map(([c]) => c);
const couleur = (x: unknown, defaut: string) => (typeof x === 'string' && PALETTE.includes(x) ? x : defaut);
const jourValide = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** La forme rangée d'un tag : en majuscules, sans espace. */
export const rangerTag = (t: string) => t.trim().toUpperCase().replace(/\s+/g, '');

/** Pourquoi ce tag n'est pas accepté ; null s'il l'est. */
export function erreurTag(brut: string): string | null {
  const t = rangerTag(brut);
  if (t.length < I.tagMin || t.length > I.tagMax) return I.erreurs.longueur;
  if (!/^[A-Z0-9]+$/.test(t)) return I.erreurs.caracteres;
  if (contientGrosMot(t)) return I.erreurs.mot;
  return null;
}

/** L'identité lue d'une sauvegarde : un tag refusé disparaît, une couleur hors palette reprend celle de départ. */
export function lireIdentiteClub(brut: unknown): IdentiteClub {
  const b = (brut && typeof brut === 'object' ? brut : {}) as Record<string, unknown>;
  const c = Array.isArray(b.couleurs) ? b.couleurs : [];
  const r: IdentiteClub = { couleurs: [couleur(c[0], I.couleursDepart[0]), couleur(c[1], I.couleursDepart[1])] };
  if (typeof b.tag === 'string' && !erreurTag(b.tag)) r.tag = rangerTag(b.tag);
  if (jourValide(b.change)) r.change = b.change as string;
  return r;
}

const ecartJours = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);

/** Combien de jours avant de pouvoir changer le tag (0 : tout de suite). Le premier tag se pose quand on veut. */
export function joursAvantChangement(id: IdentiteClub, jour: string): number {
  if (!id.tag || !id.change) return 0;
  return Math.max(0, I.joursEntreChangements - ecartJours(id.change, jour));
}

/** Poser ou changer le tag : la nouvelle identité, ou la raison du refus. Le même tag que l'actuel ne compte pas comme un changement. */
export function changerTag(id: IdentiteClub, brut: string, jour: string): IdentiteClub | string {
  const erreur = erreurTag(brut);
  if (erreur) return erreur;
  const tag = rangerTag(brut);
  if (tag === id.tag) return id;
  const n = joursAvantChangement(id, jour);
  if (n > 0) return I.erreurs.attendre.replace('{n}', String(n)).replace('{s}', n > 1 ? 's' : '');
  return { ...id, tag, change: jour };
}

/** Changer une des deux couleurs (toujours permis) ; une couleur hors palette est ignorée. */
export function changerCouleur(id: IdentiteClub, rang: 0 | 1, c: string): IdentiteClub {
  if (!PALETTE.includes(c)) return id;
  const couleurs: [string, string] = [...id.couleurs];
  couleurs[rang] = c;
  return { ...id, couleurs };
}
