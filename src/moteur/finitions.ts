// Les finitions d'une prise (WBC-ANIM, étape 2 ; Corentin, 23/12/2026 : « la simple jambe à trois finitions ») : une même prise réussie
// se montre de plusieurs façons, chacune à son tour. Affichage seulement : les règles ne connaissent que la prise (mêmes chances, mêmes
// points, mêmes secondes) ; tous les clips d'une même liste durent autant et tombent au même instant (tests/finitions.test.ts).
// Sans aucun code d'affichage. La liste est dans REGLES.combat3d.tapisLibre.finitions.
import { REGLES } from './config';

const F = REGLES.combat3d.tapisLibre.finitions;
/** Les clips qui montrent cette prise dans cette version (elle-même en premier) ; `null` : une seule façon. */
export const finitionsDe = (action: string, version: string): readonly string[] | null => (version === F.version ? F.clips[action] ?? null : null);
/** Tous les clips en plus, à charger avant le combat. */
export const clipsDesFinitions = (): string[] => [...new Set(Object.entries(F.clips).flatMap(([a, l]) => l.filter((x) => x !== a)))];

/** Suit les scènes d'un combat, image par image. `depart` : la première finition montrée ; `pret` : ce clip est-il chargé ? */
export function creerFinitions(depart = 0, pret: (clip: string) => boolean = () => true) {
  let tour = depart, action = '', version = '', age = 0, enScene = false, clip = '';
  return {
    /** Le clip à montrer pour la scène en cours : choisi à son premier instant, il ne change plus jusqu'à la fin de la scène. */
    clip(s: { action: string; version: string; age: number }): string {
      // En ligne, l'âge de la scène peut reculer d'un rien quand l'autre téléphone la recale : ce n'est pas une nouvelle scène.
      if (!enScene || s.action !== action || s.version !== version || s.age < age - F.reculS) {
        const l = finitionsDe(s.action, s.version), voulu = l ? l[tour++ % l.length] : s.action;
        clip = pret(voulu) ? voulu : s.action; action = s.action; version = s.version; enScene = true;
      }
      age = s.age;
      return clip;
    },
    /** Cette image n'est pas une scène : la prochaine scène en sera une nouvelle. */
    hors() { enScene = false; },
    recommencer() { tour = depart; enScene = false; },
  };
}
