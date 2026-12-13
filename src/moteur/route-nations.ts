// La Route des Nations du monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// Cocoach attend à l'entrée de la Route. À chaque nation battue en Carrière, il félicite le joueur une fois : quelques
// pièces et une astuce de jeu pour la suite. Plusieurs nations battues depuis la dernière visite : les pièces de
// chacune, et l'astuce de la plus récente. Tous les chiffres et les textes viennent de REGLES.routeNations (config.ts).
import { REGLES } from './config';

export interface ReglesRoute { pieces: number; astuces: readonly string[] }
const R0: ReglesRoute = REGLES.routeNations;

/** Lecture d'une sauvegarde : le nombre de nations déjà félicitées. */
export const lireRouteNations = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.floor(x)) : 0);

/** Nations battues pas encore félicitées. */
export const nationsAFeliciter = (felicitees: number | undefined, battues: number): number => Math.max(0, battues - (felicitees ?? 0));

/** L'astuce donnée pour la n-ième nation battue (la dernière astuce sert pour les suivantes). */
export const astuceNation = (n: number, R: ReglesRoute = R0): string => R.astuces[Math.max(0, Math.min(R.astuces.length, n) - 1)] ?? '';

/** Cocoach félicite : rien si aucune nouvelle nation n'est battue. */
export function feliciterNations(felicitees: number | undefined, battues: number, R: ReglesRoute = R0): { felicitees: number; nations: number; pieces: number; astuce: string | null } {
  const nations = nationsAFeliciter(felicitees, battues);
  if (!nations) return { felicitees: felicitees ?? 0, nations: 0, pieces: 0, astuce: null };
  return { felicitees: battues, nations, pieces: nations * R.pieces, astuce: astuceNation(battues, R) };
}
