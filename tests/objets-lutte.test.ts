// Les objets de lutte des îles (audit 2B, 13/12/2026) : trois objets phares par île, à une place libre
// (src/moteur/monde.ts, avecObjetsDeLutte ; chiffres : REGLES.monde.objetsLutte).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { bordDe, collisionner, dansVueDegagee, decorDuLieu, distanceSegment, ecartObjetLutte, type Decor } from '../src/moteur/monde';
import { detailsDuSol } from '../src/moteur/sol-monde';
import { distanceRivage, hauteurSol, surTerre } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

const O = REGLES.monde.objetsLutte, ILES = Object.keys(O.lieux);
// Les objets phares (dessinés) ; les « parties » (`de` : le tapis roulé) servent seulement aux collisions.
const phares = (d: Decor[]) => d.filter((o) => o.type === 'lutte' && o.objet);

test('objets de lutte : trois objets phares sur chaque île, ceux qui sont prévus, toujours au même endroit', () => {
  assert.ok(ILES.length >= 7);
  for (const id of ILES) {
    const l = LIEUX[id], objets = phares(decorDuLieu(l));
    assert.deepEqual(objets.map((o) => o.objet), O.lieux[id].map((v) => v.m), `${id} : ${objets.map((o) => o.objet).join(', ')}`);
    assert.deepEqual(phares(decorDuLieu(l)), objets, `${id} : toujours au même endroit`);
    for (const o of objets) {
      const M = O.modeles[o.objet!];
      assert.equal(o.taille, M.place); assert.equal(o.r, M.bloque); assert.equal(o.haut, M.haut);
      assert.ok(Number.isFinite(o.angle), 'il regarde quelque part');
    }
  }
});

test('objets de lutte : sur la terre, hors de la plage, des chemins, des maisons, des portes et du départ, sur un sol plat', () => {
  for (const id of ILES) {
    const l = LIEUX[id], T = l.terrain!;
    for (const o of phares(decorDuLieu(l))) {
      const nom = `${id} : ${o.objet} (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`, m = o.taille;
      assert.ok(surTerre(T, o.x, o.z) && distanceRivage(T, o.x, o.z) >= m, `${nom} sur la plage`);
      for (const b of l.objets) {
        assert.ok(!(Math.abs(o.x - b.x) < b.l / 2 + m && Math.abs(o.z - b.z) < b.p / 2 + m), `${nom} contre ${b.id}`);
        assert.ok(Math.hypot(o.x - b.porte.x, o.z - b.porte.z) >= m + 1.5, `${nom} devant la porte de ${b.id}`);
      }
      for (const c of l.chemins ?? []) for (let i = 1; i < c.length; i++) assert.ok(distanceSegment(o.x, o.z, c[i - 1], c[i]) >= m, `${nom} sur un chemin`);
      assert.ok(Math.hypot(o.x - l.depart.x, o.z - l.depart.z) >= m + 2, `${nom} sur le départ`);
      const vue = REGLES.monde.relief.fourni[id]?.vue;
      if (vue && o.haut > 1.5) assert.ok(!dansVueDegagee(l.objets, o.x, o.z, vue), `${nom} cache une maison`);
      const h = hauteurSol(T, o.x, o.z);
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.ok(Math.abs(hauteurSol(T, o.x + u * m, o.z + v * m) - h) <= O.pente, `${nom} sur une pente`);
    }
  }
});

test('objets de lutte : ni arbre, ni rocher, ni buisson dessus, et on passe toujours entre deux', () => {
  const passe = 2 * REGLES.monde.rayonPerso;
  for (const id of ILES) {
    const d = decorDuLieu(LIEUX[id]), objets = phares(d);
    for (const o of objets) for (const a of d) {
      if (a === o || a.mer || a.de) continue; // une partie (le tapis roulé) est dans la place de son objet
      const ecart = Math.hypot(o.x - a.x, o.z - a.z), mini = a.type === 'lutte' ? o.taille + a.taille + passe : ecartObjetLutte({ place: o.taille, bloque: o.r }, a);
      assert.ok(ecart >= mini - 1e-9, `${id} : ${o.objet} trop près d'un ${a.objet ?? a.essence ?? a.type} (${ecart.toFixed(2)} m)`);
      if (a.type !== 'lutte') assert.ok(ecart >= o.taille + a.r && ecart >= o.r + a.r + passe, 'rien ne pousse dessus, on passe entre les deux');
    }
  }
});

