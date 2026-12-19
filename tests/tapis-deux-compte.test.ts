import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bilanTapisDeux, cleTapisDeux } from '../src/moteur/tapis-deux-compte';
import { REGLES } from '../src/moteur/config';

const MIN = REGLES.combat3d.tapisLibre.ligne.compte.abandonMinS;

test('Tapis à deux : une victoire au combat donne la récompense et compte pour les quêtes', () => {
  const b = bilanTapisDeux({ gagne: true, raison: 'combat', dureeS: 10 });
  assert.deepEqual([b.recompense, b.quetes], [true, true]);
});

test('Tapis à deux : une défaite compte pour les quêtes, sans récompense', () => {
  const b = bilanTapisDeux({ gagne: false, raison: 'combat', dureeS: 200 });
  assert.deepEqual([b.recompense, b.quetes], [false, true]);
});

test('Tapis à deux : connexion perdue, rien ne compte', () => {
  for (const gagne of [true, false]) {
    const b = bilanTapisDeux({ gagne, raison: 'coupure', dureeS: 500 });
    assert.deepEqual([b.recompense, b.quetes], [false, false]);
  }
});

test('Tapis à deux : une victoire par abandon ne compte qu’après un vrai combat, et jamais pour les quêtes', () => {
  assert.equal(bilanTapisDeux({ gagne: true, raison: 'abandon', dureeS: MIN - 1 }).recompense, false);
  const b = bilanTapisDeux({ gagne: true, raison: 'abandon', dureeS: MIN });
  assert.deepEqual([b.recompense, b.quetes], [true, false]);
  assert.deepEqual([bilanTapisDeux({ gagne: false, raison: 'abandon', dureeS: 999 }).recompense, bilanTapisDeux({ gagne: false, raison: 'abandon', dureeS: 999 }).quetes], [false, false]);
});

test('Tapis à deux : chaque partie (revanche comprise) a sa clé', () => {
  assert.notEqual(cleTapisDeux('abcde', 1), cleTapisDeux('abcde', 2));
});

import { readFileSync } from 'node:fs';
import { appelValable } from '../functions/src/amis-regles';

test('Défier sur le tapis : un appel de combat peut porter un code de 5 lettres (pas un échange)', () => {
  const t = Date.now();
  assert.equal(appelValable({ type: 'combat', code: 'abcde', pseudo: 'x', t }, t), true);
  assert.equal(appelValable({ type: 'combat', code: 'abcd', pseudo: 'x', t }, t), true);
  assert.equal(appelValable({ type: 'echange', code: 'abcde', pseudo: 'x', t }, t), false);
  const regles = readFileSync('firebase/database.rules.json', 'utf8');
  assert.match(regles, /"code": \{\s*"\.validate": "newData\.isString\(\) && newData\.val\(\)\.matches\(\/\^\[a-z\]\{4,5\}\$\/\)"/);
});

test('Entre amis : le tapis et les cartes côte à côte, le code de 5 lettres ouvre le Tapis à deux', () => {
  const amis = readFileSync('src/page/ecrans/amis.ts', 'utf8');
  assert.match(amis, /data-tapis-deux/);
  assert.match(amis, /data-creer="collection"/); // les salles de cartes restent
  assert.match(amis, /if \(codeTapisValide\(code\)\) return ouvrirSalleTapisLibre\(code, 'invite'\)/);
  const enLigne = readFileSync('src/page/ecrans/amis-en-ligne.ts', 'utf8');
  assert.match(enLigne, /if \(surTapis\) ouvrirSalleTapisLibre\(appel\.code!, 'invite'\)/);
  assert.match(enLigne, /if \(type === 'tapis'\) ouvrirSalleTapisLibre\(code, 'hote'\)/);
});
