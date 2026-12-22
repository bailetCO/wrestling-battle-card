// Boosters et récompenses en Prime Time (étape C, Corentin, 18/12/2026 ; docs/studio/PLAN-PRIME-TIME-PARTOUT.md).
// Règle : src/moteur/resume-gains.ts ; textes : REGLES.primeTime.recompenses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { rangRecompense, resumerGains } from '../src/moteur/resume-gains';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('le résumé range tout en 3 colonnes : cartes, objets, pièces et médailles', () => {
  const r = resumerGains([
    { cartes: ['a', 'b'], nouvelles: ['a'], dollars: 50 },
    { cartes: [], nouvelles: [], medailles: 3, objets: [{ icone: 'skins', titre: 'Style Noël' }, { icone: 'fragment', titre: 'Fragment' }] },
    { cartes: ['c'], nouvelles: [], dollars: 25 },
  ]);
  assert.deepEqual(r.cartes.map((c) => c.id), ['a', 'b', 'c']);
  assert.equal(r.nouvelles, 1);
  assert.equal(r.doubles, 2);
  assert.equal(r.objets.length, 2, 'styles, cadres, fragments… tous dans « objets » (QCM de Corentin)');
  assert.equal(r.pieces, 75);
  assert.equal(r.medailles, 3, 'les médailles vont avec les pièces (QCM de Corentin)');
});

test('une carte n’est « nouvelle » qu’une fois, même tirée dans deux récompenses', () => {
  const r = resumerGains([
    { cartes: ['a'], nouvelles: ['a'] },
    { cartes: ['a'], nouvelles: ['a'] },
  ]);
  assert.equal(r.nouvelles, 1);
  assert.equal(r.doubles, 1);
});

test('des chiffres abîmés ne comptent pas', () => {
  const r = resumerGains([{ cartes: [], nouvelles: [], dollars: -5, medailles: Number.NaN }]);
  assert.equal(r.pieces, 0);
  assert.equal(r.medailles, 0);
});

test('« Récompense 2/5 » seulement quand plusieurs récompenses s’enchaînent', () => {
  assert.equal(rangRecompense(2, 5), 'Récompense 2/5');
  assert.equal(rangRecompense(1, 1), '');
  assert.equal(rangRecompense(9, 3), 'Récompense 3/3');
});

test('les textes sont dans la configuration', () => {
  const T = REGLES.primeTime.recompenses;
  assert.equal(T.adresse, '#recompenses');
  assert.deepEqual(Object.keys(T.colonnes), ['cartes', 'objets', 'pieces']);
});

test('l’écran et l’ouverture sont branchés en Prime Time', () => {
  const prog = lire('page/ecrans/progression.ts');
  assert.match(prog, /pt-recompenses pt-ecran/, 'la boîte à récompenses est un écran Prime Time');
  assert.match(prog, /coucherEcran\(page\)/, 'couchée comme le menu');
  assert.ok(prog.includes('revenir(); }, true)'),'tout s’ouvre à la suite, un seul résumé à la fin');
  const fin = lire('page/ecrans/fin.ts');
  assert.match(fin, /pt-revelation/, 'l’ouverture est habillée en Prime Time');
  assert.match(fin, /dans-monde/, 'sauf dans le monde du mode histoire (Or & Émail)');
  assert.match(fin, /resumePrimeTime\(p\)/, 'le résumé en 3 colonnes après toute ouverture');
});
