// Ouverture d'un booster (audit visuel du 04/12/2026, étape 3) : déchirure au doigt, la plus rare en dernier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_SPECIALES, LUTTEURS, REGLES } from '../src/moteur/config';
import { ordreRevelation, progresDechirure, rangRevelation, sachetDechire } from '../src/page/ouverture-booster';

test('déchirure : part de la largeur parcourue, dans les deux sens', () => {
  assert.equal(progresDechirure(100, 160, 200), 0.3);
  assert.equal(progresDechirure(160, 100, 200), 0.3);
  assert.equal(progresDechirure(0, 999, 200), 1);
  assert.equal(progresDechirure(0, 50, 0), 0);
});

test('déchirure : le sachet s\'ouvre à partir du seuil du fichier des chiffres', () => {
  const s = REGLES.collection.dechirureBooster;
  assert.ok(s > 0 && s < 1);
  assert.equal(sachetDechire(s), true);
  assert.equal(sachetDechire(s - 0.01), false);
});

test('révélation : la plus rare en dernier, la carte secrète tout à la fin, ordre gardé à rang égal', () => {
  const de = (r: string) => LUTTEURS.filter((l) => l.rarete === r);
  const [c1, c2] = de('commune');
  const leg = de('legendaire')[0];
  const rare = de('rare')[0];
  const secret = CARTES_SPECIALES[0];
  const ordre = ordreRevelation([leg, c1, secret, rare, c2].map((l) => ({ id: l.id }))).map((x) => x.id);
  assert.deepEqual(ordre, [c1.id, c2.id, rare.id, leg.id, secret.id]);
  assert.equal(rangRevelation('inconnu'), 0);
});
