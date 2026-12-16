// « Pousser puis tirer », un des six gestes de « Poussée hors du cercle » (lot 1, 16/12/2026) : profil IMG_7715, face IMG_1118.
// Il tient les bras de l'autre, le fait reculer de deux grands pas, puis repart en arrière et le ramène vers lui.
// Ce fichier porte aussi `marche`, l'aide des six gestes : on écrit le bassin, le dos, les bras et les PAS (où et quand chaque
// pied se pose) ; elle calcule les jambes pour que le pied posé reste vraiment à sa place.
import type { CorpsCle, PoseVideo } from '../../src/moteur/clips-releves';
import { REGLES } from '../../src/moteur/config';
import { courbe } from '../../src/moteur/clip-a-deux';
import { poserPieds } from '../../src/moteur/appuis';
import { jambeMonde } from '../../src/moteur/corps-solides';
import { cle, corps, mainsDeux, rond, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// ---------- La marche (les six gestes) ----------
/** Un corps debout : bassin (x, z) et sa hauteur `h` (0,53 : jambes tendues ; 0,45 : bien fléchi), angles en degrés comme dans releve.ts.
 *  `mG`, `mD` : le poignet (négatif : les doigts descendent et épousent le bras tenu ; 0 : main dans le prolongement du bras). */
export interface Etat { x: number; z: number; h: number; dos: number; buste: number; tete: number; tourne: number; bG: number[]; bD: number[]; mG: number; mD: number }
/** Un pas : [départ, pose (secondes de vidéo), x, z de la cheville, hauteur du pied en chemin ; plus de 0,15 : il reste un moment en l'air]. Entre deux pas, le pied ne bouge pas. */
export type Pas = [number, number, number, number, number?];
/** Un lutteur : ses états (ce qui n'est pas écrit garde la valeur d'avant), les pas du pied gauche et du pied droit. */
export interface Lutteur { corps: [number, Partial<Etat>][]; G: Pas[]; D: Pas[] }
const GAB = REGLES.combat3d.clips.gabarit, BASSIN = GAB.pivots.bassin, CHEVILLE = 0.092, LEVE = 0.03;
const JAMBE = GAB.pivots.genou + GAB.pivots.cheville - 0.004;
const garde = DJ.reussie[0];

/** Les jambes (pièces) qui posent les deux chevilles aux places voulues, le bassin là où il est. */
export function jambes(c: CorpsCle, h: number, face: number, pieds: Record<'Gauche' | 'Droit', number[]>): Record<string, number> {
  const a = face + (c.tourne ?? 0), p = c.penche, pieces = { ...c.pieces };
  const pose = { haut: h - BASSIN * Math.cos(p), penche: p, tourne: c.tourne ?? 0, cote: c.bassin[0] - BASSIN * Math.sin(p) * Math.sin(a), pieces }, z = c.bassin[1] - BASSIN * Math.sin(p) * Math.cos(a);
  for (const q of ['Gauche', 'Droit'] as const) {
    const J = q === 'Droit' ? 'Droite' : 'Gauche', noms = ['jambe' + J, 'tibia' + q, 'ecarteJambe' + J], but = [...pieds[q]], ici = () => jambeMonde(pose, z, face, GAB, q);
    // Trop loin pour la jambe : le talon monte, la pointe reste posée.
    const H = ici().hanche, loin = Math.hypot(but[0] - H[0], but[2] - H[2]);
    if (loin < JAMBE) but[1] = Math.max(but[1], Math.min(CHEVILLE + 0.075, H[1] - Math.sqrt(JAMBE ** 2 - loin ** 2)));
    const reste = () => { const v = ici().cheville; return Math.hypot(...but.map((b, i) => b - v[i])); };
    // Plusieurs départs (jambe devant, pliée, derrière, ouverte) : on garde le plus juste.
    let mieux = Infinity, bon: number[] = [];
    for (const essai of [[0.3, 0.5, 0.15], [1, 1.2, 0.3], [-0.4, 0.4, 0.1], [0.6, 1, 0.8], [0.6, 1, -0.3]]) {
      noms.forEach((n, i) => { pieces[n] = essai[i]; });
      for (let k = 0; k < 60 && reste() > 5e-4; k++) {
        const v = ici().cheville, e = but.map((b, i) => b - v[i]), M: number[][] = [];
        for (const n of noms) { const v0 = pieces[n]; pieces[n] = v0 + 1e-3; M.push(ici().cheville.map((x, i) => (x - v[i]) * 1e3)); pieces[n] = v0; }
        // Moindres carrés amortis, trois angles (bornés : une jambe ne s'ouvre pas sans fin).
        const S = M.map((u, i) => M.map((w, j) => u.reduce((s, x, n) => s + x * w[n], 0) + (i === j ? 1e-3 : 0))), B = M.map((u) => u.reduce((s, x, n) => s + x * e[n], 0));
        const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]), d0 = det(S);
        noms.forEach((n, i) => { const [mini, maxi] = [[-1, 2.7], [0.02, 2.3], [-0.6, 1.1]][i]; pieces[n] = Math.min(maxi, Math.max(mini, pieces[n] + Math.max(-0.3, Math.min(0.3, det(S.map((l, r) => l.map((x, s) => (s === i ? B[r] : x)))) / d0)))); });
      }
      if (reste() < mieux - 5e-3) { mieux = reste(); bon = noms.map((n) => pieces[n]); }
      if (mieux < 1e-3) break;
    }
    noms.forEach((n, i) => { pieces[n] = bon[i]; });
    if (mieux > 0.03) console.log(`  marche : pied ${q} (${face ? 'D' : 'A'}) hors de portée de ${mieux.toFixed(2)} : bassin ${c.bassin}, pied ${but.map(rond)}`);
    for (const n of noms) pieces[n] = rond(pieces[n]);
    pieces['pied' + q] = rond(p + pieces[noms[1]] - pieces[noms[0]]);
  }
  return pieces;
}
const doux = (k: number) => k * k * (3 - 2 * k);
/** Un lutteur, d'après ses états et ses pas : sa pose à un instant du clip. */
function lutteur(l: Lutteur, depart: CorpsCle, face: number, R: (v: number) => number): { temps: number[]; a: (t: number) => CorpsCle } {
  const p0 = poserPieds({ haut: 0, penche: depart.penche, pieces: depart.pieces }, 0, 0), deg = (r: number) => (r * 180) / Math.PI, P = depart.pieces, B = (P.buste ?? 0) + depart.penche;
  const bras = (c: string) => [deg(P['bras' + c] - B), deg(P['bras' + c] - B + P['avantBras' + c]), deg(P['ecarteBras' + c]) + 30];
  let e: Etat = { x: depart.bassin[0], z: depart.bassin[1], h: p0.haut + BASSIN * Math.cos(depart.penche), dos: deg(depart.penche), buste: deg(P.buste ?? 0), tete: deg(P.tete ?? 0), tourne: 0, bG: bras('Gauche'), bD: bras('Droit'), mG: 0, mD: 0 };
  const cles: [number, Etat][] = [[0, e], ...l.corps.map(([t, x]): [number, Etat] => [R(t), (e = { ...e, ...x })])], ts = cles.map(([t]) => t);
  const v = (f: (s: Etat) => number, t: number) => courbe(ts, cles.map(([, s]) => f(s)), t);
  const z0 = depart.bassin[1] - BASSIN * Math.sin(depart.penche) * Math.cos(face), pied0 = (q: 'Gauche' | 'Droit') => jambeMonde({ ...p0, tourne: 0, cote: 0 }, z0, face, GAB, q).cheville;
  const pied = (pas: Pas[], q: 'Gauche' | 'Droit', t: number) => {
    let [x, , z] = pied0(q), y = CHEVILLE;
    for (const [de, a, nx, nz, leve = LEVE] of pas) { const d = R(de), k = (t - d) / (R(a) - d); if (k <= 0) break; const c = doux(Math.min(1, k)); x += (nx - x) * c; z += (nz - z) * c; if (k < 1) { y += leve * Math.min(1, (leve > 0.15 ? 1.6 : 1) * Math.sin(Math.PI * k)); break; } }
    return [x, y, z];
  };
  return {
    temps: [...ts, ...[...l.G, ...l.D].flatMap(([de, a]) => [R(de), (R(de) + R(a)) / 2, R(a)])],
    a: (t) => {
      const b = (n: 'bG' | 'bD') => [0, 1, 2].map((i) => v((s) => s[n][i], t));
      const c = corps(rond(v((s) => s.x, t)), rond(v((s) => s.z, t)), { dos: v((s) => s.dos, t), buste: v((s) => s.buste, t), tete: v((s) => s.tete, t), tourne: v((s) => s.tourne, t), G: [0, 0], D: [0, 0], bG: b('bG'), bD: b('bD') });
      c.pieces.mainGauche = rond(v((s) => s.mG, t) * Math.PI / 180); c.pieces.mainDroite = rond(v((s) => s.mD, t) * Math.PI / 180);
      return { ...c, pieces: jambes(c, v((s) => s.h, t), face, { Gauche: pied(l.G, 'Gauche', t), Droit: pied(l.D, 'Droit', t) }) };
    },
  };
}
/** Toutes les poses d'un geste : la garde de départ (`debut`), puis une pose à chaque état et à chaque pas (début, milieu, fin) des deux. */
export function marche(R: (v: number) => number, A: Lutteur, D: Lutteur, debut: PoseVideo = garde): PoseVideo[] {
  const a = lutteur(A, debut.attaquant, 0, R), d = lutteur(D, debut.defenseur, Math.PI, R), fin = Math.max(...a.temps, ...d.temps), ts: number[] = [];
  for (const t of [...a.temps, ...d.temps].map(rond).sort((x, y) => x - y)) if (t - (ts.at(-1) ?? 0) >= 0.06 && fin - t >= 0.06) ts.push(t);
  return [debut, ...[...ts, rond(fin)].map((t) => cle(t, a.a(t), d.a(t)))];
}

