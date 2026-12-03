// Fin d'un combat classé (03/12/2026) : « Relancer ? » et « Revanche » sous le résultat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (f: string) => readFileSync(`src/page/ecrans/${f}`, 'utf8');

test('fin contre l\'ordinateur (classé sans adversaire) : « Relancer ? » relance la recherche', () => {
  const f = lire('fin.ts');
  assert.match(f, /S\.ordiEnLigne \? '<div class="fin-relance"><button class="principal" data-rechercher>Relancer \?<\/button>/);
  assert.match(f, /\[data-rechercher\][^\n]*ecranRecherche\(\)/);
});

test('fin contre un joueur : Revanche ⚔️🤼‍♂️ qui scintille, Relancer ? qui quitte la salle puis cherche', () => {
  const a = lire('amis.ts');
  assert.match(a, /Revanche ⚔️🤼‍♂️/);
  assert.match(a, /'scintille' : v\.revancheAmi \? 'scintille-rouge'/);
  assert.match(a, /Adversaire parti/);
  assert.match(a, /\[data-relancer\][\s\S]{0,80}oublierSession\(\);\s*quitterLigne\(\);\s*ecranRecherche\(\);/);
});
