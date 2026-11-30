// Buffs (lot D, 29/11/2026) : pose définitive, plafond par carte, ajout au bonus de fusion, achat en
// pièces, sauvegarde ; jamais en ligne.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, avecGrade, trouverLutteur } from '../src/moteur';
import { buffDe, defPossede, depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { acheterBuff, buffsPosables, placeBuff, poserBuff } from '../src/page/buffs';
import { ID_PERSONNAGE, creerPersonnage } from '../src/page/personnage';

const B = REGLES.buffs;

function collection() {
  const c = nouvelleCollection();
  c.coach = 'Corentin';
  c.exemplaires.usa = 1;
  c.buffs = { 1: 5, 2: 2, 5: 1 };
  return c;
}

test('chiffres (équilibrage du 30/11/2026) : +1, +2, +5 % pour 300, 500, 1 000 pièces, plafond 5 %', () => {
  assert.deepEqual([...B.tailles], [1, 2, 5]);
  assert.deepEqual(B.prixPieces, { 1: 300, 2: 500, 5: 1000 });
  assert.equal(B.plafond, 5);
});

test('poser un buff : définitif, pris dans l\'inventaire, plafond de 5 % par carte', () => {
  const c = collection();
  delete c.exemplaires.japon; // les cartes de départ sont tirées au hasard : on s'assure qu'elle n'y est pas
  assert.equal(poserBuff(c, 'japon', 1), 'Tu ne possèdes pas cette carte.');
  assert.equal(poserBuff(c, 'usa', 3), 'Buff inconnu.');
  assert.equal(poserBuff(c, 'usa', 2), null);
  assert.equal(poserBuff(c, 'usa', 2), null);
  assert.equal(buffDe(c, 'usa'), 4);
  assert.equal(c.buffs['2'], 0);
  assert.equal(poserBuff(c, 'usa', 2), 'Tu n\'as pas de buff +2 %.');
  assert.match(poserBuff(c, 'usa', 5)!, /dépasserait le maximum/);
  assert.equal(placeBuff(c, 'usa'), 1);
  assert.deepEqual(buffsPosables(c, 'usa'), [1]);
  assert.equal(poserBuff(c, 'usa', 1), null);
  assert.equal(buffDe(c, 'usa'), 5);
  assert.deepEqual(buffsPosables(c, 'usa'), []);
  assert.match(poserBuff(c, 'usa', 1)!, /dépasserait/);
  // Une autre carte : +5 % d'un coup.
  c.exemplaires.japon = 1;
  assert.equal(poserBuff(c, 'japon', 5), null);
  assert.equal(buffDe(c, 'japon'), 5);
});

test('le buff s\'ajoute au bonus de fusion (commune Champion du Monde +15 % et buff +5 % : +20 %)', () => {
  const c = collection();
  c.exemplaires['usa-explosif'] = 1;
  c.grades['usa-explosif'] = 5; // commune montée Champion du Monde : +15 %
  poserBuff(c, 'usa-explosif', 5);
  const base = trouverLutteur('usa-explosif');
  const d = defPossede(c, 'usa-explosif');
  assert.equal(d.force, Math.round(base.force * 1.2));
  assert.equal(d.enduranceMax, Math.round(base.enduranceMax * 1.2));
  assert.equal(d.recuperation, Math.round(base.recuperation * 1.2 * 100) / 100);
  // Sans buff (combat qui compte en ligne) : seulement la fusion.
  assert.deepEqual(defPossede(c, 'usa-explosif', false), defPossede({ ...c, buffsCartes: {} }, 'usa-explosif'));
  assert.equal(defPossede(c, 'usa-explosif', false).force, avecGrade(base, 5).force);
});

test('acheter un buff avec des pièces', () => {
  const c = collection();
  c.dollars = 1200;
  assert.equal(acheterBuff(c, 5), null);
  assert.equal(c.dollars, 200);
  assert.equal(c.buffs['5'], 2);
  assert.equal(acheterBuff(c, 2), 'Il te manque 300 pièces (il en faut 500).');
  assert.equal(acheterBuff(c, 7), 'Buff inconnu.');
  assert.equal(c.dollars, 200);
});

test('sauvegarde : buffs posés relus (personnage compris), valeurs trichées bornées ou ignorées', () => {
  const c = collection();
  c.tutorielFini = true;
  creerPersonnage(c, 'usa-explosif', 'japon', ['german_suplex', 'sprawl', 'feinte', 'contre']);
  poserBuff(c, ID_PERSONNAGE, 2);
  poserBuff(c, 'usa', 1);
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(r.buffsCartes, { personnage: 2, usa: 1 });
  assert.deepEqual(r.buffs, { 1: 4, 2: 1, 5: 1 });
  const t = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), buffsCartes: { usa: 99, japon: -3, 'carte-inconnue': 6, europe: 'x' } });
  assert.deepEqual(t.buffsCartes, { usa: 5 });
});

test('ancienne sauvegarde (+3, +6, +15 %) : buffs convertis en +1, +2, +5 %, buffs posés divisés par 3', () => {
  const c = collection();
  const ancienne = { ...JSON.parse(JSON.stringify(c)), buffs: { 3: 2, 6: 1, 15: 3 }, buffsCartes: { usa: 15.5 } };
  delete ancienne.buffsEchelle;
  const r = depuisSauvegarde(ancienne);
  assert.deepEqual(r.buffs, { 1: 2, 2: 1, 5: 3 });
  assert.deepEqual(r.buffsCartes, { usa: 5 });
  assert.equal(depuisSauvegarde({ ...ancienne, buffsCartes: { usa: 9 } }).buffsCartes.usa, 3);
  // Relue une 2e fois (déjà convertie) : plus rien ne change.
  const r2 = depuisSauvegarde(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(r2.buffs, r.buffs);
  assert.deepEqual(r2.buffsCartes, r.buffsCartes);
});
