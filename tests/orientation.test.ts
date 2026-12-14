import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { telephoneEnPaysage } from '../src/page/orientation';

test('Orientation : le clavier ouvert ne fait jamais croire au paysage (retour de Corentin, 14/12/2026)', () => {
  // Téléphone droit, clavier ouvert : la zone visible est plus large que haute.
  assert.equal(telephoneEnPaysage({ type: 'portrait-primary', zonePaysage: true, saisie: true }), false);
  assert.equal(telephoneEnPaysage({ type: 'portrait-primary', zonePaysage: true, saisie: false }), false);
  assert.equal(telephoneEnPaysage({ angle: 0, zonePaysage: true, saisie: false }), false);
  // Même tourné, on ne bloque jamais une saisie en cours.
  assert.equal(telephoneEnPaysage({ type: 'landscape-primary', zonePaysage: true, saisie: true }), false);
});

test('Orientation : téléphone vraiment tourné, l\'écran « Remets ton téléphone droit » revient', () => {
  assert.equal(telephoneEnPaysage({ type: 'landscape-primary', zonePaysage: true, saisie: false }), true);
  assert.equal(telephoneEnPaysage({ type: 'landscape-secondary', zonePaysage: false, saisie: false }), true);
  assert.equal(telephoneEnPaysage({ angle: 90, zonePaysage: false, saisie: false }), true);
  assert.equal(telephoneEnPaysage({ angle: -90, zonePaysage: false, saisie: false }), true);
  // Sans aucune information du téléphone : repli sur la zone visible.
  assert.equal(telephoneEnPaysage({ zonePaysage: true, saisie: false }), true);
  assert.equal(telephoneEnPaysage({ zonePaysage: false, saisie: false }), false);
});

test('Orientation : le style ne s\'appuie plus sur « orientation: landscape » de la zone visible', () => {
  const css = readFileSync('src/page/style.css', 'utf8');
  assert.doesNotMatch(css, /@media \(orientation: landscape\)[^{]*\{\s*#tourner/);
  assert.match(css, /html\.paysage #tourner/);
});
