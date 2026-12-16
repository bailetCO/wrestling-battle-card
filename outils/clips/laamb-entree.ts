// Lutte sénégalaise, l'entrée du lutteur (16/12/2026) : vidéo de profil et vidéo de face du rituel laamb.
// Il arrive en marchant, lève le bras droit, index pointé, vers le public, se retourne en levant le gauche, ramène la main à la bouche
// pour crier, relève le bras, jette ce qu'il tient derrière lui, puis avance sur la caméra et la pointe du doigt.
// Ce fichier porte aussi `danser`, l'aide des trois scènes laamb : on écrit le bassin, les appuis (où et quand chaque pied se pose)
// et la direction des bras telle qu'on la voit à l'image ; elle calcule les angles, et le pied posé reste à sa place.
import type { PoseEcrite } from '../../src/moteur/clips-releves';
import { REGLES } from '../../src/moteur/config';
import { courbe } from '../../src/moteur/clip-a-deux';
import { jambeMonde } from '../../src/moteur/corps-solides';
import { corps, rond, seul, table, type Effets, type Main, type Meneur } from './releve';

// ---------- La danse (les trois scènes) ----------
/** Un bras vu à l'image : direction du bras puis de l'avant-bras, chacune [vers la gauche de l'image, vers le haut, vers la caméra]. */
export type Bras = [number, number, number, number, number, number];
/** Le corps : bassin (x, z) à la hauteur `h` (0,53 debout ; 0,45 bien fléchi), angles en degrés comme dans releve.ts.
 *  `regard` : où il regarde, compté comme `tourne`. `vG`, `vD` : le genou ouvert. */
export interface Etat { x: number; z: number; h: number; dos: number; buste: number; tete: number; tourne: number; tourneBuste: number; inclineBuste: number; inclineTete: number; regard: number;
  bG: Bras; bD: Bras; pG: number; pD: number; iG: number; iD: number; vG: number; vD: number }
