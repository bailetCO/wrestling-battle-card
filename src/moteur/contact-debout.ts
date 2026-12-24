// Le contact debout (Corentin, 24/12/2026 : « mains au cou, poignets tenus, têtes collées : les lutteurs s'accrochent vraiment avant
// d'attaquer »). Ici, les nombres seulement (aucun affichage, aucune règle, aucun hasard) :
// - quand s'accrocher, d'après l'état du combat (`avancerAccroche`) : de près, debout, sans geste ; rien n'est écrit dans l'état ;
// - de combien redresser ou pencher les deux corps pour que les têtes se touchent sans se traverser (`pencheContact`) ;
// - les angles d'un bras pour que sa main arrive à un endroit précis (`brasVers`).
// Chiffres : REGLES.combat3d.tapisLibre.contact. Affichage : src/monde/contact-debout.ts. Rien n'est créé à chaque image.
import { REGLES } from './config';
import { multQ, tournerV, type CorpsPose, type Q4, type V3 } from './gardes-perso';

const K = REGLES.combat3d.tapisLibre.contact, G = REGLES.combat3d.clips.gabarit;
const v3 = (): V3 => ({ x: 0, y: 0, z: 0 }), q4 = (): Q4 => ({ x: 0, y: 0, z: 0, w: 1 });
const borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

// ---------- Quand ----------
/** L'accroche des deux lutteurs, gardée par l'affichage : `pres` : depuis combien de secondes ils sont assez près ; `tient` ; `poids` : 0 à 1. */
export interface Accroche { pres: number; tient: boolean; poids: number }
export const accrocheNeuve = (): Accroche => ({ pres: 0, tient: false, poids: 0 });
/** `d` : la distance entre les bassins (m) ; `possible` : tous les deux debout, en garde, sans geste. */
export function avancerAccroche(a: Accroche, d: number, possible: boolean, dt: number): void {
  const pres = possible && d <= (a.tient ? K.lacheM : K.prendM);
  a.pres = pres ? a.pres + dt : 0;
  a.tient = pres && (a.tient || a.pres >= K.delaiS);
  a.poids = borne(a.poids + (a.tient ? dt / K.prendS : -dt / K.lacheS), 0, 1);
}

// ---------- Le haut du corps ----------
/** Un bras au repos : l'épaule (depuis l'origine du corps), puis le bras (jusqu'au coude) et l'avant-bras (jusqu'à la paume). */
export interface MesuresBras { epaule: V3; bras: V3; main: V3 }
/** `taille` : là où le buste plie ; `cou` : là où la tête tourne ; `bras` : gauche, droit. En unités de la scène. */
export interface MesuresHaut { taille: V3; cou: V3; bras: readonly [MesuresBras, MesuresBras] }
export function hautGabarit(T: number): MesuresHaut {
  const P = G.pivots, un = (sx: number): MesuresBras => ({ epaule: { x: sx * P.epaule.x * T, y: P.epaule.y * T, z: P.epaule.z * T }, bras: { x: sx * P.coudeX * T, y: -P.coude * T, z: 0 }, main: { x: sx * P.poignetX * T, y: -(P.poignet + G.longueurs.main) * T, z: 0 } });
  return { taille: { x: 0, y: P.taille * T, z: 0 }, cou: { x: 0, y: P.cou * T, z: 0 }, bras: [un(1), un(-1)] };
}
const qx = q4(), qy = q4(), qz = q4(), qb = q4(), t1 = v3();
const axe = (n: 'x' | 'y' | 'z', a: number, q: Q4) => { q.x = q.y = q.z = 0; q[n] = Math.sin(a / 2); q.w = Math.cos(a / 2); };
/** La rotation du buste (l'ordre des modèles : incliné, tourné, plié). */
const busteQ = (p: CorpsPose, q: Q4) => { axe('x', p.pieces.buste ?? 0, qx); axe('y', p.pieces.tourneBuste ?? 0, qy); axe('z', p.pieces.inclineBuste ?? 0, qz); multQ(qx, qy, q); multQ(q, qz, q); };
/** Un point du buste au repos (depuis l'origine du corps), là où il est dans la scène. `s` peut être `v`. */
export function busteVersScene(p: CorpsPose, H: MesuresHaut, v: V3, s: V3): void {
  busteQ(p, qb); t1.x = v.x - H.taille.x; t1.y = v.y - H.taille.y; t1.z = v.z - H.taille.z; tournerV(qb, t1, t1);
  t1.x += H.taille.x; t1.y += H.taille.y; t1.z += H.taille.z; tournerV(p.quat, t1, t1); s.x = t1.x + p.pos.x; s.y = t1.y + p.pos.y; s.z = t1.z + p.pos.z;
}
/** L'inverse : un point de la scène, dans le buste au repos. */
export function sceneVersBuste(p: CorpsPose, H: MesuresHaut, v: V3, s: V3): void {
  busteQ(p, qb); t1.x = v.x - p.pos.x; t1.y = v.y - p.pos.y; t1.z = v.z - p.pos.z; qx.x = -p.quat.x; qx.y = -p.quat.y; qx.z = -p.quat.z; qx.w = p.quat.w; tournerV(qx, t1, t1);
  t1.x -= H.taille.x; t1.y -= H.taille.y; t1.z -= H.taille.z; qb.x = -qb.x; qb.y = -qb.y; qb.z = -qb.z; tournerV(qb, t1, t1); s.x = t1.x + H.taille.x; s.y = t1.y + H.taille.y; s.z = t1.z + H.taille.z;
}

