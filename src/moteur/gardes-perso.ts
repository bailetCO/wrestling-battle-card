// Les gardes personnelles du Tapis Libre (essai n° 2, Corentin, 23/12/2026) : trois lutteurs se tiennent chacun à leur façon. Ici, les
// nombres seulement (aucun affichage, aucune règle, aucun hasard) : quelle garde pour quel modèle 3D, quels écarts à la seconde `t`, et
// comment poser le corps pour que les pieds restent au tapis. Chiffres : REGLES.combat3d.tapisLibre.gardesPerso. Affichage :
// src/monde/gardes-perso.ts.
// - La garde relevée sur les vidéos reste la base : on lui AJOUTE des écarts (hauteur du bassin, buste, bras…). Ce que font les autres
//   couches (respiration, feinte mordue, mains qui cherchent) continue donc de se voir.
// - Le bassin garde sa place au sol (la distance entre les deux lutteurs ne change pas) ; les pieds sont posés d'abord, puis les jambes
//   sont calculées pour les rejoindre (cuisse, tibia, cheville) : un pied ne glisse pas et ne rentre pas dans le tapis.
// Rien n'est créé à chaque image : les fonctions remplissent les objets qu'on leur donne.
import { REGLES } from './config';
import { TAILLE_M } from './tapis-libre';

const K = REGLES.combat3d.tapisLibre.gardesPerso, G = REGLES.combat3d.clips.gabarit;

export interface V3 { x: number; y: number; z: number }
export interface Q4 { x: number; y: number; z: number; w: number }

// ---------- La garde d'un modèle ----------
/** Une petite oscillation : `amp` × sin(2π(`hz` × t + `phase`)) ajouté à `quoi` (haut : mètres ; penche, roule, talons et pièces : radians). */
export interface Oscillation { quoi: string; amp: number; hz: number; phase: number }
export interface GardePerso {
  /** Le bassin monte (positif) ou descend, en mètres du tapis. */ haut: number;
  /** Tout le corps penché autour du bassin (positif : vers l'avant), radians. */ penche: number;
  /** Où se posent les pieds [gauche, droit] : [vers sa gauche, vers l'avant] depuis l'aplomb du bassin, en mètres. */ pieds: readonly (readonly [number, number])[];
  /** De combien chaque talon se lève en plus [gauche, droit], radians. */ talons: readonly number[];
  /** Ce qui s'ajoute aux pièces du corps (radians) : mêmes noms et même sens que les poses du jeu (outils/clips/releve.ts). */ pieces: Record<string, number>;
  mouvements: readonly Oscillation[];
  /** Le changement d'appui : toutes les `periodeS` / 2 secondes, un pied (l'un puis l'autre) se lève de `hautM` pendant `dureeS` et se repose
   *  au même endroit ; le corps s'incline de `roule` vers le pied qui porte, en `basculeS` secondes. Absent : les deux pieds restent posés. */
  pas?: { periodeS: number; dureeS: number; hautM: number; talon: number; roule: number; basculeS: number };
}
/** La garde personnelle d'un modèle 3D (son nom de fichier), ou null : il garde la garde commune. */
export const gardeDe = (modele: string, modeles: Readonly<Record<string, GardePerso>> = K.modeles): GardePerso | null => (Object.hasOwn(modeles, modele) ? modeles[modele] : null);

/** Les écarts d'une garde à un instant. `leves` : la hauteur de chaque pied au-dessus du tapis (mètres). */
export interface EcartsGarde { haut: number; penche: number; roule: number; talons: [number, number]; leves: [number, number]; pieces: Record<string, number> }
export const ecartsNeufs = (): EcartsGarde => ({ haut: 0, penche: 0, roule: 0, talons: [0, 0], leves: [0, 0], pieces: {} });
const doux = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const modulo = (x: number, n: number) => ((x % n) + n) % n;

/** Les écarts de la garde `g` à la seconde `t`, rangés dans `s`. `vif` : 1, elle bouge ; 0, elle est tenue immobile (« réduire les animations »).
 *  `surPlace` : la garde jouée est celle de l'arrêt ; sinon les pas sont ceux du clip (ou de la couche calculée), et rien ne lève un pied ou un
 *  talon en plus (les deux pieds quitteraient le tapis ; la couche, elle, prendrait le talon levé pour la hauteur du tapis). */
