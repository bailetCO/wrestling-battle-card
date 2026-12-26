// Étape 3 de « relier les cartes au Tapis Libre » (Corentin, QCM du 25/12/2026, réponse 2A) : en solo, 1 booster pour chacune
// des 3 premières victoires du jour.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur';
import {
  boosterTapisSolo, boostersDuJour, depuisSauvegarde, lignesBoostersDuJour, nouvelleCollection, sortirBoostersTapis, texteBoostersDuJour,
} from '../src/page/collection';

const lire = (f: string) => readFileSync(new URL(`../src/page/${f}`, import.meta.url), 'utf8');
const jour = '2026-12-25';
const total = (c: ReturnType<typeof nouvelleCollection>) => Object.values(c.exemplaires).reduce((a, n) => a + (n ?? 0), 0);

test('en solo : 3 boosters par jour, puis plus rien, et de nouveau le lendemain', () => {
  assert.equal(REGLES.collection.boostersParJour.tapis, 3);
  const c = nouvelleCollection(), h = creerHasard(5), pieces = c.dollars;
  for (let i = 1; i <= 3; i++) {
    const avant = total(c), b = boosterTapisSolo(c, h, jour);
    assert.ok(b, `victoire ${i}`);
    assert.equal(total(c), avant + b.cartes.length, 'ses cartes sont dans la collection');
  }
  assert.equal(boosterTapisSolo(c, h, jour), null, 'la 4e victoire ne donne rien');
  assert.equal(c.dollars, pieces, 'ni pièces');
  assert.equal(texteBoostersDuJour(c, { type: 'tapis' }, jour), 'Boosters du jour au Tapis Libre : 3/3 (les suivants demain)');
  assert.deepEqual(boostersDuJour(c, { type: 'carriere' }, jour), { pris: 0, plafond: 5 }, 'la Carrière garde ses 5 boosters');
  assert.ok(lignesBoostersDuJour(c, jour).some((l) => l.nom === 'Tapis Libre en solo' && l.pris === 3 && l.plafond === 3));
  assert.ok(boosterTapisSolo(c, h, '2026-12-26'));
});

test('un booster pas ouvert attend dans la boîte, même après avoir fermé le jeu ; il ne s’ouvre qu’une fois', () => {
  const c = nouvelleCollection(), h = creerHasard(2);
  boosterTapisSolo(c, h, jour); boosterTapisSolo(c, h, jour);
  c.aOuvrir.push({ titre: 'Victoire contre Léa', source: 'amis', boosters: c.aOuvrir[0].boosters });
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(d.aOuvrir.map((r) => r.source), ['tapis', 'tapis', 'amis'], 'ceux gagnés entre amis aussi (perdus avant la 0.149.0)');
  assert.equal(d.boostersJour.tapis, 2);
  assert.equal(sortirBoostersTapis(d).length, 2);
  assert.deepEqual(d.aOuvrir.map((r) => r.source), ['amis'], 'les autres récompenses restent');
  assert.equal(sortirBoostersTapis(d).length, 0);
});

test('seulement « Lutter en solo » : ni un adversaire choisi, ni l’Entraînement, ni le guide', () => {
  assert.match(lire('ecrans/tapis-libre.ts'), /gains: OptionsTapis\['gains'\] = contre \|\| reglages \|\| guideDirect \? undefined/);
  assert.match(lire('tapis-libre/jeu.ts'), /gagnant === 0 && !o\.ligne \? o\.gains\?\.victoire\(\)/);
});
