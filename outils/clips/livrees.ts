// Les prises livrées par Corentin (ses vidéos 3D ; plan « Nouvelles prises et danses », 25/12/2026) → public/clips/<prise>.json.
// Les autres prises naissent de poses écrites à la main (clips-releves.ts, cuire.ts). Celles-ci arrivent déjà animées, sur d'autres corps :
// 1. on lit le mouvement livré (un GLB aux noms d'os du jeu, ou un clip déjà au format du jeu) ;
// 2. on le remet au temps du jeu (`temps` : [seconde du clip, seconde de la livraison]) : l'attente est coupée, la projection garde sa vitesse ;
// 3. on cherche, image par image, les angles des lutteurs du jeu qui suivent ce mouvement SANS que les corps se traversent ni passent
//    sous le tapis, les mains restant posées là où elles tenaient ; après la chute, l'attaquant vient à sa place du combat au sol (`sol`) ;
// 4. on range le tout comme les autres prises (20 images par seconde).
// Usage : npx tsx outils/clips/livrees.ts <dossier des livraisons> [prise…]. Les livraisons sont dans les dépôts privés de Corentin : ni
// elles ni leur adresse n'ont leur place ici (ce dépôt est public). Contrôle : tests/prises-livrees.test.ts.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REGLES } from '../../src/moteur/config';
import { avanceesAction, type PosePantin } from '../../src/moteur/action-monde';
import { boudins, enfoncement, type Boudin } from '../../src/moteur/corps-solides';
import { imageFichier, type FichierClip } from '../../src/moteur/clip-fichier';
import { lireGlb } from './livrees-glb';

const G = REGLES.combat3d.clips.gabarit, F = REGLES.combat3d.fichiers, IPS = F.ips;
type V = [number, number, number];
/** Un corps à un instant : tous les angles, dans l'ordre de `NOMS`. */
export type Corps = number[];
const COTES = ['Gauche', 'Droit'] as const;
export const NOMS = ['cote', 'haut', 'z', 'tourne', 'penche', 'roule', 'buste', 'tourneBuste', 'inclineBuste', 'tete', 'tourneTete', 'inclineTete',
  ...COTES.flatMap((c) => ['ecarteBras' + c, 'bras' + c, 'vrilleBras' + c, 'avantBras' + c]),
  ...(['Gauche', 'Droite'] as const).flatMap((c) => ['ecarteJambe' + c, 'jambe' + c, 'vrilleJambe' + c, 'tibia' + (c === 'Droite' ? 'Droit' : c)]),
  ...COTES.flatMap((c) => ['pied' + c, 'tournePied' + c, 'roulePied' + c])];
const N = NOMS.length, I = Object.fromEntries(NOMS.map((n, i) => [n, i])) as Record<string, number>;
const PIECES = NOMS.slice(6);
export const enPose = (c: Corps): PosePantin => { const pieces: Record<string, number> = {}; for (let i = 6; i < N; i++) pieces[NOMS[i]] = c[i]; return { cote: c[0], haut: c[1], tourne: c[3], penche: c[4], roule: c[5], pieces }; };
const formes = (c: Corps, qui: number): Boudin[] => boudins(enPose(c), c[2], qui ? Math.PI : 0, G);

/** Une livraison lue : `ips` images par seconde, et pour chaque image les deux corps (l'attaquant d'abord). */
export interface Livraison { ips: number; images: [Corps, Corps][] }
function lireJeu(chemin: string): Livraison {
  const f = JSON.parse(readFileSync(chemin, 'utf8')) as FichierClip, n = f.versions.reussie!.length;
  const corps = (p: PosePantin, z: number): Corps => NOMS.map((x, i) => (i === 2 ? z : i < 6 ? (p as unknown as Record<string, number>)[x] ?? 0 : p.pieces[x] ?? 0));
  return { ips: f.ips, images: Array.from({ length: n }, (_, k) => { const p = imageFichier(f, 'reussie', k / f.ips)!, av = avanceesAction(p, f.ecartDepart); return [corps(p.attaquant, av.attaquant), corps(p.defenseur, f.ecartDepart - av.defenseur)]; }) };
}

