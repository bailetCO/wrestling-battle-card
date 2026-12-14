// Les toits de New York (src/moteur/toits.ts, chiffres : REGLES.monde.toits ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { boutonToit, distanceFacade, ecrase, grandImmeuble, immeubleDevant, immeubleSous, pointAuPied, pointSurToit, poseEcrase } from '../src/moteur/toits';
import { LIEUX } from '../src/monde/lieux';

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
  assert.equal(t.y, grand.h);
  assert.equal(distanceFacade(grand, t), 0, 'sur le toit');
  assert.ok(Math.abs(t.z - (grand.z + grand.p / 2 - T.bord)) < 1e-9, 'du côté sud, à `bord` m du bord');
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
