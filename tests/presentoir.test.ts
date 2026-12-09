// Le présentoir : l'affichage d'une section dans le monde ouvert (src/moteur/presentoir.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { glisserPresentoir, rangDepartPresentoir, vuePresentoir } from '../src/moteur/presentoir';
import { LIEUX } from '../src/monde/lieux';
import { choixDe } from '../src/moteur/monde';

test('présentoir : un élément au centre, ses voisins sur les côtés, rien au-delà des bouts', () => {
  assert.deepEqual(vuePresentoir(1, 3), { rang: 1, avant: 0, apres: 2 });
  assert.deepEqual(vuePresentoir(0, 3), { rang: 0, avant: null, apres: 1 });
  assert.deepEqual(vuePresentoir(2, 3), { rang: 2, avant: 1, apres: null });
  assert.deepEqual(vuePresentoir(9, 3), { rang: 2, avant: 1, apres: null });
  assert.deepEqual(vuePresentoir(-4, 3), { rang: 0, avant: null, apres: 1 });
  assert.deepEqual(vuePresentoir(0, 1), { rang: 0, avant: null, apres: null });
});

test('présentoir : on glisse vers la gauche pour le suivant, vers la droite pour le précédent ; un petit geste ne change rien', () => {
  const S = REGLES.monde.presentoir.seuilGlisse;
  assert.equal(glisserPresentoir(1, -S, 3), 2);
  assert.equal(glisserPresentoir(1, S, 3), 0);
  assert.equal(glisserPresentoir(1, -S + 1, 3), 1);
  assert.equal(glisserPresentoir(1, S - 1, 3), 1);
  assert.equal(glisserPresentoir(2, -200, 3), 2, 'au bout, on ne va pas plus loin');
  assert.equal(glisserPresentoir(0, 200, 3), 0);
});

test('présentoir : on commence par le plus cher que le joueur peut s’offrir, sinon par le premier', () => {
  assert.equal(rangDepartPresentoir([15, 25, 63], 5000), 2);
  assert.equal(rangDepartPresentoir([15, 25, 63], 30), 1);
  assert.equal(rangDepartPresentoir([15, 25, 63], 15), 0);
  assert.equal(rangDepartPresentoir([15, 25, 63], 3), 0);
});

test('présentoir : à la Boutique, le choix « Boosters » ouvre le présentoir (plus l’ancienne page)', () => {
  const tous = Object.values(LIEUX).flatMap((l) => l.objets.flatMap((b) => choixDe(b)));
  const boosters = tous.filter((c) => c.nom === 'Boosters');
  assert.ok(boosters.length >= 1);
  for (const c of boosters) { assert.equal(c.action, 'boosters'); assert.equal(c.ecran, undefined); }
  const page = readFileSync('src/page/ecrans/monde.ts', 'utf8');
  assert.ok(page.includes("case 'boosters':"), 'le monde sait ouvrir le présentoir des boosters');
});
