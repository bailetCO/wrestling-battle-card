// La double jambe relevée sur les vidéos de Corentin (lot 1, 15/12/2026) : profil IMG_7708, face IMG_1111.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles. Écrit dans config.ts par outils/clips/ecrire.ts.
//   x : vers la gauche de l'attaquant (vers la caméra) ; z : 0 au départ de l'attaquant, vers le défenseur.
//   G / D : jambe gauche / droite [cuisse, tibia, pointe du pied vers le bas, écart] : 0 = vertical, positif = vers l'avant.
//   bG / bD : bras [bras, avant-bras, écart], mêmes repères. `local` : angles comptés depuis le corps (couché ou roulé).
import type { CorpsCle, PoseVideo } from '../../src/moteur/config';

interface Vu { dos: number; buste?: number; tete?: number; tourne?: number; roule?: number; y?: number; G: number[]; D: number[]; bG: number[]; bD: number[]; local?: boolean }
const r = (d: number) => Math.round((d * Math.PI / 180) * 100) / 100;
function corps(x: number, z: number, v: Vu): CorpsCle {
  const B = v.buste ?? 0, p = v.dos, pieces: Record<string, number> = { tete: r(v.tete ?? 0), buste: r(B) };
  for (const [c, J, j, b] of [['Gauche', 'Gauche', v.G, v.bG], ['Droit', 'Droite', v.D, v.bD]] as const) {
    const [cu, ti, pi = 0, ej = 0] = j, [br, av, eb = 0] = b;
    pieces['jambe' + J] = r(v.local ? cu : cu + p);
    pieces['tibia' + c] = r(v.local ? ti : Math.max(0, cu - ti));
    pieces['pied' + c] = r(v.local ? pi : -ti - pi);
    pieces['ecarteJambe' + J] = r(ej);
    pieces['bras' + c] = r(v.local ? br : br + p + B);
    pieces['avantBras' + c] = r(v.local ? av : Math.max(0, av - br));
    pieces['ecarteBras' + c] = r(eb - 30); // au repos, les bras des modèles sont déjà écartés de 30°
  }
  return { bassin: [x, z], ...(v.y === undefined ? {} : { y: v.y }), penche: r(p), ...(v.tourne ? { tourne: r(v.tourne) } : {}), ...(v.roule ? { roule: r(v.roule) } : {}), pieces };
}
const cle = (t: number, attaquant: CorpsCle, defenseur: CorpsCle): PoseVideo => ({ t: Math.round(t * 100) / 100, attaquant, defenseur });

// L'instant du clip pour un instant de la vidéo (secondes depuis le début du passage) : joué 1,3 fois plus vite.
const V = 1.3;
// Pendant la projection (la seconde qui suit 4,0 s dans la vidéo), à la vitesse réelle.
const reel = (v: number) => Math.min(1.2, Math.max(0, v - 4)) * (1 - 1 / V);
export const instant = {
  reussie: (v: number) => 0.5 + (v - 1.2) / V + reel(v),
  ecrasee: (v: number) => 1.12 + (v - 1.2) / V,
  contree: (v: number) => 1.12 + (v - 1.2 - Math.min(0.7, Math.max(0, v - 2.1))) / V + reel(v),
  bloquee: (v: number) => 1.12 + (v - 1.8 - Math.min(0.6, Math.max(0, v - 2.8))) / V,
};
export const passages: Record<string, { debut: number; fichier: string }> = { reussie: { debut: 9, fichier: 'reussie' }, ecrasee: { debut: 34, fichier: 'ecrasee' }, contree: { debut: 58, fichier: 'contree' }, bloquee: { debut: 22.5, fichier: 'bloquee' } };
const R = instant.reussie, E = instant.ecrasee, K = instant.contree, B = instant.bloquee;

