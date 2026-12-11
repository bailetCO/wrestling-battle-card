// Série New York (Corentin, 11/12/2026) : les cartes des cinq champions de quartier ont leur série, leur numéro,
// leur illustration pleine carte, et gardent toujours leur habillage.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CARTES_NY, REGLES } from '../src/moteur/config';
import { TOTAL_NY, dosDe, gagnerStyle, numeroSerie, refusStyle, serieDe, stylesVides, texteNumero } from '../src/page/series';
import { apparenceDe } from '../src/page/portrait';

test('série New York : dix cartes, rangées dans leur série et numérotées de 001/010 à 010/010', () => {
  assert.equal(TOTAL_NY, 10);
  CARTES_NY.forEach((c, i) => {
    assert.equal(serieDe(c.id), 'ny');
    const n = numeroSerie(c.id, c.rarete);
    assert.ok(n);
    assert.equal(texteNumero(n), `${String(i + 1).padStart(3, '0')}/010`);
  });
  assert.equal(serieDe('usa-7'), 'base');
});

test('série New York : chaque champion a son illustration pleine carte, déposée dans le jeu', () => {
  for (const ch of REGLES.tour.arenes.champions) {
    assert.ok(existsSync(`public/ny/${ch.id}.webp`), `image de ${ch.nom} absente`);
    for (const c of CARTES_NY.filter((x) => x.id.startsWith(`ny-${ch.id}-`))) {
      const a = apparenceDe(c);
      assert.equal(a.pleineCarte, true);
      assert.ok(a.image?.endsWith(`ny/${ch.id}.webp`));
    }
  }
});

test('série New York : son badge peint et son dos de carte sont dans le jeu', () => {
  assert.ok(existsSync('public/ui/ny/badge-ny.webp'));
  assert.equal(dosDe(CARTES_NY[0].id), 'ui/ny/dos.webp');
  assert.ok(existsSync(`public/${dosDe(CARTES_NY[0].id)}`));
});

test('série New York : on ne pose pas de style sur une carte New York', () => {
  const e = stylesVides(); gagnerStyle(e, 'noel');
  assert.match(refusStyle(e, 'noel', CARTES_NY[0].id, true) ?? '', /New York/);
});
