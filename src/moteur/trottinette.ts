// La trottinette électrique (Corentin, 10/12/2026) : un bouton du monde que le joueur active pour aller plus vite sur
// une grande carte. Règles sans affichage ; chiffres : REGLES.monde.trottinette.
// - On ne roule que dans une ville, dehors : jamais dans une salle, sur un pont ni sur une île de l'archipel.
// - Elle ne change que la vitesse : les murs, les arbres, les lacs et les bords de la carte arrêtent le joueur pareil.
// - Entrer dans un bâtiment, ou quitter la ville, la range toute seule.
import { REGLES } from './config';
import type { Lieu } from './monde';
import { vehiculeIci, vehiculesIci, type Garage } from './vehicules';

// Le quad de Cocoach (mission 15 de Saint-Barth, src/moteur/traces.ts ; QCM de Corentin du 12/12/2026 : « simple
// d'abord ») : le même bouton, mais il roule aussi sur les îles de l'archipel, dehors (jamais dans une salle ni sur
// un pont). Depuis le stand de véhicules (14/12/2026, src/moteur/vehicules.ts), le garage du joueur décide : un
// véhicule débloqué roule dans sa destination, un véhicule acheté au stand roule partout.
let quad = false;
let garage: Garage = { debloques: ['trottinette'], partout: [], choisi: null };
const avec = (avecQuad: boolean): Garage => {
  const d = garage.debloques.filter((v) => v !== 'quad');
  return { ...garage, debloques: avecQuad ? [...d, 'quad'] : d };
};
/** Le joueur a-t-il le quad ? (la page le dit à chaque rafraîchissement du monde) */
export const reglerQuad = (oui: boolean): void => { quad = oui; garage = avec(oui); };
export const aQuad = (): boolean => quad;
/** Le garage du joueur (la page le donne : déblocages, achats du stand, véhicule choisi, allures). */
let couleurs: Record<string, readonly [string, string]> = {};
export const reglerGarage = (g: Garage, c: Record<string, readonly [string, string]> = couleurs): void => { garage = g; quad = g.debloques.includes('quad'); couleurs = c; };
/** Les deux couleurs de l'allure choisie d'un véhicule (la scène peint le véhicule avec), ou null. */
export const couleursVehicule = (id: string): readonly [string, string] | null => couleurs[id] ?? null;
/** Le véhicule que le bouton prend ici (null : aucun). */
export const vehiculeActuel = (lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined): string | null => vehiculeIci(lieu, garage);
export const garageActuel = (): Garage => garage;
/** Roule-t-on en quad ici (plutôt qu'en trottinette) ? */
export const enQuad = (lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined, avecQuad = quad): boolean => vehiculeIci(lieu, avec(avecQuad)) === 'quad';

/** Peut-on rouler dans ce lieu ? (dehors, avec un véhicule utilisable ici) */
export const peutRouler = (lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined, avecQuad = quad): boolean => vehiculesIci(lieu, avec(avecQuad)).length > 0;

/** Le bouton est touché : on monte, ou on descend. Là où l'on ne roule pas, on reste à pied. */
export const basculerTrottinette = (dessus: boolean, lieu: Pick<Lieu, 'decor' | 'limite'> | null | undefined): boolean => peutRouler(lieu) && !dessus;

/** La vitesse sur la trottinette, selon le glissement du doigt (`part` : 0 petit glissement, 1 grand glissement). */
// `turbo` : le bouton COURIR est allumé sur la trottinette (Corentin, 14/12/2026) : la vitesse est multipliée par
// `REGLES.monde.trottinette.turbo` (et le geste est déjà allongé jusqu'à la pleine vitesse par gesteCourse).
// Chaque véhicule a sa vitesse (Corentin, 15/12/2026) : `REGLES.monde.vehicules.vitesses` ; ceux qui n'y sont pas
// (trottinette, quad) gardent celles de la trottinette. La scène dit quel véhicule roule (`reglerRoulant`).
let roulant: string | null = null;
export const reglerRoulant = (id: string | null): void => { roulant = id; };
export const vehiculeRoulant = (): string | null => roulant;
/** La vitesse d'un véhicule (`part` : 0 petit glissement, 1 grand) ; turbo de COURIR compris. */
export function vitesseVehicule(id: string | null, part: number, turbo = false): number {
  const T = REGLES.monde.trottinette;
  const [lente, rapide] = (id && REGLES.monde.vehicules.vitesses[id]) || [T.lente, T.rapide];
  return (lente + (rapide - lente) * Math.min(1, Math.max(0, part))) * (turbo ? T.turbo : 1);
}
export function vitesseTrottinette(part: number, turbo = false): number {
  return vitesseVehicule(roulant, part, turbo);
}
