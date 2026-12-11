// Le métro de New York (11/12/2026) : une ligne de six stations, gratuite, ouverte station par station.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { construireVille } from '../src/moteur/ville';
import { correspondances, fenetreStation, lireMetro, stationsMetro, visiterStation } from '../src/moteur/metro';

const M = REGLES.monde.newYork.metro, V = construireVille(), S = stationsMetro(V);

test('Métro : six stations, une par arène et une à la Tour, du nord au sud', () => {
  assert.equal(S.length, 6);
  assert.deepEqual(S.map((s) => s.id), M.stations.map((s) => s.id));
  assert.equal(M.stations.filter((s) => s.arene).length, REGLES.tour.arenes.champions.length);
  for (let i = 1; i < S.length; i++) assert.ok(S[i].z >= S[i - 1].z, `${S[i].nom} n’est pas plus au nord que ${S[i - 1].nom}`);
});

test('Métro : chaque bouche est sur le trottoir, hors des immeubles, et on en sort dans la rue', () => {
  const d = M.cote / 2;
  for (const s of S) {
    for (const b of V.immeubles) assert.ok(Math.abs(s.x - b.x) > b.l / 2 + d || Math.abs(s.z - b.z) > b.p / 2 + d, `${s.nom} touche un immeuble`);
    assert.ok(!V.pates.some((p) => s.arrivee.x > p.x1 && s.arrivee.x < p.x2 && s.arrivee.z > p.z1 && s.arrivee.z < p.z2), `${s.nom} : on arrive dans un pâté`);
    assert.ok(Math.hypot(s.arrivee.x - s.x, s.arrivee.z - s.z) < 4, `${s.nom} : on arrive près de la bouche`);
  }
});

test('Métro : une station s’ouvre quand on y passe à pied, une seule fois', () => {
  const a = visiterStation(undefined, 'metro-midtown');
  assert.deepEqual(a, { etat: ['metro-midtown'], nouvelle: true });
  assert.equal(visiterStation(a.etat, 'metro-midtown').nouvelle, false);
  assert.equal(visiterStation(a.etat, 'inconnue').nouvelle, false);
});

test('Métro : avec une seule station, aucun trajet', () => {
  const f = fenetreStation(['metro-midtown'], 'metro-midtown', true);
  assert.equal(f.choix.length, 0);
  assert.ok(f.texte.includes(M.textes.nouvelle) && f.texte.includes(M.textes.seule));
});

test('Métro : on va à la prochaine station ouverte, au nord et au sud, en sautant les fermées', () => {
  const e = ['metro-harlem', 'metro-midtown', 'metro-wall-street'];
  assert.deepEqual(correspondances(e, 'metro-midtown'), { nord: 'metro-harlem', sud: 'metro-wall-street' });
  assert.deepEqual(correspondances(e, 'metro-harlem'), { nord: null, sud: 'metro-midtown' });
  assert.deepEqual(correspondances(e, 'metro-wall-street'), { nord: 'metro-midtown', sud: null });
});

test('Métro : jamais plus de choix que la règle des petites fenêtres', () => {
  const tout = M.stations.map((s) => s.id);
  for (const s of tout) assert.ok(fenetreStation(tout, s).choix.length <= REGLES.monde.choixMax);
  assert.deepEqual(fenetreStation(tout, 'metro-tour').choix.map((c) => c.vers), ['metro-midtown', 'metro-village']);
});

test('Métro : la sauvegarde ne garde que les stations connues, sans doublon', () => {
  assert.deepEqual(lireMetro(['metro-harlem', 'metro-harlem', 'x', 3]), ['metro-harlem']);
  assert.deepEqual(lireMetro('n’importe quoi'), []);
});
