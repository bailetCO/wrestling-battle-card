import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dureeCourte, finDuJourParis, resteJusqua } from '../src/page/temps-restant';

test('fin du jour à Paris : minuit, en hiver (UTC+1) et en été (UTC+2)', () => {
  assert.equal(new Date(finDuJourParis('2026-12-04')).toISOString(), '2026-12-04T23:00:00.000Z');
  assert.equal(new Date(finDuJourParis('2026-07-14')).toISOString(), '2026-07-14T22:00:00.000Z');
  // Jour du passage à l'heure d'hiver (25 octobre 2026) : le minuit suivant est en UTC+1.
  assert.equal(new Date(finDuJourParis('2026-10-25')).toISOString(), '2026-10-25T23:00:00.000Z');
});

test('temps restant et écriture courte', () => {
  const ms = Date.parse('2026-12-04T17:48:00Z'); // 18 h 48 à Paris
  assert.equal(dureeCourte(resteJusqua('2026-12-04', ms)), '5 h 12');
  assert.equal(dureeCourte(resteJusqua('2026-12-07', ms)), '3 j 5 h');
  assert.equal(dureeCourte(resteJusqua('2026-12-03', ms)), '1 min');
  assert.equal(dureeCourte(9 * 60_000), '9 min');
  assert.equal(dureeCourte(60 * 60_000 + 5 * 60_000), '1 h 05');
});
