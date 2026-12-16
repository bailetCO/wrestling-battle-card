// Le défi du skateur de Washington Square (Corentin, 14/12/2026). Règles sans affichage ; chiffres et textes :
// REGLES.monde.defiSkate.
// - Le skateur prête sa planche : le joueur doit faire un tour complet autour du Tapis des amis, sur le skate, en moins
//   de `duree` secondes. Le sens ne compte pas.
// - Le tour se mesure à l'angle parcouru autour du centre (`x`, `z`), seulement à plus de `rMin` m du centre (on ne
//   triche pas en tournant sur place).
// - S'éloigner à plus de `rMax` m du centre, c'est sortir du square : le défi est raté. Le temps écoulé aussi.
// - Gagné : la quête « Le défi du skateur » est faite et le skate est à lui. Raté : il peut réessayer.
import { REGLES } from './config';
import type { Position } from './monde';

const D = () => REGLES.monde.defiSkate;
/** Où en est le défi : `debut` (ms), l'angle parcouru (`tour`, en radians, signé) et le dernier angle vu. */
export interface DefiSkate { debut: number; tour: number; dernier: number | null }
export type FinDefi = 'gagne' | 'temps' | 'sorti' | null;

export const commencerDefi = (maintenant: number): DefiSkate => ({ debut: maintenant, tour: 0, dernier: null });

const ecart = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)); // ramené entre -π et π

/** Le joueur est en `p` au temps `maintenant` (ms) : le défi avance, et dit s'il est fini. */
export function avancerDefi(e: DefiSkate, p: Position, maintenant: number): { etat: DefiSkate; fin: FinDefi } {
  const { x, z, rMin, rMax, duree } = D(), d = Math.hypot(p.x - x, p.z - z);
  if (d > rMax) return { etat: e, fin: 'sorti' };
  let etat = e;
  if (d >= rMin) {
    const a = Math.atan2(p.z - z, p.x - x);
    etat = { ...e, tour: e.dernier === null ? e.tour : e.tour + ecart(a - e.dernier), dernier: a };
  } else etat = { ...e, dernier: null }; // trop près du centre : l'angle ne compte pas
  if (Math.abs(etat.tour) >= 2 * Math.PI) return { etat, fin: 'gagne' };
  if (maintenant - e.debut > duree * 1000) return { etat, fin: 'temps' };
  return { etat, fin: null };
}

/** La part du tour faite (0 à 100) et les secondes qui restent, pour le bandeau. */
export const progresDefi = (e: DefiSkate, maintenant: number): { pourcent: number; secondes: number } => ({
  pourcent: Math.min(100, Math.round((Math.abs(e.tour) / (2 * Math.PI)) * 100)),
  secondes: Math.max(0, Math.ceil(D().duree - (maintenant - e.debut) / 1000)),
});

/** La quête qui se gagne par ce défi. */
export const QUETE_DEFI_SKATE = 'skate-washington';
