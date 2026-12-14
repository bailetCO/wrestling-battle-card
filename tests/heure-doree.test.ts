// L'heure dorée (audit 1C, 13/12/2026) : teintes du matin et du soir, brume au loin (src/moteur/heure-doree.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { brumeDe, estMatin, teintesDorees } from '../src/moteur/heure-doree';
import { teinteCiel } from '../src/moteur/ciel-vivant';
import { forceDome } from '../src/moteur/nuit';

const rvb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

test('heure dorée : le matin avant midi, le soir après', () => {
  assert.equal(estMatin(6.5), true);
  assert.equal(estMatin(17), false);
  assert.deepEqual(teintesDorees(7), REGLES.monde.ciel.heureDoree.matin);
  assert.deepEqual(teintesDorees(17), REGLES.monde.ciel.heureDoree.soir);
});

test('heure dorée : le soleil du soir est plus orange que celui du matin, et tous deux sont chauds', () => {
  const m = rvb(teintesDorees(7).astre), s = rvb(teintesDorees(17).astre);
  for (const c of [m, s]) assert.ok(c[0] > c[1] && c[1] > c[2], `une lumière chaude : ${c}`);
  assert.ok(s[0] - s[2] > m[0] - m[2], 'le soir tire plus vers l’orange');
  assert.ok(m[1] > s[1], 'le matin est plus jaune');
});

test('heure dorée : le ciel du matin est plus pâle que celui du soir, le soir garde un haut de ciel bleu', () => {
  const somme = (t: number[]) => t[0] + t[1] + t[2];
  assert.ok(somme(teinteCiel('clair', 1, 1, true)) > somme(teinteCiel('clair', 1, 1, false)), 'horizon du matin plus pâle');
  const zs = teinteCiel('zenith', 1, 1, false);
  assert.ok(zs[2] > zs[0], `le haut du ciel du soir reste bleu : ${zs}`);
  const ns = teinteCiel('nuage', 1, 1, false);
  assert.ok(ns[0] > ns[2], 'nuages roses le soir');
  assert.deepEqual(teinteCiel('zenith', 1, 0, true), teinteCiel('zenith', 1, 0, false), 'en plein jour, matin ou soir, le même ciel');
});

test('heure dorée : plus lumineuse que sombre (la lumière du ciel gagne en force)', () => {
  assert.ok(forceDome(1, 1) > forceDome(1, 0));
});

test('brume : plus proche aux heures dorées, toujours devant le loin', () => {
  const B = REGLES.monde.ciel.heureDoree.brume;
  // À un millionième près : les chiffres de config.ts peuvent avoir des virgules (6,4 donne 6,3999…).
  const pres = (a: { proche: number; loin: number }, b: { proche: number; loin: number }, nom: string) =>
    assert.ok(Math.abs(a.proche - b.proche) < 1e-6 && Math.abs(a.loin - b.loin) < 1e-6, `${nom} : ${JSON.stringify(a)}`);
  pres(brumeDe(1, 0), B.jour, 'jour');
  pres(brumeDe(0, 0), B.nuit, 'nuit');
  pres(brumeDe(1, 1), B.dore, 'heure dorée');
  assert.ok(brumeDe(1, 1).proche < brumeDe(1, 0).proche && brumeDe(1, 1).loin < brumeDe(1, 0).loin, 'plus de brume à l’heure dorée');
  for (let l = 0; l <= 1; l += 0.25) for (let d = 0; d <= 1; d += 0.25) {
    const b = brumeDe(l, d);
    assert.ok(b.proche >= 0 && b.loin > b.proche + 40, `brume légère : ${JSON.stringify(b)}`);
  }
  assert.ok(B.horizon >= 0 && B.horizon <= 1);
});
