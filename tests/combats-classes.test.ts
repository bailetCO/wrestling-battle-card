// Comptage des combats en ligne classés (tableau de bord, 02/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { idCombatJoueur, idCombatOrdinateur } from '../src/page/combats-classes';

test('combats classés : une seule fiche pour les deux joueurs (code de salle), une par combat contre l\'ordinateur', () => {
  assert.equal(idCombatJoueur('AB12CD'), 'j-AB12CD'); // l'hôte et l'invité notent la même fiche
  assert.equal(idCombatJoueur('ab/../x'), 'j-abx'); // rien d'autre que lettres et chiffres
  assert.equal(idCombatOrdinateur('uid_123', 1700000000000), 'o-uid123-1700000000000');
  assert.notEqual(idCombatOrdinateur('u', 1), idCombatOrdinateur('u', 2));
  assert.ok(idCombatOrdinateur('x'.repeat(200)).length <= 60); // limite des règles Firebase
});

test('règles Firestore : combats classés créés par les joueurs, issue notée une fois, lus par l\'administrateur', () => {
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /combatsClasses/{id}'), r.indexOf('// Signalements des joueurs'));
  assert.match(bloc, /type in \['joueur', 'ordinateur'\]/);
  assert.match(bloc, /!\('issue' in resource\.data\)/); // une seule issue
  assert.match(bloc, /issue in \['fin', 'abandon'\]/);
  assert.match(bloc, /allow read: if admin\(\)/);
  assert.doesNotMatch(bloc, /pseudo|uid/); // rien de personnel
});

test('combats classés : lancement et fin notés aux bons endroits du jeu', () => {
  const lire = (f: string) => readFileSync(new URL(`../src/page/ecrans/${f}`, import.meta.url), 'utf8');
  assert.match(lire('recherche.ts'), /noterLancement\(S\.idClasse, 'ordinateur'\)/);
  assert.match(lire('recherche.ts'), /noterLancement\(S\.idClasse, 'joueur'\)/);
  assert.match(lire('amis.ts'), /noterFin\(idCombatJoueur\(S\.codeSalle\), v\.abandon \? 'abandon' : 'fin'\)/);
  assert.match(lire('fin.ts'), /noterFin\(S\.idClasse, 'fin'\)/);
  // F4 bis (22/12/2026) : l'abandon du classé contre l'ordinateur passe par une seule règle (abandon-classe.ts), qui le note.
  assert.match(lire('abandon-classe.ts'), /export function abandonClasseOrdi\(\)[\s\S]{0,200}noterFin\(S\.idClasse, 'abandon'\)/);
  assert.match(lire('combat.ts'), /abandonClasseOrdi\(\)/);
  assert.match(lire('carriere.ts'), /abandonClasseOrdi\(\)/);
  assert.match(lire('abandon-classe.ts'), /noterFin\(o\.cle, 'abandon'\)/); // appli fermée en plein combat : noté au lancement suivant
});