const garde = {
  a: corps(0, 0.1, { dos: 18, buste: 12, tete: -25, G: [0, -35, 0, 10], D: [42, 5, 0, 10], bG: [30, 85, 5], bD: [30, 85, 5] }),
  d: corps(0, 1.3, { dos: 18, buste: 12, tete: -25, D: [32, 2, 0, 10], G: [-5, -35, 0, 10], bG: [30, 80, 5], bD: [30, 80, 5] }),
};
const reussie: PoseVideo[] = [
  cle(0, garde.a, garde.d),
  // Les mains se prennent.
  cle(R(1.2), corps(0, 0.22, { dos: 28, buste: 15, tete: -35, G: [-20, -35, 0, 12], D: [42, 8, 0, 10], bG: [55, 80, 10], bD: [60, 85, 10] }),
    corps(0, 1.08, { dos: 25, buste: 15, tete: -20, D: [15, 0, 0, 10], G: [-5, -22, 0, 10], bG: [50, 75, 10], bD: [50, 70, 10] })),
  // Il baisse son niveau.
  cle(R(1.6), corps(0.04, 0.36, { dos: 22, buste: 12, tete: -30, G: [-5, -72, 25, 15], D: [80, 0, 0, 8], bG: [55, 80, 15], bD: [55, 80, 15] }),
    corps(0, 1.08, { dos: 25, buste: 18, tete: -10, D: [15, 0, 0, 10], G: [-5, -22, 0, 10], bG: [45, 60, 20], bD: [45, 60, 20] })),
  // Le pas de pénétration : genou droit au sol, il glisse sous les bras.
  cle(R(2.0), corps(0.1, 0.58, { dos: 18, buste: 12, tete: -25, G: [20, -72, 25, 40], D: [62, -86, 50, 5], bG: [50, 75, 20], bD: [50, 75, 20] }),
    corps(-0.02, 1.08, { dos: 26, buste: 20, tete: 5, D: [15, 0, 0, 10], G: [-5, -22, 0, 10], bG: [45, 60, 40], bD: [45, 60, 35] })),
  // Pied gauche posé à l'extérieur, les bras autour des cuisses, la tête contre la hanche.
  cle(R(2.4), corps(0.14, 0.8, { dos: 18, buste: 14, tete: -15, G: [100, 5, 0, 12], D: [48, -86, 50, 5], bG: [55, 80, 5], bD: [55, 80, 15] }),
    corps(-0.09, 1.08, { dos: 30, buste: 20, tete: 10, D: [15, 0, 0, 10], G: [-5, -22, 0, 10], bG: [40, 60, 30], bD: [40, 55, 30] })),
  cle(R(2.8), corps(0.14, 0.88, { dos: 14, buste: 12, tete: -20, G: [98, 0, 0, 12], D: [50, -84, 50, 5], bG: [50, 80, 0], bD: [50, 80, 10] }),
    corps(-0.1, 1.12, { dos: 40, buste: 20, tete: 0, D: [10, 0, 0, 10], G: [-5, -20, 0, 10], bG: [20, 25, 15], bD: [20, 25, 15] })),
  // Accroupi, le dos droit, l'autre couché sur son épaule.
  cle(R(3.2), corps(0.14, 0.89, { dos: 14, buste: 8, tete: -25, G: [94, 0, 0, 14], D: [78, -42, 25, 14], bG: [50, 80, 0], bD: [50, 80, 10] }),
    corps(-0.1, 1.13, { dos: 55, buste: 18, tete: -10, D: [5, 0, 0, 8], G: [0, -15, 0, 8], bG: [10, 15, 10], bD: [10, 15, 10] })),
  // Il pousse sur ses jambes : l'autre décolle.
  cle(R(3.6), corps(0.11, 0.86, { dos: 8, buste: 5, tete: -15, G: [48, -12, 0, 14], D: [35, -35, 15, 14], bG: [40, 80, 0], bD: [40, 80, 5] }),
    corps(-0.1, 1.08, { y: 0.76, dos: 82, buste: 8, tete: -15, tourne: 12, D: [5, -25, 30, 6], G: [0, -20, 30, 6], bG: [0, 10, 5], bD: [0, 10, 5] })),
  // Debout, il le porte sur l'épaule.
  cle(R(4.0), corps(0.1, 0.9, { dos: -2, buste: 0, tete: 0, G: [20, -8, 0, 12], D: [-5, -28, 10, 12], bG: [50, 120, 0], bD: [45, 110, 0] }),
    corps(-0.11, 1.03, { y: 0.86, dos: 96, buste: 14, tete: 0, tourne: 14, roule: -5, local: true, D: [35, 15, -40, 5], G: [42, 22, -40, 5], bG: [60, 10, 10], bD: [60, 10, 10] })),
  // Il le fait tourner sur le côté.
  cle(R(4.4), corps(0.1, 0.9, { dos: -5, buste: 5, tete: 5, G: [45, -15, 0, 12], D: [-5, -45, 20, 12], bG: [60, 110, 10], bD: [50, 90, 0] }),
    corps(-0.1, 1.14, { y: 0.7, dos: 108, buste: 10, tete: 0, tourne: 82, roule: -80, local: true, D: [22, 25, -30, 5], G: [32, 30, -30, 8], bG: [70, 20, 20], bD: [80, 20, 20] })),
  // La descente : genou droit au sol, le dos de l'autre arrive au tapis.
  cle(R(4.8), corps(0.1, 0.86, { dos: 22, buste: 18, tete: 5, G: [75, -5, 0, 14], D: [5, -80, 50, 10], bG: [50, 80, 10], bD: [40, 70, 0] }),
    corps(-0.02, 1.32, { y: 0.24, dos: 100, buste: -8, tete: -10, tourne: 104, roule: -140, local: true, D: [35, 25, -30, 8], G: [50, 30, -30, 10], bG: [90, 20, 40], bD: [60, 20, 40] })),
  cle(R(5.2), corps(0.08, 0.86, { dos: 35, buste: 20, tete: 5, G: [80, -5, 0, 14], D: [5, -82, 50, 10], bG: [50, 70, 10], bD: [45, 65, 0] }),
    corps(-0.02, 1.3, { dos: 90, buste: 0, tete: 10, tourne: 118, roule: -175, local: true, D: [62, 40, -20, 10], G: [70, 45, -20, 14], bG: [90, 30, 60], bD: [70, 30, 60] })),
  // Il avance sur lui, poitrine sur poitrine.
  cle(R(5.6), corps(0.05, 0.94, { dos: 52, buste: 28, tete: -5, G: [70, -25, 20, 14], D: [20, -80, 50, 10], bG: [45, 60, 10], bD: [45, 60, 5] }),
    corps(-0.05, 1.3, { dos: 90, buste: 0, tete: 5, tourne: 130, roule: -180, local: true, D: [60, 75, -10, 12], G: [60, 75, -10, 14], bG: [60, 30, 70], bD: [60, 30, 70] })),
  cle(R(6.1), corps(0.02, 0.99, { dos: 64, buste: 30, tete: -10, G: [45, -60, 40, 14], D: [25, -78, 50, 14], bG: [35, 50, 10], bD: [35, 50, 5] }),
    corps(-0.08, 1.3, { dos: 90, buste: 0, tete: 5, tourne: 132, roule: -180, local: true, D: [55, 95, 0, 12], G: [50, 90, 0, 14], bG: [40, 20, 80], bD: [50, 30, 70] })),
  cle(R(6.6), corps(0.02, 1.0, { dos: 66, buste: 30, tete: -10, G: [45, -60, 40, 14], D: [25, -78, 50, 14], bG: [35, 50, 10], bD: [35, 50, 5] }),
    corps(-0.08, 1.3, { dos: 90, buste: 0, tete: 5, tourne: 132, roule: -180, local: true, D: [55, 95, 0, 12], G: [50, 90, 0, 14], bG: [35, 15, 85], bD: [50, 30, 70] })),
];

