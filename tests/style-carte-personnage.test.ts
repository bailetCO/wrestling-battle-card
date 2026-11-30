// Filtre « style carte » limité aux cartes Personnage (30/11/2026, demande de Corentin).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS } from '../src/moteur/config';
import { portraitSVG, PHOTOS_CARTES } from '../src/page/portrait';
import { CARTES_STYLE_CARTE } from '../src/page/style-carte-affichage';
import { communesIllustrees, etatPersonnage, enregistrerPersonnage, apercuPersonnage, ID_PERSONNAGE, actionsDeLaCarte } from '../src/page/personnage';

test('seules les cartes Personnage reçoivent le filtre ; les autres cartes et les photos acceptées non', () => {
  const source = communesIllustrees()[0];
  const def = enregistrerPersonnage({ ...etatPersonnage(source.id, source.nation, actionsDeLaCarte(source.id)), actions: actionsDeLaCarte(source.id) }, 'Testeur');
  assert.ok(def, 'carte Personnage créée');
  assert.ok(CARTES_STYLE_CARTE.has(ID_PERSONNAGE));
  assert.match(portraitSVG(def!, 'u1', { niveau: 'rare', scene: true }), /data-style-carte=/);
  // La carte commune d'origine (même illustration) garde son image normale.
  assert.doesNotMatch(portraitSVG(source, 'u2', { scene: true }), /data-style-carte=/);
  assert.doesNotMatch(portraitSVG(LUTTEURS.find((l) => l.rarete === 'epique')!, 'u3', { scene: true }), /data-style-carte=/);
  // Une photo acceptée (déjà stylisée à l'envoi) n'est pas retraitée.
  PHOTOS_CARTES[ID_PERSONNAGE] = { carte: 'data:image/webp;base64,AA', vignette: 'data:image/webp;base64,AA' };
  assert.doesNotMatch(portraitSVG(def!, 'u4', { scene: true }), /data-style-carte=/);
  delete PHOTOS_CARTES[ID_PERSONNAGE];
});

test('aperçu à la création : filtre sur l\'aperçu, pas sur la carte commune choisie', () => {
  const source = communesIllustrees()[1];
  const ap = apercuPersonnage({ ...source });
  assert.notEqual(ap.id, source.id);
  assert.match(portraitSVG(ap, 'u5', { scene: true }), /data-style-carte=/);
  assert.doesNotMatch(portraitSVG(source, 'u6', { scene: true }), /data-style-carte=/);
});
