// Le métro de New York (11/12/2026) : une ligne de six stations, gratuite, ouverte station par station.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { construireVille } from '../src/moteur/ville';
import { guichetMetro, lireMetro, stationDeGare, stationsMetro, trajetPermis, visiterStation } from '../src/moteur/metro';
import { construireGares, construireNewYork } from '../src/monde/new-york';

const M = REGLES.monde.newYork.metro, V = construireVille(), S = stationsMetro(V);

test('Métro : six stations numérotées, une par arène et une à la Tour, du nord au sud', () => {
  assert.equal(S.length, 6);
  assert.deepEqual(S.map((s) => s.numero), [1, 2, 3, 4, 5, 6]);
  assert.equal(M.stations.filter((s) => s.arene).length, REGLES.tour.arenes.champions.length);
  for (let i = 1; i < S.length; i++) assert.ok(S[i].z >= S[i - 1].z, `${S[i].nom} n’est pas plus au nord que ${S[i - 1].nom}`);
});

test('Métro : chaque entrée tient dans son pâté, hors des immeubles, l’escalier ouvert sur la rue', () => {
  for (const s of S) {
    for (const b of V.immeubles) assert.ok(Math.abs(s.x - b.x) >= b.l / 2 + M.l / 2 || Math.abs(s.z - b.z) >= b.p / 2 + M.p / 2, `${s.nom} touche un immeuble`);
    assert.ok(V.pates.some((p) => s.x - M.l / 2 >= p.x1 && s.x + M.l / 2 <= p.x2 && s.z - M.p / 2 >= p.z1 && s.z + M.p / 2 <= p.z2), `${s.nom} dépasse de son pâté`);
  }
});

test('Métro : chaque station a sa gare, d’où l’on ressort devant son escalier', () => {
  const gares = construireGares(), ville = construireNewYork({});
  assert.equal(gares.length, 6);
  for (const s of S) {
    const g = gares.find((x) => x.id === s.gare);
    assert.ok(g, `${s.nom} : pas de gare`);
    assert.deepEqual(g!.dehors, { lieu: 'newyork', objet: s.id });
    assert.equal(ville.objets.find((b) => b.id === s.id)?.interieur, s.gare);
    assert.ok(g!.objets.some((b) => b.id === M.controleuse.id) && g!.objets.some((b) => b.sortie), `${s.nom} : contrôleuse et sortie`);
    assert.equal(stationDeGare(s.gare), s.id);
  }
  assert.equal(stationDeGare('newyork'), null);
});

test('Métro : une station s’ouvre quand on y descend, une seule fois', () => {
  const a = visiterStation(undefined, 'metro-midtown');
  assert.deepEqual(a, { etat: ['metro-midtown'], nouvelle: true });
  assert.equal(visiterStation(a.etat, 'metro-midtown').nouvelle, false);
  assert.equal(visiterStation(a.etat, 'inconnue').nouvelle, false);
});

test('Métro : avec une seule station, la contrôleuse ne propose aucun trajet', () => {
  const g = guichetMetro(['metro-midtown'], 'metro-midtown', true);
  assert.equal(g.choisie, null);
  assert.equal(g.texte, M.textes.seule);
});

test('Métro : la roulette montre les six stations, seules celles du plan sont ouvertes', () => {
  const e = ['metro-harlem', 'metro-midtown', 'metro-wall-street'], g = guichetMetro(e, 'metro-midtown');
  assert.deepEqual(g.roulette.map((c) => c.numero), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(g.roulette.filter((c) => c.ouverte).map((c) => c.id), e);
  assert.deepEqual(g.roulette.filter((c) => c.ici).map((c) => c.id), ['metro-midtown']);
  assert.ok(g.texte.includes('3 sur 6'));
});

test('Métro : la roulette propose d’abord la station ouverte la plus proche', () => {
  assert.equal(guichetMetro(['metro-harlem', 'metro-tour', 'metro-wall-street'], 'metro-wall-street').choisie, 'metro-tour');
  assert.equal(guichetMetro(['metro-harlem', 'metro-upper'], 'metro-harlem').choisie, 'metro-upper');
});

test('Métro : on ne part que vers une autre station, déjà sur le plan', () => {
  const e = ['metro-harlem', 'metro-midtown'];
  assert.equal(trajetPermis(e, 'metro-harlem', 'metro-midtown'), true);
  assert.equal(trajetPermis(e, 'metro-harlem', 'metro-harlem'), false);
  assert.equal(trajetPermis(e, 'metro-harlem', 'metro-village'), false);
  assert.equal(trajetPermis(e, 'ailleurs', 'metro-midtown'), false);
});

test('Métro : la sauvegarde ne garde que les stations connues, sans doublon', () => {
  assert.deepEqual(lireMetro(['metro-harlem', 'metro-harlem', 'x', 3]), ['metro-harlem']);
  assert.deepEqual(lireMetro('n’importe quoi'), []);
});
