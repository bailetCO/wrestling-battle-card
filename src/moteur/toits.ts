// Les toits de New York (Corentin, 14/12/2026). Règles sans affichage ; chiffres : REGLES.monde.toits.
// - Devant chaque grand immeuble (au moins `hautMin` m), le bouton « Toit » fait monter par l'ascenseur : le joueur
//   arrive sur le toit, du côté où il était. Tous les joueurs l'ont (une vraie nouveauté, pas un outil de test).
// - Sur un toit, le bouton « Ascenseur » le fait redescendre au pied de l'immeuble, du côté où il se tient.
// - Il peut aussi sauter : parachute ouvert, il plane (src/moteur/parachute.ts) ; sans parachute ouvert, une chute
//   d'au moins `chute.hauteur` m l'écrase au sol : il reste allongé un moment, puis se relève.
import { REGLES } from './config';
import type { Position } from './monde';
import { retraitDe, type Immeuble } from './ville';

type Bloc = Pick<Immeuble, 'x' | 'z' | 'l' | 'p' | 'h'> & { nom?: string };
const T = () => REGLES.monde.toits;

/** Un immeuble assez haut pour avoir son ascenseur. */
export const grandImmeuble = (b: Bloc): boolean => b.h >= T().hautMin;

/** La distance du point à la façade la plus proche (0 : dans l'immeuble). */
export function distanceFacade(b: Bloc, p: Position): number {
  const dx = Math.max(0, Math.abs(p.x - b.x) - b.l / 2), dz = Math.max(0, Math.abs(p.z - b.z) - b.p / 2);
  return Math.hypot(dx, dz);
}

/** Le grand immeuble devant lequel se tient le joueur (à `portee` m de sa façade au plus), le plus proche ; ou null. */
export function immeubleDevant(immeubles: readonly Bloc[], p: Position): Bloc | null {
  let m: Bloc | null = null, dMin: number = T().portee;
  for (const b of immeubles) {
    if (!grandImmeuble(b)) continue;
    const d = distanceFacade(b, p);
    if (d > 0 && d <= dMin) { dMin = d; m = b; }
  }
  return m;
}

/** Le point du toit où l'ascenseur pose le joueur : du côté où il était, à `bord` m du bord. */
/** Un objet posé sur un toit (réservoir rond, cabanon) : l'ascenseur ne pose pas le joueur dedans. */
export interface ObjetToit { x: number; z: number; l: number; p: number; rond?: boolean }
const gene = (o: ObjetToit, q: Position, r: number): boolean => o.rond
  ? Math.hypot(q.x - o.x, q.z - o.z) < o.l / 2 + r
  : Math.abs(q.x - o.x) < o.l / 2 + r && Math.abs(q.z - o.z) < o.p / 2 + r;

export function pointSurToit(b: Bloc, p: Position, objets: readonly ObjetToit[] = []): Position & { y: number } {
  const t = pointLibre(b, p);
  const r = REGLES.monde.rayonPerso + 0.1, sur = objets.filter((o) => distanceFacade(b, o) === 0);
  if (t.y !== b.h || !sur.some((o) => gene(o, t, r))) return t;
  // Un réservoir ou un cabanon est là : on glisse le long du bord (de part et d'autre, pas à pas) jusqu'à une place libre.
  const rt = retraitDe(b), lelongX = Math.abs(Math.abs(t.z - b.z) - b.p / 2) < Math.abs(Math.abs(t.x - b.x) - b.l / 2);
  const libre = (q: Position) => !sur.some((o) => gene(o, q, r)) && !(rt && Math.abs(q.x - rt.x) < rt.l / 2 + r - 0.1 && Math.abs(q.z - rt.z) < rt.p / 2 + r - 0.1);
  const mx = b.l / 2 - r, mz = b.p / 2 - r;
  for (let k = 1; k <= 40; k++) for (const sgn of [1, -1]) {
    const d = sgn * k * 0.25, q = lelongX ? { x: t.x + d, z: t.z } : { x: t.x, z: t.z + d };
    if (Math.abs(q.x - b.x) > mx || Math.abs(q.z - b.z) > mz) continue;
    if (libre(q)) return { ...q, y: t.y };
  }
  return t;
}

