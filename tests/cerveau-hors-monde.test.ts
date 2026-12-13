// Non-régression (Corentin, 10/12/2026) : le cerveau ne sert que dans les combats du monde ouvert. Tous les autres
// combats contre l'ordinateur doivent se jouer EXACTEMENT comme avant : mêmes tirages, même récit pour une même graine.
// Les empreintes ci-dessous ont été relevées AVANT l'arrivée du cerveau (branche monde-ouvert, commit d1317174) :
// 40 combats par mode et par niveau, joués par la classe Partie (le chemin de l'écran de combat).
// Relevées de nouveau le 10/12/2026 pour les quatre familles : les cartes tirées dans ces combats ont changé (34 lutteurs
// ont une autre action de base et une autre endurance), donc le récit aussi. Ni l'ancien ordinateur ni le cerveau n'ont
// été touchés par ce changement : juste avant lui, les empreintes d'origine passaient encore.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partie } from '../src/page/partie';
import { combatContreOrdi, empreintesHorsMonde } from './outils-rejeu';

const AVANT: Record<string, string> = {
  'classique-facile': '4d6b4d2b', 'classique-normal': '9d77e45c', 'classique-fort': '77b11003',
  'rapide-facile': '37f24229', 'rapide-normal': 'ec66df55', 'rapide-fort': '73aa10c7',
  'enchainement-facile': '376b1dc0', 'enchainement-normal': '7b508b24', 'enchainement-fort': '72e0b677',
  'infini-facile': 'ad8166df', 'infini-normal': '895d4d65', 'infini-fort': '5373940f',
  'auto-facile': '09bc0da9', 'auto-normal': '98f8c45c', 'auto-fort': 'a1cd726b',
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
