// Compte Instagram des cartes de personnes réelles (03/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cartePersonneReelle, lienInstagramValide } from '../src/page/instagram';

test('instagram : seules les cartes de personnes réelles (série Noël, Créateurs) peuvent avoir un lien', () => {
  assert.ok(cartePersonneReelle('noel-jo'));
  assert.ok(cartePersonneReelle('createur-teamwarrior'));
  assert.ok(!cartePersonneReelle('champion-russie'));
  assert.ok(!cartePersonneReelle('cocoach'));
});

test('instagram : seule une adresse de profil instagram.com est acceptée, rangée sous une forme propre', () => {
  assert.equal(lienInstagramValide('https://www.instagram.com/wbc.lutte/'), 'https://www.instagram.com/wbc.lutte');
  assert.equal(lienInstagramValide('instagram.com/wbc_lutte?igsh=abc'), 'https://www.instagram.com/wbc_lutte');
  assert.equal(lienInstagramValide('@wbc.lutte'), 'https://www.instagram.com/wbc.lutte');
  assert.equal(lienInstagramValide('https://instagram.com.piege.fr/x'), null);
  assert.equal(lienInstagramValide('https://evil.com/instagram.com/x'), null);
  assert.equal(lienInstagramValide('javascript:alert(1)'), null);
  assert.equal(lienInstagramValide(''), null);
});

test('instagram : bouton dans la fiche de la carte, bloc dans le tableau de bord, écriture réservée à l\'administrateur', () => {
  const col = readFileSync('src/page/ecrans/collection.ts', 'utf8');
  assert.match(col, /remplirInstagram\(f2, def\.id\)/);
  assert.match(col, /target="_blank" rel="noopener noreferrer"/);
  assert.match(readFileSync('src/page/ecrans/tableau.ts', 'utf8'), /remplirInstagramAdmin/);
  const r = readFileSync('firebase/firestore.rules', 'utf8');
  const bloc = r.slice(r.indexOf('match /reglages/{id}'), r.indexOf('match /presences/'));
  assert.match(bloc, /id == 'instagram' && admin\(\)/);
  assert.match(bloc, /hasOnly\(\['liens'\]\)/);
});

test('beach : seul l\'administrateur écrit reglages/beach, et seulement la date de fin', () => {
  const r = readFileSync('firebase/firestore.rules', 'utf8');
  const bloc = r.slice(r.indexOf('match /reglages/{id}'), r.indexOf('match /presences/'));
  assert.match(bloc, /id == 'beach' && admin\(\)/);
  assert.match(bloc, /hasOnly\(\['fin'\]\)/);
  assert.match(bloc, /fin\.matches\('\^\[0-9\]\{4\}-\[0-9\]\{2\}-\[0-9\]\{2\}\$'\)/);
});
