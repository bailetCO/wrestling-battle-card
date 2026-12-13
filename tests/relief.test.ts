// Le relief des îles : forme, collines où l'on marche, sommets à contourner (src/moteur/relief.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { TERRAINS } from '../src/monde/terrains';
import { arrondir, contournerSommets, dansSommet, distanceRivage, hauteurMarche, hauteurSol, limitePlage, pentePlage, resterSurTerrain, surTerre, tenirSurTerrain, type Bosse, type Terrain } from '../src/moteur/relief';

const R = REGLES.monde.relief;
// Une île carrée toute simple : 40 de côté, une colline à l'ouest, un sommet à l'est.
const carre: Terrain = {
  contour: [[-20, -20], [20, -20], [20, 20], [-20, 20]],
  reliefs: [{ type: 'colline', nom: 'Colline', x: -10, z: 0, rx: 6, rz: 4 }, { type: 'sommet', nom: 'Sommet', x: 10, z: 0, rx: 7, rz: 6 }, { type: 'sommet', nom: 'Petit sommet', x: 0, z: 14, rx: 3, rz: 3 }],
};

// Les maquettes validées par Corentin (outils/maquette-iles/iles.json).
interface Maquette { id: string; nom: string; contour: [number, number][]; reliefs: [Bosse['type'], string, number, number, number, number][]; elements: [string, string, number, number][] }
const maquettes = (JSON.parse(readFileSync('outils/maquette-iles/iles.json', 'utf8')) as { iles: Maquette[] }).iles;
const terrainDe = (m: Maquette): Terrain => ({ contour: m.contour, reliefs: m.reliefs.map(([type, nom, x, z, rx, rz]) => ({ type, nom, x, z, rx, rz })) });

test('sol : plat hors des bosses, et sans terrain', () => {
  assert.equal(hauteurSol(carre, 0, -15), 0);
  assert.equal(hauteurSol(null, 3, 3), 0);
});

test('sol : une colline monte jusqu’à sa hauteur au centre, un sommet bien plus haut', () => {
  assert.equal(hauteurSol(carre, -10, 0), R.colline);
  assert.equal(hauteurSol(carre, 10, 0), R.sommet);
  assert.ok(R.sommet > R.colline * 2);
  assert.equal(hauteurSol(carre, 0, 14), R.sommet / 2, 'un petit sommet est moins haut');
});

test('sol : la pente est douce (pas de marche), et le bord d’une bosse rejoint le plat', () => {
  let avant = hauteurSol(carre, -10, 0);
  for (let x = -10; x <= -3.9; x += 0.1) {
    const h = hauteurSol(carre, x, 0);
    assert.ok(h <= avant + 1e-9, 'la colline ne remonte pas en s’éloignant du centre');
    assert.ok(avant - h < 0.12, `pas de marche à x=${x.toFixed(1)}`);
    avant = h;
  }
  assert.ok(hauteurSol(carre, -4.05, 0) < 0.01);
});

test('terre : dedans, dehors, et distance au rivage', () => {
  assert.equal(surTerre(carre, 0, 0), true);
  assert.equal(surTerre(carre, 25, 0), false);
  assert.ok(Math.abs(distanceRivage(carre, 15, 0) - 5) < 1e-9);
  assert.ok(Math.abs(distanceRivage(carre, 23, 0) + 3) < 1e-9);
});

test('terre : le personnage ne va pas dans l’eau, il reste à la marge du rivage', () => {
  const p = resterSurTerrain(carre, { x: 30, z: 3 }, 1);
  assert.ok(Math.abs(p.x - 19) < 1e-6 && Math.abs(p.z - 3) < 1e-6);
  const q = resterSurTerrain(carre, { x: 19.6, z: -4 }, 1); // sur terre, mais trop près du bord
  assert.ok(Math.abs(q.x - 19) < 1e-6);
  assert.deepEqual(resterSurTerrain(carre, { x: 2, z: 2 }, 1), { x: 2, z: 2 });
});

test('sommet : on le contourne (cœur infranchissable), mais on marche sur le bas de ses pentes', () => {
  const p = contournerSommets(carre, { x: 10.5, z: 0.2 });
  assert.equal(dansSommet(carre, p.x, p.z), false);
  assert.ok(hauteurSol(carre, p.x, p.z) > 0, 'on est sur la pente');
  const bas = { x: 10 + 7 * 0.9, z: 0 }; // sur la pente, hors du cœur
  assert.deepEqual(contournerSommets(carre, bas), bas);
});

test('colline : on la traverse', () => {
  assert.deepEqual(tenirSurTerrain(carre, { x: -10, z: 0 }), { x: -10, z: 0 });
});

test('maquettes : sur chaque île, tout point du large est ramené au bord de l’eau (pieds dans l’eau, pas plus), hors des sommets', () => {
  for (const m of maquettes) {
    const t = terrainDe(m);
    for (let x = -60; x <= 60; x += 3) for (let z = -45; z <= 45; z += 3) {
      const p = tenirSurTerrain(t, { x, z });
      assert.ok(distanceRivage(t, p.x, p.z) >= limitePlage() - 0.05, `${m.nom} : (${x}, ${z}) → (${p.x.toFixed(1)}, ${p.z.toFixed(1)}) trop loin dans l’eau`);
    }
  }
});

