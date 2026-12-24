import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancerCouche, coucheNeuve, ecartAngle, entre, ressort, type EntreeCouche } from '../src/moteur/anim-couches';

const K = REGLES.combat3d.tapisLibre.animCouches, DT = 1 / 60;
const entree = (x: number, z = 0, autres: Partial<EntreeCouche> = {}): EntreeCouche => ({
  pos: { x, z }, cap: Math.PI / 2, adv: { x: x + 2, z }, advVit: { x: 0, z: 0 }, gesteAdverse: null, mordu: 0, actif: true, dureeBase: 5, dureeAvance: 5, ...autres,
});
/** Joue `n` images ; `place(i)` : la place du lutteur à l'image i (il regarde +x, vers l'autre). */
const jouer = (n: number, place: (i: number) => { x: number; z: number }, autres: (i: number) => Partial<EntreeCouche> = () => ({})) => {
  const c = coucheNeuve(); let s = avancerCouche(c, entree(place(0).x, place(0).z, autres(0)), DT);
  for (let i = 1; i < n; i++) s = avancerCouche(c, entree(place(i).x, place(i).z, autres(i)), DT);
  return { c, s };
};

test('WBC-ANIM : un ressort amorti arrive sur sa cible, au même endroit à 30 ou 120 images par seconde', () => {
  const a = { x: 0, v: 0 }, b = { x: 0, v: 0 };
  for (let i = 0; i < 60; i++) ressort(a, 1, 12, 1, 1 / 30);
  for (let i = 0; i < 240; i++) ressort(b, 1, 12, 1, 1 / 120);
  assert.ok(Math.abs(a.x - 1) < 1e-3 && Math.abs(b.x - 1) < 1e-3);
  assert.ok(Math.abs(a.x - b.x) < 1e-3);
});

test('WBC-ANIM : les angles se comparent par le plus court chemin', () => {
  assert.ok(Math.abs(ecartAngle(3, -3) - (2 * Math.PI - 6)) < 1e-9);
  assert.ok(Math.abs(ecartAngle(0.2, 0.5) - 0.3) < 1e-9);
  assert.equal(entre(2, 1, 3), 0); assert.equal(entre(2, 1, 0.5), 1);
});

test('WBC-ANIM : immobile, la couche entre en fondu, sans pencher ni tourner', () => {
  const { s } = jouer(Math.ceil(K.poidsS / DT) + 2, () => ({ x: 0, z: 0 }));
  assert.equal(s.poids, 1);
  assert.ok(Math.abs(s.penche) < 1e-6 && Math.abs(s.roule) < 1e-6 && Math.abs(s.torsion) < 1e-6);
  assert.equal(s.mouvement, 0);
  assert.ok(Math.abs(s.souffle) <= K.souffle.amp[1]);
});

test('WBC-ANIM : il accélère vers l’autre, il se penche en avant ; au freinage, en arrière', () => {
  const v = (i: number) => Math.min(1.5, i * DT * 6); // 0 → 1,5 m/s en 0,25 s
  let x = 0; const avance = jouer(20, (i) => ({ x: (x += v(i) * DT), z: 0 }));
  assert.ok(avance.s.penche > 0.02, `penché en avant : ${avance.s.penche}`);
  // Il roule à 1,5 m/s, puis s'arrête net.
  const c = coucheNeuve(); x = 0; let s = avancerCouche(c, entree(0), DT);
  for (let i = 0; i < 60; i++) s = avancerCouche(c, entree((x += 1.5 * DT)), DT);
  let min = 0; for (let i = 0; i < 20; i++) { s = avancerCouche(c, entree(x), DT); min = Math.min(min, s.penche); }
  assert.ok(min < -0.02, `penché en arrière au freinage : ${min}`);
  assert.ok(min >= -K.penche.arriereMax - 0.05);
});