// Écrasée : le défenseur jette ses jambes en arrière, l'écrase, puis tourne autour de lui et finit dans son dos.
const ecrasee: PoseVideo[] = [
  cle(E(1.5), corps(0.12, 0.54, { dos: 45, buste: 10, tete: 5, G: [0, -75, 50, 14], D: [40, -78, 50, 8], bG: [60, 90, 15], bD: [60, 90, 15] }),
    corps(-0.02, 1.2, { dos: 52, buste: 10, tete: -20, D: [-40, -45, 30, 14], G: [-25, -40, 30, 14], bG: [25, 60, 15], bD: [25, 60, 15] })),
  cle(E(1.8), corps(0.08, 0.56, { dos: 86, buste: 12, tete: -10, G: [0, -85, 50, 12], D: [10, -85, 50, 12], bG: [30, 35, 10], bD: [30, 35, 10] }),
    corps(-0.06, 1.16, { y: 0.45, dos: 72, buste: 5, tete: -20, tourne: -15, D: [-42, -52, 30, 14], G: [-38, -50, 30, 16], bG: [20, 60, 15], bD: [20, 60, 15] })),
  cle(E(2.1), corps(0.04, 0.6, { dos: 88, buste: 10, tete: -10, G: [0, -85, 50, 12], D: [5, -85, 50, 12], bG: [25, 30, 10], bD: [25, 30, 10] }),
    corps(-0.24, 1.02, { y: 0.45, dos: 76, buste: 5, tete: 0, tourne: -45, D: [-38, -52, 30, 14], G: [-40, -52, 30, 16], bG: [10, 40, 15], bD: [20, 60, 15] })),
  cle(E(2.4), corps(0.04, 0.6, { dos: 88, buste: 10, tete: -5, G: [0, -85, 50, 12], D: [5, -85, 50, 12], bG: [25, 30, 10], bD: [25, 30, 10] }),
    corps(-0.38, 0.78, { y: 0.43, dos: 74, buste: 6, tete: 0, tourne: -95, D: [-22, -60, 35, 14], G: [-30, -55, 30, 16], bG: [20, 50, 15], bD: [20, 50, 15] })),
  cle(E(2.7), corps(0.04, 0.6, { dos: 88, buste: 10, tete: -5, G: [0, -85, 50, 12], D: [5, -85, 50, 12], bG: [25, 30, 10], bD: [25, 30, 10] }),
    corps(-0.34, 0.52, { dos: 62, buste: 14, tete: 0, tourne: -145, D: [0, -85, 50, 12], G: [-25, -60, 30, 16], bG: [20, 50, 15], bD: [25, 55, 15] })),
  cle(E(3.0), corps(0.04, 0.6, { dos: 88, buste: 10, tete: -5, G: [0, -85, 50, 12], D: [5, -85, 50, 12], bG: [28, 32, 10], bD: [28, 32, 10] }),
    corps(-0.26, 0.5, { dos: 60, buste: 18, tete: 0, tourne: -160, D: [5, -85, 50, 10], G: [5, -85, 50, 10], bG: [25, 55, 15], bD: [25, 55, 15] })),
  cle(E(3.6), corps(0.04, 0.6, { dos: 88, buste: 10, tete: -5, G: [0, -85, 50, 12], D: [5, -85, 50, 12], bG: [28, 32, 10], bD: [28, 32, 10] }),
    corps(-0.24, 0.5, { dos: 58, buste: 20, tete: 0, tourne: -162, D: [5, -85, 50, 10], G: [5, -85, 50, 10], bG: [25, 55, 15], bD: [25, 55, 15] })),
];

