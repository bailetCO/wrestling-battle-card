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

test('Admin : double vérification (e-mail reconnu ET fiche admins avec ce même e-mail)', async () => {
  const { estAdminComplet, ficheAdminValide, empreinte, ADMINS } = await import('../functions/src/regles');
  const { ficheCorrespond } = await import('../src/page/admin');
  // Une adresse dont l'empreinte est dans ADMINS n'est pas connue ici : on vérifie la règle avec une fausse liste.
  ADMINS.push(empreinte('test-admin@exemple.fr'));
  try {
    assert.equal(estAdminComplet('test-admin@exemple.fr', true, { email: 'Test-Admin@exemple.fr' }), true);
    assert.equal(estAdminComplet('test-admin@exemple.fr', true, undefined), false); // pas de fiche
    assert.equal(estAdminComplet('test-admin@exemple.fr', true, {}), false); // fiche sans e-mail
    assert.equal(estAdminComplet('test-admin@exemple.fr', true, { email: 'autre@exemple.fr' }), false);
    assert.equal(estAdminComplet('test-admin@exemple.fr', false, { email: 'test-admin@exemple.fr' }), false); // e-mail non vérifié
    assert.equal(estAdminComplet('quelquun@exemple.fr', true, { email: 'quelquun@exemple.fr' }), false); // fiche seule ne suffit pas
  } finally { ADMINS.pop(); }
  assert.equal(ficheAdminValide('a@b.fr', { email: ' A@B.fr ' }), true);
  assert.equal(ficheCorrespond({ email: { stringValue: 'A@b.fr' } }, 'a@B.fr'), true);
  assert.equal(ficheCorrespond(undefined, 'a@b.fr'), false);
  assert.equal(ficheCorrespond({ email: { stringValue: 'a@b.fr' } }, undefined), false);
});
