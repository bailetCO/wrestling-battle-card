import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combatEnLigne, divisionDePoints, scoreEnLigne } from '../src/page/classement';
import { REGLES } from '../src/moteur/config';
import { nouvelleCollection } from '../src/page/collection';

test('Classements enrichis : la division se retrouve à partir des points du mois', () => {
  for (let d = 0; d < REGLES.classement.divisions.length - 1; d++) {
    assert.equal(divisionDePoints(scoreEnLigne(d, 0)), d, `début de la division ${d}`);
    assert.equal(divisionDePoints(scoreEnLigne(d, 1)), d);
  }
  assert.equal(divisionDePoints(0), 0);
  assert.equal(divisionDePoints(10_000_000), REGLES.classement.divisions.length - 1);
});

test('Classements enrichis : victoires et défaites du mois comptées à chaque combat en ligne', () => {
  const c = nouvelleCollection();
  const t0 = Date.UTC(2026, 11, 19, 12);
  combatEnLigne(c, true, t0);
  combatEnLigne(c, false, t0 + 10 * 60_000);
  combatEnLigne(c, true, t0 + 20 * 60_000);
  assert.equal(c.classement.victoires, 2);
  assert.equal(c.classement.defaites, 1);
  // Nouveau mois : tout repart de zéro.
  combatEnLigne(c, false, Date.UTC(2027, 0, 2, 12));
  assert.equal(c.classement.victoires, 0);
  assert.equal(c.classement.defaites, 1);
});

test('Classements enrichis : la règle du serveur accepte victoires et défaites, jamais plus que les combats joués', async () => {
  const regles = (await import('node:fs')).readFileSync('firebase/firestore.rules', 'utf8');
  assert.match(regles, /'enLigne', 'victoires', 'defaites', 'maj'\]/);
  assert.match(regles, /nouveau\(\)\.victoires \+ nouveau\(\)\.defaites <= nouveau\(\)\.enLigne/);
});

test('Mon compte : ce qui sera perdu est montré, la suppression efface la sauvegarde en ligne avant le compte', async () => {
  const fs = await import('node:fs');
  const { ceQuiSeraPerdu } = await import('../src/page/compte');
  const c = nouvelleCollection(); c.dollars = 1240;
  const l = ceQuiSeraPerdu(c);
  assert.equal(l.length, 4);
  assert.match(l[1], /1\s240 pièces/);
  const src = fs.readFileSync('src/page/compte.ts', 'utf8');
  const i = src.indexOf("method: 'DELETE'"), j = src.indexOf(':delete?key=');
  assert.ok(i > 0 && j > i, 'la sauvegarde part d’abord, puis le compte');
  const ecran = fs.readFileSync('src/page/ecrans/compte.ts', 'utf8');
  assert.match(ecran, /bouton\.disabled = \(ev\.target as HTMLInputElement\)\.value\.trim\(\)\.toUpperCase\(\) !== K\.mot/);
  assert.match(ecran, /data-plutot/);
  assert.equal(REGLES.primeTime.compte.mot, 'SUPPRIMER');
});
