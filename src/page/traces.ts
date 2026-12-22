// « Sur les traces de Cocoach » côté sauvegarde (règles : src/moteur/traces.ts) : les faits tirés de la collection,
// l'avancée appliquée (primes, écrans ouverts), et le Rival placé pour la mission où il barre la route.
import {
  FIN_SBH, FIN_USA, MISSIONS, REGLES, avancerTraces, convertirTraces, gardienSuivant, pontLibre, rivalVide, sbhFini, usaFini, type Avancee, type EtatTraces, type FaitsTraces,
} from '../moteur';
import type { Collection } from './collection';
import { ETAPES, carteDarius, legendaireOfferte } from './histoire';
import { ouvrirBooster } from './collection';

const PONTS = Object.keys(REGLES.ponts) as readonly string[];

/** L'état des missions (une collection d'avant la conversion : converti tout de suite). */
export function tracesDe(c: Collection): EtatTraces {
  c.traces ??= convertirTraces({ etape: c.histoire.etape, victoires: c.victoires });
  return c.traces;
}

/** Les anciennes quêtes déjà réussies dans l'ancienne histoire (les quêtes passées ne comptent pas). */
const anciennesReussies = (c: Collection): string[] => ETAPES.slice(0, c.histoire.etape).map((e) => e.id).filter((id) => !c.histoire.passees.includes(id));

export function faitsTraces(c: Collection, surIle = false, ici: string | null = null): FaitsTraces {
  return {
    ici: ici ?? c.position?.lieu ?? null, arenes: c.tour?.arenes?.battus ?? [], etageTour: c.tour?.etage ?? 1,
    victoires: c.victoires, anciennes: anciennesReussies(c), pontsLibres: PONTS.filter((p) => pontLibre(c.ponts, p)),
    visites: Object.keys(c.mondes?.visites ?? {}), rival: c.rivalMonde?.victoires ?? 0,
    surIle: surIle || c.victoires > 0 || c.position?.lieu === 'ile',
    // Une semaine de l'Île des Lutteurs complète (le cadeau reçu), même avant cette règle du 22/12/2026.
    ileLutteurs: c.ileLutteurs?.recompense === true,
  };
}

/** Les mots-clés des cibles qui dépendent de la partie : le prochain gardien de chaque pont, Ludo, Enzo, et le premier
 * lutteur de l'Île des Lutteurs pas encore battu cette semaine (`ileLutteurs`, donné par l'écran du monde). */
export function aliasTraces(c: Collection, ludo: string | null, ileLutteurs: string | null = null): Record<string, string | null> {
  const a: Record<string, string | null> = { ludo, rival: rivalDeMission(), ileLutteurs };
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
  if (a.finies.some((f) => f.n === FIN_SBH)) recompenseChampion(c, Math.random);
  if (a.finies.some((f) => f.n === FIN_USA)) recompenseChampionUsa(c, Math.random);
  return a.finies;
}

/** Le fait retenu quand la récompense du combat de champion (celle de l'ancienne quête « Le sommet ») est reçue. */
export const FAIT_SOMMET = 'sommet-recu';
const ETAPE_SOMMET = ETAPES.findIndex((e) => e.id === 'rival-champion');
/** La récompense de l'ancienne quête « Le sommet » est-elle déjà reçue (ici, ou dans l'ancienne histoire) ? */
export const sommetRecu = (c: Collection): boolean => !!c.traces?.faits.includes(FAIT_SOMMET) || (c.histoire.etape > ETAPE_SOMMET && !c.histoire.passees.includes('rival-champion'));

/** Le champion de Saint-Barth : une carte légendaire qu'il n'a pas et la carte de Darius, dans ses récompenses à
 * ouvrir. Jamais deux fois (ni ici, ni par l'ancienne quête). */
export function recompenseChampion(c: Collection, hasard: () => number): boolean {
  if (sommetRecu(c) || !c.traces) return false;
  c.traces = { ...c.traces, faits: [...c.traces.faits, FAIT_SOMMET] };
  c.aOuvrir.push({ titre: 'Champion de Saint-Barth', source: 'quetes', boosters: [legendaireOfferte(c, hasard), carteDarius(c, hasard)] });
  return true;
}

/** Le champion des USA : des boosters épiques (REGLES.traces.championUsa), dans ses récompenses à ouvrir. Une fois. */
export const FAIT_CHAMPION_USA = 'usa-recu';
export function recompenseChampionUsa(c: Collection, hasard: () => number): boolean {
  if (!c.traces || c.traces.faits.includes(FAIT_CHAMPION_USA)) return false;
  c.traces = { ...c.traces, faits: [...c.traces.faits, FAIT_CHAMPION_USA] };
  c.aOuvrir.push({ titre: 'Champion des USA', source: 'quetes', boosters: Array.from({ length: REGLES.traces.championUsa.epiques }, () => ouvrirBooster(c, hasard, 'epique')) });
  return true;
}

/** Les aventures dont le joueur est le champion (tampon « Champion » du passeport). */
export const championsPasseport = (c: Collection): string[] => [...(sbhFini(c.traces) ? ['sbh'] : []), ...(usaFini(c.traces) ? ['usa'] : [])];

/** Les pages du carnet de voyage WATW (null : le carnet n'est pas encore confié). Une page est remplie quand son
 * aventure est gagnée. */
export function pagesCarnetWatw(c: Collection): { id: string; nom: string; anecdote?: string; remplie: boolean }[] | null {
  const champions = championsPasseport(c);
  if (!champions.length) return null;
  return REGLES.traces.carnet.pages.map((p) => ({ ...p, remplie: champions.includes(p.id) }));
}

/** Fait passer les tâches déjà réussies (à appeler après un combat, à l'entrée dans le monde…). */
export const avancerTracesCollection = (c: Collection, surIle = false, ici: string | null = null): Avancee['finies'] => appliquerTraces(c, avancerTraces(tracesDe(c), faitsTraces(c, surIle, ici)));