test('WBC-ANIM : en pas chassé, les hanches tournent vers où il va et le buste reste face à l’autre', () => {
  let z = 0; const { s } = jouer(60, () => ({ x: 0, z: (z -= 0.8 * DT) })); // il regarde +x : sa droite est −z
  assert.ok(Math.abs(ecartAngle(Math.PI / 2, s.cap)) > 0.05, 'le bassin a tourné');
  assert.ok(Math.abs(ecartAngle(Math.PI / 2, s.cap + s.torsion)) < 0.02, 'le buste regarde toujours l’autre');
  assert.ok(s.mouvement > 0.9, 'la garde qui avance');
});

test('WBC-ANIM : de près, la garde descend et les bras montent ; de loin, rien', () => {
  const pres = jouer(90, () => ({ x: 0, z: 0 }), () => ({ adv: { x: 1, z: 0 } })).s, loin = jouer(90, () => ({ x: 0, z: 0 }), () => ({ adv: { x: 4, z: 0 } })).s;
  assert.ok(pres.baisse > 0.03 && pres.bras > 0.2, `près : baisse ${pres.baisse}, bras ${pres.bras}`);
  assert.ok(loin.baisse < 1e-3 && loin.bras === 0);
});

// Le sursaut (Corentin, 23/12/2026 : « on peut exagérer son mouvement pour qu'on voie qu'il a été feinté »), joué comme dans les règles :
// l'autre feinte pendant `elanS`, puis, si la feinte réussit, celui qui la reçoit est « ouvert » `ouvertS` secondes.
const F = REGLES.combat3d.tapisLibre.preparer.feinte, S = K.sursaut;
const feinter = (mord: boolean, dt = DT, duree = 2.5, dist = 2) => {
  const c = coucheNeuve(), poses: ReturnType<typeof avancerCouche>[] = [], n0 = Math.round(1 / dt), adv = { x: dist, z: 0 };
  for (let i = -n0; i * dt < duree; i++) {
    const t = i * dt, s = avancerCouche(c, entree(0, 0, { adv, gesteAdverse: t >= 0 && t < F.elanS ? t : null, mordu: mord && t >= F.elanS ? Math.max(0, F.ouvertS - (t - F.elanS)) : 0 }), dt);
    if (i >= 0) poses.push({ ...s, touches: [...s.touches], vit: { ...s.vit } });
  }
  return { poses, a: (t: number) => poses[Math.round(t / dt)] };
};

test('WBC-ANIM : feinté, il se jette en défense (bassin bas et en arrière, bras tendus, jambe avant qui recule), le tient, puis revient en garde', () => {
  const r = feinter(true), fort = r.a(F.elanS + 0.3), avant = r.poses[0], fin = r.a(2.3);
  assert.ok(fort.baisse - avant.baisse > 0.1 && fort.recul > 0.12 && fort.jambe > 0.2, `bassin ${fort.baisse - avant.baisse}, recul ${fort.recul}, jambe ${fort.jambe}`);
  assert.ok(fort.tendus > 0.9 && fort.buste > 0.1, `bras tendus à ${fort.tendus}, buste ${fort.buste}`);
  assert.ok(r.a(F.elanS + S.mordu.tenuS).recul > 0.9 * S.mordu.recul, 'il le tient : on a le temps de le voir');
  for (const [n, x] of Object.entries({ recul: fin.recul, jambe: fin.jambe, buste: fin.buste, bras: fin.tendus, baisse: fin.baisse - avant.baisse })) assert.ok(Math.abs(x) < 0.01, `${n} revenu en garde : ${x}`);
});

test('WBC-ANIM : « ouvert » sans que l’autre ait rien lancé (le guide de l’entraînement), il ne sursaute pas', () => {
  const c = coucheNeuve(); for (let i = 0; i < 60; i++) avancerCouche(c, entree(0, 0), DT);
  for (let i = 0; i < 90; i++) assert.equal(avancerCouche(c, entree(0, 0, { mordu: 1.2 }), DT).recul, 0);
});