export function ecartsGarde(g: GardePerso, t: number, s: EcartsGarde = ecartsNeufs(), vif = 1, surPlace = true): EcartsGarde {
  s.haut = g.haut; s.penche = g.penche; s.roule = 0; s.leves[0] = s.leves[1] = 0; s.talons[0] = g.talons[0]; s.talons[1] = g.talons[1];
  for (const n in s.pieces) s.pieces[n] = 0;
  for (const n in g.pieces) s.pieces[n] = g.pieces[n];
  if (vif <= 0) return s;
  for (let i = 0; i < g.mouvements.length; i++) {
    const o = g.mouvements[i], x = vif * o.amp * Math.sin(2 * Math.PI * (o.hz * t + o.phase));
    if (o.quoi === 'haut') s.haut += x; else if (o.quoi === 'penche') s.penche += x; else if (o.quoi === 'roule') s.roule += x;
    else if (o.quoi === 'talons') { if (surPlace) { s.talons[0] += x; s.talons[1] += x; } } else s.pieces[o.quoi] = (s.pieces[o.quoi] ?? 0) + x;
  }
  const P = g.pas;
  if (P) {
    // La première moitié du tour, le pied gauche se lève et le droit porte ; la seconde, l'inverse.
    const demi = P.periodeS / 2, u = modulo(t, P.periodeS), n = u < demi ? 0 : 1, x = (u - n * demi) / P.dureeS;
    if (surPlace && x < 1) { const h = Math.sin(Math.PI * x); s.leves[n] += vif * P.hautM * h * h; s.talons[n] += vif * P.talon * h * h; }
    // Penché vers sa droite (positif) quand le pied droit porte : il bascule au moment où l'autre pied quitte le tapis.
    const k = doux((u - n * demi) / P.basculeS) * 2 - 1;
    s.roule += vif * P.roule * (n === 0 ? k : -k);
  }
  return s;
}

// ---------- Les petites rotations (sans créer d'objet) ----------
/** `s` = `a` puis `b` dans le repère de `a` (a · b). `s` peut être `a` ou `b`. */
export function multQ(a: Q4, b: Q4, s: Q4): void {
  const ax = a.x, ay = a.y, az = a.z, aw = a.w, bx = b.x, by = b.y, bz = b.z, bw = b.w;
  s.x = aw * bx + ax * bw + ay * bz - az * by; s.y = aw * by - ax * bz + ay * bw + az * bx; s.z = aw * bz + ax * by - ay * bx + az * bw; s.w = aw * bw - ax * bx - ay * by - az * bz;
}
/** Tourne `v` par `q`, dans `s` (qui peut être `v`). */
export function tournerV(q: Q4, v: V3, s: V3): void {
  const x = v.x, y = v.y, z = v.z, tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x);
  s.x = x + q.w * tx + q.y * tz - q.z * ty; s.y = y + q.w * ty + q.z * tx - q.x * tz; s.z = z + q.w * tz + q.x * ty - q.y * tx;
}
const inverseQ = (q: Q4, s: Q4): void => { s.x = -q.x; s.y = -q.y; s.z = -q.z; s.w = q.w; };
const axeQ = (x: number, y: number, z: number, a: number, s: Q4): void => { const n = Math.sin(a / 2); s.x = x * n; s.y = y * n; s.z = z * n; s.w = Math.cos(a / 2); };
const q4 = (): Q4 => ({ x: 0, y: 0, z: 0, w: 1 }), v3 = (): V3 => ({ x: 0, y: 0, z: 0 });
const borne = (x: number) => Math.min(1, Math.max(-1, x));

// ---------- Les jambes ----------
/** Une jambe au repos (corps droit, pieds à l'origine), en unités de la scène : la hanche, puis la cuisse et le tibia (de l'articulation à la
 *  suivante) ; `semelle` : les points du dessous du pied, comptés depuis la cheville (x, y, z à la suite), et l'épaisseur `rayon` autour d'eux ;
 *  `avant` : où l'avant du pied s'appuie quand le talon se lève (y, z). */
