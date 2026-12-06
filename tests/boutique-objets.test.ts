// Boutique d'objets, onglet Classique (Corentin, 06/12/2026) : 3 objets par jour, 6 avec le Pass Lutteur,
// I 30 pièces, II 80, III non vendu, un achat par objet et par jour.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, lireObjet } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { acheterObjetClassique, objetClassiquePris, objetsDuJour, objetsVendables, prixObjetClassique } from '../src/page/boutique-objets';

const B = REGLES.objets.boutique;
const JOUR = '2026-12-10';

test('boutique d\'objets : 3 par jour, 6 avec le pass, les 3 premiers identiques, les mêmes ce jour-là', () => {
  const sans = objetsDuJour(JOUR, false);
  const avec = objetsDuJour(JOUR, true);
  assert.equal(sans.length, B.parJour);
  assert.equal(avec.length, B.parJourPass);
  assert.deepEqual(avec.slice(0, B.parJour), sans);
  assert.equal(new Set(avec).size, avec.length);
  assert.deepEqual(objetsDuJour(JOUR, true), avec);
  assert.notDeepEqual(objetsDuJour('2026-12-11', true), avec);
});

test('boutique d\'objets : seulement des objets classiques I et II, au prix de la configuration', () => {
  assert.equal(objetsVendables().length, 20);
  for (const id of objetsVendables()) {
    const o = lireObjet(id)!;
    assert.equal(o.marque, undefined);
    assert.ok(o.niveau === 1 || o.niveau === 2);
    assert.equal(prixObjetClassique(id), B.prix[o.niveau]);
  }
  assert.equal(B.prix[1], 30);
  assert.equal(B.prix[2], 80);
  assert.equal(prixObjetClassique('casque-3'), undefined);
  assert.equal(prixObjetClassique('nemea-casque-1'), undefined);
});

test('boutique d\'objets : un achat par objet et par jour, payé en pièces', () => {
  const c = nouvelleCollection();
  c.dollars = 1000;
  const id = objetsDuJour(JOUR, false)[0];
  assert.equal(acheterObjetClassique(c, JOUR, id, false), null);
  assert.equal(c.objets[id], 1);
  assert.equal(c.dollars, 1000 - prixObjetClassique(id)!);
  assert.equal(objetClassiquePris(c, JOUR, id), true);
  assert.match(acheterObjetClassique(c, JOUR, id, false)!, /Déjà acheté/);
  assert.equal(objetClassiquePris(c, '2026-12-11', id), false);
});

test('boutique d\'objets : les objets en plus du pass ne s\'achètent pas sans lui', () => {
  const c = nouvelleCollection();
  c.dollars = 1000;
  const reserve = objetsDuJour(JOUR, true)[B.parJourPass - 1];
  assert.match(acheterObjetClassique(c, JOUR, reserve, false)!, /pas en boutique/);
  assert.equal(acheterObjetClassique(c, JOUR, reserve, true), null);
});

test('boutique d\'objets : pas assez de pièces, rien ne change', () => {
  const c = nouvelleCollection();
  c.dollars = 0;
  const id = objetsDuJour(JOUR, false)[0];
  assert.match(acheterObjetClassique(c, JOUR, id, false)!, /Il te faut/);
  assert.equal(c.objets[id], undefined);
});

test('boutique d\'objets : les achats du jour sont gardés dans la sauvegarde', () => {
  const c = nouvelleCollection();
  c.dollars = 1000;
  const id = objetsDuJour(JOUR, false)[1];
  acheterObjetClassique(c, JOUR, id, false);
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(objetClassiquePris(relu, JOUR, id), true);
});
