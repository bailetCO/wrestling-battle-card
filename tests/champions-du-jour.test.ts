import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPIONS, REGLES } from '../src/moteur';
import { championsDuJour } from '../src/page/club';
import { acheterChampion, nouvelleCollection } from '../src/page/collection';

test('Champions du jour : 3 des 12 Champions, différents, les mêmes pour tous le même jour', () => {
  const a = championsDuJour('2026-12-04');
  assert.equal(a.length, REGLES.saison.championsParJour);
  assert.equal(new Set(a).size, a.length);
  for (const id of a) assert.ok(CHAMPIONS.some((l) => l.id === id));
  assert.deepEqual(championsDuJour('2026-12-04'), a);
});

test('Champions du jour : ça change d\'un jour à l\'autre, et chacun revient', () => {
  const vus = new Set<string>();
  let differents = 0;
  let avant = championsDuJour('2026-12-01');
  for (let j = 2; j <= 31; j++) {
    const l = championsDuJour(`2026-12-${String(j).padStart(2, '0')}`);
    if (l.join() !== avant.join()) differents++;
    l.forEach((id) => vus.add(id));
    avant = l;
  }
  assert.ok(differents >= 25);
  assert.equal(vus.size, CHAMPIONS.length); // en un mois, chaque Champion passe en boutique
});

test('Champions du jour : prix de la boutique, et seulement ceux du jour', () => {
  assert.equal(REGLES.saison.prixChampion, 3000);
  const jour = championsDuJour('2026-12-04');
  const absent = CHAMPIONS.find((l) => !jour.includes(l.id))!.id;
  const c = nouvelleCollection();
  c.dollars = 10_000;
  assert.equal(typeof acheterChampion(c, absent, jour), 'string');
  assert.equal(c.dollars, 10_000);
  assert.notEqual(typeof acheterChampion(c, jour[0], jour), 'string');
  assert.equal(c.dollars, 10_000 - REGLES.saison.prixChampion);
});
