// Sons et vibrations (27/11/2026) : réglages gardés sur l'appareil, vibrations selon le réglage,
// son de fin joué une seule fois par combat.

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const memoire = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => memoire.get(k) ?? null,
  setItem: (k: string, v: string) => void memoire.set(k, v),
  removeItem: (k: string) => void memoire.delete(k),
};
const vibrations: number[][] = [];
Object.defineProperty(globalThis, 'navigator', { value: { vibrate: (m: number[]) => { vibrations.push(m); return true; } }, configurable: true });

const { changerReglages, jouer, reglages, sonCarte, sonFin, vibrer } = await import('../src/page/son');

beforeEach(() => { memoire.clear(); vibrations.length = 0; });

test('au départ : son, vibrations et musique activés', () => {
  assert.deepEqual(reglages(), { son: true, volume: 0.7, vibrations: true, musique: true });
});

test('réglages gardés, valeurs abîmées ignorées', () => {
  changerReglages({ son: false, volume: 0.3 });
  assert.deepEqual(reglages(), { son: false, volume: 0.3, vibrations: true, musique: true });
  memoire.set('wbc-son', JSON.stringify({ son: 'oui', volume: 5, vibrations: false, musique: 'non' }));
  assert.deepEqual(reglages(), { son: true, volume: 0.7, vibrations: false, musique: true });
  memoire.set('wbc-son', '{abîmé');
  assert.equal(reglages().son, true);
});

test('vibrations : seulement si activées', () => {
  vibrer('encaisse');
  assert.equal(vibrations.length, 1);
  changerReglages({ vibrations: false });
  vibrer('tombe');
  assert.equal(vibrations.length, 1);
});

test('carte révélée : vibration à partir d\'épique', () => {
  sonCarte('rare');
  assert.equal(vibrations.length, 0);
  sonCarte('legendaire');
  assert.equal(vibrations.length, 1);
});

test('son de fin : une seule fois par combat', () => {
  sonFin('solo-1', true, false);
  sonFin('solo-1', true, false); // écran de fin redessiné
  assert.equal(vibrations.length, 1);
  sonFin('solo-2', false, false);
  assert.equal(vibrations.length, 2);
});

test('sans haut-parleur disponible (pas de Web Audio), jouer ne plante pas', () => {
  assert.doesNotThrow(() => jouer('victoire'));
});

// Sons premium (audit du 13/12/2026, 12C) : chaque bruitage a son vrai fichier, léger.
const { REGLES } = await import('../src/moteur/config');
const { existsSync, statSync } = await import('node:fs');
const BRUITAGES = ['clic', 'action', 'marque', 'encaisse', 'bloque', 'rate', 'periode', 'alerte', 'tombe', 'victoire', 'defaite',
  'niveau', 'palier', 'booster', 'gain', 'pop', 'commune', 'rare', 'epique', 'legendaire', 'champion'];

test('sons premium : chaque bruitage du jeu a un fichier et un volume entre 0 et 1', () => {
  assert.deepEqual(Object.keys(REGLES.son.effets).sort(), [...BRUITAGES].sort());
  for (const [nom, v] of Object.entries(REGLES.son.effets)) {
    assert.ok(v > 0 && v <= 1, `${nom} : volume ${v}`);
    assert.ok(existsSync(`public/${REGLES.son.dossier}${nom}.mp3`), `public/sons/${nom}.mp3 manque`);
  }
});

test('sons premium : bruitages courts et légers (moins de 40 Ko chacun)', () => {
  for (const nom of BRUITAGES) assert.ok(statSync(`public/sons/${nom}.mp3`).size < 40_000, nom);
});

test('sons premium : rien ne se télécharge avant le premier toucher', async () => {
  const { sonDebloque } = await import('../src/page/son');
  assert.equal(sonDebloque(), false);
});

test('musique oui/non (12B) : gardée sur l’appareil, à côté du son, sans toucher aux autres réglages', () => {
  changerReglages({ musique: false });
  assert.deepEqual(reglages(), { son: true, volume: 0.7, vibrations: true, musique: false });
  assert.equal(JSON.parse(memoire.get('wbc-son')!).musique, false);
  changerReglages({ son: false });
  assert.equal(reglages().musique, false);
  changerReglages({ musique: true });
  assert.deepEqual(reglages(), { son: false, volume: 0.7, vibrations: true, musique: true });
  // Un ancien réglage (avant la musique) : la musique est activée.
  memoire.set('wbc-son', JSON.stringify({ son: true, volume: 0.5, vibrations: false }));
  assert.equal(reglages().musique, true);
});

test('fanfare de victoire : sans haut-parleur ni premier toucher, rien ne plante', async () => {
  const { fanfare } = await import('../src/page/son');
  assert.doesNotThrow(() => fanfare(0.5));
});
