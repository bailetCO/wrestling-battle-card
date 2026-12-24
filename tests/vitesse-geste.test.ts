// La sensation de vitesse d'un geste du Tapis Libre (essai n° 3, Corentin, 23/12/2026) : quand elle se montre, avec quelle force, et
// qu'elle ne dépend ni du nombre d'images par seconde ni d'un corps replacé d'un coup. Éteinte, la scène est celle d'avant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { auRepos, effetSuivant, enGesteRapide, forceEtirement, lireEffetVitesse, oublierSuivi, partDeVitesse, poseAvant, suiviNeuf, suivre } from '../src/moteur/vitesse-geste';
import { tapisNeuf, type Geste, type Scene, type Sol } from '../src/moteur/tapis-libre';

const V = REGLES.combat3d.tapisLibre.vitesseGeste, N = V.points.length;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
/** Tout le corps avance à `ms` m/s pendant `s` secondes, à `ips` images par seconde (à partir de la place `x`). */
function avance(suivi: ReturnType<typeof suiviNeuf>, ms: number, s: number, ips: number, x = 0, actif = true) {
  const p = new Array<number>(N * 3).fill(0); let ok = true;
  for (let i = 0; i <= Math.round(s * ips); i++) { for (let k = 0; k < N; k++) { p[k * 3] = x + (ms * i) / ips; p[k * 3 + 1] = 1; } ok = suivre(suivi, p, 1 / ips, actif) && ok; }
  return { x: p[0], ok };
}

test('la part de l’effet : rien sous le seuil, plein à pleine vitesse, et elle monte sans à-coup', () => {
  assert.equal(partDeVitesse(0), 0); assert.equal(partDeVitesse(V.seuilMS), 0); assert.equal(partDeVitesse(V.pleinMS), 1); assert.equal(partDeVitesse(50), 1);
  let avant = 0; for (let v = V.seuilMS; v <= V.pleinMS; v += 0.05) { const p = partDeVitesse(v); assert.ok(p >= avant && p - avant < 0.08, `${v} m/s`); avant = p; }
});

test('jamais en garde, en marche ni au replacement ; seulement pendant un geste, une prise ou un retournement au sol', () => {
  const e = tapisNeuf(), geste: Geste = { id: 'double-jambe', age: 0.1, duree: 0.58, reaction: null, grande: false };
  e.phase = 'debout'; e.l[0].allure = 3; e.l[1].allure = 3;
  assert.equal(enGesteRapide(e, 0), false); assert.equal(enGesteRapide(e, 1), false);
  e.l[0].geste = geste; assert.equal(enGesteRapide(e, 0), true); assert.equal(enGesteRapide(e, 1), false, 'l’autre est toujours en garde');
  e.l[0].geste = null; e.phase = 'scene'; e.scene = {} as Scene; assert.equal(enGesteRapide(e, 0), true); assert.equal(enGesteRapide(e, 1), true);
  e.scene = null; for (const p of ['replace', 'choix', 'fin'] as const) { e.phase = p; assert.equal(enGesteRapide(e, 0), false, p); }
  e.phase = 'sol'; e.sol = { roule: 0 } as Sol; assert.equal(enGesteRapide(e, 0), false, 'au sol, sans bouger'); const passage = (type: 'ceinture' | 'basculer' | 'lever') => { e.sol!.corps = { pos: 'ventre', place: { x: 0, z: 0, cap: 0, cote: 1 }, mouv: { type, age: 0, duree: 1 } }; return enGesteRapide(e, 0); };
  assert.ok(passage('ceinture') && passage('basculer')); assert.equal(passage('lever'), false, 'il se relève');
});

test('la vitesse mesurée est la vraie, à 30, 60 ou 120 images par seconde', () => {
  const forces = [30, 60, 120].map((ips) => { const s = suiviNeuf(N); avance(s, 1.7, 0.4, ips); assert.ok(Math.abs(s.vitesses[0] - 1.7) < 0.01, `${ips} images/s : ${s.vitesses[0]}`); return [s.force, forceEtirement(s)]; });
  for (const [f, k] of forces) { assert.ok(Math.abs(f - forces[1][0]) < 0.01); assert.ok(Math.abs(k - forces[1][1]) < 0.02); assert.ok(f > 0.2 && f < 0.9); }
});

test('un corps lent ne montre rien ; un corps rapide montre tout, puis l’effet s’éteint en 0,2 s', () => {
  const lent = suiviNeuf(N); avance(lent, V.seuilMS * 0.95, 0.5, 60); assert.equal(lent.force, 0); assert.ok(forceEtirement(lent) < 1e-6);
  for (const ips of [30, 60, 120]) {
    const s = suiviNeuf(N), { x } = avance(s, 5, 0.3, ips); assert.ok(s.force > 0.99); assert.ok(forceEtirement(s) > 0.95 && forceEtirement(s) <= 1);
    avance(s, 0, 0.2, ips, x); assert.ok(s.force < 1e-6, `${ips} images/s : force ${s.force}`); assert.ok(forceEtirement(s) < 0.1);
  }
  assert.ok(V.retombeS >= 0.1 && V.retombeS <= 0.2);
});

