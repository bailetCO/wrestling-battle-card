// Combat auto en Carrière et en tournoi, renforcement des adversaires, nouvelle carrière à chaque
// saison (retours de Corentin du 28/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { compterAuto, defRenforcee, noterCombatAuto, refusAuto, renfortDe } from '../src/page/auto';
import { PAR_NATION, areneTerminee, etapeArene, nationsArene, victoireArene } from '../src/page/arene';
import { nouvelleSaison, passerPalier, nbPaliers } from '../src/page/saison';

const J = '2026-11-28';

test('auto : permis seulement après une victoire à la main dans le même mode', () => {
  const c = nouvelleCollection();
  assert.ok(refusAuto(c, 'carriere', 'moi', 'usa', J));
  noterCombatAuto(c, 'carriere', 'usa', true, false);
  assert.equal(refusAuto(c, 'carriere', 'moi', 'usa', J), null);
  assert.ok(refusAuto(c, 'tournoi', 'moi', 'usa', J), 'Carrière et tournoi sont séparés');
  noterCombatAuto(c, 'tournoi', 'usa', true, true); // une victoire en auto n'ouvre pas l'auto
  assert.ok(refusAuto(c, 'tournoi', 'moi', 'usa', J));
});

test('auto : une défaite en auto bloque jusqu\'à une victoire à la main', () => {
  const c = nouvelleCollection();
  noterCombatAuto(c, 'carriere', 'usa', true, false);
  noterCombatAuto(c, 'carriere', 'usa', false, true);
  assert.match(refusAuto(c, 'carriere', 'moi', 'usa', J)!, /perdu en auto/);
  noterCombatAuto(c, 'carriere', 'usa', true, true); // gagner en auto ne débloque pas (impossible de toute façon)
  assert.ok(refusAuto(c, 'carriere', 'moi', 'usa', J));
  noterCombatAuto(c, 'carriere', 'usa', false, false); // défaite à la main : toujours bloqué
  assert.ok(refusAuto(c, 'carriere', 'moi', 'usa', J));
  noterCombatAuto(c, 'carriere', 'usa', true, false);
  assert.equal(refusAuto(c, 'carriere', 'moi', 'usa', J), null);
});

test('auto : 5 combats par jour pour un même duo, remis à zéro le lendemain', () => {
  const c = nouvelleCollection();
  noterCombatAuto(c, 'carriere', 'usa', true, false);
  noterCombatAuto(c, 'carriere', 'russie', true, false);
  for (let k = 0; k < REGLES.auto.parJourParDuo; k++) compterAuto(c, 'moi', 'usa', J);
  assert.match(refusAuto(c, 'carriere', 'moi', 'usa', J)!, /aujourd'hui/);
  assert.equal(refusAuto(c, 'carriere', 'moi', 'russie', J), null, 'autre adversaire : permis');
  assert.equal(refusAuto(c, 'carriere', 'autre', 'usa', J), null, 'autre lutteur à moi : permis');
  assert.equal(refusAuto(c, 'carriere', 'moi', 'usa', '2026-11-29'), null, 'lendemain : remis à zéro');
});

test('renforcement : +2 % d\'endurance et de force par victoire, au plus +40 %, par mode', () => {
  const c = nouvelleCollection();
  const def = LUTTEURS.find((l) => l.id === 'usa')!;
  assert.equal(renfortDe(c, 'carriere', 'usa'), 0);
  for (let k = 0; k < 3; k++) noterCombatAuto(c, 'carriere', 'usa', true, k > 0);
  assert.equal(renfortDe(c, 'carriere', 'usa'), 0.06);
  assert.equal(renfortDe(c, 'tournoi', 'usa'), 0);
  for (let k = 0; k < 30; k++) noterCombatAuto(c, 'carriere', 'usa', true, false);
  assert.equal(renfortDe(c, 'carriere', 'usa'), 0.4);
  const r = defRenforcee(def, 0.4);
  assert.equal(r.enduranceMax, Math.round(def.enduranceMax * 1.4));
  assert.equal(r.force, Math.round(def.force * 1.4));
  assert.equal(r.recuperation, def.recuperation);
});

test('sauvegarde : suivi auto gardé ; ancienne liste recopiée dans les deux modes', () => {
  const c = nouvelleCollection();
  noterCombatAuto(c, 'tournoi', 'iran', true, false);
  compterAuto(c, 'moi', 'iran', J);
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relu.auto.tournoi.battus, ['iran']);
  assert.equal(relu.auto.tournoi.victoires.iran, 1);
  assert.equal(relu.auto.duos['moi>iran'], 1);
  const ancienne = JSON.parse(JSON.stringify(nouvelleCollection()));
  delete ancienne.auto; ancienne.battusMain = ['europe'];
  const r2 = depuisSauvegarde(ancienne);
  assert.deepEqual(r2.auto.carriere.battus, ['europe']);
  assert.deepEqual(r2.auto.tournoi.battus, ['europe']);
});

test('carrière : terminée = +1 carrière ; nouvelle saison = nouvelle carrière remélangée', () => {
  const h = creerHasard(9);
  const c = nouvelleCollection();
  c.medailles = 55; // saison ouverte
  const avant = nationsArene(c).map((n) => n.id);
  noterCombatAuto(c, 'carriere', 'usa', true, false);
  for (let k = 0; k < avant.length * PAR_NATION; k++) victoireArene(c, h);
  assert.ok(areneTerminee(c));
  assert.equal(c.carrieres, 1);
  while (c.saison.palier < nbPaliers(c)) passerPalier(c, h);
  assert.ok(nouvelleSaison(c, h));
  assert.equal(c.arene, 0);
  assert.ok(!areneTerminee(c));
  const apres = nationsArene(c).map((n) => n.id);
  assert.deepEqual([...apres].sort(), [...avant].sort());
  assert.notDeepEqual(apres, avant, 'ordre remélangé');
  assert.equal(etapeArene(c).nation!.id, apres[0]);
  assert.equal(renfortDe(c, 'carriere', 'usa'), 0.02, 'le renforcement est gardé');
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).ordreCarriere, apres);
});

test('carrière : les quêtes de nations restent validées après une nouvelle carrière', async () => {
  const { nationsBattues } = await import('../src/page/histoire');
  const c = nouvelleCollection();
  c.carrieres = 1; c.arene = 0;
  assert.equal(nationsBattues(c), nationsArene(c).length);
  const ancienne = JSON.parse(JSON.stringify(nouvelleCollection()));
  ancienne.arene = nationsArene().length * PAR_NATION; delete ancienne.carrieres;
  assert.equal(depuisSauvegarde(ancienne).carrieres, 1, 'carrière finie avant la mise à jour : comptée');
});
