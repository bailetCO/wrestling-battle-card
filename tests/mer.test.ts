// La mer vivante : bancs de poissons, bulles et vague du rivage (src/moteur/mer.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { bancsDePoissons, bordMarche, bulle, poissonDuBanc, sourcesDeBulles, vague } from '../src/moteur/mer';
import { distanceRivage } from '../src/moteur/relief';
import { TERRAINS } from '../src/monde/terrains';

const M = REGLES.monde.mer;

test('mer : sur chaque île, des bancs de poissons dans l’eau, plus loin que là où le joueur a pied, visibles de la plage', () => {
  for (const [id, t] of Object.entries(TERRAINS)) {
    const bancs = bancsDePoissons(t);
    assert.ok(bancs.length >= 6, `${id} : ${bancs.length} bancs`);
    for (const b of bancs) {
      const d = -distanceRivage(t, b.x, b.z);
      assert.ok(d - b.rayon > bordMarche() - 0.6, `${id} : un banc là où le joueur marche (${d.toFixed(1)} m)`);
      assert.ok(d < M.largeBancs[1] + 3, `${id} : un banc trop loin pour être vu (${d.toFixed(1)} m)`);
      for (const a of bancs) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= M.ecart, `${id} : deux bancs collés`);
    }
    assert.deepEqual(bancsDePoissons(t), bancs, 'toujours au même endroit');
  }
});

test('mer : les poissons tournent en rond dans leur banc, sans à-coup, et l’un d’eux saute de temps en temps', () => {
  const b = bancsDePoissons(TERRAINS.ile)[0];
  let sauts = 0, enLAir = false;
  for (let s = 0; s < 40; s += 0.05) {
    for (let r = 0; r < b.poissons; r++) {
      const p = poissonDuBanc(b, r, s), q = poissonDuBanc(b, r, s + 0.05);
      assert.ok(Math.hypot(p.x - b.x, p.z - b.z) <= b.rayon + 1e-9, 'il reste dans son banc');
      assert.ok(Math.hypot(q.x - p.x, q.z - p.z) < 0.2, 'pas de bond');
      assert.ok(p.saut >= 0 && p.saut <= 1);
      if (r > 0) assert.equal(p.saut, 0, 'un seul sauteur par banc');
    }
    const haut = poissonDuBanc(b, 0, s).saut > 0;
    if (haut && !enLAir) sauts++;
    enLAir = haut;
  }
  assert.ok(sauts >= 3 && sauts <= 6, `${sauts} sauts en 40 s`);
});

test('mer : des bulles tout près de la plage, qui grossissent puis éclatent', () => {
  for (const [id, t] of Object.entries(TERRAINS)) {
    const sources = sourcesDeBulles(t);
    assert.ok(sources.length >= 6, `${id} : ${sources.length} sources de bulles`);
    for (const p of sources) assert.ok(distanceRivage(t, p.x, p.z) < 0, `${id} : des bulles sur la terre`);
  }
  for (let s = 0; s < 10; s += 0.1) { const b = bulle(2, s); assert.ok(b.taille >= 0 && b.taille < 1 && b.visible >= 0 && b.visible <= 1); }
  assert.ok(bulle(0, 0.1).taille !== bulle(1, 0.1).taille, 'elles ne sont pas toutes au même moment');
});

test('mer : la vague monte sur le sable puis se retire, sans jamais atteindre la terre', () => {
  const P = REGLES.monde.relief.plage, V = M.vague;
  let min = Infinity, max = -Infinity;
  for (let s = 0; s < V.periode; s += 0.05) {
    const v = vague(s);
    min = Math.min(min, v.distance); max = Math.max(max, v.distance);
    assert.ok(v.force >= 0 && v.force <= 1);
  }
  assert.ok(Math.abs(min - (P.largeur - V.surSable)) < 0.05, `elle monte jusqu’à ${min.toFixed(2)} m du bord de la terre`);
  assert.ok(min > 1, 'elle ne touche pas la terre');
  assert.ok(Math.abs(max - (P.largeur + V.large)) < 0.05);
  assert.ok(Math.abs(vague(1.3).distance - vague(1.3 + V.periode * 2).distance) < 1e-9, 'elle revient à chaque période');
});
