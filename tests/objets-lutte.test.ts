// Les objets de lutte des îles (audit 2B, 13/12/2026) : trois objets phares par île, à une place libre
// (src/moteur/monde.ts, avecObjetsDeLutte ; chiffres : REGLES.monde.objetsLutte).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { bordDe, collisionner, dansVueDegagee, decorDuLieu, distanceSegment, ecartObjetLutte } from '../src/moteur/monde';
import { distanceRivage, hauteurSol, surTerre } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

const O = REGLES.monde.objetsLutte, ILES = Object.keys(O.lieux);

test('objets de lutte : trois objets phares sur chaque île, ceux qui sont prévus, toujours au même endroit', () => {
  assert.ok(ILES.length >= 7);
  for (const id of ILES) {
    const l = LIEUX[id], objets = decorDuLieu(l).filter((o) => o.type === 'lutte');
    assert.deepEqual(objets.map((o) => o.objet), O.lieux[id].map((v) => v.m), `${id} : ${objets.map((o) => o.objet).join(', ')}`);
    assert.deepEqual(decorDuLieu(l).filter((o) => o.type === 'lutte'), objets, `${id} : toujours au même endroit`);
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
    for (const o of decorDuLieu(l).filter((x) => x.type === 'lutte')) {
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
    const d = decorDuLieu(LIEUX[id]), objets = d.filter((o) => o.type === 'lutte');
    for (const o of objets) for (const a of d) {
      if (a === o || a.mer) continue;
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
