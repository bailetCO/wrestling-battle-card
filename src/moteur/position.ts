// La sauvegarde de la position dans le monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// Le jeu note tout seul où est le joueur (lieu et endroit). Quand il revient, il réapparaît au même endroit. Si le
// lieu n'est plus accessible (le bateau des événements est reparti, un pont n'est pas ouvert sur cet appareil, un lieu
// inconnu de cette version), il réapparaît au point sûr : le quai de l'Île principale. Sur un pont, les fantômes déjà
// battus le restent : le joueur se retrouve donc devant le fantôme suivant. Réglages : REGLES.monde.position.
import { REGLES } from './config';
import { etatEscale } from './voyage';
import type { EtatPonts } from './ponts';

export interface EtatPosition { lieu: string; x: number; z: number }
/** Où faire réapparaître le joueur : à un endroit précis, ou devant un quai (`quai`). */
export type Reprise = { lieu: string; x: number; z: number; quai?: undefined } | { lieu: string; quai: string };

const P = REGLES.monde.position;
const arrondi = (n: number) => Math.round(n * 10) / 10;

/** Lecture d'une sauvegarde : un lieu (texte court) et deux nombres raisonnables, sinon rien. */
export function lirePosition(x: unknown): EtatPosition | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const { lieu, x: px, z: pz } = x as Record<string, unknown>;
  if (typeof lieu !== 'string' || !lieu || lieu.length > 40) return undefined;
  if (typeof px !== 'number' || typeof pz !== 'number' || !Number.isFinite(px) || !Number.isFinite(pz)) return undefined;
  if (Math.abs(px) > P.borne || Math.abs(pz) > P.borne) return undefined;
  return { lieu, x: arrondi(px), z: arrondi(pz) };
}

/** Faut-il noter cette position ? Oui si le lieu a changé ou si le joueur s'est assez éloigné de la dernière note. */
export function positionANoter(avant: EtatPosition | undefined, ici: EtatPosition): boolean {
  return !avant || avant.lieu !== ici.lieu || Math.hypot(avant.x - ici.x, avant.z - ici.z) >= P.distanceMin;
}

/** La position à garder dans la sauvegarde (arrondie : inutile de garder des millimètres). */
export const positionNotee = (ici: EtatPosition): EtatPosition => ({ lieu: ici.lieu, x: arrondi(ici.x), z: arrondi(ici.z) });

/**
 * Où le joueur réapparaît. `connu` : ce lieu existe-t-il dans cette version du monde ? Rien de noté : null (départ
 * habituel). Lieu inconnu, île dont le pont n'est pas ouvert, île d'événement sans bateau : le point sûr.
 */
export function reprise(p: EtatPosition | undefined, ponts: EtatPonts | undefined, bateauLa: boolean, connu: (lieu: string) => boolean): Reprise | null {
  if (!p) return null;
  const repli: Reprise = { lieu: P.repli.lieu, quai: P.repli.quai };
  if (!connu(p.lieu)) return repli;
  const escale = REGLES.voyage.escales.find((e) => e.lieu === p.lieu);
  if (escale && etatEscale(escale, ponts, bateauLa) !== 'ouverte') return repli;
  return { lieu: p.lieu, x: p.x, z: p.z };
}
