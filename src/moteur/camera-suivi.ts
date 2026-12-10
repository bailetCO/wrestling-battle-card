// La caméra « suivi du dos » du monde ouvert (Corentin, 10/12/2026). Règles sans affichage ; chiffres :
// REGLES.monde.camera.suivi3e et REGLES.monde.globe.
// Deux caméras : « haut » (la vue d'origine, de haut, toujours tournée vers le nord) et « dos » (la caméra se place
// derrière le joueur et tourne toute seule pour y rester). Dans une salle (intérieur d'une maison), la vue reste
// celle de haut. Corentin, 10/12/2026 (essai sur iPhone) : on ne tourne la caméra qu'avec un DEUXIÈME doigt posé sur
// l'écran (le premier, où qu'il soit, fait marcher) ; quand on le lâche, elle revient dans le dos du joueur.
// L'ancien réglage « libre » (un doigt à droite de l'écran) n'existe plus : une sauvegarde qui le porte se lit « dos ».
// Quatre formes de monde : « plat », « leger », « globe », « planete » : seul le DESSIN est courbé autour du joueur
// (rayon de la boule) ; les règles (chemins, collisions, cachettes, mini-carte) restent sur un monde plat.
// Angles : comme pour le personnage, 0 = vers le sud (+z). La vue de haut regarde vers le nord : lacet = π.
import { REGLES } from './config';
import { ecartAngle } from './monde';

export const CAMERAS = ['haut', 'dos'] as const;
export type ModeCamera = typeof CAMERAS[number];
export const FORMES = ['plat', 'leger', 'globe', 'planete'] as const;
export type FormeMonde = typeof FORMES[number];
export const STYLES = ['nouveau', 'simple'] as const;
export type StyleMonde = typeof STYLES[number];
/** `style` : absent d'une ancienne sauvegarde, il prend le réglage par défaut. */
export interface ReglagesMonde { camera: ModeCamera; forme: FormeMonde; style: StyleMonde }

const S = REGLES.monde.camera.suivi3e, G = REGLES.monde.globe;
export const LACET_NORD = Math.PI;

