// La pirogue sur l'eau (src/moteur/pirogue.ts, chiffres : REGLES.monde.pirogue ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { bordDe, collisionner } from '../src/moteur/monde';
import { centreTerrain, distanceRivage, rivageProche, type Terrain } from '../src/moteur/relief';
import { aDeLEau, bordEnMer, peutDebarquer, peutEmbarquer, rayonEnPirogue, tenirEnMer } from '../src/moteur/pirogue';
import { LIEUX } from '../src/monde/lieux';
import { chuteGlobe } from '../src/moteur/camera-suivi';

const P = REGLES.monde.pirogue;
const ile = LIEUX.ile.terrain as Terrain, ny = LIEUX.newyork.terrain as Terrain;
/** Un point à `d` mètres du rivage (positif : sur la terre ; négatif : dans l'eau), en face du premier point du contour. */
function aDistance(t: Terrain, d: number) {
  const [x0, z0] = t.contour[0], [x1, z1] = t.contour[1];
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, r = rivageProche(t, mx, mz);
  let nx = -(z1 - z0), nz = x1 - x0; const n = Math.hypot(nx, nz); nx /= n; nz /= n;
  if (distanceRivage(t, r.x + nx, r.z + nz) > 0) { nx = -nx; nz = -nz; } // (nx, nz) : vers le large
  return { x: r.x - nx * d, z: r.z - nz * d };
}

test('la pirogue ne va que là où il y a de l’eau : les îles et New York, pas une salle', () => {
  assert.ok(aDeLEau(bordDe(LIEUX.ile)));
  assert.ok(aDeLEau(bordDe(LIEUX.newyork)));
  const salle = Object.values(LIEUX).find((l) => l.limite);
  assert.ok(salle && !aDeLEau(bordDe(salle)));
});

test('on la met à l’eau seulement près du rivage', () => {
  assert.ok(peutEmbarquer(ile, aDistance(ile, P.embarquer - 1)));
  assert.ok(peutEmbarquer(ile, aDistance(ile, -3)), 'déjà les pieds dans l’eau');
  assert.ok(!peutEmbarquer(ile, centreTerrain(ile)), 'au milieu de l’île : non');
});

test('sur l’eau, elle reste entre le bord de l’eau et le large (60 m)', () => {
  const loin = tenirEnMer(ile, aDistance(ile, -(P.large + 40)));
  assert.ok(Math.abs(distanceRivage(ile, loin.x, loin.z) + P.large) < 0.5, 'ramenée à 60 m');
  const terre = tenirEnMer(ile, aDistance(ile, 3));
  assert.ok(distanceRivage(ile, terre.x, terre.z) <= -P.eau + 0.01, 'jamais sur la terre');
  const mer = aDistance(ile, -30);
  assert.deepEqual(tenirEnMer(ile, mer), mer, 'au large, entre les deux : elle va où elle veut');
});

test('à pied, le joueur reste au bord ; en pirogue, il va au large (collisionner)', () => {
  const large = aDistance(ile, -40);
  const aPied = collisionner(large, [], bordDe(LIEUX.ile));
  assert.ok(distanceRivage(ile, aPied.x, aPied.z) > -5, 'à pied : ramené à la plage');
  const enPirogue = collisionner(large, [], bordEnMer(bordDe(LIEUX.ile), 'ile'));
  assert.ok(Math.abs(distanceRivage(ile, enPirogue.x, enPirogue.z) + 40) < 0.5, 'en pirogue : il reste au large');
});

test('on ne descend de la pirogue qu’au bord, jamais au milieu de l’eau', () => {
  assert.ok(peutDebarquer(ile, aDistance(ile, -(P.debarquer - 1))));
  assert.ok(!peutDebarquer(ile, aDistance(ile, -30)));
});

test('à New York : l’Hudson, l’East River et la baie, mais pas plus au nord que la barrière', () => {
  const hudson = { x: -120, z: 0 }; // à l'ouest de Manhattan
  assert.ok(distanceRivage(ny, hudson.x, hudson.z) < -P.eau);
  const p = collisionner(hudson, [], bordEnMer(bordDe(LIEUX.newyork), 'newyork'));
  assert.ok(Math.hypot(p.x - hudson.x, p.z - hudson.z) < 0.01, 'sur l’Hudson, il navigue');
  const nord = collisionner({ x: -100, z: -280 }, [], bordEnMer(bordDe(LIEUX.newyork), 'newyork'));
  assert.ok(nord.z >= P.nord.newyork - 0.01, 'pas au-delà de la barrière du nord');
});

test('en pirogue, le monde en boule s’aplatit : l’île reste visible du large', () => {
  const planete = REGLES.monde.globe.rayons.planete; // la « petite planète », le réglage par défaut
  assert.ok(chuteGlobe(P.large, planete) > 20, 'avec la petite planète, l’île passe sous l’horizon');
  assert.ok(chuteGlobe(P.large, rayonEnPirogue(planete)) < 2, 'en pirogue, elle reste au-dessus');
  assert.equal(rayonEnPirogue(0), 0, 'un monde plat reste plat');
  assert.equal(rayonEnPirogue(5000), 5000, 'un monde presque plat ne change pas');
});

// Les lacs de Central Park et la caméra sur l'eau (Corentin, 14/12/2026).
test('les lacs de Central Park : on y met la pirogue depuis la rive, elle reste dedans, on descend au bord', async () => {
  const { lacsDuLieu, lacProche, tenirDansLac, peutDebarquerLac, poseSurRive } = await import('../src/moteur/pirogue');
  const lacs = lacsDuLieu('newyork'), L = REGLES.monde.pirogue.lacs;
  assert.equal(lacs.length, 3);
  assert.deepEqual(lacsDuLieu('ile'), [], 'pas de lac sur les îles');
  const res = lacs.find((l) => l.nom === 'Le Réservoir')!;
  assert.equal(lacProche(lacs, { x: res.x + res.r + 2, z: res.z })?.nom, 'Le Réservoir', 'depuis la rive');
  assert.equal(lacProche(lacs, { x: res.x + res.r + 20, z: res.z }), null, 'trop loin');
  const dedans = tenirDansLac(res, { x: res.x + res.r + 2, z: res.z });
  assert.ok(Math.abs(Math.hypot(dedans.x - res.x, dedans.z - res.z) - (res.r - L.bord)) < 1e-9, 'posé dans l’eau, à distance de la rive');
  assert.deepEqual(tenirDansLac(res, { x: res.x, z: res.z }), { x: res.x, z: res.z }, 'au milieu, rien ne change');
  assert.equal(peutDebarquerLac(res, { x: res.x, z: res.z }), false, 'pas au milieu du lac');
  assert.equal(peutDebarquerLac(res, dedans), true, 'au bord, oui');
  const pied = poseSurRive(res, dedans);
  assert.ok(Math.hypot(pied.x - res.x, pied.z - res.z) > res.r, 'il descend sur la rive, hors de l’eau');
});

test('sur l’eau, la caméra se penche moins et reste plus près', async () => {
  const { cameraEnPirogue } = await import('../src/moteur/pirogue');
  const C = REGLES.monde.pirogue.camera;
  assert.deepEqual(cameraEnPirogue(0.42, 0.5), { tangage: C.tangage, zoom: C.zoom });
  assert.deepEqual(cameraEnPirogue(0.1, 1.2), { tangage: 0.1, zoom: 1.2 }, 'déjà à plat et près : rien ne change');
});