// ---------- Les têtes ----------
/** La distance la plus courte entre deux segments (le même calcul que src/moteur/corps-solides.ts, sans créer d'objet). */
function ecartSegments(p1: V3, q1: V3, p2: V3, q2: V3): number {
  const ax = q1.x - p1.x, ay = q1.y - p1.y, az = q1.z - p1.z, bx = q2.x - p2.x, by = q2.y - p2.y, bz = q2.z - p2.z, rx = p1.x - p2.x, ry = p1.y - p2.y, rz = p1.z - p2.z;
  const a = ax * ax + ay * ay + az * az || 1e-12, e = bx * bx + by * by + bz * bz || 1e-12, b = ax * bx + ay * by + az * bz, c = ax * rx + ay * ry + az * rz, f = bx * rx + by * ry + bz * rz, den = a * e - b * b;
  let s = den > 1e-12 ? borne((b * f - c * e) / den, 0, 1) : 0, t = (b * s + f) / e;
  if (t < 0) { t = 0; s = borne(-c / a, 0, 1); } else if (t > 1) { t = 1; s = borne((b - c) / a, 0, 1); }
  return Math.hypot(rx + ax * s - bx * t, ry + ay * s - by * t, rz + az * s - bz * t);
}
interface Capsule { a: V3; b: V3; r: number }
const capsules = (): Capsule[] => [0, 1, 2].map(() => ({ a: v3(), b: v3(), r: 0 }));
const hauts = [capsules(), capsules()], tournes = [capsules(), capsules()], pivots = [v3(), v3()], axes = [v3(), v3()], dq = q4(), tq = q4();
/** La tête (baissée de `hoche` en plus, et sur le côté : `front`, 0 à 1), les épaules et le buste d'un corps, dans la scène. */
function hautDuCorps(p: CorpsPose, H: MesuresHaut, T: number, s: Capsule[], hoche: number, front: number): void {
  const [tete, epaules, buste] = s, R = G.rayons, L = G.longueurs, x = (p.pieces.tete ?? 0) + hoche, c = (p.pieces.inclineTete ?? 0) + K.front.cote * front, t = (p.pieces.tourneTete ?? 0) + K.front.tourne * front;
  const sx = -Math.sin(c) * Math.cos(t), z0 = Math.sin(c) * Math.sin(t), sy = Math.cos(x) * Math.cos(c) - Math.sin(x) * z0, sz = Math.sin(x) * Math.cos(c) + Math.cos(x) * z0;
  tete.r = R.tete * T; epaules.r = R.epaules * T; buste.r = R.buste * T;
  for (const [pt, h] of [[tete.a, 0.05 * T], [tete.b, (0.05 + L.tete) * T]] as const) { pt.x = H.cou.x + sx * h; pt.y = H.cou.y + sy * h; pt.z = H.cou.z + sz * h; busteVersScene(p, H, pt, pt); }
  busteVersScene(p, H, H.bras[0].epaule, epaules.a); busteVersScene(p, H, H.bras[1].epaule, epaules.b);
  for (const [pt, h] of [[buste.a, 0.03 * T], [buste.b, (0.03 + L.buste) * T]] as const) { pt.x = H.taille.x; pt.y = H.taille.y + h; pt.z = H.taille.z; busteVersScene(p, H, pt, pt); }
}
const tourner = (v: V3, o: V3, q: Q4, s: V3) => { s.x = v.x - o.x; s.y = v.y - o.y; s.z = v.z - o.z; tournerV(q, s, s); s.x += o.x; s.y += o.y; s.z += o.z; };
/** Le vide entre les deux hauts de corps (négatif : ils se traversent), chacun penché de `k` + son écart autour de son bassin. */
function vide(k: number, ecarts: readonly [number, number]): number {
  for (let j = 0; j < 2; j++) {
    const a = k + ecarts[j], A = axes[j], n = Math.sin(a / 2); dq.x = A.x * n; dq.y = A.y * n; dq.z = A.z * n; dq.w = Math.cos(a / 2);
    for (let i = 0; i < 3; i++) { const h = hauts[j][i], s = tournes[j][i]; s.r = h.r; tourner(h.a, pivots[j], dq, s.a); tourner(h.b, pivots[j], dq, s.b); }
    // La tête se relève d'une part de ce que le corps se penche (le regard reste sur l'autre) : autour du cou.
    const t = tournes[j][0], b = -a * K.regard, nb = Math.sin(b / 2); tq.x = A.x * nb; tq.y = A.y * nb; tq.z = A.z * nb; tq.w = Math.cos(b / 2);
    t1.x = t.a.x; t1.y = t.a.y; t1.z = t.a.z; tourner(t.b, t1, tq, t.b);
  }
  let v = Infinity;
  for (const x of tournes[0]) for (const y of tournes[1]) v = Math.min(v, ecartSegments(x.a, x.b, y.a, y.b) - x.r - y.r);
  return v;
}
/**
 * De combien pencher les deux corps (radians, positif : vers l'avant) pour que leurs têtes et leurs épaules se touchent, à `jeu` près, sans se
 * traverser ; entre `min` et `max`. `hoche` : de combien chaque tête se baisse en plus ; `front` : la part de tête mise sur le côté. `m` : unités de la scène par mètre, `T` : la taille d'un lutteur ; `ecarts` : ce que chacun se penche en plus.
 */
