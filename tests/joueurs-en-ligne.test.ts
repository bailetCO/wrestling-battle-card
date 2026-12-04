// Joueurs en ligne visibles et ajout en ami (02/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lireJoueur } from '../src/page/joueurs-en-ligne';
import { ajouterAmi } from '../src/page/parrainage';
import { nouvelleCollection } from '../src/page/collection';

test('fiche « en ligne » lue : pseudo et identifiant de coach obligatoires, niveau au moins 1', () => {
  const j = lireJoueur('x/joueursEnLigne/u1', { idCoach: { stringValue: 'c-1' }, pseudo: { stringValue: 'Zoé' }, niveau: { integerValue: '7' }, vu: { timestampValue: '2026-12-02T10:00:00Z' } })!;
  assert.deepEqual(j, { uid: 'u1', idCoach: 'c-1', pseudo: 'Zoé', niveau: 7, vu: Date.parse('2026-12-02T10:00:00Z') });
  assert.equal(lireJoueur('x/u2', { pseudo: { stringValue: 'Zoé' } }), null);
  assert.equal(lireJoueur('x/u3', { idCoach: { stringValue: 'c' }, pseudo: { stringValue: 'Bob' } })!.niveau, 1);
});

test('ajouter en ami un joueur en ligne : il rejoint mes amis (pas moi-même)', () => {
  const c = nouvelleCollection();
  ajouterAmi(c, 'c-zoe', 'Zoé');
  assert.equal(c.amis['c-zoe'].pseudo, 'Zoé');
  ajouterAmi(c, c.idCoach, 'Moi');
  assert.equal(c.amis[c.idCoach], undefined);
});

test('règles Firestore : chacun écrit et efface seulement sa fiche « en ligne », lue par les joueurs connectés', () => {
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /joueursEnLigne/{joueur}'), r.indexOf('match /appareils/{appareil}'));
  assert.match(bloc, /request\.auth\.uid == joueur/);
  assert.match(bloc, /hasOnly\(\['idCoach', 'pseudo', 'niveau', 'vu', 'occupe'\]\)/); // occupe : en combat (amis en ligne, 04/12/2026)
  assert.match(bloc, /occupe is bool/);
  assert.match(bloc, /allow delete: if connecte\(\) && request\.auth\.uid == joueur/);
  assert.match(bloc, /allow read: if connecte\(\)/);
});