/** Une prise à fabriquer. `temps` : [seconde du clip, seconde de la livraison]. `serre` : quand chaque main tient (secondes du clip). */
interface Prise { source: string; technique?: string; temps: [number, number][]; serre: { a: [number, number][]; d: [number, number][] };
  /** De la seconde `de` à la seconde `a` du clip, ils rejoignent la position « sur le dos » du combat au sol, l'attaquant du côté `cote` (celui des
   *  règles : placeDepuis ; de l'autre côté, le jeu montre le clip en miroir). */ sol: { de: number; a: number; cote: 1 | -1; /** Une prise à 2 points : il finit à plat ventre, pas sur le dos. */ ventre?: true; /** En passant par la pose d'une prise déjà fabriquée [prise, seconde]. */ par?: [string, number] };
  /** L'attaquant entre dans la prise : il part `m` (tailles de corps) plus loin, et il est à sa place à la seconde `a`. */ entre?: { m: number; a: number };
  /** Celui qui vole passe `x` (tailles de corps) plus sur le côté, de `de` à `a` : les corps du jeu sont plus épais que ceux de la vidéo. */ ecarte?: { x: number; de: number; a: number };
  /** Ses bras passent derrière lui dans la vidéo, ce que les épaules du jeu ne font pas : entre ces secondes de la livraison, ils restent devant. `qui: 1` : les bras de
   *  celui qui vole, quand la livraison les change de côté d'un coup. */ bras?: { de: number; a: number; qui?: 0 | 1 }[];
  /** Dans la livraison, ses jambes sautent d'une place à l'autre : entre ces secondes de la livraison, tout son corps y va d'un trait et s'y pose. */ pose?: { de: number; a: number } }
const PRISES: Record<string, Prise> = {
  // Bras dessus, bras dessous ; il s'assoit sous l'autre en reculant et le renverse par-dessus lui. (3,2 s livrées.)
  'renversement-arriere': { source: 'cocoach-renversement-arriere.json', temps: [[0, 0.05], [0.9, 0.6], [1.45, 1.1], [1.9, 1.5], [2.5, 2.08], [3.4, 2.7]], serre: { a: [[0, 3.4]], d: [[0, 1.5]] }, sol: { de: 2.35, a: 3.4, cote: -1 } },
  // Il ceinture l'autre au-dessus des bras, se cambre et le jette par-dessus lui. (2,6 s livrées, choc à 1,8 s.)
  suplex: { source: 'techniques_lutte3d_jeu.glb', technique: 'suplex', temps: [[0, 0.25], [1.1, 0.62], [2.0, 1.15], [2.65, 1.8], [3.2, 2.2], [4.7, 2.6]], serre: { a: [[0, 2.9]], d: [[0, 1.2]] }, sol: { de: 2.7, a: 4.7, cote: -1, par: ['renversement-arriere', 2.8] }, entre: { m: 0.12, a: 0.8 } },
  // Tour de hanche en tête, repris image par image de la vraie vidéo de Corentin (27/12/2026) : le bras autour du cou, un tour complet, un genou au tapis,
  // l'autre passe par-dessus et tombe sur le dos. (3 s livrées, les épaules au tapis à 1,6 s. Il remplace le mouvement livré le 25/12.)
  'tour-de-hanche-tete': { source: 'cocoach-tour-de-hanche-tete.json', temps: [[0, 0.02], [0.5, 0.2], [1.05, 0.62], [1.4, 0.92], [2.2, 1.7], [2.45, 1.92], [2.9, 2.15], [4.7, 2.6]], serre: { a: [[0.1, 3.0]], d: [[0.1, 0.9]] }, sol: { de: 2.6, a: 4.7, cote: -1, par: ['renversement-arriere', 2.8] }, entre: { m: 0.12, a: 0.5 } },
  // Il enferme le bras et la tête, part en arrière, jette l'autre par-dessus lui, puis bascule pour finir dessus. (6,5 s livrées, choc à 4,5 s.)
  // Il entre dans la prise en tirant l'autre vers le bas (`entre`) : sinon les deux têtes se cognent.
  'bras-tete': { source: 'cocoach-bras-tete.json', temps: [[0, 0.4], [0.6, 1.0], [1.05, 2.1], [1.42, 2.95], [1.82, 3.6], [2.06, 3.78], [2.74, 4.47], [3.0, 4.8], [3.8, 5.5], [4.4, 5.95], [4.9, 6.1]], serre: { a: [[0.95, 3.0]], d: [] }, sol: { de: 4.2, a: 4.9, cote: 1 }, entre: { m: 0.27, a: 1.0 }, pose: { de: 5.5, a: 5.9 }, bras: [{ de: 1.9, a: 2.6, qui: 1 }, { de: 3.75, a: 4.2, qui: 1 }] },
};

/** Plusieurs mouvements mis bout à bout (l'accrochage du Contrôle jambe ; Corentin, 25/12/2026) : chaque morceau joue `source` de la seconde
 *  `s[0]` à `s[1]`, de `de` à `a` (secondes du clip) ; entre deux morceaux, les corps passent de l'un à l'autre. `source` : une technique
 *  livrée, « jeu:<prise> » (une prise du jeu, reprise telle quelle : la suite ou le début s'y raccorde sans saut), ou « tenue » (`tenueDebout`). */
