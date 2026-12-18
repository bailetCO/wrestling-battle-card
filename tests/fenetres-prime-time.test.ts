// Prime Time partout, étape B (Corentin, 18/12/2026) : les fenêtres communes (JARVIS, Nouveautés, compte, installer le jeu,
// cadeau du jour…) passent en Prime Time, sauf dans le monde du mode histoire (Or & Émail). Une seule porte : ouvrirFenetre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('ouvrirFenetre habille en Prime Time, sauf dans le monde', () => {
  const c = lire('page/ecrans/combat.ts');
  assert.match(c, /const pt = !document\.body\.classList\.contains\('dans-monde'\)/);
  assert.match(c, /\$\{pt \? ' pt-fenetre' : ''\}/);
});

test('les fenêtres communes passent toutes par ouvrirFenetre', () => {
  for (const [f, fn] of [['page/ecrans/avis.ts', 'fenetreJarvis'], ['page/ecrans/beta.ts', 'fenetreNouveautes'], ['page/ecrans/beta.ts', 'fenetreInstaller'], ['page/ecrans/compte.ts', 'fenetreCompte']]) {
    const src = lire(f), i = src.indexOf(`export function ${fn}`);
    assert.ok(i >= 0, `${fn} existe`);
    assert.ok(src.slice(i, i + 4000).includes('ouvrirFenetre('), `${fn} utilise ouvrirFenetre`);
  }
});

test('le style Prime Time des fenêtres existe et suit l’écran couché', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.voile\.pt-fenetre \{/);
  assert.match(css, /\.pt-fenetre \.fenetre \.principal \{ background: var\(--pt-orange\)/);
  assert.match(css, /html\.pt-couche body > :is\(\.voile, \.scene-dialogue, \.revelation, \.annonce-evt\)/);
});
