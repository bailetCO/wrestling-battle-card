// Combats 3D, lot 0, étape 3 : la sensation d'impact (src/moteur/impact.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { dureeAvecArrets, horloge, impactA, instantsForts, largeurVue, poussiereDu, ralentis } from '../src/moteur/impact';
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
    const lent = ralentis(DJ, v).reduce((t, [de, a, k]) => t + (Math.min(a, d) - de) * (1 / k - 1), 0);
    assert.ok(Math.abs(dureeAvecArrets(DJ, v, d) - (d + ts.length * A + lent)) < 1e-9);
    // L'horloge arrive bien à la fin du clip à la fin de la durée réelle.
    assert.ok(Math.abs(horloge(DJ, v, dureeAvecArrets(DJ, v, d)).tClip - d) < 1e-6, `${v} : fin`);
  }
});

test('la poussière dépend du sol : plus sur le sable que sur le tapis', () => {
  assert.ok(poussiereDu('sable').quantite > poussiereDu('tapis').quantite);
  assert.deepEqual(poussiereDu('inconnu'), poussiereDu('tapis'));
});

test('contrée : l’attaque ralentit de moitié pendant qu’il le fait passer par-dessus lui, puis repart à vitesse normale', () => {
  const [[de, a, v]] = ralentis(DJ, 'contree');
  assert.equal(v, 0.5);
  const A = I.arretMs / 1000, r0 = de + A; // le début du ralenti, en temps réel (après l'arrêt de la saisie)
  const c1 = horloge(DJ, 'contree', r0 + 0.1).tClip, c2 = horloge(DJ, 'contree', r0 + 0.3).tClip;
  assert.ok(Math.abs((c2 - c1) - 0.1) < 1e-9, 'deux fois moins vite');
  const rFin = r0 + (a - de) / v;
  assert.ok(Math.abs(horloge(DJ, 'contree', rFin + 0.05).tClip - (a + 0.05)) < 1e-9, 'puis vitesse normale');
  assert.equal(horloge(DJ, 'reussie', 0.5).tClip, 0.5, 'la réussie n’a pas de ralenti');
  assert.ok(Math.abs(dureeAvecArrets(DJ, 'contree', 5) - (5 + 2 * A + (a - de))) < 1e-9);
});

test('la vue s’élargit en douceur pendant la roue de la simple jambe contrée, jamais ailleurs', () => {
  assert.equal(largeurVue('simple-jambe', 'contree', 3.2), 1);
  assert.equal(largeurVue('simple-jambe', 'contree', 3.9), 1.25);
  assert.equal(largeurVue('simple-jambe', 'contree', 4.7), 1);
  for (let t = 3; t < 5; t += 1 / 30) assert.ok(Math.abs(largeurVue('simple-jambe', 'contree', t + 1 / 30) - largeurVue('simple-jambe', 'contree', t)) < 0.04, `à-coup à ${t.toFixed(2)} s`);
  for (const v of VERSIONS) assert.equal(largeurVue(DJ, v, 2), 1);
});
