// Version 0.69.8 (02/12/2026, choix de Corentin) : 1 booster pour chacune des 5 premières victoires de
// Carrière du jour, puis 3 pièces ; la consolation ne se gagne plus qu'en combat classé (booster rare,
// toutes les 2 défaites d'affilée, 3 par jour au plus). Les boosters « nation battue » restent hors plafond.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur';
import { boosterCarriere, consoler, depuisSauvegarde, nouvelleCollection, texteBoostersDuJour } from '../src/page/collection';

const lire = (f: string) => readFileSync(new URL(`../src/page/${f}`, import.meta.url), 'utf8');
const jour = '2026-12-03';

test('Carrière : 5 boosters du jour, puis 3 pièces par victoire, remis à zéro le lendemain', () => {
  assert.equal(REGLES.collection.boostersParJour.carriere, 5);
  assert.equal(REGLES.collection.dollarsApresPlafondCarriere, 3);
  const c = nouvelleCollection();
  const h = creerHasard(7);
  for (let i = 0; i < 5; i++) {
    const r = boosterCarriere(c, h, jour);
    assert.equal(r.boosters.length, 1);
    assert.equal(r.dollars, 0);
  }
  const avant = c.dollars;
  const r = boosterCarriere(c, h, jour);
  assert.equal(r.boosters.length, 0);
  assert.equal(r.dollars, 3);
  assert.equal(c.dollars, avant + 3);
  assert.equal(texteBoostersDuJour(c, { type: 'carriere' }, jour), 'Boosters du jour en Carrière : 5/5 (les suivants demain)');
  assert.equal(boosterCarriere(c, h, '2026-12-04').boosters.length, 1);
});

test('consolation : booster rare toutes les 2 défaites d\'affilée, 3 par jour au plus', () => {
  assert.equal(REGLES.collection.boostersParJour.consolation, 3);
  const c = nouvelleCollection();
  const h = creerHasard(3);
  const recus = [];
  for (let i = 0; i < 10; i++) { const b = consoler(c, h, jour); if (b) recus.push(b); }
  assert.equal(recus.length, 3);
  for (const b of recus) assert.equal(b.type, 'rare');
  assert.ok(consoler(c, h, '2026-12-04') === null && consoler(c, h, '2026-12-04'), 'de nouveau le lendemain');
});

test('les compteurs du jour sont gardés dans la sauvegarde', () => {
  const c = nouvelleCollection();
  boosterCarriere(c, creerHasard(1), jour);
  consoler(c, creerHasard(1), jour); consoler(c, creerHasard(1), jour);
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(d.boostersJour.carriere, 1);
  assert.equal(d.boostersJour.consolation, 1);
});

test('écrans : plus de consolation en Carrière, consolation en classé (pas sur un abandon), textes à jour', () => {
  const fin = lire('ecrans/fin.ts');
  assert.equal((fin.match(/consoler\(/g) ?? []).length, 1, 'une seule consolation solo : le classé sans adversaire');
  assert.match(fin, /S\.ordiEnLigne[\s\S]{0,600}consoler\(/);
  const amis = lire('ecrans/amis.ts');
  assert.match(amis, /v\.abandon !== 'moi'[^\n]*\n\s*const conso = consoler\(/);
  assert.match(lire('arene.ts'), /boosterCarriere\(c, hasard\)[\s\S]*boosterCarriere\(c, hasard\)/, 'Carrière et revanche des boss');
  assert.doesNotMatch(lire('ecrans/carriere.ts'), /booster de consolation/);
});
