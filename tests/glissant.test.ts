// Menu glissant de la Collection et « aller à une section » (Corentin, 06/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_PAR_PAGE, glissant, pages } from '../src/page/ecrans/glissant';
import { positionCible } from '../src/page/ecrans/defiler';

test('menu glissant : pages de 6 cartes (2 rangées de 3), la dernière incomplète', () => {
  assert.equal(CARTES_PAR_PAGE, 6);
  const l = Array.from({ length: 14 }, (_, i) => i);
  assert.deepEqual(pages(l).map((p) => p.length), [6, 6, 2]);
  assert.deepEqual(pages([]), []);
  assert.deepEqual(pages([1, 2, 3], 1), [[1], [2], [3]]);
});

test('menu glissant : une seule page = grille simple sans flèches ; sinon bande, flèches et compteur', () => {
  const c = (n: number) => Array.from({ length: n }, (_, i) => `<b>${i}</b>`);
  const un = glissant('t', c(6));
  assert.ok(!un.includes('data-glissant'));
  assert.ok(un.includes('grille-mini'));
  const deux = glissant('t', c(13));
  assert.equal((deux.match(/glissant-page/g) ?? []).length, 3);
  assert.ok(deux.includes('data-gl-prec') && deux.includes('data-gl-suiv'));
  assert.ok(deux.includes('1/3'));
  for (let i = 0; i < 13; i++) assert.ok(deux.includes(`<b>${i}</b>`), `carte ${i}`);
});

test('aller à une section : le titre s\'aligne sous la barre du haut, jamais au-dessus du début de page', () => {
  assert.equal(positionCible(900, 0, 100), 792); // 900 - 100 de barre - 8 de marge
  assert.equal(positionCible(-200, 1500, 100), 1192); // section déjà passée : on remonte
  assert.equal(positionCible(50, 0, 100), 0);
});
