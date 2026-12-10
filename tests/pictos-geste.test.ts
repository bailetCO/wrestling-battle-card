import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionsProposees } from '../src/moteur/action-monde';
import { gestesDessines, pictoGeste } from '../src/page/pictos-geste';

test('Boutons des gestes : chaque geste proposé a son pictogramme, sans texte', () => {
  for (const g of actionsProposees()) {
    assert.ok(gestesDessines().includes(g), `${g} n'a pas de pictogramme`);
    const svg = pictoGeste(g);
    assert.match(svg, /^<svg [^>]*aria-hidden="true"/);
    assert.ok(!/<text/.test(svg), 'pas de texte dans le dessin');
  }
  assert.equal(new Set(actionsProposees().map(pictoGeste)).size, actionsProposees().length, 'un dessin différent par geste');
});
