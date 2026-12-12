import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { gestesSuivants, mouvementDeplacement, mouvementPersonnage, sansGeste } from '../src/moteur/animations-monde';

const A = REGLES.monde.animations;
const proche = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test("mouvements : à l'arrêt, l'attente à cadence normale", () => {
  assert.deepEqual(mouvementDeplacement(0), { clip: A.attente, cadence: 1 });
});
test('mouvements : le joueur qui marche joue la marche, celui qui court joue la course', () => {
  assert.equal(mouvementDeplacement(REGLES.monde.vitesseMarche).clip, A.marche.clip);
  assert.equal(mouvementDeplacement(REGLES.monde.vitesseCourse).clip, A.course.clip);
});
test('mouvements : un personnage qui se promène marche, celui qui fait son tour aussi', () => {
  assert.equal(mouvementDeplacement(REGLES.monde.pnj.vitesse).clip, A.marche.clip);
  assert.equal(mouvementDeplacement(REGLES.monde.pnj.tour.vitesse).clip, A.marche.clip);
});
test('mouvements : la cadence suit la vitesse', () => {
  assert.equal(mouvementDeplacement(A.marche.vitesse).cadence, 1);
  proche(mouvementDeplacement(A.marche.vitesse * 1.2).cadence, 1.2);
  proche(mouvementDeplacement(A.marche.vitesse * 0.8).cadence, 0.8);
});
test('mouvements : la cadence ne sort pas de ses bornes', () => {
  assert.equal(mouvementDeplacement(0.01).cadence, A.cadence[0]);
  assert.equal(mouvementDeplacement(A.seuilCourse - 0.01).cadence, A.cadence[1]);
  assert.equal(mouvementDeplacement(1000).cadence, A.cadence[1]);
});
test('mouvements : le fichier contient ceux que la règle demande, et reste léger', () => {
  const f = readFileSync('src/monde/animations/gabarit.glb');
  const json = JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12)).toString('utf8')) as { animations: { name: string }[] };
  const noms = json.animations.map((a) => a.name);
  for (const clip of [A.attente, A.marche.clip, A.course.clip, A.salut.clip, A.hoche.clip, A.parle]) assert.ok(noms.includes(clip), clip);
  assert.ok(f.length <= A.poidsMax);
});

test('gestes : le joueur arrive près du personnage, il le salue une fois', () => {
  let e = gestesSuivants(sansGeste(), false, false, 100);
  assert.equal(mouvementPersonnage(e, 0).clip, A.attente);
  e = gestesSuivants(e, true, false, 101);
  assert.equal(mouvementPersonnage(e, 0).clip, A.salut.clip);
  e = gestesSuivants(e, true, false, 101 + A.salut.duree - 0.1);
  assert.equal(mouvementPersonnage(e, 0).clip, A.salut.clip);
  e = gestesSuivants(e, true, false, 101 + A.salut.duree);
  assert.equal(mouvementPersonnage(e, 0).clip, A.attente);
});
test('gestes : il ne salue pas de nouveau avant la pause', () => {
  let e = gestesSuivants(sansGeste(), true, false, 10);
  e = gestesSuivants(e, false, false, 15);
  e = gestesSuivants(e, true, false, 10 + A.salut.pause - 1);
  assert.equal(e.geste, null);
  e = gestesSuivants(e, false, false, 10 + A.salut.pause);
  e = gestesSuivants(e, true, false, 10 + A.salut.pause + 1);
  assert.equal(e.geste, A.salut.clip);
});
test('gestes : il parle tant que sa fenêtre est ouverte, puis hoche la tête une fois', () => {
  let e = gestesSuivants(sansGeste(), true, false, 10);
  e = gestesSuivants(e, true, true, 11);
  assert.equal(mouvementPersonnage(e, 0).clip, A.parle);
  e = gestesSuivants(e, true, false, 20);
  assert.equal(mouvementPersonnage(e, 0).clip, A.hoche.clip);
  e = gestesSuivants(e, true, false, 20 + A.hoche.duree);
  assert.equal(mouvementPersonnage(e, 0).clip, A.attente);
});
test('gestes : sans geste, un personnage qui se promène marche', () => {
  assert.equal(mouvementPersonnage(sansGeste(), REGLES.monde.pnj.vitesse).clip, A.marche.clip);
});
