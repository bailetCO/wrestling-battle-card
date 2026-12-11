// Les décors 3D de l'archipel (Corentin, 11/12/2026) : quel élément du monde, quel arbre a un modèle, et lequel.
// Aucun affichage ici : le chargement est dans src/monde/decors3d.ts, le dessin dans src/monde/scene.ts.
// Listes et chiffres : REGLES.monde.decors3d (src/moteur/config.ts).
import { REGLES } from './config';

const D = REGLES.monde.decors3d;

/** Le modèle prévu pour un élément du monde (un bâtiment, un panneau, une navette…) ; null : il garde ses formes simples. */
export function decorPrevu(id: string): string | null {
  if (D.objets[id]) return D.objets[id];
  const fin = Object.keys(D.fins).find((f) => id.endsWith(f));
  return fin ? D.fins[fin] : null;
}
/** Le modèle à dessiner : celui prévu, s'il est bien rangé dans le jeu (`fichiers`) ; sinon null (formes simples). */
export function decorDe(id: string, fichiers: readonly string[]): string | null {
  const nom = decorPrevu(id);
  return nom !== null && fichiers.includes(nom) ? nom : null;
}
/** L'arbre d'une essence : son modèle et son agrandissement pour un arbre haut de `haut` ; null : arbre en formes simples. */
export function arbreDe(essence: string | undefined, haut: number, fichiers: readonly string[]): { modele: string; echelle: number } | null {
  const a = essence ? D.arbres[essence] : undefined;
  return a && fichiers.includes(a.modele) ? { modele: a.modele, echelle: haut / a.haut } : null;
}
/** Tous les modèles de décor attendus dans le dossier (posés ou en attente), sans doublon : un fichier chacun. */
export function decorsUtiles(): string[] {
  return [...new Set([...Object.values(D.objets), ...Object.values(D.fins), ...Object.values(D.arbres).map((a) => a.modele), D.balise, D.pont, ...Object.values(D.belvedere), ...D.enAttente])].sort();
}
/** La zone d'un arbre (pour ne dessiner que les zones à l'écran). */
export const zoneDecor = (x: number, z: number): string => `${Math.floor(x / D.zone)},${Math.floor(z / D.zone)}`;
