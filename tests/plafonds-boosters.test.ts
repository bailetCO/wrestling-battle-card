// Version 0.69.6 (02/12/2026, choix de Corentin) : boosters plafonnés par jour (5 en combat classé, 3 contre
// un même ami), mémoire des combats récompensés (200), fin de saison annoncée à l'heure du joueur, mesure de
// la bêta réparée (B-D).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import {
  MAX_RECOMPENSES_EN_LIGNE, boostersDuJour, depuisSauvegarde, nouvelleCollection, prendreBoostersDuJour, recompenser, texteBoostersDuJour,
} from '../src/page/collection';
import { finDeSaison } from '../src/page/classement';

const lire = (f: string) => readFileSync(new URL(`../src/page/${f}`, import.meta.url), 'utf8');
const cartes = (b: { cartes: string[] }[]) => b.filter((x) => x.cartes.length > 0).length;

test('combat classé : 8 boosters par jour (0.70.0) au plus, puis les médailles seulement', () => {
  assert.equal(REGLES.collection.boostersParJour.classe, 8);
  const c = nouvelleCollection();
  const jour = '2026-12-03';
  assert.equal(prendreBoostersDuJour(c, { type: 'classe' }, 2, jour), 2);
  assert.equal(prendreBoostersDuJour(c, { type: 'classe' }, 2, jour), 2);
  assert.equal(prendreBoostersDuJour(c, { type: 'classe' }, 3, jour), 3);
  assert.equal(prendreBoostersDuJour(c, { type: 'classe' }, 2, jour), 1, 'il n\'en reste qu\'un');
  assert.equal(prendreBoostersDuJour(c, { type: 'classe' }, 2, jour), 0);
  assert.equal(texteBoostersDuJour(c, { type: 'classe' }, jour), 'Boosters du jour en classé : 8/8 (les suivants demain)');
  assert.equal(prendreBoostersDuJour(c, { type: 'classe' }, 2, '2026-12-04'), 2, 'remis à zéro le lendemain');
});

test('entre amis : 3 boosters par adversaire et par jour (ferme à boosters, T7)', () => {
  assert.equal(REGLES.collection.boostersParJour.parAmi, 3);
  const c = nouvelleCollection();
  const jour = '2026-12-03';
  assert.equal(prendreBoostersDuJour(c, { type: 'ami', id: 'A' }, 2, jour), 2);
  assert.equal(prendreBoostersDuJour(c, { type: 'ami', id: 'A' }, 2, jour), 1);
  assert.equal(prendreBoostersDuJour(c, { type: 'ami', id: 'A' }, 2, jour), 0);
  assert.equal(prendreBoostersDuJour(c, { type: 'ami', id: 'B' }, 2, jour), 2, 'un autre ami a son propre compteur');
  assert.deepEqual(boostersDuJour(c, { type: 'classe' }, jour), { pris: 0, plafond: 8 }, 'le classé est à part');
});

test('une victoire au-delà du plafond rapporte encore ses médailles', () => {
  const c = nouvelleCollection();
  for (let k = 0; k < 4; k++) recompenser(c, 'enLigne', Math.random, 1, true, { type: 'classe' }); // 4 × 2 = les 8 du jour
  const medailles = c.medailles;
  const b = recompenser(c, 'enLigne', Math.random, 1, true, { type: 'classe' });
  assert.equal(cartes(b), 0, 'plus de booster aujourd\'hui');
  assert.equal(c.medailles, medailles + REGLES.economie.medaillesParVictoire.enLigne);
  assert.equal(cartes(recompenser(c, 'arene', Math.random)), 1, 'sans plafond (carrière) : inchangé');
});

test('compteur du jour gardé dans la sauvegarde, valeurs abîmées ignorées', () => {
  const c = nouvelleCollection();
  prendreBoostersDuJour(c, { type: 'ami', id: 'A' }, 2, '2026-12-03');
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relu.boostersJour, { jour: '2026-12-03', classe: 0, amis: { A: 2 }, carriere: 0, consolation: 0, tapis: 0 });
  const abime = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), boostersJour: { jour: 'demain', classe: -4, amis: 'x' } });
  assert.deepEqual(abime.boostersJour, { jour: '', classe: 0, amis: {}, carriere: 0, consolation: 0, tapis: 0 });
});

test('mémoire des combats en ligne récompensés : 200 entrées (B-F)', () => {
  assert.equal(MAX_RECOMPENSES_EN_LIGNE, 200);
  const c = nouvelleCollection();
  c.recompensesEnLigne = Array.from({ length: 250 }, (_, k) => `s-${k}`);
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).recompensesEnLigne.length, 200);
  assert.doesNotMatch(lire('ecrans/amis.ts'), /slice\(-50\)/);
});

test('fin de saison annoncée à l\'heure du joueur (B-B)', () => {
  assert.equal(finDeSaison('2026-12', 'America/St_Barthelemy'), 'jeudi 31 décembre à 20 h');
  assert.equal(finDeSaison('2026-12', 'Europe/Paris'), 'vendredi 1er janvier à 1 h');
  assert.match(lire('ecrans/classement.ts'), /Fin de la saison : \$\{finDeSaison\(k\.mois\)\} \(heure de ton téléphone\)/);
});

test('mesure de la bêta : le jour n\'est compté que si la fiche peut partir, et fiche dès l\'accord (B-D)', () => {
  const s = lire('ecrans/stats.ts');
  assert.match(s, /if \(!envoiPermis\(\) \|\| lireLocal\('wbc-ouverture-jour', ''\) === jour\) return;\s*ecrireLocal\('wbc-ouverture-jour', jour\);/);
  assert.match(s, /choisirAccord\(true, age\.checked\); f\.remove\(\); noterOuverture\(\);/);
});
