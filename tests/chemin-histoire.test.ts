// Le mode histoire en chemin (maquette, Corentin, 19/12/2026) : 6 quêtes par page sur deux colonnes, flèche de haut en bas (correction de Corentin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, nbPagesHistoire, pageDeQuete, placeChemin } from '../src/moteur';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('le chemin serpente de haut en bas : gauche → droite, descend, droite → gauche, descend…', () => {
  const p = [0, 1, 2, 3, 4, 5].map((k) => placeChemin(k, 6));
  assert.deepEqual(p.map((x) => [x.ligne, x.colonne]), [[1, 0], [1, 1], [2, 1], [2, 0], [3, 0], [3, 1]]);
  assert.deepEqual(p.map((x) => x.fleche), ['droite', 'bas', 'gauche', 'bas', 'droite', null]);
});

test('une page incomplète finit sans flèche après sa dernière quête', () => {
  assert.equal(placeChemin(2, 3).fleche, null);
  assert.equal(placeChemin(1, 3).fleche, 'bas');
});

test('pages : 6 quêtes par page, la page de la quête en cours', () => {
  assert.equal(REGLES.primeTime.histoire.parPage, 6);
  assert.equal(pageDeQuete(0), 0); assert.equal(pageDeQuete(5), 0); assert.equal(pageDeQuete(6), 1); assert.equal(pageDeQuete(-3), 0);
  assert.equal(nbPagesHistoire(33), 6); assert.equal(nbPagesHistoire(0), 1);
});

test('l’écran est branché hors du monde et du Hall, avec le détail de la quête choisie', () => {
  const p = lire('page/ecrans/progression.ts');
  assert.match(p, /if \(!document\.body\.classList\.contains\('dans-monde'\) && !document\.body\.classList\.contains\('dans-hall'\)\) return ecranHistoireChemin\(\);/);
  assert.match(p, /data-hc-page="1"/);
  assert.match(lire('page/prime-time.css'), /\.histoire-chemin \.hc-quete\[data-fleche='bas'\]::after \{ content: '↓';/);
});
