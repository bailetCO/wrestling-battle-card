// La sauvegarde de la position dans le monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// Le jeu note tout seul où est le joueur (lieu et endroit). Quand il revient, il réapparaît au même endroit. Si le
// lieu n'est plus accessible (le bateau des événements est reparti, un pont n'est pas ouvert sur cet appareil, un lieu
// inconnu de cette version), il réapparaît au point sûr : le quai de l'Île principale. Sur un pont, les fantômes déjà
// battus le restent : le joueur se retrouve donc devant le fantôme suivant. Réglages : REGLES.monde.position.
import { REGLES } from './config';
import { etatEscale } from './voyage';
import type { EtatPonts } from './ponts';

// `depuis` (Corentin, 10/12/2026) : la grande carte d'où le joueur est entré dans ce lieu (New York), pour y ressortir.
export interface EtatPosition { lieu: string; x: number; z: number; depuis?: string }
/** Où faire réapparaître le joueur : à un endroit précis, ou devant un quai (`quai`). */
export type Reprise = { lieu: string; x: number; z: number; depuis?: string; quai?: undefined } | { lieu: string; quai: string };

const P = REGLES.monde.position;
const arrondi = (n: number) => Math.round(n * 10) / 10;

/** Lecture d'une sauvegarde : un lieu (texte court) et deux nombres raisonnables, sinon rien. */
export function lirePosition(x: unknown): EtatPosition | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const { lieu, x: px, z: pz, depuis } = x as Record<string, unknown>;
  if (typeof lieu !== 'string' || !lieu || lieu.length > 40) return undefined;
  if (typeof px !== 'number' || typeof pz !== 'number' || !Number.isFinite(px) || !Number.isFinite(pz)) return undefined;
  if (Math.abs(px) > P.borne || Math.abs(pz) > P.borne) return undefined;
  const d = typeof depuis === 'string' && depuis && depuis.length <= 40 ? { depuis } : {};
  return { lieu, x: arrondi(px), z: arrondi(pz), ...d };
}

/** Faut-il noter cette position ? Oui si le lieu a changé ou si le joueur s'est assez éloigné de la dernière note. */
export function positionANoter(avant: EtatPosition | undefined, ici: EtatPosition): boolean {
  return !avant || avant.lieu !== ici.lieu || avant.depuis !== ici.depuis || Math.hypot(avant.x - ici.x, avant.z - ici.z) >= P.distanceMin;
}

/** La position à garder dans la sauvegarde (arrondie : inutile de garder des millimètres). */
export const positionNotee = (ici: EtatPosition): EtatPosition => ({ lieu: ici.lieu, x: arrondi(ici.x), z: arrondi(ici.z), ...(ici.depuis ? { depuis: ici.depuis } : {}) });

/**
 * Où le joueur réapparaît. `connu` : ce lieu existe-t-il dans cette version du monde ? Rien de noté : null (départ
 * habituel). Lieu inconnu, île dont le pont n'est pas ouvert, île d'événement sans bateau : le point sûr.
 */
export function reprise(p: EtatPosition | undefined, ponts: EtatPonts | undefined, bateauLa: boolean, connu: (lieu: string) => boolean): Reprise | null {
  if (!p) return null;
  const repli: Reprise = { lieu: P.repli.lieu, quai: P.repli.quai };
  if (!connu(p.lieu) || (p.depuis && !connu(p.depuis))) return repli;
  const escale = REGLES.voyage.escales.find((e) => e.lieu === p.lieu);
  if (escale && etatEscale(escale, ponts, bateauLa) !== 'ouverte') return repli;
  return { lieu: p.lieu, x: p.x, z: p.z, ...(p.depuis ? { depuis: p.depuis } : {}) };
}

// Les grandes cartes (New York) reprennent les bâtiments de l'archipel, avec leurs intérieurs. Un intérieur ne connaît
// qu'une sortie (l'archipel) : le jeu retient donc la carte d'où le joueur est entré, et l'y fait ressortir.
/** La carte d'origine après l'arrivée dans un lieu : une ville le devient ; une salle ou un pont la gardent ; une île l'efface. */
export function origineApres(origine: string | null, lieu: { id: string; ville?: unknown; dehors?: unknown; decor?: string }): string | null {
  if (lieu.ville) return lieu.id;
  return lieu.dehors || lieu.decor === 'pont' ? origine : null;
}
/** Où mène une sortie : sur la carte d'origine si elle a le même élément (`aLElement`), sinon là où elle mène d'habitude. */
export function sortieVers(cible: { lieu: string; objet: string }, origine: string | null, aLElement: (lieu: string, objet: string) => boolean): { lieu: string; objet: string } {
  return origine && cible.lieu !== origine && aLElement(origine, cible.objet) ? { lieu: origine, objet: cible.objet } : cible;
}

