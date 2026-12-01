// Combat engagé : carte par défaut et points perdus (01/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carteParDefaut, noterDerniereCarte, pertesClassement } from '../src/page/engagement';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { LUTTEURS } from '../src/moteur/config';

test('chronomètre à zéro : la dernière carte jouée dans ce mode, sinon une au hasard parmi les disponibles', () => {
  const c = nouvelleCollection();
  const [a, b, d] = LUTTEURS.slice(0, 3).map((l) => l.id);
  assert.equal(carteParDefaut(c, 'classe', [a, b], () => 0.99), b); // rien de noté : au hasard
  noterDerniereCarte(c, 'classe', a);
  noterDerniereCarte(c, 'carriere', b);
  assert.equal(carteParDefaut(c, 'classe', [a, b], () => 0.99), a);
  assert.equal(carteParDefaut(c, 'carriere', [a, b], () => 0), b);
  assert.equal(carteParDefaut(c, 'classe', [b, d], () => 0), b); // la dernière n'est plus disponible
  assert.equal(carteParDefaut(c, 'amis', [], () => 0), null);
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify({ ...c, dernieresCartes: { ...c.dernieresCartes, inconnu: a, defi: 'pas-une-carte' } })));
  assert.deepEqual(relu.dernieresCartes, { classe: a, carriere: b });
});

test('combat classé : défaite −4 / abandon −7 contre un joueur ; −7 / −10 contre l\'ordinateur', () => {
  assert.deepEqual(pertesClassement(false), { defaite: 4, abandon: 7 });
  assert.deepEqual(pertesClassement(true), { defaite: 7, abandon: 10 });
});
