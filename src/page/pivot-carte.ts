// Carte du centre de l'accueil qui pivote (Corentin, 04/12/2026, option A), sans affichage :
// - le glissé horizontal du doigt la fait tourner sur elle-même (REGLES.collection.pivotDegresParLargeur) ;
// - entre 90° et 270° (modulo un tour), on voit son dos ;
// - au lâcher, elle revient de face par le chemin le plus court (le tour entier le plus proche) ;
// - un doigt qui a bougé moins que REGLES.collection.pivotSeuilAppuiPx est un simple appui : la carte s'ouvre.
import { REGLES } from '../moteur';

export function anglePivot(dx: number, largeur: number): number {
  if (largeur <= 0) return 0;
  return (dx / largeur) * REGLES.collection.pivotDegresParLargeur;
}

// L'angle ramené entre 0 et 360.
const tour = (a: number) => ((a % 360) + 360) % 360;

export const montreDos = (angle: number): boolean => { const a = tour(angle); return a > 90 && a < 270; };

// Angle où la carte se pose au lâcher : face visible, le moins de chemin possible.
export const angleRetour = (angle: number): number => Math.round(angle / 360) * 360 || 0;

export const estAppui = (dx: number, dy: number): boolean => Math.hypot(dx, dy) < REGLES.collection.pivotSeuilAppuiPx;
