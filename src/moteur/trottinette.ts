// La trottinette électrique (Corentin, 10/12/2026) : un bouton du monde que le joueur active pour aller plus vite sur
// une grande carte. Règles sans affichage ; chiffres : REGLES.monde.trottinette.
// - On ne roule que dans une ville, dehors : jamais dans une salle, sur un pont ni sur une île de l'archipel.
// - Elle ne change que la vitesse : les murs, les arbres, les lacs et les bords de la carte arrêtent le joueur pareil.
// - Entrer dans un bâtiment, ou quitter la ville, la range toute seule.
import { REGLES } from './config';
import type { Lieu } from './monde';

/** Peut-on rouler dans ce lieu ? */
export const peutRouler = (lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined): boolean => !!lieu && lieu.decor === 'ville' && !lieu.limite;

/** Le bouton est touché : on monte, ou on descend. Là où l'on ne roule pas, on reste à pied. */
export const basculerTrottinette = (dessus: boolean, lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined): boolean => peutRouler(lieu) && !dessus;

/** La vitesse sur la trottinette, selon le glissement du doigt (`part` : 0 petit glissement, 1 grand glissement). */
export function vitesseTrottinette(part: number): number {
  const T = REGLES.monde.trottinette;
  return T.lente + (T.rapide - T.lente) * Math.min(1, Math.max(0, part));
}
