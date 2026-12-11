// Les décors 3D de l'archipel (fichiers GLB, src/monde/modeles/decors/). Qui a quel modèle : src/moteur/decors-monde.ts.
// Un modèle n'est lu qu'une fois ; chaque décor posé en reçoit une copie (mêmes formes, mêmes matières).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const FICHIERS = import.meta.glob<string>('./modeles/decors/*.glb', { query: '?inline', import: 'default' });
/** Les décors rangés dans le jeu. */
export const NOMS_DECORS: readonly string[] = Object.keys(FICHIERS).map((f) => f.slice('./modeles/decors/'.length, -'.glb'.length));

const lus = new Map<string, Promise<THREE.Group>>();
/** Les décors déjà lus (pour les essais). */
export const decorsLus = () => [...lus.keys()].sort();
function modele(nom: string): Promise<THREE.Group> {
  let p = lus.get(nom);
  if (!p) {
    const fichier = FICHIERS[`./modeles/decors/${nom}.glb`];
    p = !fichier ? Promise.reject(new Error(`pas de décor : ${nom}`)) : fichier().then((donnees) => {
      const texte = atob(donnees.slice(donnees.indexOf(',') + 1)), octets = new Uint8Array(texte.length);
      for (let k = 0; k < texte.length; k++) octets[k] = texte.charCodeAt(k);
      return new GLTFLoader().parseAsync(octets.buffer, '');
    }).then((g) => {
      const lampes: THREE.Object3D[] = [];
      g.scene.traverse((o) => { if ((o as THREE.Light).isLight) lampes.push(o); });
      lampes.forEach((l) => l.removeFromParent());
      g.scene.updateMatrixWorld(true);
      return g.scene;
    });
    lus.set(nom, p);
    p.catch(() => lus.delete(nom));
  }
  return p;
}
/** Une copie du décor, prête à poser. Ses matières sont partagées entre les copies : ne pas les jeter. */
export const chargerDecor = (nom: string): Promise<THREE.Group> => modele(nom).then((g) => g.clone(true));
/** Les pièces du décor (forme, matière, place dans le modèle), pour le dessiner en série (les arbres). */
export const piecesDecor = (nom: string): Promise<{ geo: THREE.BufferGeometry; mat: THREE.Material | THREE.Material[]; place: THREE.Matrix4 }[]> =>
  modele(nom).then((g) => { const p: { geo: THREE.BufferGeometry; mat: THREE.Material | THREE.Material[]; place: THREE.Matrix4 }[] = []; g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) p.push({ geo: m.geometry, mat: m.material, place: m.matrixWorld.clone() }); }); return p; });

/** Une seule pièce d'un décor à plusieurs objets (la piste : Windsock, Hut, Marker, Barrier), recentrée : posée au
 *  sol, son milieu à l'origine. */
export const chargerPiece = (nom: string, piece: string): Promise<THREE.Group> => modele(nom).then((g) => {
  const o = g.getObjectByName(piece);
  if (!o) throw new Error(`pas de pièce ${piece} dans ${nom}`);
  const copie = o.clone(true), groupe = new THREE.Group();
  groupe.add(copie); groupe.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(groupe);
  copie.position.x -= (b.min.x + b.max.x) / 2; copie.position.y -= b.min.y; copie.position.z -= (b.min.z + b.max.z) / 2;
  return groupe;
});
