// La carte « USA » du hall : New York (Corentin, 10/12/2026). Une grande carte, Manhattan entier en version stylisée.
// Tout est calculé par les règles (src/moteur/ville.ts) d'après les chiffres de REGLES.monde.newYork : le
// quadrillage des rues, les pâtés de maisons, Central Park, Broadway, les bords fermés.
// Les lieux utiles sont ceux de l'archipel, repris tels quels (mêmes identifiants, mêmes fenêtres, mêmes
// intérieurs) : seule leur place change. C'est la base commune des futures cartes.
import { REGLES } from '../moteur/config';
import { arrondir } from '../moteur/relief';
import { construireVille } from '../moteur/ville';
import type { Batiment, Lieu } from '../moteur/monde';
import { maison, perso } from './ile-principale';

const V = REGLES.monde.newYork, TOUR = REGLES.tour;
export const VILLE_NEW_YORK = construireVille();

/** Un élément de l'archipel repris à New York : le même, à une autre place, sa porte du côté voulu. */
function repris(source: Batiment, e: (typeof V.lieux)[number]): Batiment {
  const pose = maison(source.id, e.nom ?? source.nom, source.ecran, e.x, e.z, source.l, source.p, source.h, e.cote);
  return { ...source, nom: pose.nom, x: e.x, z: e.z, porte: source.plat && source.rond ? { x: e.x, z: e.z } : pose.porte };
}

/** Le hall de la Tour des Champions universitaires : l'hôtesse et les quatre épreuves. On en ressort à New York. */
export function construireHallTour(): Lieu {
  const H = TOUR.hall, X = TOUR.textes;
  const choix = (mode: string) => [{ nom: X.combattre, action: 'tourCombat' as const, arg: mode }, { nom: X.equipe, action: 'tourEquipe' as const, arg: mode }];
  return {
    id: TOUR.lieu, nom: TOUR.court, limite: { l: H.l, p: H.p }, depart: { x: 0, z: H.p / 2 - 4 }, dehors: { lieu: 'newyork', objet: TOUR.batiment },
    objets: [
      perso(H.accueil.id, H.accueil.nom, H.accueil.x, H.accueil.z, 'sud', X.accueil),
      ...H.epreuves.map((e) => maison(e.id, e.nom, null, e.x, e.z, e.l, e.p, e.h, 'sud', { dialogue: { qui: e.nom, texte: X[e.mode as 'tableau' | 'etages' | 'sansFilet'] }, objet: true, choix: choix(e.mode) })),
      maison('sortie', 'Sortie', null, 0, H.p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true }),
    ],
  };
}

/** New York, avec les éléments repris des lieux de l'archipel (`sources` : ces lieux, déjà construits). */
export function construireNewYork(sources: Record<string, Lieu>): Lieu {
  const H = V.heliport;
  const objets: Batiment[] = [
    // L'héliport de la pointe sud : l'hélicoptère et la borne ramènent au Hall d'accueil.
    maison(H.helico.id, H.helico.nom, null, H.helico.x, H.helico.z, H.helico.taille, H.helico.taille, 1.6, 'ouest', { rond: true, choix: [{ nom: 'Retourner au Hall', action: 'hall' }] }),
    maison(H.borne.id, H.borne.nom, null, H.borne.x, H.borne.z, H.borne.l, H.borne.p, H.borne.h, 'nord', { choix: [{ nom: 'Retourner au Hall', action: 'hall' }] }),
    // La Tour des Champions universitaires (règles : src/moteur/tour.ts) : on entre dans son hall.
    maison(TOUR.batiment, TOUR.nom, null, TOUR.place.x, TOUR.place.z, TOUR.place.l, TOUR.place.p, TOUR.place.h, TOUR.place.cote as 'sud', { interieur: TOUR.lieu }),
    ...V.lieux.flatMap((e) => {
      const source = sources[e.de]?.objets.find((b) => b.id === e.id);
      return source ? [repris(source, e)] : [];
    }),
  ];
  return {
    id: 'newyork', nom: VILLE_NEW_YORK.nom, decor: 'ville', limite: null, terrain: VILLE_NEW_YORK.terrain, ville: VILLE_NEW_YORK,
    chemins: VILLE_NEW_YORK.allees.map((c) => arrondir(c, false)), // les allées de Central Park, en courbe douce
    depart: VILLE_NEW_YORK.depart, objets,
  };
}