interface Montage { morceaux: { de: number; a: number; source: string; s: [number, number] }[]; serre: Prise['serre']; sol?: Prise['sol'] }
const GLB = 'techniques_lutte3d_jeu.glb';
const MONTAGES: Record<string, Montage> = {
  // Il est entré dans les jambes (le début de la simple jambe) : il attrape la jambe à genoux, se relève et la garde entre ses jambes.
  'jambe-tenue': { morceaux: [{ de: 0, a: 0.25, source: 'jeu:simple-jambe', s: [0.9, 1.35] }, { de: 0.55, a: 0.6, source: 'libre', s: [0.5, 0.55] }, { de: 1.1, a: 1.4, source: 'tenue', s: [0, 0] }], serre: { a: [[0.2, 1.4]], d: [] } },
  // Single leg : il sort la jambe d'entre les siennes et la monte ; la simple jambe du jeu continue de là.
  'jambe-tenue-single': { morceaux: [{ de: 0, a: 0.05, source: 'tenue', s: [0, 0] }, { de: 0.6, a: 0.6, source: 'jeu:simple-jambe', s: [3.5, 3.5] }], serre: { a: [[0, 0.6]], d: [] } },
  // Impact : il attrape la deuxième jambe, le soulève et le met sur le dos.
  'double-jambe-soulevee': { morceaux: [{ de: 0, a: 0.05, source: 'tenue', s: [0, 0] }, { de: 0.6, a: 3.4, source: 'jambes', s: [0.72, 2.6] }], serre: { a: [[0, 3.4]], d: [] }, sol: { de: 2.4, a: 3.4, cote: 1 } },
  // La même, lancée de loin (au choix sur le bouton Impact) : l'entrée de la double jambe du jeu, là où l'élan la laisse, puis la vidéo.
  'double-jambe-entree': { morceaux: [{ de: 0, a: 0.15, source: 'jeu:double-jambe', s: [0.784, 0.93] }, { de: 0.45, a: 3.25, source: 'jambes', s: [0.62, 2.5] }], serre: { a: [[0.45, 3.4]], d: [] }, sol: { de: 2.4, a: 3.25, cote: 1 } },
  // Souplesse, retour sur le ventre : il passe derrière (le début de la ceinture arrière du jeu), le soulève, le jette ; l'autre tourne en l'air et finit à plat ventre.
  'souplesse-ventre': { morceaux: [{ de: 0, a: 1, source: 'jeu:ceinture-arriere', s: [1.2, 2.2] }, { de: 1.25, a: 1.55, source: 'cocoach-souplesse-ventre.json', s: [0.15, 0.5] }, { de: 1.55, a: 2.1, source: 'cocoach-souplesse-ventre.json', s: [0.5, 1.0] }, { de: 2.1, a: 2.95, source: 'cocoach-souplesse-ventre.json', s: [1.0, 1.75] }, { de: 2.95, a: 3.2, source: 'cocoach-souplesse-ventre.json', s: [1.75, 2.0] }, { de: 3.2, a: 4.25, source: 'cocoach-souplesse-ventre.json', s: [2.0, 2.3] }], serre: { a: [[0.95, 4.25]], d: [] }, sol: { de: 3.1, a: 4.25, cote: -1, ventre: true } },
  // Attaque simple (2 points) : l'entrée de la simple jambe du jeu, puis la vidéo : il tient les deux jambes, remonte, passe derrière et l'amène au tapis.
  'double-jambe-derriere': { morceaux: [{ de: 0, a: 0.4, source: 'jeu:simple-jambe', s: [0.9, 1.3] }, { de: 0.9, a: 1.4, source: 'amene', s: [0.8, 0.88] }, { de: 1.4, a: 2.1, source: 'amene', s: [0.88, 1.07] }, { de: 2.1, a: 2.65, source: 'amene', s: [1.07, 1.36] }, { de: 2.65, a: 3.6, source: 'amene', s: [1.36, 1.8] }], serre: { a: [[0.4, 3.6]], d: [] }, sol: { de: 2.65, a: 3.5, cote: -1, ventre: true } },
};

// ---------- Le calcul : suivre la livraison, sans se traverser ----------
const jambe = (n: string) => /^(cuisse|tibia|pied)/.test(n), bras = (n: string) => n.includes('ras');
/** Le poids de chaque bout de pièce dans « suivre la livraison » : le bassin, les mains et les pieds d'abord. */
const POIDS: Record<string, [number, number]> = { bassin: [3, 3], buste: [1.5, 1.5], epaules: [1.5, 1.5], tete: [1, 1.5], bras: [0, 0.8], avantBras: [0, 1.6], cuisse: [0, 1.2], tibia: [0, 2], pied: [1.5, 1.5] };
const poidsDe = (n: string) => POIDS[n.replace(/(Gauche|Droit)$/, '')];
/** Ce qui est permis à une articulation du jeu : [au moins, au plus]. */
const BORNES: Record<string, [number, number]> = { avantBras: [0, 2.35], tibia: [0, 2.5], jambe: [-0.7, 2.6], ecarteJambe: [-0.55, 1.2], vrilleJambe: [-1, 1], ecarteBras: [-1.4, 1.2], bras: [-1.4, 3.2], vrilleBras: [-1.7, 1.7], buste: [-0.7, 1.3], tourneBuste: [-0.8, 0.8], inclineBuste: [-0.6, 0.6], tete: [-0.8, 0.8], tourneTete: [-1, 1], inclineTete: [-0.6, 0.6], pied: [-0.7, 0.9], tournePied: [-0.5, 0.5], roulePied: [-0.45, 0.45] };
const bornes = NOMS.map((n) => BORNES[n.replace(/(Gauche|Droite|Droit)$/, '')] ?? [-Infinity, Infinity]);

