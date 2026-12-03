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

test('booster de Noël en boutique : 10 000 pièces, un seul par jour, gardé dans la sauvegarde', async () => {
  const { acheterNoel, lireNoel } = await import('../src/page/noel');
  const { EVENEMENT_NOEL } = await import('../src/moteur/config');
  const c = nouvelleCollection();
  c.dollars = 25000;
  const r = acheterNoel(c, 'booster', '2026-12-10', true, () => 0.5);
  assert.ok('booster' in r && r.booster?.serie === 'noel' && r.booster.cartes.length === EVENEMENT_NOEL.cartesBooster);
  assert.equal(c.dollars, 25000 - EVENEMENT_NOEL.prixBooster);
  assert.equal(EVENEMENT_NOEL.prixBooster, 10000);
  assert.ok('erreur' in acheterNoel(c, 'booster', '2026-12-10', true, () => 0.5), 'un seul par jour');
  assert.equal(c.dollars, 15000, 'rien payé pour le second');
  assert.equal(lireNoel(JSON.parse(JSON.stringify(c.noel))).boosterJour, '2026-12-10');
  assert.ok('booster' in acheterNoel(c, 'booster', '2026-12-11', true, () => 0.5), 'de nouveau le lendemain');
  const pauvre = nouvelleCollection(); pauvre.dollars = 9999;
  assert.ok('erreur' in acheterNoel(pauvre, 'booster', '2026-12-10', true, () => 0.5));
});
