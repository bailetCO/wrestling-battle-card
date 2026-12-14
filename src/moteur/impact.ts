// La sensation d'impact des combats 3D (lot 0, étape 3 ; Corentin, 14/12/2026). Sans affichage : à partir du temps
// réel écoulé depuis le début d'un clip, on dit quel instant du clip montrer (l'image se fige aux instants forts), de
// combien l'écran tremble, de combien la caméra se rapproche et combien de poussière monte. Pas de hasard : la
// secousse est une oscillation qui s'éteint, la même à chaque fois. Chiffres : REGLES.combat3d.impact.
import { REGLES } from './config';

const I = REGLES.combat3d.impact;
const doux = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };

export interface Impact { tClip: number; fige: boolean; secousse: [number, number]; zoom: number; poussiere: number }

/** Les instants forts d'une prise et d'une version (secondes de clip), du premier au dernier. */
export const instantsForts = (action: string, version: string): number[] => [...(I.instants[action]?.[version] ?? [])].sort((a, b) => a - b);

/**
 * L'effet à `tReel` secondes du début (temps réel). `calme` : mouvements réduits (ni secousse ni zoom).
 * Chaque arrêt sur image retarde la suite du clip d'autant.
 */
export function impactA(action: string, version: string, tReel: number, calme = false): Impact {
  const arret = I.arretMs / 1000;
  let decale = 0, fige = false, depuis = Infinity;
  for (const ti of instantsForts(action, version)) {
    const debut = ti + decale; // l'instant fort, en temps réel
    if (tReel < debut) break;
    if (tReel < debut + arret) { fige = true; depuis = tReel - debut; decale += tReel - debut; break; }
    decale += arret;
    depuis = tReel - debut; // temps réel depuis le début de ce dernier instant fort
  }
  const tClip = tReel - decale;
  const apres = Math.max(0, depuis - arret); // la secousse commence quand l'image repart
  let secousse: [number, number] = [0, 0], zoom = 0, poussiere = 0;
  if (Number.isFinite(depuis)) {
    const ks = apres / (I.secousseMs / 1000);
    if (!fige && ks < 1 && !calme) {
      const a = I.secoussePx * (1 - ks), w = ks * I.oscillations * 2 * Math.PI;
      secousse = [a * Math.sin(w), a * 0.5 * Math.cos(w * 1.3)];
    }
    const kz = depuis / (I.zoomMs / 1000);
    if (kz < 1 && !calme) zoom = I.zoom * (kz < 0.3 ? doux(kz / 0.3) : 1 - doux((kz - 0.3) / 0.7));
    const kp = depuis / (I.poussiereMs / 1000);
    if (kp < 1) poussiere = 1 - doux(kp);
  }
  return { tClip, fige, secousse, zoom, poussiere };
}

/** La durée réelle d'un clip : sa durée, plus un arrêt sur image par instant fort qu'il contient. */
export const dureeAvecArrets = (action: string, version: string, dureeClip: number): number =>
  dureeClip + instantsForts(action, version).filter((t) => t <= dureeClip).length * (I.arretMs / 1000);

/** La poussière d'une arène : sa couleur et combien il en monte (tapis : un peu ; sable : beaucoup). */
export const poussiereDu = (sol: string) => I.sols[sol] ?? I.sols.tapis;
