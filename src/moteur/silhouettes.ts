// Les silhouettes des personnages sans modèle 3D (audit premium 3A, 13/12/2026). Au lieu du bonhomme provisoire
// (capsule et boule), le personnage prend le modèle partagé de l'aventurier ou de l'aventurière, habillé de la couleur
// de son rôle. Règles sans affichage (le dessin : src/monde/silhouettes.ts). Chiffres : REGLES.monde.silhouettes.
import { REGLES } from './config';

const S = () => REGLES.monde.silhouettes;
const vaut = (regle: string, id: string) => (regle.endsWith('-') ? id.startsWith(regle) : id === regle);

/** Le rôle d'un personnage (lutteur, champion, coach, marchand…), d'après REGLES.monde.silhouettes.roles. */
export function roleDe(id: string): string {
  for (const [role, regles] of Object.entries(S().roles)) if (regles.some((r) => vaut(r, id))) return role;
  return S().defaut;
}

/** La silhouette d'un personnage : le modèle partagé qu'elle reprend, son rôle et la couleur de ses habits. */
export function silhouetteDe(id: string): { modele: string; role: string; couleur: number } {
  const role = roleDe(id);
  return { modele: S().femmes.includes(id) ? S().femme : S().homme, role, couleur: S().couleurs[role] ?? S().couleurs[S().defaut] };
}

/** Teinte (degrés), saturation et clarté (0 à 1) d'une couleur (r, v, b de 0 à 255), comme dans un logiciel de dessin. */
export function tsv(r: number, v: number, b: number): { teinte: number; sat: number; clarte: number } {
  const max = Math.max(r, v, b), min = Math.min(r, v, b), d = max - min;
  let teinte = 0;
  if (d > 0) {
    if (max === r) teinte = ((v - b) / d) % 6;
    else if (max === v) teinte = (b - r) / d + 2;
    else teinte = (r - v) / d + 4;
    teinte *= 60;
    if (teinte < 0) teinte += 360;
  }
  return { teinte, sat: max ? d / max : 0, clarte: max / 255 };
}

/** Un point de l'habit du modèle (`r`, `v`, `b` de 0 à 255) : gardé s'il est de la peau, des cheveux ou très sombre ; sinon, la couleur du rôle. */
export function teinteSilhouette(r: number, v: number, b: number, couleur: number): [number, number, number] {
  const T = S().teinte, c = tsv(r, v, b);
  const chaud = c.teinte <= T.teinteMax;
  const garde = c.clarte < T.sombre
    || (chaud && c.sat >= T.satMin && c.sat <= T.satMax && c.clarte >= T.clarteMin)
    || (chaud && c.clarte < T.cheveux && c.sat < T.satCheveux);
  if (garde) return [r, v, b];
  const k = T.base + T.gain * ((0.299 * r + 0.587 * v + 0.114 * b) / 255);
  const canal = (x: number) => Math.min(255, Math.round(x * k));
  return [canal((couleur >> 16) & 255), canal((couleur >> 8) & 255), canal(couleur & 255)];
}
