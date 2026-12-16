// Les toits de New York (src/moteur/toits.ts, chiffres : REGLES.monde.toits ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { boutonToit, distanceFacade, ecrase, grandImmeuble, immeubleDevant, immeubleSous, pointAuPied, pointSurToit, poseEcrase } from '../src/moteur/toits';
import { LIEUX } from '../src/monde/lieux';
import { objetsToitsVille, retraitDe, solidesVille } from '../src/moteur/ville';
import { collisionner } from '../src/moteur/monde';
import { bloquants } from '../src/moteur/saut';

const T = REGLES.monde.toits;
const immeubles = LIEUX.newyork.ville!.immeubles;
const grand = immeubles.find((b) => b.h >= 30)!;
const petit = { x: 0, z: 0, l: 10, p: 10, h: 12 };
const devantSud = (b: { x: number; z: number; p: number }) => ({ x: b.x, z: b.z + b.p / 2 + 1 });

test('New York a beaucoup de grands immeubles (18 m et plus) : chacun a son ascenseur', () => {
  assert.ok(immeubles.filter(grandImmeuble).length > 20);
  assert.ok(!grandImmeuble(petit), 'un immeuble de 12 m : pas d’ascenseur');
});

test('le bouton « Toit » : devant la façade d’un grand immeuble, à pied, au sol', () => {
  const p = devantSud(grand);
  const b = immeubleDevant([grand], p);
  assert.equal(b, grand);
  assert.equal(boutonToit([grand], p, 'sol', 0), 'monter');
  assert.equal(immeubleDevant([grand], { x: grand.x, z: grand.z + grand.p / 2 + T.portee + 2 }), null, 'trop loin de la façade');
  assert.equal(immeubleDevant([petit], devantSud(petit)), null, 'trop bas');
  assert.equal(boutonToit([grand], p, 'air', 1), null, 'en plein saut : non');
});

test('l’ascenseur pose le joueur sur le toit, du côté où il était, à distance du bord', () => {
  const t = pointSurToit(grand, devantSud(grand));
  const r = retraitDe(grand)!;
  assert.equal(t.y, grand.h);
  assert.equal(distanceFacade(grand, t), 0, 'sur le toit');
  assert.ok(t.z > r.z + r.p / 2 && t.z < grand.z + grand.p / 2, 'du côté sud, entre l’étage en retrait et le bord');
});

test('sur le toit : le bouton « Ascenseur » ; il redescend au pied, du côté où il se tient', () => {
  const t = pointSurToit(grand, devantSud(grand));
  assert.equal(immeubleSous([grand], t, grand.h), grand);
  assert.equal(boutonToit([grand], t, 'perche', grand.h), 'descendre');
  const pied = pointAuPied(grand, t);
  assert.ok(Math.abs(distanceFacade(grand, pied) - T.recul) < 1e-9, 'sur le trottoir, devant la façade');
  assert.ok(pied.z > grand.z, 'du côté sud');
});

test('sans parachute ouvert, une chute de haut l’écrase ; avec le parachute ouvert, non', () => {
  assert.ok(ecrase(T.chute.hauteur + 10, false));
  assert.ok(!ecrase(T.chute.hauteur + 10, true), 'parachute ouvert');
  assert.ok(!ecrase(1, false), 'un petit saut ne fait pas mal');
});

test('écrasé : il reste allongé, puis se relève', () => {
  assert.equal(poseEcrase(0), 1);
  assert.equal(poseEcrase(T.chute.dureeMs - T.chute.releve - 1), 1);
  assert.ok(poseEcrase(T.chute.dureeMs - T.chute.releve / 2) > 0 && poseEcrase(T.chute.dureeMs - T.chute.releve / 2) < 1, 'il se relève');
  assert.equal(poseEcrase(T.chute.dureeMs), 0, 'debout');
});

test('l’étage en retrait sur le toit est solide : on en fait le tour, et l’ascenseur pose à côté de lui', () => {
  const v = LIEUX.newyork.ville!;
  for (const b of v.immeubles.filter(grandImmeuble)) {
    const r = retraitDe(b)!;
    assert.ok(r, 'un grand immeuble a son étage en retrait');
    const t = pointSurToit(b, devantSud(b));
    if (t.y === r.h) { // un immeuble étroit : sur le dessus de l'étage en retrait, et l'ascenseur y est
      assert.ok(b.nom, `seuls les gratte-ciel étroits (${b.x}, ${b.z})`);
      assert.equal(immeubleSous([b], t, t.y), b);
      continue;
    }
    const dedans = Math.abs(t.x - r.x) < r.l / 2 + REGLES.monde.rayonPerso && Math.abs(t.z - r.z) < r.p / 2 + REGLES.monde.rayonPerso;
    assert.ok(!dedans, `l’ascenseur ne pose pas le joueur dans l’étage en retrait (${b.x}, ${b.z})`);
  }
  // Perché sur le toit, il veut marcher au centre de l'étage en retrait : il en est repoussé.
  const b = grand, r = retraitDe(b)!;
  const murs = bloquants(b.h, solidesVille(v), []).batiments;
  const p = collisionner({ x: r.x, z: r.z + r.p / 2 - 0.2 }, murs, null);
  assert.ok(Math.abs(p.z - r.z) >= r.p / 2, 'repoussé hors de l’étage en retrait');
});

test('les réservoirs et cabanons des toits sont solides, et l’ascenseur ne pose jamais le joueur dedans', () => {
  const v = LIEUX.newyork.ville!, objets = objetsToitsVille(v);
  assert.ok(objets.some((o) => o.rond), 'il y a des réservoirs ronds');
  assert.ok(objets.every((o) => o.h > 0));
  const r = REGLES.monde.rayonPerso;
  for (const b of v.immeubles.filter(grandImmeuble)) for (const cote of [-1, 1]) {
    const t = pointSurToit(b, { x: b.x + cote * (b.l / 2 + 1), z: b.z }, objets);
    for (const o of objets) {
      const dedans = o.rond ? Math.hypot(t.x - o.x, t.z - o.z) < o.l / 2 + r : Math.abs(t.x - o.x) < o.l / 2 + r && Math.abs(t.z - o.z) < o.p / 2 + r;
      assert.ok(!dedans || o.h < t.y, `pas dans ${o.id} (immeuble ${b.x}, ${b.z})`);
    }
  }
});
