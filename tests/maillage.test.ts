// Affiner un maillage (audit vague 4) : les grands triangles du dessus des îles s'enfonçaient avec le monde en boule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { affinerTriangles } from '../src/moteur/maillage';

const aire = (p: number[]) => {
  let s = 0;
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    s += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  }
  return s;
};

test('maillage : un long triangle en éclat (comme le dessus d’une île) est coupé en petits, sans trou ni recouvrement', () => {
  const max = REGLES.monde.relief.mailleSol;
  // Un triangle de 60 m sur 3 m, à plat, tourné vers le haut (z), et une coordonnée de texture qui suit x.
  const pos = [0, 0, 0, 60, 0, 0, 30, 3, 0], uv = [0, 0, 1, 0, 0.5, 0.05];
  const [p, u] = affinerTriangles([{ valeurs: pos, taille: 3 }, { valeurs: uv, taille: 2 }], max);
  assert.ok(p.valeurs.length / 9 > 20, 'bien découpé');
  assert.equal(p.valeurs.length / 3, u.valeurs.length / 2, 'une valeur de texture par sommet');
  assert.ok(Math.abs(aire(p.valeurs) - aire(pos)) < 1e-6, 'la même surface');
  for (let i = 0; i < p.valeurs.length; i += 9) {
    const s = [0, 3, 6].map((k) => p.valeurs.slice(i + k, i + k + 3));
    for (let k = 0; k < 3; k++) { const a = s[k], b = s[(k + 1) % 3]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= max + 1e-6, 'aucun côté trop long'); }
    const nz = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0]);
    assert.ok(nz > 0, 'toujours tourné vers le haut');
  }
  for (let i = 0; i < u.valeurs.length; i += 2) assert.ok(Math.abs(u.valeurs[i] - p.valeurs[(i / 2) * 3] / 60) < 1e-9, 'la texture suit la place');
  // Un petit triangle ne change pas.
  const petit = [0, 0, 0, 1, 0, 0, 0, 1, 0];
  assert.deepEqual(affinerTriangles([{ valeurs: petit, taille: 3 }], max)[0].valeurs, petit);
});

// Revue de la vague 4 (13/12/2026) : `mailleSol` réglé à 0 (ou moins) veut dire « pas de découpage », jamais une boucle sans fin.
test('affiner : un pas de 0 ou négatif rend les triangles tels quels', () => {
  const grand = [0, 0, 0, 100, 0, 0, 0, 0, 100];
  for (const max of [0, -1, Number.NaN]) assert.deepEqual(affinerTriangles([{ valeurs: grand, taille: 3 }], max)[0].valeurs, grand, String(max));
});
