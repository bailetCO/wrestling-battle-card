// Administrateur (30/11/2026) : liste des joueurs avec un compte (lecture, tri, recherche).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtrerJoueurs, lireJoueur, trierJoueurs } from '../src/page/admin';

test('Admin : fiche de compte lue (pseudo et chiffres seulement)', () => {
  const j = lireJoueur('projects/p/databases/(default)/documents/comptes/abc', {
    coach: { stringValue: ' Malik ' }, cartes: { integerValue: '42' }, victoires: { integerValue: '7' }, etape: { integerValue: '12' }, maj: { timestampValue: '2026-11-30T10:00:00Z' },
  });
  assert.deepEqual(j, { uid: 'abc', pseudo: 'Malik', cartes: 42, victoires: 7, etape: 12, maj: Date.parse('2026-11-30T10:00:00Z') });
  assert.deepEqual(lireJoueur('comptes/x', {}), { uid: 'x', pseudo: '', cartes: 0, victoires: 0, etape: 0, maj: 0 });
});

test('Admin : les plus récemment actifs d\'abord, recherche sans accents ni majuscules', () => {
  const l = trierJoueurs([
    { uid: 'a', pseudo: 'Éloïse', cartes: 1, victoires: 0, etape: 0, maj: 100 },
    { uid: 'b', pseudo: 'Malik', cartes: 1, victoires: 0, etape: 0, maj: 300 },
    { uid: 'c', pseudo: 'Corentin', cartes: 1, victoires: 0, etape: 0, maj: 200 },
  ]);
  assert.deepEqual(l.map((j) => j.uid), ['b', 'c', 'a']);
  assert.deepEqual(filtrerJoueurs(l, 'elo').map((j) => j.uid), ['a']);
  assert.deepEqual(filtrerJoueurs(l, '  MAL ').map((j) => j.uid), ['b']);
  assert.equal(filtrerJoueurs(l, '').length, 3);
});
