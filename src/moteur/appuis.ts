// Les appuis et les chutes des clips à deux (Corentin, 15/12/2026 : « les pieds à plat sur le tapis, voire limite sur la
// pointe ; un joueur porté suit le mouvement et subit la chute »). Sans aucun affichage. Chiffres : REGLES.combat3d.clips.appuis
// et .physique.
// - poserPieds : un pied qui porte (tibia assez droit, cheville près du tapis) se pose à plat, le talon un rien décollé ; le
//   talon monte quand le tibia penche trop ou que la jambe est trop loin derrière ; un pied qui traîne ne rentre pas dans le tapis ;
// - chute : la hauteur d'un corps lâché accélère jusqu'au tapis (au lieu de freiner en arrivant), puis rebondit un peu ;
// - secousse : à l'impact, la tête et les membres de celui qui tombe ballottent, puis se calment.
import { REGLES } from './config';
import type { PosePantin } from './action-monde';
import { boudins, jambeMonde, type Gabarit } from './corps-solides';

type V = [number, number, number];
const C = REGLES.combat3d.clips, G: Gabarit = C.gabarit, A = C.appuis, F = C.physique;
const doux = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const PENTE = Math.atan2(G.pivots.semelleAvant ?? 0, G.longueurs.pied), SEMELLE = G.pivots.semelle ?? 0;
/** La hauteur de la cheville quand l'avant du pied touche, le talon levé de `e` radians. */
const hauteurCheville = (e: number) => { const s = PENTE + e; return Math.max(SEMELLE * Math.cos(s), (SEMELLE - (G.pivots.semelleAvant ?? 0)) * Math.cos(s) + G.longueurs.pied * Math.sin(s)) + G.rayons.pied; };
const PLAT = hauteurCheville(0), TALON_MAX: number = A.talonMax;
/** Le talon levé qu'il faut pour que l'avant du pied touche, la cheville à cette hauteur. */
const talonPour = (h: number) => { let a = 0, b = TALON_MAX; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (hauteurCheville(m) < h) a = m; else b = m; } return a; };
const COTES = ['Gauche', 'Droit'] as const;
const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scal = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Le point le plus bas du corps (sans les bras), pour un bassin à `haut`. */
const plusBas = (p: PosePantin, sans?: RegExp) => Math.min(...boudins(p, 0, 0, G).filter((b) => !b.nom.includes('ras') && !sans?.test(b.nom)).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));

/**
 * Pose les pieds et le corps sur le tapis. `bassinPorte` : la hauteur voulue des pieds du repère quand il est porté, et de
 * combien il l'est (0 : posé, 1 : porté). `pas` : de combien chaque pied est levé parce qu'il se déplace (voir pasLeves).
 * Rend la pose changée (hauteur, jambes, chevilles).
 */
