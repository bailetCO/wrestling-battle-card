// Monde ouvert, étape 1 (socle) : déplacement du personnage au doigt, sans affichage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancer, ecartAngle, intention, nouveauPersonnage, placeCamera, rapprocher, resterSurIle } from '../src/moteur/monde';

const R = REGLES.monde;
const proche = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('un simple appui (glissement trop court) ne fait pas bouger', () => {
  assert.equal(intention(R.glisserMin - 1, 0).vitesse, 0);
  const p = avancer(nouveauPersonnage(), 3, 2, 0.05);
  assert.deepEqual([p.x, p.z, p.vitesse], [0, 0, 0]);
});

test('petit glissement = marche, grand glissement = course, jamais plus vite que la course', () => {
  proche(intention(R.glisserMin, 0).vitesse, R.vitesseMarche);
  proche(intention(R.glisserCourse, 0).vitesse, R.vitesseCourse);
  proche(intention(R.glisserCourse * 5, 0).vitesse, R.vitesseCourse);
  const milieu = intention((R.glisserMin + R.glisserCourse) / 2, 0).vitesse;
  assert.ok(milieu > R.vitesseMarche && milieu < R.vitesseCourse);
});

test('glisser vers le haut de l\'écran fait aller vers le nord (z diminue), vers la droite vers l\'est', () => {
  const haut = avancer(nouveauPersonnage(), 0, -100, 0.1);
  assert.ok(haut.z < 0);
  proche(haut.x, 0);
  proche(haut.z, -R.vitesseCourse * 0.1);
  const droite = avancer(nouveauPersonnage(), 100, 0, 0.1);
  assert.ok(droite.x > 0);
});

test('lâcher le doigt arrête le personnage', () => {
  const p = avancer(avancer(nouveauPersonnage(), 100, 0, 0.1), 0, 0, 0.1);
  assert.equal(p.vitesse, 0);
  proche(p.x, R.vitesseCourse * 0.1);
});

test('le personnage reste sur l\'île, à la marge du bord de l\'eau', () => {
  let p = nouveauPersonnage();
  for (let i = 0; i < 400; i++) p = avancer(p, 100, 0, R.pasMax);
  proche(Math.hypot(p.x, p.z), R.rayonIle - R.margeBord, 1e-6);
  assert.deepEqual(resterSurIle({ x: 1, z: 2 }), { x: 1, z: 2 });
});

test('un temps d\'image très long (téléphone qui rame) est coupé à pasMax', () => {
  const p = avancer(nouveauPersonnage(), 100, 0, 5);
  proche(p.x, R.vitesseCourse * R.pasMax);
  assert.equal(avancer(nouveauPersonnage(), 100, 0, -1).x, 0);
});

test('le personnage se tourne vers où il va, sans dépasser rotationMax par seconde', () => {
  // Départ face au sud (angle 0), on part vers le nord : demi-tour de π.
  const p = avancer(nouveauPersonnage(), 0, -100, 0.05);
  proche(Math.abs(p.angle), R.rotationMax * 0.05);
  let q = nouveauPersonnage();
  for (let i = 0; i < 20; i++) q = avancer(q, 100, 0, 0.05); // vers l'est
  proche(q.angle, Math.PI / 2);
  proche(ecartAngle(3, -3), 2 * Math.PI - 6);
});

test('caméra : derrière et au-dessus du personnage, elle le rattrape en douceur sans le dépasser', () => {
  assert.deepEqual(placeCamera({ x: 2, z: 3 }), { x: 2, y: R.camera.hauteur, z: 3 + R.camera.recul });
  const v = rapprocher(0, 10, 0.05);
  assert.ok(v > 0 && v < 10);
  assert.ok(rapprocher(0, 10, 10) <= 10);
  assert.equal(rapprocher(4, 4, 0.05), 4);
});
