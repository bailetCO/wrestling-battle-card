import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPIONS, LUTTEURS, REGLES, gradeMaxDe } from '../src/moteur';
import { championsDuJour } from '../src/page/club';
import { LEGENDAIRES_BOUTIQUE, acheterChampion, gradeDe, nouvelleCollection } from '../src/page/collection';

const LEGENDAIRES = LUTTEURS.filter((l) => l.rarete === 'legendaire');

test('Boutique : les 12 Légendaires de la série de base, jamais les 12 Champions du Monde', () => {
  assert.equal(LEGENDAIRES_BOUTIQUE.length, 12);
  for (const l of CHAMPIONS) assert.equal(typeof acheterChampion(nouvelleCollection(), l.id), 'string');
});

test('Légendaires du jour : 3 des 12, différentes, les mêmes pour tous le même jour', () => {
  const a = championsDuJour('2026-12-04');
  assert.equal(a.length, REGLES.saison.championsParJour);
  assert.equal(new Set(a).size, a.length);
  for (const id of a) assert.ok(LEGENDAIRES.some((l) => l.id === id));
  assert.deepEqual(championsDuJour('2026-12-04'), a);
});

test('Légendaires du jour : ça change d\'un jour à l\'autre, et chacune revient', () => {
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
  assert.equal(vus.size, LEGENDAIRES.length);
});

test('Légendaires du jour : 3 000 pièces, seulement celles du jour, achetées au niveau Champion', () => {
  assert.equal(REGLES.saison.prixChampion, 3000);
  const jour = championsDuJour('2026-12-04');
  const absent = LEGENDAIRES_BOUTIQUE.find((id) => !jour.includes(id))!;
  const c = nouvelleCollection();
  c.dollars = 10_000;
  assert.equal(typeof acheterChampion(c, absent, jour), 'string');
  assert.equal(c.dollars, 10_000);
  const id = jour[0];
  const max = gradeMaxDe(LEGENDAIRES.find((l) => l.id === id)!);
  assert.notEqual(typeof acheterChampion(c, id, jour), 'string');
  assert.equal(c.dollars, 10_000 - REGLES.saison.prixChampion);
  assert.equal(c.exemplaires[id], 1);
  assert.equal(gradeDe(c, id), max);
  // Déjà Champion : un double de plus.
  acheterChampion(c, id, jour);
  assert.equal(c.exemplaires[id], 2);
  c.dollars = 100;
  assert.equal(typeof acheterChampion(c, id, jour), 'string');
});

test('Légendaire déjà possédée en Légendaire : elle passe Champion, ses doubles restent', () => {
  const id = LEGENDAIRES_BOUTIQUE[0];
  const c = nouvelleCollection();
  c.dollars = 3000;
  c.exemplaires[id] = 2;
  c.grades[id] = 1;
  assert.notEqual(typeof acheterChampion(c, id, [id]), 'string');
  assert.equal(c.exemplaires[id], 2);
  assert.equal(gradeDe(c, id), gradeMaxDe(LEGENDAIRES[0]));
});
