// Phrases des écrans de chargement (1er/12/2026) : dates du registre, jamais deux fois la même dans un tour.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHRASES_BETA, PHRASES_JEU, PHRASES_LANCEMENT, jourParis, prochainePhrase, registre } from '../src/page/phrases-chargement';

test('phrases : aucune avant le 1er décembre, la bêta jusqu\'au 24, le lancement à partir du 25', () => {
  assert.deepEqual(registre('2026-11-30'), []);
  assert.equal(registre('2026-12-01').length, PHRASES_JEU.length + PHRASES_BETA.length);
  assert.ok(PHRASES_BETA.every((p) => registre('2026-12-24').includes(p)));
  assert.ok(PHRASES_BETA.every((p) => !registre('2026-12-25').includes(p)));
  assert.ok(PHRASES_LANCEMENT.every((p) => registre('2026-12-25').includes(p) && registre('2027-03-01').includes(p)));
  assert.equal(PHRASES_JEU.length + PHRASES_BETA.length, 40); // les 40 phrases validées
  assert.equal(new Set([...PHRASES_JEU, ...PHRASES_BETA, ...PHRASES_LANCEMENT]).size, 46, 'pas de doublon');
});

test('phrases : heure de Paris (le 24 à 23 h 30 à Paris est encore la bêta)', () => {
  assert.equal(jourParis(Date.UTC(2026, 11, 24, 22, 30)), '2026-12-24');
  assert.equal(jourParis(Date.UTC(2026, 11, 24, 23, 30)), '2026-12-25');
});

test('phrases : toutes montrées une fois avant qu\'une revienne, puis nouveau tour sans répéter la dernière', () => {
  for (const graine of [0, 0.37, 0.99]) {
    let x = graine;
    const hasard = () => { x = (x * 9301 + 0.4927) % 1; return x; };
    const jour = '2026-12-10';
    const n = registre(jour).length;
    let vues: string[] = [];
    const montrees: string[] = [];
    for (let i = 0; i < n; i++) { const r = prochainePhrase(jour, vues, hasard)!; montrees.push(r.phrase); vues = r.vues; }
    assert.equal(new Set(montrees).size, n);
    const suivante = prochainePhrase(jour, vues, hasard)!;
    assert.notEqual(suivante.phrase, montrees[n - 1]);
    assert.deepEqual(suivante.vues, [suivante.phrase]);
  }
});

test('phrases : au 25 décembre, les phrases de la bêta déjà vues sont oubliées et le tour continue', () => {
  const vues = [PHRASES_JEU[0], PHRASES_BETA[0]];
  const r = prochainePhrase('2026-12-25', vues, () => 0)!;
  assert.deepEqual(r.vues.slice(0, 1), [PHRASES_JEU[0]]);
  assert.ok(!PHRASES_BETA.includes(r.phrase) && r.phrase !== PHRASES_JEU[0]);
  assert.equal(prochainePhrase('2026-11-15', [], Math.random), null);
});
