// Portefeuille en ligne (étape 8a) : règles du serveur (functions/src/regles.ts) et application dans le jeu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajouterCredit, nouvelleFinPass, validerDemande, LIMITES } from '../functions/src/regles';
import { appliquerPortefeuille, passActif } from '../src/page/portefeuille';
import { nouvelleCollection, depuisSauvegarde } from '../src/page/collection';

const T0 = new Date('2026-12-01T10:00:00Z');

test('demande de crédit : pièces et jours de pass entiers et bornés, motif obligatoire', () => {
  assert.deepEqual(validerDemande({ pieces: 100, motif: ' Cadeau ' }), { pieces: 100, passJours: 0, motif: 'Cadeau' });
  assert.deepEqual(validerDemande({ passJours: 30, motif: 'Pass offert' }), { pieces: 0, passJours: 30, motif: 'Pass offert' });
  for (const mauvais of [null, {}, { pieces: 0, passJours: 0, motif: 'x' }, { pieces: -5, motif: 'x' }, { pieces: 1.5, motif: 'x' },
    { pieces: LIMITES.pieces + 1, motif: 'x' }, { passJours: 400, motif: 'x' }, { pieces: 10 }, { pieces: '10', motif: 'x' }]) {
    assert.equal(typeof validerDemande(mauvais), 'string', JSON.stringify(mauvais));
  }
});

test('pass : les jours s\'ajoutent à la fin actuelle si le pass court encore, sinon à partir de maintenant', () => {
  assert.equal(nouvelleFinPass('', 30, T0), '2026-12-31T10:00:00.000Z');
  assert.equal(nouvelleFinPass('2026-12-10T10:00:00.000Z', 30, T0), '2027-01-09T10:00:00.000Z'); // prolongé
  assert.equal(nouvelleFinPass('2026-11-01T10:00:00.000Z', 30, T0), '2026-12-31T10:00:00.000Z'); // expiré : repart d'aujourd'hui
  assert.equal(nouvelleFinPass('2026-12-10T10:00:00.000Z', 0, T0), '2026-12-10T10:00:00.000Z');
});

test('portefeuille : chaque crédit est ajouté une seule fois à la collection', () => {
  const c = nouvelleCollection();
  const avant = c.dollars;
  let p = ajouterCredit(null, { pieces: 100, passJours: 0, motif: 'Cadeau' }, 'a1', T0);
  assert.equal(appliquerPortefeuille(c, p).length, 1);
  assert.equal(c.dollars, avant + 100);
  assert.equal(appliquerPortefeuille(c, p).length, 0); // relu une 2e fois : rien de plus
  assert.equal(c.dollars, avant + 100);
  p = ajouterCredit(p, { pieces: 50, passJours: 30, motif: 'Pass' }, 'a2', T0);
  assert.deepEqual(appliquerPortefeuille(c, p).map((x) => x.id), ['a2']);
  assert.equal(c.dollars, avant + 150);
  assert.ok(passActif(c, T0));
  assert.ok(!passActif(c, new Date('2027-02-01T00:00:00Z')));
});

test('portefeuille : crédits appliqués et fin du pass gardés par la sauvegarde', () => {
  const c = nouvelleCollection();
  appliquerPortefeuille(c, ajouterCredit(null, { pieces: 10, passJours: 7, motif: 'x' }, 'z9', T0));
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relue.creditsAppliques, ['z9']);
  assert.equal(relue.passJusqua, c.passJusqua);
  const ancienne = depuisSauvegarde({ ...JSON.parse(JSON.stringify(nouvelleCollection())), creditsAppliques: undefined, passJusqua: undefined });
  assert.deepEqual(ancienne.creditsAppliques, []);
  assert.equal(ancienne.passJusqua, '');
});

test('portefeuille : lecture du document Firestore (format REST)', async () => {
  const { depuisFirestore } = await import('../src/page/portefeuille');
  const p = depuisFirestore({
    passJusqua: { stringValue: '2027-01-01T00:00:00.000Z' },
    credits: { arrayValue: { values: [
      { mapValue: { fields: { id: { stringValue: 'k1' }, pieces: { integerValue: '120' }, passJours: { integerValue: '0' }, motif: { stringValue: 'Cadeau' }, date: { stringValue: 'd' } } } },
      { mapValue: { fields: { pieces: { integerValue: '5' } } } }, // sans identifiant : ignoré
    ] } },
  });
  assert.deepEqual(p, { passJusqua: '2027-01-01T00:00:00.000Z', credits: [{ id: 'k1', pieces: 120, passJours: 0, motif: 'Cadeau', date: 'd' }] });
  assert.deepEqual(depuisFirestore(undefined), { credits: [], passJusqua: '' });
});

test('portefeuille : boosters offerts (guerre de clan) ouverts une fois et rangés dans la boîte à récompenses', () => {
  const c = nouvelleCollection();
  const p = ajouterCredit(null, { pieces: 50, passJours: 0, rares: 1, epiques: 2, motif: 'Guerre de clan : Les Lutteurs, 1er' }, 'guerre-2026-S49', new Date('2026-12-07T00:05:00Z'));
  const avant = c.dollars;
  assert.equal(p.credits[0].epiques, 2);
  assert.equal(appliquerPortefeuille(c, p, () => 0.5).length, 1);
  assert.equal(c.dollars, avant + 50);
  assert.equal(c.aOuvrir.length, 1);
  assert.equal(c.aOuvrir[0].source, 'clan');
  assert.deepEqual(c.aOuvrir[0].boosters.map((b) => b.type), ['epique', 'epique', 'rare']);
  assert.equal(appliquerPortefeuille(c, p).length, 0); // pas deux fois
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).aOuvrir.length, 1); // la boîte survit à la sauvegarde
});

test('portefeuille : cartes offertes (classement du mois) : Champion du Monde et légendaire, de préférence nouvelles', async () => {
  const { CHAMPIONS, LUTTEURS } = await import('../src/moteur');
  const c = nouvelleCollection();
  const p = ajouterCredit(null, { pieces: 400, passJours: 0, epiques: 3, champions: 2, legendaires: 1, motif: 'Guerre de clan, mois : Les A, 1er' }, 'guerre-mois-2026-12', new Date());
  appliquerPortefeuille(c, p, () => 0);
  const b = c.aOuvrir[0].boosters;
  assert.deepEqual(b.map((x) => x.type), ['epique', 'epique', 'epique', 'recompense', 'recompense', 'recompense']);
  const [ch1, ch2, leg] = b.slice(3).map((x) => x.cartes[0]);
  assert.ok(CHAMPIONS.some((l) => l.id === ch1) && CHAMPIONS.some((l) => l.id === ch2));
  assert.notEqual(ch1, ch2); // la 2e n'est pas un double de la 1re
  assert.equal(LUTTEURS.find((l) => l.id === leg)?.rarete, 'legendaire');
});

test('achat en euros reconnu dans le portefeuille (fenêtre « ACHAT RÉUSSI ! »), pas les cadeaux', async () => {
  const { achatDe } = await import('../src/page/portefeuille');
  const credit = (motif: string) => ({ id: 'x', pieces: 0, passJours: 0, motif, date: '' });
  assert.equal(achatDe(credit('Achat : 550 pièces'))?.id, 'pieces-550');
  assert.equal(achatDe(credit('Achat : Pass Lutteur'))?.pass, true);
  assert.equal(achatDe(credit('Cadeau de Corentin')), null);
  assert.equal(achatDe(credit('Achat : produit inconnu')), null);
});
