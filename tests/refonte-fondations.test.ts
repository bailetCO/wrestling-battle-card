// Refonte visuelle v1, étape 1 (29/11/2026) : monnaie « pièces », « Les Jeux », icônes d'interface.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { REGLES } from '../src/moteur/config';

const fichiers = (d: string): string[] => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? fichiers(p) : p.endsWith('.ts') ? [p] : [];
});
// Le code affiché (sans les commentaires) ; les anciennes notes de « Quoi de neuf » restent telles quelles.
const sources = fichiers('src/page').filter((f) => !f.endsWith('nouveautes.ts'))
  .map((f) => [f, readFileSync(f, 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')] as const);

test('la monnaie s\'appelle « pièces » : plus aucun « $ » affiché', () => {
  for (const [f, s] of sources) {
    // « $ » monnaie : après une espace et pas suivi de « { » (gabarit de texte).
    const restes = s.match(/(?<=[0-9}a-zA-Zéè)] )\$(?!\{)|>\$</g);
    assert.equal(restes, null, `${f} : « $ » encore affiché`);
  }
});

test('« Jeux Olympiques » devient « Les Jeux » (marque protégée)', () => {
  for (const [f, s] of sources) assert.ok(!/Jeux Olympiques/.test(s), f);
  assert.ok(REGLES.saison.paliers.some((p) => p.nom === 'Les Jeux'));
  assert.ok(!REGLES.saison.paliers.some((p) => /olympique/i.test(p.nom)));
});

test('chaque icône d\'interface utilisée existe dans public/ui/icones/', () => {
  const noms = new Set<string>();
  for (const [, s] of sources) for (const m of s.matchAll(/icone\('([a-z-]+)'/g)) noms.add(m[1]);
  for (const m of readFileSync('src/page/ecrans/onglets.ts', 'utf8').matchAll(/icone: '([a-z-]+)'/g)) noms.add(m[1]);
  assert.ok(noms.size >= 8, [...noms].join(', '));
  for (const n of noms) assert.ok(existsSync(`public/ui/icones/${n}.webp`), `icône manquante : ${n}`);
});
