import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionsProposees } from '../src/moteur/action-monde';
import { existsSync } from 'node:fs';
import { gestesDessines, illustrationGeste, imageGeste, pictoGeste } from '../src/page/pictos-geste';

test('Boutons des gestes : chaque geste proposé a son pictogramme, sans texte', () => {
  for (const g of actionsProposees()) {
    assert.ok(gestesDessines().includes(g), `${g} n'a pas de pictogramme`);
    const svg = pictoGeste(g);
    assert.match(svg, /^<svg [^>]*aria-hidden="true"/);
    assert.ok(!/<text/.test(svg), 'pas de texte dans le dessin');
  }
  assert.equal(new Set(actionsProposees().map(pictoGeste)).size, actionsProposees().length, 'un dessin différent par geste');
});

test('Boutons des gestes : chaque geste proposé a son illustration dans le jeu ; un geste sans illustration montre « surprise »', () => {
  for (const g of actionsProposees()) {
    assert.equal(imageGeste(g), `ui/icones/geste-${g}.webp`);
    assert.ok(existsSync(`public/${imageGeste(g)}`), `${imageGeste(g)} manque`);
    assert.match(illustrationGeste(g, './'), /^<img src="\.\/ui\/icones\/geste-[a-z-]+\.webp" alt=""/);
  }
  assert.equal(imageGeste('geste-a-venir'), 'ui/icones/geste-surprise.webp');
  assert.ok(existsSync('public/ui/icones/geste-surprise.webp'));
});
