// La nuit de lune du monde ouvert (Corentin, audit premium 1A du 13/12/2026). Sur téléphone, la nuit était presque
// noire : elle devient bleue et lisible (clair de lune plus fort et bleuté, ciel bleu nuit), les lampes s'allument
// devant les bâtiments et la lune trace un chemin de lumière sur la mer. Le jour ne change pas.
// Règles sans affichage (le dessin : src/monde/nuit.ts et src/monde/scene.ts). Chiffres : REGLES.monde.ciel.nuit.
import { REGLES } from './config';
import type { Batiment } from './monde';

const borne = (v: number) => Math.min(1, Math.max(0, v));
const lisse = (v: number) => { const t = borne(v); return t * t * (3 - 2 * t); };

/** La part de nuit, de 0 (il fait assez jour : lampes éteintes) à 1 (pleine nuit), selon la lumière du jour (Ciel.lumiere). */
export const forceNuit = (lumiere: number): number => {
  const A = REGLES.monde.ciel.nuit.allumage;
  return lisse((A - lumiere) / A);
};

/**
 * La force de la lumière du ciel (la lumière qui vient de partout) : celle de la nuit dans le noir, 1,1 en plein jour
 * (comme avant), un peu plus sous le soleil doré (audit 1C : le soleil bas éclaire peu le sol ; sans ce surcroît de
 * lumière chaude venue du ciel, l'heure dorée était sombre au lieu d'être chaude).
 */
export const forceDome = (lumiere: number, dore: number): number => {
  const nuit = REGLES.monde.ciel.nuit.dome.force;
  return nuit + (1.1 - nuit) * borne(lumiere) + REGLES.monde.ciel.heureDoree.dome * borne(dore);
};

/** La force du clair de lune (`force` : celle de la lune dans le ciel, de 0 au lever à REGLES.monde.ciel.lune). */
export const forceLune = (force: number): number => REGLES.monde.ciel.nuit.lune.force * borne(force / REGLES.monde.ciel.lune);

export interface Lampe { x: number; z: number }
export interface Lumieres { lampes: Lampe[]; flaques: Lampe[] }

/** La façade d'un bâtiment, du côté de sa porte : son milieu, la direction vers dehors (`nx`, `nz`) et le long du mur (`tx`, `tz`). */
function facade(b: Batiment) {
  const dx = b.porte.x - b.x, dz = b.porte.z - b.z;
  if (b.rond) {
    const d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d;
    return { x: b.x + nx * (b.l / 2), z: b.z + nz * (b.l / 2), nx, nz, tx: -nz, tz: nx };
  }
  // La porte est sur le côté le plus loin du centre (un bâtiment a sa porte sur l'une de ses quatre façades).
  if (Math.abs(dz) - b.p / 2 >= Math.abs(dx) - b.l / 2) {
    const nz = Math.sign(dz) || 1;
    return { x: b.porte.x, z: b.z + nz * (b.p / 2), nx: 0, nz, tx: 1, tz: 0 };
  }
  const nx = Math.sign(dx) || 1;
  return { x: b.x + nx * (b.l / 2), z: b.porte.z, nx, nz: 0, tx: 0, tz: 1 };
}

/** Un bâtiment où l'on entre (une porte vers une salle), sauf ceux qui n'ont pas de lampe (une trappe). */
export const aDesLampes = (b: Batiment): boolean => !!b.interieur && !b.dialogue && !b.plat && !b.vers && !REGLES.monde.ciel.nuit.lampes.sans.some((id) => b.id === id || b.interieur === id);

/**
 * Les lampes d'un lieu : deux lanternes de part et d'autre de chaque porte où l'on entre, un peu devant la façade, et
 * une flaque de lumière au sol devant la porte. Les éléments cachés (absents) n'en ont pas : on passe les présents.
 */
export function lumieresDe(objets: readonly Batiment[]): Lumieres {
  const L = REGLES.monde.ciel.nuit.lampes, lampes: Lampe[] = [], flaques: Lampe[] = [];
  for (const b of objets) {
    if (!aDesLampes(b)) continue;
    const f = facade(b);
    for (const k of [-1, 1]) lampes.push({ x: f.x + f.nx * L.avance + f.tx * k * L.ecart, z: f.z + f.nz * L.avance + f.tz * k * L.ecart });
    flaques.push({ x: f.x + f.nx * L.devant, z: f.z + f.nz * L.devant });
  }
  return { lampes, flaques };
}

/**
 * Le chemin de lune sur la mer : vu de la caméra (`cx`, `cz`), il part vers la lune (`azimut` : 0 = vers +z, π/2 =
 * vers +x, comme src/moteur/ciel-vivant.ts). Rend son milieu, son angle et sa longueur, et son éclat (0 de jour ou
 * sans lune ; `nuit` : la part de nuit, `lune` : la force de la lune de 0 à 1).
 */
export function refletLune(cx: number, cz: number, azimut: number, nuit: number, lune: number): { x: number; z: number; angle: number; longueur: number; eclat: number } {
  const R = REGLES.monde.ciel.nuit.reflet, milieu = R.debut + R.longueur / 2;
  return { x: cx + Math.sin(azimut) * milieu, z: cz + Math.cos(azimut) * milieu, angle: azimut, longueur: R.longueur, eclat: R.force * borne(nuit) * borne(lune) };
}
