// La trottinette électrique (src/moteur/trottinette.ts, chiffres : REGLES.monde.trottinette).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { basculerTrottinette, peutRouler, reglerRoulant, vitesseTrottinette, vitesseVehicule } from '../src/moteur/trottinette';
import { avancerSurIle, bordDe, decorDuLieu, intention, nouveauPersonnage } from '../src/moteur/monde';
import { solidesVille } from '../src/moteur/ville';

const T = REGLES.monde.trottinette, NY = LIEUX.newyork;

test('on ne roule que dans une ville, dehors', () => {
  assert.ok(peutRouler(NY));
  for (const id of ['ile', 'montagne', 'competition', 'club', 'boutique', 'pont-montagne']) assert.ok(!peutRouler(LIEUX[id]), `${id} : à pied`);
  assert.ok(!peutRouler(null));
});

test('le bouton : un appui pour monter, un appui pour descendre ; ailleurs on reste à pied', () => {
  assert.equal(basculerTrottinette(false, NY), true);
  assert.equal(basculerTrottinette(true, NY), false);
  assert.equal(basculerTrottinette(false, LIEUX.ile), false);
  assert.equal(basculerTrottinette(true, LIEUX.club), false);
});

test('elle va plus vite que la course, dès le petit glissement', () => {
  assert.ok(T.lente > REGLES.monde.vitesseMarche && T.rapide > REGLES.monde.vitesseCourse * 1.5);
  assert.equal(vitesseTrottinette(0), T.lente);
  assert.equal(vitesseTrottinette(1), T.rapide);
  assert.equal(vitesseTrottinette(5), T.rapide);
  assert.equal(intention(0, -300, true).vitesse, T.rapide);
  assert.equal(intention(0, -300).vitesse, REGLES.monde.vitesseCourse);
  assert.equal(intention(0, 0, true).vitesse, 0, 'sans doigt, elle s’arrête');
});

test('à pleine vitesse, même quand le téléphone rame, on ne traverse ni un mur ni l’autoroute barrée ni la côte', () => {
  const v = NY.ville!, murs = solidesVille(v), decor = decorDuLieu(NY), B = REGLES.monde.newYork.barriere;
  const rouler = (x: number, z: number, dx: number, dy: number, images: number, dt: number) => {
    let p = { ...nouveauPersonnage(), x, z };
    for (let i = 0; i < images; i++) p = avancerSurIle(p, dx, dy, dt, murs, bordDe(NY), decor, true);
    return p;
  };
  for (const dt of [1 / 60, 1 / 20, 0.1, 0.5]) {
    const nord = rouler(0, -200, 0, -300, 200, dt);
    assert.ok(nord.z > B.z, `vers le nord (image de ${dt.toFixed(2)} s) : arrêté par l’autoroute barrée`);
    const est = rouler(0, 198, 300, 0, 200, dt), ouest = rouler(0, 0, -300, 0, 200, dt);
    for (const p of [est, ouest]) assert.ok(Math.abs(p.x) < 130 && !murs.some((m) => Math.abs(p.x - m.x) < m.l / 2 && Math.abs(p.z - m.z) < m.p / 2), 'ni dans l’eau ni dans un mur');
  }
  const depart = rouler(v.depart.x, v.depart.z, 0, -300, 60, 1 / 60);
  assert.ok(v.depart.z - depart.z > T.rapide * 0.9, 'en une seconde, elle a bien roulé');
});

test('chaque véhicule a sa vitesse ; la trottinette et le quad gardent la leur ; le turbo s’applique à tous', () => {
  const T = REGLES.monde.trottinette, W = REGLES.monde.vehicules.vitesses;
  assert.deepEqual(W, { skate: [12, 20], velo: [9, 16], buggy: [10, 19], '4x4': [9, 18], pirogue: [7, 13] });
  for (const [id, [l, r]] of Object.entries(W)) {
    assert.equal(vitesseVehicule(id, 0), l); assert.equal(vitesseVehicule(id, 1), r);
    assert.equal(vitesseVehicule(id, 1, true), r * T.turbo);
  }
  assert.equal(vitesseVehicule('quad', 1), T.rapide);
  assert.equal(vitesseVehicule('trottinette', 0), T.lente);
  reglerRoulant('skate'); assert.equal(vitesseTrottinette(1), 20);
  reglerRoulant(null); assert.equal(vitesseTrottinette(1), T.rapide);
});
