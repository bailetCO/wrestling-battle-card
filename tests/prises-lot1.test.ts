// Les prises relevées sur les vidéos de Corentin (combats 3D, lot 1, 16/12/2026) : chacune finit comme sur la vidéo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { ACTIONS } from '../src/moteur/clips-releves';
import { boudins } from '../src/moteur/corps-solides';
import { doigts, dureeClip, imageClip, versionsDe, VERSIONS, type Version } from '../src/moteur/clip-a-deux';

const C = REGLES.combat3d.clips, G = C.gabarit;
const PRISES = ['double-jambe', 'simple-jambe', 'ceinture-arriere', 'arrache', 'tour-de-hanche', 'bras-roule', 'sprawl'];
const GESTES = ['poussee-tirer', 'poussee-rotation', 'poussee-repousser', 'poussee-subir', 'poussee-bras', 'poussee-bas'];
/** La hauteur du milieu du buste de chacun, et l'écart entre les deux, à la fin d'une version (en tailles). */
function fin(action: string, version: Version) {
  const p = imageClip(action, version, dureeClip(action, version), 1.25)!;
  const milieu = (bs: ReturnType<typeof boudins>) => { const b = bs.find((x) => x.nom === 'buste')!; return b.a.map((x, i) => (x + b.b[i]) / 2); };
  const A = milieu(boudins(p.attaquant, 0, 0, G)), D = milieu(boudins(p.defenseur, p.ecart, Math.PI, G));
  return { A: A[1], D: D[1], ecart: Math.hypot(A[0] - D[0], A[2] - D[2]) };
}

test('toutes les prises du lot 1 sont là : sept en 4 versions, six gestes de poussée en une', () => {
  assert.deepEqual(Object.keys(ACTIONS).sort(), [...PRISES, ...GESTES].sort());
  for (const p of PRISES) assert.deepEqual([...versionsDe(p)], [...VERSIONS], p);
  for (const p of GESTES) assert.deepEqual([...versionsDe(p)], ['reussie'], p);
});

test('réussie : l’attaquant finit plus haut que l’autre, tout contre lui', () => {
  for (const p of PRISES) { const f = fin(p, 'reussie'); assert.ok(f.A > f.D + 0.03 && f.ecart < 0.6, `${p} : ${JSON.stringify(f)}`); }
});

test('écrasée et contrée : le défenseur finit plus haut que l’attaquant, tout contre lui', () => {
  for (const p of PRISES) for (const v of ['ecrasee', 'contree'] as const) { const f = fin(p, v); assert.ok(f.D > f.A + 0.03 && f.ecart < 0.6, `${p}, ${v} : ${JSON.stringify(f)}`); }
});

test('bloquée, et gestes de poussée : les deux finissent debout', () => {
  for (const [p, v] of [...PRISES.map((x) => [x, 'bloquee']), ...GESTES.map((x) => [x, 'reussie'])] as [string, Version][]) {
    const f = fin(p, v);
    assert.ok(Math.min(f.A, f.D) > 0.45, `${p}, ${v} : ${JSON.stringify(f)}`);
  }
});

test('les mains : fermées sur l’autre, à plat sur le tapis, à demi fermées en garde', () => {
  const D = C.doigts;
  assert.deepEqual(doigts('double-jambe', 'reussie', 0).attaquant, { Gauche: D.garde, Droit: D.garde });
  assert.equal(doigts('double-jambe', 'reussie', 2.5).attaquant.Gauche, D.serre);
  assert.equal(doigts('double-jambe', 'ecrasee', 3).attaquant.Gauche, D.tapis);
  for (const p of Object.keys(ACTIONS)) for (const v of versionsDe(p)) for (let t = 0; t <= dureeClip(p, v); t += 0.1)
    for (const m of Object.values(doigts(p, v, t))) for (const k of Object.values(m)) assert.ok(k >= 0 && k <= 1, `${p}, ${v}, ${t}`);
});