test('hors d’un geste, l’effet s’éteint même si le corps va vite ; au repos, il n’y a plus rien à calculer', () => {
  const s = suiviNeuf(N); assert.equal(auRepos(s, false), true); assert.equal(auRepos(s, true), false);
  const { x } = avance(s, 4, 0.3, 60); assert.equal(auRepos(s, false), false, 'il finit de s’éteindre');
  avance(s, 4, 0.5, 60, x + 4 / 60, false); assert.equal(s.force, 0); assert.equal(auRepos(s, false), true);
});

test('un corps replacé d’un coup (nouveau combat) n’est pas de la vitesse ; en pause, rien ne change', () => {
  const s = suiviNeuf(N); avance(s, 0, 0.2, 60);
  const p = new Array<number>(N * 3).fill(3); assert.equal(suivre(s, p, 1 / 60, true), false); assert.equal(s.force, 0); assert.equal(forceEtirement(s), 0);
  assert.equal(suivre(s, p, 1 / 60, true), true); assert.equal(s.force, 0);
  avance(s, 5, 0.2, 60, 3); const f = s.force, k = forceEtirement(s); assert.equal(suivre(s, p, 0, true), true); assert.equal(s.force, f); assert.equal(forceEtirement(s), k);
  oublierSuivi(s); assert.equal(s.vu, false); assert.equal(s.force, 0);
});

test('l’étirement : 6 à 8 % au plus, dans le sens du mouvement, et il repasse par zéro avant de changer de sens', () => {
  assert.ok(V.etirement.max >= 0.06 && V.etirement.max <= 0.08);
  const s = suiviNeuf(N), { x } = avance(s, 4, 0.3, 60); assert.ok(s.etire[0] > 0.95); assert.ok(Math.abs(s.etire[1]) < 1e-9 && Math.abs(s.etire[2]) < 1e-9);
  let avant = s.etire[0]; const p = new Array<number>(N * 3).fill(0);
  for (let i = 1; i <= 20; i++) { for (let k = 0; k < N; k++) { p[k * 3] = x - (4 * i) / 60; p[k * 3 + 1] = 1; } suivre(s, p, 1 / 60, true); assert.ok(Math.abs(s.etire[0] - avant) < 0.7, 'pas de saut'); assert.ok(s.etire[0] <= avant + 1e-9); avant = s.etire[0]; }
  assert.ok(s.etire[0] < -0.9);
});

test('la pose d’il y a un instant : entre les deux images gardées autour, quel que soit le rythme', () => {
  const r = { jeune: 0, vieille: 0, k: 0 }, S = V.trainee.poseS;
  for (const ips of [30, 60, 120]) {
    const ages = Array.from({ length: V.trainee.images }, (_, i) => i / ips); poseAvant(ages, ages.length, r);
    assert.ok(Math.abs(ages[r.jeune] + (ages[r.vieille] - ages[r.jeune]) * r.k - S) < 1e-9, `${ips} images/s`);
  }
  poseAvant([0], 1, r); assert.deepEqual([r.jeune, r.vieille], [0, 0]);
  poseAvant([0, 0.016, 0], 2, r); assert.deepEqual(r, { jeune: 0, vieille: 1, k: 1 }, 'le geste commence : la plus ancienne gardée');
});

test('le réglage à trois positions : normal, traînée, étirement, puis normal', () => {
  assert.equal(effetSuivant(null), 'trainee'); assert.equal(effetSuivant('trainee'), 'etirement'); assert.equal(effetSuivant('etirement'), null);
  for (const m of [null, undefined, '', 'oui', '1', 'Trainee']) assert.equal(lireEffetVitesse(m), null);
  assert.equal(lireEffetVitesse('trainee'), 'trainee'); assert.equal(lireEffetVitesse('etirement'), 'etirement');
});

test('affichage seulement : aucune règle ne lit l’effet ; il ne lit ni l’adresse ni l’appareil, et « réduire les animations » le coupe', () => {
  for (const f of ['moteur/tapis-libre.ts', 'moteur/tapis-libre-mesure.ts']) assert.doesNotMatch(lire(f), /vitesse-geste|vitesseGeste/, f);
  for (const f of ['monde/vitesse-geste.ts', 'moteur/vitesse-geste.ts']) { assert.doesNotMatch(lire(f), /localStorage|location\.|Math\.random/, f); }
  assert.doesNotMatch(lire('moteur/vitesse-geste.ts'), /from 'three'|document|window/);
  assert.match(lire('monde/vitesse-geste.ts'), /if \(!effet \|\| window\.matchMedia\?\.\('\(prefers-reduced-motion: reduce\)'\)\.matches\) return null;/);
});