export interface MesuresJambe { hanche: V3; cuisse: V3; tibia: V3; semelle: ArrayLike<number>; rayon: number; avant: readonly [number, number] }
export type MesuresCorps = readonly [MesuresJambe, MesuresJambe];
const COTES = [
  { sx: 1, jambe: 'jambeGauche', ecarte: 'ecarteJambeGauche', vrille: 'vrilleJambeGauche', tibia: 'tibiaGauche', pied: 'piedGauche', tourne: 'tournePiedGauche', roule: 'roulePiedGauche' },
  { sx: -1, jambe: 'jambeDroite', ecarte: 'ecarteJambeDroite', vrille: 'vrilleJambeDroite', tibia: 'tibiaDroit', pied: 'piedDroit', tourne: 'tournePiedDroit', roule: 'roulePiedDroit' },
] as const;
/** Le corps de calcul des poses du jeu (`REGLES.combat3d.clips.gabarit`), pour un lutteur de `T` unités : c'est lui que les poses font toucher le tapis. */
export function mesuresGabarit(T: number): MesuresCorps {
  const P = G.pivots, r = G.rayons.pied, un = (sx: number): MesuresJambe => ({
    hanche: { x: sx * P.hanche.x * T, y: P.hanche.y * T, z: 0 }, cuisse: { x: 0, y: -P.genou * T, z: 0 }, tibia: { x: sx * P.chevilleX * T, y: -P.cheville * T, z: 0 },
    semelle: [0, -P.semelle * T, 0, 0, (-P.semelle + P.semelleAvant) * T, G.longueurs.pied * T], rayon: r * T, avant: [(-P.semelle + P.semelleAvant - r) * T, G.longueurs.pied * T],
  });
  return [un(1), un(-1)];
}

const r1 = q4(), r2 = q4(), r3 = q4(), l1 = v3(), l2 = v3();
/** La cheville et le pied d'une jambe, dans le repère du corps, pour ces pièces. */
export function jambeDe(M: MesuresJambe, cote: 0 | 1, pieces: Record<string, number>, cheville: V3, pied: Q4): void {
  const c = COTES[cote];
  // La cuisse : tournée sur elle-même, écartée, puis avancée (l'ordre des modèles à squelette, src/monde/modeles.ts).
  axeQ(1, 0, 0, -(pieces[c.jambe] ?? 0), r1); axeQ(0, 0, 1, c.sx * (pieces[c.ecarte] ?? 0), r2); multQ(r1, r2, r1); axeQ(0, 1, 0, c.sx * (pieces[c.vrille] ?? 0), r2); multQ(r1, r2, r1);
  tournerV(r1, M.cuisse, l1); axeQ(1, 0, 0, pieces[c.tibia] ?? 0, r2); multQ(r1, r2, r1); tournerV(r1, M.tibia, l2);
  cheville.x = M.hanche.x + l1.x + l2.x; cheville.y = M.hanche.y + l1.y + l2.y; cheville.z = M.hanche.z + l1.z + l2.z;
  axeQ(1, 0, 0, -(pieces[c.pied] ?? 0), r2); multQ(r1, r2, r1); axeQ(0, 1, 0, pieces[c.tourne] ?? 0, r2); multQ(r1, r2, r1); axeQ(0, 0, 1, pieces[c.roule] ?? 0, r2); multQ(r1, r2, pied);
}
/** Les pièces d'une jambe pour que sa cheville soit en `cheville` et son pied tourné comme `pied` (repère du corps). Le genou garde son
 *  ouverture (`vrille`). Hors de portée : la jambe se tend vers la cible. */
