// Recherche d'un adversaire en ligne : proposition, acceptation, division, expiration.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decider, niveauOrdiRecherche, type Fiche } from '../src/page/recherche';

const T = 1_000_000;
const code = () => 'abcd';

test('deux joueurs : le plus petit identifiant propose, l\'autre accepte, les deux rejoignent la même salle', () => {
  const file: Record<string, Fiche> = { a: { t: T, d: 0 }, b: { t: T, d: 0 } };
  assert.deepEqual(decider('a', file, T, T, null, code), { action: 'proposer', avec: 'b', code: 'abcd' });
  assert.deepEqual(decider('b', file, T, T, null, code), { action: 'attendre' }); // b ne propose pas à a
  file.a = { t: T, d: 0, avec: 'b', code: 'abcd' };
  assert.deepEqual(decider('b', file, T + 1000, T, null, code), { action: 'rejoindre', code: 'abcd', role: 'invite', avec: 'a' });
  file.b = { t: T + 1000, d: 0, avec: 'a', code: 'abcd' };
  assert.deepEqual(decider('a', file, T + 2000, T, T, code), { action: 'rejoindre', code: 'abcd', role: 'hote', avec: 'b' });
});

test('division : même division d\'abord, puis ±1 après 10 s, puis tout le monde après 20 s', () => {
  const file: Record<string, Fiche> = { a: { t: T, d: 2 }, b: { t: T, d: 3 }, c: { t: T, d: 5 } };
  assert.deepEqual(decider('a', file, T, T, null, code), { action: 'attendre' });
  assert.equal((decider('a', file, T + 11_000, T, null, code) as { avec: string }).avec, 'b');
  delete file.b;
  assert.deepEqual(decider('a', { ...file, a: { t: T + 11_000, d: 2 }, c: { t: T + 11_000, d: 5 } }, T + 11_000, T, null, code), { action: 'attendre' });
  assert.equal((decider('a', { a: { t: T + 21_000, d: 2 }, c: { t: T + 21_000, d: 5 } }, T + 21_000, T, null, code) as { avec: string }).avec, 'c');
});

test('proposition sans réponse : annulée après 6 s ; fiches trop anciennes ignorées', () => {
  const file: Record<string, Fiche> = { a: { t: T + 7000, d: 0, avec: 'b', code: 'abcd' }, b: { t: T + 7000, d: 0 } };
  assert.deepEqual(decider('a', file, T + 7000, T, T, code), { action: 'annuler' });
  assert.deepEqual(decider('a', { a: { t: T + 20_000, d: 0 }, b: { t: T, d: 0 } }, T + 20_000, T, null, code), { action: 'attendre' });
  // b a accepté quelqu'un d'autre : j'annule.
  assert.deepEqual(decider('a', { a: { t: T, d: 0, avec: 'b', code: 'abcd' }, b: { t: T, d: 0, avec: 'c' } }, T + 1000, T, T, code), { action: 'annuler' });
});

test('ordinateur si personne : normal jusqu\'à Or, fort à partir de Platine', () => {
  assert.equal(niveauOrdiRecherche(0), 'normal');
  assert.equal(niveauOrdiRecherche(2), 'normal');
  assert.equal(niveauOrdiRecherche(3), 'fort');
});