/** Les réglages par défaut (choix de Corentin : caméra dans le dos, planète). */
export const reglagesMondeDefaut = (): ReglagesMonde => ({ camera: S.defaut, forme: G.defaut, style: REGLES.monde.style.defaut });
/** Lecture d'une sauvegarde : une valeur inconnue reprend le réglage par défaut ; l'ancien « libre » devient « dos ». */
export function lireReglagesMonde(x: unknown): ReglagesMonde {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, d = reglagesMondeDefaut();
  return { camera: o.camera === 'libre' ? 'dos' : (CAMERAS as readonly unknown[]).includes(o.camera) ? (o.camera as ModeCamera) : d.camera, forme: (FORMES as readonly unknown[]).includes(o.forme) ? (o.forme as FormeMonde) : d.forme, style: (STYLES as readonly unknown[]).includes(o.style) ? (o.style as StyleMonde) : d.style };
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
 * `tenue` : le deuxième doigt la tient : elle ne bouge pas toute seule. `retour` : il vient de la lâcher : elle
 * revient dans le dos du joueur, même s'il est à l'arrêt.
 */
export function lacetSuivant(lacet: number, angle: number, enMarche: boolean, dt: number, mode: ModeCamera, tenue = false, retour = false): number {
  if (mode === 'haut') return LACET_NORD;
  if (tenue) return lacet;
  const e = ecartAngle(lacet, angle), t = Math.max(dt, 0);
  if (!enMarche) return retour ? lacet + e * Math.min(1, t * S.retour) : lacet;
  const cote = Math.abs(Math.sin(e));
  const poids = Math.abs(e) < Math.PI / 2 ? Math.max(cote, S.poidsDevant) : cote;
  return lacet + e * Math.min(1, t * S.rotation * poids);
}
/** Après le deuxième doigt : l'inclinaison de la caméra revient elle aussi à celle de départ. */
export const tangageSuivant = (tangage: number, dt: number, retour: boolean): number => (retour ? tangage + (S.tangage - tangage) * Math.min(1, Math.max(dt, 0) * S.retour) : tangage);
/** Le retour dans le dos est-il fini ? (la caméra est derrière le joueur, à son inclinaison de départ) */
export const retourFini = (lacet: number, angle: number, tangage: number): boolean => Math.abs(ecartAngle(lacet, angle)) < 0.02 && Math.abs(tangage - S.tangage) < 0.01;

/** Le deuxième doigt fait tourner la caméra : `dx`, `dy` en pixels depuis la dernière image. */
export function tournerCamera(lacet: number, tangage: number, dx: number, dy: number): { lacet: number; tangage: number } {
  return { lacet: lacet - dx * S.sensibilite, tangage: Math.min(S.tangageMax, Math.max(S.tangageMin, tangage + dy * S.sensibiliteTangage)) };
}
/**
 * Ce doigt qui se pose tient-il la caméra (et non la marche) ? Seulement s'il est le DEUXIÈME : un premier doigt
 * (`doigtDeMarche`) est déjà posé, où que ce soit. Jamais en vue de haut.
 */
export const doigtCamera = (mode: ModeCamera, doigtDeMarche: boolean): boolean => mode !== 'haut' && doigtDeMarche;

/**
 * Où se place la caméra de suivi (derrière le joueur, un peu en hauteur) et le point qu'elle regarde. Elle vise de
 * façon que les pieds du joueur soient à `piedsEcran` de la hauteur de l'écran (depuis le bas), quels que soient
 * le zoom et l'inclinaison.
 */
export function placeCameraSuivi(p: { x: number; z: number }, lacet: number, tangage: number, zoom = 1): { x: number; y: number; z: number; vise: { x: number; y: number; z: number } } {
  const d = S.distance / zoom, sx = Math.sin(lacet), sz = Math.cos(lacet);
  const recul = d * Math.cos(tangage), y = S.hauteur + d * Math.sin(tangage) * S.monte;
  // L'angle sous lequel la caméra voit les pieds, puis l'axe du regard : un peu au-dessus, de quoi les cadrer.
  const pente = Math.atan2(-y, recul) + Math.atan((1 - 2 * S.piedsEcran) * Math.tan((REGLES.monde.camera.champ * Math.PI) / 360));
  const loin = 2 * d;
  return {
    x: p.x - sx * recul, y, z: p.z - sz * recul,
    vise: { x: p.x + sx * (loin * Math.cos(pente) - recul), y: y + loin * Math.sin(pente), z: p.z + sz * (loin * Math.cos(pente) - recul) },
  };
}
/**
 * À quelle hauteur de l'écran (0 = en bas, 1 = en haut) tombe un point, pour une caméra placée en `cam` qui regarde
 * `vise` avec un champ vertical de `champ` degrés. Sert à vérifier le cadrage du joueur.
 */
export function hauteurEcran(cam: { x: number; y: number; z: number }, vise: { x: number; y: number; z: number }, point: { x: number; y: number; z: number }, champ: number = REGLES.monde.camera.champ): number {
  const axe = (a: { x: number; y: number; z: number }) => Math.atan2(a.y - cam.y, Math.hypot(a.x - cam.x, a.z - cam.z));
  return 0.5 + Math.tan(axe(point) - axe(vise)) / (2 * Math.tan((champ * Math.PI) / 360));
}

/**
 * La hauteur de la caméra pour que son regard vers le joueur ne traverse pas le terrain (Corentin, 10/12/2026 : dans
 * les pentes, la caméra passait sous le sol). `cam` : la caméra prévue ; `tete` : le point du joueur qu'on doit voir ;
 * `sol(x, z)` : la hauteur du terrain dessiné, dans le même repère. On contrôle des points le long du regard : si le
 * terrain (plus une marge, pleine à la caméra, nulle au joueur) dépasse la ligne, la caméra monte. Jamais plus bas
 * que la hauteur prévue.
 */
export function hauteurSansTraverser(cam: { x: number; y: number; z: number }, tete: { x: number; y: number; z: number }, sol: (x: number, z: number) => number, G: typeof S.regard = S.regard): number {
  let y = cam.y;
  for (let i = 0; i <= G.points; i++) {
    const f = G.depuis + ((1 - G.depuis) * i) / G.points; // 0 = le joueur, 1 = la caméra
    const besoin = sol(tete.x + (cam.x - tete.x) * f, tete.z + (cam.z - tete.z) * f) + G.marge * f;
    y = Math.max(y, tete.y + (besoin - tete.y) / f); // la hauteur de caméra qui fait passer la ligne par ce point
  }
  return y;
}
/** La levée de la caméra d'une image à l'autre : elle monte très vite (sans saut), elle redescend en douceur. */
export const leveeSuivante = (levee: number, voulue: number, dt: number, G: typeof S.regard = S.regard): number =>
  levee + (voulue - levee) * Math.min(1, Math.max(dt, 0) * (voulue >= levee ? G.montee : G.descente));

/** Où poser la caméra pour voir le joueur sans que le regard traverse le terrain : elle se rapproche d'abord du joueur
 *  (`recul` : 1 = à sa place prévue, jusqu'à `reculMin`), et ne monte (`levee`, en mètres) que de `leveeMax` au plus tant
 *  qu'un rapprochement suffit. `prevue(x, z)` : la hauteur prévue de la caméra à cet endroit. */
export function cameraDegagee(joueur: { x: number; z: number }, cam: { x: number; z: number }, prevue: (x: number, z: number) => number,
  tete: { x: number; y: number; z: number }, sol: (x: number, z: number) => number, G: typeof S.regard = S.regard): { recul: number; levee: number } {
  let mieux = { recul: 1, levee: Infinity };
  for (let recul = 1; recul > G.reculMin - 1e-9; recul -= G.pas) {
    const x = joueur.x + (cam.x - joueur.x) * recul, z = joueur.z + (cam.z - joueur.z) * recul, y = prevue(x, z);
    const levee = hauteurSansTraverser({ x, y, z }, tete, sol, G) - y;
    if (levee <= G.leveeMax) return { recul, levee };
    if (levee < mieux.levee) mieux = { recul, levee };
  }
  return mieux;
}

/** Le style vraiment dessiné : le robot de test (image légère) garde toujours le style simple. */
export const styleDessine = (r: ReglagesMonde, leger: boolean): StyleMonde => (leger ? 'simple' : r.style);
/** En ville : que faire d'un carré de décor dont le centre est à `d` mètres du joueur ? Le construire (refait, modelé), le rendre aux volumes simples, ou rien. */
export function carreVoulu(d: number, construit: boolean, rayon: number, marge = REGLES.monde.style.marge): 'construire' | 'liberer' | null {
  if (!construit && d < rayon) return 'construire';
  if (construit && d > rayon + marge) return 'liberer';
  return null;
}
/** La sécurité fluidité : son niveau (0 : tout) et le nombre de fenêtres lentes de suite. */
export interface Fluidite { niveau: number; lentes: number }
/** Après une fenêtre mesurée à `ips` images par seconde : `patience` fenêtres lentes de suite font descendre d'un niveau ; on ne remonte jamais pendant la partie. */
export function fluiditeSuivante(f: Fluidite, ips: number, F = REGLES.monde.style.fluidite): Fluidite {
  if (ips >= F.seuil) return { niveau: f.niveau, lentes: 0 };
  if (f.niveau >= F.niveaux.length - 1) return { niveau: f.niveau, lentes: 0 };
  return f.lentes + 1 >= F.patience ? { niveau: f.niveau + 1, lentes: 0 } : { niveau: f.niveau, lentes: f.lentes + 1 };
}
