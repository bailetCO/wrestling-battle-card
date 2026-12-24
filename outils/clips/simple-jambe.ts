// La simple jambe relevée sur les vidéos de Corentin (lot 1, 15/12/2026) : profil IMG_7709, face IMG_1112.
// Angles en degrés, vus de profil (comme sur la vidéo), distances en tailles (repères : releve.ts). Écrit dans config.ts
// par outils/clips/ecrire.ts.
// Dans la réussie et la bloquée, il prend la jambe droite du défenseur (côté caméra) ; dans l'écrasée et la contrée, la
// gauche. En jeu, les 4 versions ont le même début : l'écrasée et la contrée sont donc jouées en miroir (gauche et droite
// échangées), vues de profil c'est le même geste.
import type { CorpsCle, PoseVideo } from '../../src/moteur/clips-releves';
import { REGLES } from '../../src/moteur/config';
import { poserPieds } from '../../src/moteur/appuis';
import { courbe } from '../../src/moteur/clip-a-deux';
import { jambeMonde } from '../../src/moteur/corps-solides';
import { autreCote, cle, corps, mainsDeux, miroir, rond, table, type Effets, type Main, type Meneur } from './releve';
import { poses as DJ } from './double-jambe';

// L'instant du clip pour un instant de la vidéo : les attentes sont raccourcies, la projection est à la vitesse réelle.
export const instant = {
  reussie: table([[2.1, 0], [2.5, 0.3], [3.2, 0.55], [4.4, 1.3], [5.6, 2.1], [6.4, 2.65], [7.2, 3.0], [8.0, 3.5], [8.6, 3.75], [9.6, 4.6], [10.2, 5.2], [11.0, 5.75], [11.6, 6.1]]),
  ecrasee: table([[3.0, 0.55], [4.0, 1.3], [5.0, 1.85], [5.5, 2.2], [6.6, 2.65], [7.4, 3.25], [8.8, 4.45], [9.2, 4.8]]),
  contree: table([[2.6, 0.55], [3.5, 1.3], [4.1, 1.75], [4.9, 2.3], [5.6, 2.85], [6.8, 4.3], [8.5, 6.0], [9.0, 6.45], [9.8, 6.95]]),
  bloquee: table([[2.5, 0.55], [3.2, 1.3], [4.4, 2.2], [5.0, 2.55], [5.8, 2.9], [7.0, 3.95], [7.5, 4.35]]),
};
const R = instant.reussie, E = instant.ecrasee, K = instant.contree, B = instant.bloquee;
export const passages: Record<string, { debut: number; fichier: string }> = { reussie: { debut: 2, fichier: 'reussie' }, ecrasee: { debut: 31, fichier: 'ecrasee' }, contree: { debut: 74, fichier: 'contree' }, bloquee: { debut: 17, fichier: 'bloquee' } };

// ---------- La vie du corps (essai n° 1 du combat 3D, 24/12/2026) ----------
// Le relevé dit où sont les corps et les membres. La vie dit ce que la vidéo montre mal : le dos qui s'arrondit et se redresse, les
// épaules qui tournent, le poids qui passe d'un pied à l'autre avant chaque pas, le pied d'appui qui ne glisse pas. `vivre` réunit les deux.
type Cote = 'Gauche' | 'Droit';
/** Un appui, en secondes de clip : la cheville posée en (`x`, `z`) de `de` à `a`, la pointe vers `cap` degrés (0 : la ligne d'attaque).
 *  `genou` : c'est le genou qui est au tapis, et `glisse` ce qu'il avance pendant l'appui. Entre deux appuis, le pied fait un pas, levé
 *  de `leve` et passé de `passe` tailles vers +x au milieu. */
interface Appui { de: number; a: number; x: number; z: number; cap: number; genou?: boolean; glisse?: [number, number]; passe?: number; leve?: number }
const pose = (de: number, a: number, x: number, z: number, cap: number, pas: { passe?: number; leve?: number } = {}): Appui => ({ de, a, x, z, cap, ...pas });
type Lieu = Appui & { leve: number };
interface Vie {
  /** Le bassin : [seconde, x, z, hauteur], en tailles (sans lui : celui du relevé, à la hauteur que donnent les jambes). */
  bassin?: number[][];
  /** Le tronc, en degrés : [seconde, dos, buste, tourneBuste, inclineBuste, tete, tourneTete, inclineTete]. */
  tronc?: number[][];
  /** Ou ce qui s'ajoute au tronc du relevé, dans le même ordre (0 aux deux bouts). */
  plus?: number[][];
  /** Un bras libre, comme dans le relevé : [seconde, bras, avant-bras, écart] (fondu aux deux bouts avec le relevé). */
  bras?: Partial<Record<Cote, number[][]>>;
  pieds?: Record<Cote, Appui[]>;
  /** La jambe tenue, écartée de quelques degrés de plus que dans le relevé pour ne pas traverser celles de l'autre, et la cuisse levée
   *  de quelques degrés quand le bassin est plus bas : [seconde, écart, cuisse]. */
  tenue?: { cote: 'Droite' | 'Gauche'; de: number[][] };
  /** Les petits sauts sur un pied : [départ, arrivée, hauteur en tailles]. */
  sauts?: number[][];
}
const G = REGLES.combat3d.clips.gabarit, P = G.pivots, RAD = Math.PI / 180, CHEVILLE = 0.092, GENOU = G.rayons.cuisse, TIBIA = 0.19;
const milli = (n: number) => Math.round(n * 1000) / 1000, doux = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
/** La hauteur du bassin que donnent les jambes, les pieds posés. */
const auSol = (c: CorpsCle) => poserPieds({ haut: 0, penche: c.penche, roule: c.roule, pieces: c.pieces }, 0, 0).haut + P.bassin * Math.cos(c.penche);
const colonne = (table: number[][], i: number, t: number) => courbe(table.map((l) => l[0]), table.map((l) => l[i]), t);

