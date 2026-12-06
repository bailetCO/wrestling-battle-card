// Prise en main d'un nouveau joueur : les combats après le premier comptent gagnés ou perdus (personne ne reste
// bloqué), puis Darius conclut une seule fois. Les joueurs d'avant ne sont pas concernés.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur';
import { nouvelleCollection, depuisSauvegarde } from '../src/page/collection';
import { CLE_FIN_PRISE_EN_MAIN, commencerPriseEnMain, compterCombatPriseEnMain, enPriseEnMain, finPriseEnMainAAnnoncer } from '../src/page/prise-en-main';

test('prise en main : un joueur d\'avant n\'est pas concerné', () => {
  const c = nouvelleCollection();
  assert.equal(c.priseEnMain, null);
  assert.equal(enPriseEnMain(c), false);
  assert.equal(compterCombatPriseEnMain(c), false);
  assert.equal(finPriseEnMainAAnnoncer(c), false);
});

test('prise en main : chaque combat compte, qu\'il soit gagné ou perdu, puis Darius conclut une fois', () => {
  const c = nouvelleCollection();
  commencerPriseEnMain(c);
  assert.equal(c.priseEnMain, REGLES.priseEnMain.combats);
  for (let i = 1; i <= REGLES.priseEnMain.combats; i++) {
    assert.ok(enPriseEnMain(c));
    assert.equal(compterCombatPriseEnMain(c), i === REGLES.priseEnMain.combats, `combat ${i}`);
  }
  assert.equal(enPriseEnMain(c), false);
  assert.ok(finPriseEnMainAAnnoncer(c));
  c.scenesVues.push(CLE_FIN_PRISE_EN_MAIN);
  assert.equal(finPriseEnMainAAnnoncer(c), false);
  assert.equal(compterCombatPriseEnMain(c), false, 'plus rien à compter ensuite');
  assert.equal(c.priseEnMain, 0);
});

test('prise en main : gardée par la sauvegarde, valeurs étranges écartées', () => {
  assert.equal(depuisSauvegarde({ priseEnMain: 1 }).priseEnMain, 1);
  assert.equal(depuisSauvegarde({ priseEnMain: 0 }).priseEnMain, 0);
  assert.equal(depuisSauvegarde({ priseEnMain: 99 }).priseEnMain, REGLES.priseEnMain.combats);
  assert.equal(depuisSauvegarde({ priseEnMain: -3 }).priseEnMain, null);
  assert.equal(depuisSauvegarde({}).priseEnMain, null);
});
