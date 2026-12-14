// La trottinette électrique (Corentin, 10/12/2026) : un bouton du monde que le joueur active pour aller plus vite sur
// une grande carte. Règles sans affichage ; chiffres : REGLES.monde.trottinette.
// - On ne roule que dans une ville, dehors : jamais dans une salle, sur un pont ni sur une île de l'archipel.
// - Elle ne change que la vitesse : les murs, les arbres, les lacs et les bords de la carte arrêtent le joueur pareil.
// - Entrer dans un bâtiment, ou quitter la ville, la range toute seule.
import { REGLES } from './config';
import type { Lieu } from './monde';

// Le quad de Cocoach (mission 15 de Saint-Barth, src/moteur/traces.ts ; QCM de Corentin du 12/12/2026 : « simple
// d'abord ») : le même bouton, mais il roule aussi sur les îles de l'archipel, dehors (jamais dans une salle ni sur
// un pont). En attendant son modèle 3D (lot 3d-quad.json, session locale), la scène montre la trottinette.
let quad = false;
/** Le joueur a-t-il le quad ? (la page le dit à chaque rafraîchissement du monde) */
export const reglerQuad = (oui: boolean): void => { quad = oui; };
export const aQuad = (): boolean => quad;
/** Roule-t-on en quad ici (une île, dehors), plutôt qu'en trottinette (une ville) ? */
export const enQuad = (lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined, avecQuad = quad): boolean => !!lieu && avecQuad && !lieu.limite && lieu.decor !== 'ville' && lieu.decor !== 'pont';

/** Peut-on rouler dans ce lieu ? (une ville, dehors ; avec le quad, aussi une île, dehors) */
export const peutRouler = (lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined, avecQuad = quad): boolean => !!lieu && !lieu.limite && (lieu.decor === 'ville' || enQuad(lieu, avecQuad));

/** Le bouton est touché : on monte, ou on descend. Là où l'on ne roule pas, on reste à pied. */
export const basculerTrottinette = (dessus: boolean, lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined): boolean => peutRouler(lieu) && !dessus;

/** La vitesse sur la trottinette, selon le glissement du doigt (`part` : 0 petit glissement, 1 grand glissement). */
// `turbo` : le bouton COURIR est allumé sur la trottinette (Corentin, 14/12/2026) : la vitesse est multipliée par
// `REGLES.monde.trottinette.turbo` (et le geste est déjà allongé jusqu'à la pleine vitesse par gesteCourse).
export function vitesseTrottinette(part: number, turbo = false): number {
  const T = REGLES.monde.trottinette;
  return (T.lente + (T.rapide - T.lente) * Math.min(1, Math.max(0, part))) * (turbo ? T.turbo : 1);
}
