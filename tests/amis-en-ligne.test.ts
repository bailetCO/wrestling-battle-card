// Amis en ligne (04/12/2026) : conversations, appels, actions montrées à côté du pseudo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionsAmi, appelValable, appelsAMontrer, cleAppel, idConversation, messagesAEffacer } from '../functions/src/amis-regles';
import { REGLES } from '../src/moteur';

test('une conversation a le même identifiant des deux côtés', () => {
  assert.equal(idConversation('bbb', 'aaa'), 'aaa_bbb');
  assert.equal(idConversation('aaa', 'bbb'), 'aaa_bbb');
  assert.equal(idConversation('aaa', 'aaa'), null);
  assert.equal(idConversation('a_b', 'ccc'), null);
  assert.equal(idConversation('../x', 'ccc'), null);
});

test('un appel est valable 45 secondes, combat et échange avec un code de salle', () => {
  const t = 1_000_000;
  assert.ok(appelValable({ type: 'combat', code: 'abcd', pseudo: 'Zoé', t }, t + 1000));
  assert.ok(!appelValable({ type: 'combat', code: 'abcd', pseudo: 'Zoé', t }, t + REGLES.amisEnLigne.appelS * 1000));
  assert.ok(!appelValable({ type: 'echange', pseudo: 'Zoé', t }, t));
  assert.ok(appelValable({ type: 'message', pseudo: 'Zoé', t }, t));
  assert.ok(!appelValable({ type: 'cadeau', pseudo: 'Zoé', t }, t));
  const tous = { u2: { type: 'echange', code: 'wxyz', pseudo: 'B', t: t + 10 }, u1: { type: 'combat', code: 'abcd', pseudo: 'A', t }, 'x/y': { type: 'message', pseudo: 'C', t } };
  assert.deepEqual(appelsAMontrer(tous, t + 20).map((x) => x.de), ['u1', 'u2']);
  assert.deepEqual(appelsAMontrer(tous, t + 20, new Set([cleAppel('u1', { type: 'combat', t })])).map((x) => x.de), ['u2']);
});

test('à côté du pseudo : rien si l\'amitié n\'est pas mutuelle, ⚔️ 🔄 💬 si l\'ami est libre en ligne', () => {
  const t = 10_000_000;
  const vu = { uid: 'u', idCoach: 'c', vu: t - 60_000, occupe: false };
  assert.deepEqual(actionsAmi(false, vu, t, true), { combat: false, echange: false, message: false, etat: 'en-ligne' });
  assert.deepEqual(actionsAmi(true, vu, t, true), { combat: true, echange: true, message: true, etat: 'en-ligne' });
  assert.deepEqual(actionsAmi(true, { ...vu, occupe: true }, t, true), { combat: false, echange: false, message: true, etat: 'occupe' });
  assert.deepEqual(actionsAmi(true, { ...vu, vu: t - 10 * 60_000 }, t, false), { combat: false, echange: false, message: false, etat: 'hors-ligne' });
});

test('une conversation garde ses 50 derniers messages', () => {
  const l = Array.from({ length: 53 }, (_, i) => ({ id: `m${i}`, quand: i }));
  assert.deepEqual(messagesAEffacer(l).sort(), ['m0', 'm1', 'm2']);
  assert.deepEqual(messagesAEffacer(l.slice(0, 50)), []);
});

test('règles Firebase : invitations seulement entre amis mutuels, conversations lues par leurs deux membres', async () => {
  const { readFileSync } = await import('node:fs');
  const rt = JSON.parse(readFileSync(new URL('../firebase/database.rules.json', import.meta.url), 'utf8')).rules;
  const ecrire = rt.appelsAmis.$dest.$src['.write'] as string;
  assert.match(ecrire, /auth\.uid === \$src && root\.child\('amisUid'\)\.child\(\$src\)\.child\(\$dest\)\.exists\(\) && root\.child\('amisUid'\)\.child\(\$dest\)\.child\(\$src\)\.exists\(\)/);
  assert.equal(rt.appelsAmis.$dest['.read'], 'auth != null && auth.uid === $dest');
  assert.match(rt.amisUid.$uid.$ami['.write'], /auth\.uid === \$uid/);
  assert.equal(rt.appelsAmis.$dest.$src.t['.validate'], 'newData.isNumber() && newData.val() === now');
  const fs = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = fs.slice(fs.indexOf('match /conversations/{id}'), fs.indexOf('match /conversations/{id}') + 600);
  assert.match(bloc, /allow read: if connecte\(\) && request\.auth\.uid in resource\.data\.membres/);
  assert.equal((bloc.match(/allow write: if false/g) ?? []).length, 2);
});
