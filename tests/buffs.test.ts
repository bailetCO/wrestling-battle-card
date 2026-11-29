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
  c.buffs = { 3: 5, 6: 2, 15: 1 };
  return c;
}

test('chiffres : +3, +6, +15 % pour 300, 500, 1 000 pièces, plafond 15,5 %', () => {
  assert.deepEqual([...B.tailles], [3, 6, 15]);
  assert.deepEqual(B.prixPieces, { 3: 300, 6: 500, 15: 1000 });
  assert.equal(B.plafond, 15.5);
});

test('poser un buff : définitif, pris dans l\'inventaire, plafond de 15,5 % par carte', () => {
  const c = collection();
  delete c.exemplaires.japon; // les cartes de départ sont tirées au hasard : on s'assure qu'elle n'y est pas
  assert.equal(poserBuff(c, 'japon', 3), 'Tu ne possèdes pas cette carte.');
  assert.equal(poserBuff(c, 'usa', 4), 'Buff inconnu.');
  assert.equal(poserBuff(c, 'usa', 6), null);
  assert.equal(poserBuff(c, 'usa', 6), null);
  assert.equal(buffDe(c, 'usa'), 12);
  assert.equal(c.buffs['6'], 0);
  assert.equal(poserBuff(c, 'usa', 6), 'Tu n\'as pas de buff +6 %.');
  assert.match(poserBuff(c, 'usa', 15)!, /dépasserait le maximum/);
  assert.equal(placeBuff(c, 'usa'), 3.5);
  assert.deepEqual(buffsPosables(c, 'usa'), [3]);
  assert.equal(poserBuff(c, 'usa', 3), null);
  assert.equal(buffDe(c, 'usa'), 15);
  assert.deepEqual(buffsPosables(c, 'usa'), []);
  assert.match(poserBuff(c, 'usa', 3)!, /dépasserait/);
  // Une autre carte : +15 % d'un coup.
  c.exemplaires.japon = 1;
  assert.equal(poserBuff(c, 'japon', 15), null);
  assert.equal(buffDe(c, 'japon'), 15);
});

test('le buff s\'ajoute au bonus de fusion (commune Champion du Monde +15 % et buff +15 % : +30 %)', () => {
  const c = collection();
  c.exemplaires['usa-explosif'] = 1;
  c.grades['usa-explosif'] = 5; // commune montée Champion du Monde : +15 %
  poserBuff(c, 'usa-explosif', 15);
  const base = trouverLutteur('usa-explosif');
  const d = defPossede(c, 'usa-explosif');
  assert.equal(d.force, Math.round(base.force * 1.3));
  assert.equal(d.enduranceMax, Math.round(base.enduranceMax * 1.3));
  assert.equal(d.recuperation, Math.round(base.recuperation * 1.3 * 100) / 100);
  // Sans buff (combat qui compte en ligne) : seulement la fusion.
  assert.deepEqual(defPossede(c, 'usa-explosif', false), defPossede({ ...c, buffsCartes: {} }, 'usa-explosif'));
  assert.equal(defPossede(c, 'usa-explosif', false).force, avecGrade(base, 5).force);
});

test('acheter un buff avec des pièces', () => {
  const c = collection();
  c.dollars = 1200;
  assert.equal(acheterBuff(c, 15), null);
  assert.equal(c.dollars, 200);
  assert.equal(c.buffs['15'], 2);
  assert.equal(acheterBuff(c, 6), 'Il te manque 300 pièces (il en faut 500).');
  assert.equal(acheterBuff(c, 7), 'Buff inconnu.');
  assert.equal(c.dollars, 200);
});

test('sauvegarde : buffs posés relus (personnage compris), valeurs trichées bornées ou ignorées', () => {
  const c = collection();
  c.tutorielFini = true;
  creerPersonnage(c, 'usa-explosif', 'japon', ['german_suplex', 'sprawl', 'feinte', 'contre']);
  poserBuff(c, ID_PERSONNAGE, 6);
  poserBuff(c, 'usa', 3);
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(r.buffsCartes, { personnage: 6, usa: 3 });
  const t = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), buffsCartes: { usa: 99, japon: -3, 'carte-inconnue': 6, europe: 'x' } });
  assert.deepEqual(t.buffsCartes, { usa: 15.5 });
});
