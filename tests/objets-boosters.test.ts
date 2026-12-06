// Objets de lutteur dans les boosters (Corentin, 06/12/2026) : classique jamais, rare 30 % (objet I),
// épique 50 % (objet I, ou II une fois sur trois).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, lireObjet } from '../src/moteur';
import { nouvelleCollection, objetEnBooster, ouvrirBooster } from '../src/page/collection';

const O = REGLES.collection.objetsEnBooster;
const suite = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };
function lcg(graine: number) { let h = graine; return () => (h = (h * 48_271) % 2_147_483_647) / 2_147_483_647; }

test('objets en booster : les chiffres demandés', () => {
  assert.equal(O.classique.chance, 0);
  assert.equal(O.rare.chance, 0.3);
  assert.equal(O.rare.chanceNiveauII, 0);
  assert.equal(O.epique.chance, 0.5);
  assert.ok(Math.abs(O.epique.chanceNiveauII - 1 / 3) < 1e-9);
});

test('objets en booster : un booster classique n\'en donne jamais et ne tire rien', () => {
  let appels = 0;
  assert.equal(objetEnBooster('classique', () => { appels++; return 0; }), null);
  assert.equal(appels, 0);
});

test('objets en booster : rare = un objet classique I ; épique = I ou II, jamais III', () => {
  const r = objetEnBooster('rare', suite(0, 0, 0.5))!;
  assert.equal(lireObjet(r)!.niveau, 1);
  assert.equal(lireObjet(r)!.marque, undefined);
  assert.equal(objetEnBooster('rare', suite(0.31)), null);
  assert.equal(lireObjet(objetEnBooster('epique', suite(0, 0, 0.5))!)!.niveau, 2);
  assert.equal(lireObjet(objetEnBooster('epique', suite(0, 0.4, 0.5))!)!.niveau, 1);
  assert.equal(objetEnBooster('epique', suite(0.5)), null);
});

test('objets en booster : sur beaucoup de boosters, environ 30 % et 50 %', () => {
  const h = lcg(12345);
  const N = 6000;
  const compte = (t: 'rare' | 'epique') => { let n = 0, ii = 0; for (let i = 0; i < N; i++) { const o = objetEnBooster(t, h); if (o) { n++; if (lireObjet(o)!.niveau === 2) ii++; } } return { n, ii }; };
  const rare = compte('rare');
  const epique = compte('epique');
  assert.ok(Math.abs(rare.n / N - 0.3) < 0.03, `rare ${rare.n / N}`);
  assert.equal(rare.ii, 0);
  assert.ok(Math.abs(epique.n / N - 0.5) < 0.03, `épique ${epique.n / N}`);
  assert.ok(Math.abs(epique.ii / epique.n - 1 / 3) < 0.04, `II ${epique.ii / epique.n}`);
});

test('objets en booster : l\'objet va dans l\'inventaire et se montre dans la révélation', () => {
  const c = nouvelleCollection();
  const b = ouvrirBooster(c, () => 0, 'epique', '2026-11-20');
  assert.equal(b.objets?.length, 1);
  const ids = Object.keys(c.objets);
  assert.equal(ids.length, 1);
  assert.equal(lireObjet(ids[0])!.niveau, 2);
  assert.match(b.objets![0].icone, /^objet-/);
  const cl = ouvrirBooster(nouvelleCollection(), () => 0, 'classique', '2026-11-20');
  assert.equal(cl.objets, undefined);
});