test('WBC-ANIM : une feinte manquée ou une attaque ne montrent que l’alerte, la même : rien ne trahit la feinte', () => {
  const rate = feinter(false), reussie = feinter(true);
  for (const p of rate.poses) assert.ok(p.recul === 0 && p.jambe === 0 && p.buste === 0 && p.tendus === 0);
  for (let t = 0; t < F.elanS - DT; t += DT) assert.deepEqual(rate.a(t), reussie.a(t), `avant la fin de la feinte (${t.toFixed(2)} s), les deux se ressemblent`);
  assert.ok(rate.a(0.25).penche < -0.03 && rate.a(0.25).baisse > rate.poses[0].baisse + 0.01, 'il est en alerte');
});

test('WBC-ANIM : le sursaut n’est jamais coupé net (l’ancien tombait de 7 cm en quatre images à la fin de la feinte)', () => {
  for (const mord of [true, false]) {
    const { poses } = feinter(mord);
    for (let i = 2; i < poses.length; i++) for (const n of ['baisse', 'penche', 'recul', 'jambe', 'tendus', 'buste'] as const) {
      const a = poses[i - 1][n] - poses[i - 2][n], b = poses[i][n] - poses[i - 1][n], amplitude = n === 'penche' ? Math.abs(S.alerte.penche) : n === 'tendus' ? 1 : S.mordu[n];
      assert.ok(Math.abs(b - a) < 0.07 * amplitude, `${n}, image ${i} : sa vitesse change de ${((100 * Math.abs(b - a)) / amplitude).toFixed(1)} % de l'amplitude d'une image à l'autre`);
    }
  }
});

test('WBC-ANIM : feinté deux fois de suite, il mord deux fois, sans saut ; et le même mouvement à 30 et 120 images par seconde', () => {
  const c = coucheNeuve(); let m = 0, max2 = 0, avant = 0;
  for (let i = 0; i < 240; i++) {
    const t = i * DT; m = i === 0 || i === 60 ? F.ouvertS : Math.max(0, m - DT);
    const r = avancerCouche(c, entree(0, 0, { mordu: m, gesteAdverse: i === 59 ? 0.28 : i === 0 ? 0.3 : null }), DT).recul;
    assert.ok(Math.abs(r - avant) < 0.2 * S.mordu.recul, `pas de saut (image ${i})`); avant = r;
    if (t > 1.1) max2 = Math.max(max2, r);
  }
  assert.ok(max2 > 0.9 * S.mordu.recul, 'la deuxième fois aussi');
  const lent = feinter(true, 1 / 30), vite = feinter(true, 1 / 120);
  for (const t of [0.2, 0.4, 0.6, 0.8, 1, 1.4]) assert.ok(Math.abs(lent.a(t).recul - vite.a(t).recul) < 0.2 * S.mordu.recul, `à ${t} s : ${lent.a(t).recul} et ${vite.a(t).recul}`);
});

test('WBC-ANIM : une place qui saute (replacement) ne fait pas de vitesse ; la couche sort en fondu ; elle ne touche pas à ce qu’elle lit', () => {
  const c = coucheNeuve(); avancerCouche(c, entree(0), DT); avancerCouche(c, entree(0.01), DT);
  const lu = Object.freeze({ ...entree(2), pos: Object.freeze({ x: 2, z: 0 }), adv: Object.freeze({ x: 4, z: 0 }), advVit: Object.freeze({ x: 0, z: 0 }) });
  const s = avancerCouche(c, lu, DT);
  assert.deepEqual(s.vit, { x: 0, z: 0 });
  for (let i = 0; i < Math.ceil(K.poidsS / DT) + 2; i++) avancerCouche(c, { ...entree(2), actif: false }, DT);
  assert.equal(c.poids, 0);
});

test('WBC-ANIM : les mêmes entrées donnent exactement les mêmes poses', () => {
  const a = jouer(200, (i) => ({ x: Math.sin(i / 30), z: Math.cos(i / 47) }), (i) => ({ gesteAdverse: i % 90 < 20 ? (i % 90) * DT : null })).s;
  const b = jouer(200, (i) => ({ x: Math.sin(i / 30), z: Math.cos(i / 47) }), (i) => ({ gesteAdverse: i % 90 < 20 ? (i % 90) * DT : null })).s;
  assert.deepEqual(a, b);
});

