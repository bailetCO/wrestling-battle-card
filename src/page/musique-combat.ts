// La musique qui monte avec le combat (Corentin, 23/12/2026 : essai n° 4 de la page « Vidéo Vision IA pour WBC ») : l'écran du Tapis Libre
// dit ici, à chaque image, où en est le combat ; le chef d'orchestre (orchestre.ts) en fait un filtre et un volume. Règles sans
// haut-parleur : src/moteur/musique-combat.ts. Chiffres : REGLES.son.musiqueCombat.
import { REGLES } from '../moteur/config';
import { adoucir, tensionDuCombat } from '../moteur/musique-combat';
import type { EtatTapis } from '../moteur/tapis-libre';

let tension: number | null = null, calculeeA = 0;

/** `null` : plus de combat en cours (fin, sortie de l'écran). */
export function suivreTension(e: EtatTapis | null): void {
  if (!e) { tension = null; return; }
  if (e.phase === 'fin') return; // le combat est décidé : la musique reste où elle est jusqu'à l'écran de fin
  const M = REGLES.son.musiqueCombat, maintenant = performance.now(), passe = maintenant - calculeeA;
  if (tension !== null && passe < M.calculMs) return; // quelques fois par seconde suffisent (rien à créer à chaque image)
  const demandee = tensionDuCombat(e);
  // Au premier appel d'un combat, la musique prend tout de suite sa place ; ensuite elle glisse (au retour d'un gel, pas de bond).
  tension = tension === null ? demandee : adoucir(tension, demandee, Math.min(passe / 1000, M.retardMaxS));
  calculeeA = maintenant;
}

/** La tension entendue (0 à 1), ou `null` quand aucun Tapis Libre n'est en cours. */
export const tensionMusique = (): number | null => tension;
