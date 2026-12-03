// Ouverture du jeu (03/12/2026, inspirée de Clash Royale) : 5 s au total, logo puis grosse barre avec pourcentage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur';
import { pourcentChargement } from '../src/page/chargement';

test('ouverture : 5 s au total, logo 2,2 s, extinction vers le noir, puis au moins 2 s de barre', () => {
  const C = REGLES.chargement;
  assert.equal(C.ouvertureMs, 5000);
  assert.equal(C.studioMs, 2200);
  assert.ok(C.studioFonduMs >= 200 && C.studioFonduMs <= 400);
  assert.ok(C.ouvertureMs - C.studioMs - C.studioFonduMs >= 2000);
});

test('ouverture : le pourcentage monte de 0 à 100, vite puis plus lentement, 100 % seulement à la fin', () => {
  assert.equal(pourcentChargement(0, 2500), 0);
  assert.equal(pourcentChargement(2500, 2500), 100);
  assert.equal(pourcentChargement(9999, 2500), 100);
  assert.ok(pourcentChargement(2499, 2500) < 100);
  assert.ok(pourcentChargement(1250, 2500) >= 70); // la moitié du temps : déjà les trois quarts
  let avant = -1;
  for (let t = 0; t <= 2500; t += 50) { const p = pourcentChargement(t, 2500); assert.ok(p >= avant); avant = p; }
  assert.equal(pourcentChargement(10, 0), 100);
});

test('ouverture : logo demandé en premier, allumage rapide avec halo, barre en bas avec le pourcentage dedans', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<link rel="preload" as="image" href="\.\/ui\/studio-cocoach-hd\.webp"/);
  assert.match(html, /animation: st-allume \.25s/);
  assert.match(html, /@keyframes st-halo/);
  assert.match(html, /<div class="ch-barre"><i><\/i><b class="ch-pourcent">0%<\/b><\/div>/);
  assert.doesNotMatch(html, /<small>Chargement…<\/small>/);
});
