// Essai « Japon · Tokyo » (outils/essai-tokyo/) : le plan du quartier. À supprimer avec le dossier de l'essai.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MURS, TOKYO, avancer, emprise, habitantProche, poses, solEn, vueDegagee, ARBRES, BATIMENTS } from '../outils/essai-tokyo/quartier';

const libre = (x: number, z: number) => { const q = avancer({ x, z }, 0, 0); return !MURS.some((m) => x > m.x1 - 0.4 && x < m.x2 + 0.4 && z > m.z1 - 0.4 && z < m.z2 + 0.4) && q.x === x; };
// Tous les points atteints à pied depuis le départ (quadrillage de 50 cm).
function atteints(): Set<string> {
  const pas = 0.5, cle = (x: number, z: number) => `${Math.round(x / pas)},${Math.round(z / pas)}`;
  const vu = new Set([cle(TOKYO.depart.x, TOKYO.depart.z)]), file: { x: number; z: number }[] = [{ ...TOKYO.depart }];
  while (file.length) {
    const p = file.pop()!;
    for (const [dx, dz] of [[pas, 0], [-pas, 0], [0, pas], [0, -pas]]) {
      const q = avancer(p, dx, dz);
      if ((q.x !== p.x || q.z !== p.z) && !vu.has(cle(q.x, q.z))) { vu.add(cle(q.x, q.z)); file.push(q); }
    }
  }
  return vu;
}
const VUS = atteints(), pres = (x: number, z: number, d = 3) => { for (let a = -d; a <= d; a += 0.5) for (let b = -d; b <= d; b += 0.5) if (VUS.has(`${Math.round((x + a) / 0.5)},${Math.round((z + b) / 0.5)}`)) return true; return false; };

test('Tokyo : le quartier a ce qui a été demandé (rue commerçante, carrefour, temple et torii, rivière)', () => {
  const g = poses().map((q) => q.genre);
  for (const il of ['porte', 'temple', 'pagode', 'torii', 'encens', 'bateau', 'immeuble'] as const) assert.equal(g.filter((x) => x === il).length, 1, il);
  assert.equal(g.filter((x) => x.startsWith('boutique')).length, TOKYO.boutiques.nombre * 2);
  assert.ok(g.filter((x) => x === 'cerisier').length >= 8);
  assert.equal(solEn(TOKYO.avenue.x, TOKYO.rue.z), 'chaussee'); // le carrefour
  assert.equal(solEn(60, 0), 'eau');
  assert.equal(solEn(60, TOKYO.pont.z), 'pont');
  assert.equal(solEn(0, 10), 'pave');
});

test('Tokyo : le départ est libre, aucun décor n’en chevauche un autre', () => {
  assert.ok(libre(TOKYO.depart.x, TOKYO.depart.z));
  const R = poses().map((q) => ({ q, r: emprise(q) })).filter((x) => x.r);
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const a = R[i].r!, b = R[j].r!;
    assert.ok(a.x2 <= b.x1 + 1e-9 || b.x2 <= a.x1 + 1e-9 || a.z2 <= b.z1 + 1e-9 || b.z2 <= a.z1 + 1e-9, `${R[i].q.genre} (${R[i].q.x}, ${R[i].q.z}) sur ${R[j].q.genre} (${R[j].q.x}, ${R[j].q.z})`);
  }
});

test('Tokyo : à pied, on passe sous la porte, on remonte la rue jusqu’au temple, on va au torii, au carrefour, sur la rive et sur le pont', () => {
  for (const [nom, x, z] of [['sous la porte', 0, 35], ['la rue commerçante', 0, 10], ['devant le temple', 0, -34], ['le torii', 15, -13], ['le sanctuaire', 15, -30],
    ['le carrefour', 27, 44], ['la rive', 40, 0], ['le pont', 44, 44], ['la pagode', -12, -24]] as const) assert.ok(pres(x, z, 1.5), nom);
});

test('Tokyo : on ne quitte pas le quartier, on ne traverse ni une boutique ni le temple ni la rivière', () => {
  assert.equal(pres(4.75, 21, 0.5), false, 'dans une boutique');
  assert.equal(pres(0, -44, 2), false, 'dans le temple');
  assert.equal(pres(50, 0, 2), false, 'dans la rivière');
  for (const k of VUS) { const [i, j] = k.split(',').map(Number), L = TOKYO.limite; assert.ok(i * 0.5 >= L.x1 - 0.5 && i * 0.5 <= L.x2 + 0.5 && j * 0.5 >= L.z1 - 0.5 && j * 0.5 <= L.z2 + 0.5); }
});

test('Tokyo : on glisse le long d’un mur au lieu de rester coincé', () => {
  const p = avancer({ x: 2.2, z: 21 }, 0.5, -0.5); // vers une boutique, en biais
  assert.equal(p.x, 2.2);
  assert.equal(p.z, 20.5);
});

test('Tokyo : trois habitants, chacun atteignable, avec quelque chose à dire', () => {
  assert.equal(TOKYO.habitants.length, 3);
  for (const h of TOKYO.habitants) {
    assert.ok(h.texte.length > 60, h.id);
    assert.ok(pres(h.x, h.z, 1.5), `${h.id} : on ne peut pas l’approcher`);
    assert.equal(habitantProche(h.x + 1, h.z + 1)?.id, h.id);
  }
  assert.equal(habitantProche(TOKYO.depart.x, TOKYO.depart.z), null);
});

test('Tokyo : la caméra voit le joueur au départ et dans la rue commerçante ; derrière la grande porte ou le temple, la vue est coupée', () => {
  const C = TOKYO.camera, vue = (x: number, z: number) => vueDegagee(x, z, x, C.hauteur, z + C.recul);
  assert.equal(vue(TOKYO.depart.x, TOKYO.depart.z), true, 'au départ');
  assert.equal(vue(0, 10), true, 'dans la rue commerçante');
  assert.equal(vue(0, 28), false, 'juste derrière la grande porte');
  assert.equal(vue(0, -53), false, 'derrière le temple');
  // En plongée, on revoit le joueur derrière la porte.
  assert.equal(vueDegagee(0, 28, 0, C.plongee.hauteur, 28 + C.plongee.recul), true);
});

test('essai Tokyo : un arbre ne fait jamais passer la caméra en plongée', () => {
  const C = TOKYO.camera, crans = [1, 0.75, 0.55, 0.4];
  assert.ok(ARBRES.length > 0);
  // Sur toute la rive et dans le jardin, loin des bâtiments, il reste toujours un cran de caméra sans bâtiment devant.
  for (const a of ARBRES) {
    const x = (a.r.x1 + a.r.x2) / 2, z = (a.r.z1 + a.r.z2) / 2 - 5; // juste au nord de l'arbre : il est entre le joueur et la caméra
    if (BATIMENTS.some((b) => x > b.r.x1 - 20 && x < b.r.x2 + 20 && z > b.r.z1 - 2 && z < b.r.z2 + 22)) continue;
    assert.ok(crans.some((k) => vueDegagee(x, z, x, C.hauteur, z + C.recul * k, BATIMENTS)), `plongée sous l'arbre en ${x}, ${z}`);
  }
});
