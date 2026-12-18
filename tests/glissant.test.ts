// Menu glissant de la Collection et « aller à une section » (Corentin, 06/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_PAR_PAGE, glissant, pages } from '../src/page/ecrans/glissant';
import { positionCible } from '../src/page/ecrans/defiler';
import { REGLES } from '../src/moteur';
import { reglesHTML } from '../src/page/aide';
import { readFileSync } from 'node:fs';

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

test('menu glissant, étape 2 : page de départ, listes et réglages (Histoire, Pass, Règles)', () => {
  const li = (n: number) => Array.from({ length: n }, (_, i) => `<li>${i}</li>`);
  const h = glissant('histoire:12', li(33), { parPage: REGLES.glissant.quetesHistoire, classe: 'etapes-histoire', balise: 'ol', depart: 12 / REGLES.glissant.quetesHistoire });
  assert.ok(h.includes('data-gl-depart="2"'), 'quête 13 : page 3');
  assert.ok(h.includes('3/7'));
  assert.equal((h.match(/<ol class="glissant-page etapes-histoire">/g) ?? []).length, 7);
  assert.ok(glissant('x', li(10), { parPage: 5, depart: 99 }).includes('data-gl-depart="1"'), 'page de départ bornée à la dernière');
  assert.ok(glissant('x', li(3), { parPage: 5, classe: 'c', balise: 'ul' }).startsWith('<ul class="c">'), 'une seule page : simple liste');
  assert.deepEqual(REGLES.glissant, { quetesHistoire: 5, paliersPass: 6 });
  // Règles : un mode de jeu par page.
  const regles = reglesHTML();
  assert.ok(regles.includes('data-glissant="regles:modes"'));
  assert.ok((regles.match(/glissant-page liste-regles mode-page/g) ?? []).length >= 8);
});

test('Boutique : un onglet par partie (Prime Time, étape 5, 18/12/2026 : les onglets remplacent la barre de raccourcis)', () => {
  const club = readFileSync('src/page/ecrans/club.ts', 'utf8');
  const config = readFileSync('src/moteur/config.ts', 'utf8');
  for (const c of ['.boutique-jour', '[data-boutique-objets]', 'section.bloc.boutique', '.boutique-buffs', '.boutique-pieces', '.boutique-champions', '.boutique-transferts']) assert.ok(config.includes(`'${c}'`), c);
  assert.ok(club.includes('class="bloc boutique-transferts"'));
  assert.match(readFileSync('src/page/ecrans/boutique.ts', 'utf8'), /brancherBoutique\(/);
});
