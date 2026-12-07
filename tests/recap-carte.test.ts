import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES } from '../src/moteur';
import { brillance, recapCarte, seuilsRecap } from '../src/page/recap-carte';

test('récap : un quart des lutteurs brille fort, un quart brille un peu (force)', () => {
  const s = seuilsRecap();
  const n = (b: number) => LUTTEURS.filter((l) => brillance(l.force, 'force', s) === b).length;
  assert.ok(n(2) >= LUTTEURS.length * (1 - REGLES.collection.recapPartFort) * 0.8, `fort : ${n(2)}`);
  assert.ok(n(2) + n(1) >= LUTTEURS.length * (1 - REGLES.collection.recapPartLeger) * 0.8, `léger : ${n(1)}`);
  assert.ok(n(0) > 0);
});

test('récap : seuils dans le bon ordre et brillance croissante', () => {
  const s = seuilsRecap();
  for (const k of ['force', 'recup', 'endurance'] as const) {
    assert.ok(s[k].leger <= s[k].fort);
    assert.equal(brillance(s[k].fort, k, s), 2);
    assert.equal(brillance(s[k].leger, k, s) >= 1, true);
    assert.equal(brillance(-1, k, s), 0);
  }
});

test('récap : 3 chiffres (force, récup, endurance) et une bulle par action avec son coût', () => {
  const l = LUTTEURS[0];
  const r = recapCarte(l);
  assert.deepEqual(r.stats.map((x) => x.stat), ['force', 'recup', 'endurance']);
  assert.equal(r.stats[0].texte, String(l.force));
  assert.equal(r.stats[1].texte, String(Math.round(l.recuperation * 100)));
  assert.equal(r.actions.length, l.actions.length);
  assert.ok(r.actions.every((a) => a.cout >= 0 && typeof a.famille === 'string'));
});
