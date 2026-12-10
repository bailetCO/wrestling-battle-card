// La carte « USA » du hall : New York (Corentin, 10/12/2026). Une grande carte, Manhattan entier en version stylisée.
// Tout est calculé par les règles (src/moteur/ville.ts) d'après les chiffres de REGLES.monde.newYork : le
// quadrillage des rues, les pâtés de maisons, Central Park, les bords fermés.
// Étape 1 : le terrain seul. Les bâtiments utiles (les mêmes que sur l'archipel) et la tour viennent ensuite.
import { arrondir } from '../moteur/relief';
import { construireVille } from '../moteur/ville';
import type { Lieu } from '../moteur/monde';

export const VILLE_NEW_YORK = construireVille();

export const NEW_YORK: Lieu = {
  id: 'newyork', nom: VILLE_NEW_YORK.nom, decor: 'ville', limite: null, terrain: VILLE_NEW_YORK.terrain, ville: VILLE_NEW_YORK,
  chemins: VILLE_NEW_YORK.allees.map((c) => arrondir(c, false)), // les allées de Central Park, en courbe douce
  depart: VILLE_NEW_YORK.depart, objets: [],
};
