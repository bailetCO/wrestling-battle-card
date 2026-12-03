// Questions de JARVIS à l'administrateur (03/12/2026) : QCM + « Autre », suivi, fenêtre prioritaire.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  APPUIS_POUR_QUITTER, AUTRE, aMontrer, texteReponse, validerAnnonce, validerQuestion, validerReponse, validerResultat, type QuestionJarvis,
} from '../functions/src/questions-jarvis-regles';
import { lireQuestion } from '../src/page/questions-jarvis';

const q = (x: Partial<QuestionJarvis>): QuestionJarvis => ({
  id: 'q', signalement: 's', titre: 'Prix du pass', question: 'Quel prix ?', choix: ['500 pièces', '1000 pièces'], statut: 'attente',
  reponseChoix: null, reponseTexte: '', resultat: '', version: '', creee: 0, vu: false, ...x,
});

test('question de JARVIS : signalement, titre, question et 2 à 6 choix différents', () => {
  const ok = validerQuestion({ signalement: 'WY2OgO6LTUnKfLYSTIEk', titre: 'Prix du pass', question: 'Quel prix en pièces ?', choix: ['500', '1000'] });
  assert.ok(typeof ok !== 'string');
  assert.match(validerQuestion({ signalement: 'a/b', titre: 'xxx', question: 'Quel prix ?', choix: ['a', 'b'] }) as string, /inconnu/);
  assert.match(validerQuestion({ signalement: 's', titre: 'xxx', question: 'Quel prix ?', choix: ['a'] }) as string, /2 à 6/);
  assert.match(validerQuestion({ signalement: 's', titre: 'xxx', question: 'Quel prix ?', choix: ['a', 'a'] }) as string, /identiques/);
  assert.match(validerQuestion({ signalement: 's', titre: 'xxx', question: '', choix: ['a', 'b'] }) as string, /question/);
});

test('réponse de Corentin : un choix, ou « Autre » avec son propre texte', () => {
  assert.deepEqual(validerReponse(1, '', 2), { choix: 1, texte: '' });
  assert.deepEqual(validerReponse(0, ' plutôt 800 ', 2), { choix: 0, texte: 'plutôt 800' });
  assert.match(validerReponse(AUTRE, '', 2) as string, /Autre/);
  assert.deepEqual(validerReponse(AUTRE, 'Gratuit pour les testeurs', 2), { choix: AUTRE, texte: 'Gratuit pour les testeurs' });
  assert.match(validerReponse(2, '', 2) as string, /Choisis/);
  assert.match(validerReponse(NaN, '', 2) as string, /Choisis/);
  assert.equal(texteReponse(q({ reponseChoix: 1 })), '1000 pièces');
  assert.equal(texteReponse(q({ reponseChoix: AUTRE, reponseTexte: '800' })), 'Autre : 800');
});

test('suivi par JARVIS : « fait » exige le résultat et la version en ligne ; annonce sans question', () => {
  assert.ok(typeof validerResultat({ id: 'q', statut: 'en-cours', resultat: '' }) !== 'string');
  assert.match(validerResultat({ id: 'q', statut: 'fait', resultat: 'Pass à 1000 pièces', version: '' }) as string, /version/);
  assert.ok(typeof validerResultat({ id: 'q', statut: 'fait', resultat: 'Pass à 1000 pièces', version: '0.72.0' }) !== 'string');
  assert.match(validerResultat({ id: 'q', statut: 'attente' }) as string, /Statut/);
  assert.ok(typeof validerAnnonce({ signalement: 's', titre: 'Capture facultative', resultat: 'Plus besoin de capture', version: '0.72.0' }) !== 'string');
  assert.match(validerAnnonce({ signalement: 's', titre: 'Capture', resultat: '', version: '0.72.0' }) as string, /résultat/);
});

test('fenêtre prioritaire : questions en attente d\'abord (plus anciennes en premier), puis modifications pas vues', () => {
  const l = aMontrer([
    q({ id: 'fait-vu', statut: 'fait', vu: true }), q({ id: 'fait', statut: 'fait', creee: 1 }), q({ id: 'b', creee: 5 }),
    q({ id: 'a', creee: 2 }), q({ id: 'rep', statut: 'repondu' }), q({ id: 'cours', statut: 'en-cours' }),
  ]);
  assert.deepEqual(l.map((x) => x.id), ['a', 'b', 'fait']);
  assert.equal(APPUIS_POUR_QUITTER, 2);
});

test('lecture Firestore d\'une question (jeu de l\'administrateur)', () => {
  const x = lireQuestion('x/questionsJarvis/abc', {
    statut: { stringValue: 'repondu' }, titre: { stringValue: 'T' }, question: { stringValue: 'Q ?' }, signalement: { stringValue: 's' },
    choix: { arrayValue: { values: [{ stringValue: 'A' }, { stringValue: 'B' }] } }, reponseChoix: { integerValue: '-1' }, reponseTexte: { stringValue: 'moi' },
    creee: { timestampValue: '2026-12-03T10:00:00Z' }, vu: { booleanValue: false },
  });
  assert.equal(x?.id, 'abc');
  assert.equal(x?.reponseChoix, AUTRE);
  assert.deepEqual(x?.choix, ['A', 'B']);
  assert.equal(lireQuestion('x/y', { statut: { stringValue: 'bizarre' } }), null);
});

test('sécurité : questions lues et répondues seulement par l\'administrateur, écrites par la porte à clé de JARVIS', () => {
  const r = readFileSync('firebase/firestore.rules', 'utf8');
  const bloc = r.slice(r.indexOf('match /questionsJarvis/{id}'), r.indexOf('// Événements cadeau'));
  assert.match(bloc, /allow read: if admin\(\);/);
  assert.doesNotMatch(bloc, /allow create/);
  assert.match(bloc, /resource\.data\.statut in \['attente', 'repondu'\]/); // plus modifiable une fois prise par JARVIS
  const src = readFileSync('functions/src/signalements.ts', 'utf8');
  assert.match(src, /signalementVisible\(d\.signalement\)/); // seulement sur un signalement de Corentin ou approuvé
  const fen = readFileSync('src/page/ecrans/questions-jarvis.ts', 'utf8');
  assert.match(fen, /Sans répondre \? Appuie encore/); // double appui pour quitter
  assert.match(fen, /if \(!adminConnu\(\)/);
});

test('tableau de bord : compte à rebours jusqu\'au prochain passage de /signalement (toutes les heures à :07)', async () => {
  const { prochainPassage, texteAttente } = await import('../functions/src/questions-jarvis-regles');
  const { REGLES } = await import('../src/moteur');
  assert.deepEqual(REGLES.jarvisPassage, { minute: 7, intervalleMin: 60 });
  const t = (h: string) => Date.parse(`2026-12-03T${h}Z`);
  assert.equal(prochainPassage(t('03:30:00'), 7), t('04:07:00'));
  assert.equal(prochainPassage(t('04:05:10'), 7), t('04:07:00'));
  assert.equal(prochainPassage(t('04:07:00'), 7), t('05:07:00')); // pile à l'heure : le suivant
  assert.equal(prochainPassage(t('23:59:00'), 7), Date.parse('2026-12-04T00:07:00Z'));
  assert.equal(texteAttente(23 * 60_000), 'dans 23 min');
  assert.equal(texteAttente(30_000), 'dans 1 min');
  assert.equal(texteAttente(0), 'maintenant');
});