export function pencheContact(p: readonly [CorpsPose, CorpsPose], H: readonly [MesuresHaut, MesuresHaut], T: number, jeu: number, min: number, max: number, ecarts: readonly [number, number], hoche: readonly [number, number], front: number): number {
  const B = G.pivots.bassin * T;
  for (let j = 0; j < 2; j++) {
    hautDuCorps(p[j], H[j], T, hauts[j], hoche[j], front);
    const P = pivots[j]; P.x = 0; P.y = B; P.z = 0; tournerV(p[j].quat, P, P); P.x += p[j].pos.x; P.y += p[j].pos.y; P.z += p[j].pos.z;
    // L'axe gauche-droite du corps, à plat (celui autour duquel il se penche : src/moteur/gardes-perso.ts).
    const A = axes[j]; A.x = 1; A.y = 0; A.z = 0; tournerV(p[j].quat, A, A); A.y = 0; const n = Math.hypot(A.x, A.z) || 1; A.x /= n; A.z /= n;
  }
  // En partant de l'arrière, le premier contact (plus loin, une tête pourrait repasser par-dessus l'autre : ils sauteraient d'un côté à l'autre).
  const N = 10, saut = (max - min) / N; let a = min, b = max, touche = false;
  for (let i = 1; i <= N; i++) { const k = min + saut * i; if (vide(k, ecarts) < jeu) { b = k; touche = true; break; } a = k; }
  if (!touche) return max;
  for (let i = 0; i < 7; i++) { const k = (a + b) / 2; if (vide(k, ecarts) >= jeu) a = k; else b = k; }
  return a;
}

