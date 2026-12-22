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
 * Chaque arrêt sur image retarde la suite du clip d'autant ; un ralenti l'étire (horloge).
 */
export function impactA(action: string, version: string, tReel: number, calme = false): Impact {
  const { tClip, fige, depuis } = horloge(action, version, tReel), arret = I.arretMs / 1000;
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

/** Les ralentis d'une prise et d'une version : [début, fin (secondes de clip), vitesse]. */
export const ralentis = (action: string, version: string): [number, number, number][] => I.ralentis[action]?.[version] ?? [];

/** Combien de fois plus large la vue doit être à l'instant `tClip` (1 : normale), pour qu'un geste ample reste à l'écran. */
export function largeurVue(action: string, version: string, tClip: number): number {
  return (I.vues[action]?.[version] ?? []).reduce((l, [d, a, v]) => Math.max(l, 1 + (v - 1) * Math.min(doux((tClip - d) / I.vueFonduS), doux((a - tClip) / I.vueFonduS))), 1);
}

/**
 * L'horloge d'un clip : quel instant du clip montrer `tReel` secondes après son début. L'image se fige `arretMs` à chaque
 * instant fort, et avance moins vite pendant un ralenti. `depuis` : temps réel écoulé depuis le dernier instant fort
 * (Infinity : aucun encore).
 */
export function horloge(action: string, version: string, tReel: number): { tClip: number; fige: boolean; depuis: number } {
  const arret = I.arretMs / 1000, forts = instantsForts(action, version), lents = ralentis(action, version);
  const vitesse = (c: number) => lents.find(([d, a]) => c >= d && c < a)?.[2] ?? 1;
  const reperes = [...new Set([0, ...forts, ...lents.flatMap(([d, a]) => [d, a])])].sort((a, b) => a - b);
  let r = 0, fort = -Infinity;
  for (let i = 0; ; i++) {
    const c = reperes[i], suivant = reperes[i + 1] ?? Infinity;
    if (forts.includes(c)) {
      if (tReel < r + arret) return { tClip: c, fige: true, depuis: tReel - r };
      fort = r; r += arret;
    }
    const v = vitesse(c), longueur = (suivant - c) / v;
    if (tReel < r + longueur) return { tClip: c + (tReel - r) * v, fige: false, depuis: fort > -Infinity ? tReel - fort : Infinity };
    r += longueur;
  }
}

/** La durée réelle d'un clip : sa durée, plus un arrêt sur image par instant fort, plus le temps perdu aux ralentis. */
export function dureeAvecArrets(action: string, version: string, dureeClip: number): number {
  const lent = ralentis(action, version).reduce((t, [d, a, v]) => t + Math.max(0, Math.min(a, dureeClip) - d) * (1 / v - 1), 0);
  return dureeClip + instantsForts(action, version).filter((t) => t <= dureeClip).length * (I.arretMs / 1000) + lent;
}

/** La poussière d'une arène : sa couleur et combien il en monte (tapis : un peu ; sable : beaucoup). */
export const poussiereDu = (sol: string) => I.sols[sol] ?? I.sols.tapis;