/** Où est un pied à la seconde `t` : posé, ou en route vers son appui suivant (null : la jambe est libre, c'est le relevé qui parle). */
function lieuPied(appuis: Appui[], t: number): Lieu | null {
  const i = appuis.findIndex((a) => t <= a.a + 1e-9), a = appuis[i];
  if (!a) return null;
  if (t >= a.de - 1e-9) { const k = (t - a.de) / (a.a - a.de), [gx, gz] = a.glisse ?? [0, 0]; return { ...a, x: a.x + gx * k, z: a.z + gz * k, leve: 0 }; }
  const b = appuis[i - 1];
  if (!b) return null;
  // D'un genou à un pied (ou l'inverse), c'est la cheville qui voyage.
  const lieu = (p: Appui, fin: number): [number, number] => { const [gx, gz] = p.glisse ?? [0, 0], r = p.genou ? TIBIA : 0; return [p.x + gx * fin - r * Math.sin(p.cap * RAD), p.z + gz * fin - r * Math.cos(p.cap * RAD)]; };
  const k = doux((t - b.a) / (a.de - b.a)), en = (x: number, y: number) => x + (y - x) * k, [x0, z0] = lieu(b, 1), [x1, z1] = lieu(a, 0);
  return { de: b.a, a: a.de, x: en(x0, x1) + (a.passe ?? 0) * 4 * k * (1 - k), z: en(z0, z1), cap: en(b.cap, a.cap), leve: (a.leve ?? 0.02) * 4 * k * (1 - k) };
}
/** Tourne une jambe pour que sa cheville (ou son genou et sa cheville) soit au point voulu, la pointe vers `cap`. */
function viserJambe(c: CorpsCle, face: number, cote: Cote, haut: number, but: Lieu): void {
  const J = 'jambe' + (cote === 'Droit' ? 'Droite' : 'Gauche'), N = [J, 'tibia' + cote, 'ecarteJ' + J.slice(1), 'vrilleJ' + J.slice(1)] as const, a = face + (c.tourne ?? 0), s = P.bassin * Math.sin(c.penche);
  const cap = but.cap * RAD, v = N.map((n) => c.pieces[n] ?? 0), repos = [v[0], v[1], 0.12, 0];
  const manque = (q: number[]): number[] => {
    const pieces = { ...c.pieces, [N[0]]: q[0], [N[1]]: q[1], [N[2]]: q[2], [N[3]]: q[3] };
    const m = jambeMonde({ haut: haut - P.bassin * Math.cos(c.penche), penche: c.penche, tourne: c.tourne ?? 0, roule: 0, cote: c.bassin[0] - s * Math.sin(a), pieces }, c.bassin[1] - s * Math.cos(a), face, G, cote);
    if (but.genou) return [m.genou[0] - but.x, m.genou[1] - GENOU, m.genou[2] - but.z, m.cheville[0] - but.x + TIBIA * Math.sin(cap), m.cheville[1] - 0.085, m.cheville[2] - but.z + TIBIA * Math.cos(cap)];
    const p = m.tibia([0, 0, 1]), vers = Math.atan2(p[0], p[2]) - cap, tour = Math.atan2(Math.sin(vers), Math.cos(vers));
    return [m.cheville[0] - but.x, m.cheville[1] - CHEVILLE - but.leve, m.cheville[2] - but.z, tour * 0.05, (q[2] - repos[2]) * 0.004, Math.max(0, Math.abs(q[3]) - 0.6) * 0.3, Math.max(0, 0.06 - q[1])];
  };
  // Moindres carrés amortis (Levenberg-Marquardt), quatre angles : la cuisse, le genou, l'écart, la vrille de la hanche.
  let q = [...v], e = manque(q), somme = e.reduce((x, y) => x + y * y, 0), mu = 1e-4;
  for (let tour = 0; tour < 60; tour++) {
    const D = q.map((_, i) => { const w = [...q]; w[i] += 1e-4; return manque(w).map((y, k) => (y - e[k]) / 1e-4); });
    const M = D.map((x, i) => [...D.map((y, j) => x.reduce((t, xx, k) => t + xx * y[k], 0) + (i === j ? mu : 0)), -x.reduce((t, xx, k) => t + xx * e[k], 0)]);
    for (let i = 0; i < 4; i++) { let p = i; for (let k = i + 1; k < 4; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < 4; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j < 5; j++) M[k][j] -= f * M[i][j]; } }
    const w = q.map((x, i) => x + Math.max(-0.3, Math.min(0.3, M[i][4] / M[i][i]))), f = manque(w), n = f.reduce((x, y) => x + y * y, 0);
    if (n < somme) { const fini = somme - n < 1e-12; q = w; e = f; somme = n; mu = Math.max(1e-8, mu / 4); if (fini) break; } else { mu *= 6; if (mu > 1e3) break; }
  }
  N.forEach((n, i) => { c.pieces[n] = q[i]; });
  // Le pied suit le tapis (appuis.ts le pose à plat), la pointe basse pendant un pas ; à genoux, il est sur les orteils.
  const tibia = q[0] - c.penche - q[1];
  c.pieces['pied' + cote] = but.genou ? -tibia - 50 * RAD : -tibia - (but.leve && but.leve < 0.1 ? 0.35 : 0);
}
/** Le relevé, plus la vie : une pose clé à chaque instant de `ts`. La première et la dernière restent celles du relevé. */
function vivre(releve: readonly PoseVideo[], vies: Partial<Record<'attaquant' | 'defenseur', Vie>>, ts: readonly number[]): PoseVideo[] {
  const temps = releve.map((p) => p.t), fin = temps[temps.length - 1];
  const un = (qui: 'attaquant' | 'defenseur', t: number): CorpsCle => {
    const cs = releve.map((p) => p[qui]), v = (f: (c: CorpsCle) => number) => courbe(temps, cs.map(f), t), vie = vies[qui];
    const c: CorpsCle = { bassin: [v((x) => x.bassin[0]), v((x) => x.bassin[1])], penche: v((x) => x.penche), tourne: v((x) => x.tourne ?? 0), roule: v((x) => x.roule ?? 0), pieces: {} };
    for (const n of new Set(cs.flatMap((x) => Object.keys(x.pieces)))) c.pieces[n] = v((x) => x.pieces[n] ?? 0);
    // En l'air entre deux poses dont l'une au moins l'est : une chute se termine à l'instant écrit, pas avant.
    const i = temps.findIndex((x) => x >= t - 1e-9), porte = Math.abs(temps[i] - t) < 1e-9 ? cs[i].y !== undefined : cs[i].y !== undefined || cs[i - 1].y !== undefined;
    if (porte) c.y = courbe(temps, cs.map((x) => x.y ?? auSol(x)), t);
    if (vie) {
      const T = vie.tronc ?? vie.plus, base = vie.tronc ? 0 : 1, avant = c.penche + c.pieces.buste;
      if (T && t >= T[0][0] && t <= T[T.length - 1][0]) {
        c.penche = c.penche * base + colonne(T, 1, t) * RAD;
        ['buste', 'tourneBuste', 'inclineBuste', 'tete', 'tourneTete', 'inclineTete'].forEach((n, i) => { c.pieces[n] = (c.pieces[n] ?? 0) * base + colonne(T, i + 2, t) * RAD; });
        // Les bras et les jambes libres gardent leur direction : seul le tronc a bougé.
        const plus = c.penche + c.pieces.buste - avant, dos = c.penche - v((x) => x.penche);
        for (const n of ['brasGauche', 'brasDroit']) c.pieces[n] += plus;
        for (const n of ['jambeGauche', 'jambeDroite']) c.pieces[n] += dos;
      }
      for (const k of ['Gauche', 'Droit'] as const) {
        const L = vie.bras?.[k], w = L ? doux(Math.min(t - L[0][0], L[L.length - 1][0] - t) / 0.14) : 0;
        if (!L || w <= 0) continue;
        const [br, av, ec] = [1, 2, 3].map((j) => colonne(L, j, t) * RAD);
        for (const [n, x] of [['bras', br + c.penche + c.pieces.buste], ['avantBras', Math.max(0, av - br)], ['ecarteBras', ec - 30 * RAD]] as const) c.pieces[n + k] += (x - c.pieces[n + k]) * w;
      }
      const B = vie.bassin, face = qui === 'attaquant' ? 0 : Math.PI;
      if (B) c.bassin = [colonne(B, 1, t), colonne(B, 2, t)];
      const lieux = (['Gauche', 'Droit'] as const).map((k) => [k, vie.pieds ? lieuPied(vie.pieds[k], t) : null] as const), genou = lieux.find(([, l]) => l?.genou);
      let haut = B ? colonne(B, 3, t) : auSol(c);
      if (genou) { // à genoux, la hauteur du bassin vient de la cuisse
        const [k, l] = genou, a = face + (c.tourne ?? 0), sx = k === 'Gauche' ? 1 : -1, bas = P.bassin - P.hanche.y;
        const hx = c.bassin[0] + sx * P.hanche.x * Math.cos(a) - bas * Math.sin(c.penche) * Math.sin(a), hz = c.bassin[1] - sx * P.hanche.x * Math.sin(a) - bas * Math.sin(c.penche) * Math.cos(a);
        haut = GENOU + Math.sqrt(Math.max(0.0025, P.genou ** 2 - (l!.x - hx) ** 2 - (l!.z - hz) ** 2)) + bas * Math.cos(c.penche);
      }
      if (vie.tenue && t > vie.tenue.de[0][0]) { c.pieces['ecarteJambe' + vie.tenue.cote] += colonne(vie.tenue.de, 1, t) * RAD; c.pieces['jambe' + vie.tenue.cote] += colonne(vie.tenue.de, 2, t) * RAD; }
      for (const [k, l] of lieux) if (l && !porte) viserJambe(c, face, k, haut, l);
      for (const [de, a, h] of vie.sauts ?? []) if (t > de + 1e-6 && t < a - 1e-6) c.y = haut + h * 4 * ((t - de) / (a - de)) * (1 - (t - de) / (a - de));
    }
    const pieces = Object.fromEntries(Object.entries(c.pieces).map(([n, x]) => [n, milli(x)]));
    return { bassin: [milli(c.bassin[0]), milli(c.bassin[1])], ...(c.y === undefined ? {} : { y: milli(c.y) }), penche: milli(c.penche), ...(c.tourne ? { tourne: milli(c.tourne) } : {}), ...(c.roule ? { roule: milli(c.roule) } : {}), pieces };
  };
  return ts.map((t) => (t <= 0 ? releve[0] : t >= fin ? releve[releve.length - 1] : cle(t, un('attaquant', t), un('defenseur', t))));
}

