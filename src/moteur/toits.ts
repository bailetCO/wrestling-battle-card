// Les toits de New York (Corentin, 14/12/2026). Règles sans affichage ; chiffres : REGLES.monde.toits.
// - Devant chaque grand immeuble (au moins `hautMin` m), le bouton « Toit » fait monter par l'ascenseur : le joueur
//   arrive sur le toit, du côté où il était. Tous les joueurs l'ont (une vraie nouveauté, pas un outil de test).
// - Sur un toit, le bouton « Ascenseur » le fait redescendre au pied de l'immeuble, du côté où il se tient.
// - Il peut aussi sauter : parachute ouvert, il plane (src/moteur/parachute.ts) ; sans parachute ouvert, une chute
//   d'au moins `chute.hauteur` m l'écrase au sol : il reste allongé un moment, puis se relève.
import { REGLES } from './config';
import type { Position } from './monde';
import type { Immeuble } from './ville';

type Bloc = Pick<Immeuble, 'x' | 'z' | 'l' | 'p' | 'h'>;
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
export function pointSurToit(b: Bloc, p: Position): Position & { y: number } {
  const mx = Math.max(0, b.l / 2 - T().bord), mz = Math.max(0, b.p / 2 - T().bord);
  return { x: Math.min(Math.max(p.x, b.x - mx), b.x + mx), z: Math.min(Math.max(p.z, b.z - mz), b.z + mz), y: b.h };
}

/** Le grand immeuble sur le toit duquel le joueur se tient (ses pieds à la hauteur du toit), ou null. */
export function immeubleSous(immeubles: readonly Bloc[], p: Position, y: number): Bloc | null {
  return immeubles.find((b) => grandImmeuble(b) && distanceFacade(b, p) === 0 && Math.abs(y - b.h) < 0.6) ?? null;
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
