// Le retour d'un joueur (06/12/2026, « le parcours du lendemain ») : accueil de Darius le lendemain du premier jour,
// une fenêtre à la fois, conseil d'ouvrir ses récompenses après des défaites de Carrière, bouton qui brille.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur';
import { nouvelleCollection, depuisSauvegarde } from '../src/page/collection';
import { commencerPriseEnMain } from '../src/page/prise-en-main';
import { CLE_LENDEMAIN, accueilLendemainAMontrer, conseilOuvrirRecompenses, noterCarriere, rappelCompteAuPlusTard, recompensesBrillent, texteAccueilLendemain, texteConseilRecompenses } from '../src/page/lendemain';

test('lendemain : Darius accueille une fois le nouveau joueur, dès le jour suivant son premier jour', () => {
  const c = nouvelleCollection();
  assert.equal(accueilLendemainAMontrer(c, '2026-12-07', true, 3), false, 'joueur d\'avant : rien');
  commencerPriseEnMain(c, '2026-12-06');
  assert.equal(accueilLendemainAMontrer(c, '2026-12-06', true, 3), false, 'pas le premier jour');
  assert.ok(accueilLendemainAMontrer(c, '2026-12-07', true, 0));
  assert.ok(accueilLendemainAMontrer(c, '2026-12-09', false, 2), 'revenu plus tard : toujours accueilli');
  assert.equal(accueilLendemainAMontrer(c, '2026-12-07', false, 0), false, 'rien à prendre : pas de fenêtre');
  c.scenesVues.push(CLE_LENDEMAIN);
  assert.equal(accueilLendemainAMontrer(c, '2026-12-08', true, 3), false, 'une seule fois');
});

test('lendemain : le texte cite le cadeau et les récompenses à ouvrir', () => {
  assert.match(texteAccueilLendemain(true, 6), /cadeau du jour.*6 récompenses à ouvrir/);
  assert.match(texteAccueilLendemain(true, 0), /cadeau du jour/);
  assert.doesNotMatch(texteAccueilLendemain(true, 0), /récompense/);
  assert.match(texteAccueilLendemain(false, 1), /1 récompense à ouvrir/);
});

test('lendemain : le rappel « pas connecté » attend une ouverture sans autre fenêtre', () => {
  assert.equal(rappelCompteAuPlusTard(true, false), true);
  assert.equal(rappelCompteAuPlusTard(false, false), false);
  assert.equal(rappelCompteAuPlusTard(true, true), false, 'connecté : sa bulle ou son alerte reste');
});

test('lendemain : conseil d\'ouvrir ses récompenses après des défaites de Carrière d\'affilée', () => {
  const c = nouvelleCollection();
  c.aOuvrir.push({ titre: 'Quête', source: 'quetes', boosters: [] } as unknown as (typeof c.aOuvrir)[number]);
  for (let i = 1; i < REGLES.rappels.defaitesCarrierePourConseil; i++) noterCarriere(c, false);
  assert.equal(conseilOuvrirRecompenses(c), false, 'pas encore');
  noterCarriere(c, false);
  assert.ok(conseilOuvrirRecompenses(c));
  c.aOuvrir = [];
  assert.equal(conseilOuvrirRecompenses(c), false, 'rien à ouvrir : pas de conseil');
  noterCarriere(c, true);
  assert.equal(c.defaitesCarriere, 0, 'une victoire remet la série à zéro');
  assert.match(texteConseilRecompenses(3), /3 récompenses pas encore ouvertes/);
});

test('lendemain : la série de défaites de Carrière est gardée dans la sauvegarde', () => {
  const c = nouvelleCollection();
  noterCarriere(c, false); noterCarriere(c, false);
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).defaitesCarriere, 2);
  assert.equal(depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), defaitesCarriere: -3 }).defaitesCarriere, 0);
});

test('lendemain : le bouton des récompenses brille à partir du seuil', () => {
  const n = REGLES.rappels.recompensesQuiBrillent;
  assert.equal(recompensesBrillent(n - 1), false);
  assert.ok(recompensesBrillent(n));
});