export function jambeVers(M: MesuresJambe, cote: 0 | 1, cheville: V3, pied: Q4, vrille: number, pieces: Record<string, number>): void {
  const c = COTES[cote], u = M.cuisse, w = M.tibia, ax = cheville.x - M.hanche.x, ay = cheville.y - M.hanche.y, az = cheville.z - M.hanche.z;
  // Le pli du genou : la distance de la hanche à la cheville.
  const P = u.y * w.y + u.z * w.z, Q = u.z * w.y - u.y * w.z, voulu = (ax * ax + ay * ay + az * az - (u.x * u.x + u.y * u.y + u.z * u.z) - (w.x * w.x + w.y * w.y + w.z * w.z)) / 2 - u.x * w.x;
  const pli = Math.max(0, Math.atan2(Q, P) + Math.acos(borne(voulu / Math.hypot(P, Q))));
  axeQ(1, 0, 0, pli, r2); tournerV(r2, w, l1); l1.x += u.x; l1.y += u.y; l1.z += u.z;
  axeQ(0, 1, 0, c.sx * vrille, r3); tournerV(r3, l1, l1);
  // L'écart (autour de z) amène la cheville à la bonne distance sur le côté ; puis la cuisse l'avance (autour de x).
  const ecarte = -Math.atan2(l1.y, l1.x) - Math.acos(borne(ax / Math.hypot(l1.x, l1.y))), y = l1.x * Math.sin(ecarte) + l1.y * Math.cos(ecarte);
  let avance = Math.atan2(az, ay) - Math.atan2(l1.z, y); if (avance > Math.PI) avance -= 2 * Math.PI; else if (avance < -Math.PI) avance += 2 * Math.PI;
  pieces[c.jambe] = -avance; pieces[c.ecarte] = c.sx * ecarte; pieces[c.vrille] = vrille; pieces[c.tibia] = pli;
  // La cheville : ce qu'il reste à tourner pour que la semelle soit comme voulu.
  axeQ(1, 0, 0, avance, r1); axeQ(0, 0, 1, ecarte, r2); multQ(r1, r2, r1); multQ(r1, r3, r1); axeQ(1, 0, 0, pli, r2); multQ(r1, r2, r1);
  inverseQ(r1, r1); multQ(r1, pied, r1);
  const q = r1, m13 = 2 * (q.x * q.z + q.w * q.y), m23 = 2 * (q.y * q.z - q.w * q.x), m33 = 1 - 2 * (q.x * q.x + q.y * q.y), m12 = 2 * (q.x * q.y - q.w * q.z), m11 = 1 - 2 * (q.y * q.y + q.z * q.z);
  pieces[c.pied] = Math.atan2(m23, m33); pieces[c.tourne] = Math.asin(borne(m13)); pieces[c.roule] = Math.atan2(-m12, m11);
}
/** Le point le plus bas de la semelle, compté depuis la cheville, pour un pied tourné comme `q` dans la scène. */
export function basSemelle(M: MesuresJambe, q: Q4): number {
  // La deuxième ligne de la rotation : la hauteur de chaque point.
  const a = 2 * (q.x * q.y + q.w * q.z), b = 1 - 2 * (q.x * q.x + q.z * q.z), c = 2 * (q.y * q.z - q.w * q.x), S = M.semelle; let bas = Infinity;
  for (let i = 0; i < S.length; i += 3) bas = Math.min(bas, a * S[i] + b * S[i + 1] + c * S[i + 2]);
  return bas - M.rayon;
}

// ---------- Poser le corps ----------
/** Un corps posé dans la scène : ses pieds de repère, son orientation, ses pièces (celles de `Posture`, src/monde/lutteurs3d.ts). */
export interface CorpsPose { pos: V3; quat: Q4; pieces: Record<string, number> }
const bassin = v3(), av = v3(), cible = v3(), chevilleG = v3(), chevilleM = [v3(), v3()] as const, but = [v3(), v3()] as const, piedM = [q4(), q4()] as const, piedBut = [q4(), q4()] as const;
const cap = q4(), dq = q4(), inv = q4(), quat = q4(), tq = q4();

/**
 * La garde personnelle : le corps `p` (la garde commune à cet instant) avec les écarts `s`, au poids `w` (0 : `p` tel quel ; 1 : toute la
 * garde), rangé dans `dans` (un autre objet que `p`, qui n'est pas touché).
 * `M` : les jambes du modèle montré ; `R` : celles du corps de calcul (mesuresGabarit), que la garde commune fait toucher le tapis ;
 * `m` : unités de la scène par mètre du tapis ; `fixes` : il est sur place, ses pieds sont posés à des endroits fixes (la garde qui avance, elle,
 * garde les pas du clip, décalés d'autant).
 */