/** Résout A·x = b (A symétrique, positive), par Cholesky, sur place. */
function resoudre(A: Float64Array, b: Float64Array, n: number): Float64Array {
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i * n + j]; for (let k = 0; k < j; k++) s -= A[i * n + k] * A[j * n + k]; A[i * n + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / A[j * n + j]; }
  const x = Float64Array.from(b);
  for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= A[i * n + k] * x[k]; x[i] /= A[i * n + i]; }
  for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) x[i] -= A[k * n + i] * x[k]; x[i] /= A[i * n + i]; }
  return x;
}
const melange = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Les réglages du calcul (corps en tailles, 1 = 1,78 m ; angles en radians). `solide` monte à chaque passage : on suit d'abord, on décolle ensuite. */
const K = { tours: 70, contact: 0.002, brasDedans: 0.016, doux: 0.05, doux2: 0.35, calme: 3, garde: 0.012, borne: 3, sol: 25, solide: [2, 4, 8, 12], jambes: 0.45, bras: 0.6 };

/** `calme` : à partir de cette image (le passage au sol, inventé et non filmé), les corrections coulent davantage : aucun pied ne claque. */
/** `fixes` : ces images-là ne bougent pas (elles sont celles d'un autre clip, qui se raccorde ici). `vise` : change les points à suivre. */
export function suivre(cibles: [Corps, Corps][], calme = Infinity, fixes: ReadonlySet<number> = new Set(), vise: (buts: Boudin[], image: number, qui: number) => Boudin[] = (b) => b): [Corps, Corps][] {
  const n = cibles.length, X = cibles.map((c) => c.map((x) => [...x]) as [Corps, Corps]), buts = cibles.map((c, i) => [vise(formes(c[0], 0), i, 0), vise(formes(c[1], 1), i, 1)]);
  // Les angles qui font de grands tours restent continus d'une image à l'autre.
  for (let i = 1; i < n; i++) for (const q of [0, 1]) for (const k of [3, 4, 5]) for (const L of [X, cibles]) { const d = L[i][q][k] - L[i - 1][q][k]; L[i][q][k] -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); }
  const PAS = 1e-4, M = 2 * N;
  for (let tour = 0; tour < K.tours; tour++) {
    const S = K.solide[Math.min(K.solide.length - 1, Math.floor((tour / K.tours) * K.solide.length * 1.4))];
    for (let pair = 0; pair < 2; pair++) for (let i = pair; i < n; i += 2) {
      if (fixes.has(i)) continue;
      // Les écarts propres à un corps (suivre, sol, bornes, douceur), puis ceux des deux ensemble (contacts).
      const D1 = K.doux * (i >= calme ? K.calme : 1), D2 = K.doux2 * (i >= calme ? K.calme : 1);
      const seul = (c: Corps, q: number, f: Boudin[]): number[] => {
        const r: number[] = [], but = buts[i][q];
        f.forEach((b, k) => { const w = poidsDe(b.nom); for (const [p, o, ww] of [[b.a, but[k].a, w[0]], [b.b, but[k].b, w[1]]] as [V, V, number][]) if (ww) r.push((p[0] - o[0]) * ww, (p[1] - o[1]) * ww, (p[2] - o[2]) * ww); r.push(Math.max(0, b.r - b.a[1]) * K.sol, Math.max(0, b.r - b.b[1]) * K.sol); });
        for (let k = 0; k < N; k++) {
          const lent = k < 3 ? 6 : 1, [lo, hi] = bornes[k];
          r.push(Math.max(0, lo - c[k]) * K.borne, Math.max(0, c[k] - hi) * K.borne, (c[k] - cibles[i][q][k]) * K.garde * (k < 6 ? 0 : 1));
          const a1 = X[i - 1]?.[q][k], b1 = X[i + 1]?.[q][k], a2 = X[i - 2]?.[q][k], b2 = X[i + 2]?.[q][k];
          // Douceur : ce que le calcul AJOUTE à la livraison doit couler (pas le geste lui-même, qui a le droit d'être vif).
          const e = c[k] - cibles[i][q][k], E = (L: number | undefined, j: number) => (L === undefined ? undefined : L - cibles[j][q][k]), ea = E(a1, i - 1), eb = E(b1, i + 1), eaa = E(a2, i - 2), ebb = E(b2, i + 2);
          r.push(ea === undefined ? 0 : (e - ea) * D1 * lent, eb === undefined ? 0 : (e - eb) * D1 * lent);
          r.push(ea === undefined || eb === undefined ? 0 : (ea + eb - 2 * e) * D2 * lent * 0.5, eaa === undefined ? 0 : (eaa - 2 * ea! + e) * D2 * lent * 0.5, ebb === undefined ? 0 : (ebb - 2 * eb! + e) * D2 * lent * 0.5);
        }
        return r;
      };
      const paires = (A: Boudin[], B: Boudin[]): number[] => {
        const r: number[] = [];
        for (const x of A) for (const y of B) { const deJ = jambe(x.nom) && jambe(y.nom), deB = bras(x.nom) || bras(y.nom); r.push(Math.max(0, enfoncement(x, y).de + (deB ? -K.brasDedans : K.contact)) * S * (deJ ? K.jambes : deB ? K.bras : 1)); }
        return r;
      };
      const x = X[i], f = [formes(x[0], 0), formes(x[1], 1)], s0 = [seul(x[0], 0, f[0]), seul(x[1], 1, f[1])], p0 = paires(f[0], f[1]), np = p0.length, ns = s0[0].length;
      const J: { seul: Float64Array; p: Float64Array }[] = [];
      for (let m = 0; m < M; m++) {
        const q = m < N ? 0 : 1, k = m % N, avant = x[q][k]; x[q][k] = avant + PAS;
        const g = formes(x[q], q), s = seul(x[q], q, g), p = q ? paires(f[0], g) : paires(g, f[1]); x[q][k] = avant;
        J.push({ seul: Float64Array.from(s, (v, j) => (v - s0[q][j]) / PAS), p: Float64Array.from(p, (v, j) => (v - p0[j]) / PAS) });
      }
      const A = new Float64Array(M * M), b = new Float64Array(M);
      for (let u = 0; u < M; u++) {
        const qu = u < N ? 0 : 1; let g = 0; for (let j = 0; j < ns; j++) g += J[u].seul[j] * s0[qu][j]; for (let j = 0; j < np; j++) g += J[u].p[j] * p0[j]; b[u] = -g;
        for (let v = 0; v <= u; v++) { let t = 0; if ((v < N ? 0 : 1) === qu) for (let j = 0; j < ns; j++) t += J[u].seul[j] * J[v].seul[j]; for (let j = 0; j < np; j++) t += J[u].p[j] * J[v].p[j]; A[u * M + v] = A[v * M + u] = t; }
      }
      const cout = (a: number[]) => a.reduce((t, v) => t + v * v, 0), c0 = cout(s0[0]) + cout(s0[1]) + cout(p0);
      for (let lambda = 3e-3, essai = 0; essai < 5; essai++, lambda *= 8) {
        const B = Float64Array.from(A); for (let u = 0; u < M; u++) B[u * M + u] += lambda;
        const d = resoudre(B, b, M), y = [0, 1].map((q) => x[q].map((v, k) => v + Math.max(-0.25, Math.min(0.25, d[q * N + k])))) as [Corps, Corps];
        const g = [formes(y[0], 0), formes(y[1], 1)];
        if (cout(seul(y[0], 0, g[0])) + cout(seul(y[1], 1, g[1])) + cout(paires(g[0], g[1])) < c0) { X[i] = y; break; }
      }
    }
  }
  return X;
}