// Bloquée : le même sprawl, mais il ne passe pas derrière : il se relève et les deux reviennent en garde.
const bloquee: PoseVideo[] = [
  cle(B(2.1), corps(0.12, 0.58, { dos: 50, buste: 14, tete: 10, G: [50, -60, 25, 14], D: [10, -80, 50, 8], bG: [60, 90, 15], bD: [60, 90, 15] }),
    corps(-0.03, 1.22, { dos: 52, buste: 10, tete: -15, D: [-45, -50, 30, 14], G: [-30, -45, 30, 14], bG: [25, 60, 15], bD: [25, 60, 15] })),
  cle(B(2.4), corps(0.1, 0.56, { dos: 88, buste: 12, tete: 5, G: [0, -80, 50, 12], D: [10, -85, 50, 12], bG: [35, 40, 10], bD: [35, 40, 10] }),
    corps(-0.04, 1.2, { y: 0.42, dos: 68, buste: 5, tete: -15, D: [-46, -56, 30, 14], G: [-40, -56, 30, 18], bG: [20, 60, 15], bD: [20, 60, 15] })),
  cle(B(2.8), corps(0.05, 0.58, { dos: 94, buste: 10, tete: 0, G: [5, -85, 50, 12], D: [10, -85, 50, 12], bG: [45, 85, 10], bD: [45, 85, 10] }),
    corps(-0.04, 1.2, { y: 0.33, dos: 80, buste: 8, tete: 5, D: [-58, -68, 30, 14], G: [-50, -68, 30, 18], bG: [10, 60, 15], bD: [10, 60, 15] })),
  cle(B(3.6), corps(0.05, 0.56, { dos: 92, buste: 10, tete: 0, G: [0, -85, 50, 12], D: [5, -85, 50, 12], bG: [45, 85, 10], bD: [45, 85, 10] }),
    corps(-0.04, 1.2, { dos: 62, buste: 8, tete: 5, D: [-25, -85, 50, 14], G: [-15, -85, 50, 14], bG: [15, 60, 15], bD: [15, 60, 15] })),
  cle(B(4.2), corps(0.03, 0.46, { dos: 86, buste: 14, tete: -25, G: [5, -85, 50, 12], D: [10, -85, 50, 12], bG: [40, 50, 10], bD: [40, 50, 10] }),
    corps(-0.02, 1.26, { dos: 15, buste: 12, tete: 5, D: [2, -85, 50, 12], G: [84, 0, 0, 12], bG: [30, 80, 10], bD: [30, 80, 10] })),
  cle(B(4.8), corps(0, 0.3, { dos: 42, buste: 18, tete: -30, G: [62, -45, 25, 12], D: [75, -5, 0, 12], bG: [45, 70, 10], bD: [45, 70, 10] }),
    corps(0, 1.34, { dos: 15, buste: 12, tete: -10, D: [5, -35, 5, 12], G: [38, 5, 0, 12], bG: [30, 80, 10], bD: [30, 80, 10] })),
  cle(B(5.5), garde.a, corps(0, 1.36, { dos: 18, buste: 12, tete: -25, D: [32, 2, 0, 10], G: [-5, -35, 0, 10], bG: [30, 80, 5], bD: [30, 80, 5] })),
];

