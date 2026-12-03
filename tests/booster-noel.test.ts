// Booster de Noël (03/12/2026) : son propre sachet rouge et or (public/ui/boosters/noel.webp).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { nouvelleCollection } from '../src/page/collection';
import { boosterNoel } from '../src/page/noel';

test('le booster de Noël est marqué « noel », pour s\'afficher avec son sachet', () => {
  const b = boosterNoel(nouvelleCollection(), () => 0.5, 3);
  assert.ok(b);
  assert.equal(b.serie, 'noel');
  assert.equal(b.cartes.length, 3);
  assert.ok(existsSync('public/ui/boosters/noel.webp'), 'image du sachet de Noël');
});

test('booster de Noël en boutique : 10 000 pièces, un seul par jour, gardé dans la sauvegarde', async () => {
  const { acheterNoel, lireNoel } = await import('../src/page/noel');
  const { EVENEMENT_NOEL } = await import('../src/moteur/config');
  const c = nouvelleCollection();
  c.dollars = 25000;
  const r = acheterNoel(c, 'booster', '2026-12-10', true, () => 0.5);
  assert.ok('booster' in r && r.booster?.serie === 'noel' && r.booster.cartes.length === EVENEMENT_NOEL.cartesBooster);
  assert.equal(c.dollars, 25000 - EVENEMENT_NOEL.prixBooster);
  assert.equal(EVENEMENT_NOEL.prixBooster, 10000);
  assert.ok('erreur' in acheterNoel(c, 'booster', '2026-12-10', true, () => 0.5), 'un seul par jour');
  assert.equal(c.dollars, 15000, 'rien payé pour le second');
  assert.equal(lireNoel(JSON.parse(JSON.stringify(c.noel))).boosterJour, '2026-12-10');
  assert.ok('booster' in acheterNoel(c, 'booster', '2026-12-11', true, () => 0.5), 'de nouveau le lendemain');
  const pauvre = nouvelleCollection(); pauvre.dollars = 9999;
  assert.ok('erreur' in acheterNoel(pauvre, 'booster', '2026-12-10', true, () => 0.5));
});

test('toutes les récompenses de Noël s\'ouvrent dans le sachet de Noël ; les épiques restent « ÉPIQUE »', async () => {
  const { donnerCarteNoel, noterNoel, marquerNoel } = await import('../src/page/noel');
  const { appliquerPortefeuille } = await import('../src/page/portefeuille');
  const { joindreObjets, objetStyleNoel } = await import('../src/page/collection');
  const c = nouvelleCollection();
  assert.equal(donnerCarteNoel(c, () => 0.5)?.serie, 'noel', 'carte Noël (quête, boutique)');
  assert.equal(marquerNoel(joindreObjets([], [objetStyleNoel(1)]))[0].serie, 'noel', 'style acheté en boutique');
  // Quête de Noël de la 3e semaine : style + 2 épiques + 300 pièces.
  const q = nouvelleCollection();
  let g = null;
  for (let k = 0; k < 5 && !g; k++) g = noterNoel(q, { type: 'combat', gagne: true, mode: 'enLigne' } as never, '2026-12-16', () => 0.5);
  assert.ok(g);
  assert.equal(g.boosters[0].serie, 'noel');
  assert.ok(g.boosters[0].objets?.length && g.boosters[0].dollars === 300, 'style et pièces dans le sachet de Noël');
  assert.deepEqual(g.boosters.slice(1).map((b) => [b.type, b.serie ?? null]), [['epique', null], ['epique', null]]);
  // Tournoi de Noël (cadeau du serveur) : épique + 3 cartes Noël + style + pièces.
  const t = nouvelleCollection();
  appliquerPortefeuille(t, { credits: [{ id: 'tn-1', pieces: 100, passJours: 0, motif: 'Tournoi de Noël', epiques: 1, cartesNoel: 3, stylesNoel: 1 }] } as never, () => 0.5);
  const b = t.aOuvrir.at(-1)!.boosters;
  assert.equal(b[0].serie, 'noel');
  assert.equal(b[0].cartes.length, 3);
  assert.ok(b[0].objets?.length && b[0].dollars === 100);
  assert.equal(b[1].type, 'epique');
  assert.equal(b[1].serie, undefined);
  // Seulement un style Noël (événement « style de Noël ») : sachet de Noël quand même.
  const s = nouvelleCollection();
  appliquerPortefeuille(s, { credits: [{ id: 'evt-s', pieces: 0, passJours: 0, motif: 'Style de Noël', stylesNoel: 1 }] } as never, () => 0.5);
  assert.equal(s.aOuvrir.at(-1)!.boosters[0].serie, 'noel');
});