// ---------- La fin : à sa place au sol ----------
const SIGNES = /^(tourne|incline)(Buste|Tete)$|^(tourne|roule)Pied/, enFace = (n: string) => (/Gauche$/.test(n) ? n.replace(/Gauche$/, /jambe/i.test(n) ? 'Droite' : 'Droit') : n.replace(/Droite?$/, 'Gauche'));
/** Le même corps dans un miroir (x devient -x), comme miroirPosture (src/monde/sol-positions.ts). */
const miroir = (c: Corps): Corps => NOMS.map((n, i) => (n === 'cote' || n === 'tourne' || n === 'roule' || SIGNES.test(n) ? -1 : 1) * c[i > 5 ? I[enFace(n)] ?? i : i]);
const bassinDe = (c: Corps, q: number): V => { const b = formes(c, q)[0]; return melange(b.a, b.b, 0.5); };
/** Vers où va la tête d'un corps couché (radians, repère du clip). */
const versTete = (c: Corps, q: number) => { const s = Math.sin(c[4]), a = (q ? Math.PI : 0) + c[3]; return Math.atan2(s * Math.sin(a), s * Math.cos(a)); };
/** Tourné de `angle` autour de l'axe vertical, puis glissé de (x, z). */
const bouger = (c: Corps, angle: number, x: number, z: number): Corps => { const o = [...c], s = Math.sin(angle), k = Math.cos(angle); o[0] = c[0] * k + c[2] * s + x; o[2] = -c[0] * s + c[2] * k + z; o[3] += angle; return o; };
/** La même orientation, écrite au plus près de celle de `ref` (deux écritures, et des tours complets). */
function auPlusPres(c: Corps, ref: Corps): Corps {
  const essais = [[c[3], c[4], c[5]], [c[3] + Math.PI, -c[4], c[5] + Math.PI]].map((v) => v.map((x, i) => x - 2 * Math.PI * Math.round((x - ref[3 + i]) / (2 * Math.PI)))), loin = (v: number[]) => v.reduce((t, x, i) => t + Math.abs(x - ref[3 + i]), 0);
  const o = [...c]; [o[3], o[4], o[5]] = essais.sort((x, y) => loin(x) - loin(y))[0]; return o;
}
/** Les deux corps `L` (un instant d'un clip du jeu où l'autre est au sol), posés là où `d` vient de tomber. */
function poserSur(L: [Corps, Corps], a: Corps, d: Corps, cote: 1 | -1): [Corps, Corps] {
  const deux = cote === 1 ? L : (L.map(miroir) as [Corps, Corps]);
  const angle = versTete(d, 1) - versTete(deux[1], 1), t = deux.map((c) => bouger(c, angle, 0, 0)), b = bassinDe(t[1], 1), ici = bassinDe(d, 1);
  return t.map((c, q) => auPlusPres(bouger(c, 0, ici[0] - b[0], ici[2] - b[2]), q ? d : a)) as [Corps, Corps];
}
/** De l'un à l'autre : les angles se mêlent, et c'est le bassin (pas les pieds) qui va tout droit. */
function meler(a: Corps, b: Corps, k: number, q: number): Corps {
  const o = a.map((v, i) => v + (b[i] - v) * k), va = bassinDe(a, q), vb = bassinDe(b, q), ici = bassinDe(o, q);
  o[0] += va[0] + (vb[0] - va[0]) * k - ici[0]; o[1] += va[1] + (vb[1] - va[1]) * k - ici[1]; o[2] += va[2] + (vb[2] - va[2]) * k - ici[2]; return o;
}