// ---------- Pousser puis tirer ----------
export const instant = { reussie: table([[1.0, 0], [1.5, 0.3], [2.1, 0.6], [2.6, 0.95], [3.4, 1.65], [4.2, 2.15], [4.4, 2.35], [5.2, 3.15], [5.6, 3.5]]) };
const attaquant: Lutteur = {
  corps: [
    [1.5, { x: 0.05, z: 0.28, h: 0.49, dos: 28, buste: 12, tete: -20, bG: [60, 82, 12], bD: [60, 82, 12], mG: -20, mD: -20 }],
    [2.1, { x: 0.07, z: 0.4, h: 0.47, dos: 35, bG: [62, 82, 8], bD: [62, 82, 8], mG: -40, mD: -40 }],
    // Il prend son élan, puis pousse : la jambe gauche loin derrière, le corps penché.
    [2.6, { z: 0.44, h: 0.45, dos: 34 }],
    [2.9, { z: 0.53, h: 0.45, dos: 32 }],
    [3.15, { z: 0.66, h: 0.45, dos: 38 }],
    [3.4, { z: 0.81, h: 0.45, dos: 46, tete: -28 }],
    [3.6, { z: 0.91, h: 0.46, dos: 45 }],
    [4.2, { z: 0.91, h: 0.46, dos: 36, tete: -20 }],
    // Il tire : les hanches descendent et partent en arrière, le dos se redresse.
    [4.4, { z: 0.78, h: 0.44, dos: 28, mG: -28, mD: -28 }],
    [4.7, { z: 0.48, h: 0.44, dos: 24, tete: -12 }],
    [4.95, { z: 0.31, h: 0.45, dos: 28 }],
    [5.2, { z: 0.25, h: 0.46, dos: 30, tete: -16 }],
    [5.6, { z: 0.24 }],
  ],
  G: [[1.0, 1.4, 0.2, 0.06], [2.55, 2.95, 0.2, 0.4], [3.32, 3.62, 0.2, 0.66], [4.35, 4.6, 0.2, 0.34], [4.75, 5.0, 0.2, 0.02]],
  D: [[1.4, 1.8, -0.11, 0.58], [2.95, 3.35, -0.11, 1.0], [4.15, 4.38, -0.11, 0.8], [4.55, 4.8, -0.11, 0.42]],
};
const defenseur: Lutteur = {
  corps: [
    [1.5, { x: -0.05, z: 1.07, h: 0.49, dos: 24, buste: 12, tete: -15, bG: [55, 80, 18], bD: [55, 80, 18], mG: -20, mD: -20 }],
    [2.1, { x: -0.06, z: 1.0, h: 0.47, dos: 34, bG: [50, 75, 25], bD: [50, 75, 25], mG: -40, mD: -40 }],
    [2.6, { z: 1.05, h: 0.47, dos: 38 }],
    // Poussé, il recule : ses fesses partent en premier, les pieds courent derrière.
    [2.9, { z: 1.21, h: 0.45, dos: 50, tete: -20 }],
    [3.15, { z: 1.36, h: 0.45, dos: 52 }],
    [3.4, { z: 1.5, h: 0.46, dos: 42, tete: -15 }],
    [3.65, { z: 1.54, h: 0.47, dos: 28 }],
    [4.2, { z: 1.52, h: 0.47, dos: 32 }],
    // Tiré, ses épaules partent d'abord, le bassin suit.
    [4.45, { z: 1.4, h: 0.45, dos: 50, tete: -22, mG: -28, mD: -28 }],
    [4.7, { z: 1.14, h: 0.46, dos: 54 }],
    [4.95, { z: 0.97, h: 0.47, dos: 50 }],
    [5.2, { z: 0.91, h: 0.48, dos: 46, tete: -18 }],
    [5.6, { z: 0.9, dos: 44 }],
  ],
  G: [[1.1, 1.5, -0.21, 1.27], [2.85, 3.15, -0.21, 1.66], [3.4, 3.7, -0.21, 1.68], [4.5, 4.8, -0.21, 1.26], [5.0, 5.25, -0.21, 1.15]],
  D: [[1.6, 1.95, 0.1, 0.92], [2.6, 2.88, 0.1, 1.2], [3.15, 3.42, 0.1, 1.38], [4.75, 5.02, 0.1, 0.86]],
};
const reussie = marche(instant.reussie, attaquant, defenseur);
const deux = mainsDeux(instant);
export const mains: Main[] = [
  // Chacun tient les bras de l'autre, tout le geste.
  ...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 1.4, 99, -0.02),
  ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.6, 1.45, 99),
];
export const branche = 0.5;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] }, vues: { reussie: [[-1, 9, 1.04]] } };
export const poses = { reussie };
