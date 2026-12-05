// Mise à jour du soir (01/12/2026) : version de test, validation, publication à 20 h.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireDocEtat, memeBuild, situation } from '../src/page/publication';
import { CANAL, adresseNormale, adresseTest, versionTest } from '../src/page/canal';
import { demandeGitHub, validerDemandePublication } from '../functions/src/publication-regles';

const v = (build: string, version = '0.66.0') => ({ build, version });

test('même construction : numéros courts et longs du même commit', () => {
  assert.equal(memeBuild('d25cb4c7603c', 'd25cb4c7603cf7784592000ba0042ad0047b2880'), true);
  assert.equal(memeBuild('d25cb4c76', 'd25cb4c76'), true);
  assert.equal(memeBuild('d25cb4c76', 'edfd24ddb'), false);
  assert.equal(memeBuild('d25', 'd25cb4c76'), false); // trop court pour être sûr
  assert.equal(memeBuild('', 'd25cb4c76'), false);
});

test('situation de la version de test dans le tableau de bord', () => {
  const base = { enLigne: v('aaaaaaa111', '0.65.4'), valide: null, valideLe: 0 };
  assert.equal(situation({ ...base, test: null }), 'inconnue');
  assert.equal(situation({ ...base, test: v('aaaaaaa111', '0.65.4') }), 'a-jour');
  assert.equal(situation({ ...base, test: v('bbbbbbb222') }), 'a-valider');
  assert.equal(situation({ ...base, test: v('bbbbbbb222'), valide: v('bbbbbbb222') }), 'validee');
  // Une version plus ancienne validée : la nouvelle version de test reste à valider.
  assert.equal(situation({ ...base, test: v('ccccccc333'), valide: v('bbbbbbb222') }), 'a-valider');
});

test('lecture du document Firestore publication/etat', () => {
  assert.deepEqual(lireDocEtat(undefined), { valide: null, valideLe: 0 });
  assert.deepEqual(lireDocEtat({ valide: { stringValue: 'pas-un-numero' } }).valide, null);
  const e = lireDocEtat({ valide: { stringValue: 'bbbbbbb222' }, versionValide: { stringValue: '0.66.0' }, valideLe: { timestampValue: '2026-12-01T18:00:00Z' } });
  assert.deepEqual(e.valide, v('bbbbbbb222'));
  assert.equal(e.valideLe, Date.parse('2026-12-01T18:00:00Z'));
});

test('« Publier maintenant » : seule une demande bien formée est acceptée', () => {
  assert.deepEqual(validerDemandePublication({ build: 'bbbbbbb222', version: '0.66.0' }), v('bbbbbbb222'));
  assert.equal(typeof validerDemandePublication({ build: 'main', version: '0.66.0' }), 'string');
  assert.equal(typeof validerDemandePublication({ build: 'bbbbbbb222', version: '0.66' }), 'string');
  assert.equal(typeof validerDemandePublication(null), 'string');
  const g = demandeGitHub();
  assert.match(g.adresse, /\/repos\/bailetCO\/wrestling-battle-card\/actions\/workflows\/pages\.yml\/dispatches$/);
  assert.deepEqual(g.corps, { ref: 'main', inputs: { publier: 'oui' } });
});

test('hors construction (tests) : version normale, adresses relatives', () => {
  assert.equal(CANAL, 'normal');
  assert.equal(versionTest, false);
  assert.equal(adresseNormale(), './');
  assert.equal(adresseTest(), './test/');
});
