// La musique qui monte avec le combat (Corentin, 23/12/2026 : essai n° 4 de la page « Vidéo Vision IA pour WBC ») : l'écran du Tapis Libre
// dit ici, à chaque image, où en est le combat ; le chef d'orchestre (orchestre.ts) en fait un filtre et un volume. Règles sans
// haut-parleur : src/moteur/musique-combat.ts. Chiffres : REGLES.son.musiqueCombat. Base commune : rien n'est encore branché.
import type { EtatTapis } from '../moteur/tapis-libre';

/** `null` : plus de combat en cours (fin, sortie de l'écran). */
export function suivreTension(_e: EtatTapis | null): void { /* essai n° 4 */ }
