// Corrections de sécurité de la 0.64.1 (audit du 1er/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nouvelleCollection } from '../src/page/collection';
import { reclamer } from '../src/page/quotidien';
import { quetesDuJour } from '../src/page/quetes';
import { lirePresence, presenceVide } from '../src/page/enligne';

test('récompense du jour : reculer la date du téléphone ne la redonne pas', () => {
  const c = nouvelleCollection();
  c.coach = 'Testeur';
  assert.ok(reclamer(c, '2026-12-03'));
  assert.equal(reclamer(c, '2026-12-02'), null); // jour d'avant : rien
  assert.equal(reclamer(c, '2026-12-03'), null); // même jour : rien
  assert.ok(reclamer(c, '2026-12-04')); // vrai jour suivant : oui
});

test('quêtes du jour : une date reculée garde les quêtes en cours', () => {
  const c = nouvelleCollection();
  c.coach = 'Testeur';
  const aujourdhui = quetesDuJour(c, '2026-12-03');
  aujourdhui[0].faite = true;
  const hier = quetesDuJour(c, '2026-12-02');
  assert.equal(hier, aujourdhui);
  assert.equal(c.quetes.jour, '2026-12-03');
});

test('combat en ligne : un champ piégé de l\'adversaire est rejeté avant tout affichage', () => {
  const piege = { ...presenceVide('invite'), nc: '<img src=x onerror=alert(1)>', ep: '<b>', lu: '"><script>', ic: 'a b<', ck: '<x>', et: { __proto__: 1, ok: 2, 'x<': 3 }, h: ['<'], fc: { 1: 'pile', 2: 'x' } } as unknown as Record<string, unknown>;
  const p = lirePresence(piege)!;
  assert.equal(p.nc, undefined);
  assert.equal(p.ep, undefined);
  assert.equal(p.lu, null);
  assert.equal(p.ic, null);
  assert.equal(p.ck, null);
  assert.deepEqual(p.h, []);
  assert.deepEqual(p.fc, { 1: 'pile' });
  assert.equal(JSON.stringify(p).includes('<'), false);
});

test('combat en ligne : une présence normale passe intacte', () => {
  const p0 = { ...presenceVide('hote', 2, { mo: 'collection', co: 'Coco', ic: 'abc123', nc: 7, rp: true, ep: 40, ar: 1234 }), lu: 'fra-1', dk: [1, 2, 3, 4], g: 42, t: 3, eng: 'a1b2', rev: { c: 3, s: 'ff00' }, ap: [1, 2], fc: { 1: 'face' as const }, h: [1, 2, 3], ck: '3|5.2.1.400.380.0.0', jt: 'abcd', et: { attaque: 2 } };
  const p = lirePresence(p0 as unknown as Record<string, unknown>)!;
  for (const k of Object.keys(p0) as (keyof typeof p0)[]) assert.deepEqual(p[k], p0[k], k);
});
