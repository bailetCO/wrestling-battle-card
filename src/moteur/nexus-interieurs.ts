// Les intérieurs du Nexus WBC (Corentin, 17/12/2026) : devant chaque petit bâtiment, « Actions rapides » et « Entrer ».
// Les actions rapides : les essentielles du bâtiment, puis celles dont le joueur s'est servi récemment là (avec « il y a
// 2 h »). Règles sans affichage ; chiffres et textes : REGLES.hall.online.nexus.interieurs.
import { REGLES } from './config';

const N = REGLES.hall.online.nexus, I = N.interieurs;

export type ActionNexus = (typeof I.salles)[string]['actions'][number];
/** Ce que la sauvegarde retient : par bâtiment, ses dernières actions (la plus récente d'abord) et leur heure (ms). */
export type RecentsNexus = Record<string, { id: string; quand: number }[]>;

/** La salle d'un bâtiment du Nexus (ou de la trappe du club), sinon null. */
export const salleNexus = (batiment: string) => I.salles[batiment] ?? null;
/** Le bâtiment dont ce lieu est la salle, sinon null. */
export const batimentDeSalle = (lieu: string): string | null => Object.entries(I.salles).find(([, s]) => s.lieu === lieu)?.[0] ?? null;
/** Ce lieu est-il le Nexus ou une de ses salles ? */
export const auNexus = (lieu: string): boolean => lieu === N.lieu || batimentDeSalle(lieu) !== null;

/** L'action du bâtiment que ce choix déclenche (même action, même précision, ou même écran), sinon null. */
export function actionDuChoix(batiment: string, c: { action?: string; arg?: string; ecran?: string }): ActionNexus | null {
  return salleNexus(batiment)?.actions.find((a) => (a.ecran ? a.ecran === c.ecran : !!c.action && a.action === c.action && (a.arg ?? '') === (c.arg ?? ''))) ?? null;
}

/** Note qu'une action vient de servir dans ce bâtiment (en tête, sans doublon, `garder` au plus). */
export function noterRecent(etat: RecentsNexus | undefined, batiment: string, id: string, quand: number): RecentsNexus {
  const avant = etat?.[batiment] ?? [];
  return { ...(etat ?? {}), [batiment]: [{ id, quand }, ...avant.filter((r) => r.id !== id)].slice(0, I.garder) };
}

/** Les actions rapides d'un bâtiment : ses essentielles, puis jusqu'à `recents` actions récentes (pas déjà proposées). */
export function actionsRapides(batiment: string, etat: RecentsNexus | undefined): { essentiels: ActionNexus[]; recents: { action: ActionNexus; quand: number }[] } {
  const s = salleNexus(batiment);
  if (!s) return { essentiels: [], recents: [] };
  const essentiels = s.actions.slice(0, I.essentiels), pris = new Set(essentiels.map((a) => a.id));
  const recents: { action: ActionNexus; quand: number }[] = [];
  for (const r of etat?.[batiment] ?? []) {
    const action = s.actions.find((a) => a.id === r.id);
    if (!action || pris.has(action.id) || recents.length >= I.recents) continue;
    pris.add(action.id);
    recents.push({ action, quand: r.quand });
  }
  return { essentiels, recents };
}

/** « à l'instant », « il y a 5 min », « il y a 2 h », « il y a 3 j ». */
export function ilYa(quand: number, maintenant: number): string {
  const min = Math.max(0, Math.floor((maintenant - quand) / 60000)), M = I.mots;
  if (min < 1) return M.instant;
  if (min < 60) return M.minutes.replace('{n}', String(min));
  const h = Math.floor(min / 60);
  return h < 24 ? M.heures.replace('{n}', String(h)) : M.jours.replace('{n}', String(Math.floor(h / 24)));
}

/** Relit ce que la sauvegarde contient (un bâtiment ou une action inconnus sont gardés : une version plus récente les connaît). */
export function lireRecentsNexus(x: unknown): RecentsNexus | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
  const out: RecentsNexus = {};
  for (const [b, liste] of Object.entries(x as Record<string, unknown>).slice(0, 20)) {
    if (!Array.isArray(liste)) continue;
    out[b] = liste.filter((r): r is { id: string; quand: number } => !!r && typeof r === 'object' && typeof (r as { id?: unknown }).id === 'string' && Number.isFinite((r as { quand?: unknown }).quand))
      .slice(0, I.garder).map((r) => ({ id: r.id.slice(0, 40), quand: r.quand }));
  }
  return out;
}
