// Illustrations manga des créateurs de contenu (28/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ILLUSTRATIONS_CREATEURS } from '../src/page/illustrations-createurs';
import { apparenceDe } from '../src/page/portrait';
import { defCreateur, enregistrerCreateur } from '../src/page/createurs';

function tailleWebp(chemin: string): [number, number] {
  const b = readFileSync(chemin);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (type === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

test('chaque créateur illustré a sa carte, sa présentation et son visage aux bons formats', () => {
  assert.deepEqual(Object.keys(ILLUSTRATIONS_CREATEURS).sort(), ['createur-christophe', 'createur-cocoach', 'createur-malik', 'createur-quentin', 'createur-resul', 'createur-tengiz']);
  for (const [id, s] of Object.entries(ILLUSTRATIONS_CREATEURS)) {
    assert.equal(s.dossier, `createurs/${id.replace('createur-', '')}/`);
    const vertical = tailleWebp(`public/${s.dossier}champion.webp`)[0] < tailleWebp(`public/${s.dossier}champion.webp`)[1];
    assert.deepEqual(tailleWebp(`public/${s.dossier}champion.webp`), vertical ? [1024, 1536] : [1152, 768], id);
    assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [600, 400], id);
    assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200], id);
  }
});

test('la carte d\'un créateur montre son illustration, même avec une image notée dans Firebase', () => {
  const cr = { code: 'TENGIZ', nom: 'Tengiz', nation: 'georgie', image: 'https://exemple.fr/photo.png' };
  enregistrerCreateur(cr);
  const a = apparenceDe(defCreateur(cr));
  assert.ok(a.studio);
  assert.match(a.image!, /createurs\/tengiz\/champion\.webp$/);
  assert.match(a.images!.champion!, /createurs\/tengiz\/champion\.webp$/);
  assert.match(a.vignette!, /createurs\/tengiz\/presentation-mini\.webp$/);
  assert.match(a.visage!, /createurs\/tengiz\/visage\.webp$/);
});

test('un créateur sans illustration garde son portrait dessiné', () => {
  const a = apparenceDe(defCreateur({ code: 'INCONNU', nom: 'Inconnu', nation: 'europe', image: '' }));
  assert.equal(a.studio, undefined);
  assert.equal(a.image, undefined);
});
