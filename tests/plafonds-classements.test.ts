// Plafonds par jour des classements (0.70.2, faille T6) : un script ne peut plus remplir un classement
// en une journée. Les règles Firebase sont vérifiées sur leur texte (pas d'émulateur dans les tests).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur';

const regles = readFileSync('firebase/firestore.rules', 'utf8');
const bloc = (chemin: string) => regles.slice(regles.indexOf(`match /${chemin}`), regles.indexOf('match /', regles.indexOf(`match /${chemin}`) + 7));

test('Challenge du mois : 60 points par jour du mois au plus', () => {
  assert.match(bloc('challenges/'), /nouveau\(\)\.points <= 60 \* request\.time\.day\(\)/);
  // Un vrai joueur : 11 points par créateur et par mois (4 défis) ; 60 par jour laisse 5 créateurs par jour.
  assert.equal(REGLES.challenges.defis.reduce((n, d) => n + d.points, 0), 11);
});

test('Semaine : 750 points en ligne et 60 en Challenge par jour écoulé', () => {
  assert.match(bloc('semaines/'), /nouveau\(\)\.enLigne <= 750 \* joursDeSemaine\(\) && nouveau\(\)\.challenge <= 60 \* joursDeSemaine\(\)/);
  assert.match(regles, /function joursDeSemaine\(\) \{ return request\.time\.dayOfWeek\(\) \+ 1; \}/);
});

test('Palmarès à vie : plafonds par jour depuis l\'ouverture du jeu', () => {
  const b = bloc('palmares/');
  assert.match(b, /nouveau\(\)\.fort <= 150 \* joursDepuisOuverture\(\)/);
  assert.match(b, /nouveau\(\)\.saison <= 50 \* joursDepuisOuverture\(\)/);
  assert.match(b, /nouveau\(\)\.get\('perso', 0\) <= 100 \* joursDepuisOuverture\(\)/);
  assert.match(regles, /timestamp\.date\(2026, 11, 1\)/);
});