function fabriquer(nom: string, dossier: string): FichierClip {
  const P = PRISES[nom], chemin = join(dossier, P.source), L = chemin.endsWith('.glb') ? lireGlb(chemin, P.technique!, NOMS) : lireJeu(chemin);
  for (let i = 1; i < L.images.length; i++) for (const q of [0, 1]) for (const k of [3, 4, 5]) L.images[i][q][k] -= 2 * Math.PI * Math.round((L.images[i][q][k] - L.images[i - 1][q][k]) / (2 * Math.PI));
  // Les bras (de l'attaquant, sauf `qui`) : de la seconde `de` à la seconde `a` de la livraison, droit de l'un à l'autre ; ensuite, au tour que le jeu permet.
  for (const B of P.bras ?? []) {
    const q = B.qui ?? 0, [i0, i1] = [B.de, B.a].map((s) => Math.round(s * L.ips)), ks = NOMS.flatMap((n, k) => (/ras(Gauche|Droit)$/.test(n) ? [k] : []));
    for (const im of L.images.slice(i1)) for (const k of ks) if (NOMS[k].startsWith('bras')) im[q][k] -= 2 * Math.PI * Math.round((im[q][k] - (bornes[k][0] + bornes[k][1]) / 2) / (2 * Math.PI));
    const x = L.images[i0][q], y = L.images[i1][q];
    for (let i = i0 + 1; i < i1; i++) { const w = (i - i0) / (i1 - i0), u = w * w * (3 - 2 * w); for (const k of ks) L.images[i][q][k] = x[k] + (y[k] - x[k]) * u; }
  }
  if (P.pose) {
    const [i0, i1] = [P.pose.de, P.pose.a].map((s) => Math.round(s * L.ips)), x = L.images[i0][0], y = L.images[i1][0];
    for (let i = i0 + 1; i < i1; i++) { const w = 1 - (i - i0) / (i1 - i0); L.images[i][0] = meler(x, y, 1 - w * w, 0); }
  }
  // Au temps du jeu : une horloge douce entre les repères.
  const T = P.temps, fin = T.at(-1)![0], n = Math.round(fin * IPS) + 1;
  const pente = T.map((_, i) => { if (!i || i === T.length - 1) return 0; const a = (T[i][1] - T[i - 1][1]) / (T[i][0] - T[i - 1][0]), b = (T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0]); return (2 * a * b) / (a + b || 1); });
  pente[0] = (T[1][1] - T[0][1]) / (T[1][0] - T[0][0]);
  const horloge = (t: number) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const h = T[i + 1][0] - T[i][0], k = (t - T[i][0]) / h, k2 = k * k, k3 = k2 * k; return T[i][1] * (2 * k3 - 3 * k2 + 1) + h * pente[i] * (k3 - 2 * k2 + k) + T[i + 1][1] * (3 * k2 - 2 * k3) + h * pente[i + 1] * (k3 - k2); };
  const cibles = Array.from({ length: n }, (_, k) => { const p = Math.min(L.images.length - 1, Math.max(0, horloge(k / IPS) * L.ips)), i = Math.floor(p), w = p - i, a = L.images[i], b = L.images[Math.min(i + 1, L.images.length - 1)]; return [0, 1].map((q) => a[q].map((v, j) => v + (b[q][j] - v) * w)) as [Corps, Corps]; });
  if (P.ecarte) cibles.forEach((c, i) => { const { x, de, a } = P.ecarte!, k = Math.min(1, Math.max(0, (i / IPS - de) / (a - de))); c[1][I.cote] += x * k * k * (3 - 2 * k); });
  // Après la chute : à sa place au sol.
  const iF = Math.round(P.sol.de * IPS), [a0, d0] = cibles[iF], clipJeu = (x: string, t: number) => { const c = lireJeu(`public/clips/${x}.json`); return c.images[Math.round(t * c.ips)]; };
  const par = P.sol.par ? poserSur(clipJeu(...P.sol.par), a0, d0, 1) : null, but = poserSur(clipJeu(REGLES.combat3d.tapisLibre.solPositions.boucles.dos, 0), par?.[0] ?? a0, par?.[1] ?? d0, P.sol.cote), pas = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
  for (let i = iF; i < n; i++) { const k = pas((i / IPS - P.sol.de) / (P.sol.a - P.sol.de)); cibles[i] = cibles[i].map((c, q) => (par ? meler(meler(c, but[q], k ** 3 / (k ** 3 + (1 - k) ** 3), q), par[q], 3 * k * (1 - k), q) : meler(c, but[q], k, q))) as [Corps, Corps]; }
  if (P.entre) for (let i = 0; i < P.entre.a * IPS; i++) cibles[i][0][I.z] -= P.entre.m * (1 - pas(i / IPS / P.entre.a));
  return ranger(nom, suivre(cibles, iF), P.serre);
}