function pointLibre(b: Bloc, p: Position): Position & { y: number } {
  const r = retraitDe(b), place = 2 * REGLES.monde.rayonPerso + 0.1;
  // Un immeuble étroit (l'Empire State, le Flatiron) : pas la place de se tenir à côté de l'étage en retrait ; le
  // joueur arrive sur son dessus, au milieu.
  if (r && (b.l - r.l) / 2 < place && (b.p - r.p) / 2 < place) return { x: r.x, z: r.z, y: r.h };
  // Avec un étage en retrait au milieu du toit, le joueur arrive dans la bande libre entre lui et le bord (au milieu).
  const bx = r ? Math.min(T().bord, (b.l - r.l) / 4) : T().bord, bz = r ? Math.min(T().bord, (b.p - r.p) / 4) : T().bord;
  const mx = Math.max(0, b.l / 2 - bx), mz = Math.max(0, b.p / 2 - bz);
  return { x: Math.min(Math.max(p.x, b.x - mx), b.x + mx), z: Math.min(Math.max(p.z, b.z - mz), b.z + mz), y: b.h };
}

/** Le grand immeuble sur le toit duquel le joueur se tient (ses pieds à la hauteur du toit), ou null. */
export function immeubleSous(immeubles: readonly Bloc[], p: Position, y: number): Bloc | null {
  return immeubles.find((b) => {
    if (!grandImmeuble(b) || distanceFacade(b, p) > 0) return false;
    if (Math.abs(y - b.h) < 0.6) return true; // sur le toit
    const r = retraitDe(b); // ou sur le dessus de l'étage en retrait
    return !!r && Math.abs(y - r.h) < 0.6 && Math.abs(p.x - r.x) <= r.l / 2 && Math.abs(p.z - r.z) <= r.p / 2;
  }) ?? null;
}

/** Le point du trottoir où l'ascenseur repose le joueur : devant la façade la plus proche de lui, à `recul` m. */
export function pointAuPied(b: Bloc, p: Position): Position {
  const r = T().recul, ecarts = [
    { d: b.x + b.l / 2 - p.x, x: b.x + b.l / 2 + r, z: p.z }, // est
    { d: p.x - (b.x - b.l / 2), x: b.x - b.l / 2 - r, z: p.z }, // ouest
    { d: b.z + b.p / 2 - p.z, x: p.x, z: b.z + b.p / 2 + r }, // sud
    { d: p.z - (b.z - b.p / 2), x: p.x, z: b.z - b.p / 2 - r }, // nord
  ];
  const e = ecarts.reduce((a, c) => (c.d < a.d ? c : a));
  return { x: e.x, z: e.z };
}

/** Le bouton des toits : « monter » devant un grand immeuble (à pied, au sol), « descendre » sur son toit, sinon rien. */
export function boutonToit(immeubles: readonly Bloc[], p: Position, etat: string, y: number): 'monter' | 'descendre' | null {
  if (etat === 'perche' && immeubleSous(immeubles, p, y)) return 'descendre';
  if (etat === 'sol' && immeubleDevant(immeubles, p)) return 'monter';
  return null;
}

/** Une chute de `chute` mètres sans parachute ouvert : le joueur s'écrase-t-il au sol ? */
export const ecrase = (chute: number, parachuteOuvert: boolean): boolean => !parachuteOuvert && chute >= T().chute.hauteur;

/** Allongé après une chute : de 1 (à plat) à 0 (debout), selon le temps passé depuis la chute (en ms). */
export function poseEcrase(depuis: number): number {
  const { dureeMs, releve } = T().chute;
  if (depuis < 0 || depuis >= dureeMs) return 0;
  return depuis < dureeMs - releve ? 1 : (dureeMs - depuis) / releve;
}
