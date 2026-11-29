// Boutique du jour (29/11/2026, refonte v1) : offre à −20 % une fois par jour, 3 cartes du jour.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES } from '../src/moteur/config';
import { acheterCarteDuJour, acheterOffre, cartesDuJour, offreDuJour, offrePrise } from '../src/page/club';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const rarete = (id: string) => LUTTEURS.find((l) => l.id === id)!.rarete;

test('offre du jour : un booster à −20 %, le même pour tous ce jour-là', () => {
  const o = offreDuJour('2026-11-29');
  assert.deepEqual(offreDuJour('2026-11-29'), o);
  assert.equal(o.avant, REGLES.economie.prixBooster[o.type]);
  assert.equal(o.prix, Math.round(o.avant * 0.8));
  const types = new Set(Array.from({ length: 30 }, (_, k) => offreDuJour(`2026-12-${String(k + 1).padStart(2, '0')}`).type));
  assert.ok(types.size >= 2, 'le booster en offre change selon les jours');
});

test('offre du jour : une seule fois par jour, et seulement avec assez de pièces', () => {
  const c = nouvelleCollection();
  const o = offreDuJour('2026-11-29');
  c.dollars = o.prix - 1;
  assert.match(String(acheterOffre(c, '2026-11-29')), /Il te faut/);
  c.dollars = 500;
  assert.equal(acheterOffre(c, '2026-11-29'), o.type);
  assert.equal(c.dollars, 500 - o.prix);
  assert.ok(offrePrise(c, '2026-11-29'));
  assert.match(String(acheterOffre(c, '2026-11-29')), /déjà prise/);
  assert.equal(acheterOffre(c, '2026-11-30'), offreDuJour('2026-11-30').type); // nouveau jour
});

test('cartes du jour : une commune, une rare, une épique, aux prix de la configuration', () => {
  const k = cartesDuJour('2026-11-29');
  assert.deepEqual(k.map((x) => rarete(x.id)), ['commune', 'rare', 'epique']);
  assert.deepEqual(k.map((x) => x.prix), [REGLES.economie.cartesDuJour.commune, REGLES.economie.cartesDuJour.rare, REGLES.economie.cartesDuJour.epique]);
  // Une carte choisie coûte plus qu'une carte au hasard, et moins qu'un Champion du Monde.
  assert.ok(REGLES.economie.cartesDuJour.commune > REGLES.economie.prixBooster.classique / 3);
  assert.ok(REGLES.economie.cartesDuJour.epique < REGLES.saison.prixChampion);
});

test('carte du jour : un exemplaire, une fois par jour ; gardée par la sauvegarde', () => {
  const c = nouvelleCollection();
  const [com] = cartesDuJour('2026-11-29');
  c.dollars = 100;
  const avant = c.exemplaires[com.id] ?? 0;
  const r = acheterCarteDuJour(c, '2026-11-29', com.id);
  assert.equal(typeof r, 'object');
  assert.equal(c.exemplaires[com.id], avant + 1);
  assert.equal(c.dollars, 100 - com.prix);
  assert.match(String(acheterCarteDuJour(c, '2026-11-29', com.id)), /Déjà achetée/);
  assert.match(String(acheterCarteDuJour(c, '2026-11-29', 'inconnu')), /pas en vente/);
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relue.boutique, { jour: '2026-11-29', offre: false, cartes: [com.id] });
});