/** Un pas : [départ, pose (secondes de vidéo), x, z de la cheville, hauteur du pied en chemin, talon levé une fois posé]. Entre deux pas, le pied ne bouge pas. */
export type Pas = [number, number, number, number, number?, number?];
export interface Danse { corps: [number, Partial<Etat>][]; G: Pas[]; D: Pas[] }
const GAB = REGLES.combat3d.clips.gabarit, BASSIN = GAB.pivots.bassin, CHEVILLE = 0.095, LEVE = 0.04, JAMBE = GAB.pivots.genou + GAB.pivots.cheville - 0.004;
const doux = (k: number) => k * k * (3 - 2 * k), unite = (v: number[]): [number, number, number] => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
/** Cherche les angles `noms` (bornés) qui annulent `reste`, au plus près des valeurs de départ. */
function resoudre(p: Record<string, number>, noms: string[], bornes: number[][], reste: () => number[], mou: number, tours = 40): number {
  const taille = () => Math.hypot(...reste());
  for (let k = 0; k < tours && taille() > 1e-3; k++) {
    const e = reste(), M = noms.map((n) => { const v = p[n]; p[n] = v + 1e-3; const d = reste().map((x, i) => (x - e[i]) * 1e3); p[n] = v; return d; });
    const n = noms.length, A = M.map((u, i) => [...M.map((w, j) => u.reduce((s, x, q) => s + x * w[q], 0) + (i === j ? mou : 0)), -u.reduce((s, x, q) => s + x * e[q], 0)]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let q = i; q <= n; q++) A[j][q] -= f * A[i][q]; }
    noms.forEach((m, i) => { p[m] = Math.min(bornes[i][1], Math.max(bornes[i][0], p[m] + Math.max(-0.3, Math.min(0.3, A[i][n] / A[i][i])))); });
  }
  return taille();
}
type V = [number, number, number];
const rotX = (v: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const rotY = (v: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
const rotZ = (v: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
const angle = (a: V, b: V) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
/** Les angles [bras, coude, écart, vrille] d'un bras (`sx` : 1 gauche, -1 droit) qui suivent les directions voulues [bras, avant-bras]
 *  (repère du buste), tout le geste à la fois : le chemin qui tourne le moins l'épaule, sans retournement. */
function bras(sx: number, voulu: [V, V][], alerte: (i: number, degres: number) => void): number[][] {
  const u0 = unite([sx * GAB.pivots.coudeX, -GAB.pivots.coude, 0]), f0 = unite([sx * GAB.pivots.poignetX, -GAB.pivots.poignet - GAB.longueurs.main, 0]);
  const tourne = (w: V, b: number, e: number, v: number): V => rotX(rotZ(rotY(w, sx * v), sx * e), -b), pas = Math.PI / 18, COUDE = 2.5, SAUT = 12, PRES = 0.2;
  let etats: { x: number[]; c: number; de: number }[][] = [];
  voulu.forEach(([U, F], n) => {
    const plie = angle(U, F); let a = 0; while (a < COUDE && angle(u0, rotX(f0, -a)) < plie) a += 0.02;
    const f = rotX(f0, -a), S: { x: number[]; c: number; de: number }[] = [];
    for (let b = -8; b <= 21; b++) for (let v = -11; v <= 13; v++) {
      // L'écart qui met le bras au plus près ; au-delà de 170° ou en deçà de -60°, l'épaule ne va pas.
      const w = rotY(u0, sx * v * pas), t = rotX(U, b * pas); let e = sx * (Math.atan2(t[1], t[0]) - Math.atan2(w[1], w[0])); while (e > 2.97) e -= 2 * Math.PI; while (e < -3.3) e += 2 * Math.PI; if (e < -1.1) continue;
      const d = angle(tourne(u0, b * pas, e, v * pas), U) ** 2 + 0.7 * angle(tourne(f, b * pas, e, v * pas), F) ** 2;
      if (d < 0.5) S.push({ x: [b * pas, a, e, v * pas], c: 25 * d + 0.02 * (v * pas) ** 2, de: 0 });
    }
    S.sort((i, j) => i.c - j.c); S.length = Math.min(S.length, 260);
    if (n) for (const s of S) { let m = Infinity; etats[n - 1].forEach((q, i) => { const k = q.c + 1.2 * ((q.x[0] - s.x[0]) ** 2 + (q.x[2] - s.x[2]) ** 2 + 0.6 * (q.x[3] - s.x[3]) ** 2) + SAUT * [0, 2, 3].reduce((z, n) => z + Math.max(0, Math.abs(q.x[n] - s.x[n]) - 1) ** 2, 0); if (k < m) { m = k; s.de = i; } }); s.c += m; }
    etats.push(S);
  });
  const x: number[][] = []; let i = etats.at(-1)!.reduce((m, s, k, l) => (s.c < l[m].c ? k : m), 0);
  for (let n = voulu.length - 1; n >= 0; n--) { x[n] = [...etats[n][i].x]; i = etats[n][i].de; }
  // Puis au plus juste, à moins de PRES (radians) de ce chemin : jamais d'épaule retournée entre deux poses.
  return x.map((y, n) => {
    const p: Record<string, number> = { b: y[0], a: y[1], e: y[2], v: y[3] }, [U, F] = voulu[n], ecart = () => { const u = tourne(u0, p.b, p.e, p.v), f = tourne(rotX(f0, -p.a), p.b, p.e, p.v); return [...u.map((z, k) => z - U[k]), ...f.map((z, k) => z - F[k])]; };
    resoudre(p, ['b', 'a', 'e', 'v'], [[-1.6, 3.9], [0, COUDE], [-1.2, 3.05], [-2.3, 2.6]].map(([m, M], i) => (i === 1 ? [m, M] : [Math.max(m, y[i] - PRES), Math.min(M, y[i] + PRES)])), ecart, 0.05, 30); const r = ecart();
    alerte(n, (Math.max(Math.hypot(r[0], r[1], r[2]), Math.hypot(r[3], r[4], r[5])) * 180) / Math.PI);
    return [p.b, p.a, p.e, p.v];
  });
}
/** Toutes les poses d'une danse : `R` change un instant de la vidéo en instant du clip ; `G0`, `D0` : les pieds au départ [x, z]. */
export function danser(R: (v: number) => number, d: Danse, G0: [number, number], D0: [number, number], fin?: number): PoseEcrite[] {
  let e: Etat = { x: 0, z: 0, h: 0.53, dos: 0, buste: 0, tete: 0, tourne: 90, tourneBuste: 0, inclineBuste: 0, inclineTete: 0, regard: 90, bG: [-0.2, -1, 0, 0, -1, 0.2], bD: [0.2, -1, 0, 0, -1, 0.2], pG: 0.3, pD: 0.3, iG: 0, iD: 0, vG: 10, vD: 10 };
  const cles = d.corps.map(([t, x]): [number, Etat] => [R(t), (e = { ...e, ...x })]), ts = cles.map(([t]) => t), dernier = fin ?? ts.at(-1)!;
  const v = (f: (s: Etat) => number, t: number) => courbe(ts, cles.map(([, s]) => f(s)), t);
  const pied = (pas: Pas[], p0: [number, number], t: number) => {
    let [x, z] = p0, y = CHEVILLE, talon = 0, air = false;
    for (const [de, a, nx, nz, leve = LEVE, tal = 0] of pas) {
      const k = (t - R(de)) / (R(a) - R(de)); if (k <= 0) break;
      const c = doux(Math.min(1, k)); x += (nx - x) * c; z += (nz - z) * c; talon += (tal - talon) * c;
      if (k < 1) { y += leve * Math.min(1, (leve > 0.15 ? 1.5 : 1) * Math.sin(Math.PI * k)); air = true; break; }
    }
    return { but: [x, y + talon, z], air };
  };
  const brut = [...ts, ...[...d.G, ...d.D].flatMap(([de, a]) => [R(de), (R(de) + R(a)) / 2, R(a)])].filter((t) => t >= 0 && t <= dernier).sort((a, b) => a - b), temps: number[] = [0];
  for (const t of [...brut, dernier]) { const q = temps.at(-1)!; if (t - q > 0.1) for (let n = Math.ceil((t - q) / 0.09), k = 1; k < n; k++) temps.push(q + ((t - q) * k) / n); if (t - temps.at(-1)! >= 0.05) temps.push(t); }
  const tour: Record<'Gauche' | 'Droit', number[][]> = { Gauche: [], Droit: [] };
  for (const [q, b, sx] of [['Gauche', 'bG', 1], ['Droit', 'bD', -1]] as const) tour[q] = bras(sx, temps.map((t) => {
    const D = [0, 1, 2, 3, 4, 5].map((i) => v((s) => s[b][i], t)), g = (f: (s: Etat) => number) => (v(f, t) * Math.PI) / 180;
    // Du monde au buste : on défait le tour, la bascule, la taille, la torsion et l'inclinaison.
    const ici = (x: V): V => rotZ(rotY(rotX(rotX(rotY(x, -g((s) => s.tourne)), -g((s) => s.dos)), -g((s) => s.buste)), -g((s) => s.tourneBuste)), -g((s) => s.inclineBuste));
    return [unite(ici([D[2], D[1], D[0]])), unite(ici([D[5], D[4], D[3]]))] as [V, V];
  }), (i, d) => { if (d > 20) console.log(`  danse : bras ${q} à ${d.toFixed(0)}° près à ${temps[i].toFixed(2)}`); });
  let avant: Record<string, number> | null = null;
  return temps.map((t, rang) => {
    const P = { Gauche: pied(d.G, G0, t), Droit: pied(d.D, D0, t) }, air = P.Gauche.air && P.Droit.air;
    const tourne = v((s) => s.tourne, t), tb = v((s) => s.tourneBuste, t), h = v((s) => s.h, t);
    const c = corps(rond(v((s) => s.x, t)), rond(v((s) => s.z, t)), { dos: v((s) => s.dos, t), buste: v((s) => s.buste, t), tete: v((s) => s.tete, t), tourne, G: [0, 0], D: [0, 0], bG: [0, 0], bD: [0, 0],
      tourneBuste: tb, inclineBuste: v((s) => s.inclineBuste, t), inclineTete: v((s) => s.inclineTete, t), tourneTete: Math.max(-70, Math.min(70, v((s) => s.regard, t) - tourne - tb)),
      vrilleJambes: [v((s) => s.vG, t), v((s) => s.vD, t)], vrilleBras: [0, 0], poings: [v((s) => s.pG, t), v((s) => s.pD, t)], index: [v((s) => s.iG, t), v((s) => s.iD, t)] });
    const p = c.pieces, a = c.tourne ?? 0, pose = { haut: h - BASSIN * Math.cos(c.penche), penche: c.penche, tourne: a, cote: c.bassin[0] - BASSIN * Math.sin(c.penche) * Math.sin(a), pieces: p }, z = c.bassin[1] - BASSIN * Math.sin(c.penche) * Math.cos(a);
    for (const [q, J] of [['Gauche', 'Gauche'], ['Droit', 'Droite']] as const) {
      // La jambe : la cheville va à sa place ; trop loin pour elle, le talon monte et la pointe reste.
      const but = [...P[q].but], n = ['jambe' + J, 'tibia' + q, 'ecarteJambe' + J], H = jambeMonde(pose, z, 0, GAB, q).hanche, loin = Math.hypot(but[0] - H[0], but[2] - H[2]);
      if (loin < JAMBE) but[1] = Math.max(but[1], Math.min(CHEVILLE + 0.1, H[1] - Math.sqrt(JAMBE ** 2 - loin ** 2)));
      const reste = () => jambeMonde(pose, z, 0, GAB, q).cheville.map((x, i) => x - but[i]), B = [[-1, 2.7], [0.02, 2.3], [-0.6, 1.2]];
      let mieux = Infinity, bon = [0, 0, 0];
      for (const essai of [...(avant ? [n.map((m) => avant![m])] : []), [0.3, 0.5, 0.15], [1, 1.2, 0.3], [-0.4, 0.4, 0.1], [0.6, 1, 0.8], [0.6, 1, -0.3]]) {
        n.forEach((m, i) => { p[m] = essai[i]; });
        const r = resoudre(p, n, B, reste, 1e-3); if (r < mieux - 5e-3) { mieux = r; bon = n.map((m) => p[m]); } if (mieux < 3e-3) break;
      }
      n.forEach((m, i) => { p[m] = rond(bon[i]); });
      if (mieux > 0.03) console.log(`  danse : pied ${q} hors de portée de ${mieux.toFixed(2)} à ${t.toFixed(2)}`);
      p['pied' + q] = rond(c.penche + p[n[1]] - p[n[0]] - (P[q].air ? 0.25 : 0));
    }
    for (const q of ['Gauche', 'Droit'] as const) ['bras', 'avantBras', 'ecarteBras', 'vrilleBras'].forEach((m, i) => { p[m + q] = rond(tour[q][rang][i]); });
    avant = { ...p };
    return seul(t, air ? { ...c, y: rond(h) } : c);
  });
}

// ---------- L'entrée ----------
export const solo = true;
export const instant = { reussie: table([[0.5, 0], [2.2, 1.65], [3.4, 2.5], [4.8, 3.85], [5.8, 4.4], [6.8, 5.35], [7.6, 5.95], [8.2, 6.5], [8.7, 7.1]]) };
const danse: Danse = {
  corps: [
    // Il arrive en marchant vers la gauche de l'image.
    [0.5, { x: 0, z: -0.55, dos: -2, tourne: 25, regard: 12, tete: -6, bG: [0.3, -0.92, 0.2, 0.8, -0.55, 0.2], bD: [0, -0.95, -0.2, 0.3, -0.9, -0.2] }],
    [0.65, { z: -0.49, tourne: 35, regard: 25, dos: -5, bG: [0.2, -0.95, 0.25, 0.75, -0.6, 0.3], bD: [0.5, -0.8, -0.2, 0.8, -0.5, 0] }],
    [0.8, { z: -0.42, tourne: 50, regard: 48, bG: [-0.35, -0.9, 0.2, 0.45, -0.75, 0.4], bD: [0.9, -0.15, -0.1, 1, 0, 0] }],
    [1.0, { z: -0.36, tourne: 72, regard: 78, inclineBuste: -5, bG: [-0.35, -0.93, 0, -0.1, -1, 0.2], bD: [0.85, 0.5, 0.1, 0.9, 0.45, 0] }],
    [1.2, { pD: 0.75, iD: 0.8, z: -0.31, tourne: 80, regard: 105, dos: 0, inclineBuste: -6, bG: [-0.4, -0.9, 0, -0.2, -0.95, 0.2], bD: [0.6, 0.75, 0.1, 0.25, 0.95, 0.1] }],
    [1.4, { z: -0.25, regard: 112, inclineBuste: -4, bD: [0.35, 0.93, 0, 0.1, 1, 0] }],
    [1.6, { z: -0.17, tourne: 92, regard: 125, inclineBuste: 0, bG: [-0.35, -0.93, 0, 0, -1, 0.2], bD: [0.3, 0.95, 0, -0.1, 1, 0] }],
    // Le regard puis le corps partent de l'autre côté : le bras droit tombe, le gauche monte.
    [1.8, { z: -0.06, h: 0.52, tourne: 104, regard: 143, bG: [-0.5, -0.85, 0, -0.4, -0.85, 0.3], bD: [0.25, 0.95, 0, -0.15, 1, 0] }],
    [2.0, { z: 0.03, tourne: 118, regard: 165, bG: [-0.45, -0.85, 0, -0.6, -0.75, 0.2], bD: [0.7, 0.45, 0.4, 0.15, 0.95, 0.35] }],
    [2.2, { pD: 0.3, iD: 0, z: 0.1, tourne: 138, regard: 172, bG: [-0.5, -0.85, -0.2, -0.75, -0.65, -0.1], bD: [0.45, -0.9, 0.2, -0.1, -1, 0.25] }],
    [2.4, { x: -0.04, z: 0.14, tourne: 158, regard: 178, bG: [-0.8, -0.5, -0.3, -1, -0.15, -0.1], bD: [0.05, -1, 0.2, 0.05, -1, 0.2] }],
    [2.6, { pG: 0.7, x: -0.08, z: 0.14, tourne: 167, regard: 180, bG: [-0.75, 0.45, -0.3, -0.75, 0.65, -0.1], bD: [0, -1, 0.2, -0.25, -0.95, 0.1] }],
    [2.8, { z: 0.12, tourne: 172, regard: 178, h: 0.53, tete: -10, bG: [-0.15, 1, -0.1, -0.2, 1, 0], bD: [0.05, -1, 0.2, -0.45, -0.9, 0.1] }],
    [3.0, { x: -0.07, z: 0.12, tourne: 168, regard: 172 }],
    [3.2, { x: -0.04, z: 0.1, tourne: 150, regard: 150, bG: [-0.2, 1, 0, -0.1, 1, 0], bD: [0.1, -1, 0.2, -0.5, -0.85, 0.2] }],
    [3.4, { x: -0.02, z: 0.07, tourne: 125, regard: 112, bG: [-0.3, 0.95, 0, -0.3, 0.95, 0], bD: [0.1, -1, 0.1, -0.1, -1, 0.3] }],
    [3.6, { x: 0, z: 0.05, tourne: 100, regard: 95, bG: [-0.42, 0.9, 0, -0.4, 0.9, 0], bD: [0.15, -0.98, 0, 0.05, -1, 0.2] }],
    // La main droite monte à la bouche, le bras gauche toujours levé.
    [3.8, { z: 0, tourne: 90, regard: 90, bG: [-0.5, 0.85, 0, -0.5, 0.85, 0], bD: [0.55, -0.8, 0.1, -0.5, 0, 0.8], pD: 0.6 }],
    [4.0, { z: -0.05, tourne: 86, bG: [-0.55, 0.8, 0, -0.55, 0.83, 0], bD: [0.42, 0.05, 0.9, -0.82, 0.6, 0.05], pD: 0.9 }],
    [4.2, { z: -0.13, tete: -14, bD: [0.53, 0.18, 0.82, -0.88, 0.44, 0.08] }],
    [4.4, { z: -0.2, tourne: 90, bG: [-1, 0, 0.1, -1, 0.15, 0], bD: [0.72, 0.2, 0.65, -0.84, 0.45, 0.25] }],
    [4.6, { z: -0.23, tete: -8, bG: [-0.4, -0.9, 0.1, -0.45, -0.9, 0.1], pG: 0.5, bD: [0.75, 0.2, 0.6, -0.87, 0.43, 0.2] }],
    // Puis le bras droit se relève.
    [4.8, { z: -0.22, inclineBuste: 4, bG: [-0.3, -0.95, 0.15, 0.35, -0.85, 0.45], bD: [0.7, 0.65, 0.1, -0.45, 0.85, 0.15] }],
    [5.0, { z: -0.19, bG: [-0.35, -0.9, 0.15, 0.6, -0.5, 0.65], bD: [0.4, 0.9, 0, -0.35, 0.92, 0] }],
    [5.2, { z: -0.15, bG: [-0.25, -0.97, 0.05, 0, -1, 0.2], bD: [0.35, 0.93, 0, -0.35, 0.92, 0], pD: 1 }],
    [5.6, { z: -0.08, tete: -4, bD: [0.2, 0.97, 0, 0.05, 1, 0] }],
    [5.8, { z: -0.08, bD: [0.9, 0.35, 0.25, -0.76, 0.6, 0.25] }],
    // Il crie, le poing devant la bouche.
    [6.0, { z: -0.1, inclineBuste: 0, tete: -8, bG: [-0.25, -0.97, 0, -0.1, -1, 0.15], bD: [0.5, 0.1, 0.87, -0.88, 0.45, 0.06] }],
    [6.2, { z: -0.13, bD: [0.53, 0.12, 0.83, -0.88, 0.43, 0.07] }],
    // Il jette ce qu'il tient derrière lui.
    [6.4, { z: -0.17, regard: 84, tete: -2, bD: [0.85, 0.25, 0, 0.05, 1, -0.05], pD: 0.8 }],
    [6.6, { z: -0.16, inclineBuste: -3, bD: [0.7, 0.6, -0.1, 0.3, 0.95, 0], pD: 0.2 }],
    [6.8, { z: -0.1, regard: 72, tourne: 80, bD: [0.95, -0.1, 0.1, 0.9, 0.35, 0.1], bG: [-0.3, -0.95, 0.1, -0.05, -0.95, 0.35] }],
    [7.0, { x: 0.02, z: -0.05, regard: 68, tourne: 75, inclineBuste: 0, bD: [0.4, -0.85, -0.3, 0.1, -0.85, -0.5] }],
    // Il avance sur la caméra, le bras balance…
    [7.2, { x: 0.08, z: 0, regard: 80, tourne: 75, tete: 0, bG: [-0.3, -0.95, 0, -0.1, -1, 0.2], bD: [0.35, -0.9, -0.4, 0.1, -0.9, -0.4] }],
    [7.4, { x: 0.18, z: 0.02, regard: 88, tourne: 80 }],
    [7.6, { x: 0.3, z: 0.05, regard: 92, tourne: 88, bG: [-0.38, -0.9, 0, -0.28, -0.95, 0.2], bD: [0.6, -0.8, -0.2, 0.7, -0.7, 0.1], pD: 0.6, iD: 0.6 }],
    [7.8, { x: 0.42, z: 0.06, tourne: 94, bG: [-0.35, -0.9, 0.1, 0.3, -0.85, 0.5], bD: [0.65, -0.7, 0.2, 0.55, -0.5, 0.6], pD: 1, iD: 1 }],
    [8.0, { x: 0.53, z: 0.08, tourne: 104, tete: 4, bG: [-0.35, -0.9, 0.1, 0.1, -0.9, 0.5], bD: [0.5, -0.4, 0.75, 0.15, 0, 1] }],
    // … et le doigt se tend.
    [8.2, { regard: 78, x: 0.62, z: 0.08, h: 0.52, tourne: 116, tourneBuste: 8, bG: [-0.35, -0.9, -0.1, -0.4, -0.9, 0], bD: [0.35, 0.2, 1, 0.3, 0.25, 1] }],
    [8.4, { x: 0.66, z: 0.07, tourne: 120, bG: [-0.25, -0.9, -0.25, -0.2, -0.95, -0.15], bD: [0.38, 0.26, 1, 0.36, 0.24, 1] }],
    [8.7, { x: 0.67, z: 0.04, h: 0.515 }],
  ],
  G: [[0.62, 1.0, 0.17, -0.2, 0.06], [1.84, 2.02, 0.1, -0.1], [2.22, 2.48, -0.28, 0.06], [2.95, 3.15, -0.27, 0.13], [3.66, 4.0, 0.12, -0.28, 0.07], [5.35, 5.6, 0.12, -0.21], [7.05, 7.35, 0.3, 0.03, 0.045], [8.25, 8.55, 0.5, -0.14, 0.07]],
  D: [[1.26, 1.6, 0, 0.03, 0.12], [1.64, 1.82, 0.04, 0.19], [2.05, 2.2, 0.08, 0.26], [2.9, 3.25, 0.1, 0.07], [4.4, 4.6, 0, -0.05], [4.8, 5.0, 0, 0.03], [5.75, 5.95, 0, 0.06], [6.24, 6.42, 0, -0.01], [6.5, 6.7, -0.12, 0.09, 0.09], [7.5, 8.0, 0.7, 0.14, 0.05]],
};
const reussie = danser(instant.reussie, danse, [0.12, -0.62], [-0.12, -0.29]);
export const mains: Main[] = [];
export const branche = 0;
export const meneur: Meneur = { reussie: 'attaquant' };
export const effets: Effets = { instants: { reussie: [] } };
export const poses = { reussie };
