import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { REGLES } from '../src/moteur/config';
import { corpsFichier, dureeFichier, type FichierClip } from '../src/moteur/clip-fichier';
import { jambeMonde, type Gabarit } from '../src/moteur/corps-solides';
import type { PosePantin } from '../src/moteur/action-monde';
import { TAILLE_M } from '../src/moteur/tapis-libre';
import { basSemelle, ecartsGarde, ecartsNeufs, gardeDe, jambeDe, jambeVers, mesuresGabarit, multQ, poserGarde, tournerV, type CorpsPose, type GardePerso, type MesuresCorps, type Q4, type V3 } from '../src/moteur/gardes-perso';
import { creerGardesPerso, mesurerCorps } from '../src/monde/gardes-perso';
import type { Lutteur3D, Posture } from '../src/monde/lutteurs3d';

const K = REGLES.combat3d.tapisLibre.gardesPerso, GAB = REGLES.combat3d.clips.gabarit as unknown as Gabarit, NOMS = ['cocoach', 'pedro', 'rival'], DT = 1 / 60;
const lireClip = (n: string) => JSON.parse(readFileSync(new URL(`../public/clips/${n}.json`, import.meta.url), 'utf8')) as FichierClip;
const BASE = lireClip('garde-base'), AVANCER = lireClip('garde-avancer');
// Le corps de calcul (un mètre de scène par mètre du tapis), et un modèle un peu différent (jambes plus longues, semelle plus épaisse).
const R = mesuresGabarit(TAILLE_M), autre = (k: number, epais: number): MesuresCorps => {
  const un = (j: MesuresCorps[0]) => ({ hanche: { x: j.hanche.x * 1.1, y: j.hanche.y + 0.01, z: 0 }, cuisse: { x: 0, y: j.cuisse.y * k, z: 0.01 }, tibia: { x: j.tibia.x, y: j.tibia.y * k, z: -0.01 }, semelle: [0, -0.12 - epais, -0.05, 0, -0.12 - epais, 0.1, 0.03, -0.1 - epais, 0.17], rayon: 0, avant: [-0.12 - epais, 0.1] as [number, number] });
  return [un(R[0]), un(R[1])];
};
const CORPS: [string, MesuresCorps][] = [['corps de calcul', R], ['grandes jambes', autre(1.05, 0.01)], ['jambes courtes', autre(0.97, 0)]];
const vide = (): CorpsPose => ({ pos: { x: 0, y: 0, z: 0 }, quat: { x: 0, y: 0, z: 0, w: 1 }, pieces: {} });
const dq = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
/** La garde du clip à la seconde `t`, posée en (x, z) et tournée de `cap`, comme la scène la pose. */
function poseClip(f: FichierClip, t: number, cap = 0, x = 0, z = 0): { p: CorpsPose; pp: PosePantin } {
  const pp = { haut: 0, penche: 0, pieces: {} } as unknown as PosePantin; assert.ok(corpsFichier(f, 'reussie', t, 'a', pp));
  const q = new THREE.Quaternion().setFromAxisAngle(Y, cap + (pp.tourne ?? 0)).multiply(dq.setFromAxisAngle(X, pp.penche)).multiply(dq.setFromAxisAngle(Y, pp.roule ?? 0));
  const b = new THREE.Vector3(0, GAB.pivots.bassin * TAILLE_M, 0).applyQuaternion(q);
  return { p: { pos: { x: x - b.x, y: pp.haut * TAILLE_M, z: z - b.z }, quat: { x: q.x, y: q.y, z: q.z, w: q.w }, pieces: { ...pp.pieces } }, pp };
}
/** Un pied dans la scène : sa cheville, le plus bas de sa semelle, le point sur lequel il bascule, et la part de sa jambe qui est tendue. */
function piedDe(M: MesuresCorps, n: 0 | 1, p: CorpsPose) {
  const c: V3 = { x: 0, y: 0, z: 0 }, q: Q4 = { x: 0, y: 0, z: 0, w: 1 }; jambeDe(M[n], n, p.pieces, c, q);
  const l = (v: V3) => Math.hypot(v.x, v.y, v.z), h = M[n].hanche, tendue = Math.hypot(c.x - h.x, c.y - h.y, c.z - h.z) / (l(M[n].cuisse) + l(M[n].tibia));
  tournerV(p.quat, c, c); c.x += p.pos.x; c.y += p.pos.y; c.z += p.pos.z; multQ(p.quat, q, q);
  const a: V3 = { x: 0, y: M[n].avant[0], z: M[n].avant[1] }; tournerV(q, a, a);
  return { cheville: { ...c }, q, bas: c.y + basSemelle(M[n], q), appui: { x: c.x + a.x, y: c.y + a.y, z: c.z + a.z }, tendue };
}
const bassinDe = (p: CorpsPose): V3 => { const v: V3 = { x: 0, y: GAB.pivots.bassin * TAILLE_M, z: 0 }; tournerV(p.quat, v, v); return { x: v.x + p.pos.x, y: v.y + p.pos.y, z: v.z + p.pos.z }; };
const couDe = (p: CorpsPose): number => { const v: V3 = { x: 0, y: GAB.pivots.cou * TAILLE_M, z: 0 }; tournerV(p.quat, v, v); return v.y + p.pos.y; };
const proche = (a: number, b: number, e: number, m: string) => assert.ok(Math.abs(a - b) <= e, `${m} : ${a} au lieu de ${b}`);