export function poserGarde(p: CorpsPose, g: GardePerso, s: EcartsGarde, w: number, M: MesuresCorps, R: MesuresCorps, m: number, fixes: boolean, dans: CorpsPose): void {
  const T = TAILLE_M * m, B = G.pivots.bassin * T;
  for (const n in dans.pieces) dans.pieces[n] = 0;
  for (const n in p.pieces) dans.pieces[n] = p.pieces[n];
  for (const n in s.pieces) dans.pieces[n] = (dans.pieces[n] ?? 0) + s.pieces[n] * w;
  // Le bassin, et vers où regarde le corps (son axe gauche-droite reste à plat quand il se penche en avant).
  bassin.x = 0; bassin.y = B; bassin.z = 0; tournerV(p.quat, bassin, bassin); bassin.x += p.pos.x; bassin.y += p.pos.y; bassin.z += p.pos.z;
  av.x = 1; av.y = 0; av.z = 0; tournerV(p.quat, av, av); const a = Math.atan2(-av.z, av.x), ca = Math.cos(a), sa = Math.sin(a);
  axeQ(0, 1, 0, a, cap);
  // Les pieds de la garde commune (ceux du modèle), et là où la garde personnelle les veut.
  for (let n = 0; n < 2; n++) {
    const cote = n as 0 | 1, A = chevilleM[cote], F = piedM[cote], V = but[cote], FV = piedBut[cote];
    jambeDe(R[cote], cote, p.pieces, chevilleG, F); tournerV(p.quat, chevilleG, chevilleG);
    jambeDe(M[cote], cote, p.pieces, A, F); tournerV(p.quat, A, A); A.x += p.pos.x; A.y += p.pos.y; A.z += p.pos.z;
    multQ(p.quat, F, F);
    // Le talon se lève autour de l'avant du pied, qui ne bouge pas.
    axeQ(1, 0, 0, s.talons[cote] * w, tq); multQ(F, tq, FV);
    const [ay, az] = M[cote].avant; cible.x = 0; cible.y = ay; cible.z = az; tournerV(F, cible, av); tournerV(FV, cible, cible);
    const dx = av.x - cible.x, dz = av.z - cible.z, [cx, cz] = g.pieds[cote], [ox, oz] = K.commun.appuisClip[cote];
    const x = (fixes ? cx : cx - ox) * m, z = (fixes ? cz : cz - oz) * m, ex = x * ca + z * sa, ez = z * ca - x * sa;
    V.x = (fixes ? bassin.x : p.pos.x + chevilleG.x) + ex + dx; V.z = (fixes ? bassin.z : p.pos.z + chevilleG.z) + ez + dz;
    // La semelle du modèle vient à la hauteur où le corps de calcul posait la sienne (0 : le tapis ; plus haut : un pied que le clip lève).
    V.y = p.pos.y + chevilleG.y + basSemelle(R[cote], F) - basSemelle(M[cote], FV) + s.leves[cote] * m;
    V.x = A.x + (V.x - A.x) * w; V.y = A.y + (V.y - A.y) * w; V.z = A.z + (V.z - A.z) * w;
  }
  // Le corps penché autour de son bassin, qui garde sa place au sol et monte ou descend…
  axeQ(1, 0, 0, s.penche * w, dq); axeQ(0, 0, 1, s.roule * w, tq); multQ(dq, tq, dq); multQ(cap, dq, dq); inverseQ(cap, inv); multQ(dq, inv, dq); multQ(dq, p.quat, quat);
  let hautMax = Infinity;
  // … sans jamais tendre une jambe plus que `jambeTendue` (sauf si la garde commune la tendait déjà plus).
  for (let n = 0; n < 2; n++) {
    const J = M[n], V = but[n], long = (Math.hypot(J.cuisse.x, J.cuisse.y, J.cuisse.z) + Math.hypot(J.tibia.x, J.tibia.y, J.tibia.z)) * K.commun.jambeTendue;
    cible.x = J.hanche.x; cible.y = J.hanche.y - B; cible.z = J.hanche.z; tournerV(quat, cible, cible);
    const x = bassin.x + cible.x - V.x, z = bassin.z + cible.z - V.z;
    hautMax = Math.min(hautMax, V.y + Math.sqrt(Math.max(0, long * long - x * x - z * z)) - cible.y - bassin.y);
  }
  const monte = Math.min(s.haut * m * w, hautMax < 0 ? hautMax * w : hautMax);
  cible.x = 0; cible.y = B; cible.z = 0; tournerV(quat, cible, cible);
  dans.pos.x = bassin.x - cible.x; dans.pos.y = bassin.y + monte - cible.y; dans.pos.z = bassin.z - cible.z;
  dans.quat.x = quat.x; dans.quat.y = quat.y; dans.quat.z = quat.z; dans.quat.w = quat.w;
  // Les jambes rejoignent les pieds.
  inverseQ(quat, inv);
  for (let n = 0; n < 2; n++) {
    const cote = n as 0 | 1, V = but[cote]; cible.x = V.x - dans.pos.x; cible.y = V.y - dans.pos.y; cible.z = V.z - dans.pos.z; tournerV(inv, cible, cible); multQ(inv, piedBut[cote], tq);
    jambeVers(M[cote], cote, cible, tq, dans.pieces[COTES[cote].vrille] ?? 0, dans.pieces);
  }
}
