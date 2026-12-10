import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { cielDe } from '../src/moteur/ciel';
import { azimutAstre, bandeCiel, eclatEtoiles, elevationCiel, etoile, horizonGlobe, mouette, mouettesVisibles, nuage, placeAstre, teinteCiel } from '../src/moteur/ciel-vivant';

const V = REGLES.monde.ciel.vivant, G = REGLES.monde.globe.rayons, S = REGLES.monde.camera.suivi3e;
const proche = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('Ciel vivant : sur un monde plat l’horizon est à l’horizontale ; plus la boule est petite, plus il descend', () => {
  assert.equal(horizonGlobe(11, 15, 0), 0);
  const planete = horizonGlobe(11, 15, G.planete), globe = horizonGlobe(11, 15, G.globe), leger = horizonGlobe(11, 15, G.leger);
  assert.ok(planete > globe && globe > leger && leger > 0);
  assert.ok(horizonGlobe(20, 15, G.planete) > planete, 'de plus haut, on voit l’horizon plus bas');
  // La ligne de visée de l'horizon frôle la boule sans la couper : tous les points du sol sont dessous.
  for (let x = 0; x < 200; x += 0.5) assert.ok(Math.atan2(-(x * x) / (2 * G.planete) - 11, x + 15) <= -planete + 1e-9);
});

test('Ciel vivant : la bande de ciel est ce qu’on voit au-dessus de l’horizon avec la caméra de départ', () => {
  const planete = bandeCiel(G.planete), leger = bandeCiel(G.leger);
  assert.ok(planete > 0.25 && planete < 0.5, `petite planète : ${planete} rad de ciel`);
  assert.ok(leger < planete && leger >= V.bandeMin);
  assert.equal(bandeCiel(0), V.bandeMin, 'monde plat : la bande minimale');
  // En bas de la bande : l'horizon de la boule ; tout le ciel est au-dessus.
  proche(elevationCiel(0, 0.4, planete), -0.4);
  assert.ok(elevationCiel(1, 0.4, planete) > elevationCiel(0.5, 0.4, planete));
  // Le haut de la bande reste dans l'écran : sous le bord haut, avec la caméra de départ.
  const recul = S.distance * Math.cos(S.tangage), hauteur = S.hauteur + S.distance * Math.sin(S.tangage) * S.monte, demi = (REGLES.monde.camera.champ * Math.PI) / 360;
  const hautEcran = Math.atan2(-hauteur, recul) + Math.atan((1 - 2 * S.piedsEcran) * Math.tan(demi)) + demi;
  assert.ok(elevationCiel(1, horizonGlobe(hauteur, recul, G.planete), planete) <= hautEcran + 1e-9);
});

test('Ciel vivant : le soleil et la lune sont du côté d’où vient la lumière, bas à l’horizon et hauts à midi', () => {
  assert.equal(placeAstre(0), V.astre.bas); assert.equal(placeAstre(-20), V.astre.bas);
  proche(placeAstre(90), V.astre.haut);
  assert.ok(placeAstre(30) > placeAstre(10) && placeAstre(60) > placeAstre(30));
  assert.ok(V.astre.bas > 0 && V.astre.haut < 1, 'toujours dans la bande visible');
  // Le matin, le soleil est à l'est (+x) : son azimut pointe vers l'est, et les ombres partent vers l'ouest.
  const matin = cielDe(new Date(2026, 5, 21, 1, 20, 0)); // 8 h du jeu
  assert.equal(matin.astre, 'soleil');
  assert.ok(Math.sin(azimutAstre(matin.vers)) > 0.5, 'le soleil du matin est à l’est');
  proche(Math.sin(azimutAstre(matin.vers)) * Math.hypot(matin.vers.x, matin.vers.z), matin.vers.x, 1e-9);
  proche(Math.cos(azimutAstre(matin.vers)) * Math.hypot(matin.vers.x, matin.vers.z), matin.vers.z, 1e-9);
  // La nuit : la lune éclaire, à l'opposé du soleil.
  const nuit = cielDe(new Date(2026, 5, 21, 0, 0, 0));
  assert.equal(nuit.astre, 'lune');
});