test('Gardes personnelles : trois lutteurs en ont une, tous les autres gardent la garde commune', () => {
  assert.deepEqual(Object.keys(K.modeles).sort(), NOMS);
  for (const n of NOMS) assert.ok(gardeDe(n));
  for (const n of ['aventurier-sport', 'aventuriere', '', 'constructor']) assert.equal(gardeDe(n), null, n);
});

test('Gardes personnelles : la jambe calculée est celle du corps de calcul des prises', () => {
  for (const t of [0, 1.3, 2.9]) {
    const { pp } = poseClip(BASE, t), droit = { ...pp, haut: 0, penche: 0, tourne: 0, cote: 0, roule: 0 } as PosePantin;
    (['Gauche', 'Droit'] as const).forEach((cote, n) => {
      const c: V3 = { x: 0, y: 0, z: 0 }, q: Q4 = { x: 0, y: 0, z: 0, w: 1 }; jambeDe(R[n], n as 0 | 1, pp.pieces, c, q);
      const a = jambeMonde(droit, 0, 0, GAB, cote).cheville; proche(c.x, a[0] * TAILLE_M, 1e-9, 'x'); proche(c.y, a[1] * TAILLE_M, 1e-9, 'y'); proche(c.z, a[2] * TAILLE_M, 1e-9, 'z');
    });
  }
});

test('Gardes personnelles : la jambe retrouve ses angles quand on lui donne la cheville et le pied', () => {
  for (const [nom, M] of CORPS) for (let i = 0; i < 40; i++) for (const n of [0, 1] as const) {
    const s = (k: number) => Math.sin(i * k + n), J = n ? 'Droite' : 'Gauche', C = n ? 'Droit' : 'Gauche';
    const pieces: Record<string, number> = { ['jambe' + J]: 0.6 + 0.9 * s(1.7), ['ecarteJambe' + J]: 0.25 + 0.2 * s(2.3), ['vrilleJambe' + J]: 0.3 * s(3.1), ['tibia' + C]: 0.9 + 0.7 * s(0.7), ['pied' + C]: 0.5 * s(1.1), ['tournePied' + C]: 0.4 * s(1.9), ['roulePied' + C]: 0.2 * s(2.9) };
    const c: V3 = { x: 0, y: 0, z: 0 }, q: Q4 = { x: 0, y: 0, z: 0, w: 1 }, c2: V3 = { ...c }, q2: Q4 = { ...q }, trouve: Record<string, number> = {};
    jambeDe(M[n], n, pieces, c, q); jambeVers(M[n], n, c, q, pieces['vrilleJambe' + J], trouve); jambeDe(M[n], n, trouve, c2, q2);
    proche(Math.hypot(c.x - c2.x, c.y - c2.y, c.z - c2.z), 0, 1e-6, `${nom}, pose ${i} : la cheville`);
    proche(Math.abs(q.x * q2.x + q.y * q2.y + q.z * q2.z + q.w * q2.w), 1, 1e-9, `${nom}, pose ${i} : le pied`);
  }
});