const garde = DJ.reussie[0];
const releve: PoseVideo[] = [
  garde,
  // Les mains sur les épaules, chacun pousse.
  cle(R(2.5), corps(0, 0.3, { dos: 34, buste: 10, tete: -25, G: [-28, -42, 0, 12], D: [42, 2, 0, 10], bG: [82, 95, 12], bD: [80, 95, 12] }),
    corps(0, 1.1, { dos: 28, buste: 10, tete: -10, D: [22, -8, 0, 10], G: [-8, -28, 0, 10], bG: [78, 92, 14], bD: [78, 92, 14] })),
  cle(R(3.2), corps(0.02, 0.36, { dos: 32, buste: 10, tete: -25, G: [-26, -48, 5, 12], D: [50, -4, 0, 10], bG: [80, 95, 14], bD: [76, 92, 14] }),
    corps(0, 1.08, { dos: 28, buste: 10, tete: -10, D: [20, -8, 0, 10], G: [-8, -28, 0, 10], bG: [75, 90, 16], bD: [75, 90, 16] })),
  // Il baisse son niveau et passe la tête sous le bras, du côté de la jambe qu'il prend.
  cle(R(3.6), corps(0.08, 0.5, { dos: 20, buste: 10, tete: -15, tourne: 12, G: [-18, -60, 15, 25], D: [78, -22, 0, 8], bG: [75, 105, 18], bD: [50, 75, 10] }),
    corps(-0.03, 1.08, { dos: 30, buste: 12, tete: 0, D: [18, -6, 0, 10], G: [-8, -28, 0, 10], bG: [55, 70, 20], bD: [60, 80, 30] })),
  // Le pas : genou droit vers le sol, la jambe gauche loin derrière.
  cle(R(4.0), corps(0.15, 0.66, { dos: 12, buste: 10, tete: -10, tourne: 20, G: [-48, -70, 25, 32], D: [62, -80, 45, 6], bG: [60, 85, 20], bD: [40, 70, 5] }),
    corps(-0.07, 1.08, { dos: 34, buste: 14, tete: 5, D: [16, -6, 0, 10], G: [-8, -28, 0, 10], bG: [45, 60, 20], bD: [50, 70, 35] })),
  // La tête contre la hanche, les deux bras autour de la cuisse.
  cle(R(4.4), corps(0.17, 0.8, { dos: 10, buste: 10, tete: -10, tourne: -4, G: [62, -58, 25, 34], D: [38, -86, 50, 5], bG: [50, 85, 10], bD: [50, 85, 5] }),
    corps(-0.1, 1.1, { dos: 42, buste: 16, tete: 5, D: [16, -6, 0, 8], G: [-10, -28, 0, 10], bG: [30, 45, 15], bD: [35, 50, 25] })),
  // Un pied posé devant, il se redresse.
  cle(R(5.0), corps(0.16, 0.86, { dos: 20, buste: 14, tete: -20, tourne: -16, G: [100, 4, 0, 14], D: [25, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.15, { dos: 56, buste: 14, tete: -5, D: [18, -4, 0, 8], G: [-16, -32, 5, 10], bG: [15, 30, 10], bD: [15, 30, 15] })),
  cle(R(5.6), corps(0.16, 0.84, { dos: 36, buste: 14, tete: -25, tourne: -16, G: [72, -8, 0, 12], D: [38, -55, 30, 10], bG: [45, 90, 5], bD: [45, 90, 5] }),
    corps(-0.1, 1.15, { dos: 54, buste: 14, tete: -15, D: [30, -12, 10, 8], G: [-14, -34, 5, 10], bG: [10, 30, 10], bD: [15, 30, 15] })),
  // Debout, la cuisse serrée contre lui : l'autre ne tient plus que sur un pied.
  cle(R(6.0), corps(0.15, 0.78, { dos: 42, buste: 12, tete: -30, tourne: -16, G: [45, -8, 0, 12], D: [32, -22, 0, 12], bG: [45, 90, 5], bD: [45, 90, 5] }),
    corps(-0.1, 1.15, { dos: 42, buste: 14, tete: -15, D: [52, 8, 20, 6], G: [-4, -24, 0, 8], bG: [15, 40, 10], bD: [20, 40, 15] })),
  cle(R(6.4), corps(0.15, 0.76, { dos: 26, buste: 14, tete: -25, tourne: -14, G: [30, -6, 0, 12], D: [24, -16, 0, 14], bG: [45, 95, 5], bD: [45, 95, 5] }),
    corps(-0.1, 1.15, { dos: 24, buste: 14, tete: -10, D: [72, 18, 20, 6], G: [4, -14, 0, 8], bG: [25, 55, 10], bD: [25, 55, 15] })),
  // Il recule et glisse ses mains jusqu'à la cheville.
  cle(R(7.2), corps(0.12, 0.62, { dos: 52, buste: 14, tete: -30, tourne: -6, G: [-2, -32, 0, 14], D: [42, -8, 0, 12], bG: [25, 60, 5], bD: [40, 75, 5] }),
    corps(-0.08, 1.17, { dos: 10, buste: 10, tete: 0, D: [78, 48, 10, 4], G: [8, -6, 0, 8], bG: [40, 70, 10], bD: [40, 65, 15] })),
  cle(R(7.6), corps(0.08, 0.6, { dos: 28, buste: 12, tete: -20, tourne: 8, G: [10, -22, 0, 14], D: [34, -4, 0, 12], bG: [0, 45, 10], bD: [40, 80, 5] }),
    corps(-0.04, 1.19, { dos: -2, buste: 8, tete: 5, D: [84, 72, 0, 2], G: [10, 0, 0, 8], bG: [50, 75, 10], bD: [45, 70, 15] })),
  // Le pied calé sur sa hanche.
  cle(R(8.0), corps(0.04, 0.66, { dos: 4, buste: 6, tete: -5, tourne: 15, G: [8, -10, 0, 12], D: [14, -4, 0, 12], bG: [-20, 40, 15], bD: [25, 60, 5] }),
    corps(0, 1.18, { dos: -6, buste: 6, tete: 5, tourne: 8, D: [88, 80, -10, 2], G: [8, 0, 0, 8], bG: [40, 70, 10], bD: [45, 75, 10] })),
  cle(R(8.6), corps(0, 0.72, { dos: 2, buste: 6, tete: -5, tourne: 30, G: [12, -8, 0, 12], D: [16, -6, 0, 12], bG: [-25, 45, 15], bD: [35, 65, 5] }),
    corps(0.04, 1.14, { dos: -2, buste: 6, tete: 5, tourne: 25, D: [88, 78, -10, 4], G: [4, -4, 0, 8], bG: [50, 80, 10], bD: [55, 85, 10] })),
  // Il avance en tournant, poitrine contre poitrine.
  cle(R(9.0), corps(-0.06, 0.8, { dos: 4, buste: 6, tete: 0, tourne: 48, G: [12, -10, 0, 12], D: [18, -6, 0, 14], bG: [-20, 50, 15], bD: [60, 90, 5] }),
    corps(0.1, 1.1, { dos: 0, buste: 8, tete: 5, tourne: 42, D: [86, 70, -10, 18], G: [2, -6, 0, 8], bG: [65, 95, 10], bD: [65, 95, 10] })),
  // La jambe droite passe derrière la jambe d'appui de l'autre.
  cle(R(9.3), corps(-0.12, 0.82, { dos: 8, buste: 6, tete: 0, tourne: 70, G: [16, -12, 0, 14], D: [12, -6, 0, 30], bG: [-5, 60, 15], bD: [70, 100, 10] }),
    corps(0.12, 1.06, { dos: -4, buste: 8, tete: 5, tourne: 62, D: [88, 68, -10, 26], G: [0, -8, 0, 6], bG: [70, 105, 10], bD: [70, 105, 10] })),
  cle(R(9.6), corps(-0.15, 0.93, { dos: 14, buste: 8, tete: 0, tourne: 92, G: [20, -14, 0, 16], D: [14, -4, 0, 34], bG: [20, 80, 15], bD: [65, 95, 10] }),
    corps(0.14, 1.0, { dos: -14, buste: 8, tete: 8, tourne: 94, D: [92, 72, -10, 34], G: [10, -10, 0, 6], bG: [75, 110, 10], bD: [75, 110, 10] })),
  // La bascule.
  cle(R(9.8), corps(-0.13, 1.08, { dos: 26, buste: 12, tete: 0, tourne: 118, G: [24, -14, 0, 18], D: [20, -10, 0, 20], bG: [30, 80, 15], bD: [60, 90, 10] }),
    corps(0.12, 0.92, { y: 0.4, dos: -32, buste: 10, tete: 12, tourne: 128, D: [98, 74, -20, 26], G: [66, 12, 0, 8], bG: [80, 110, 10], bD: [80, 110, 10] })),
  cle(R(10.0), corps(-0.08, 1.14, { dos: 38, buste: 16, tete: 0, tourne: 132, G: [30, -16, 0, 20], D: [20, -14, 0, 16], bG: [25, 60, 15], bD: [45, 75, 10] }),
    corps(0.1, 0.87, { y: 0.23, dos: -58, buste: 8, tete: 18, tourne: 142, local: true, D: [62, 12, -20, 12], G: [52, 25, -10, 14], bG: [80, 30, 10], bD: [80, 30, 10] })),
  // Le dos au tapis, les jambes en l'air contre lui.
  cle(R(10.2), corps(-0.08, 1.17, { dos: 46, buste: 20, tete: -5, tourne: 138, G: [32, -16, 0, 20], D: [22, -16, 0, 16], bG: [20, 50, 10], bD: [30, 55, 10] }),
    corps(0.1, 0.85, { dos: -84, buste: 4, tete: 22, tourne: 148, local: true, D: [62, 12, -20, 12], G: [58, 25, -10, 16], bG: [70, 50, 20], bD: [70, 50, 20] })),
  cle(R(10.6), corps(-0.08, 1.18, { dos: 42, buste: 18, tete: -5, tourne: 140, G: [32, -16, 0, 20], D: [22, -16, 0, 16], bG: [20, 50, 8], bD: [20, 50, 8] }),
    corps(0.1, 0.85, { dos: -90, buste: 0, tete: 18, tourne: 150, local: true, D: [68, 15, -20, 10], G: [64, 25, -10, 14], bG: [55, 70, 25], bD: [55, 70, 25] })),
  cle(R(11.0), corps(-0.08, 1.18, { dos: 32, buste: 14, tete: 0, tourne: 140, G: [26, -16, 0, 18], D: [20, -14, 0, 16], bG: [20, 50, 8], bD: [20, 50, 8] }),
    corps(0.1, 0.85, { dos: -90, buste: 0, tete: 15, tourne: 150, local: true, D: [74, 12, -20, 10], G: [70, 22, -10, 12], bG: [45, 90, 25], bD: [45, 90, 25] })),
  // Il se redresse : c'est gagné.
  cle(R(11.6), corps(-0.08, 1.18, { dos: 18, buste: 12, tete: 5, tourne: 140, G: [18, -12, 0, 16], D: [16, -12, 0, 14], bG: [25, 55, 8], bD: [25, 55, 8] }),
    corps(0.1, 0.85, { dos: -90, buste: 0, tete: 15, tourne: 150, local: true, D: [78, 10, -20, 10], G: [75, 20, -10, 12], bG: [40, 100, 25], bD: [40, 100, 25] })),
];

/** Les instants où écrire une pose, après `pris` : chaque appui qui commence ou finit, le milieu des pas et des sauts, chaque geste du tronc. */
function instantsVie(vies: readonly Vie[], pris: readonly number[]): number[] {
  const debut = pris[0], fin = pris[pris.length - 1], ts = [...pris], appuis = vies.flatMap((v) => (v.pieds ? [v.pieds.Gauche, v.pieds.Droit] : []));
  const forts = appuis.flatMap((l) => l.flatMap((a) => [a.de, a.a])).concat(vies.flatMap((v) => (v.sauts ?? []).flatMap(([de, a]) => [de, (de + a) / 2, a])));
  const milieux = appuis.flatMap((l) => l.slice(1).map((a, i) => (l[i].a + a.de) / 2)), doux = vies.flatMap((v) => [...(v.tronc ?? v.plus ?? []), ...(v.bassin ?? [])].map((l) => l[0]));
  for (const [liste, ecart] of [[forts, 0.035], [milieux, 0.05], [doux, 0.06]] as const) for (const t of [...liste].sort((x, y) => x - y)) if (t > debut && t < fin && ts.every((p) => Math.abs(p - t) > ecart)) ts.push(rond(t));
  return ts.sort((x, y) => x - y);
}
// [seconde, x, z, hauteur] ; [seconde, dos, buste, tourneBuste, inclineBuste, tete, tourneTete, inclineTete]
const vieA: Vie = {
  bassin: [
    [0, 0, 0.1, 0.508], [0.08, 0.03, 0.12, 0.5], [0.17, 0, 0.2, 0.487], [0.23, -0.035, 0.24, 0.483], [0.32, -0.01, 0.305, 0.478], [0.45, 0, 0.335, 0.478], [0.55, 0.03, 0.355, 0.47],
    [0.64, 0.065, 0.385, 0.43], [0.8, 0.075, 0.49, 0.385], [0.9, 0.11, 0.56, 0.345], [1.02, 0.145, 0.665, 0.29], [1.15, 0.165, 0.755, 0.28], [1.3, 0.17, 0.845, 0.275], [1.45, 0.165, 0.875, 0.28],
    [1.6, 0.165, 0.86, 0.285], [1.75, 0.162, 0.845, 0.29], [1.9, 0.17, 0.89, 0.31], [2.0, 0.19, 0.925, 0.345], [2.12, 0.2, 0.93, 0.39], [2.28, 0.18, 0.925, 0.44], [2.45, 0.145, 0.915, 0.475],
    [2.6, 0.11, 0.9, 0.485], [2.68, 0.085, 0.875, 0.48], [2.85, 0.095, 0.735, 0.47], [3.0, 0.12, 0.66, 0.475], [3.12, 0.14, 0.625, 0.49], [3.25, 0.1, 0.62, 0.5], [3.38, 0.03, 0.665, 0.515], [3.5, 0.04, 0.69, 0.53],
    [3.62, 0.07, 0.7, 0.525], [3.72, 0.03, 0.72, 0.52], [3.86, -0.045, 0.785, 0.525], [3.95, -0.055, 0.8, 0.52], [4.05, -0.05, 0.795, 0.525], [4.13, -0.045, 0.785, 0.52], [4.22, -0.075, 0.805, 0.515], [4.35, -0.135, 0.855, 0.52],
    [4.45, -0.145, 0.86, 0.515], [4.56, -0.172, 0.865, 0.515], [4.68, -0.18, 0.925, 0.51], [4.8, -0.115, 1.07, 0.51], [5.0, -0.08, 1.14, 0.505], [5.2, -0.08, 1.175, 0.485], [5.3, -0.08, 1.18, 0.478], [5.6, -0.08, 1.18, 0.5], [6.1, -0.08, 1.18, 0.527],
  ],
  tronc: [
    [0, 18, 12, 0, 0, -10, 0, 0], [0.17, 28, 14, -6, -3, -22, 0, 0], [0.3, 34, 12, 6, 3, -26, 0, 0], [0.45, 33, 16, -5, -3, -28, 0, 0], [0.6, 32, 16, -8, -4, -26, 4, 0], [0.75, 26, 14, -4, 2, -22, 0, 0],
    [0.9, 20, 14, 4, 4, -20, 0, 0], [1.02, 20, 18, 10, 4, -22, 0, 0], [1.15, 24, 24, 14, 5, -24, -4, 3], [1.3, 36, 30, 16, 8, -26, -8, 6], [1.42, 28, 34, 12, 9, -22, -8, 6], [1.6, 34, 26, 16, 8, -26, -8, 6],
    [1.75, 30, 30, 10, 8, -24, -6, 6], [1.9, 38, 22, 16, 6, -26, -6, 6], [2.05, 42, 14, 14, 4, -28, -4, 4], [2.2, 38, 6, 10, 4, -28, 0, 4], [2.4, 32, 0, 8, 6, -24, 0, 4], [2.6, 23, -3, 6, 6, -18, 0, 4],
    [2.72, 20, 4, 0, 2, -14, 0, 0], [2.85, 38, 16, 4, 0, -22, 0, 0], [3.0, 50, 20, 6, -4, -28, 0, 0], [3.15, 42, 18, 8, -5, -26, 0, 0], [3.3, 26, 12, 10, 2, -18, 0, 0], [3.5, 8, 6, 14, 3, -6, -4, 0],
    [3.62, 6, 8, 14, -5, -6, -4, 0], [3.75, 10, 10, 10, 0, -6, 0, 0], [3.88, 8, 8, 16, 5, -4, 0, 0], [4.08, 12, 12, 10, -5, -4, 0, 0], [4.35, 13, 12, 18, 5, -4, 0, 0], [4.56, 14, 13, 14, -5, -4, 0, 0],
    [4.72, 22, 18, 10, 0, -4, 0, 0], [4.85, 28, 20, 6, 3, -4, 0, 0], [5.0, 36, 20, 2, 2, -4, 0, 0], [5.2, 44, 24, 0, 0, -6, 0, 0], [5.3, 47, 27, 0, 0, -8, 0, 0], [5.5, 42, 20, -3, -1, -6, 0, 0], [5.75, 33, 13, -4, 2, 0, 0, 0], [5.95, 22, 10, 0, 1, 4, 0, 0], [6.1, 18, 12, 0, 0, 5, 0, 0],
  ],
  pieds: {
    Gauche: [pose(0, 0.18, 0.12, -0.04, 7), pose(0.32, 0.98, 0.145, 0.07, 6), pose(1.42, 2.68, 0.22, 1.04, -4, { passe: 0.07, leve: 0.07 }), pose(2.98, 3.38, 0.25, 0.56, 4), pose(3.54, 3.86, 0.17, 0.62, 24), pose(4.04, 4.36, 0.045, 0.695, 52), pose(4.54, 4.8, -0.14, 0.775, 95), pose(4.98, 9, -0.203, 1.07, 148)],
    Droit: [pose(0, 0.04, -0.12, 0.24, -6), pose(0.16, 0.62, -0.12, 0.425, -6), pose(0.8, 0.92, 0.04, 0.61, 4), { de: 1.02, a: 1.3, x: 0.1, z: 0.8, cap: 9, genou: true, glisse: [0.02, 0.1] }, { de: 1.3, a: 1.95, x: 0.12, z: 0.9, cap: 5, genou: true },
      pose(2.28, 3.1, 0.05, 0.82, -18), pose(3.26, 3.62, -0.07, 0.745, 10), pose(3.8, 4.13, -0.15, 0.93, 34), pose(4.33, 4.58, -0.2, 1.08, 66), pose(4.78, 9, 0.028, 1.285, 128)],
  },
  // La main droite lâche la cheville et remonte, le coude plié, contre la poitrine de l'autre.
  bras: { Droit: [[3.85, 48, 78, 5], [4.0, 50, 100, -8], [4.12, 52, 150, -30], [4.28, 53, 192, -42], [4.45, 55, 202, -47], [4.6, 57, 204, -48], [4.7, 46, 178, -49], [4.8, 33, 135, -48], [4.9, 28, 90, -38], [5.0, 40, 72, 0]] },
};
const vieD: Vie = {
  bassin: [
    [0, 0, 1.3, 0.515], [0.06, -0.03, 1.285, 0.515], [0.16, 0, 1.215, 0.515], [0.22, 0.03, 1.165, 0.52], [0.34, -0.005, 1.1, 0.525], [0.5, 0, 1.085, 0.525], [0.65, 0, 1.075, 0.525], [0.78, -0.05, 1.085, 0.52], [0.9, -0.05, 1.085, 0.52],
    [1.02, -0.04, 1.105, 0.515], [1.15, -0.075, 1.14, 0.51], [1.3, -0.1, 1.15, 0.5], [1.45, -0.105, 1.185, 0.495], [1.7, -0.1, 1.17, 0.5], [1.95, -0.11, 1.165, 0.505], [2.1, -0.125, 1.18, 0.505], [2.25, -0.13, 1.2, 0.51], [2.36, -0.13, 1.2, 0.51],
    [2.6, -0.11, 1.17, 0.51], [2.74, -0.105, 1.165, 0.525], [2.84, -0.1, 1.155, 0.51], [3.08, -0.08, 1.125, 0.51], [3.2, -0.07, 1.14, 0.525], [3.3, -0.065, 1.155, 0.51], [3.54, -0.01, 1.175, 0.51], [3.66, 0.02, 1.165, 0.525], [3.74, 0.03, 1.16, 0.512],
    [3.96, 0.075, 1.135, 0.51], [4.03, 0.085, 1.125, 0.52], [4.1, 0.09, 1.115, 0.512], [4.32, 0.12, 1.07, 0.51], [4.4, 0.13, 1.05, 0.512], [4.5, 0.14, 1.01, 0.515], [4.6, 0.14, 0.97, 0.51], [4.7, 0.135, 0.935, 0.49], [4.8, 0.12, 0.92, 0.45], [5.0, 0.1, 0.87, 0.3], [5.2, 0.1, 0.85, 0.08], [6.1, 0.1, 0.85, 0.07],
  ],
  tronc: [
    [0, 18, 12, 0, 0, -8, 0, 0], [0.16, 22, 12, 6, 2, -10, 0, 0], [0.3, 28, 10, -6, -3, -12, 0, 0], [0.45, 27, 14, 5, 3, -10, 0, 0], [0.6, 28, 12, -3, 0, -8, 0, 0], [0.78, 29, 12, -6, -4, -2, 0, 0], [0.9, 31, 13, -6, -4, 0, 0, 0],
    [1.05, 38, 16, 4, 2, 5, 0, 0], [1.2, 48, 18, 10, 4, 0, 0, 0], [1.3, 54, 22, 12, 6, -5, 0, 0], [1.45, 62, 18, 10, 8, -10, 0, 0], [1.6, 58, 22, 14, 8, -8, 0, 0], [1.8, 62, 16, 6, 6, -10, 0, 0], [1.95, 58, 20, 12, 8, -10, 0, 0],
    [2.1, 52, 18, 10, 2, -12, 0, 0], [2.25, 44, 14, 6, -4, -14, 0, 0], [2.45, 32, 12, -4, -8, -12, 0, 0], [2.6, 22, 12, -8, -4, -10, 0, 4], [2.75, 18, 10, 4, -10, -8, 0, 4], [2.9, 20, 16, 10, -4, -6, 0, 0], [3.08, 14, 14, -6, -10, -2, 0, 4],
    [3.25, 4, 8, -10, -14, 2, 0, 6], [3.42, 2, 4, 6, -6, 4, 0, 0], [3.54, 2, 10, 10, -10, 2, 0, 4], [3.7, -2, 6, -8, -14, 4, 4, 6], [3.85, 2, 8, -16, -6, 4, 6, 0], [4.0, 4, 12, -12, -12, 2, 4, 6], [4.15, 0, 8, -20, -6, 5, 8, 0],
    [4.3, 0, 12, -14, -12, 5, 6, 5], [4.45, -4, 8, -22, -6, 6, 10, 0], [4.6, -12, 10, -24, -8, 8, 12, 0], [4.72, -22, 14, -18, -4, 14, 8, 0], [4.85, -36, 22, -8, 6, 20, 4, 0], [5.0, -58, 22, 4, 10, 26, 0, 0], [5.1, -72, 14, 6, 8, 26, 0, 0],
    [5.2, -84, 5, 3, 4, 16, 0, 0], [5.3, -87, 9, 0, 2, 22, 0, 0], [5.45, -89, 3, -4, -2, 12, 0, 0], [5.6, -90, 0, 6, 3, 18, 6, 0], [5.8, -90, 2, 8, 4, 20, 8, 0], [6.1, -90, 0, 0, 0, 15, 0, 0],
  ],
  pieds: {
    Gauche: [pose(0, 0.16, -0.12, 1.45, 186), pose(0.32, 1.04, -0.125, 1.235, 184), pose(1.22, 2.36, -0.21, 1.34, 184), ...([[2.6, 2.84, -0.14, 1.205, 183], [3.08, 3.3, -0.125, 1.15, 183], [3.54, 3.74, -0.075, 1.195, 192], [3.96, 4.1, 0.01, 1.18, 216], [4.32, 4.4, 0.078, 1.125, 243], [4.6, 4.6, 0.14, 1.05, 272]] as const).map(([de, a, x, z, cap]) => pose(de, a, x, z, cap, { leve: de > 4.5 ? 0.12 : 0.19 }))],
    Droit: [pose(0, 0.06, 0.12, 1.2, 175), pose(0.2, 0.78, 0.115, 1.075, 175), pose(0.94, 2.06, 0.01, 1.12, 177)],
  },
  sauts: [[2.36, 2.6, 0.03], [2.84, 3.08, 0.035], [3.3, 3.54, 0.035], [3.74, 3.96, 0.035], [4.1, 4.32, 0.03], [4.4, 4.6, 0.03]],
  tenue: { cote: 'Droite', de: [[2.4, 0, 0], [2.6, -6, 6], [2.7, -8, 8], [2.85, -7, 8], [3.0, -6, 7], [3.2, -8, 4], [3.35, -14, 2], [3.5, -14, 3], [3.7, -10, 0], [3.82, -13, 0], [4.0, 18, 0], [4.12, 21, 0], [4.22, 17, 0], [4.36, 9, 0], [4.6, 7, 0], [4.75, 5, 0], [4.9, 26, 0], [5.0, 16, 0], [5.1, 8, 0], [5.2, 2, 0], [5.3, 0, 0]] },
  // Sur un pied, le bras libre cherche l'équilibre.
  bras: {
    Gauche: [[2.9, 40, 70, 20], [3.1, 15, 35, 65], [3.28, -5, 25, 80], [3.45, 20, 50, 60], [3.6, 5, 40, 78], [3.8, 40, 75, 45], [4.0, 60, 90, 20]],
    Droit: [[2.9, 40, 65, 15], [3.1, 45, 65, 20], [3.28, 55, 80, 15], [3.45, 50, 70, 20], [3.6, 60, 85, 12], [3.8, 60, 90, 10], [4.0, 65, 95, 10]],
  },
};
const reussie = vivre(releve, { attaquant: vieA, defenseur: vieD }, instantsVie([vieA, vieD], [0, R(10.2), R(11.6)]));

/** Un relevé dont seul le tronc vit (les finitions : simple-jambe-finitions.ts) : ce qui s'ajoute à celui de l'attaquant, puis du défenseur. */
export const troncVivant = (cles: PoseVideo[], attaquant: number[][], defenseur: number[][]): PoseVideo[] =>
  vivre(cles, { attaquant: { plus: attaquant }, defenseur: { plus: defenseur } }, instantsVie([{ plus: attaquant }, { plus: defenseur }], cles.map((p) => p.t)));

/** La suite d'une autre version, qui quitte la réussie à la branche : son relevé, plus sa vie (avant `fin` ; après, le relevé tel quel). */
function suite(cles: PoseVideo[], attaquant: Vie, defenseur: Vie, fin = 99): PoseVideo[] {
  const avant = [reussie.filter((p) => p.t <= R(4.4) + 1e-9).at(-1)!, ...cles.filter((p) => p.t < fin)];
  return [...vivre(avant, { attaquant, defenseur }, instantsVie([attaquant, defenseur], avant.map((p) => p.t))).slice(1), ...cles.filter((p) => p.t >= fin)];
}
/** Au départ des autres versions, les pieds finissent le pas de la réussie, le genou droit au tapis jusqu'à `a` (secondes). */
const memeAppui = (gauche: number, genou: number): Vie['pieds'] => ({
  Gauche: [vieA.pieds!.Gauche[1], { ...vieA.pieds!.Gauche[2], a: gauche, z: 1.02 }],
  Droit: [{ de: 1.3, a: genou, x: 0.12, z: 0.89, cap: 5, genou: true }],
});

/** Un corps de la double jambe repris plus loin sur la ligne d'attaque. */
const decale = (c: CorpsCle, dz: number): CorpsCle => ({ ...c, bassin: [c.bassin[0], rond(c.bassin[1] + dz)] });
/** La pose `i` d'une version de la double jambe, décalée. */
const deDJ = (v: keyof typeof DJ, i: number, t: number, dzA: number, dzD = dzA): PoseVideo => cle(t, decale(DJ[v][i].attaquant, dzA), decale(DJ[v][i].defenseur, dzD));

// Écrasée : il garde la jambe, le défenseur jette l'autre en arrière et pèse sur lui, le couche, puis passe dans son dos.
const releveEcrasee: PoseVideo[] = [
  cle(E(5.0), corps(0.16, 0.84, { dos: 30, buste: 14, tete: -5, tourne: -16, G: [90, 2, 0, 14], D: [15, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.15, { dos: 48, buste: 14, tete: -10, D: [26, -12, 10, 8], G: [-20, -32, 5, 12], bG: [15, 40, 10], bD: [15, 40, 15] })),
  cle(E(5.5), corps(0.15, 0.82, { dos: 36, buste: 14, tete: -5, tourne: -18, G: [86, 0, 0, 14], D: [10, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.18, { dos: 60, buste: 8, tete: -20, D: [8, -42, 30, 8], G: [-44, -50, 10, 12], bG: [10, 40, 10], bD: [10, 40, 15] })),
  cle(E(6.6), corps(0.15, 0.79, { dos: 44, buste: 14, tete: 0, tourne: -18, G: [80, -5, 0, 14], D: [8, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.18, { dos: 66, buste: 6, tete: -20, D: [-5, -50, 30, 10], G: [-50, -56, 15, 12], bG: [10, 40, 10], bD: [10, 40, 15] })),
  cle(E(7.0), corps(0.11, 0.72, { dos: 72, buste: 12, tete: 0, tourne: -10, G: [35, -70, 40, 14], D: [10, -86, 50, 8], bG: [45, 60, 10], bD: [45, 60, 10] }),
    corps(-0.08, 1.2, { dos: 72, buste: 5, tete: -15, D: [-35, -55, 30, 12], G: [-50, -58, 25, 14], bG: [15, 50, 12], bD: [15, 50, 15] })),
  cle(E(7.4), corps(0.08, 0.68, { dos: 86, buste: 10, tete: -5, G: [8, -85, 50, 12], D: [10, -85, 50, 12], bG: [30, 35, 10], bD: [30, 35, 10] }),
    corps(-0.08, 1.22, { y: 0.42, dos: 76, buste: 5, tete: -15, D: [-48, -60, 30, 14], G: [-46, -58, 30, 14], bG: [15, 55, 15], bD: [15, 55, 15] })),
  // Le tour, comme dans la double jambe, mais par devant (côté caméra) : il passe dans son dos et se redresse.
  ...([[2, 7.9], [3, 8.2], [4, 8.5]] as const).map(([i, v]) => autreCote(deDJ('ecrasee', i, E(v), 0.06))),
  cle(E(8.8), autreCote(deDJ('ecrasee', 5, 0, 0.06)).attaquant, corps(0.22, 0.46, { dos: 44, buste: 18, tete: 0, tourne: 160, G: [5, -85, 50, 12], D: [5, -85, 50, 12], bG: [30, 60, 12], bD: [30, 60, 12] })),
  cle(E(9.2), autreCote(deDJ('ecrasee', 6, 0, 0.06)).attaquant, corps(0.2, 0.4, { dos: 24, buste: 14, tete: 5, tourne: 166, G: [5, -85, 50, 12], D: [5, -85, 50, 12], bG: [35, 60, 12], bD: [35, 60, 12] })),
];
// Il tire vers lui, de l'épaule gauche puis de la droite ; l'autre pèse de tout le buste, d'un côté puis de l'autre.
const ecrasee = suite(releveEcrasee, {
  plus: [[1.3, 0, 0, 0, 0, 0, 0, 0], [1.5, 4, 8, 3, 2, -4, 0, 0], [1.7, 6, 14, 8, 5, -4, -4, 3], [1.88, 2, 7, 14, 7, 0, -6, 4], [2.06, 4, 14, 4, 2, -6, 0, 2], [2.3, -2, 4, 14, 7, 2, -6, 4], [2.48, 3, 14, 2, 2, -6, 0, 2], [2.65, 0, 9, -2, -2, -2, 0, 0],
    [2.95, 0, 4, -8, -5, -6, 4, 0], [3.25, 0, 10, 5, 3, 8, 0, 0], [3.42, 0, 3, 0, 0, -4, 0, 0], [3.85, 0, 7, -7, -4, 4, 4, 0], [4.2, 0, 2, 6, 3, -8, -4, 0], [4.45, 0, 6, -4, -2, -2, 3, 0], [4.8, 0, 0, 0, 0, 0, 0, 0]],
  pieds: memeAppui(2.6, 2.6),
}, {
  plus: [[1.3, 0, 0, 0, 0, 0, 0, 0], [1.5, 6, 4, -4, 2, 0, 0, 0], [1.7, 9, 6, 4, 6, -4, 0, 0], [1.88, 4, 10, 12, 3, -6, 0, 0], [2.06, 6, 5, 2, -5, 0, 0, 0], [2.3, 0, 14, -10, -4, -8, 0, 0], [2.48, 3, 6, 4, 4, 0, 0, 0], [2.65, -2, 3, 4, 2, -4, 0, 0],
    [2.95, 0, 5, -6, -3, 0, 0, 0], [3.25, 0, 14, 4, 2, 4, 0, 0], [3.42, 0, 5, 12, 5, -4, 0, 0], [3.85, 0, 8, 14, -5, 4, 6, 0], [4.2, 0, 3, -8, 5, -4, -4, 0], [4.45, 0, 6, 6, 3, 0, 0, 0], [4.62, 0, 2, -4, -2, -3, 0, 0], [4.8, 0, 0, 0, 0, 0, 0, 0]],
});

// Bloquée : il arrache sa jambe vers l'arrière et l'écrase de la poitrine ; l'autre lâche, les deux reviennent en garde.
const releveBloquee: PoseVideo[] = [
  cle(B(3.5), corps(0.16, 0.82, { dos: 12, buste: 12, tete: -10, tourne: -16, G: [88, 0, 0, 16], D: [20, -86, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.13, { dos: 52, buste: 14, tete: 0, D: [10, -12, 0, 8], G: [-18, -32, 5, 12], bG: [15, 35, 12], bD: [20, 40, 18] })),
  cle(B(3.8), corps(0.15, 0.82, { dos: 30, buste: 16, tete: -10, tourne: -18, G: [86, 0, 0, 16], D: [15, -86, 50, 5], bG: [55, 85, 8], bD: [55, 85, 8] }),
    corps(-0.1, 1.22, { dos: 60, buste: 8, tete: -10, D: [-42, -52, 20, 12], G: [-22, -40, 10, 12], bG: [10, 40, 12], bD: [15, 45, 18] })),
  cle(B(4.1), corps(0.16, 0.74, { dos: 62, buste: 16, tete: -5, G: [72, -10, 0, 16], D: [10, -86, 50, 8], bG: [55, 70, 10], bD: [55, 70, 10] }),
    corps(-0.08, 1.26, { y: 0.42, dos: 68, buste: 5, tete: -15, D: [-52, -60, 25, 14], G: [-36, -56, 25, 14], bG: [15, 50, 15], bD: [15, 50, 18] })),
  cle(B(4.4), corps(0.1, 0.66, { dos: 88, buste: 12, tete: 0, G: [20, -75, 45, 14], D: [10, -85, 50, 12], bG: [45, 65, 10], bD: [45, 65, 10] }),
    corps(-0.06, 1.27, { y: 0.35, dos: 76, buste: 6, tete: -5, D: [-60, -68, 30, 14], G: [-50, -66, 30, 16], bG: [10, 55, 15], bD: [10, 55, 15] })),
  deDJ('bloquee', 2, B(5.0), 0.06), deDJ('bloquee', 3, B(5.8), 0.06), 
  cle(B(6.2), corps(0.03, 0.48, { dos: 74, buste: 14, tete: -30, G: [52, -34, 20, 14], D: [30, -80, 50, 12], bG: [35, 45, 10], bD: [35, 45, 10] }),
    corps(-0.02, 1.3, { dos: 48, buste: 12, tete: -20, D: [10, -85, 50, 12], G: [30, -80, 45, 12], bG: [25, 45, 10], bD: [25, 45, 10] })),
  cle(B(6.6), corps(0, 0.3, { dos: 48, buste: 18, tete: -30, G: [66, -42, 25, 12], D: [78, -10, 0, 12], bG: [45, 65, 10], bD: [45, 65, 10] }),
    corps(0, 1.35, { dos: 46, buste: 14, tete: -30, D: [62, -14, 0, 12], G: [36, -46, 20, 12], bG: [30, 60, 10], bD: [30, 60, 10] })),
  deDJ('bloquee', 6, B(7.2), 0),
];

// Il s'accroche, l'épaule contre la cuisse, puis cède sous la poitrine de l'autre, qui jette ses hanches en arrière d'un coup de buste.
const bloquee = suite(releveBloquee, {
  plus: [[1.3, 0, 0, 0, 0, 0, 0, 0], [1.42, 10, 8, 2, 1, -6, -4, 3], [1.53, 20, 14, 12, 6, -14, -6, 5], [1.65, 16, 8, 16, 7, -12, -6, 5], [1.75, 8, 10, 8, 4, -8, -2, 2], [1.98, 0, 8, -8, -5, 4, 4, 0], [2.08, 0, 12, -4, -3, 6, 0, 0], [2.3, 0, 2, 4, 2, -6, 0, 0],
    [2.55, 0, 8, 7, 4, 4, -4, 0], [2.72, 0, 2, -5, -3, -4, 4, 0], [2.9, 0, 5, -8, -4, 0, 4, 0], [3.2, 0, 6, 6, 4, 0, -3, 0], [3.5, 0, 2, -7, -4, 0, 3, 0], [3.8, 0, 3, 4, 2, 0, 0, 0], [4.11, 0, 0, 0, 0, 0, 0, 0]],
  pieds: memeAppui(1.86, 1.8),
}, {
  plus: [[1.3, 0, 0, 0, 0, 0, 0, 0], [1.42, 4, 4, 4, 3, 0, 0, 0], [1.53, 2, 8, 12, 5, 0, 0, 0], [1.65, 6, 4, 16, 6, -6, 0, 0], [1.75, 2, 10, 10, 3, -6, 0, 0], [1.98, 0, 10, -4, -3, 6, 0, 0], [2.08, 0, 16, -8, -4, 10, 0, 0], [2.3, 0, 4, -4, 0, -4, 0, 0],
    [2.55, 0, 11, 8, 4, 4, -4, 0], [2.72, 0, 3, 3, -3, -4, 0, 0], [2.9, 0, 6, -8, -4, 0, 4, 0], [3.2, 0, 3, 7, 4, 0, -4, 0], [3.5, 0, 5, -7, -4, 0, 3, 0], [3.8, 0, 2, 4, 2, 0, 0, 0], [4.11, 0, 0, 0, 0, 0, 0, 0]],
});

const TOUR = rond(2 * Math.PI);
/**
 * La fin de la contrée : le porté et la chute de la double jambe, rôles échangés (le défenseur porte l'attaquant), dans
 * un miroir placé entre eux. Le défenseur a déjà fait un tour complet (la roue).
 */
const porte = (i: number, t: number, milieu: number): PoseVideo => {
  const { attaquant: a, defenseur: d } = DJ.reussie[i];
  return cle(t, miroir(d, [d.bassin[0], milieu - d.bassin[1]]), miroir(a, [a.bassin[0], milieu - a.bassin[1]], TOUR));
};

/** Le porté, plus bas de `dy` : le défenseur a les jambes pliées (`vu`). */
const plusBas = (p: PoseVideo, dy: number, vu: Parameters<typeof corps>[2]): PoseVideo => ({ ...p, attaquant: { ...p.attaquant, y: rond((p.attaquant.y ?? 0) - dy) }, defenseur: corps(p.defenseur.bassin[0], p.defenseur.bassin[1], { ...vu, tourne: 360 }) });

// Contrée : debout sur un pied, il se dégage d'une roue, revient sous l'attaquant, le soulève et le projette.
const releveContree: PoseVideo[] = [
  cle(K(4.1), corps(0.16, 0.82, { dos: 30, buste: 14, tete: -5, tourne: -16, G: [86, 0, 0, 14], D: [12, -84, 50, 5], bG: [50, 90, 5], bD: [50, 90, 5] }),
    corps(-0.1, 1.15, { dos: 52, buste: 14, tete: -10, D: [30, -20, 15, 8], G: [-36, -44, 5, 12], bG: [10, 35, 10], bD: [10, 35, 15] })),
  cle(K(4.5), corps(0.14, 0.76, { dos: 50, buste: 14, tete: -20, tourne: -14, G: [60, -8, 0, 12], D: [12, -42, 15, 14], bG: [45, 85, 5], bD: [45, 85, 5] }),
    corps(-0.1, 1.16, { dos: 32, buste: 12, tete: -5, D: [42, -5, 20, 6], G: [-8, -30, 5, 10], bG: [20, 45, 10], bD: [20, 45, 15] })),
  cle(K(4.9), corps(0.1, 0.66, { dos: 62, buste: 14, tete: -25, tourne: -6, G: [32, -6, 0, 12], D: [12, -18, 0, 14], bG: [35, 65, 5], bD: [35, 65, 5] }),
    corps(-0.08, 1.16, { dos: 10, buste: 12, tete: 0, D: [66, 25, 15, 4], G: [0, -18, 0, 8], bG: [35, 65, 10], bD: [35, 65, 15] })),
  // Il tient la jambe à la cheville, l'autre sautille.
  cle(K(5.3), corps(0.06, 0.6, { dos: 44, buste: 12, tete: -25, G: [28, -8, 0, 12], D: [18, -14, 0, 14], bG: [35, 70, 5], bD: [35, 70, 5] }),
    corps(-0.04, 1.2, { dos: 2, buste: 10, tete: 5, D: [86, 68, 0, 2], G: [6, -12, 0, 8], bG: [50, 80, 10], bD: [50, 80, 10] })),
  cle(K(5.6), corps(0.02, 0.58, { dos: 26, buste: 10, tete: -15, G: [28, -10, 0, 12], D: [20, -14, 0, 14], bG: [40, 80, 5], bD: [40, 80, 5] }),
    corps(0, 1.18, { dos: 0, buste: 4, tete: 5, tourne: 32, D: [88, 78, 0, 32], G: [10, -20, 5, 8], bG: [20, 70, 15], bD: [60, 90, 15] })),
  // Il pivote : la jambe tenue s'ouvre sur le côté, puis part derrière lui, la poitrine vers le sol.
  cle(K(5.7), corps(0.02, 0.63, { dos: 30, buste: 10, tete: -12, G: [27, -10, 0, 12], D: [20, -14, 0, 14], bG: [42, 80, 5], bD: [42, 80, 5] }),
    corps(0, 1.18, { dos: 14, buste: 4, tete: 2, tourne: 82, D: [6, 4, 10, 84], G: [10, -24, 8, 8], bG: [20, 60, 20], bD: [55, 80, 20] })),
  cle(K(5.8), corps(0, 0.61, { dos: 18, buste: 10, tete: -10, G: [26, -10, 0, 12], D: [20, -14, 0, 14], bG: [45, 80, 5], bD: [45, 80, 5] }),
    corps(0, 1.18, { dos: 42, buste: 5, tete: 0, tourne: 125, D: [-84, -90, 20, 52], G: [10, -30, 10, 8], bG: [20, 50, 20], bD: [50, 70, 20] })),
  cle(K(6.0), corps(0, 0.6, { dos: 10, buste: 8, tete: -5, G: [24, -10, 0, 12], D: [18, -14, 0, 14], bG: [50, 85, 5], bD: [50, 85, 5] }),
    corps(0, 1.25, { y: 0.52, dos: 92, buste: 8, tete: -10, tourne: 175, D: [-88, -92, 30, 8], G: [-42, -55, 30, 8], bG: [40, 50, 10], bD: [40, 50, 10] })),
  // La roue, en appui sur les mains.
  cle(K(6.2), corps(0, 0.58, { dos: 4, buste: 8, tete: -5, G: [20, -10, 0, 12], D: [16, -14, 0, 14], bG: [60, 90, 8], bD: [60, 90, 8] }),
    corps(0, 1.34, { y: 0.55, dos: 152, buste: 5, tete: -10, tourne: 215, local: true, D: [50, 10, -40, 12], G: [-10, 10, -40, 12], bG: [170, 5, 15], bD: [170, 5, 15] })),
  cle(K(6.4), corps(0, 0.59, { dos: 4, buste: 6, tete: 0, G: [20, -12, 0, 12], D: [16, -14, 0, 14], bG: [90, 105, 15], bD: [80, 95, 15] }),
    corps(0, 1.42, { y: 0.55, dos: 158, buste: 12, tete: -10, tourne: 310, local: true, D: [85, 30, -20, 12], G: [25, 15, -40, 12], bG: [170, 5, 15], bD: [170, 5, 15] })),
  cle(K(6.6), corps(0.01, 0.62, { dos: 10, buste: 8, tete: 5, G: [24, -12, 0, 12], D: [20, -14, 0, 14], bG: [95, 105, 15], bD: [85, 100, 15] }),
    corps(0.01, 1.5, { y: 0.46, dos: 104, buste: 10, tete: -20, tourne: 355, D: [28, -22, 0, 12], G: [-25, -65, 30, 14], bG: [15, 20, 15], bD: [15, 20, 15] })),
  // De retour sur ses pieds, il plonge sous les bras.
  cle(K(6.8), corps(0.02, 0.64, { dos: 14, buste: 10, tete: 5, G: [30, -12, 0, 12], D: [25, -16, 0, 14], bG: [85, 100, 15], bD: [80, 95, 15] }),
    corps(0.03, 1.46, { dos: 66, buste: 10, tete: -35, tourne: 360, D: [72, -12, 0, 12], G: [58, -42, 20, 12], bG: [35, 60, 12], bD: [35, 60, 12] })),
  cle(K(7.0), corps(0.01, 0.67, { dos: 16, buste: 12, tete: 5, G: [36, -14, 0, 12], D: [30, -18, 0, 14], bG: [80, 95, 18], bD: [78, 92, 18] }),
    corps(0.06, 1.36, { dos: 58, buste: 10, tete: -35, tourne: 360, D: [38, -52, 25, 12], G: [84, 4, 0, 12], bG: [50, 70, 12], bD: [50, 70, 12] })),
  cle(K(7.2), corps(-0.04, 0.72, { dos: 24, buste: 16, tete: 5, G: [40, -14, 0, 14], D: [34, -18, 0, 16], bG: [60, 70, 20], bD: [60, 70, 20] }),
    corps(0.12, 1.18, { dos: 46, buste: 10, tete: -25, tourne: 360, D: [22, -62, 30, 12], G: [86, 4, 0, 12], bG: [55, 80, 12], bD: [55, 80, 12] })),
  cle(K(7.4), corps(-0.09, 0.78, { dos: 44, buste: 18, tete: 0, G: [26, -12, 0, 12], D: [22, -14, 0, 14], bG: [30, 40, 15], bD: [30, 40, 15] }),
    corps(0.14, 1.06, { dos: 30, buste: 10, tete: -25, tourne: 360, D: [62, -36, 15, 12], G: [82, -4, 0, 14], bG: [50, 85, 8], bD: [50, 85, 8] })),
  porte(7, K(7.6), 1.86), 
  // Moins haut que dans la double jambe : il reste sur ses jambes pliées et plonge vers l'avant.
  plusBas(porte(8, K(7.9), 1.8), 0.1, { dos: 14, buste: 6, tete: -5, G: [40, -24, 0, 14], D: [52, -10, 0, 14], bG: [55, 115, 0], bD: [55, 115, 0] }),
  plusBas(porte(9, K(8.15), 1.72), 0.14, { dos: 10, buste: 8, tete: 0, G: [12, -66, 35, 14], D: [78, -2, 0, 14], bG: [55, 105, 10], bD: [55, 100, 5] }),
  porte(10, K(8.4), 1.64), porte(11, K(8.7), 1.58), porte(12, K(9.0), 1.56), porte(13, K(9.4), 1.56), porte(14, K(9.8), 1.56),
];
// Sur un pied, il sautille et cherche l'équilibre du buste, s'arme d'un côté, puis part dans la roue les épaules d'abord.
// (Les poses d'après la roue restent celles du relevé : le soulevé les reprend, outils/clips/souleve.ts.)
const contree = suite(releveContree, {
  plus: [[1.3, 0, 0, 0, 0, 0, 0, 0], [1.42, 2, 6, 2, 1, -2, 0, 0], [1.58, 6, 12, 12, 6, -6, -6, 5], [1.75, 4, 12, 14, 7, -4, -6, 5], [1.9, 2, 4, 12, 6, -2, -4, 3], [2.03, 0, 2, 8, 4, 0, -2, 2], [2.3, 0, 0, 6, -4, 0, 0, 0], [2.45, 0, 6, -6, -4, -4, 0, 0], [2.61, 0, 1, 7, 4, 0, 0, 0],
    [2.75, 0, 5, 12, 4, 0, -4, 0], [2.85, 0, 3, 14, 3, 0, -6, 0], [2.97, 2, 6, 2, -4, 0, 0, 0], [3.09, 4, 8, -10, -8, 0, 6, 0], [3.33, 2, 4, -16, -8, 0, 8, 0], [3.58, 0, 0, -8, -2, 0, 6, 0], [3.8, 0, -4, 0, 2, 4, 0, 0], [4.06, 0, 2, 6, 2, 0, 0, 0], [4.3, 0, 0, 0, 0, 0, 0, 0]],
  pieds: memeAppui(1.98, 1.72),
}, {
  plus: [[1.3, 0, 0, 0, 0, 0, 0, 0], [1.42, 4, 2, 4, 2, 0, 0, 0], [1.58, 8, 6, 10, 6, -4, 0, 0], [1.75, 4, 10, 4, 2, -6, 0, 0], [1.9, 4, 4, -4, -4, 0, 0, 0], [2.03, 4, 6, -6, -7, 0, 0, 4], [2.3, 0, 2, 8, -9, 0, 0, 4], [2.45, 2, 8, 2, -4, -2, 0, 0], [2.61, -3, 2, -8, -11, 2, 0, 5],
    [2.75, 2, 8, -14, -6, 0, 6, 0], [2.85, 2, 10, -18, -4, 0, 10, 0], [2.97, 0, 6, 8, 4, 0, 0, 0], [3.09, 0, 4, 20, 8, 0, -8, 0], [3.33, 0, 4, 16, 0, 0, 0, 0], [3.58, 0, 4, 8, 0, 0, 0, 0], [3.8, 0, 0, -6, 0, 0, 0, 0], [4.06, 0, 6, -4, 0, 0, 0, 0], [4.3, 0, 0, 0, 0, 0, 0, 0]],
  pieds: {
    Gauche: [pose(1.22, 2.08, -0.21, 1.34, 184), ...([[2.32, 2.46, -0.17, 1.235, 183], [2.68, 2.82, -0.13, 1.23, 189], [2.94, 2.99, 0.02, 1.27, 250], [3.1, 3.12, 0.16, 1.16, 314]] as const).map(([de, a, x, z, cap]) => pose(de, a, x, z, cap, { leve: de < 2.4 ? 0.14 : 0.19 }))],
    Droit: [pose(0.94, 1.98, 0.01, 1.12, 177)],
  },
  sauts: [[2.08, 2.32, 0.03], [2.46, 2.68, 0.03], [2.82, 2.94, 0.02], [2.99, 3.1, 0.02]],
}, 4.45);

const deux = mainsDeux(instant);
const une = (ms: Main[], main: Main['main']) => ms.filter((m) => m.main === main);
export const mains: Main[] = [
  // Au départ, les mains sur les bras de l'autre (toutes les versions).
  ...[...deux('reussie', 'attaquant', 'brasDroit', 'brasGauche', 0.6, 2.2, 3.5), ...deux('reussie', 'defenseur', 'brasDroit', 'brasGauche', 0.4, 2.2, 3.7)].map(({ versions: _, ...m }) => m),
  // Réussie : la cuisse serrée, puis la cheville calée sur la hanche ; l'autre s'accroche à ses épaules.
  ...deux('reussie', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 4.2, 6.9),
  ...une(deux('reussie', 'attaquant', 'tibiaDroit', 'tibiaDroit', 0.85, 6.9, 10.3), 'Gauche'),
  ...une(deux('reussie', 'attaquant', 'tibiaDroit', 'tibiaDroit', 0.3, 6.9, 8.9), 'Droit'),
  ...une(deux('reussie', 'attaquant', 'buste', 'buste', 0.5, 9.0, 10.1), 'Droit'),
  ...deux('reussie', 'attaquant', 'tibiaDroit', 'tibiaGauche', 0.5, 10.4, 99),
  ...deux('reussie', 'defenseur', 'buste', 'buste', 0.7, 4.3, 7.0, 0.04),
  ...deux('reussie', 'defenseur', 'epaules', 'epaules', 0.5, 8.8, 10.1, 0.02),
  ...deux('ecrasee', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 4.0, 6.9),
  ...deux('ecrasee', 'attaquant', 'tapis', 'tapis', 0, 7.0, 99),
  ...deux('ecrasee', 'defenseur', 'buste', 'buste', 0.6, 4.0, 8.0, 0.04),
  ...deux('ecrasee', 'defenseur', 'bassin', 'buste', 0.4, 8.1, 99, 0.04),
  ...deux('bloquee', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 3.2, 4.0),
  ...deux('bloquee', 'attaquant', 'tapis', 'tapis', 0, 4.1, 6.3),
  ...deux('bloquee', 'defenseur', 'buste', 'buste', 0.7, 3.2, 5.9, 0.04),
  // Contrée : il tient la cheville jusqu'à la roue ; l'autre pose ses mains au tapis, puis lui prend les deux cuisses.
  ...deux('contree', 'attaquant', 'cuisseDroit', 'cuisseDroit', 0.75, 3.5, 4.8),
  ...deux('contree', 'attaquant', 'tibiaDroit', 'tibiaDroit', 0.8, 4.8, 6.25),
  ...deux('contree', 'defenseur', 'buste', 'buste', 0.6, 3.5, 5.0, 0.04),
  ...deux('contree', 'defenseur', 'tapis', 'tapis', 0, 6.0, 6.75),
  ...deux('contree', 'attaquant', 'buste', 'buste', 0.4, 7.2, 8.2, 0.04),
  ...deux('contree', 'defenseur', 'cuisseDroit', 'cuisseGauche', 0.45, 7.1, 8.6),
  ...deux('contree', 'defenseur', 'bassin', 'bassin', 0.5, 8.7, 99, 0.04),
];
export const branche = Math.round(R(4.4) * 100) / 100;
export const poses = { reussie, bloquee, contree, ecrasee };
export const meneur: Meneur = { reussie: 'attaquant', bloquee: 'defenseur', contree: 'defenseur', ecrasee: 'defenseur' };
export const effets: Effets = { instants: { reussie: [1.3, 5.2], bloquee: [2.0], contree: [4.9, 6.18], ecrasee: [3.25] }, ralentis: { contree: [[3.1, 3.9, 0.6]] }, vues: { contree: [[3.3, 4.6, 1.25]] } };
