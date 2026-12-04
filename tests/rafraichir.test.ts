// Fenêtre « Rafraîchir » obligatoire (étape 7, 04/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RAFRAICHIR } from '../src/moteur';
import { TEXTES, absenceTropLongue, coupureTropLongue, raisonPrioritaire } from '../src/page/rafraichir';

const MIN = 60_000;

test('chiffres choisis par Corentin : 5 minutes d\'absence, coupure de plus d\'1 minute', () => {
  assert.equal(RAFRAICHIR.absenceMin, 5);
  assert.equal(RAFRAICHIR.coupureSec, 60);
});

test('absence : la fenêtre s\'ouvre après plus de 5 minutes hors du jeu', () => {
  assert.equal(absenceTropLongue(null, 10 * MIN), false, 'jamais caché');
  assert.equal(absenceTropLongue(0, 4 * MIN), false);
  assert.equal(absenceTropLongue(0, 5 * MIN), false);
  assert.equal(absenceTropLongue(0, 5 * MIN + 1), true);
});

test('connexion : seulement après une coupure de plus d\'1 minute', () => {
  assert.equal(coupureTropLongue(null, MIN * 9), false);
  assert.equal(coupureTropLongue(0, 30_000), false, 'petite coupure : rien');
  assert.equal(coupureTropLongue(0, MIN + 1), true);
});

test('une seule fenêtre : la raison la plus importante gagne', () => {
  assert.equal(raisonPrioritaire(null, 'absence'), 'absence');
  assert.equal(raisonPrioritaire('absence', 'version'), 'version');
  assert.equal(raisonPrioritaire('ailleurs', 'version'), 'ailleurs');
  assert.equal(raisonPrioritaire('version', 'connexion'), 'version');
  for (const t of Object.values(TEXTES)) assert.ok(t.titre && t.texte);
});
