import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, NATIONS, astuceNation, feliciterNations, lireRouteNations, nationsAFeliciter, finGardien, gardienSuivant, pontLibre, type ReglesPonts } from '../src/moteur';

const R = { pieces: 20, astuces: ['a1', 'a2', 'a3'] };

test('Route des Nations : Cocoach félicite une fois par nation battue, avec des pièces et une astuce', () => {
  assert.deepEqual(feliciterNations(0, 0, R), { felicitees: 0, nations: 0, pieces: 0, astuce: null });
  assert.deepEqual(feliciterNations(0, 1, R), { felicitees: 1, nations: 1, pieces: 20, astuce: 'a1' });
  assert.deepEqual(feliciterNations(1, 1, R), { felicitees: 1, nations: 0, pieces: 0, astuce: null }, 'pas deux fois pour la même nation');
  assert.deepEqual(feliciterNations(undefined, 2, R), { felicitees: 2, nations: 2, pieces: 40, astuce: 'a2' }, 'plusieurs nations : les pièces de chacune, l’astuce de la dernière');
});

test('Route des Nations : la dernière astuce sert quand il n’y en a plus, et la sauvegarde est lue prudemment', () => {
  assert.equal(astuceNation(7, R), 'a3');
  assert.equal(nationsAFeliciter(5, 3), 0);
  assert.equal(lireRouteNations('x'), 0);
  assert.equal(lireRouteNations(-2), 0);
  assert.equal(lireRouteNations(3.8), 3);
});

test('Route des Nations : une astuce par nation dans les réglages', () => {
  assert.equal(REGLES.routeNations.astuces.length, NATIONS.length);
  assert.ok(REGLES.routeNations.pieces > 0);
});

test('Cocoach devant la Route : il s’écarte après le combat, gagné ou perdu ; les pièces seulement si gagné', () => {
  const P: ReglesPonts = { p: { gardiens: [{ perso: 'c', nom: 'C', carte: 'x', niveau: 'facile', grade: 1, pieces: 40, texte: '', laissePasser: true, equipe: true, conseil: { gagne: 'bravo', perdu: 'école' } }] } };
  const perdu = finGardien({}, 'c', false, () => 0, P);
  assert.deepEqual(perdu, { etat: { p: 1 }, pieces: 0, objet: null, passe: true, conseil: 'école' });
  assert.ok(pontLibre(perdu.etat, 'p', P));
  const gagne = finGardien({}, 'c', true, () => 0, P);
  assert.deepEqual(gagne, { etat: { p: 1 }, pieces: 40, objet: null, passe: true, conseil: 'bravo' });
  assert.equal(finGardien(gagne.etat, 'c', true, () => 0, P).pieces, 0, 'un seul combat, une seule récompense');
});

test('Un fantôme ordinaire ne laisse toujours pas passer après une défaite', () => {
  const P: ReglesPonts = { p: { gardiens: [{ perso: 'f', nom: 'F', carte: 'x', niveau: 'facile', grade: 1, pieces: 10, texte: '' }] } };
  const r = finGardien({}, 'f', false, () => 0, P);
  assert.equal(r.passe, false);
  assert.ok(gardienSuivant(r.etat, 'p', P));
});

test('Le pont de la Route des Nations : un seul gardien, Cocoach, qui laisse passer et fait choisir le lutteur', () => {
  const g = REGLES.ponts['pont-nations'].gardiens;
  assert.equal(g.length, 1);
  assert.equal(g[0].carte, 'classique-cocoach');
  assert.ok(g[0].laissePasser && g[0].equipe && g[0].conseil);
});