// La cinématique inverse à deux os (src/monde/anim-couches.ts), sur une jambe faite de trois os Three.js, sans navigateur.
import * as THREE from 'three';
import { deuxOs } from '../src/monde/anim-couches';
const jambe = () => {
  const bassin = new THREE.Object3D(), cuisse = new THREE.Bone(), genou = new THREE.Bone(), pied = new THREE.Bone();
  bassin.add(cuisse); cuisse.add(genou); genou.add(pied);
  cuisse.position.set(0.1, 1, 0); genou.position.set(0, -0.45, 0); pied.position.set(0, -0.43, 0);
  cuisse.rotation.x = -0.2; genou.rotation.x = 0.4; pied.rotation.x = -0.2; // le genou plié vers l'avant
  bassin.updateMatrixWorld(true);
  return { bassin, cuisse, genou, pied };
};
const DEVANT = new THREE.Vector3(0, 0, 1), monde = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

test('WBC-ANIM : la jambe pose la cheville exactement sur la cible, garde ses longueurs et l’orientation de la semelle', () => {
  const j = jambe(), semelle = j.pied.getWorldQuaternion(new THREE.Quaternion()), cible = new THREE.Vector3(0.18, 0.25, 0.12);
  deuxOs(j.cuisse, j.genou, j.pied, cible, DEVANT);
  assert.ok(monde(j.pied).distanceTo(cible) < 1e-4, `écart ${monde(j.pied).distanceTo(cible)}`);
  assert.ok(Math.abs(monde(j.cuisse).distanceTo(monde(j.genou)) - 0.45) < 1e-6 && Math.abs(monde(j.genou).distanceTo(monde(j.pied)) - 0.43) < 1e-6);
  assert.ok(j.pied.getWorldQuaternion(new THREE.Quaternion()).angleTo(semelle) < 1e-4, 'la semelle garde son orientation');
});

test('WBC-ANIM : une cible hors de portée donne une jambe tendue vers elle, sans NaN, même 200 fois de suite', () => {
  const j = jambe(), loin = new THREE.Vector3(0.1, -2, 0.5);
  deuxOs(j.cuisse, j.genou, j.pied, loin, DEVANT);
  const h = monde(j.cuisse), p = monde(j.pied), vers = loin.clone().sub(h).normalize();
  assert.ok(h.distanceTo(p) > 0.879 && h.distanceTo(p) <= 0.88 + 1e-9, 'tendue (presque toute sa longueur)');
  assert.ok(p.clone().sub(h).normalize().angleTo(vers) < 1e-3, 'dans la direction de la cible');
  for (let i = 0; i < 200; i++) {
    deuxOs(j.cuisse, j.genou, j.pied, new THREE.Vector3(0.1 + 0.3 * Math.sin(i), 0.2 + 0.3 * Math.cos(i / 3), 0.4 * Math.sin(i / 7)), DEVANT);
    for (const o of [j.cuisse, j.genou, j.pied]) assert.ok([o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w].every(Number.isFinite) && Math.abs(o.quaternion.length() - 1) < 1e-6);
  }
});

// Étape 1 bis (23/12/2026) : rien n'est créé à chaque image (fluidité sur téléphone), et l'option qui l'allume.
import { readFileSync } from 'node:fs';
import { corpsFichier, imageFichier, type FichierClip } from '../src/moteur/clip-fichier';
import { etatMesure } from '../src/moteur/tapis-libre-mesure';
import { creerCouches } from '../src/monde/anim-couches';
import type { Lutteur3D, Posture } from '../src/monde/lutteurs3d';
import type { PosePantin } from '../src/moteur/action-monde';
const lireClip = (n: string) => JSON.parse(readFileSync(new URL(`../public/clips/${n}.json`, import.meta.url), 'utf8')) as FichierClip;

