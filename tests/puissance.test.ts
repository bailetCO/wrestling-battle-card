// Puissance des cartes (28/11/2026) : tableau calculé par scripts/puissance.ts, filtres du choix du lutteur.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_CLASSIQUE, CARTES_NOEL, CARTES_SPECIALES, CHAMPIONS, LUTTEURS, NIVEAUX, gradeMaxDe, niveauCarte } from '../src/moteur';
import { PUISSANCES } from '../src/page/puissances';
import { FILTRES, barreFiltres, puissanceDe } from '../src/page/ecrans/filtres';
import { defCreateur } from '../src/page/createurs';

test('chaque carte a une puissance (de 0 à 100) à chaque niveau qu\'elle peut atteindre, et seulement à ceux-là', () => {
  for (const def of [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE]) { // cartes Noël et classiques : 03/12/2026
    const attendus = Array.from({ length: gradeMaxDe(def) }, (_, g) => niveauCarte(def, g + 1));
    assert.deepEqual(Object.keys(PUISSANCES[def.id] ?? {}), attendus, def.id);
    for (const p of Object.values(PUISSANCES[def.id])) assert.ok(Number.isInteger(p) && p >= 0 && p <= 100, `${def.id} : ${p}`);
  }
});

test('en moyenne, une rareté plus haute est plus puissante', () => {
  const moyenne = (niv: string) => {
    const v = LUTTEURS.filter((l) => l.rarete === niv).map((l) => PUISSANCES[l.id][l.rarete]!);
    return v.reduce((a, b) => a + b, 0) / v.length;
  };
  const m = NIVEAUX.slice(0, 4).map(moyenne);
  for (let i = 1; i < m.length; i++) assert.ok(m[i] > m[i - 1], `${NIVEAUX[i]} (${m[i]}) > ${NIVEAUX[i - 1]} (${m[i - 1]})`);
});

test('une carte créateur a la puissance du Champion du Monde de sa nation', () => {
  const cr = defCreateur({ code: 'TENGIZ', nom: 'Tengiz', nation: 'georgie', image: '' });
  const ch = CHAMPIONS.find((c) => c.nation === 'georgie')!;
  assert.equal(puissanceDe(cr, 'champion'), PUISSANCES[ch.id].champion);
  assert.equal(puissanceDe({ ...cr, id: 'inconnu' }, 'champion'), null);
});

test('la barre de filtres ne propose que les raretés présentes, et oublie un filtre devenu vide', () => {
  FILTRES.rarete = 'legendaire';
  const html = barreFiltres(['commune', 'rare', 'commune']);
  assert.equal(FILTRES.rarete, 'toutes');
  assert.match(html, /data-f-rarete="commune"/);
  assert.match(html, /data-f-rarete="rare"/);
  assert.doesNotMatch(html, /data-f-rarete="epique"/);
  assert.match(html, /data-f-tri="puissance"/);
  assert.doesNotMatch(barreFiltres(['rare']), /data-f-rarete/); // une seule rareté : pas de filtre
});
