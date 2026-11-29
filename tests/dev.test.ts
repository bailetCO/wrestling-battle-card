// Mode développeur réservé à l'administrateur (0.37.1, 29/11/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEV, empreinte, estAdmin } from '../src/page/dev';

test('mode développeur : fermé sans compte administrateur connecté', () => {
  assert.equal(estAdmin(), false);
  assert.equal(DEV, false);
});

test('empreinte des adresses administrateur : stable, courte, différente pour chaque adresse', () => {
  assert.equal(empreinte('exemple@test.fr'), empreinte('exemple@test.fr'));
  assert.notEqual(empreinte('exemple@test.fr'), empreinte('exemple@test.fr '));
  assert.ok(/^[0-9a-z]{6,12}$/.test(empreinte('exemple@test.fr')));
});
