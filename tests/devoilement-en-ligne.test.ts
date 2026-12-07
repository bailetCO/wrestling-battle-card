// Cartes classiques dévoilées avec leur carte Noël, et boutons « En ligne » des tournois (Corentin, 04/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_CLASSIQUE } from '../src/moteur';
import { carteClassiqueEnBooster, cartesClassiquesDevoilees, classiqueDevoilee, nouvelleCollection } from '../src/page/collection';
import { tournoiEquipeEnLigne, tournoiIndividuelEnLigne } from '../src/page/tournois-en-ligne';

test('carte classique : dévoilée le même jour que sa carte Noël', () => {
  assert.equal(classiqueDevoilee('classique-cocoach', '2026-12-04'), true); // maillot bleu : déjà là
  assert.equal(classiqueDevoilee('classique-jo', '2026-12-07'), false); // maillot rouge : mardi 8 décembre
  assert.equal(classiqueDevoilee('classique-jo', '2026-12-08'), true);
  assert.equal(cartesClassiquesDevoilees('2026-12-04').length, 6 + 5); // + les 5 nouvelles ouvertes (07/12/2026)
  // Les cartes cachées (07/12/2026 : Aldric, Virgil, Axel, Manon) restent cachées aux joueurs.
  assert.equal(cartesClassiquesDevoilees('2026-12-08').length, CARTES_CLASSIQUE.length - 4);
  for (const id of ['classique-aldric', 'classique-virgil', 'classique-axel', 'classique-manon']) assert.equal(classiqueDevoilee(id, '2027-06-01'), false, id);
  for (const id of ['classique-tony', 'classique-micka', 'classique-eric', 'classique-stephan', 'classique-pedro']) assert.equal(classiqueDevoilee(id, '2026-12-08'), true, id);
});

test('booster : jamais une carte classique pas encore dévoilée', () => {
  const c = nouvelleCollection();
  let i = 0;
  const hasard = () => (i++ % 2 === 0 ? 0 : 0.999); // la chance passe toujours, puis la dernière carte du tirage
  for (let k = 0; k < 50; k++) {
    const id = carteClassiqueEnBooster(c, 'epique', hasard, '2026-12-04')!;
    assert.ok(classiqueDevoilee(id, '2026-12-04'), id);
  }
});

test('tournoi individuel en ligne : des inscriptions à la fin de l\'affichage du résultat', () => {
  const fin = '2026-12-06T19:00:00Z';
  const t = Date.parse(fin);
  assert.equal(tournoiIndividuelEnLigne(null, null, false, t), false);
  assert.equal(tournoiIndividuelEnLigne('avant', fin, false, t), false);
  assert.equal(tournoiIndividuelEnLigne('inscriptions', fin, false, t), true);
  assert.equal(tournoiIndividuelEnLigne('combats', fin, false, t), true);
  assert.equal(tournoiIndividuelEnLigne('fini', fin, false, t + 3_600_000), true);
  assert.equal(tournoiIndividuelEnLigne('fini', fin, false, t + 400 * 3_600_000), false);
  assert.equal(tournoiIndividuelEnLigne('fini', fin, true, t + 400 * 3_600_000), true); // récompense à récupérer
});

test('tournoi par équipe en ligne : pendant le Championnat, grisé le dimanche après-midi', () => {
  assert.equal(tournoiEquipeEnLigne(Date.parse('2026-12-07T09:00:00Z')), true); // lundi
  assert.equal(tournoiEquipeEnLigne(Date.parse('2026-12-10T09:00:00Z')), true); // jeudi
  assert.equal(tournoiEquipeEnLigne(Date.parse('2026-12-13T09:00:00Z')), true); // dimanche 10 h à Paris
  assert.equal(tournoiEquipeEnLigne(Date.parse('2026-12-13T14:00:00Z')), false); // dimanche 15 h
});
