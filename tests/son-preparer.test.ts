// WBC-11 (gel de départ du Tapis Libre, 22/12/2026) : le haut-parleur s'ouvre pendant « Le tapis se déroule… », plus au coup
// d'envoi. Son ouverture bloque la page (0,6 s mesurées sur le Mac) : sans personne pour toucher l'écran avant (adresse ?mesure,
// lien direct), elle tombait sur le premier son du combat, et le combat gelait au départ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const memoire = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => memoire.get(k) ?? null,
  setItem: (k: string, v: string) => void memoire.set(k, v),
  removeItem: (k: string) => void memoire.delete(k),
};
/** Un faux haut-parleur : on compte combien de fois il est créé. */
let crees = 0, relances = 0;
class FauxContexte { state = 'suspended'; constructor() { crees++; } resume() { relances++; return Promise.resolve(); } }
(globalThis as Record<string, unknown>).window = { AudioContext: FauxContexte };

const { changerReglages, preparerSon } = await import('../src/page/son');
const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('son coupé : le haut-parleur n’est pas ouvert à l’avance', () => {
  changerReglages({ son: false });
  preparerSon();
  changerReglages({ son: true, volume: 0 });
  preparerSon();
  assert.equal(crees, 0);
});

test('son allumé : ouvert une seule fois, puis réutilisé', () => {
  changerReglages({ son: true, volume: 0.7 });
  preparerSon();
  preparerSon();
  assert.equal(crees, 1);
  assert.ok(relances >= 1, 'le navigateur est prié de le relancer (il peut attendre le premier toucher)');
});

test('le Tapis Libre l’ouvre pendant son chargement, une fois l’écran dessiné', () => {
  const s = lire('src/page/tapis-libre/jeu.ts');
  assert.match(s, /requestAnimationFrame\(\(\) => setTimeout\(\(\) => \{ if \(!fini\) preparerSon\(\); \}, 0\)\);/);
  // Il s'ouvre avec l'écran de chargement, avant que le combat ne puisse partir (`ouvrir`, appelé après les prises).
  assert.ok(s.indexOf('preparerSon();') > s.indexOf('void scene.prets()'), 'juste après le lancement du chargement');
});
