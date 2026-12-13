// Le cadrage d'une salle fermée (audit premium 2A, 13/12/2026). Dans une salle, la caméra regarde le joueur d'en haut
// (src/moteur/monde.ts, placeCamera). Près de la sortie, le bas de l'écran montrait le vide sous la salle : la caméra
// s'arrête maintenant avant, pour que le seuil de la salle reste au-dessus de la barre des menus, et elle ne dépasse
// pas les murs des côtés. Le joueur continue d'avancer à l'écran. Règles sans affichage ; chiffres :
// REGLES.monde.camera (la caméra) et REGLES.monde.salle (le cadrage).
import { REGLES } from './config';
import type { Limite } from './monde';

const rad = (degres: number) => (degres * Math.PI) / 180;

/**
 * La distance au sol, devant le point visé, d'un point vu à la hauteur `ecran` de l'écran (0 : en haut, 1 : en bas),
 * au zoom `zoom`. Positive : plus près de la caméra que le point visé.
 */
export function distanceEcran(ecran: number, zoom = 1): number {
  const C = REGLES.monde.camera, h = C.hauteur / zoom, recul = C.recul / zoom;
  const plongee = Math.atan2(h, recul), demi = Math.tan(rad(C.champ) / 2);
  const angle = plongee + Math.atan((2 * ecran - 1) * demi); // sous l'horizontale
  return recul - h / Math.tan(angle);
}

/** La demi-largeur vue au sol au niveau du point visé (`aspect` : largeur / hauteur de l'écran). */
export function demiLargeurVue(zoom: number, aspect: number): number {
  const C = REGLES.monde.camera, distance = Math.hypot(C.hauteur, C.recul) / zoom;
  return distance * Math.tan(rad(C.champ) / 2) * aspect;
}

/**
 * Le point visé par la caméra dans une salle `limite` (centrée en 0, 0 ; sa sortie est du côté z positif, vers la
 * caméra) : le point voulu (`cible`, d'habitude le joueur), retenu pour que le seuil ne descende pas sous
 * `REGLES.monde.salle.seuilEcran` et que la vue ne dépasse pas les murs des côtés de plus de `cote` mètres.
 * Une salle plus étroite que la vue : la caméra reste au milieu.
 */
export function cadrageSalle(cible: { x: number; z: number }, limite: Limite, zoom: number, aspect: number): { x: number; z: number } {
  const S = REGLES.monde.salle;
  const zMax = limite.p / 2 - distanceEcran(S.seuilEcran, zoom);
  const xMax = Math.max(0, limite.l / 2 + S.cote - demiLargeurVue(zoom, aspect));
  return { x: Math.min(xMax, Math.max(-xMax, cible.x)), z: Math.min(zMax, cible.z) };
}