test('objets de lutte : aucune porte n’est bloquée, aucun élément n’est repoussé', () => {
  for (const id of ILES) {
    const l = LIEUX[id], decor = decorDuLieu(l), sans = decor.filter((o) => o.type !== 'lutte');
    for (const b of l.objets) assert.deepEqual(collisionner(b.porte, l.objets, bordDe(l), decor), collisionner(b.porte, l.objets, bordDe(l), sans), `${id} : la porte de ${b.id}`);
  }
});

// Revue de la vague 4 (13/12/2026) : on marche sur le vieux tapis et dans le cercle de plage (pas de poteau invisible
// au centre), mais le tapis roulé arrête le joueur ; le tapis est mince (les pieds et les traces restent dessus).
test('objets de lutte : on marche sur le tapis et dans le cercle, le tapis roulé arrête le joueur', () => {
  const R = O.modeles.tapis.rouleau;
  let tapis = 0, cercles = 0;
  for (const id of ILES) {
    const l = LIEUX[id], decor = decorDuLieu(l);
    for (const o of phares(decor).filter((x) => x.r === 0)) {
      for (const [dx, dz] of [[0, 0], [0.2, 0], [0, -0.3]]) {
        const p = { x: o.x + dx, z: o.z + dz };
        assert.deepEqual(collisionner(p, [], bordDe(l), decor), collisionner(p, [], bordDe(l)), `${id} : ${o.objet}, un poteau invisible en (${dx}, ${dz})`);
      }
      if (o.objet === 'cercle') { cercles++; continue; }
      tapis++;
      const parts = decor.filter((x) => x.de === 'tapis' && Math.hypot(x.x - o.x, x.z - o.z) < R.recul + R.long);
      assert.equal(parts.length, 4, `${id} : le tapis roulé a ses quatre appuis`);
      for (const q of parts) {
        assert.ok(Math.abs(Math.hypot(q.x - o.x, q.z - o.z) - Math.hypot(R.recul, 0)) < R.long / 2 + 1e-6, `${id} : appui à sa place`);
        const p = { x: q.x, z: q.z + 0.05 }, c = collisionner(p, [], bordDe(l), decor), libre = collisionner(p, [], bordDe(l));
        assert.ok(Math.hypot(c.x - libre.x, c.z - libre.z) > 0.3, `${id} : on traverse le tapis roulé`);
      }
      // Les appuis sont derrière le tapis, du côté opposé à l'arrivée du joueur (le dessin le pose à -recul en z).
      const milieu = { x: parts.reduce((s, q) => s + q.x, 0) / 4, z: parts.reduce((s, q) => s + q.z, 0) / 4 }, vers = Math.atan2(l.depart.x - o.x, l.depart.z - o.z);
      assert.ok(Math.hypot(milieu.x - (o.x - Math.sin(vers) * R.recul), milieu.z - (o.z - Math.cos(vers) * R.recul)) < 1e-6, `${id} : le rouleau suit le dessin`);
    }
  }
  assert.ok(tapis >= 3 && cercles >= 1, `tapis : ${tapis}, cercles : ${cercles}`);
});

test('détails du sol : le décor donné par la scène donne les mêmes détails (calculé une fois par arrivée)', () => {
  for (const id of ILES) {
    const l = LIEUX[id];
    assert.deepEqual(detailsDuSol(l, decorDuLieu(l)), detailsDuSol(l), id);
  }
});
