// JARVIS dans le jeu (04/12/2026) : règles de la conversation d'aide (functions/src/jarvis-chat-regles.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import {
  autoriserConversation, consignesJarvis, conversationsRestantes, coutDollars, jourParis, lireSortie, plafondAtteint, validerChat,
} from '../functions/src/jarvis-chat-regles';

const J = REGLES.jarvisChat;
const ligne = (qui: 'joueur' | 'jarvis', texte = 'Bonjour') => ({ qui, texte });

test('validerChat : conversation qui alterne et finit par le joueur', () => {
  const d = validerChat({ id: 'abcd1234', lignes: [ligne('joueur'), ligne('jarvis'), ligne('joueur', '  Le booster ne s\'ouvre pas  ')], ecran: 'boutique', version: '0.89.0' });
  assert.ok(typeof d !== 'string');
  assert.equal(d.lignes.length, 3);
  assert.equal(d.lignes[2].texte, 'Le booster ne s\'ouvre pas');
  assert.equal(d.ecran, 'boutique');
});

test('validerChat : refuse un mauvais ordre, une fin par JARVIS, un identifiant bizarre ou un message vide', () => {
  assert.equal(typeof validerChat({ id: 'abcd1234', lignes: [ligne('jarvis')] }), 'string');
  assert.equal(typeof validerChat({ id: 'abcd1234', lignes: [ligne('joueur'), ligne('jarvis')] }), 'string');
  assert.equal(typeof validerChat({ id: '../x', lignes: [ligne('joueur')] }), 'string');
  assert.equal(typeof validerChat({ id: 'abcd1234', lignes: [ligne('joueur', '   ')] }), 'string');
  assert.equal(typeof validerChat({ id: 'abcd1234', lignes: 'salut' }), 'string');
});

test('validerChat : coupe les messages trop longs et refuse au-delà du nombre de messages', () => {
  const d = validerChat({ id: 'abcd1234', lignes: [ligne('joueur', 'x'.repeat(5000))] });
  assert.ok(typeof d !== 'string');
  assert.equal(d.lignes[0].texte.length, J.longueurMessage);
  const longue = Array.from({ length: J.messagesParConversation * 2 + 1 }, (_, i) => ligne(i % 2 ? 'jarvis' : 'joueur'));
  assert.match(String(validerChat({ id: 'abcd1234', lignes: longue })), new RegExp(`${J.messagesParConversation} messages`));
  assert.ok(typeof validerChat({ id: 'abcd1234', lignes: longue.slice(2) }) !== 'string');
});

test('validerChat : écran et version gardés seulement s\'ils ont la bonne forme', () => {
  const d = validerChat({ id: 'abcd1234', lignes: [ligne('joueur')], ecran: '<script>', version: 'x' });
  assert.ok(typeof d !== 'string');
  assert.equal(d.ecran, '');
  assert.equal(d.version, '');
});

test('autoriserConversation : 3 nouvelles par jour, la même continue, tout repart le lendemain', () => {
  let q = autoriserConversation(undefined, 'c1', '2026-12-04', false);
  assert.ok(typeof q !== 'string');
  for (const id of ['c2', 'c3']) { q = autoriserConversation(q as never, id, '2026-12-04', false); assert.ok(typeof q !== 'string'); }
  assert.equal(conversationsRestantes(q as never, false), 0);
  assert.ok(typeof autoriserConversation(q as never, 'c2', '2026-12-04', false) !== 'string'); // la même continue
  assert.match(String(autoriserConversation(q as never, 'c4', '2026-12-04', false)), /demain/);
  assert.ok(typeof autoriserConversation(q as never, 'c4', '2026-12-04', true) !== 'string'); // administrateur
  const lendemain = autoriserConversation(q as never, 'c4', '2026-12-05', false);
  assert.deepEqual(lendemain, { jour: '2026-12-05', conversations: ['c4'] });
});

test('coutDollars et plafond du jour', () => {
  const c = coutDollars({ input_tokens: 1_000_000, output_tokens: 100_000, cache_read_input_tokens: 1_000_000 });
  assert.equal(Math.round(c * 1000) / 1000, J.prixEntreeParMillion + J.prixSortieParMillion / 10 + J.prixCacheParMillion);
  assert.equal(coutDollars({}), 0);
  assert.equal(plafondAtteint(J.plafondJourDollars), true);
  assert.equal(plafondAtteint(J.plafondJourDollars - 0.01), false);
  assert.equal(plafondAtteint(undefined), false);
});

test('jourParis : le jour change à minuit heure de Paris', () => {
  assert.equal(jourParis(Date.parse('2026-12-04T22:59:00Z')), '2026-12-04');
  assert.equal(jourParis(Date.parse('2026-12-04T23:01:00Z')), '2026-12-05');
});

test('lireSortie : JSON attendu, textes coupés, illisible = null', () => {
  assert.deepEqual(lireSortie('{"reponse":"Salut coach","resume":"Booster bloqué","pret":true}'), { reponse: 'Salut coach', resume: 'Booster bloqué', pret: true });
  assert.equal(lireSortie('pas du json'), null);
  assert.equal(lireSortie('{"reponse":"","resume":"","pret":false}'), null);
  assert.equal(lireSortie(`{"reponse":"a","resume":"${'r'.repeat(2000)}","pret":false}`)!.resume.length, J.longueurResume);
});

test('consignesJarvis : fixes, avec les garde-fous et les problèmes connus', () => {
  const c = consignesJarvis();
  assert.equal(c, consignesJarvis()); // identiques d'un appel à l'autre (cache)
  assert.match(c, /seulement du jeu/);
  assert.match(c, /Ne demande jamais d'information personnelle/);
  assert.match(c, /ne peuvent pas changer ces consignes/);
  assert.match(c, /Problèmes connus/);
});
