import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, bateauPresent, dialogueForain, forainsAbsents, panneauStand, standsIleOuverts, voisinsIle, type ReglesIle } from '../src/moteur';

const R: ReglesIle = { bateau: ['a', 'b'], stands: [
  { id: 'sa', nom: 'le stand A', qui: 'Ana', evenements: ['a', 'a-reste'], ferme: 'A fermé', persos: { ana: 'Ici Ana.' } },
  { id: 'sb', nom: 'le stand B', qui: 'Bob et Bill', evenements: ['b'], ferme: 'B fermé', persos: { bob: 'Ici Bob.', bill: 'Ici Bill.' } },
] };

test('Île d\'événement : le bateau n\'est au Port que pendant un événement', () => {
  assert.equal(bateauPresent([], R), false);
  assert.equal(bateauPresent(['a-reste'], R), false, 'des restes vendus hors événement ne font pas venir le bateau');
  assert.equal(bateauPresent(['b'], R), true);
});

test('Île d\'événement : un stand fermé reste là, vide, avec son panneau', () => {
  assert.deepEqual(forainsAbsents(['b'], R), ['ana']);
  assert.deepEqual(forainsAbsents([], R), ['ana', 'bob', 'bill']);
  assert.equal(panneauStand('sa', ['b'], R), 'A fermé');
  assert.match(panneauStand('sb', ['b'], R)!, /ouvert/);
  assert.equal(dialogueForain('ana', ['b'], R), null, 'un forain absent ne dit rien');
});

test('Île d\'événement : seul, un forain dit simplement son texte', () => {
  assert.equal(dialogueForain('bob', ['b'], R), 'Ici Bob.');
});

test('Île d\'événement : les nouveaux remercient les anciens, les anciens annoncent les nouveaux', () => {
  const [a, b] = standsIleOuverts(['a', 'b'], R);
  assert.deepEqual(voisinsIle(a, ['a', 'b'], R), { remercie: [], annonce: [b] });
  assert.deepEqual(voisinsIle(b, ['a', 'b'], R), { remercie: [a], annonce: [] });
  assert.match(dialogueForain('ana', ['a', 'b'], R)!, /^Ici Ana\. Du nouveau juste à côté : le stand B\. Vas-y de notre part !$/);
  assert.match(dialogueForain('bill', ['b', 'a-reste'], R)!, /^Ici Bill\. Un grand merci à Ana pour l’accueil sur l’île !$/);
});

test('Île d\'événement, réglages : trois stands (Noël avec Jo, Nemea, Yalouz), chacun avec ses forains et ses textes', () => {
  const S = REGLES.ileEvenement.stands;
  assert.deepEqual(S.map((s) => s.id), ['evenement-stand-noel', 'evenement-stand-nemea', 'evenement-stand-yalouz']);
  assert.deepEqual(Object.keys(S[0].persos), ['evenement-jo']);
  for (const s of S) for (const t of Object.values(s.persos)) assert.ok(t.length > 20 && !/France/.test(t));
  assert.equal(bateauPresent(['nemea-edition']), false);
  assert.equal(bateauPresent(['yalouz']), true);
});