// Contrée : il enferme l'attaquant sous son bras, s'assoit en l'emmenant par-dessus lui, roule et finit dessus.
const contree: PoseVideo[] = [
  cle(K(1.6), corps(0.15, 0.7, { dos: 22, buste: 15, tete: -5, G: [30, -60, 30, 35], D: [50, -84, 50, 5], bG: [50, 85, 10], bD: [50, 85, 10] }),
    corps(-0.04, 1.14, { dos: 42, buste: 18, tete: 0, D: [25, -5, 0, 12], G: [-20, -35, 10, 14], bG: [15, 50, 15], bD: [15, 50, 15] })),
  cle(K(2.0), corps(0.16, 0.82, { dos: 18, buste: 15, tete: -5, G: [96, 5, 0, 14], D: [48, -84, 50, 5], bG: [50, 95, 5], bD: [50, 95, 5] }),
    corps(-0.04, 1.16, { dos: 48, buste: 18, tete: -10, D: [45, -5, 0, 12], G: [-45, -55, 15, 18], bG: [0, 30, 15], bD: [0, 30, 15] })),
  cle(K(3.1), corps(0.16, 0.84, { dos: 20, buste: 15, tete: -10, G: [90, 0, 0, 14], D: [45, -78, 40, 8], bG: [50, 95, 5], bD: [50, 95, 5] }),
    corps(-0.05, 1.18, { dos: 42, buste: 18, tete: -5, D: [45, -5, 0, 12], G: [-45, -58, 15, 18], bG: [10, 45, 15], bD: [10, 45, 15] })),
  // L'attaquant se relève : le défenseur le bloque contre lui et s'assoit.
  cle(K(3.6), corps(0.1, 0.78, { dos: 25, buste: 20, tete: 0, tourne: 8, G: [45, -5, 0, 12], D: [20, -30, 10, 14], bG: [50, 100, 15], bD: [60, 100, 10] }),
    corps(-0.05, 1.2, { dos: 12, buste: 15, tete: 5, D: [60, 5, 0, 12], G: [0, -50, 20, 18], bG: [40, 90, 15], bD: [40, 90, 15] })),
  cle(K(4.0), corps(0.06, 0.88, { dos: 55, buste: 18, tete: 0, tourne: 35, roule: 25, G: [15, -10, 0, 12], D: [-15, -35, 20, 14], bG: [60, 100, 15], bD: [60, 100, 10] }),
    corps(-0.02, 1.22, { dos: -22, buste: 18, tete: 10, D: [85, 0, 0, 12], G: [75, -15, 0, 18], bG: [60, 110, 15], bD: [60, 110, 15] })),
  cle(K(4.3), corps(-0.08, 1.0, { y: 0.43, dos: 85, buste: 5, tete: 0, tourne: 72, roule: 70, local: true, G: [20, 30, -30, 12], D: [-10, 25, -30, 14], bG: [80, 40, 15], bD: [80, 40, 10] }),
    corps(0.06, 1.22, { dos: -55, buste: 12, tete: 15, tourne: 5, D: [100, 10, 0, 12], G: [95, 0, 0, 18], bG: [80, 120, 15], bD: [80, 120, 15] })),
  cle(K(4.6), corps(-0.22, 1.18, { y: 0.3, dos: 95, buste: 5, tete: 5, tourne: 92, roule: 115, local: true, G: [70, 40, -30, 12], D: [40, 40, -30, 14], bG: [80, 50, 15], bD: [80, 50, 15] }),
    corps(0.16, 1.2, { dos: -88, buste: 5, tete: 15, tourne: 18, roule: 40, local: true, D: [50, 70, 0, 12], G: [60, 60, 0, 18], bG: [70, 60, 15], bD: [70, 60, 15] })),
  // Les deux corps roulent, poitrine contre poitrine : c'est le défenseur qui passe dessus.
  cle(K(5.0), corps(-0.26, 1.36, { dos: 90, buste: 0, tete: 5, tourne: 115, roule: 165, local: true, G: [80, 50, -20, 12], D: [50, 50, -20, 14], bG: [70, 50, 30], bD: [70, 50, 30] }),
    corps(0.02, 1.16, { y: 0.17, dos: -90, buste: 0, tete: 0, tourne: 35, roule: 115, local: true, D: [40, 70, -30, 12], G: [30, 60, -30, 18], bG: [80, 50, 20], bD: [80, 50, 20] })),
  cle(K(5.4), corps(-0.24, 1.4, { dos: 90, buste: 0, tete: 5, tourne: 125, roule: 180, local: true, G: [60, 70, -20, 12], D: [40, 60, -20, 14], bG: [60, 60, 40], bD: [60, 60, 40] }),
    corps(-0.14, 1.06, { y: 0.3, dos: -78, buste: 5, tete: 0, tourne: 45, roule: 168, local: true, D: [60, 90, -40, 12], G: [50, 85, -40, 18], bG: [105, 70, 25], bD: [105, 70, 25] })),
  cle(K(5.9), corps(-0.24, 1.4, { dos: 90, buste: 0, tete: 5, tourne: 130, roule: 180, local: true, G: [60, 80, -10, 12], D: [40, 70, -10, 14], bG: [50, 70, 45], bD: [50, 70, 45] }),
    corps(-0.2, 1.04, { dos: -74, buste: 14, tete: -15, tourne: 48, roule: 180, local: true, D: [66, 88, -50, 12], G: [66, 88, -50, 14], bG: [80, 40, 20], bD: [80, 40, 20] })),
  cle(K(6.6), corps(-0.24, 1.4, { dos: 90, buste: 0, tete: 5, tourne: 130, roule: 180, local: true, G: [55, 85, -10, 12], D: [45, 80, -10, 14], bG: [45, 70, 45], bD: [50, 70, 45] }),
    corps(-0.2, 1.04, { dos: -72, buste: 14, tete: -20, tourne: 48, roule: 180, local: true, D: [66, 88, -50, 12], G: [66, 88, -50, 14], bG: [80, 40, 20], bD: [80, 40, 20] })),
];

