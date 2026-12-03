// Heure du serveur (0.70.2, faille T8) : avancer la date du téléphone ne fait plus gagner les
// récompenses du jour en avance.

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAUT_MAX_MS, maintenant, noterHeureServeur, oublierHeureServeur } from '../src/page/heure';

beforeEach(() => oublierHeureServeur());

test('l\'écart avec le serveur est appliqué : un téléphone avancé de 3 jours reste au bon jour', () => {
  const vrai = Date.parse('2026-12-03T10:00:00Z');
  const telephone = vrai + 3 * 86_400_000;
  noterHeureServeur(vrai - telephone, telephone);
  assert.equal(maintenant(telephone), vrai);
});

test('hors ligne : pas plus de 36 h après la dernière heure du serveur connue', () => {
  const connue = Date.parse('2026-12-03T10:00:00Z');
  assert.equal(maintenant(connue + 10 * 86_400_000, connue), connue + SAUT_MAX_MS);
  assert.equal(maintenant(connue + 3600_000, connue), connue + 3600_000); // petit écart : heure du téléphone
  assert.equal(maintenant(connue + 10 * 86_400_000, 0), connue + 10 * 86_400_000); // jamais connue : téléphone
});

test('le jour des récompenses passe par l\'heure du jeu', () => {
  assert.match(readFileSync('src/page/club.ts', 'utf8'), /export function jourDe\(d = new Date\(maintenant\(\)\)\)/);
  for (const f of ['collection', 'noel']) assert.ok(!readFileSync(`src/page/${f}.ts`, 'utf8').includes('jourParis(Date.now())'), f);
  for (const f of ['pass', 'semaine', 'challenges', 'portefeuille']) assert.match(readFileSync(`src/page/${f}.ts`, 'utf8'), /heureJeu/, f);
  assert.match(readFileSync('src/page/main.ts', 'utf8'), /void chargerHeureServeur\(\)/);
});
