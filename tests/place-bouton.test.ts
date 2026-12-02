import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choisirPlace, recouvrement } from '../src/page/place-bouton';

const c = (x: number, y: number) => ({ x, y, w: 34, h: 34 });

test('bouton 🐞 : garde la première place quand elle est libre', () => {
  assert.equal(choisirPlace([c(8, 600), c(300, 600)], [{ x: 100, y: 100, w: 50, h: 50 }]), 0);
});

test('bouton 🐞 : quitte une place occupée par un bouton ou un texte', () => {
  const lien = { x: 0, y: 590, w: 341, h: 40 }; // « Déjà un compte ? » en bas à gauche
  assert.equal(choisirPlace([c(8, 600), c(300, 650), c(4, 330)], [lien, { x: 280, y: 640, w: 60, h: 60 }]), 2);
});

test('bouton 🐞 : partout occupé, il prend la place la moins couverte', () => {
  assert.equal(choisirPlace([c(0, 0), c(100, 0)], [{ x: 0, y: 0, w: 40, h: 40 }, { x: 120, y: 20, w: 10, h: 10 }]), 1);
});

test('bouton 🐞 : un obstacle collé compte (4 px d\'air), un obstacle loin non', () => {
  assert.ok(recouvrement(c(10, 10), { x: 46, y: 10, w: 20, h: 20 }) > 0);
  assert.equal(recouvrement(c(10, 10), { x: 60, y: 10, w: 20, h: 20 }), 0);
});