test('plage (Corentin, 10/12/2026) : on marche sur tout le sable, la limite est dans l’eau', () => {
  const P = REGLES.monde.relief.plage;
  // sur le sable, à 2 m du bord de la terre : on n'est pas repoussé
  assert.deepEqual(tenirSurTerrain(carre, { x: 22, z: 3 }), { x: 22, z: 3 });
  // au large : ramené à `largeur + eau` du bord de la terre
  const p = tenirSurTerrain(carre, { x: 40, z: 3 });
  assert.ok(Math.abs(p.x - (20 + P.largeur + P.eau)) < 1e-6 && Math.abs(p.z - 3) < 1e-6);
  assert.equal(limitePlage(), -(P.largeur + P.eau));
});

test('plage : le sable descend en pente douce, l’eau arrive aux chevilles au bout', () => {
  const P = REGLES.monde.relief.plage;
  assert.equal(pentePlage(carre, 15, 3), 0); // sur la terre : pas de pente
  assert.equal(hauteurMarche(carre, -10, 0), hauteurSol(carre, -10, 0)); // sur la terre : le relief
  let avant = 0;
  for (let d = 0.2; d <= P.largeur + P.eau; d += 0.2) { // toujours plus bas, sans marche
    const h = pentePlage(carre, 20 + d, 3);
    assert.ok(h < avant && avant - h < 0.1, `à ${d.toFixed(1)} m`);
    avant = h;
  }
  // au bout du sable : le niveau de la mer ; à la limite : `fond` sous l'eau, et pas plus bas ensuite
  assert.ok(Math.abs(pentePlage(carre, 20 + P.largeur, 3) + P.descente) < 0.05);
  assert.ok(Math.abs(pentePlage(carre, 20 + P.largeur + P.eau, 3) + P.descente + P.fond) < 1e-9);
  assert.ok(Math.abs(pentePlage(carre, 30, 3) + P.descente + P.fond) < 1e-9);
  assert.ok(P.fond > 0 && P.fond <= 0.2, 'jusqu’aux chevilles');
});

test('maquettes : un point déjà bien placé ne bouge pas', () => {
  for (const m of maquettes) {
    const t = terrainDe(m);
    for (let x = -50; x <= 50; x += 2.5) for (let z = -40; z <= 40; z += 2.5) {
      if (distanceRivage(t, x, z) < limitePlage() + 0.01 || dansSommet(t, x, z, REGLES.monde.rayonPerso)) continue;
      assert.deepEqual(tenirSurTerrain(t, { x, z }), { x, z }, m.nom);
    }
  }
});

test('maquettes : les bâtiments, objets et personnages sont sur la terre et hors du cœur des sommets', () => {
  for (const m of maquettes) {
    const t = terrainDe(m);
    for (const [type, nom, x, z] of m.elements) {
      if (type === 'pont' || type === 'quai') { assert.ok(distanceRivage(t, x, z) > -3, `${m.nom} : ${nom} est trop loin de la côte`); continue; }
      assert.ok(surTerre(t, x, z), `${m.nom} : ${nom} est dans l’eau`);
      assert.equal(dansSommet(t, x, z), false, `${m.nom} : ${nom} est dans un sommet`);
    }
  }
});

test('jeu et maquette : une île branchée dans le jeu a la forme et le relief de sa maquette', () => {
  for (const [id, t] of Object.entries(TERRAINS)) {
    const m = maquettes.find((q) => q.id === id);
    assert.ok(m, `${id} : pas de maquette`);
    assert.deepEqual(t.trace, m.contour, `${id} : contour`);
    assert.deepEqual(t.reliefs.map((b) => [b.type, b.nom, b.x, b.z, b.rx, b.rz]), m.reliefs, `${id} : reliefs`);
  }
});

test('angles arrondis (Corentin, 10/12/2026) : un contour devient une courbe douce, tout près de son tracé', () => {
  const rond = arrondir(carre.contour), n = rond.length;
  assert.equal(n, 4 * 2 ** REGLES.monde.relief.arrondi.passes);
  for (let i = 0; i < n; i++) {
    const [ax, az] = rond[(i + n - 1) % n], [bx, bz] = rond[i], [cx, cz] = rond[(i + 1) % n];
    const tourne = Math.abs(Math.atan2((bx - ax) * (cz - bz) - (bz - az) * (cx - bx), (bx - ax) * (cx - bx) + (bz - az) * (cz - bz)));
    assert.ok(tourne < Math.PI / 4, 'plus aucun angle vif (le carré tournait de 90° à chaque coin)');
    assert.ok(Math.abs(bx) <= 20 && Math.abs(bz) <= 20, 'la courbe reste dans le tracé');
  }
  assert.ok(rond.some(([x, z]) => Math.abs(x) === 20 && Math.abs(z) < 5), 'le milieu des côtés ne bouge pas');
});

test('angles arrondis : un chemin garde ses deux bouts', () => {
  const c = arrondir([[0, 0], [10, 0], [10, 10]], false);
  assert.deepEqual(c[0], [0, 0]);
  assert.deepEqual(c[c.length - 1], [10, 10]);
  assert.ok(c.length > 3 && !c.some(([x, z]) => x === 10 && z === 0), 'le coin est coupé');
});

test('angles arrondis : les îles du jeu ont une côte en courbe, et tous leurs éléments restent sur la terre', () => {
  for (const [id, t] of Object.entries(TERRAINS)) {
    assert.ok(t.contour.length >= t.trace!.length * 4, id);
    for (const [x, z] of t.contour) assert.ok(Math.abs(distanceRivage({ ...t, contour: t.trace! }, x, z)) < 2.5, `${id} : la courbe s’éloigne trop de la maquette`);
  }
});
