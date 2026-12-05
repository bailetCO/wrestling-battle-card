import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENT_NOEL as N, LUTTEURS, CARTES_NOEL } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { acheterMarche, carteCompte, convertirJetons, jetonsDe, noterVictoireJetons, progresJetons, queteJetonsFaite } from '../src/page/noel';

const PENDANT = '2026-12-10';
const japon = LUTTEURS.find((l) => l.nation === 'japon')!;

test('Jetons : 8 à 10 quêtes « Gagne 5 combats avec… », toutes réglées dans la config', () => {
  assert.ok(N.jetons.quetes.length >= 8 && N.jetons.quetes.length <= 10);
  for (const q of N.jetons.quetes) assert.ok(q.but > 0 && q.jetons > 0);
});

test('Jetons : une victoire avance toutes les quêtes que la carte remplit, la 5e donne les jetons', () => {
  const c = nouvelleCollection();
  const q = N.jetons.quetes.find((x) => x.id === 'jn-japon')!;
  assert.ok(carteCompte(q, japon));
  for (let i = 0; i < 4; i++) assert.deepEqual(noterVictoireJetons(c, japon, PENDANT), []);
  assert.equal(progresJetons(c, 'jn-japon'), 4);
  const finies = noterVictoireJetons(c, japon, PENDANT);
  assert.ok(finies.some((x) => x.id === 'jn-japon'));
  assert.ok(queteJetonsFaite(c, 'jn-japon'));
  assert.ok(jetonsDe(c) >= q.jetons);
  // Plus rien après, ni en dehors de l'événement.
  const avant = jetonsDe(c);
  noterVictoireJetons(c, japon, PENDANT);
  assert.equal(progresJetons(c, 'jn-japon'), 5);
  assert.deepEqual(noterVictoireJetons(nouvelleCollection(), japon, '2027-01-02'), []);
  assert.equal(jetonsDe(c), avant);
  // Une carte Noël compte pour la quête Noël.
  if (CARTES_NOEL[0]) assert.ok(carteCompte(N.jetons.quetes.find((x) => x.id === 'jn-noel')!, CARTES_NOEL[0]));
});

test('Marché de Noël : tout en jetons, buff et style', () => {
  const c = nouvelleCollection();
  c.dollars = 99999;
  assert.ok('erreur' in acheterMarche(c, 'buff', PENDANT, true, Math.random), 'pas de jetons : refusé même avec des pièces');
  c.noel.jetons = N.jetons.marche.buff + N.jetons.marche.style;
  assert.ok(!('erreur' in acheterMarche(c, 'buff', PENDANT, true, Math.random)));
  assert.equal(c.buffs['1'], 1);
  assert.ok(!('erreur' in acheterMarche(c, 'style', PENDANT, true, Math.random)));
  assert.equal(jetonsDe(c), 0);
  assert.equal(c.dollars, 99999);
  assert.ok('erreur' in acheterMarche(c, 'style', PENDANT, false, Math.random), 'fermé');
});

test('Jetons : changés en pièces une seule fois après l\'événement, et gardés par la sauvegarde', () => {
  const c = nouvelleCollection();
  c.noel.jetons = 50;
  noterVictoireJetons(c, japon, PENDANT);
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(jetonsDe(r), 50);
  assert.equal(progresJetons(r, 'jn-japon'), 1);
  assert.equal(convertirJetons(r, N.fin), 0, 'pas encore fini');
  const d = r.dollars;
  assert.equal(convertirJetons(r, '2026-12-25'), 50 * N.jetons.piecesParJeton);
  assert.equal(r.dollars, d + 50 * N.jetons.piecesParJeton);
  assert.equal(jetonsDe(r), 0);
  r.noel.jetons = 10;
  assert.equal(convertirJetons(r, '2026-12-26'), 0, 'une seule fois');
});
