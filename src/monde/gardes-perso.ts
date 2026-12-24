// Les gardes personnelles du Tapis Libre (Corentin, 23/12/2026 : essai n° 2 de la page « Vidéo Vision IA pour WBC ») : trois lutteurs
// existants gagnent chacun une garde qui leur ressemble (plus haute, plus basse, plus mobile). Affichage seulement : aucune règle, aucune
// distance, aucun bouton ne change. Chiffres : REGLES.combat3d.tapisLibre.gardesPerso. Base commune : rien n'est encore branché.
import type { Lutteur3D, Posture } from './lutteurs3d';

export interface GardesPerso {
  /** La pose de garde du lutteur `j`, à sa façon (`clip` : la garde jouée, `t` : sa seconde). Rend la même pose s'il n'a pas de garde à lui. */
  appliquer(j: 0 | 1, p: Posture, clip: string, t: number): Posture;
}
/** `modeles` : le modèle 3D de chacun ; `m` : combien de mètres de scène pour un mètre du tapis. `null` : personne n'a de garde à lui. */
export function creerGardesPerso(_modeles: readonly [string, string], _lutteurs: readonly Lutteur3D[], _m: number): GardesPerso | null { return null; }