export function poserPieds(pose: PosePantin, porte: number, hautPorte: number, pas: readonly [number, number] = [0, 0]): PosePantin {
  const p: PosePantin = { ...pose, haut: 0, pieces: { ...pose.pieces } };
  for (const c of COTES) p.pieces['pied' + c] = (p.pieces['pied' + c] ?? 0) - PENTE;
  // Le tapis : sous le genou, le dos… et sous les chevilles (pied à plat si le tibia est droit, couché sinon).
  const debout = COTES.map((c) => { const j = jambeMonde(p, 0, 0, G, c); return doux((((j.genou[1] - j.cheville[1]) / G.pivots.cheville) - A.tibiaCouche) / (A.tibiaDroit - A.tibiaCouche)); });
  const chevilles = COTES.map((c, i) => { const y = jambeMonde(p, 0, 0, G, c).cheville[1]; return y - (G.rayons.tibia + (PLAT - G.rayons.tibia) * debout[i]); });
  const sol = -Math.min(plusBas(p, /^pied/), ...chevilles);
  p.haut = porte > 0 ? Math.max(sol, sol + (hautPorte - sol) * porte) : sol;
  COTES.forEach((c, i) => {
    const j = jambeMonde(p, 0, 0, G, c), jeu = j.cheville[1] - PLAT, w = debout[i] * (1 - doux((jeu - A.jeuPlein) / (A.jeuNul - A.jeuPlein)));
    if (w > 1e-3) {
      // Le talon : un rien décollé ; plus haut si le tibia penche trop en avant (la cheville ne plie pas plus), ou s'il reste du jeu dessous.
      let vers: V = j.tibia([0, 0, 1]); const n = Math.hypot(vers[0], vers[2]) || 1; vers = [vers[0] / n, 0, vers[2] / n];
      const penche = Math.atan2((j.genou[0] - j.cheville[0]) * vers[0] + (j.genou[2] - j.cheville[2]) * vers[2], Math.max(1e-6, j.genou[1] - j.cheville[1]));
      let e = Math.max(A.talon, penche - A.chevillePlie);
      e = Math.min(TALON_MAX, Math.max(e, talonPour(j.cheville[1] * A.talonPart + PLAT * (1 - A.talonPart))));
      e = Math.min(TALON_MAX, e + pas[i] * A.pasTalon);
      jambeA(p, c, hauteurCheville(e) + pas[i] - j.cheville[1], w);
      // L'orientation voulue (semelle à plat, pointe vers `vers`), ramenée dans le repère du tibia, puis en trois angles.
      const t = jambeMonde(p, 0, 0, G, c).tibia, s = PENTE + e, X: V = t([1, 0, 0]), Y: V = t([0, 1, 0]), Z: V = t([0, 0, 1]);
      const fx: V = [vers[2], 0, -vers[0]], fy: V = [vers[0] * Math.sin(s), Math.cos(s), vers[2] * Math.sin(s)], fz: V = [vers[0] * Math.cos(s), -Math.sin(s), vers[2] * Math.cos(s)];
      const y = Math.asin(Math.max(-1, Math.min(1, scal(X, fz)))), x = Math.atan2(-scal(Y, fz), scal(Z, fz)), z = Math.atan2(-scal(X, fy), scal(X, fx));
      const borne = (a: number) => Math.max(-A.cotes, Math.min(A.cotes, a)), avant = p.pieces['pied' + c];
      p.pieces['pied' + c] = avant + (Math.max(-A.pointeMax, -x) - avant) * w; p.pieces['tournePied' + c] = borne(y) * w; p.pieces['roulePied' + c] = borne(z) * w;
    } else { p.pieces['tournePied' + c] = 0; p.pieces['roulePied' + c] = 0; }
    // La pointe ne rentre pas dans le tapis : elle remonte.
    const n = 'pied' + c, pointe = (v: number) => { p.pieces[n] = v; return Math.min(...boudins(p, 0, 0, G).filter((b) => b.nom === n).map((b) => b.b[1] - b.r)); };
    const v0 = p.pieces[n], b0 = pointe(v0);
    if (b0 < -1e-3) {
      const sens = v0 > A.piedCouche || debout[i] > 0.5 ? 1 : -1; // les orteils se plient ; déjà allongé, il se couche sur le cou-de-pied
      let bon = 0.04; while (bon < 1.6 && pointe(v0 + sens * bon) < 0) bon += 0.04;
      let mauvais = bon - 0.04; for (let k = 0; k < 7; k++) { const m = (bon + mauvais) / 2; if (pointe(v0 + sens * m) < 0) mauvais = m; else bon = m; }
      p.pieces[n] = v0 + sens * bon;
    } else p.pieces[n] = v0;
  });
  return reposer(p, porte);
}
/** Le point le plus bas touche le tapis (porté : il ne passe jamais dessous). */
function reposer(p: PosePantin, porte: number): PosePantin {
  const bas = plusBas(p);
  return { ...p, haut: p.haut - (bas < 0 ? bas : bas * (1 - porte)) };
}
/** Les jambes moyennées avec celles des instants voisins (`[pose, poids]`, la première : l'instant voulu) : un pied ne saute jamais. */
export function lisserJambes(autres: readonly (readonly [PosePantin, number])[], porte: number): PosePantin {
  const ici = autres[0][0], total = autres.reduce((x, [, w]) => x + w, 0), pieces = { ...ici.pieces };
  for (const n of Object.keys(pieces)) if (/ambe|tibia|[pP]ied/.test(n)) pieces[n] = autres.reduce((x, [p, w]) => x + w * (p.pieces[n] ?? 0), 0) / total;
  return reposer({ ...ici, haut: autres.reduce((x, [p, w]) => x + w * p.haut, 0) / total, pieces }, porte);
}

/** Le pas : un pied qui se déplace vite pendant que l'autre porte se lève un peu au lieu de glisser. `avant`, `apres` : la pose
 *  (et sa place) un instant avant et après, séparées de `dt` secondes. Rend la levée du pied gauche et du droit. */
export function pasLeves(avant: { p: PosePantin; z: number }, apres: { p: PosePantin; z: number }, face: number, dt: number): [number, number] {
  const v = COTES.map((c) => { const a = jambeMonde(avant.p, avant.z, face, G, c).cheville, b = jambeMonde(apres.p, apres.z, face, G, c).cheville; return Math.hypot(a[0] - b[0], a[2] - b[2]) / dt; });
  const leve = (x: number, autre: number) => A.pasHaut * doux((x - A.pasVite[0]) / (A.pasVite[1] - A.pasVite[0])) * doux((x - autre) / A.pasVite[0]);
  return [leve(v[0], v[1]), leve(v[1], v[0])];
}

