// Non-régression (Corentin, 10/12/2026) : le cerveau ne sert que dans les combats du monde ouvert. Tous les autres
// combats contre l'ordinateur doivent se jouer EXACTEMENT comme avant : mêmes tirages, même récit pour une même graine.
// Les empreintes ci-dessous ont été relevées AVANT l'arrivée du cerveau (branche monde-ouvert, commit d1317174) :
// 40 combats par mode et par niveau, joués par la classe Partie (le chemin de l'écran de combat).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partie } from '../src/page/partie';
import { combatContreOrdi, empreintesHorsMonde } from './outils-rejeu';

const AVANT: Record<string, string> = {
  'classique-facile': '03ef1aa7', 'classique-normal': 'a296ba8a', 'classique-fort': '36cc7642',
  'rapide-facile': '717b703c', 'rapide-normal': 'cbea9ec6', 'rapide-fort': 'c7606ddf',
  'enchainement-facile': 'dd231942', 'enchainement-normal': '57fecc29', 'enchainement-fort': '16dc1e5f',
  'infini-facile': '5f6f025f', 'infini-normal': 'f55c7555', 'infini-fort': '438a8999',
  'auto-facile': '84b3bf5b', 'auto-normal': '7ecaf379', 'auto-fort': '4542c5f9',
};

test('hors du monde ouvert : 600 combats rejoués à l\'identique d\'avant le cerveau (classique, rapide, Enchaînement, durée infinie, automatique ; 3 niveaux)', () => {
  assert.deepEqual(empreintesHorsMonde(), AVANT);
});

test('monde ouvert : le combat est bien dirigé par le cerveau (le récit n\'est plus celui de l\'ancien ordinateur)', () => {
  let differents = 0;
  for (let g = 1; g <= 10; g++) {
    if (combatContreOrdi(g * 7919 + 13, 'fort', { monde: true }).empreinte !== combatContreOrdi(g * 7919 + 13, 'fort').empreinte) differents++;
  }
  assert.ok(differents >= 8, `${differents}/10`);
});

test('monde ouvert : un combat rejoué depuis son rapport est identique, aux 3 niveaux et avec un style', () => {
  for (const niveau of ['facile', 'normal', 'fort'] as const) {
    for (let g = 1; g <= 6; g++) {
      const { partie } = combatContreOrdi(g * 104729 + 5, niveau, { monde: true, style: g % 2 ? 'attaquant' : 'contreur' });
      const rejoue = Partie.rejouer(JSON.parse(JSON.stringify(partie.rapport())));
      assert.deepEqual(rejoue.journal, partie.etat.journal);
      assert.equal(rejoue.vainqueur, partie.etat.vainqueur);
    }
  }
});

test('monde ouvert : même graine, même combat (le cerveau ne tire son hasard que de la fonction unique)', () => {
  for (const niveau of ['facile', 'normal', 'fort'] as const) {
    assert.equal(combatContreOrdi(4242, niveau, { monde: true }).empreinte, combatContreOrdi(4242, niveau, { monde: true }).empreinte);
  }
});

test('monde ouvert : le rapport note le style de l\'adversaire ; hors du monde, rien de plus qu\'avant', () => {
  assert.equal(combatContreOrdi(7, 'normal', { monde: true, style: 'ruse' }).partie.rapport().options.style, 'ruse');
  assert.deepEqual(Object.keys(combatContreOrdi(7, 'normal').partie.rapport().options).sort(), ['enchainement', 'infini', 'rapide']);
});
