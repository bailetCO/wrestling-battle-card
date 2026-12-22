// Le poing (combats 3D, lot 1, 16/12/2026) : le pouce se couche en travers des doigts, l'index peut rester tendu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { doigtsDe, fermerMain } from '../src/monde/doigts';

function main(cote: 'Left' | 'Right') {
  const s = cote === 'Left' ? 1 : -1, racine = new THREE.Group();
  for (const [d, x, z, dz] of [['Thumb', 0, 0.034, 0.009], ['Index', 0.05, 0.027, 0]] as const) {
    let pere: THREE.Object3D = racine;
    for (const i of [1, 2, 3]) { const o = new THREE.Object3D(); o.name = `${cote}Hand${d}${i}`; if (i === 1) o.position.set(s * x, 0, z); else o.position.set(0, -0.02, dz); pere.add(o); pere = o; }
  }
  return racine;
}
const bout = (r: THREE.Object3D, n: string) => { r.updateMatrixWorld(true); return r.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()); };

test('poing fermé : le pouce passe en travers de la paume, pareil des deux côtés', () => {
  for (const [cote, c, s] of [['Left', 'Gauche', 1], ['Right', 'Droit', -1]] as const) {
    const r = main(cote), d = doigtsDe(r), ouvert = bout(r, `${cote}HandThumb3`);
    fermerMain(d, c, 1);
    const ferme = bout(r, `${cote}HandThumb3`);
    assert.ok(ferme.z < ouvert.z - 0.02, `${cote} : le pouce revient vers la paume`);
    assert.ok(ferme.x * s < ouvert.x * s, `${cote} : il passe devant les doigts`);
    fermerMain(d, c, 0);
    assert.ok(bout(r, `${cote}HandThumb3`).distanceTo(ouvert) < 1e-6, `${cote} : la main se rouvre`);
  }
});

test('l’index tendu pointe, pouce plié', () => {
  const r = main('Left'), d = doigtsDe(r), repos = bout(r, 'LeftHandIndex3'), pouce = bout(r, 'LeftHandThumb3');
  fermerMain(d, 'Gauche', 1, 1);
  assert.ok(bout(r, 'LeftHandIndex3').distanceTo(repos) < 1e-6);
  assert.ok(bout(r, 'LeftHandThumb3').distanceTo(pouce) > 0.02);
});
