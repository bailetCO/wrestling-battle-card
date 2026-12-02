// Correctif 0.69.5 (02/12/2026) : la Boutique affiche les vraies chances d'obtention par rareté.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES } from '../src/moteur/config';
import { chancesRarete, pourcentChance } from '../src/page/collection';

test('chances par rareté : poids × nombre de cartes, total 100 %', () => {
  const C = chancesRarete();
  const P = REGLES.collection.poidsRarete;
  const total = LUTTEURS.reduce((n: number, l) => n + P[l.rarete], 0);
  for (const r of ['commune', 'rare', 'epique', 'legendaire'] as const) {
    const attendu = LUTTEURS.filter((l) => l.rarete === r).length * P[r] / total;
    assert.ok(Math.abs((C[r] ?? 0) - attendu) < 1e-9, r);
  }
  const somme = Object.values(C).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(somme - 1) < 1e-9);
  assert.equal(C.champion, undefined, 'le Champion du Monde ne sort jamais d\'un booster');
});

test('chances par rareté : identiques au vrai tirage (simulation)', () => {
  const C = chancesRarete();
  const P = REGLES.collection.poidsRarete;
  const poids: number[] = LUTTEURS.map((l) => P[l.rarete]);
  const somme = poids.reduce((a, b) => a + b, 0);
  let graine = 12345;
  const hasard = () => ((graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648);
  const n = 200000;
  const compte: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    let t = hasard() * somme, k = 0;
    while (k < poids.length - 1 && t >= poids[k]) t -= poids[k++];
    compte[LUTTEURS[k].rarete] = (compte[LUTTEURS[k].rarete] ?? 0) + 1;
  }
  for (const r of Object.keys(C) as (keyof typeof C)[]) assert.ok(Math.abs((compte[r] ?? 0) / n - (C[r] ?? 0)) < 0.01, r);
});

test('pourcentage lisible : entier, ou une décimale sous 1 %', () => {
  assert.equal(pourcentChance(0.62), '62 %');
  assert.equal(pourcentChance(0.003), '0,3 %');
});
