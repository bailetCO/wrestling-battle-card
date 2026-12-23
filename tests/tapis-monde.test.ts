import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { atoutsMonLutteur, avantageMonLutteur, phraseAvantage, reglageCocoachTapis, surTapisMonde } from '../src/moteur/tapis-monde';
import { ATTAQUES, chanceAttaque, tapisNeuf } from '../src/moteur/tapis-libre';

const W = REGLES.combat3d.tapisLibre.monde;

test('Tapis dans le monde (D1, étape 1) : seul le combat de Cocoach au bunker passe sur le tapis', () => {
  assert.equal(surTapisMonde('cocoach'), true);
  for (const autre of ['gardien', 'rival', 'toto', 'avis', 'coureur', 'tour', 'duel', 'ile', 'malik']) assert.equal(surTapisMonde(autre), false, autre);
});

test('Avantage de Mon lutteur : rien au niveau 1, +0,5 % par niveau, plafonné à +10 % (atteint au niveau 21)', () => {
  assert.equal(avantageMonLutteur(1), 0);
  assert.equal(avantageMonLutteur(2), 0.005);
  assert.equal(avantageMonLutteur(12), 0.055);
  assert.equal(avantageMonLutteur(21), 0.1);
  assert.equal(avantageMonLutteur(30), 0.1);
  assert.equal(avantageMonLutteur(999), W.monLutteur.plafond);
  // Une valeur bizarre (vieille sauvegarde, erreur) ne donne jamais d'avantage ni de handicap.
  assert.equal(avantageMonLutteur(0), 0);
  assert.equal(avantageMonLutteur(-5), 0);
  assert.equal(avantageMonLutteur(Number.NaN), 0);
  assert.equal(avantageMonLutteur(12.9), 0.055);
});

test('Avantage de Mon lutteur : les chiffres viennent de config.ts', () => {
  const R = { ...W, monLutteur: { parNiveau: 0.01, plafond: 0.05 } };
  assert.equal(avantageMonLutteur(4, R), 0.03);
  assert.equal(avantageMonLutteur(30, R), 0.05);
});

test('Avantage de Mon lutteur : attaque et défense montent ensemble, et restent petites devant l’ordinateur fort', () => {
  assert.deepEqual(atoutsMonLutteur(1), { attaque: 1, defense: 1 });
  assert.deepEqual(atoutsMonLutteur(30), { attaque: 1.1, defense: 1.1 });
  const fort = REGLES.combat3d.tapisLibre.niveaux[2];
  assert.ok(atoutsMonLutteur(30).attaque < fort.attaque && atoutsMonLutteur(30).defense < fort.defense, 'l’adresse reste la clé');
});

test('Avantage de Mon lutteur : sur le tapis, ses attaques passent un peu mieux', () => {
  const neutre = tapisNeuf({ atouts: [{ attaque: 1, defense: 1 }, { attaque: 1, defense: 1 }] });
  const fort = tapisNeuf({ atouts: [atoutsMonLutteur(21), { attaque: 1, defense: 1 }] });
  const a = chanceAttaque(neutre, 0, ATTAQUES[0]), b = chanceAttaque(fort, 0, ATTAQUES[0]);
  assert.ok(b > a, `${b} > ${a}`);
  assert.ok(b <= a * 1.1 + 1e-9, 'pas plus que le plafond');
});

test('Avantage de Mon lutteur : la phrase de la carte d’accueil', () => {
  assert.equal(phraseAvantage(12), 'Ton lutteur, niveau 12 : +5,5 % en attaque et en défense.');
  assert.equal(phraseAvantage(25), 'Ton lutteur, niveau 25 : +10 % en attaque et en défense.');
  assert.equal(phraseAvantage(1), 'Ton lutteur, niveau 1 : chaque niveau lui donnera +0,5 % en attaque et en défense (jusqu’à +10 %).');
  assert.equal(phraseAvantage(Number.NaN), phraseAvantage(1));
});

test('Cocoach au bunker : lutte libre, niveau 2 du tapis pour l’épreuve (mission 19), niveau 3 pour le champion (mission 20)', () => {
  assert.deepEqual(reglageCocoachTapis(3), { mode: 'libre', niveau: 1 });
  assert.deepEqual(reglageCocoachTapis(4), { mode: 'libre', niveau: 2 });
  assert.deepEqual(reglageCocoachTapis(1), { mode: 'libre', niveau: 1 });
  assert.ok(reglageCocoachTapis(4).niveau < REGLES.combat3d.tapisLibre.niveaux.length);
});
