// Ordre des bannières d'événements de l'accueil (Corentin, 05/12/2026) : à récupérer, pas encore inscrit,
// en cours, puis déjà récupéré ; à état égal, l'ordre d'origine.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etatTournoi, trierBannieres } from '../src/page/ordre-bannieres';

test('état d\'un tournoi selon l\'action attendue', () => {
  assert.equal(etatTournoi('recompense', true), 'a-recuperer');
  assert.equal(etatTournoi('inscription', false), 'inscription');
  assert.equal(etatTournoi('combat', false), 'en-cours');
  assert.equal(etatTournoi('match', false), 'en-cours');
  assert.equal(etatTournoi(null, false), 'en-cours'); // inscrit, combats joués : résultats à suivre
  assert.equal(etatTournoi(null, true), 'recupere'); // fini, rien à récupérer
});

test('bannières triées : à récupérer, inscription, en cours, déjà récupéré', () => {
  const t = trierBannieres([
    { html: 'cadeau', etat: 'recupere' },
    { html: 'noel', etat: 'en-cours' },
    { html: '', etat: 'a-recuperer' }, // bannière absente : ignorée
    { html: 'd1', etat: 'inscription' },
    { html: 'autre', etat: 'en-cours' },
    { html: 'recompense', etat: 'a-recuperer' },
  ]).map((b) => b.html);
  assert.deepEqual(t, ['recompense', 'd1', 'noel', 'autre', 'cadeau']);
});
