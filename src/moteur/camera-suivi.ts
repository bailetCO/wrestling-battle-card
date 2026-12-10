// La caméra « suivi du dos » du monde ouvert (Corentin, 10/12/2026). Règles sans affichage ; chiffres :
// REGLES.monde.camera.suivi3e et REGLES.monde.globe.
// Trois caméras : « haut » (la vue d'origine, de haut, toujours tournée vers le nord), « dos » (la caméra se place
// derrière le joueur et tourne toute seule pour y rester), « libre » (pareil, et un doigt sur la droite de l'écran
// la fait tourner). Dans une salle (intérieur d'une maison), la vue reste celle de haut.
// Quatre formes de monde : « plat », « leger », « globe », « planete » : seul le DESSIN est courbé autour du joueur
// (rayon de la boule) ; les règles (chemins, collisions, cachettes, mini-carte) restent sur un monde plat.
// Angles : comme pour le personnage, 0 = vers le sud (+z). La vue de haut regarde vers le nord : lacet = π.
import { REGLES } from './config';
import { ecartAngle } from './monde';

export const CAMERAS = ['haut', 'dos', 'libre'] as const;
export type ModeCamera = typeof CAMERAS[number];
export const FORMES = ['plat', 'leger', 'globe', 'planete'] as const;
export type FormeMonde = typeof FORMES[number];
export interface ReglagesMonde { camera: ModeCamera; forme: FormeMonde }

const S = REGLES.monde.camera.suivi3e, G = REGLES.monde.globe;
export const LACET_NORD = Math.PI;

/** Les réglages par défaut (choix de Corentin : suivi du dos avec le doigt, planète). */
export const reglagesMondeDefaut = (): ReglagesMonde => ({ camera: S.defaut, forme: G.defaut });
/** Lecture d'une sauvegarde : une valeur inconnue reprend le réglage par défaut. */
export function lireReglagesMonde(x: unknown): ReglagesMonde {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, d = reglagesMondeDefaut();
  return { camera: (CAMERAS as readonly unknown[]).includes(o.camera) ? (o.camera as ModeCamera) : d.camera, forme: (FORMES as readonly unknown[]).includes(o.forme) ? (o.forme as FormeMonde) : d.forme };
}

/** La caméra vraiment utilisée ici : dans une salle, toujours la vue de haut. */
export const cameraDuLieu = (mode: ModeCamera, salle: boolean): ModeCamera => (salle ? 'haut' : mode);
/** Le rayon de la boule ici (0 : monde plat). Vue de haut ou salle : plat. Sur un pont : la forme `pont` au plus. */
export function rayonGlobe(r: ReglagesMonde, salle: boolean, pont: boolean): number {
  if (salle || r.camera === 'haut') return 0;
  const forme = pont && FORMES.indexOf(r.forme) > FORMES.indexOf(G.pont) ? G.pont : r.forme;
  return G.rayons[forme];
}
/**
 * Le rayon de la boule quand le joueur est en hauteur (`hauteur` : le sol sous ses pieds, en mètres). Plus il est
 * haut, plus on voit loin : au-dessus de `des` mètres, la boule s'aplatit. Sur le plat et les collines, rien ne change.
 */
export function rayonEnHauteur(rayon: number, hauteur: number): number {
  return rayon > 0 ? rayon * (1 + Math.max(0, hauteur - G.altitude.des) / G.altitude.par) : 0;
}
/** De combien un point à la distance `d` du joueur descend sous l'horizon, pour une boule de rayon `rayon`. */
export const chuteGlobe = (d: number, rayon: number): number => (rayon > 0 ? (d * d) / (2 * rayon) : 0);

/**
 * Le geste du doigt (dx, dy à l'écran) ramené sur la carte, pour une caméra qui regarde vers `lacet` : « vers le
 * haut de l'écran » veut dire « droit devant la caméra ». Vue de haut (lacet = π) : le geste ne change pas.
 */
export function gesteSurCarte(dx: number, dy: number, lacet: number): { dx: number; dy: number } {
  const c = Math.cos(lacet), s = Math.sin(lacet);
  return { dx: -c * dx - s * dy, dy: s * dx - c * dy };
}

/**
 * La caméra revient derrière le joueur qui marche (`angle` : là où il va). Elle tourne d'autant plus vite qu'il
 * part de côté, et pas du tout s'il vient droit vers elle (sinon elle ferait demi-tour sans fin).
 * `tenue` : un doigt la tient (mode libre) : elle ne bouge pas toute seule.
 */
export function lacetSuivant(lacet: number, angle: number, enMarche: boolean, dt: number, mode: ModeCamera, tenue = false): number {
  if (mode === 'haut') return LACET_NORD;
  if (!enMarche || tenue) return lacet;
  const e = ecartAngle(lacet, angle), cote = Math.abs(Math.sin(e));
  const poids = Math.abs(e) < Math.PI / 2 ? Math.max(cote, S.poidsDevant) : cote;
  const pas = Math.min(1, Math.max(dt, 0) * (mode === 'dos' ? S.rotation : S.rotationLibre) * poids);
  return lacet + e * pas;
}

/** Le doigt de droite fait tourner la caméra (mode libre) : `dx`, `dy` en pixels depuis la dernière image. */
export function tournerCamera(lacet: number, tangage: number, dx: number, dy: number): { lacet: number; tangage: number } {
  return { lacet: lacet - dx * S.sensibilite, tangage: Math.min(S.tangageMax, Math.max(S.tangageMin, tangage + dy * S.sensibiliteTangage)) };
}
/** Ce doigt, posé à `x` sur un écran large de `largeur`, tient-il la caméra (et non la marche) ? */
export const doigtCamera = (mode: ModeCamera, x: number, largeur: number): boolean => mode === 'libre' && x > largeur * (1 - S.zoneDoigt);

/** Où se place la caméra de suivi (derrière le joueur, un peu en hauteur) et le point qu'elle regarde (devant lui). */
export function placeCameraSuivi(p: { x: number; z: number }, lacet: number, tangage: number, zoom = 1): { x: number; y: number; z: number; vise: { x: number; y: number; z: number } } {
  const d = S.distance / zoom, sx = Math.sin(lacet), sz = Math.cos(lacet);
  return {
    x: p.x - sx * d * Math.cos(tangage), y: S.hauteur + d * Math.sin(tangage) * S.monte, z: p.z - sz * d * Math.cos(tangage),
    vise: { x: p.x + sx * S.devant / zoom, y: S.hauteur, z: p.z + sz * S.devant / zoom },
  };
}
