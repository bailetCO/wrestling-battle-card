// Murs de texte (04/12/2026) : le bouton « ? » et les pastilles de chiffres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boutonAide, pastilles, titreBloc } from '../src/page/ecrans/aide-ecran';

test('boutonAide : bouton rond « ? » relié à sa clé', () => {
  const b = boutonAide('fusion', 'La fusion', '<p>Texte complet</p>');
  assert.match(b, /class="aide-rond"/);
  assert.match(b, /data-aide="fusion"/);
  assert.match(b, />\?<\/button>$/);
  assert.match(b, /aria-label="En savoir plus : La fusion"/);
});

test('pastilles : une pastille par chiffre, couleur facultative, éléments vides ignorés', () => {
  const p = pastilles([{ texte: 'Victoire +25', ton: 'vert' }, false, { texte: 'Sans booster' }]);
  assert.equal((p.match(/<li/g) ?? []).length, 2);
  assert.match(p, /<li class="pi-vert">Victoire \+25<\/li>/);
  assert.match(p, /<li class="">Sans booster<\/li>/);
});

test('titreBloc : le titre et son bouton dans le même h2', () => {
  assert.equal(titreBloc('Carrière', '<b>?</b>'), '<h2 class="titre-aide">Carrière<b>?</b></h2>');
});
