// Achats en euros (étape 8b) : produits, fin de saison, crédit d'un paiement Stripe une seule fois.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUITS, ajouterCredit, creditProduit, finDeSaison, lireSession, retourValide } from '../functions/src/regles';
import { REGLES } from '../src/moteur';

test('paquets de pièces : 100 pièces = 1 €, bonus 10, 20 et 30 % sur les gros paquets', () => {
  for (const p of Object.values(PRODUITS).filter((x) => !x.pass)) {
    const base = Math.round(p.centimes / 100) * 100 || 100;
    assert.equal(p.pieces, Math.round(base * (1 + p.bonus / 100)), p.id);
  }
  assert.equal(PRODUITS.pass.centimes, 499);
  assert.equal(REGLES.pass.prixEuros, 4.99); // l'affichage suit le prix du serveur
  assert.equal(REGLES.pass.prixPieces, 1000); // 30/11/2026 : 500 → 1 000 (audit P8)
});

test('fin de saison : 1er du mois suivant à minuit, heure de Paris (hiver et été, décembre)', () => {
  assert.equal(finDeSaison(new Date('2026-11-29T17:00:00Z')), '2026-11-30T23:00:00.000Z'); // 1er déc. 00:00 Paris (UTC+1)
  assert.equal(finDeSaison(new Date('2026-12-31T22:30:00Z')), '2026-12-31T23:00:00.000Z'); // 31 déc. 23:30 Paris → 1er janv.
  assert.equal(finDeSaison(new Date('2026-12-31T23:30:00Z')), '2027-01-31T23:00:00.000Z'); // déjà en janvier à Paris
  assert.equal(finDeSaison(new Date('2027-06-15T12:00:00Z')), '2027-06-30T22:00:00.000Z'); // été (UTC+2)
});

test('paiement Stripe : seulement une session payée du jeu ; crédit une seule fois même signalé deux fois', () => {
  const s = { id: 'cs_1', payment_status: 'paid', client_reference_id: 'u1', metadata: { produit: 'pieces-550', uid: 'u1' } };
  assert.deepEqual(lireSession(s)?.produit.pieces, 550);
  assert.equal(lireSession({ ...s, payment_status: 'unpaid' }), null);
  assert.equal(lireSession({ ...s, metadata: { produit: 'inconnu' } }), null);
  assert.equal(lireSession({ ...s, client_reference_id: null, metadata: { produit: 'pass' } }), null);
  const t = new Date('2026-12-05T10:00:00Z');
  const lu = lireSession(s)!;
  let p = ajouterCredit(null, creditProduit(lu.produit, t), lu.id, t);
  p = ajouterCredit(p, creditProduit(lu.produit, t), lu.id, t); // 2e signal de Stripe
  assert.equal(p.credits.length, 1);
  assert.equal(p.credits[0].pieces, 550);
});

test('pass acheté en euros : actif jusqu\'à la fin de la saison, sans raccourcir un pass plus long', () => {
  const t = new Date('2026-12-05T10:00:00Z');
  const p = ajouterCredit(null, creditProduit(PRODUITS.pass, t), 'cs_2', t);
  assert.equal(p.passJusqua, '2026-12-31T23:00:00.000Z');
  const long = ajouterCredit({ credits: [], passJusqua: '2027-02-01T00:00:00.000Z' }, creditProduit(PRODUITS.pass, t), 'cs_3', t);
  assert.equal(long.passJusqua, '2027-02-01T00:00:00.000Z');
});

test('adresse de retour après paiement : seulement le jeu', () => {
  assert.ok(retourValide('https://bailetco.github.io/wrestling-battle-card/?paiement=ok'));
  assert.ok(!retourValide('https://site-pirate.example/'));
  assert.ok(!retourValide('https://bailetco.github.io.pirate.example/'));
});
