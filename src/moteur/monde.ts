// Monde ouvert (étape 1, socle) : le déplacement du personnage, sans aucun affichage.
// Le joueur glisse le doigt : l'écart entre le point de départ du doigt et sa position actuelle donne la direction
// et la vitesse. Le haut de l'écran correspond à « vers le nord » du monde (la caméra regarde vers le nord).
// Tous les chiffres viennent de REGLES.monde (config.ts).

import { REGLES } from './config';

export interface Position { x: number; z: number }
export interface Personnage { x: number; z: number; angle: number; vitesse: number }

export const nouveauPersonnage = (): Personnage => ({ x: 0, z: 0, angle: 0, vitesse: 0 });

// Doigt : écart en pixels écran (dx vers la droite, dy vers le bas). Renvoie la direction dans le monde (x vers
// l'est, z vers le sud, comme Three.js) et la vitesse voulue, en mètres par seconde.
export function intention(dx: number, dy: number): { dirX: number; dirZ: number; vitesse: number } {
  const R = REGLES.monde;
  const d = Math.hypot(dx, dy);
  if (d < R.glisserMin) return { dirX: 0, dirZ: 0, vitesse: 0 };
  const part = Math.min(1, (d - R.glisserMin) / (R.glisserCourse - R.glisserMin));
  const vitesse = R.vitesseMarche + (R.vitesseCourse - R.vitesseMarche) * part;
  return { dirX: dx / d, dirZ: dy / d, vitesse };
}

// Garde un point sur l'île : un disque de rayon (rayonIle - margeBord) centré en (0, 0).
export function resterSurIle(p: Position): Position {
  const R = REGLES.monde;
  const max = R.rayonIle - R.margeBord;
  const d = Math.hypot(p.x, p.z);
  if (d <= max) return p;
  return { x: (p.x / d) * max, z: (p.z / d) * max };
}

// Plus petit écart entre deux angles, entre -π et π.
export function ecartAngle(de: number, vers: number): number {
  let e = (vers - de) % (2 * Math.PI);
  if (e > Math.PI) e -= 2 * Math.PI;
  if (e < -Math.PI) e += 2 * Math.PI;
  return e;
}

// Fait avancer le personnage pendant `dt` secondes, selon le doigt (dx, dy) ; sans doigt, il s'arrête.
// Il se tourne vers où il va, vite mais pas instantanément (rotationMax radians par seconde).
export function avancer(p: Personnage, dx: number, dy: number, dt: number): Personnage {
  const R = REGLES.monde;
  const t = Math.min(Math.max(dt, 0), R.pasMax);
  const v = intention(dx, dy);
  if (!v.vitesse) return { ...p, vitesse: 0 };
  const pos = resterSurIle({ x: p.x + v.dirX * v.vitesse * t, z: p.z + v.dirZ * v.vitesse * t });
  const cible = Math.atan2(v.dirX, v.dirZ); // 0 = face au sud (vers la caméra), comme un modèle 3D posé par défaut
  const e = ecartAngle(p.angle, cible);
  const pas = R.rotationMax * t;
  const angle = Math.abs(e) <= pas ? cible : p.angle + Math.sign(e) * pas;
  return { x: pos.x, z: pos.z, angle, vitesse: v.vitesse };
}

// La caméra rejoint en douceur sa place derrière le personnage (au sud de lui, en hauteur).
export function placeCamera(p: Position): { x: number; y: number; z: number } {
  const C = REGLES.monde.camera;
  return { x: p.x, y: C.hauteur, z: p.z + C.recul };
}
export function rapprocher(de: number, vers: number, dt: number): number {
  const k = 1 - Math.exp(-REGLES.monde.camera.suivi * Math.min(Math.max(dt, 0), REGLES.monde.pasMax));
  return de + (vers - de) * k;
}
