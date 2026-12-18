// Les pieds à plat et les chutes des clips à deux (src/moteur/appuis.ts ; Corentin, 15/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { ACTIONS } from '../src/moteur/clips-releves';
import { chutes, hauteurChute, rebond, secousse } from '../src/moteur/appuis';
import { boudins } from '../src/moteur/corps-solides';
import { dureeClip, imageClip, versionsDe } from '../src/moteur/clip-a-deux';

const C = REGLES.combat3d.clips, G = C.gabarit;

test('un pied qui porte est à plat ou sur la pointe, jamais sur le talon', () => {
  for (const prise of Object.keys(ACTIONS)) for (const v of versionsDe(prise)) for (let t = 0; t <= dureeClip(prise, v); t += 0.1) {
    const p = imageClip(prise, v, t, 1.25)!;
    for (const q of [p.attaquant, p.defenseur]) {
      const B = boudins(q, 0, 0, G);
      for (const c of ['Gauche', 'Droit']) {
        const tibia = B.find((b) => b.nom === 'tibia' + c)!, pied = B.find((b) => b.nom === 'pied' + c)!;
        const droit = (tibia.a[1] - tibia.b[1]) / Math.hypot(...tibia.a.map((x, i) => x - tibia.b[i])), bas = Math.min(pied.a[1], pied.b[1]) - pied.r;
        if (droit > 0.75 && bas < 0.01) assert.ok(pied.b[1] < pied.a[1] + 0.012, `${prise}, ${v} à ${t.toFixed(1)} s : pied ${c} sur le talon (${(pied.b[1] - pied.a[1]).toFixed(3)})`);
      }
    }
  }
});

test('une chute accélère jusqu’au tapis, puis rebondit un peu et se calme', () => {
  const ts = [0, 1, 1.5, 2], cs = [{ y: 0.6 }, { y: 0.9 }, {}, {}], L = chutes(ts, cs, () => 0.1);
  assert.deepEqual(L, [{ de: 1, a: 1.5, y0: 0.9, y1: 0.1 }]);
  assert.equal(hauteurChute(L, 0.5), null);
  const h = [1, 1.25, 1.5].map((t) => hauteurChute(L, t)!);
  assert.ok(Math.abs(h[0] - 0.9) < 1e-9 && Math.abs(h[2] - 0.1) < 1e-9);
  assert.ok(h[0] - h[1] < (h[1] - h[2]) / 2, 'plus vite à la fin');
  assert.ok(rebond(L, 1.6) > 0.01 && rebond(L, 1.6) <= C.physique.rebondMax && rebond(L, 1.9) === 0);
  assert.ok(Math.abs(secousse(L, 1.58)) > 0.02 && Math.abs(secousse(L, 3)) < 1e-9);
});

test('posé doucement (pas de hauteur écrite, ou une toute petite) : ni chute ni rebond', () => {
  assert.deepEqual(chutes([0, 1], [{}, {}], () => 0.5), []);
  assert.deepEqual(chutes([0, 1], [{ y: 0.55 }, {}], () => 0.5), []);
});
