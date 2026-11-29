// Sauvegarde abîmée : copie de secours et reprise (29/11/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargerDepuis, nouvelleCollection, reprendreSecours } from '../src/page/collection';

test('sauvegarde abîmée : collection neuve, mais une copie de l\'ancienne est gardée', () => {
  let copie: string | null = null;
  const c = chargerDepuis('{"coach":"Toto", abîmé', (x) => { copie = x; });
  assert.equal(c.coach, nouvelleCollection().coach);
  assert.equal(copie, '{"coach":"Toto", abîmé');
});

test('sauvegarde normale ou absente : aucune copie de secours', () => {
  let appels = 0;
  chargerDepuis(JSON.stringify(nouvelleCollection()), () => { appels++; });
  chargerDepuis(null, () => { appels++; });
  assert.equal(appels, 0);
});

test('copie de secours reprise seulement si la collection actuelle est neuve et que la copie se relit', () => {
  const ancienne = { ...nouvelleCollection(), coach: 'Toto', victoires: 12 };
  const neuve = nouvelleCollection();
  assert.equal(reprendreSecours(neuve, JSON.stringify(ancienne))?.coach, 'Toto');
  assert.equal(reprendreSecours(neuve, '{abîmé'), null);
  assert.equal(reprendreSecours(neuve, null), null);
  assert.equal(reprendreSecours({ ...neuve, coach: 'Autre' }, JSON.stringify(ancienne)), null);
});