// ---------- Les bras ----------
const cible = v3(), l = v3(), COTES = [['Gauche', 1], ['Droit', -1]] as const;
/** Les noms des pièces d'un bras, écrits une fois. */
const PIECES = COTES.map(([c]) => ({ bras: `bras${c}`, ecarte: `ecarteBras${c}`, vrille: `vrilleBras${c}`, pli: `avantBras${c}` }));
/** Les angles d'un bras (`bras`, `ecarte`, `vrille`, `pli`). */
export interface AnglesBras { bras: number; ecarte: number; vrille: number; pli: number }
/** Les angles du bras `cote` pour que sa paume soit en `ou` (scène), le coude ouvert de `vrille`. Trop loin : il se tend vers la cible. */
export function brasVers(p: CorpsPose, H: MesuresHaut, cote: 0 | 1, ou: V3, vrille: number, s: AnglesBras): void {
  const M = H.bras[cote], u = M.bras, w = M.main, sx = COTES[cote][1];
  sceneVersBuste(p, H, ou, cible); cible.x -= M.epaule.x; cible.y -= M.epaule.y; cible.z -= M.epaule.z;
  // Jamais tout à fait tendu : la main s'arrête un peu avant (sinon le coude claquerait en arrivant au bout).
  const L = Math.hypot(cible.x, cible.y, cible.z), long = K.tendu * (Math.hypot(u.x, u.y, u.z) + Math.hypot(w.x, w.y, w.z)); if (L > long) { const r = long / L; cible.x *= r; cible.y *= r; cible.z *= r; }
  // Le pli du coude : la distance de l'épaule à la cible.
  const D2 = cible.x ** 2 + cible.y ** 2 + cible.z ** 2, P = u.y * w.y + u.z * w.z, Q = u.y * w.z - u.z * w.y, voulu = (D2 - (u.x ** 2 + u.y ** 2 + u.z ** 2) - (w.x ** 2 + w.y ** 2 + w.z ** 2)) / 2 - u.x * w.x;
  const pli = Math.max(0, Math.acos(borne(voulu / Math.hypot(P, Q), -1, 1)) + Math.atan2(Q, P));
  axe('x', -pli, qx); tournerV(qx, w, l); l.x += u.x; l.y += u.y; l.z += u.z; axe('y', sx * vrille, qy); tournerV(qy, l, l);
  // L'écart (autour de z) amène la main à la bonne distance sur le côté ; puis le bras l'avance (autour de x).
  const n = Math.hypot(l.x, l.y), ecarte = -Math.acos(borne(cible.x / n, -1, 1)) - Math.atan2(l.y, l.x), y = l.x * Math.sin(ecarte) + l.y * Math.cos(ecarte);
  s.pli = pli; s.vrille = vrille; s.ecarte = sx * ecarte; s.bras = -(Math.atan2(cible.z, cible.y) - Math.atan2(l.z, y));
}
const main = v3();
/** Là où ces angles mettent la paume (scène). */
export function paumeDe(p: CorpsPose, H: MesuresHaut, cote: 0 | 1, a: AnglesBras, s: V3): void {
  const M = H.bras[cote], sx = COTES[cote][1];
  axe('x', -a.pli, qx); tournerV(qx, M.main, main); main.x += M.bras.x; main.y += M.bras.y; main.z += M.bras.z;
  brasTourne(a, sx, main); main.x += M.epaule.x; main.y += M.epaule.y; main.z += M.epaule.z; busteVersScene(p, H, main, s);
}
const brasTourne = (a: AnglesBras, sx: number, v: V3) => { axe('y', sx * a.vrille, qy); tournerV(qy, v, v); axe('z', sx * a.ecarte, qz); tournerV(qz, v, v); axe('x', -a.bras, qx); tournerV(qx, v, v); };
/** Un point du bras (entre l'épaule et le coude : `part`), pour la pose telle qu'elle est (scène). */
export function pointDuBras(p: CorpsPose, H: MesuresHaut, cote: 0 | 1, part: number, s: V3): void {
  const M = H.bras[cote], N = PIECES[cote]; main.x = M.bras.x * part; main.y = M.bras.y * part; main.z = M.bras.z * part;
  brasTourne({ bras: p.pieces[N.bras] ?? 0, ecarte: p.pieces[N.ecarte] ?? 0, vrille: p.pieces[N.vrille] ?? 0, pli: 0 }, COTES[cote][1], main);
  main.x += M.epaule.x; main.y += M.epaule.y; main.z += M.epaule.z; busteVersScene(p, H, main, s);
}
/** Un point de la cuisse (`part` : entre la hanche et le genou), pour la pose telle qu'elle est (scène). */
export function pointDeCuisse(p: CorpsPose, T: number, cote: 0 | 1, part: number, s: V3): void {
  const P = G.pivots, sx = COTES[cote][1], n = cote ? 'Droite' : 'Gauche';
  main.x = 0; main.y = -P.genou * T * part; main.z = 0;
  axe('z', sx * (p.pieces[`ecarteJambe${n}`] ?? 0), qz); tournerV(qz, main, main); axe('x', -(p.pieces[`jambe${n}`] ?? 0), qx); tournerV(qx, main, main);
  main.x += sx * P.hanche.x * T; main.y += P.hanche.y * T; tournerV(p.quat, main, main); s.x = main.x + p.pos.x; s.y = main.y + p.pos.y; s.z = main.z + p.pos.z;
}
/** L'angle égal à `a` (à un tour près) le plus proche de `de` : un bras ne fait jamais le tour de l'épaule pour rejoindre sa prise. */
const proche = (a: number, de: number) => a - 2 * Math.PI * Math.round((a - de) / (2 * Math.PI));
/** Mélange ces angles à ceux du corps (`w` : 0, le corps tel quel ; 1 : la prise). */
export function melerBras(p: CorpsPose, cote: 0 | 1, a: AnglesBras, w: number): void {
  const N = PIECES[cote];
  for (const [n, x] of [[N.bras, a.bras], [N.ecarte, a.ecarte], [N.vrille, a.vrille], [N.pli, a.pli]] as const) { const y = p.pieces[n] ?? 0; p.pieces[n] = y + (proche(x, y) - y) * w; }
}

