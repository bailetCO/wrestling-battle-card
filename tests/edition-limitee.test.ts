// Stand « édition limitée » (src/moteur/edition-limitee.ts) et son branchement Nemea (src/page/objets-nemea.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENT_NEMEA, achatsEdition, afficheEdition, editionOuverte, lireEdition, noterAchatEdition, prixEdition, refusEdition, semaineEdition } from '../src/moteur';
import { acheterEditionNemea, afficheNemea, editionNemeaOuverte, objetsAuStand, prixEditionNemea } from '../src/page/objets-nemea';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const R = EVENEMENT_NEMEA.objets.editionLimitee, EV = EVENEMENT_NEMEA;
const LUNDI = '2027-01-04', MARDI = '2027-01-05';
const jours = (debut: string, n: number) => Array.from({ length: n }, (_, i) => { const d = new Date(`${debut}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10); });

test('édition limitée : ouverte à partir du 2 janvier 2027, jamais pendant l’événement', () => {
  assert.equal(R.depuis, '2027-01-02');
  assert.equal(editionOuverte(R, '2027-01-01', EV), false);
  assert.equal(editionOuverte(R, '2027-01-02', EV), true);
  assert.equal(editionOuverte(R, '2026-12-20', EV), false, 'avant le premier événement');
  assert.equal(editionOuverte(R, '2027-06-10', { debut: '2027-06-08', fin: '2027-06-14' }), false, 'l’événement revient : le stand normal reprend');
  assert.equal(editionNemeaOuverte('2027-01-02'), true);
  assert.equal(editionNemeaOuverte(EV.debut), false);
});

test('édition limitée : trois objets à l’affiche, les mêmes toute la semaine, changés le lundi', () => {
  assert.equal(semaineEdition('2027-01-10'), LUNDI, 'le dimanche appartient à la semaine du lundi');
  assert.equal(semaineEdition(LUNDI), LUNDI);
  const semaine = jours(LUNDI, 7).map((j) => afficheNemea(j).map((o) => o.id));
  for (const s of semaine) { assert.equal(s.length, 3); assert.equal(new Set(s).size, 3); assert.deepEqual(s, semaine[0]); for (const id of s) assert.ok(objetsAuStand().includes(id)); }
  const suivantes = jours('2027-01-11', 70).filter((_, i) => i % 7 === 0).map((j) => afficheNemea(j).map((o) => o.id).join());
  assert.ok(new Set(suivantes).size >= 8, 'l’affiche change d’une semaine à l’autre');
});

test('édition limitée : un jour 1 en vente et 2 en rupture, le lendemain 2 en vente et 1 en rupture', () => {
  assert.deepEqual(R.enVente, [1, 2]);
  const nb = jours(LUNDI, 14).map((j) => afficheNemea(j).filter((o) => o.enVente).length);
  for (let i = 1; i < nb.length; i++) assert.notEqual(nb[i], nb[i - 1], 'ça alterne chaque jour');
  assert.deepEqual([...new Set(nb)].sort(), [1, 2]);
  // Sur la semaine, chaque objet de l'affiche a été en vente au moins une fois.
  const vus = new Set(jours(LUNDI, 7).flatMap((j) => afficheNemea(j).filter((o) => o.enVente).map((o) => o.id)));
  assert.equal(vus.size, 3);
});

test('édition limitée : prix doublé par rapport à l’événement', () => {
  assert.equal(R.prixFois, 2);
  assert.equal(prixEdition(R, 40), 80);
  for (const o of afficheNemea(LUNDI)) assert.equal(prixEditionNemea(o.id), o.id.endsWith('-1') ? 80 : 200);
});

test('édition limitée : en rupture = impossible à acheter ; un exemplaire de chaque objet par semaine', () => {
  const affiche = afficheNemea(MARDI), vente = affiche.find((o) => o.enVente)!, rupture = affiche.find((o) => !o.enVente)!;
  const c = nouvelleCollection();
  c.dollars = 1000;
  assert.match(acheterEditionNemea(c, rupture.id, MARDI) ?? '', /rupture/);
  assert.equal(c.dollars, 1000, 'rien de dépensé');
  assert.match(acheterEditionNemea(c, 'nemea-inconnu-1', MARDI) ?? '', /affiche/);
  assert.equal(acheterEditionNemea(c, vente.id, MARDI), null);
  assert.equal(c.dollars, 1000 - prixEditionNemea(vente.id)!);
  assert.equal(c.objets[vente.id], 1);
  assert.match(acheterEditionNemea(c, vente.id, MARDI) ?? '', /Déjà acheté/);
  // Gardé dans la sauvegarde ; la semaine suivante, tout repart.
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(achatsEdition(relu.editions?.nemea, MARDI, vente.id), 1);
  assert.equal(achatsEdition(relu.editions?.nemea, '2027-01-12', vente.id), 0);
});

test('édition limitée : fermée pendant l’événement, et pas assez de pièces = pas d’achat', () => {
  const c = nouvelleCollection();
  c.dollars = 1000;
  assert.match(acheterEditionNemea(c, afficheNemea(MARDI)[0].id, EV.debut) ?? '', /fermé/);
  const vente = afficheNemea(MARDI).find((o) => o.enVente)!;
  c.dollars = 10;
  assert.match(acheterEditionNemea(c, vente.id, MARDI) ?? '', /Il te faut/);
  assert.equal(c.editions, undefined);
});

test('édition limitée : règles pures (refus, achats, lecture d’une sauvegarde abîmée)', () => {
  const affiche = afficheEdition(R, ['a', 'b', 'c', 'd', 'e'], LUNDI, 'essai');
  assert.equal(affiche.length, 3);
  const v = affiche.find((o) => o.enVente)!;
  assert.equal(refusEdition(R, affiche, undefined, LUNDI, v.id), null);
  const e = noterAchatEdition(undefined, LUNDI, v.id);
  assert.deepEqual(e, { semaine: LUNDI, achats: { [v.id]: 1 } });
  assert.match(refusEdition(R, affiche, e, LUNDI, v.id) ?? '', /Déjà acheté/);
  assert.deepEqual(noterAchatEdition(e, '2027-01-11', 'x'), { semaine: '2027-01-11', achats: { x: 1 } }, 'nouvelle semaine');
  assert.deepEqual(lireEdition(undefined), { semaine: '', achats: {} });
  assert.deepEqual(lireEdition({ semaine: 3, achats: { a: 'x', b: 2, c: -1 } }), { semaine: '', achats: { b: 2 } });
});