// ---------- L'accrochage : plusieurs mouvements bout à bout ----------
/** Debout, la jambe de l'autre entre les siennes : le bas du corps de la double jambe soulevée (jambes écartées), le haut du corps et l'autre
 *  lutteur de la simple jambe tenue. Les livraisons prennent la jambe gauche ; le jeu, la droite : tout est retourné (`miroir`). */
function tenueDebout(dossier: string): [Corps, Corps] {
  const im = (t: string, s: number) => { const L = lireGlb(join(dossier, GLB), t, NOMS); return L.images[Math.round(s * L.ips)]; }, [la, ld] = im('libre', 1.3), [ja] = im('jambes', 1.33);
  const a = ja.map((v, i) => (i > 5 && !/^(ecarteJambe|jambe|vrilleJambe|tibia|pied|tournePied|roulePied)/.test(NOMS[i]) ? la[i] : v)); a[I.z] += TENUE.z; a[I.buste] = TENUE.buste; a[I.tete] = TENUE.tete; // (à genoux, il levait la tête ; debout, il regarde celui qu'il tient)
  const d = [...ld];
  // Les mains restent sur la jambe, là où la vidéo les pose (un peu plus haut : il est debout) ; la tête reste au-dessus.
  const L = formes(la, 0);
  return suivre([[a, d]], Infinity, new Set(), (b, _, q) => (q ? b : b.map((x, k) => (/^avantBras|^bras/.test(x.nom) ? { ...x, a: [L[k].a[0], L[k].a[1] + TENUE.mains, L[k].a[2]] as V, b: [L[k].b[0], L[k].b[1] + TENUE.mains, L[k].b[2]] as V } : x))))[0].map(miroir) as [Corps, Corps];
}
const TENUE = { z: -0.2, mains: 0.04, buste: -0.05, tete: 0.35 };
function monter(nom: string, dossier: string): FichierClip {
  const M = MONTAGES[nom], lues = new Map<string, (s: number) => [Corps, Corps]>(), pas = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
  const lire = (source: string) => {
    if (!lues.has(source)) {
      const T = source === 'tenue' ? tenueDebout(dossier) : null, jeu = source.startsWith('jeu:'), L = T ? null : jeu ? lireJeu(`public/clips/${source.slice(4)}.json`) : source.endsWith('.json') ? lireJeu(join(dossier, source)) : lireGlb(join(dossier, GLB), source, NOMS);
      lues.set(source, (s) => { if (T) return T; const p = Math.min(L!.images.length - 1, s * L!.ips), i = Math.floor(p), w = p - i, x = L!.images[i], y = L!.images[Math.min(i + 1, L!.images.length - 1)]; return [0, 1].map((q) => { const c = x[q].map((v, j) => v + (y[q][j] - v) * w); return jeu || source.endsWith('.json') ? c : miroir(c); }) as [Corps, Corps]; });
    }
    return lues.get(source)!;
  };
  // Chaque morceau est posé sur la fin du précédent : même milieu entre les bassins, même direction de l'un à l'autre.
  const sens = (p: [Corps, Corps]) => { const a = bassinDe(p[0], 0), d = bassinDe(p[1], 1); return { x: (a[0] + d[0]) / 2, z: (a[2] + d[2]) / 2, cap: Math.atan2(d[0] - a[0], d[2] - a[2]) }; };
  const poses: ((s: number) => [Corps, Corps])[] = [];
  M.morceaux.forEach((m, i) => {
    const f = lire(m.source); if (!i) { poses.push(f); return; }
    const fin = poses[i - 1](M.morceaux[i - 1].s[1]), u = sens(fin), v0 = f(m.s[0]), v = sens(v0), angle = u.cap - v.cap, t = sens(v0.map((c) => bouger(c, angle, 0, 0)) as [Corps, Corps]);
    poses.push((s) => f(s).map((c, q) => auPlusPres(bouger(c, angle, u.x - t.x, u.z - t.z), fin[q])) as [Corps, Corps]);
  });
  const n = Math.round(M.morceaux.at(-1)!.a * IPS) + 1, fixes = new Set<number>();
  const cibles = Array.from({ length: n }, (_, k): [Corps, Corps] => {
    const t = k / IPS, i = M.morceaux.findIndex((m) => t <= m.a + 1e-9), m = M.morceaux[i], en = (m: Montage['morceaux'][number], t: number) => m.s[0] + (m.s[1] - m.s[0]) * (m.a > m.de ? (t - m.de) / (m.a - m.de) : 0);
    if (t >= m.de - 1e-9) { if (m.source.startsWith('jeu:') || m.source === 'tenue') fixes.add(k); return poses[i](en(m, t)); }
    const p = M.morceaux[i - 1], w = pas((t - p.a) / (m.de - p.a)), x = poses[i - 1](p.s[1]), y = poses[i](m.s[0]); return [0, 1].map((q) => meler(x[q], y[q], w, q)) as [Corps, Corps];
  });
  let calme = Infinity;
  if (M.sol) {
    const { de, a, cote, ventre } = M.sol, iF = calme = Math.round(de * IPS), [a0, d0] = cibles[iF], c = lireJeu(`public/clips/${REGLES.combat3d.tapisLibre.solPositions.boucles[ventre ? 'ventre' : 'dos']}.json`), but = poserSur(c.images[0], a0, d0, cote);
    for (let i = iF; i < n; i++) cibles[i] = cibles[i].map((x, q) => meler(x, but[q], pas((i / IPS - de) / (a - de)), q)) as [Corps, Corps];
  }
  return ranger(nom, suivre(cibles, calme, fixes), M.serre);
}

