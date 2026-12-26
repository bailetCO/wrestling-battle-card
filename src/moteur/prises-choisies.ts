// Une prise réussie montrée avec une autre animation (plan « Nouvelles prises et danses » ; Corentin, 25/12/2026 : « le choix ne change que
// l'apparence »). Les règles n'en savent rien : même prise, mêmes chances, mêmes points, mêmes secondes, même place à la fin. Une attaque qui
// ne passe pas garde l'animation d'aujourd'hui (seules les réussites sont livrées), et l'élan aussi : l'autre lit la même attaque.
// Sans aucun code d'affichage (la pose : src/monde/prise-montree.ts). Chiffres : REGLES.combat3d.prisesChoisies.
import { REGLES } from './config';
import type { Mode, Scene } from './tapis-libre';
import { chuteDe } from './tapis-libre';

const P = REGLES.combat3d.prisesChoisies;
/** L'animation choisie pour chaque bouton (absent : celle d'aujourd'hui). `simple` : l'attaque aux jambes à 2 points ; `grande` : l'Impact
 *  lancé avec la Grande Prise. */
export interface ChoixPrises { simple?: string; impact?: string; grande?: string }
export type BoutonPrise = keyof typeof P.boutons;
export const BOUTONS_PRISES = Object.keys(P.boutons) as BoutonPrise[];
/** Le clip choisi pour ce bouton, s'il est bien de sa catégorie ; sinon `undefined` : le mouvement d'origine. */
export const prisePour = (c: ChoixPrises | null | undefined, b: BoutonPrise): string | undefined => { const x = c?.[b]; return x && P.boutons[b].clips.includes(x) ? x : undefined; };
/** Le choix d'un bouton dans Mon lutteur (`null` : le mouvement d'origine) ; une prise d'une autre catégorie est refusée. */
export function choisirPrise(c: ChoixPrises | undefined, b: BoutonPrise, clip: string | null): ChoixPrises | undefined {
  if (clip !== null && !P.boutons[b].clips.includes(clip)) return c;
  const n = { ...c }; if (clip === null) delete n[b]; else n[b] = clip;
  return Object.keys(n).length ? n : undefined;
}
/** Relecture de la sauvegarde. Un nom inconnu (une prise ou un bouton d'une version plus récente) est gardé : il ne se montre pas, et ne se perd pas. */
export function lirePrises(x: unknown): ChoixPrises | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
  const l = Object.entries(x).filter(([k, v]) => /^[a-z-]{1,24}$/.test(k) && typeof v === 'string' && /^[a-z0-9-]{1,40}$/.test(v)).slice(0, 12);
  return l.length ? (Object.fromEntries(l) as ChoixPrises) : undefined;
}
/** Le choix de l'essai (étape 1) : les deux premières prises livrées. */
export const CHOIX_ESSAI: ChoixPrises = P.essai;
/** Tous les fichiers à charger pour ces choix. */
export const clipsChoisis = (c: ChoixPrises): string[] => [...new Set(BOUTONS_PRISES.map((b) => prisePour(c, b)).filter((x): x is string => !!x))];

/** Le clip à montrer pour cette scène ; `null` : la prise des règles. */
export function clipChoisi(c: ChoixPrises | null | undefined, mode: Mode, s: Pick<Scene, 'action' | 'version' | 'titre' | 'tenue'>): string | null {
  if (s.tenue && s.version === 'reussie') return P.depuisTenue[s.action] ?? null; // il tenait déjà la jambe : la prise continue de là, quel que soit le choix
  if (!c || s.version !== 'reussie') return null;
  return (s.titre === P.titreGrande ? prisePour(c, 'grande') : s.action === P.impact[mode] ? prisePour(c, 'impact') : P.simple.includes(s.action) ? prisePour(c, 'simple') : undefined) ?? null;
}
/** Le nom de la prise que l'on voit (Corentin, 25/12/2026 : le mouvement change, son nom change avec lui, même à points égaux) ; `sinon` : celui
 *  des règles, quand l'animation est celle d'aujourd'hui. Tout ce qui nomme une prise à l'écran passe par ici. */
export const nomVu = (c: ChoixPrises | null | undefined, mode: Mode, s: Pick<Scene, 'action' | 'version' | 'titre' | 'tenue'> | null, sinon: string): string => { const x = s && clipChoisi(c, mode, s); return x ? P.clips[x].nom : sinon; };

/** La seconde où la scène commence dans ce clip (une prise partie d'une jambe tenue : l'élan a déjà joué le début). */
export const departChoisi = (clip: string): number => P.clips[clip].depart ?? 0;
/** La seconde du clip choisi quand la prise des règles en est à `t` : les deux commencent, tombent et finissent ensemble. */
export function secondeChoisie(clip: string, duree: number, s: Pick<Scene, 'action' | 'version' | 'de' | 'jusqua'>, t: number): number {
  const chute = chuteDe(s.action, s.version) ?? s.jusqua, { choc } = P.clips[clip], depart = departChoisi(clip);
  if (t <= chute) return depart + Math.max(0, (t - s.de) / Math.max(1e-6, chute - s.de)) * (choc - depart);
  return Math.min(duree, choc + (t - chute) * P.apres);
}
/** Combien de secondes (de la prise des règles) après la chute les corps partent vers leur position au sol. */
export const arriveeChoisie = (clip: string): number | undefined => P.clips[clip]?.arrivee;
