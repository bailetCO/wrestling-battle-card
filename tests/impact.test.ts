// Combats 3D, lot 0, étape 3 : la sensation d'impact (src/moteur/impact.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { dureeAvecArrets, impactA, instantsForts, poussiereDu } from '../src/moteur/impact';
import { VERSIONS, dureeClip } from '../src/moteur/clip-a-deux';

const I = REGLES.combat3d.impact, A = I.arretMs / 1000, DJ = 'double-jambe';

test('avant le premier impact, rien : le clip suit le temps réel', () => {
  const i = impactA(DJ, 'reussie', 0.3);
  assert.deepEqual(i, { tClip: 0.3, fige: false, secousse: [0, 0], zoom: 0, poussiere: 0 });
});

test('à l’impact, l’image se fige arretMs, puis le clip repart avec ce retard', () => {
  const t0 = instantsForts(DJ, 'reussie')[0];
  const pendant = impactA(DJ, 'reussie', t0 + A / 2);
  assert.equal(pendant.fige, true);
  assert.ok(Math.abs(pendant.tClip - t0) < 1e-9, 'figé sur l’instant fort');
  const apres = impactA(DJ, 'reussie', t0 + A + 0.1);
  assert.equal(apres.fige, false);
  assert.ok(Math.abs(apres.tClip - (t0 + 0.1)) < 1e-9);
});

test('le temps du clip ne recule jamais et ne saute pas', () => {
  for (const v of VERSIONS) {
    let avant = 0;
    for (let t = 1 / 60; t < 3; t += 1 / 60) {
      const c = impactA(DJ, v, t).tClip;
      assert.ok(c >= avant - 1e-9 && c - avant <= 1 / 60 + 1e-9, `${v} à ${t.toFixed(3)}`);
      avant = c;
    }
  }
});

test('la secousse suit l’arrêt, reste dans ses bornes et s’éteint ; mouvements réduits : rien', () => {
  const t0 = instantsForts(DJ, 'reussie')[0];
  let max = 0;
  for (let t = t0; t < t0 + A + I.secousseMs / 1000; t += 0.005) max = Math.max(max, Math.abs(impactA(DJ, 'reussie', t).secousse[0]));
  assert.ok(max > 0 && max <= I.secoussePx);
  assert.deepEqual(impactA(DJ, 'reussie', t0 + A + I.secousseMs / 1000 + 0.01).secousse, [0, 0]);
  const calme = impactA(DJ, 'reussie', t0 + A + 0.05, true);
  assert.deepEqual(calme.secousse, [0, 0]);
  assert.equal(calme.zoom, 0);
});

test('zoom et poussière : montent puis retombent à zéro', () => {
  const t0 = instantsForts(DJ, 'contree')[0];
  const haut = impactA(DJ, 'contree', t0 + I.zoomMs / 1000 * 0.3);
  assert.ok(haut.zoom > I.zoom * 0.9 && haut.zoom <= I.zoom);
  assert.ok(impactA(DJ, 'contree', t0 + 0.01).poussiere > 0.9);
  assert.equal(impactA(DJ, 'contree', t0 + I.poussiereMs / 1000 + 0.01).zoom, 0);
});

test('chaque version de la double jambe a ses instants forts, dans le clip ; la durée réelle compte les arrêts', () => {
  for (const v of VERSIONS) {
    const ts = instantsForts(DJ, v), d = dureeClip(DJ, v);
    assert.ok(ts.length >= 1, v);
    for (const t of ts) assert.ok(t > 0 && t <= d, `${v} : ${t} hors du clip (${d})`);
    assert.ok(Math.abs(dureeAvecArrets(DJ, v, d) - (d + ts.length * A)) < 1e-9);
  }
});

test('la poussière dépend du sol : plus sur le sable que sur le tapis', () => {
  assert.ok(poussiereDu('sable').quantite > poussiereDu('tapis').quantite);
  assert.deepEqual(poussiereDu('inconnu'), poussiereDu('tapis'));
});
