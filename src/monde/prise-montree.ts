// La pose d'une prise choisie (src/moteur/prises-choisies.ts) : son clip est posé d'un seul bloc (les deux corps ensemble : ils gardent leurs
// contacts) là où la prise des règles commence, et arrive là où elle finit. Le défenseur part de sa place, l'attaquant vient à lui.
import * as THREE from 'three';
import { departChoisi, secondeChoisie } from '../moteur/prises-choisies';
import { doux } from '../moteur/raccords';
import { placeApresScene, placeDepuis } from '../moteur/sol-positions';
import { autre, chuteDe, placesFin, placesScene, type Scene } from '../moteur/tapis-libre';
import { bassinDe, dureeDe, instantDe, type Posture } from './lutteurs3d';
import { miroirPosture } from './sol-positions';

const Y = new THREE.Vector3(0, 1, 0);
const court = (a: number) => THREE.MathUtils.euclideanModulo(a + Math.PI, 2 * Math.PI) - Math.PI;
/** Où va la tête d'un corps couché. */
const versTete = (p: Posture) => { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(p.quat); return Math.atan2(u.x, u.z); };

/** Les deux corps, dans l'ordre des lutteurs (0 puis 1), à la seconde `tClip` de la prise des règles. `m` : unités de la scène par mètre. */
export function poserPriseChoisie(clip: string, s: Scene, tClip: number, m: number): [Posture, Posture] | null {
  const duree = dureeDe(clip, 'reussie'), I0 = instantDe(clip, 'reussie', secondeChoisie(clip, duree, s, tClip)), D0 = instantDe(clip, 'reussie', departChoisi(clip)), F0 = instantDe(clip, 'reussie', duree);
  if (!I0 || !D0 || !F0) return null;
  const q = autre(s.meneur), depart = placesScene(s, 0), fin = placesFin(s), place = placeApresScene(s, s.meneur, fin);
  // L'attaquant finit du côté où les règles le mettent : sinon, la prise est montrée dans un miroir.
  const [fa, fd] = F0.postures.map(bassinDe), envers = placeDepuis([fa, fd], 0, versTete(F0.postures[1])).cote !== place.cote, [I, D, F] = [I0, D0, F0].map((x) => (envers ? { postures: x.postures.map(miroirPosture) } : x));
  const a0 = bassinDe(D.postures[0]), d0 = bassinDe(D.postures[1]), d1 = bassinDe(F.postures[1]);
  // Au départ : la ligne entre les deux est celle des règles ; à la fin : la tête de celui qui tombe est du côté prévu.
  const angle0 = Math.atan2(depart[q].x - depart[s.meneur].x, depart[q].z - depart[s.meneur].z) - Math.atan2(d0.x - a0.x, d0.z - a0.z);
  const tour = court(place.cap - versTete(F.postures[1]) - angle0);
  // On tourne autour des pieds de l'attaquant : ce sont eux qui portent les deux corps.
  const c = D.postures[0].pos, ici = (d: THREE.Vector3, angle: number, l: { x: number; z: number }) => new THREE.Vector3(l.x * m, 0, l.z * m).sub(new THREE.Vector3(d.x - c.x, 0, d.z - c.z).applyAxisAngle(Y, angle));
  const chute = chuteDe(s.action, s.version) ?? s.jusqua, k = doux((tClip - s.de) / Math.max(1e-6, chute - s.de)), w = ici(d0, angle0, depart[q]).lerp(ici(d1, angle0 + tour, fin[q]), k), r = new THREE.Quaternion().setFromAxisAngle(Y, angle0 + tour * k);
  const deux = I.postures.map((p) => ({ ...p, pos: new THREE.Vector3(p.pos.x - c.x, p.pos.y, p.pos.z - c.z).applyQuaternion(r).add(w), quat: r.clone().multiply(p.quat) })) as [Posture, Posture];
  return s.meneur === 0 ? deux : [deux[1], deux[0]];
}
