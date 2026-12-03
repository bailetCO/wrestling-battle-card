// Collection classique, étape 2 (03/12/2026) : le modèle de carte « classique » (logo WBC, sans Noël).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARTES_NOEL, SERIE_NOEL } from '../src/moteur/config';
import { faceSerie } from '../src/page/carte-serie';
import { ILLUSTRATIONS_CLASSIQUE } from '../src/page/illustrations-createurs';

function tailleWebp(chemin: string): [number, number] {
  const b = readFileSync(chemin);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (type === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

const carte = (id: string) => CARTES_NOEL.find((c) => c.id === id)!;

test('classique : logo WBC, « Classic Collection », petit logo devant le numéro, et rien de Noël', () => {
  for (const niveau of ['legendaire', 'champion'] as const) {
    const h = faceSerie(carte('noel-jo'), niveau, { style: null, uid: 't', theme: 'classique' });
    assert.match(h, /class="cs-badge-wbc" src="[^"]*ui\/classique\/badge-wbc\.webp"/);
    assert.match(h, /Classic Collection/);
    assert.match(h, /ui\/classique\/serie-classique\.webp/);
    assert.match(h, /cs-classique/);
    for (const noel of ['cs-neige', 'cs-pere-noel', 'badge-pere-noel', 'Winter', 'cs-bonus', 'serie-noel', 'cs-champion-noel', ' cs-noel']) assert.ok(!h.includes(noel), `${niveau} : ${noel}`);
    assert.ok(h.includes(`createurs/jo/classique/${niveau}.webp`), `${niveau} : image classique`);
  }
  // Champion du Monde : le cadre doré habituel (choix de Corentin, 03/12/2026).
  assert.match(faceSerie(carte('noel-quentin'), 'champion', { style: null, uid: 't', theme: 'classique' }), /cs-face cs-champion cs-plein/);
});

test('classique : une carte Noël sans le thème garde exactement son habillage de Noël', () => {
  const h = faceSerie(carte('noel-jo'), 'champion', { style: null, uid: 't' });
  for (const noel of ['cs-champion-noel', 'cs-neige', 'badge-pere-noel.webp', 'Winter Collection', 'cs-bonus', 'serie-noel.webp', 'createurs/jo/noel/champion.webp']) assert.ok(h.includes(noel), noel);
  assert.ok(!h.includes('classique'));
});

test('classique : les 12 personnes ont leurs images classiques, aux bons formats', () => {
  assert.deepEqual(Object.keys(ILLUSTRATIONS_CLASSIQUE).sort(), SERIE_NOEL.map((c) => c.id).sort());
  for (const [id, s] of Object.entries(ILLUSTRATIONS_CLASSIQUE)) {
    assert.equal(s.dossier, `createurs/${id.replace('noel-', '')}/classique/`);
    const rarete = SERIE_NOEL.find((c) => c.id === id)!.rarete;
    assert.deepEqual(s.niveaux, rarete === 'legendaire' ? ['legendaire', 'champion'] : ['champion'], id);
    for (const n of s.niveaux) assert.deepEqual(tailleWebp(`public/${s.dossier}${n}.webp`), [800, 1120], `${id} ${n}`);
    assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [600, 400], id);
    assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200], id);
  }
  for (const f of ['badge-wbc', 'serie-classique']) assert.deepEqual(tailleWebp(`public/ui/classique/${f}.webp`), [256, 256], f);
});
