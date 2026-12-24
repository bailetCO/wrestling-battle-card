// Les finitions d'une prise (WBC-ANIM, étape 2 ; Corentin, 23/12/2026 : « la simple jambe à trois finitions ») : la même prise réussie,
// montrée de trois façons. Les règles n'en savent rien ; la scène choisit, chacune à son tour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { boudins } from '../src/moteur/corps-solides';
import { dureeClip, imageClip } from '../src/moteur/clip-a-deux';
import { instantsForts } from '../src/moteur/impact';
import { bassinsCalcules, dureeScene, elanClip } from '../src/moteur/tapis-libre';
import { clipsDesFinitions, creerFinitions, finitionsDe } from '../src/moteur/finitions';

const F = REGLES.combat3d.tapisLibre.finitions, G = REGLES.combat3d.clips.gabarit, SJ = 'simple-jambe', TROIS = F.clips[SJ];
const image = (c: string, t: number) => imageClip(c, 'reussie', t, 1.25)!;
/** Les deux bassins (mètres, repère du clip) par le calcul des règles, corps penché compris : l'attaquant, puis l'autre. */
const bassins = (c: string, t: number) => bassinsCalcules(c, 'reussie', t);

test('la simple jambe réussie a trois finitions ; les autres versions et les autres prises, une seule', () => {
  assert.deepEqual(TROIS, [SJ, 'simple-jambe-tourner', 'simple-jambe-renverser']);
  assert.deepEqual(finitionsDe(SJ, 'reussie'), TROIS);
  for (const v of ['bloquee', 'contree', 'ecrasee']) assert.equal(finitionsDe(SJ, v), null, v);
  assert.equal(finitionsDe('double-jambe', 'reussie'), null);
  assert.deepEqual(clipsDesFinitions(), [...TROIS.slice(1), ...TROIS.slice(1).map((x) => `${x}-ventre`)], 'et les mêmes, à plat ventre'); assert.deepEqual(finitionsDe(`${SJ}-ventre`, 'reussie'), TROIS.map((x) => `${x}-ventre`));
});

test('chacune à son tour, une seule par scène, du début à la fin ; une revanche repart de la première', () => {
  const f = creerFinitions(), scene = (action = SJ, version = 'reussie') => { const vus = new Set<string>(); for (let age = 0; age < 5; age += 0.1) vus.add(f.clip({ action, version, age })); f.hors(); assert.equal(vus.size, 1); return [...vus][0]; };
  assert.deepEqual([scene(), scene(), scene(), scene()], [...TROIS, TROIS[0]]);
  assert.equal(scene(SJ, 'contree'), SJ); assert.equal(scene('double-jambe'), 'double-jambe');
  assert.equal(scene(), TROIS[1], 'une autre prise ne change pas le tour');
  f.recommencer(); assert.equal(scene(), TROIS[0]);
  assert.equal(creerFinitions(2).clip({ action: SJ, version: 'reussie', age: 0 }), TROIS[2], 'pour les films : commencer par une autre');
});

test('en ligne, une scène recalée d’un rien par l’autre téléphone garde sa finition ; deux scènes de suite en ont deux', () => {
  const f = creerFinitions(), s = (age: number) => f.clip({ action: SJ, version: 'reussie', age });
  assert.equal(s(0), TROIS[0]); assert.equal(s(2), TROIS[0]); assert.equal(s(1.8), TROIS[0], 'recalée de 0,2 s'); assert.equal(s(4), TROIS[0]);
  assert.equal(s(0), TROIS[1], 'la scène suivante, sans image entre les deux');
});

test('un clip pas encore chargé : la prise relevée est montrée à sa place', () => {
  const f = creerFinitions(1, () => false); assert.equal(f.clip({ action: SJ, version: 'reussie', age: 0 }), SJ);
});

test('les règles ne voient aucune différence : même durée, mêmes chocs, même début, presque les mêmes places à la fin', () => {
  const de = elanClip(SJ), fin = dureeClip(SJ, 'reussie');
  for (const c of TROIS.slice(1)) {
    assert.equal(dureeClip(c, 'reussie'), fin, c); assert.deepEqual(instantsForts(c, 'reussie'), instantsForts(SJ, 'reussie'), c);
    for (let t = 0; t <= Math.max(de, 1.2); t += 0.1) assert.deepEqual(image(c, t).attaquant.pieces.jambeGauche, image(SJ, t).attaquant.pieces.jambeGauche, `${c} à ${t.toFixed(1)} s`);
    const x = bassins(SJ, de), y = bassins(c, de); assert.deepEqual(y, x, `${c} : les bassins au départ de la scène`);
    const p = bassins(SJ, fin), q = bassins(c, fin);
    // Plus loin, il glisserait sur le tapis en se relevant (la relecture du 23/12/2026 l'a trouvé à 0,64 m).
    for (const k of [0, 1] as const) { const e = Math.hypot(p[k].x - q[k].x, p[k].z - q[k].z); assert.ok(e < 0.16, `${c} : ${k ? 'le défenseur' : "l'attaquant"} finit à ${e.toFixed(2)} m de la place des règles`); }
  }
  assert.ok(dureeScene(SJ, 'reussie') > 0);
});

test('chaque finition met l’autre sur le dos, à l’instant du choc', () => {
  for (const c of TROIS) {
    const choc = instantsForts(c, 'reussie').at(-1)!, haut = (t: number) => boudins(image(c, t).defenseur, 0, 0, G).find((b) => b.nom === 'buste')!.b[1];
    assert.ok(haut(choc + 0.1) < 0.25, `${c} : le haut du dos à ${haut(choc + 0.1).toFixed(2)} après le choc`);
    assert.ok(haut(choc - 0.7) > 0.35, `${c} : encore en l'air ou assis avant le choc`);
    assert.ok(haut(dureeClip(c, 'reussie')) < 0.2, `${c} : le dos au tapis à la fin`);
  }
});

test('la scène ne montre les finitions qu’avec l’option, et les règles n’y touchent jamais', () => {
  const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
  assert.match(lire('monde/scene-tapis-libre.ts'), /finitions = o\.couches \? creerFinitions\(/);
  for (const f of ['moteur/tapis-libre.ts', 'moteur/tapis-libre-ia.ts']) assert.doesNotMatch(lire(f), /finition/i, f);
});
