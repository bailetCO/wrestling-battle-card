// Les cachettes rares des sommets (Corentin, 10/12/2026) : des endroits stratégiques où des objets rares pourront
// apparaître. Pour l'instant une simple liste d'emplacements (REGLES.collectionObjets.cachettesRares), vérifiée ici.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { TERRAINS } from '../src/monde/terrains';
import { LIEUX } from '../src/monde/lieux';
import { bordDe, collisionner, decorDuLieu, type Position } from '../src/moteur/monde';
import { dansSommet, distanceRivage, hauteurSol, nombreSentiers, plateforme, sentiersDuTerrain, surSentier, surTerre, type Bosse } from '../src/moteur/relief';
import { cachettesRares } from '../src/moteur/objets-collection';
import { atteignables } from './outils-monde';

const K = REGLES.monde.relief.coeurSommet;
const ILES = ['ile', 'montagne', 'competition', 'sociale', 'sable', 'lutteurs', 'evenement'];
const dansCoeur = (b: Bosse, x: number, z: number, marge = 0) => Math.hypot((x - b.x) / (b.rx * K + marge), (z - b.z) / (b.rz * K + marge)) < 1;
const sommetsDe = (id: string) => TERRAINS[id].reliefs.filter((b) => b.type === 'sommet');
const acces = new Map<string, ReturnType<typeof atteignables>>();
const va = (id: string, p: Position, pres?: number) => { if (!acces.has(id)) acces.set(id, atteignables(LIEUX[id])); return acces.get(id)!(p, pres); };

test('cachettes rares : des endroits stratégiques sur chaque sommet (en haut, à mi-pente, derrière), libres et atteignables à pied', () => {
  const C = cachettesRares();
  assert.deepEqual(cachettesRares('ile'), C.filter((c) => c.lieu === 'ile'));
  for (const id of ILES) {
    const l = LIEUX[id], T = l.terrain!, decor = decorDuLieu(l);
    for (const b of sommetsDe(id)) {
      const ici = C.filter((c) => c.lieu === id && c.sommet === b.nom), pf = plateforme(b)!;
      assert.ok(ici.some((c) => c.endroit === 'sommet') && ici.some((c) => c.endroit === 'derriere'), `${id}, ${b.nom} : il manque le haut ou l’arrière`);
      assert.equal(ici.some((c) => c.endroit === 'replat'), nombreSentiers(b) === 2, `${id}, ${b.nom} : un replat à mi-pente sur les grands sommets seulement`);
      const ses = sentiersDuTerrain(T).filter((s) => s.sommet === b);
      for (const c of ici) {
        const ou = `${id}, ${b.nom}, ${c.endroit} (${c.x}, ${c.z})`;
        assert.ok(surTerre(T, c.x, c.z) && distanceRivage(T, c.x, c.z) >= 2.5, `${ou} : trop près de l’eau`);
        assert.equal(dansSommet(T, c.x, c.z, 0.3), false, `${ou} : dans le cœur, hors du sentier`);
        const q = collisionner(c, l.objets, bordDe(l), decor);
        assert.ok(Math.hypot(q.x - c.x, q.z - c.z) < 1e-6, `${ou} : la place est prise`);
        for (const o of l.objets) assert.ok(Math.hypot(o.x - c.x, o.z - c.z) >= 1.2, `${ou} : collé à ${o.id}`);
        assert.ok(va(id, c, 0.6), `${ou} : on n’y arrive pas à pied`);
        const h = hauteurSol(T, c.x, c.z), cime = hauteurSol(T, b.x, b.z), auSentier = Math.min(...ses.flatMap((s) => s.points.map(([x, z]) => Math.hypot(x - c.x, z - c.z))));
        if (c.endroit === 'sommet') { assert.equal(h, cime, `${ou} : pas en haut`); assert.ok(Math.hypot(c.x - pf.x, c.z - pf.z) <= pf.r - 0.3); }
        if (c.endroit === 'replat') { assert.ok(h > cime * 0.25 && h < cime * 0.9, `${ou} : pas à mi-pente (${h.toFixed(1)} m sur ${cime})`); assert.ok(dansCoeur(b, c.x, c.z) && surSentier(T, c.x, c.z)); }
        if (c.endroit === 'derriere') { assert.ok(!dansCoeur(b, c.x, c.z, 1) && h < cime * 0.25, `${ou} : pas au pied`); assert.ok(auSentier >= 5, `${ou} : trop près d’un sentier (${auSentier.toFixed(1)} m)`); }
      }
    }
  }
  assert.equal(C.length, new Set(C.map((c) => `${c.lieu}:${c.x}:${c.z}`)).size, 'aucune cachette en double');
  assert.ok(C.every((c) => ILES.includes(c.lieu) && sommetsDe(c.lieu).some((b) => b.nom === c.sommet)), 'chaque cachette est sur un sommet qui existe');
});
