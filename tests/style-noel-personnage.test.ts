// Style Noël offert à la carte Personnage (Corentin, 03/12/2026) : posé une fois pendant Noël, photo ou pas,
// sans toucher au stock ; jamais reposé si le joueur l'a rangé (« Sans style ») ; annoncé aux anciens joueurs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STYLE_NOEL_PERSONNAGE } from '../src/moteur';
import { afficherStylePose, lireStyles, offrirStylePersonnage, styleDe, stylePose, stylesVides } from '../src/page/series';
import { ID_PERSONNAGE } from '../src/page/personnage';

test('style Noël offert : seulement pendant Noël et avec une carte Personnage', () => {
  const e = stylesVides();
  assert.equal(offrirStylePersonnage(e, false, '2026-12-03', true), false);
  assert.equal(offrirStylePersonnage(e, true, '2026-11-30', true), false);
  assert.equal(offrirStylePersonnage(e, true, '2027-01-01', true), false);
  assert.equal(stylePose(e, ID_PERSONNAGE), null);
  assert.equal(offrirStylePersonnage(e, true, STYLE_NOEL_PERSONNAGE.fin, true), true);
  assert.equal(styleDe(e, ID_PERSONNAGE), 'noel');
  assert.deepEqual(e.stock, {}); // offert : aucun style du stock utilisé
  assert.equal(e.offertAAnnoncer, true);
});

test('style Noël offert : une seule fois, et « Sans style » est respecté', () => {
  const e = stylesVides();
  offrirStylePersonnage(e, true, '2026-12-03', false);
  assert.equal(e.offertAAnnoncer, undefined); // nouveau joueur : né en style Noël, pas de fenêtre
  afficherStylePose(e, ID_PERSONNAGE, false);
  assert.equal(styleDe(e, ID_PERSONNAGE), null);
  assert.equal(offrirStylePersonnage(e, true, '2026-12-04', true), false); // pas rhabillé de force
  assert.equal(styleDe(e, ID_PERSONNAGE), null);
  afficherStylePose(e, ID_PERSONNAGE, true);
  assert.equal(styleDe(e, ID_PERSONNAGE), 'noel');
});

test('style Noël offert : l\'annonce en attente survit à la sauvegarde', () => {
  const e = stylesVides();
  offrirStylePersonnage(e, true, '2026-12-03', true);
  const lu = lireStyles(JSON.parse(JSON.stringify(e)));
  assert.equal(lu.offertAAnnoncer, true);
  assert.equal(lu.poses[ID_PERSONNAGE], 'noel');
  assert.equal(lireStyles({ poses: {}, offertAAnnoncer: true }).offertAAnnoncer, undefined); // sans style posé : rien à annoncer
});