function ranger(nom: string, X: [Corps, Corps][], serre: Prise['serre']): FichierClip {
  // Rangé comme les autres : l'attaquant part de z = 0 ; le milieu des deux bassins à x = 0.
  const b0 = [bassinDe(X[0][0], 0), bassinDe(X[0][1], 1)], dx = (b0[0][0] + b0[1][0]) / 2, dz = (b0[0][2] + b0[1][2]) / 2 - F.ecartDepart / 2;
  const noms = [...PIECES, 'poingGauche', 'poingDroit'].sort(), CORPS = ['haut', 'penche', 'tourne', 'cote', 'roule'], champs = ['ecart', 'recul', ...['a', 'd'].flatMap((w) => [...CORPS, ...noms].map((c) => `${w}.${c}`))];
  const D = REGLES.combat3d.clips.doigts, tient = (f: [number, number][], t: number) => f.reduce((m, [a, b]) => Math.max(m, Math.min(1, Math.max(0, Math.min((t - a) / 0.15 + 1, (b - t) / 0.2 + 1)))), 0);
  const rond = (x: number) => { const r = Math.round(x * 1000) / 1000; return r === 0 ? 0 : r; };
  const lignes = X.map(([a, d], k) => { const za = a[2] - dz, zd = d[2] - dz, poing = (q: 'a' | 'd') => D.garde + (D.serre - D.garde) * tient(serre[q], k / IPS);
    return [zd - za, zd - F.ecartDepart, ...([[a, 'a'], [d, 'd']] as [Corps, 'a' | 'd'][]).flatMap(([c, q]) => [c[1], c[4], c[3], c[0] - dx, c[5], ...noms.map((x) => (x.startsWith('poing') ? poing(q) : c[I[x]]))])].map(rond); });
  return { v: 1, action: nom, ips: IPS, ecartDepart: F.ecartDepart, champs, versions: { reussie: lignes } };
}

if (process.argv[1]?.endsWith('livrees.ts')) {
  const [dossier, ...voulues] = process.argv.slice(2);
  if (!dossier) throw new Error('usage : npx tsx outils/clips/livrees.ts <dossier des livraisons> [prise…]');
  for (const nom of [...Object.keys(PRISES), ...Object.keys(MONTAGES)].filter((x) => !voulues.length || voulues.includes(x))) {
    const texte = JSON.stringify(nom in PRISES ? fabriquer(nom, dossier) : monter(nom, dossier)) + '\n';
    writeFileSync(`public/clips/${nom}.json`, texte); console.log(`${nom} : ${(texte.length / 1024).toFixed(1)} Ko`);
  }
}