test('WBC-ANIM : la garde relue sans créer d’objet est exactement celle de la lecture ordinaire, pour les deux corps', () => {
  for (const nom of ['garde-base', 'garde-avancer']) {
    const f = lireClip(nom), p: PosePantin = { haut: 9, penche: 9, tourne: 9, cote: 9, roule: 9, pieces: {} };
    for (const t of [-1, 0, 0.013, 0.777, 1.5, 3.999, 99]) {
      const i = imageFichier(f, 'reussie', t)!;
      assert.ok(corpsFichier(f, 'reussie', t, 'a', p)); assert.deepEqual(p, i.attaquant);
      assert.ok(corpsFichier(f, 'reussie', t, 'd', p)); assert.deepEqual(p, i.defenseur);
    }
    assert.equal(corpsFichier(f, 'ratee' as never, 0, 'a', p), false);
  }
});

/** Un lutteur sans squelette utile (la silhouette) : la couche pose quand même la garde. */
const silhouette = (): Lutteur3D => ({ g: new THREE.Group(), pantin: null, doigts: { Gauche: [], Droit: [] }, charge: Promise.resolve() });
const lecture = (_c: string, t: number, _j: number, pos: { x: number; z: number }, _cap: number, dans: Posture): Posture => { dans.pos.set(pos.x, 0, pos.z); dans.quat.identity(); dans.pieces.brasGauche = t; dans.pieces.buste = 0.5; return dans; };

test('WBC-ANIM : en garde, la même pose est remplie à chaque image ; après un geste, une pose neuve (celle que la scène garde pour son fondu ne bouge plus)', () => {
  const e = etatMesure(), c = creerCouches([silhouette(), silhouette()], 1, lecture), durees: [number, number] = [5, 5];
  const a = c.garde(0, e, DT, durees)!; c.apres(0, e, DT, true);
  const b = c.garde(0, e, DT, durees)!; c.apres(0, e, DT, true);
  assert.equal(a, b, 'le même objet');
  const bras = b.pieces.brasGauche, y = b.pos.y;
  c.apres(0, e, DT, false); // un geste : la couche ne pose pas ce lutteur
  const n = c.garde(0, e, DT, durees)!;
  assert.notEqual(n, b, 'une pose neuve à la reprise'); assert.equal(b.pieces.brasGauche, bras); assert.equal(b.pos.y, y);
  c.remettre();
  assert.notEqual(c.garde(0, e, DT, durees), n, 'une revanche repart d’une pose neuve');
});

test('WBC-ANIM : les corrections ne s’additionnent pas d’une image à l’autre dans la pose remplie de nouveau', () => {
  const e = etatMesure(), c = creerCouches([silhouette(), silhouette()], 1, lecture);
  let p: Posture | null = null; for (let i = 0; i < 600; i++) { p = c.garde(0, e, DT, [5, 5]); c.apres(0, e, DT, true); }
  assert.equal(p!.pieces.buste, 0.5);
  for (const [n, x] of Object.entries(p!.pieces)) assert.ok(Math.abs(x) < 6 && Number.isFinite(x), `${n} : ${x}`);
  assert.ok(Math.abs(p!.pieces.tourneBuste) <= K.torsionMax);
});

// Relecture du 23/12/2026 (matin) : au retour d'une prise, les pieds restaient en l'air 3 s (la hauteur du tapis était lissée depuis
// un corps encore couché). La couche est jouée ici sur un vrai squelette de jambes, comme dans la scène.
/** Un lutteur avec ses deux jambes, son buste et sa tête (les os que la couche corrige). */
function squelette() {
  const g = new THREE.Group(), os = (nom: string, parent: THREE.Object3D, x: number, y: number, z: number) => { const b = new THREE.Bone(); b.name = nom; b.position.set(x, y, z); parent.add(b); return b; };
  const hanches = os('Hips', g, 0, 0.93, 0), buste = os('Spine01', os('Spine', hanches, 0, 0.1, 0), 0, 0.2, 0); os('Head', buste, 0, 0.3, 0);
  const jambes = (['Left', 'Right'] as const).map((c, i) => { const cuisse = os(`${c}Leg`, hanches, i ? -0.12 : 0.12, 0, 0), genou = os(`${c}Shin`, cuisse, 0, -0.45, 0), pied = os(`${c}Foot`, genou, 0, -0.43, 0), orteil = os(`${c}Toe`, pied, 0, -0.05, 0.12); return { cuisse, genou, pied, orteil }; });
  /** La pose du clip, que le pantin réécrit à chaque image (jambes fléchies, orteils au ras du tapis). */
  const clip = () => { for (const j of jambes) { j.cuisse.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.4); j.genou.rotation.set(0.8, j.genou.rotation.y, j.genou.rotation.z); j.pied.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.4); } };
  clip(); g.updateMatrixWorld(true);
  const L = { g, pantin: {}, doigts: { Gauche: [], Droit: [] }, charge: Promise.resolve() } as unknown as Lutteur3D;
  return { L, g, jambes, clip, orteils: () => { g.updateMatrixWorld(true); return jambes.map((j) => monde(j.orteil).y); }, tetes: () => g.getObjectByName('Head')!.quaternion.toArray() };
}