// ---------- La prise : une main sur la nuque, l'autre au biceps ----------
const but = v3(), epaule = v3(), l2 = v3(), axeBras = [v3(), v3()], angles: AnglesBras = { bras: 0, ecarte: 0, vrille: 0, pli: 0 };
/** Accroche les deux corps (déjà penchés l'un vers l'autre) : la main droite sur le côté de la nuque, la gauche sur le bras droit de l'autre
 *  (ou sur sa cuisse, d'autant que `cuisse` : 0 à 1, pour chacun ; `jambe` : laquelle). */
export function accrocher(p: readonly [CorpsPose, CorpsPose], H: readonly [MesuresHaut, MesuresHaut], T: number, w: number, cuisse: readonly [number, number], jambe: readonly [0 | 1, 0 | 1]): void {
  if (w <= 0) return;
  for (let j = 0; j < 2; j++) {
    const o = 1 - j, N = K.nuque; but.x = H[o].cou.x + N.x * T; but.y = H[o].cou.y + N.y * T; but.z = H[o].cou.z + N.z * T; busteVersScene(p[o], H[o], but, but);
    brasVers(p[j], H[j], 1, but, N.vrille, angles); melerBras(p[j], 1, angles, w);
  }
  for (let j = 0; j < 2; j++) {
    const o = 1 - j, N = K.biceps; pointDuBras(p[o], H[o], 1, N.part, axeBras[j]); busteVersScene(p[j], H[j], H[j].bras[0].epaule, epaule);
    // Posée sur le bras, du côté de celui qui tient (un peu par-dessous), pas dedans.
    but.x = epaule.x - axeBras[j].x; but.y = epaule.y - axeBras[j].y - N.dessous * T; but.z = epaule.z - axeBras[j].z; const n = ((G.rayons.bras + N.jeu) * T) / (Math.hypot(but.x, but.y, but.z) || 1);
    but.x = axeBras[j].x + but.x * n; but.y = axeBras[j].y + but.y * n; but.z = axeBras[j].z + but.z * n;
    if (cuisse[j] > 0) {
      const c = cuisse[j]; pointDeCuisse(p[o], T, jambe[j], K.cuisse.part, l2); const dx = epaule.x - l2.x, dy = epaule.y - l2.y, dz = epaule.z - l2.z, r = ((G.rayons.cuisse + K.cuisse.jeu) * T) / (Math.hypot(dx, dy, dz) || 1);
      but.x += (l2.x + dx * r - but.x) * c; but.y += (l2.y + dy * r - but.y) * c; but.z += (l2.z + dz * r - but.z) * c;
    }
    brasVers(p[j], H[j], 0, but, N.vrille, angles); melerBras(p[j], 0, angles, w);
  }
}
