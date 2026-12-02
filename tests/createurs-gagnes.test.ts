// Créateurs gagnés aux classements de la semaine et du mois (02/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOP_POLES_MOIS, TOP_POLES_SEMAINE, TOP_SEMAINE, topN } from '../functions/src/createurs-gagnes-regles';
import { nouvelleCollection, depuisSauvegarde } from '../src/page/collection';
import { majSemaine, noterSemaine, scoresSemaine } from '../src/page/semaine';
import { offrirCreateursAvec } from '../src/page/createurs-offerts';
import { appliquerPortefeuille } from '../src/page/portefeuille';
import { creerHasard } from '../src/moteur';

test('top 5 de la semaine, top 5 des pôles de la semaine, top 3 des pôles du mois', () => {
  assert.deepEqual([TOP_SEMAINE, TOP_POLES_SEMAINE, TOP_POLES_MOIS], [5, 5, 3]);
  const l = [{ id: 'a', score: 10, maj: 5 }, { id: 'b', score: 0, maj: 1 }, { id: 'c', score: 30, maj: 9 }, { id: 'd', score: 10, maj: 2 }];
  assert.deepEqual(topN(l, 5).map((x) => x.id), ['c', 'd', 'a']); // score nul exclu ; égalité : le premier arrivé
  assert.equal(topN(l, 1)[0].id, 'c');
});

test('scores de la semaine : repartent de zéro chaque semaine, jamais négatifs, sauvegardés', () => {
  const c = nouvelleCollection();
  const lundi = Date.parse('2026-12-07T10:00:00Z'), samedi = Date.parse('2026-12-12T10:00:00Z'), lundiSuivant = Date.parse('2026-12-14T10:00:00Z');
  noterSemaine(c, 'enLigne', 25, lundi);
  noterSemaine(c, 'enLigne', -4, samedi);
  noterSemaine(c, 'challenge', 3, samedi);
  assert.deepEqual({ ...scoresSemaine(c, samedi), id: '' }, { id: '', enLigne: 21, challenge: 3, perso: 0 });
  noterSemaine(c, 'enLigne', -100, samedi);
  assert.equal(c.semaine.enLigne, 0);
  majSemaine(c, lundiSuivant);
  assert.equal(c.semaine.challenge, 0);
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(relue.semaine.id, c.semaine.id);
});

test('créateur gagné : un créateur que le joueur n\'a pas, sinon un booster épique', () => {
  const c = nouvelleCollection();
  const cr = (code: string) => ({ code, nom: code, nation: 'europe', description: 'x', illustration: '' }) as never;
  appliquerPortefeuille(c, { credits: [{ id: 'createur-2026-S50-enLigne', pieces: 0, passJours: 0, createurs: 1, motif: 'Top 5', date: '' }], passJusqua: '' });
  assert.equal(c.createursAOffrir, 1);
  c.createurs.push(cr('QUENTIN'));
  const noms = offrirCreateursAvec(c, [cr('QUENTIN'), cr('MALIK')], creerHasard(1));
  assert.deepEqual(noms, ['MALIK']); // jamais un créateur déjà débloqué
  assert.equal(c.createursAOffrir, 0);
  c.createursAOffrir = 1;
  assert.deepEqual(offrirCreateursAvec(c, [cr('QUENTIN'), cr('MALIK')], creerHasard(2)), ['un booster épique']);
  assert.ok(c.aOuvrir.length >= 2);
});

test('serveur et règles : récompenses du dimanche et lignes de la semaine', () => {
  const g = readFileSync(new URL('../functions/src/guerre.ts', import.meta.url), 'utf8');
  assert.match(g, /recompenserSemaineJoueurs\(semaineDe\(maintenant\)\)/);
  assert.match(g, /place <= TOP_POLES_SEMAINE/);
  assert.match(g, /place <= TOP_POLES_MOIS/);
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /semaines/{semaine}/joueurs/{joueur}'), r.indexOf('// 1 bis.'));
  assert.match(bloc, /'enLigne', 'challenge', 'perso'/);
  assert.match(bloc, /vraiCompte\(\)/);
});