test('Gardes personnelles : au poids 0, c’est la garde commune ; la pose reçue n’est jamais touchée', () => {
  for (const nom of NOMS) for (const f of [BASE, AVANCER]) {
    const g = gardeDe(nom)!, { p } = poseClip(f, 1.1, 0.7, 2, -1), avant = JSON.stringify(p), dans = vide(), e = ecartsGarde(g, 3.3);
    poserGarde(p, g, e, 1, R, R, 1, f === BASE, dans); assert.equal(JSON.stringify(p), avant);
    poserGarde(p, g, e, 0, R, R, 1, f === BASE, dans); assert.equal(JSON.stringify(p), avant);
    for (const n of [0, 1] as const) {
      const a = piedDe(R, n, p), b = piedDe(R, n, dans); proche(Math.hypot(a.cheville.x - b.cheville.x, a.cheville.y - b.cheville.y, a.cheville.z - b.cheville.z), 0, 1e-6, `${nom} : la cheville`);
    }
    const a = bassinDe(p), b = bassinDe(dans); proche(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), 0, 1e-6, `${nom} : le bassin`);
    for (const n of ['buste', 'tete', 'brasDroit', 'avantBrasGauche']) proche(dans.pieces[n] ?? 0, p.pieces[n] ?? 0, 1e-12, n);
  }
});

test('Gardes personnelles : sur place, les pieds restent au tapis sans glisser, le bassin à la même place, la jambe jamais raide', () => {
  for (const nom of NOMS) for (const [qui, M] of CORPS) {
    const g = gardeDe(nom)!, dans = vide(), e = ecartsNeufs(), D = dureeFichier(BASE, 'reussie'), cap = 1.1, appuis: (V3 | null)[] = [null, null];
    for (let t = 0; t < 8; t += DT) {
      const { p } = poseClip(BASE, t % D, cap, 0.4, -0.3), ou = bassinDe(p); poserGarde(p, g, ecartsGarde(g, t, e), 1, M, R, 1, true, dans);
      const b = bassinDe(dans); proche(b.x, ou.x, 1e-9, `${nom}, bassin`); proche(b.z, ou.z, 1e-9, `${nom}, bassin`);
      for (const n of [0, 1] as const) {
        const q = piedDe(M, n, dans); assert.ok(q.tendue <= K.commun.jambeTendue + 1e-6, `${nom} (${qui}) à ${t.toFixed(2)} s : jambe tendue à ${q.tendue}`);
        proche(q.bas, e.leves[n], 0.004, `${nom} (${qui}) à ${t.toFixed(2)} s : hauteur du pied ${n}`);
        if (e.leves[n] > 0) continue;
        // Le pied posé tourne un peu avec le clip autour de son avant : cet appui, lui, ne bouge pas de plus d'un centimètre et demi en 8 s.
        const a = (appuis[n] ??= q.appui); proche(Math.hypot(q.appui.x - a.x, q.appui.z - a.z), 0, 0.015, `${nom} (${qui}) à ${t.toFixed(2)} s : glissement du pied ${n}`);
      }
    }
  }
});

test('Gardes personnelles : en marche, les pas sont ceux du clip (le pied qui porte reste au tapis)', () => {
  for (const nom of NOMS) for (const [qui, M] of CORPS) {
    const g = gardeDe(nom)!, dans = vide(), e = ecartsNeufs();
    for (let t = 0; t < dureeFichier(AVANCER, 'reussie'); t += DT) {
      const { p } = poseClip(AVANCER, t), avant = [piedDe(R, 0, p), piedDe(R, 1, p)]; poserGarde(p, g, ecartsGarde(g, t, e, 1, false), 1, M, R, 1, false, dans);
      assert.deepEqual(e.leves, [0, 0]); assert.deepEqual(e.talons, [...g.talons]);
      for (const n of [0, 1] as const) proche(piedDe(M, n, dans).bas, avant[n].bas, 0.002, `${nom} (${qui}) à ${t.toFixed(2)} s : hauteur du pied ${n}`);
    }
  }
});

