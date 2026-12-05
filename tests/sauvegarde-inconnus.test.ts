// Mise à jour du soir (01/12/2026) : la version normale garde les informations ajoutées par la version
// de test (champs qu'elle ne connaît pas) au lieu de les effacer.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

test('un champ inconnu de la sauvegarde est gardé et réécrit tel quel', () => {
  const c = nouvelleCollection();
  const brut = { ...JSON.parse(JSON.stringify(c)), nouveauMode: { niveau: 3, trophees: ['a', 'b'] }, drapeau: true };
  const relu = depuisSauvegarde(brut);
  const reecrit = JSON.parse(JSON.stringify(relu));
  assert.deepEqual(reecrit.nouveauMode, { niveau: 3, trophees: ['a', 'b'] });
  assert.equal(reecrit.drapeau, true);
  // Et il survit à un deuxième passage.
  assert.deepEqual(JSON.parse(JSON.stringify(depuisSauvegarde(reecrit))).nouveauMode, { niveau: 3, trophees: ['a', 'b'] });
});

test('les champs connus restent vérifiés : une valeur invalide n\'est pas recopiée', () => {
  const brut = { ...JSON.parse(JSON.stringify(nouvelleCollection())), medailles: -50, tri: 'nimporte', pays: 'France' };
  const relu = depuisSauvegarde(brut);
  assert.equal(relu.medailles, 0);
  assert.notEqual(relu.tri, 'nimporte');
  assert.equal(relu.pays, '');
});

test('un champ piégé (__proto__) ne change rien au fonctionnement', () => {
  const brut = JSON.parse('{"version":2,"__proto__":{"pirate":1},"constructor":{"x":1}}');
  const relu = depuisSauvegarde(brut);
  assert.equal((relu as unknown as { pirate?: number }).pirate, undefined);
  assert.equal(({} as { pirate?: number }).pirate, undefined);
  assert.equal(typeof relu.constructor, 'function');
});
