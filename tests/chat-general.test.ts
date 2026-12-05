// Chat général tenu par JARVIS (04/12/2026) : filtre, moins de 15 ans, signalements, muet, réponses de JARVIS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MUET_TOUJOURS, SEUIL_MASQUE, estMuet, finMuet, peutSupprimerChat, signalerMessage, verifierMessageChat, verifierPseudoChat, type MessageChat,
} from '../functions/src/chat-general-regles';
import { reponseChatJarvis } from '../src/page/support';

const ok = (x: unknown) => typeof x === 'object';

test('filtre pour tous : gros mots, liens, réseaux, numéros, e-mails', () => {
  assert.ok(ok(verifierMessageChat('Belle victoire hier en tournoi !', false)));
  assert.equal(typeof verifierMessageChat('va sur www.site.com', false), 'string');
  assert.equal(typeof verifierMessageChat('mon snap : zoe', false), 'string');
  assert.equal(typeof verifierMessageChat('appelle le 06 12 34 56 78', false), 'string');
  assert.equal(typeof verifierMessageChat('zoe.lutte@gmail.com', false), 'string');
  assert.equal(typeof verifierMessageChat('', false), 'string');
});

test('moins de 15 ans : ni âge, ni ville ou école, ni rendez-vous ailleurs', () => {
  for (const t of ['j\'ai 12 ans', 'j\'habite à Lyon', 'je suis en 5e', 'mon école est grande', 'ajoute-moi', 'on se voit samedi ?']) {
    assert.equal(typeof verifierMessageChat(t, true), 'string', t);
  }
  assert.ok(ok(verifierMessageChat('j\'ai 12 ans', false))); // 15 ans et plus : permis
  assert.ok(ok(verifierMessageChat('Qui veut un combat classé ?', true)));
});

test('pseudo : 3 à 16 caractères, jamais JARVIS ni l\'équipe', () => {
  assert.equal(verifierPseudoChat('  Zoé  '), 'Zoé');
  assert.equal(verifierPseudoChat('Jo'), null);
  assert.equal(verifierPseudoChat('Jarvis_fan'), null);
  assert.equal(verifierPseudoChat('Équipe WBC'), null);
});

test('signalement : un par joueur, jamais le sien, masqué au 3e joueur', () => {
  const m: MessageChat = { uid: 'a', pseudo: 'Zoé', texte: 'x', quand: 1, type: 'joueur' };
  assert.equal(typeof signalerMessage(m, 'a'), 'string');
  assert.equal(typeof signalerMessage({ ...m, type: 'jarvis' }, 'b'), 'string');
  let r = signalerMessage(m, 'b') as { signalePar: string[]; masque: boolean };
  r = signalerMessage({ ...m, signalePar: r.signalePar }, 'b') as typeof r; // le même joueur deux fois
  assert.equal(r.signalePar.length, 1);
  r = signalerMessage({ ...m, signalePar: ['b', 'c'] }, 'd') as typeof r;
  assert.equal(r.signalePar.length, SEUIL_MASQUE);
  assert.equal(r.masque, true);
});

test('muet et suppression', () => {
  assert.equal(estMuet(MUET_TOUJOURS, 5), true);
  assert.equal(estMuet(10, 5), true);
  assert.equal(estMuet(0, 5), false);
  assert.equal(finMuet('24h', 0), 24 * 3_600_000);
  assert.equal(finMuet('aucun', 0), 0);
  assert.equal(finMuet('demain', 0), null);
  const m: MessageChat = { uid: 'a', pseudo: 'Zoé', texte: 'x', quand: 1, type: 'joueur' };
  assert.equal(peutSupprimerChat(m, 'a', false), true);
  assert.equal(peutSupprimerChat(m, 'b', false), false);
  assert.equal(peutSupprimerChat({ ...m, type: 'equipe' }, 'b', true), true);
});

test('JARVIS répond aux questions sur le jeu, pas aux discussions', () => {
  assert.match(reponseChatJarvis('Comment gagner des pièces ?')!, /quêtes/);
  assert.match(reponseChatJarvis('où trouver les cartes de Noël')!, /calendrier/);
  assert.equal(reponseChatJarvis('Bravo pour ta victoire'), null);
  assert.equal(reponseChatJarvis('Qui veut jouer ?'), null);
});

test('règles Firestore : chat écrit seulement par le serveur, texte masqué pour l\'administrateur', () => {
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /chatGeneral/{id}'), r.indexOf('// Combats en ligne classés'));
  assert.match(bloc, /match \/chatGeneral\/\{id\} \{\s*allow read: if connecte\(\);\s*allow write: if false;/);
  assert.match(bloc, /match \/chatMasques\/\{id\} \{\s*allow read: if admin\(\);\s*allow write: if false;/);
  assert.match(bloc, /match \/chatJoueurs\/\{uid\} \{ allow read, write: if false; \}/);
});

// ---------- Côté jeu (src/page/chat-general.ts) ----------
import { infosEvenement, lireMessageChat, nonLus } from '../src/page/chat-general';

test('jeu : fiche Firestore lue en message, fiche abîmée ignorée', () => {
  const t = (s: string) => ({ stringValue: s });
  const m = lireMessageChat('x/chatGeneral/abc', { uid: t('u1'), pseudo: t('Zoé'), texte: t('Salut'), quand: { integerValue: '42' }, type: t('equipe'), epingle: { booleanValue: true } })!;
  assert.equal(m.id, 'abc');
  assert.equal(m.quand, 42);
  assert.equal(m.epingle, true);
  assert.equal(lireMessageChat('x/y', { type: t('pirate'), quand: { integerValue: '1' } }), null);
  assert.equal(lireMessageChat('x/y', { type: t('joueur') }), null);
});

test('jeu : pastille = messages arrivés depuis ma visite, sauf les miens', () => {
  const m = (uid: string, quand: number): MessageChat => ({ uid, pseudo: 'p', texte: 't', quand, type: 'joueur' });
  assert.equal(nonLus([m('a', 5), m('moi', 6), m('b', 7), m('c', 2)], 3, 'moi'), 2);
});

test('jeu : infos d\'événement de Noël (quête, prochaines cartes) et tournoi', () => {
  const l = infosEvenement('2026-12-04', { titre: 'Tournoi de Noël', ligne: 'Inscriptions ouvertes' });
  assert.equal(l[0].lien, '#tournoi-noel');
  assert.ok(l.some((i) => /Gagne 10 combats/.test(i.titre)));
  assert.ok(l.some((i) => /maillot rouge/.test(i.texte)));
  assert.ok(infosEvenement('2026-12-23', null).some((i) => /Toutes les cartes/.test(i.texte)));
  assert.deepEqual(infosEvenement('2027-02-01', null), []);
});


// Contrôle JARVIS (04/12/2026) : Cocoach et Darius réservés dans le chat, sauf pour l'administrateur.
test('pseudos réservés : Cocoach et Darius refusés aux joueurs, permis à l\'administrateur', () => {
  assert.equal(verifierPseudoChat('Cocoach'), null);
  assert.equal(verifierPseudoChat('Darius 974'), null);
  assert.equal(verifierPseudoChat('Cocoach', true), 'Cocoach');
  assert.equal(verifierPseudoChat('Sev'), 'Sev');
});
