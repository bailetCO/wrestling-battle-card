// Stand « édition limitée » d'une marque (Corentin, 08/12/2026). Règles sans affichage.
// Hors de l'événement de la marque, son stand garde quelques objets de son dernier événement, au prix doublé :
// - chaque semaine (du lundi au dimanche), `aLaffiche` objets sont à l'affiche, les mêmes pour tous les joueurs ;
// - un jour sur deux, `enVente[0]` d'entre eux s'achètent et les autres sont « en rupture » (affichés, impossibles à
//   acheter) ; l'autre jour, `enVente[1]`. Ceux qui sont en vente tournent de jour en jour ;
// - chaque objet s'achète `parRotation` fois par semaine au plus.
// Les chiffres sont dans config.ts (`EVENEMENT_NEMEA.objets.editionLimitee`).

export interface ReglesEdition { depuis: string; prixFois: number; aLaffiche: number; enVente: readonly number[]; parRotation: number }
export interface EtatEdition { semaine: string; achats: Record<string, number> }
export interface ObjetEdition { id: string; enVente: boolean }

const JOUR_MS = 86_400_000;
const numeroJour = (jour: string) => Math.round(Date.parse(`${jour}T12:00:00Z`) / JOUR_MS);
function hacher(texte: string): number {
  let h = 7;
  for (const ch of texte) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return h;
}

/** Le lundi de la semaine du jour donné (AAAA-MM-JJ) : la clé d'une rotation. */
export function semaineEdition(jour: string): string {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Le stand édition limitée est ouvert à partir de `depuis`, sauf pendant l'événement de la marque (du `debut` à la `fin`). */
export const editionOuverte = (R: ReglesEdition, jour: string, evenement: { debut: string; fin: string }): boolean =>
  jour >= R.depuis && !(jour >= evenement.debut && jour <= evenement.fin);

/** Les objets à l'affiche ce jour-là, dans l'ordre, avec ceux qui s'achètent aujourd'hui. `cle` : la marque. */
export function afficheEdition(R: ReglesEdition, objets: readonly string[], jour: string, cle: string): ObjetEdition[] {
  const semaine = semaineEdition(jour);
  const affiche = [...objets].sort((a, b) => hacher(`${cle}-${semaine}-${a}`) - hacher(`${cle}-${semaine}-${b}`) || (a < b ? -1 : 1)).slice(0, R.aLaffiche);
  const n = numeroJour(jour), nb = Math.min(affiche.length, R.enVente[n % R.enVente.length] ?? 0);
  const vendus = new Set(Array.from({ length: nb }, (_, k) => (n + k) % affiche.length));
  return affiche.map((id, i) => ({ id, enVente: vendus.has(i) }));
}

/** Le prix à l'édition limitée : celui de l'événement, multiplié. */
export const prixEdition = (R: ReglesEdition, prixEvenement: number): number => prixEvenement * R.prixFois;

/** Combien de fois cet objet a déjà été acheté dans la rotation de ce jour. */
export const achatsEdition = (e: EtatEdition | undefined, jour: string, id: string): number =>
  (e && e.semaine === semaineEdition(jour) ? e.achats[id] ?? 0 : 0);

/** Pourquoi l'objet ne s'achète pas (sans regarder les pièces), ou null. */
export function refusEdition(R: ReglesEdition, affiche: readonly ObjetEdition[], e: EtatEdition | undefined, jour: string, id: string): string | null {
  const o = affiche.find((x) => x.id === id);
  if (!o) return 'Cet objet n’est pas à l’affiche cette semaine.';
  if (!o.enVente) return 'En rupture aujourd’hui : repasse demain !';
  if (achatsEdition(e, jour, id) >= R.parRotation) return 'Déjà acheté cette semaine : nouveaux objets lundi.';
  return null;
}

/** L'état après un achat (une nouvelle semaine efface les achats de la précédente). */
export function noterAchatEdition(e: EtatEdition | undefined, jour: string, id: string): EtatEdition {
  const semaine = semaineEdition(jour);
  const achats = e && e.semaine === semaine ? { ...e.achats } : {};
  achats[id] = (achats[id] ?? 0) + 1;
  return { semaine, achats };
}

/** Lecture d'une sauvegarde : valeurs sûres. */
export function lireEdition(x: unknown): EtatEdition {
  const b = (x ?? {}) as { semaine?: unknown; achats?: unknown };
  const achats: Record<string, number> = {};
  if (b.achats && typeof b.achats === 'object') for (const [k, v] of Object.entries(b.achats as Record<string, unknown>)) if (typeof v === 'number' && v > 0) achats[k] = Math.floor(v);
  return { semaine: typeof b.semaine === 'string' ? b.semaine : '', achats };
}
