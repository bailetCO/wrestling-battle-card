// Choix de l'illustration d'une carte et tri de la collection par puissance (29/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, trouverLutteur } from '../src/moteur/config';
import {
  choisirIllustration, defPossede, depuisSauvegarde, fusionner, illustrationDe, illustrationsDebloquees, nouvelleCollection, trierCartes,
} from '../src/page/collection';

const epique = LUTTEURS.find((l) => l.rarete === 'epique')!;

test('illustrations débloquées : de la rareté de départ à la rareté atteinte par fusion', () => {
  const c = nouvelleCollection();
  assert.deepEqual(illustrationsDebloquees(c, epique.id), []); // carte pas possédée
  c.exemplaires[epique.id] = 1;
  assert.deepEqual(illustrationsDebloquees(c, epique.id), ['epique']);
  c.grades[epique.id] = 2;
  assert.deepEqual(illustrationsDebloquees(c, epique.id), ['epique', 'legendaire']);
});

test('choisir une illustration : seulement une rareté atteinte ; elle passe dans la carte jouée', () => {
  const c = nouvelleCollection();
  c.exemplaires[epique.id] = 1;
  c.grades[epique.id] = 2;
  assert.equal(choisirIllustration(c, epique.id, 'champion'), false);
  assert.equal(choisirIllustration(c, epique.id, 'commune'), false);
  assert.equal(choisirIllustration(c, epique.id, 'epique'), true);
  assert.equal(illustrationDe(c, epique.id), 'epique');
  assert.equal(defPossede(c, epique.id).illustration, 'epique');
  assert.equal(defPossede(c, epique.id).niveau, 'legendaire'); // cadre et stats : la rareté actuelle
});

test('après une fusion de rareté, la nouvelle illustration s\'affiche', () => {
  const c = nouvelleCollection();
  c.dollars = 1e6; // les fusions coûtent des pièces (04/12/2026)
  c.exemplaires[epique.id] = 50;
  choisirIllustration(c, epique.id, 'epique');
  assert.equal(fusionner(c, epique.id), null);
  assert.equal(illustrationDe(c, epique.id), undefined);
  assert.equal(defPossede(c, epique.id).illustration, undefined);
});

test('sauvegarde : le choix est gardé, une valeur inconnue est ignorée', () => {
  const c = nouvelleCollection();
  c.exemplaires[epique.id] = 1;
  c.grades[epique.id] = 2;
  choisirIllustration(c, epique.id, 'epique');
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify({ ...c, illustrations: { ...c.illustrations, inconnu: 'epique', [LUTTEURS[0].id]: 'dorée' } })));
  assert.deepEqual(relu.illustrations, { [epique.id]: 'epique' });
});

test('tri de la collection : possédées d\'abord, puis de la plus puissante à la moins puissante', () => {
  const [a, b, c, d] = LUTTEURS.slice(0, 4);
  const puissance: Record<string, number> = { [a.id]: 48, [b.id]: 61, [c.id]: 70, [d.id]: 55 };
  const miennes = new Set([a.id, b.id, d.id]);
  const ordre = trierCartes([a, b, c, d], (l) => miennes.has(l.id), (l) => puissance[l.id]).map((l) => puissance[l.id]);
  assert.deepEqual(ordre, [61, 55, 48, 70]);
  assert.equal(trouverLutteur(a.id).id, a.id);
});
