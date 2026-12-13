// « Sur les traces de Cocoach » côté sauvegarde (règles : src/moteur/traces.ts) : les faits tirés de la collection,
// l'avancée appliquée (primes, écrans ouverts), et le Rival placé pour la mission où il barre la route.
import {
  MISSIONS, REGLES, avancerTraces, convertirTraces, gardienSuivant, pontLibre, rivalVide, type Avancee, type EtatTraces, type FaitsTraces,
} from '../moteur';
import type { Collection } from './collection';
import { ETAPES } from './histoire';

const PONTS = Object.keys(REGLES.ponts) as readonly string[];

/** L'état des missions (une collection d'avant la conversion : converti tout de suite). */
export function tracesDe(c: Collection): EtatTraces {
  c.traces ??= convertirTraces({ etape: c.histoire.etape, victoires: c.victoires });
  return c.traces;
}

/** Les anciennes quêtes déjà réussies dans l'ancienne histoire (les quêtes passées ne comptent pas). */
const anciennesReussies = (c: Collection): string[] => ETAPES.slice(0, c.histoire.etape).map((e) => e.id).filter((id) => !c.histoire.passees.includes(id));

export function faitsTraces(c: Collection, surIle = false): FaitsTraces {
  return {
    victoires: c.victoires, anciennes: anciennesReussies(c), pontsLibres: PONTS.filter((p) => pontLibre(c.ponts, p)),
    visites: Object.keys(c.mondes?.visites ?? {}), rival: c.rivalMonde?.victoires ?? 0,
    surIle: surIle || c.victoires > 0 || c.position?.lieu === 'ile',
  };
}

/** Les mots-clés des cibles qui dépendent de la partie : le prochain gardien de chaque pont, Ludo, Enzo. */
export function aliasTraces(c: Collection, ludo: string | null): Record<string, string | null> {
  const a: Record<string, string | null> = { ludo, rival: rivalDeMission() };
  for (const p of PONTS) a[`gardien:${p}`] = gardienSuivant(c.ponts, p)?.perso ?? null;
  return a;
}

/** Où Enzo attend pendant la mission du Rival : l'Île Compétition, comme le dit la mission. */
const ILE_RIVAL = REGLES.rivalMonde.iles.find((i) => i.pont === 'pont-competition')!;
const rivalDeMission = () => ILE_RIVAL.perso;
const MISSION_RIVAL = MISSIONS.findIndex((m) => m.pas.some((p) => p.type === 'faire' && p.tache.type === 'rival'));

/** Pendant la mission du Rival, Enzo attend sur l'Île Compétition, même s'il était déjà parti. */
function placerRival(c: Collection): void {
  if (c.traces?.mission !== MISSION_RIVAL) return;
  const r = c.rivalMonde ?? rivalVide();
  if (r.ou !== ILE_RIVAL.id || r.battu) c.rivalMonde = { ...r, ou: ILE_RIVAL.id, battu: false };
}

/** Applique une avancée : l'état, les primes (pièces), les écrans qui s'ouvrent. Rend les missions finies. */
export function appliquerTraces(c: Collection, a: Avancee): Avancee['finies'] {
  c.traces = a.etat;
  for (const f of a.finies) c.dollars += f.pieces;
  for (const o of a.ouverts) if (!c.ouverts.includes(o)) c.ouverts.push(o);
  placerRival(c);
  return a.finies;
}

/** Fait passer les tâches déjà réussies (à appeler après un combat, à l'entrée dans le monde…). */
export const avancerTracesCollection = (c: Collection, surIle = false): Avancee['finies'] => appliquerTraces(c, avancerTraces(tracesDe(c), faitsTraces(c, surIle)));
