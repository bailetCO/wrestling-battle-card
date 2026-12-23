import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancerCouche, coucheNeuve, ecartAngle, entre, ressort, type EntreeCouche } from '../src/moteur/anim-couches';

const K = REGLES.combat3d.tapisLibre.animCouches, DT = 1 / 60;
const entree = (x: number, z = 0, autres: Partial<EntreeCouche> = {}): EntreeCouche => ({
  pos: { x, z }, cap: Math.PI / 2, adv: { x: x + 2, z }, advVit: { x: 0, z: 0 }, gesteAdverse: null, actif: true, dureeBase: 5, dureeAvance: 5, ...autres,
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

test('WBC-ANIM : l’autre lance un geste, il sursaute (bassin plus bas, buste en arrière), puis se remet', () => {
  const geste = (i: number) => ({ gesteAdverse: i >= 30 ? (i - 30) * DT : null });
  const pendant = jouer(40, () => ({ x: 0, z: 0 }), geste).s, apres = jouer(160, () => ({ x: 0, z: 0 }), (i) => ({ gesteAdverse: i >= 30 && i < 60 ? (i - 30) * DT : null })).s;
  assert.ok(pendant.baisse > 0.01 && pendant.penche < -0.03, `sursaut : ${pendant.baisse}, ${pendant.penche}`);
  assert.ok(apres.baisse < 0.005 && Math.abs(apres.penche) < 0.01);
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
