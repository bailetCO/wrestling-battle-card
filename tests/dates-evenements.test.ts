// Dates de fin des événements modifiables depuis le tableau de bord (Corentin, 08/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EVENEMENT_NEMEA, EVENEMENT_NOEL } from '../src/moteur/index';
import { FIN_PREVUE, appliquerFins, finChoisie } from '../src/page/dates-evenements';
import { evenementNoelEnCours } from '../src/page/noel';
import { evenementNemeaEnCours } from '../src/page/marques';

test('dates des événements : la date choisie remplace la date prévue, et les règles du jeu la suivent', () => {
  assert.equal(evenementNoelEnCours('2026-12-26'), false);
  appliquerFins({ noel: '2026-12-28', nemea: '2026-12-30' });
  assert.equal(EVENEMENT_NOEL.fin, '2026-12-28');
  assert.equal(EVENEMENT_NEMEA.fin, '2026-12-30');
  assert.equal(evenementNoelEnCours('2026-12-26'), true); // prolongé
  assert.equal(evenementNemeaEnCours('2026-12-31'), false); // terminé plus tôt
  assert.equal(finChoisie('noel'), '2026-12-28');
  appliquerFins({});
  assert.equal(EVENEMENT_NOEL.fin, FIN_PREVUE.noel);
  assert.equal(finChoisie('noel'), null);
});

test('dates des événements : une date invalide ou avant le début est ignorée', () => {
  appliquerFins({ noel: 'demain', nemea: '2026-01-01' });
  assert.equal(EVENEMENT_NOEL.fin, FIN_PREVUE.noel);
  assert.equal(EVENEMENT_NEMEA.fin, FIN_PREVUE.nemea);
});

test('dates des événements : seul l\'administrateur écrit reglages/evenements, et seulement les dates', () => {
  const r = readFileSync('firebase/firestore.rules', 'utf8');
  const bloc = r.slice(r.indexOf('match /reglages/{id}'), r.indexOf('match /presences/'));
  assert.match(bloc, /id == 'evenements' && admin\(\)/);
  assert.match(bloc, /hasOnly\(\['noel', 'nemea'\]\)/);
});
