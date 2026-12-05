// Collection « Marques & Sponsors » et événement Nemea (Corentin, 05/12/2026 ; sans affichage).
// - La collection (onglet, cartes, fonds de chargement Nemea) apparaît le jour EVENEMENT_NEMEA.debut ; avant,
//   seulement l'administrateur la voit, en aperçu. Une carte déjà gagnée reste visible pour toujours.
// - Pendant l'événement (du début à la fin, jours de Paris) : 10 quêtes visibles en même temps, 5 par carte.
//   Chaque quête réussie donne 1 exemplaire de sa carte, une seule fois : 5 exemplaires = de quoi la monter
//   Champion du Monde par la fusion.

import { EVENEMENT_NEMEA as E, type QueteMarque } from '../moteur';
import { nbExemplaires, type Booster, type Collection } from './collection';
import type { EvenementQuete } from './quetes';
import { serieDe } from './series';

export const evenementNemeaEnCours = (jour: string) => jour >= E.debut && jour <= E.fin;
export const evenementNemeaFini = (jour: string) => jour > E.fin;
// Collection visible : à partir du début de l'événement, ou en aperçu pour l'administrateur.
export const marquesVisibles = (jour: string, admin = false) => admin || jour >= E.debut;

// Annonce de l'événement (écran d'annonce, une seule fois, pendant l'événement, une fois le mode histoire commencé).
export const annonceNemeaAMontrer = (scenesVues: string[], coach: boolean, etape: number, jour: string) =>
  evenementNemeaEnCours(jour) && coach && etape >= 1 && !scenesVues.includes('evt-nemea');

export interface EtatMarques { progres: Record<string, number>; faites: string[] }
export const marquesVide = (): EtatMarques => ({ progres: {}, faites: [] });

// Lecture d'une sauvegarde : seulement des quêtes connues et des nombres entiers positifs.
export function lireMarques(x: unknown): EtatMarques {
  const e = marquesVide();
  if (!x || typeof x !== 'object') return e;
  const o = x as { progres?: unknown; faites?: unknown };
  const ids = E.quetes.map((q) => q.id);
  if (o.progres && typeof o.progres === 'object') {
    for (const id of ids) {
      const v = (o.progres as Record<string, unknown>)[id];
      if (typeof v === 'number' && Number.isInteger(v) && v > 0) e.progres[id] = Math.min(v, 1000);
    }
  }
  if (Array.isArray(o.faites)) e.faites = [...new Set(o.faites.filter((id): id is string => typeof id === 'string' && ids.includes(id)))];
  return e;
}

// Progression apportée par un événement à une quête de ce type.
export function avanceMarque(type: QueteMarque, ev: EvenementQuete): number {
  if (ev.type === 'booster') return type === 'boosters' ? ev.n : 0;
  if (ev.type === 'fusion') return type === 'fusions' ? 1 : 0;
  if (ev.type !== 'combat') return 0;
  if (type === 'enLigne') return ev.mode === 'enLigne' ? 1 : 0;
  if (!ev.gagne) return 0;
  if (type === 'victoires') return 1;
  if (type === 'victoiresEnLigne') return ev.mode === 'enLigne' ? 1 : 0;
  if (type === 'tombes') return ev.tombe ? 1 : 0;
  if (type === 'carteMarque') return ev.lutteur && serieDe(ev.lutteur) === 'marques' ? 1 : 0;
  return 0;
}

export interface GainMarque { titre: string; carte: string; boosters: Booster[] }

// Note un événement pour les quêtes Nemea. Renvoie les quêtes qui viennent d'être réussies (carte déjà ajoutée).
export function noterMarques(c: Collection, ev: EvenementQuete, jour: string): GainMarque[] {
  if (!evenementNemeaEnCours(jour)) return [];
  const gains: GainMarque[] = [];
  for (const q of E.quetes) {
    if (c.marques.faites.includes(q.id)) continue;
    const n = avanceMarque(q.type, ev);
    if (!n) continue;
    c.marques.progres[q.id] = Math.min(q.but, (c.marques.progres[q.id] ?? 0) + n);
    if (c.marques.progres[q.id] < q.but) continue;
    c.marques.faites.push(q.id);
    const nouvelle = nbExemplaires(c, q.carte) === 0;
    c.exemplaires[q.carte] = nbExemplaires(c, q.carte) + 1;
    gains.push({ titre: q.titre, carte: q.carte, boosters: [{ type: 'recompense', cartes: [q.carte], nouvelles: nouvelle ? [q.carte] : [] }] });
  }
  return gains;
}

// Quêtes d'une carte, avec leur progression (pour l'onglet de la Collection).
export function quetesDeCarte(c: Collection, carte: string) {
  return E.quetes.filter((q) => q.carte === carte).map((q) => ({ ...q, progres: c.marques.faites.includes(q.id) ? q.but : c.marques.progres[q.id] ?? 0, faite: c.marques.faites.includes(q.id) }));
}

