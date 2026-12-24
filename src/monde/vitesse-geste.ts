// La sensation de vitesse d'un geste rapide du Tapis Libre (Corentin, 23/12/2026 : essai n° 3 de la page « Vidéo Vision IA pour WBC ») :
// geste normal, traînée ou étirement, à comparer sur une prise. Affichage seulement, éteint par défaut (src/page/anim-option.ts).
// Chiffres : REGLES.combat3d.tapisLibre.vitesseGeste. Base commune : rien n'est encore branché.
import type * as THREE from 'three';
import type { EtatTapis } from '../moteur/tapis-libre';
import type { Lutteur3D } from './lutteurs3d';

export type EffetVitesse = 'trainee' | 'etirement';
export interface VitesseGeste {
  /** Une fois les deux corps posés, avant de dessiner l'image. */ image(e: EtatTapis, dt: number): void;
  /** Un nouveau combat. */ recommencer(): void;
}
export function creerVitesseGeste(_scene: THREE.Scene, _lutteurs: readonly Lutteur3D[], _m: number, _effet: EffetVitesse | undefined): VitesseGeste | null { return null; }
