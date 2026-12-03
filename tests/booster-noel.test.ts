// Booster de Noël (03/12/2026) : son propre sachet rouge et or (public/ui/boosters/noel.webp).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { nouvelleCollection } from '../src/page/collection';
import { boosterNoel } from '../src/page/noel';

test('le booster de Noël est marqué « noel », pour s\'afficher avec son sachet', () => {
  const b = boosterNoel(nouvelleCollection(), () => 0.5, 3);
  assert.ok(b);
  assert.equal(b.serie, 'noel');
  assert.equal(b.cartes.length, 3);
  assert.ok(existsSync('public/ui/boosters/noel.webp'), 'image du sachet de Noël');
});
