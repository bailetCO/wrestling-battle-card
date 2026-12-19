// La fiche de l'adversaire avant le match (Corentin, 19/12/2026) : quand la montrer, et quelle phrase.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NATIONS, REGLES } from '../src/moteur/config';
import { chanceEnClair, codeNation, ficheAvantMatchVoulue, texteAvantMatch } from '../src/moteur/avant-match';

const A = REGLES.primeTime.avantMatch;

test('avant-match : la fiche part seule au bout de 3 secondes', () => {
  assert.equal(A.dureeMs, 3000);
});

test('avant-match : pas pendant un tutoriel, une partie d\'essai, un combat auto ni un combat du monde', () => {
  const base = { tuto: false, essai: false, auto: false, monde: false };
  assert.equal(ficheAvantMatchVoulue(base), true);
  assert.equal(ficheAvantMatchVoulue({ ...base, tuto: true }), false);
  assert.equal(ficheAvantMatchVoulue({ ...base, essai: true }), false);
  assert.equal(ficheAvantMatchVoulue({ ...base, auto: true }), false);
  assert.equal(ficheAvantMatchVoulue({ ...base, monde: true }), false);
});

test('avant-match : chaque nation du jeu a un code à 3 lettres et un nom pour les phrases', () => {
  for (const n of NATIONS) {
    const code = codeNation(n.id);
    assert.ok(code && /^[A-Z]{3}$/.test(code), `${n.id} : code ${code}`);
    assert.ok(A.nations[n.id][1].length > 0);
  }
  assert.equal(codeNation('turquie'), 'TUR');
  assert.equal(codeNation('inconnue'), null);
});

test('avant-match : Carrière, le boss de la nation', () => {
  const t = texteAvantMatch({ type: 'carriere', nation: 'turquie', rang: 5, total: 5 });
  assert.equal(t.mode, 'Carrière · Turquie');
  assert.equal(t.enjeu, 'Bats-le pour finir la Turquie');
});

test('avant-match : Carrière, un adversaire avant le boss', () => {
  const t = texteAvantMatch({ type: 'carriere', nation: 'japon', rang: 2, total: 5 });
  assert.equal(t.mode, 'Carrière · Japon');
  assert.equal(t.enjeu, 'Bats-le : encore 3 après lui pour finir le Japon');
});

test('avant-match : revanche contre un boss, la chance vient des règles', () => {
  assert.equal(chanceEnClair(1 / 3), '1 chance sur 3');
  assert.equal(chanceEnClair(0.2), '1 chance sur 5');
  const t = texteAvantMatch({ type: 'revanche', nation: 'iran', chance: REGLES.arene.chanceCarteBoss });
  assert.equal(t.mode, 'Revanche · Iran');
  assert.equal(t.enjeu, `Revanche : 1 chance sur ${Math.round(1 / REGLES.arene.chanceCarteBoss)} de gagner sa carte`);
});

test('avant-match : les autres situations ont chacune leur mode et leur phrase', () => {
  assert.deepEqual(texteAvantMatch({ type: 'entrainement' }), { mode: 'Entraînement', enjeu: 'Entraînement : pour progresser' });
  assert.deepEqual(texteAvantMatch({ type: 'classe' }), { mode: 'Classé', enjeu: 'Combat classé : des points de classement en jeu' });
  assert.equal(texteAvantMatch({ type: 'amis' }).mode, 'Entre amis');
  for (const type of ['defiCreateur', 'defiJour', 'interclub', 'combat'] as const) {
    const t = texteAvantMatch({ type });
    assert.ok(t.mode && t.enjeu && !/\{/.test(t.enjeu), type);
  }
  assert.ok(!/\{/.test(texteAvantMatch({ type: 'perso', nation: 'usa' }).enjeu));
});
