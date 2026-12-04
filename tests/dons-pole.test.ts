// Demandes de cartes au pôle et échange de Champion du Monde (étape 5, 04/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_NOEL, CHAMPIONS, DONS_POLE, LUTTEURS, PRIX_ECHANGE_CHAMPION } from '../src/moteur';
import {
  carteDemandable, echangePermis, jourDons, nouvelleDemande, peutDonner, piecesDuDon, prixEchange, raretesDuJour, texteRaretes,
  type DemandeCarte,
} from '../src/page/dons-pole';
import { doublesDe, refusEchange } from '../src/page/club';
import { nouvelleCollection } from '../src/page/collection';
import { carteConnue } from '../src/page/portefeuille';

const midi = (date: string) => new Date(`${date}T12:00:00+01:00`).getTime();
const LUNDI = midi('2026-12-07'), MERCREDI = midi('2026-12-09'), SAMEDI = midi('2026-12-05'), DIMANCHE = midi('2026-12-06');
const de = (r: string) => LUTTEURS.find((l) => l.rarete === r)!;

test('le jour se compte à l\'heure de Paris', () => {
  assert.deepEqual(jourDons(new Date('2026-12-06T23:30:00Z').getTime()), { jour: '2026-12-07', semaine: 1 }); // 0 h 30 lundi à Paris
  assert.equal(jourDons(LUNDI).semaine, 1);
});

test('raretés permises selon le jour', () => {
  assert.deepEqual(raretesDuJour(LUNDI), ['commune', 'rare']);
  assert.deepEqual(raretesDuJour(MERCREDI), ['commune', 'rare', 'epique']);
  assert.deepEqual(raretesDuJour(SAMEDI), ['commune', 'rare', 'epique', 'legendaire']);
  assert.deepEqual(raretesDuJour(DIMANCHE), ['commune', 'rare', 'epique', 'legendaire']);
  for (let j = 0; j < 7; j++) assert.ok(!DONS_POLE.raretesParJour[j].includes('champion'), 'jamais de Champion');
  assert.equal(texteRaretes(['commune', 'rare', 'epique']), 'commune, rare ou épique');
});

test('cartes demandables : toutes les séries, sauf Champion du Monde et Personnage', () => {
  assert.ok(carteDemandable(de('commune').id));
  assert.equal(carteDemandable(CHAMPIONS[0].id), null);
  assert.equal(carteDemandable('personnage'), null);
  assert.equal(carteDemandable('inconnue'), null);
  const noelLeg = CARTES_NOEL.find((l) => l.rarete === 'legendaire');
  if (noelLeg) assert.ok(carteDemandable(noelLeg.id), 'une carte Noël légendaire se demande le week-end');
});

test('une demande : rareté du jour et nombre d\'exemplaires', () => {
  const d = nouvelleDemande(de('commune').id, LUNDI) as DemandeCarte;
  assert.equal(d.voulu, 10);
  assert.equal(d.recus, 0);
  assert.equal(d.fin, LUNDI + 24 * 3600_000);
  assert.equal((nouvelleDemande(de('rare').id, LUNDI) as DemandeCarte).voulu, 5);
  assert.equal(typeof nouvelleDemande(de('epique').id, LUNDI), 'string', 'pas d\'épique le lundi');
  assert.equal((nouvelleDemande(de('epique').id, MERCREDI) as DemandeCarte).voulu, 2);
  assert.equal(typeof nouvelleDemande(de('legendaire').id, MERCREDI), 'string');
  assert.equal((nouvelleDemande(de('legendaire').id, SAMEDI) as DemandeCarte).voulu, 1);
  assert.equal(typeof nouvelleDemande(CHAMPIONS[0].id, SAMEDI), 'string');
});

test('donner : pas à soi-même, pas une demande complète ou finie, 10 dons par jour', () => {
  const d = nouvelleDemande(de('rare').id, LUNDI) as DemandeCarte;
  assert.equal(peutDonner(d, 'a', 'b', LUNDI, 0), null);
  assert.match(peutDonner(d, 'a', 'a', LUNDI, 0)!, /propre demande/);
  assert.match(peutDonner({ ...d, recus: 5 }, 'a', 'b', LUNDI, 0)!, /complète/);
  assert.match(peutDonner(d, 'a', 'b', d.fin, 0)!, /terminée/);
  assert.equal(peutDonner(d, 'a', 'b', LUNDI, 9), null);
  assert.match(peutDonner(d, 'a', 'b', LUNDI, 10)!, /10 dons/);
  assert.deepEqual(['commune', 'rare', 'epique', 'legendaire'].map(piecesDuDon), [5, 10, 25, 50]);
});

test('une carte donnée arrive bien chez le demandeur (Noël et classique comprises)', () => {
  assert.ok(carteConnue(de('commune').id));
  for (const l of CARTES_NOEL) assert.ok(carteConnue(l.id), l.id);
  assert.equal(carteConnue('personnage'), null);
});

test('échange de Champion : seulement contre un Champion, 500 pièces chacun', () => {
  const [c1, c2] = CHAMPIONS;
  const com = de('commune').id;
  assert.equal(echangePermis(c1.id, c2.id), null);
  assert.match(echangePermis(c1.id, com)!, /autre Champion/);
  assert.match(echangePermis(com, c1.id)!, /autre Champion/);
  assert.equal(echangePermis(com, de('rare').id), null);
  assert.equal(prixEchange(c1.id, c2.id), PRIX_ECHANGE_CHAMPION);
  assert.equal(prixEchange(com, de('rare').id), 0);

  const c = nouvelleCollection();
  c.exemplaires[c1.id] = 2;
  assert.equal(doublesDe(c)[c1.id], 1, 'un double de Champion se propose dans la salle de transfert');
  c.dollars = 499;
  assert.match(refusEchange(c, c1.id, c2.id)!, /500 pièces/);
  c.dollars = 500;
  assert.equal(refusEchange(c, c1.id, c2.id), null);
  assert.match(refusEchange(c, c1.id, com)!, /autre Champion/);
  assert.equal(refusEchange(c, com, null), null);
});
