// Événement de Noël (étape 3 des séries, 02/12/2026, choix de Corentin ; sans affichage).
// - Une quête par semaine (EVENEMENT_NOEL.semaines) : gagner des combats, ouvrir des boosters, gagner en
//   ligne. Réussie : un style Noël à poser ou une carte de la série Noël (si possible une nouvelle).
// - Boutique de Noël en pièces : un style Noël, ou une carte de la série Noël au hasard (si possible une
//   nouvelle), seulement pendant l'événement et si l'administrateur l'a activée.

import { CARTES_NOEL, EVENEMENT_NOEL as N, type Hasard } from '../moteur';
import { nbExemplaires, type Booster, type Collection } from './collection';
import type { EvenementQuete } from './quetes';
import { gagnerStyle } from './series';

export const evenementNoelEnCours = (jour: string) => jour >= N.debut && jour <= N.fin;
export const queteNoelDu = (jour: string) => N.semaines.find((q) => jour >= q.debut && jour <= q.fin) ?? null;

// Une carte de la série Noël au hasard, si possible une que le joueur n'a pas encore.
export function donnerCarteNoel(c: Collection, hasard: Hasard): Booster | null {
  if (!CARTES_NOEL.length) return null;
  const manquantes = CARTES_NOEL.filter((l) => nbExemplaires(c, l.id) === 0);
  const pool = manquantes.length ? manquantes : CARTES_NOEL;
  const id = pool[Math.min(pool.length - 1, Math.floor(hasard() * pool.length))].id;
  const nouvelle = nbExemplaires(c, id) === 0;
  c.exemplaires[id] = nbExemplaires(c, id) + 1;
  return { type: 'recompense', cartes: [id], nouvelles: nouvelle ? [id] : [] };
}

function avance(type: (typeof N.semaines)[number]['type'], ev: EvenementQuete): number {
  if (type === 'victoires') return ev.type === 'combat' && ev.gagne ? 1 : 0;
  if (type === 'enLigne') return ev.type === 'combat' && ev.gagne && ev.mode === 'enLigne' ? 1 : 0;
  if (type === 'boosters') return ev.type === 'booster' ? ev.n : 0;
  return 0;
}

export interface GainNoel { titre: string; style: boolean; boosters: Booster[] }

// Note un événement pour la quête de Noël de la semaine. Renvoie la récompense si elle vient d'être réussie.
export function noterNoel(c: Collection, ev: EvenementQuete, jour: string, hasard: Hasard): GainNoel | null {
  const q = queteNoelDu(jour);
  if (!q || c.noel.faites.includes(q.id)) return null;
  const n = avance(q.type, ev);
  if (!n) return null;
  c.noel.progres[q.id] = Math.min(q.but, (c.noel.progres[q.id] ?? 0) + n);
  if (c.noel.progres[q.id] < q.but) return null;
  c.noel.faites.push(q.id);
  if (q.recompense === 'style') { gagnerStyle(c.stylesSerie, 'noel'); return { titre: q.titre, style: true, boosters: [] }; }
  const b = donnerCarteNoel(c, hasard);
  return { titre: q.titre, style: false, boosters: b ? [b] : [] };
}

// Boutique de Noël : renvoie un message d'erreur, ou null quand l'achat est fait.
export function acheterNoel(c: Collection, quoi: 'style' | 'carte', jour: string, boutiqueActive: boolean, hasard: Hasard): { erreur: string } | { booster: Booster | null } {
  if (!boutiqueActive || !evenementNoelEnCours(jour)) return { erreur: 'La boutique de Noël est fermée.' };
  const prix = quoi === 'style' ? N.prixStyle : N.prixCarte;
  if (c.dollars < prix) return { erreur: `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).` };
  if (quoi === 'carte' && !CARTES_NOEL.length) return { erreur: 'Aucune carte de Noël disponible.' };
  c.dollars -= prix;
  if (quoi === 'style') { gagnerStyle(c.stylesSerie, 'noel'); return { booster: null }; }
  return { booster: donnerCarteNoel(c, hasard) };
}

export interface EtatNoel { progres: Record<string, number>; faites: string[] }
export const noelVide = (): EtatNoel => ({ progres: {}, faites: [] });
export function lireNoel(x: unknown): EtatNoel {
  const e = noelVide();
  if (!x || typeof x !== 'object') return e;
  const o = x as { progres?: unknown; faites?: unknown };
  const ids = N.semaines.map((q) => q.id);
  if (o.progres && typeof o.progres === 'object') {
    for (const id of ids) {
      const v = (o.progres as Record<string, unknown>)[id];
      if (typeof v === 'number' && Number.isInteger(v) && v > 0) e.progres[id] = Math.min(v, 1000);
    }
  }
  if (Array.isArray(o.faites)) e.faites = o.faites.filter((id): id is string => typeof id === 'string' && ids.includes(id));
  return e;
}
