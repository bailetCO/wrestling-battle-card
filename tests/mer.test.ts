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

// ---------- L'eau vivante (audit 1B, 13/12/2026) ----------
import { bordEau, longueursCote, niveauPlage, refletSoleil } from '../src/moteur/mer';
import { cielDe } from '../src/moteur/ciel';

test('eau : la frange d’écume borde la plage là où l’eau touche le sable, sans partir au large', () => {
  const E = M.eau.ecume, P = REGLES.monde.relief.plage;
  assert.ok(Math.abs(niveauPlage(0) - P.descente) < 1e-9, 'au bord de la terre, le sable est à sa hauteur');
  assert.ok(Math.abs(niveauPlage(bordEau())) < 1e-9, 'bordEau : le sable y est au niveau de la mer');
  assert.ok(niveauPlage(P.largeur + P.eau + 5) < 0, 'au large, le fond est sous l’eau');
  assert.ok(E.de < bordEau() && bordEau() < E.a, `la frange (${E.de} à ${E.a} m) passe sur la ligne d’eau (${bordEau().toFixed(2)} m)`);
  assert.ok(E.a <= P.largeur + M.vague.large + 1, 'la frange reste près de la plage');
  assert.ok(E.force > 0 && E.force <= 1 && E.motif > 0);
});

test('eau : la longueur le long de la côte grandit d’un point à l’autre et fait le tour', () => {
  assert.deepEqual(longueursCote([[0, 0], [2, 0], [2, 2], [0, 2]]), [0, 2, 4, 6, 8]);
  const l = longueursCote(TERRAINS.ile.contour);
  assert.equal(l.length, TERRAINS.ile.contour.length + 1);
  for (let i = 1; i < l.length; i++) assert.ok(l[i] >= l[i - 1]);
});

test('eau : le chemin de soleil paraît quand le soleil est bas (matin et soir), jamais à midi ni la nuit', () => {
  const S = M.eau.soleil;
  assert.equal(refletSoleil(false, 1, 1), 0, 'la nuit, c’est le chemin de lune');
  assert.equal(refletSoleil(true, 0, 1), 0, 'soleil haut : pas de chemin');
  assert.ok(Math.abs(refletSoleil(true, 1, 1) - S.force) < 1e-9);
  const jour = (h: number) => { const c = cielDe(new Date(Date.UTC(2026, 11, 13, 0, 0, 0) + (h / 4) * 40 * 60000)); return refletSoleil(c.astre === 'soleil', c.dore, c.lumiere); };
  assert.ok(jour(7) > 0.3, `le matin : ${jour(7)}`);
  assert.ok(jour(17) > 0.3, `le soir : ${jour(17)}`);
  assert.equal(jour(12), 0, 'à midi');
  assert.equal(jour(0), 0, 'à minuit');
});