test('Ciel vivant : les nuages dérivent lentement, chacun à sa place, et reviennent à l’identique', () => {
  const N = V.nuages;
  for (let r = 0; r < N.nombre; r++) {
    const a = nuage(r, 0), b = nuage(r, 10);
    assert.deepEqual(nuage(r, 0), a, 'même instant, même nuage');
    assert.ok(a.place >= N.bas && a.place <= N.haut && a.taille >= N.taille[0] && a.taille <= N.taille[1]);
    assert.ok(Number.isInteger(a.forme) && a.forme >= 0 && a.forme < N.formes);
    assert.equal(b.place, a.place); assert.equal(b.taille, a.taille);
    const pas = (b.azimut - a.azimut + Math.PI * 2) % (Math.PI * 2);
    assert.ok(pas > 0 && pas <= 10 * N.vitesse + 1e-9, `dérive lente : ${pas} rad en 10 s`);
  }
  assert.ok(new Set(Array.from({ length: N.nombre }, (_, r) => nuage(r, 0).azimut.toFixed(2))).size > N.nombre / 2, 'répartis autour du monde');
});

test('Ciel vivant : les mouettes tournent en rond au loin, battent des ailes et dorment la nuit', () => {
  const M = V.mouettes;
  for (let r = 0; r < M.nombre; r++) {
    let aMin = Infinity, aMax = -Infinity, ailes = new Set<number>();
    for (let s = 0; s < M.periode * 1.3; s += 0.1) {
      const o = mouette(r, s), centre = M.azimut + s * M.derive;
      aMin = Math.min(aMin, o.azimut - centre); aMax = Math.max(aMax, o.azimut - centre);
      assert.ok(Math.abs(o.azimut - centre) <= M.rayon + 1e-9, 'elle reste près du centre de la ronde');
      assert.ok(o.place > 0 && o.place < 1, `dans la bande de ciel : ${o.place}`);
      assert.ok(o.aile >= -1 && o.aile <= 1);
      ailes.add(Math.sign(o.aile));
    }
    assert.ok(aMax - aMin > M.rayon * 0.9, 'elle fait bien le tour');
    assert.ok(ailes.has(1) && ailes.has(-1), 'ses ailes montent et descendent');
  }
  assert.equal(mouettesVisibles(1), true); assert.equal(mouettesVisibles(0), false);
});

test('Ciel vivant : les étoiles ne se voient que la nuit, et scintillent par groupes', () => {
  const E = V.etoiles;
  assert.equal(eclatEtoiles(0, 5, 1), 0, 'en plein jour : aucune');
  assert.equal(eclatEtoiles(0, 5, E.jusqua), 0);
  assert.ok(eclatEtoiles(0, 5, 0) >= E.eclatMin, 'la nuit : jamais éteintes');
  const eclats = Array.from({ length: 40 }, (_, k) => eclatEtoiles(1, k * 0.2, 0));
  assert.ok(Math.max(...eclats) - Math.min(...eclats) > 0.3 && Math.max(...eclats) <= 1, 'elles scintillent');
  const groupes = new Set<number>();
  for (let r = 0; r < E.nombre; r++) { const e = etoile(r); groupes.add(e.groupe); assert.ok(e.place > 0 && e.place <= 1 && e.azimut >= 0 && e.azimut < Math.PI * 2); }
  assert.equal(groupes.size, E.groupes);
});

test('Ciel vivant : le haut du ciel est plus foncé que l’horizon clair, le jour comme la nuit', () => {
  const clarte = (t: [number, number, number]) => t[0] + t[1] + t[2];
  for (const [l, d] of [[1, 0], [0, 0], [0.6, 0.6]] as const) assert.ok(clarte(teinteCiel('clair', l, d)) > clarte(teinteCiel('zenith', l, d)));
  assert.deepEqual(teinteCiel('nuage', 1, 0), [1, 1, 1], 'nuages blancs en plein jour');
  assert.ok(clarte(teinteCiel('nuage', 0, 0)) < 1.5, 'sombres la nuit');
  const soir = teinteCiel('nuage', 0.7, 1);
  assert.ok(soir[0] > soir[2], 'rosés au soleil couchant');
});