// Les mains posées : sur l'autre, ou à plat sur le tapis (`tapis`). Instants de la vidéo, changés en instants du clip.
interface Main { qui: 'attaquant' | 'defenseur'; main: 'Gauche' | 'Droit'; cible: string; part: number; de: number; a: number; fondu: number; leve?: number; versions?: string[] }
const deux = (v: keyof typeof instant, qui: Main['qui'], g: string, d: string, part: number, de: number, a: number, leve = 0): Main[] =>
  ([['Gauche', g], ['Droit', d]] as const).map(([main, cible]) => ({ qui, main, cible, part, de: Math.round(instant[v](de) * 100) / 100, a: a > 90 ? 9 : Math.round(instant[v](a) * 100) / 100, fondu: 0.16, ...(leve ? { leve } : {}), versions: [v] }));
export const mains: Main[] = [
  // Au départ, les mains se prennent (toutes les versions).
  ...deux('reussie', 'attaquant', 'avantBrasDroit', 'avantBrasGauche', 0.6, 0.9, 1.7).map(({ versions: _, ...m }) => m),
  // Réussie : il enferme les deux cuisses et ne les lâche qu'au tapis ; l'autre s'accroche à son dos.
  ...deux('reussie', 'attaquant', 'cuisseDroit', 'cuisseGauche', 0.45, 2.0, 5.0),
  ...deux('reussie', 'attaquant', 'bassin', 'buste', 0.5, 5.1, 99, 0.04),
  ...deux('reussie', 'defenseur', 'buste', 'buste', 0.4, 2.5, 4.5, 0.04),
  // Écrasée : l'attaquant se rattrape sur les mains ; le défenseur lui tient le dos.
  ...deux('ecrasee', 'attaquant', 'cuisseDroit', 'cuisseGauche', 0.6, 1.2, 1.65),
  ...deux('ecrasee', 'attaquant', 'tapis', 'tapis', 0, 1.6, 99),
  ...deux('ecrasee', 'defenseur', 'epaules', 'epaules', 0.5, 1.3, 2.2, 0.04),
  ...deux('ecrasee', 'defenseur', 'buste', 'buste', 0.3, 2.3, 99, 0.05),
  ...deux('bloquee', 'attaquant', 'cuisseDroit', 'cuisseGauche', 0.6, 1.8, 2.3),
  ...deux('bloquee', 'attaquant', 'tapis', 'tapis', 0, 2.3, 4.5),
  ...deux('bloquee', 'defenseur', 'buste', 'buste', 0.7, 1.9, 3.9, 0.04),
  // Contrée : le défenseur l'enferme et ne le lâche plus.
  ...deux('contree', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.5, 1.3, 4.0),
  ...deux('contree', 'defenseur', 'buste', 'buste', 0.5, 1.6, 5.3, 0.03),
  ...deux('contree', 'defenseur', 'tapis', 'tapis', 0, 5.4, 99),
];
export const branche = Math.round(R(2.0) * 100) / 100;
export const poses = { reussie, bloquee, contree, ecrasee };
