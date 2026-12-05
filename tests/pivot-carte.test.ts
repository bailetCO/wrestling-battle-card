import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur';
import { anglePivot, angleRetour, estAppui, montreDos } from '../src/page/pivot-carte';

test('pivot de la carte : l\'angle suit le doigt, dans les deux sens', () => {
  const d = REGLES.collection.pivotDegresParLargeur;
  assert.equal(anglePivot(0, 140), 0);
  assert.equal(anglePivot(140, 140), d);
  assert.equal(anglePivot(-70, 140), -d / 2);
  assert.equal(anglePivot(50, 0), 0); // carte pas encore mesurée
});

test('pivot de la carte : le dos se voit à mi-tour, la face avant et après', () => {
  assert.equal(montreDos(0), false);
  assert.equal(montreDos(80), false);
  assert.equal(montreDos(120), true);
  assert.equal(montreDos(180), true);
  assert.equal(montreDos(-180), true);
  assert.equal(montreDos(300), false);
  assert.equal(montreDos(540), true);
});

test('pivot de la carte : au lâcher, elle revient de face par le plus court chemin', () => {
  assert.equal(angleRetour(40), 0);
  assert.equal(angleRetour(-40), 0);
  assert.equal(angleRetour(200), 360);
  assert.equal(angleRetour(-200), -360);
  assert.equal(angleRetour(170), 0);
  for (const a of [10, 170, 190, 500, -500]) assert.equal(montreDos(angleRetour(a)), false);
});

test('pivot de la carte : un doigt presque immobile est un appui (la carte s\'ouvre)', () => {
  const s = REGLES.collection.pivotSeuilAppuiPx;
  assert.equal(estAppui(0, 0), true);
  assert.equal(estAppui(s - 1, 0), true);
  assert.equal(estAppui(s, 0), false);
  assert.equal(estAppui(0, s + 4), false);
});
