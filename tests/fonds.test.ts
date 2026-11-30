// Fonds d'écran des sections (30/11/2026) : chaque section a son illustration, et l'image existe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fondDe } from '../src/page/fonds';

test('fonds d\'écran : une image par section, aucune pour l\'accueil, les mentions légales et les adresses inconnues', () => {
  const sections = ['#combat', '#rapide', '#arene', '#histoire', '#tournois', '#saison', '#amis', '#challenges', '#club', '#clan', '#pass',
    '#recompenses', '#quetes', '#classement', '#collection', '#fusion', '#personnage', '#profil', '#tableau', '#social', '#boutique', '#regles', '#tutoriel'];
  for (const h of sections) {
    const f = fondDe(h);
    assert.ok(f, h);
    assert.ok(existsSync(`public/ui/fonds/${f}.webp`), `${h} → ${f}.webp manquant`);
  }
  assert.equal(fondDe('#arene'), 'carriere');
  assert.equal(fondDe('#collection'), 'leger');
  for (const h of ['', '#', '#legal', '#pseudo', '#inconnu']) assert.equal(fondDe(h), null, h);
});