test('Gardes personnelles : trois silhouettes (haute, basse, mobile)', () => {
  const [haute, basse, mobile] = NOMS.map((n) => gardeDe(n)!), D = dureeFichier(BASE, 'reussie');
  const mesure = (g: GardePerso | null) => {
    let cou = 0, n = 0, haut = 0, min = Infinity, max = -Infinity; const dans = vide(), e = ecartsNeufs();
    for (let t = 0; t < D; t += DT) { const { p } = poseClip(BASE, t); let q = p; if (g) { poserGarde(p, g, ecartsGarde(g, t, e), 1, R, R, 1, true, dans); q = dans; } const c = couDe(q); cou += c; haut += bassinDe(q).y; n++; const x = (q.pieces.brasDroit ?? 0) - (p.pieces.brasDroit ?? 0); min = Math.min(min, x); max = Math.max(max, x); }
    return { cou: cou / n, bassin: haut / n, bras: max - min };
  };
  const c = mesure(null), h = mesure(haute), b = mesure(basse), m = mesure(mobile);
  assert.ok(h.cou > c.cou + 0.12, `la haute : ${h.cou} contre ${c.cou}`); assert.ok(b.cou < c.cou - 0.2, `la basse : ${b.cou} contre ${c.cou}`); assert.ok(b.bassin < c.bassin - 0.15);
  assert.ok(h.cou > m.cou && m.cou > c.cou);
  assert.ok(m.bras > 2 * h.bras && m.bras > 2 * b.bras, 'la mobile bouge bien plus que les deux autres');
  assert.ok(mobile.pas && !haute.pas && !basse.pas);
});

test('Gardes personnelles : la mobile change d’appui, un pied à la fois, et le corps va vers celui qui porte', () => {
  const g = gardeDe('rival')!, P = g.pas!, e = ecartsNeufs(), leve = [0, 0]; let avant = [0, 0];
  for (let t = 0; t < 4 * P.periodeS; t += DT) {
    ecartsGarde(g, t, e); assert.ok(e.leves[0] === 0 || e.leves[1] === 0);
    for (const n of [0, 1]) { leve[n] = Math.max(leve[n], e.leves[n]); assert.ok(Math.abs(e.leves[n] - avant[n]) < P.hautM / 3, 'le pied se lève sans à-coup'); }
    avant = [...e.leves];
  }
  for (const n of [0, 1]) proche(leve[n], P.hautM, P.hautM * 0.05, 'hauteur du pas');
  assert.ok(ecartsGarde(g, P.periodeS / 2 - 0.02, e).roule > 0 && ecartsGarde(g, P.periodeS - 0.02, e).roule < 0);
});

test('Gardes personnelles : « réduire les animations » garde la silhouette et arrête le mouvement ; aucun hasard', () => {
  for (const nom of NOMS) {
    const g = gardeDe(nom)!, a = JSON.stringify(ecartsGarde(g, 0.3, ecartsNeufs(), 0)); assert.equal(JSON.stringify(ecartsGarde(g, 7.9, ecartsNeufs(), 0)), a);
    const e = ecartsGarde(g, 5, ecartsNeufs(), 0); assert.equal(e.haut, g.haut); assert.equal(e.penche, g.penche); assert.deepEqual(e.leves, [0, 0]);
    assert.deepEqual(ecartsGarde(g, 2.2), ecartsGarde(g, 2.2)); assert.notDeepEqual(ecartsGarde(g, 2.2), ecartsGarde(g, 2.35));
  }
});

test('Gardes personnelles : `appuisClip` est bien la place des pieds de la garde filmée', () => {
  const s = [[0, 0], [0, 0]], D = dureeFichier(BASE, 'reussie'); let n = 0;
  for (let t = 0; t < D; t += 0.05, n++) { const { p } = poseClip(BASE, t); for (const c of [0, 1] as const) { const q = piedDe(R, c, p).cheville; s[c][0] += q.x; s[c][1] += q.z; } }
  for (const c of [0, 1]) for (const k of [0, 1]) proche(K.commun.appuisClip[c][k], s[c][k] / n, 0.02, `pied ${c}, ${k ? 'devant' : 'de côté'}`);
});