/** Monte (ou descend) une cheville de `dy` sans la déplacer sur le tapis : le genou plie ou se tend, puis la cuisse la ramène en place. */
function jambeA(p: PosePantin, c: 'Gauche' | 'Droit', dy: number, w: number) {
  const J = 'jambe' + (c === 'Droit' ? 'Droite' : 'Gauche'), T = 'tibia' + c, j = jambeMonde(p, 0, 0, G, c), but: V = [j.cheville[0], j.cheville[1] + Math.max(-A.jambeMax, Math.min(A.jambeMax, dy)) * w, j.cheville[2]];
  const u = moins(j.genou, j.hanche), v = moins(j.cheville, j.genou), a = Math.hypot(...u), b = Math.hypot(...v), ici = Math.hypot(...moins(j.cheville, j.hanche)), voulu = Math.hypot(...moins(but, j.hanche));
  const pli = (d: number) => Math.acos(Math.max(-1, Math.min(1, (d * d - a * a - b * b) / (2 * a * b)))), tendue = (a + b) * A.jambeTendue;
  // Jamais plus tendue que `jambeTendue` (ou que la pose écrite).
  p.pieces[T] = Math.max(0, (p.pieces[T] ?? 0) + pli(Math.min(voulu, Math.max(tendue, ici))) - pli(ici));
  const x = jambeMonde(p, 0, 0, G, c), m = moins(x.cheville, x.hanche), n = moins(but, x.hanche), e = x.axe;
  const plan = (q: V): V => { const k = scal(q, e); return [q[0] - k * e[0], q[1] - k * e[1], q[2] - k * e[2]]; }, M = plan(m), N = plan(n);
  p.pieces[J] = (p.pieces[J] ?? 0) - Math.atan2(e[0] * (M[1] * N[2] - M[2] * N[1]) + e[1] * (M[2] * N[0] - M[0] * N[2]) + e[2] * (M[0] * N[1] - M[1] * N[0]), scal(M, N));
}

/** Une chute : de `de` (le plus haut, hauteur `y0` du bassin) à `a` (il touche le tapis, hauteur `y1`). */
export interface Chute { de: number; a: number; y0: number; y1: number }
/** Les chutes d'un corps : chaque fois qu'un corps porté (hauteur écrite) rejoint le tapis. `auSol` : la hauteur posée d'une pose. */
export function chutes<T extends { y?: number }>(ts: readonly number[], cs: readonly T[], auSol: (c: T) => number): Chute[] {
  const sortie: Chute[] = [];
  for (let i = 1; i < cs.length; i++) {
    if (cs[i].y !== undefined || cs[i - 1].y === undefined) continue;
    let k = i - 1; while (k > 0 && cs[k - 1].y !== undefined && cs[k - 1].y! > cs[k].y!) k--;
    const y0 = cs[k].y!, y1 = auSol(cs[i]);
    if (y0 - y1 > F.chuteMin) sortie.push({ de: ts[k], a: ts[i], y0, y1 });
  }
  return sortie;
}
/** La hauteur du bassin pendant une chute (elle accélère) ; null : pas de chute à cet instant. */
export const hauteurChute = (cs: readonly Chute[], t: number): number | null => {
  const c = cs.find((x) => t >= x.de && t <= x.a);
  if (!c) return null;
  const u = (t - c.de) / (c.a - c.de);
  return c.y0 + (c.y1 - c.y0) * u * u;
};
/** Le petit rebond après une chute (tailles). */
export const rebond = (cs: readonly Chute[], t: number): number => cs.reduce((r, c) => {
  const x = (t - c.a) / F.rebondS, h = Math.min(F.rebondMax, F.rebond * (c.y0 - c.y1));
  return x > 0 && x < 1 ? Math.max(r, h * 4 * x * (1 - x)) : r;
}, 0);
/** Le ballottement après une chute : la tête, les avant-bras et les tibias, en radians. */
export function secousse(cs: readonly Chute[], t: number): number {
  return cs.reduce((r, c) => { const x = t - c.a; return x > 0 && x < F.secousseS * 4 ? r + Math.min(F.secousseMax, F.secousse * (c.y0 - c.y1)) * Math.exp(-x / F.secousseS) * Math.sin((2 * Math.PI * x) / F.periodeS) : r; }, 0);
}