for (const [cas, haut] of [['couché plus haut que le tapis', 0.35], ['encore sous sa hauteur de garde', -0.2]] as const) test(`WBC-ANIM : de retour en garde (${cas}), les orteils retrouvent la hauteur du clip en moins d’une seconde`, () => {
  const e = etatMesure(), a = squelette(), b = squelette(), c = creerCouches([a.L, b.L], 1, lecture), sol = a.orteils()[0];
  for (let i = 0; i < 60; i++) { a.clip(); a.g.position.y = haut; c.apres(0, e, DT, false); }
  let pire = 0, dernier = 0;
  for (let i = 0; i < 180; i++) {
    const t = i * DT, p = c.garde(0, e, DT, [5, 5])!;
    a.clip(); a.g.position.set(p.pos.x, p.pos.y + haut * Math.max(0, 1 - t / 0.35), p.pos.z); // le fondu de la scène : le corps se relève
    const avant = a.orteils(); c.apres(0, e, DT, true);
    const apres = a.orteils(), ecart = Math.max(...apres.map((y, n) => Math.abs(y - avant[n])));
    if (t > 0.35) { pire = Math.max(pire, ...apres.map((y) => Math.abs(y - sol))); if (pire > 0.05 && Math.max(...apres.map((y) => Math.abs(y - sol))) > 0.05) dernier = t; }
    assert.ok(Number.isFinite(ecart));
  }
  assert.ok(dernier < 1, `un pied reste à plus de 5 cm de sa hauteur jusqu'à ${dernier.toFixed(2)} s (pire : ${(pire * 100).toFixed(1)} cm)`);
});

test('WBC-ANIM : sur un squelette, rien ne s’additionne d’une image à l’autre et l’état du combat n’est jamais écrit', () => {
  const e = etatMesure(), a = squelette(), b = squelette(), c = creerCouches([a.L, b.L], 1, lecture), avant = JSON.stringify(e);
  const image = () => { const p = c.garde(0, e, DT, [5, 5])!; a.clip(); a.g.getObjectByName('Head')!.quaternion.identity(); a.g.position.copy(p.pos); c.apres(0, e, DT, true); };
  for (let i = 0; i < 1200; i++) image();
  assert.equal(JSON.stringify(e), avant, 'la couche lit le combat, elle ne l’écrit jamais');
  for (const n of ['Spine', 'Spine01', 'Head']) assert.ok(a.g.getObjectByName(n)!.quaternion.angleTo(new THREE.Quaternion()) < 0.2, `${n} : la respiration ne s'accumule pas`);
  for (const j of a.jambes) assert.ok(j.genou.rotation.x > 0.2 && j.genou.rotation.x < 1.6, `genou plié de ${j.genou.rotation.x}`);
  // Effacée (une prise) : les os qu'elle corrige reviennent au repos.
  for (let i = 0; i < 60; i++) { a.clip(); c.apres(0, e, DT, false); }
  for (const j of a.jambes) assert.ok(Math.abs(j.genou.rotation.y) < 1e-6 && Math.abs(j.genou.rotation.z) < 1e-6);
  assert.ok(a.g.getObjectByName('Spine')!.quaternion.angleTo(new THREE.Quaternion()) < 1e-6);
});
