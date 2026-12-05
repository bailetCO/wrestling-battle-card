// Signalement duRSYYzt (04/12/2026) : bloqué sur le Pass après un combat, la flèche retour ne faisait rien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oublierCombatFini } from '../src/page/retour-accueil';

test('un combat terminé qui n\'est plus à l\'écran est oublié : le retour mène à l\'accueil', () => {
  assert.equal(oublierCombatFini({ etat: { termine: true } }, false), true);
});

test('on garde le combat s\'il est encore à l\'écran (fin, arbitre) ou pas terminé', () => {
  assert.equal(oublierCombatFini({ etat: { termine: true } }, true), false);
  assert.equal(oublierCombatFini({ etat: { termine: false } }, false), false);
  assert.equal(oublierCombatFini(null, false), false);
});
