// Les doigts d'un modèle à squelette (combats 3D, lot 1) : une main s'ouvre, se ferme en poing ou pointe l'index.
// À part de modeles.ts, qui charge les fichiers 3D : celui-ci s'essaie sans navigateur (tests/doigts.test.ts).
import * as THREE from 'three';
import { REGLES } from '../moteur/config';

/** Les phalanges des deux mains d'un modèle à squelette (aucune sur les autres) ; `rang` : 0 la plus proche de la paume. */
export interface Doigts { Gauche: Phalange[]; Droit: Phalange[] }
interface Phalange { o: THREE.Object3D; rang: number; pouce: boolean; montre: boolean; plie?: THREE.Quaternion }
export function doigtsDe(modele: THREE.Object3D): Doigts {
  const out: Doigts = { Gauche: [], Droit: [] };
  modele.traverse((o) => {
    const m = /^(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)([123])$/.exec(o.name);
    if (m) out[m[1] === 'Left' ? 'Gauche' : 'Droit'].push({ o, rang: Number(m[3]) - 1, pouce: m[2] === 'Thumb', montre: m[2] === 'Index' });
  });
  // Le pouce ne se plie pas comme les doigts : il se couche en travers d'eux. Son tour complet part de sa direction au repos.
  const P = REGLES.combat3d.clips.doigts.pouce;
  for (const cote of ['Gauche', 'Droit'] as const) for (const d of out[cote]) {
    if (!d.pouce) continue;
    const suite = d.o.children.find((c) => c.position.lengthSq() > 1e-8), c = cote === 'Gauche' ? -1 : 1;
    d.plie = d.rang === 0 && suite
      ? new THREE.Quaternion().setFromUnitVectors(suite.position.clone().normalize(), new THREE.Vector3(c * P.vers[0], P.vers[1], P.vers[2]).normalize())
      : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), P.pli);
  }
  return out;
}
/** Ferme une main (0 : ouverte ; 1 : le poing) : les doigts se replient vers la paume, tournée vers le corps. `index` : de
 *  combien l'index reste tendu (1 : il pointe). */
export function fermerMain(d: Doigts, cote: 'Gauche' | 'Droit', k: number, index = 0) {
  const D = REGLES.combat3d.clips.doigts;
  for (const { o, rang, montre, plie } of d[cote]) {
    if (plie) o.quaternion.identity().slerp(plie, k);
    else o.rotation.z = (cote === 'Gauche' ? -1 : 1) * D.plis[rang] * k * (montre ? 1 - index : 1);
  }
}
