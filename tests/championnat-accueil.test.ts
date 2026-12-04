import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionChamp, championnatAffiche } from '../src/page/championnat-accueil';

const tour = { phase: 'tour' as const, tour: 0 };
const match = { adversaire: { nom: 'X' } };
const cinq = (n: number) => Array.from({ length: 5 }, (_, i) => i < n);

test('bannière du Championnat : s\'inscrire pendant les inscriptions, puis rien à faire', () => {
  assert.equal(actionChamp({ phase: 'inscriptions' }, null, []), 'inscription');
  assert.equal(actionChamp({ phase: 'inscriptions' }, { inscrit: false }, []), 'inscription');
  assert.equal(actionChamp({ phase: 'inscriptions' }, { inscrit: true }, []), null);
  assert.equal(actionChamp({ phase: 'avant' }, null, []), null);
  assert.equal(actionChamp(null, null, []), null);
});

test('bannière du Championnat : « jouer mon match » tant que les 5 duels ne sont pas joués', () => {
  const moi = { inscrit: true, enCourse: true, match };
  assert.equal(actionChamp(tour, moi, cinq(0)), 'match');
  assert.equal(actionChamp(tour, moi, cinq(4)), 'match');
  assert.equal(actionChamp(tour, moi, cinq(5)), null);
  assert.equal(actionChamp(tour, { ...moi, match: { adversaire: null } }, []), null); // exemptée
  assert.equal(actionChamp(tour, { ...moi, enCourse: false }, cinq(0)), null); // éliminée
  assert.equal(actionChamp(tour, { inscrit: false }, []), null); // pas inscrit
});

test('bannière du Championnat : récompense à récupérer à la fin', () => {
  assert.equal(actionChamp({ phase: 'fini' }, { inscrit: true, recompense: { pieces: 10 }, recupere: false }, []), 'recompense');
  assert.equal(actionChamp({ phase: 'fini' }, { inscrit: true, recompense: { pieces: 10 }, recupere: true }, []), null);
  assert.equal(actionChamp({ phase: 'fini' }, { inscrit: true, recompense: null }, []), null);
});

test('bannière du Championnat : visible des inscriptions à la fin, puis seulement pour la récompense', () => {
  assert.equal(championnatAffiche({ phase: 'avant' }, null), false);
  assert.equal(championnatAffiche({ phase: 'inscriptions' }, null), true);
  assert.equal(championnatAffiche(tour, null), true);
  assert.equal(championnatAffiche({ phase: 'fini' }, null), false);
  assert.equal(championnatAffiche({ phase: 'fini' }, 'recompense'), true);
  assert.equal(championnatAffiche(null, null), false);
});