// ---------- Le branchement dans la scène (src/monde/gardes-perso.ts), sur un squelette fabriqué ----------
/** Un corps à deux jambes, aux mesures du corps de calcul : des os et une peau (deux semelles plates). */
function faux(): Lutteur3D {
  const g = new THREE.Group(), os: THREE.Bone[] = [], pos: number[] = [], idx: number[] = [], w: number[] = [];
  for (const [c, n] of [['Left', 0], ['Right', 1]] as const) {
    const un = (nom: string, v: V3, p: THREE.Object3D) => { const b = new THREE.Bone(); b.name = nom; b.position.set(v.x, v.y, v.z); p.add(b); os.push(b); return b; };
    const M = R[n], pied = un(`${c}Foot`, M.tibia, un(`${c}Shin`, M.cuisse, un(`${c}Leg`, M.hanche, g))); g.updateMatrixWorld(true);
    const k = pied.getWorldPosition(new THREE.Vector3()); for (const [x, z] of [[-0.03, -0.06], [0.03, -0.06], [0, 0.16]]) { pos.push(k.x + x, 0.001, k.z + z); idx.push(os.indexOf(pied), 0, 0, 0); w.push(1, 0, 0, 0); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w, 4));
  const peau = new THREE.SkinnedMesh(geo, new THREE.MeshBasicMaterial()); g.add(peau); g.updateMatrixWorld(true); peau.bind(new THREE.Skeleton(os));
  return { g, pantin: { pieces: {} }, charge: Promise.resolve() } as unknown as Lutteur3D;
}
const posture = (t: number): Posture => { const { p } = poseClip(BASE, t); return { pos: new THREE.Vector3(p.pos.x, p.pos.y, p.pos.z), quat: new THREE.Quaternion(p.quat.x, p.quat.y, p.quat.z, p.quat.w), pieces: p.pieces, doigts: [[0.1, 0.2], [0.3, 0.4]] }; };
/** Ce que fait la scène : elle écrit les pièces de la pose montrée dans le corps. */
const montrer = (L: Lutteur3D, p: Posture) => { for (const [n, q] of Object.entries(L.pantin!.pieces)) q.o.rotation[q.axe] = q.repos + q.sens * (p.pieces[n] ?? 0); };

test('Gardes personnelles : les jambes et la semelle se lisent dans le modèle', () => {
  const M = mesurerCorps(faux().g)!; assert.ok(M);
  for (const n of [0, 1]) { proche(M[n].hanche.y, R[n].hanche.y, 1e-6, 'hanche'); proche(M[n].cuisse.y, R[n].cuisse.y, 1e-6, 'cuisse'); proche(M[n].tibia.y, R[n].tibia.y, 1e-6, 'tibia'); proche(M[n].avant[1], 0.16, 1e-6, 'avant du pied'); }
  assert.equal(mesurerCorps(new THREE.Group()), null);
});

test('Gardes personnelles : elle s’installe en fondu, se réinstalle après une prise, et ne crée pas d’objet à chaque image', async () => {
  const L = faux(), autreL = faux(); assert.equal(creerGardesPerso(['aventurier-sport', 'aventuriere'], [L, autreL], 1), null);
  const G = creerGardesPerso(['aventurier-sport', 'pedro'], [autreL, L], 1)!, commune = posture(0); assert.equal(G.appliquer(1, commune, 'garde-base', 0), commune, 'pas encore chargé : la garde commune');
  await L.charge; await new Promise((f) => setImmediate(f));
  assert.equal(G.appliquer(0, commune, 'garde-base', 0), commune, 'celui qui n’a pas de garde à lui rend la même pose');
  const objets = new Set<Posture>(), hauts: number[] = []; let t = 0;
  const jouer = (s: number, clip = 'garde-base') => { for (let i = 0; i < Math.round(s / DT); i++) { t += DT; const p = G.appliquer(1, posture(t % 3.9), clip, t); objets.add(p); hauts.push(bassinDe(p).y); montrer(L, p); } };
  jouer(1); assert.equal(objets.size, 1);
  const saut = () => { let m = 0; for (let i = 1; i < hauts.length; i++) m = Math.max(m, Math.abs(hauts[i] - hauts[i - 1])); return m; };
  assert.ok(saut() < 0.03, `pas de saut à l’entrée : ${saut()}`); const installe = hauts.at(-1)!, d = [...objets][0]; assert.deepEqual(d.doigts, [[0.1, 0.2], [0.3, 0.4]]);
  // Il se met à marcher : l'autre pose gardée, pour que la scène parte en fondu de celle-ci sans qu'elle bouge.
  const fige = JSON.stringify(d); jouer(0.5, 'garde-avancer'); assert.equal(objets.size, 2); assert.equal(JSON.stringify(d), fige); jouer(0.5);
  assert.equal(objets.size, 2);
  // Une prise passe (le corps ne montre plus cette garde) : elle repart de la garde commune.
  montrer(L, commune); t += DT; const p = posture(t % 3.9), y = bassinDe(p).y; proche(bassinDe(G.appliquer(1, p, 'garde-base', t)).y, y, 0.002, 'après une prise'); assert.ok(installe < y - 0.15);
});
