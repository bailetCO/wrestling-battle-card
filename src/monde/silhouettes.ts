// Les silhouettes des personnages sans modèle 3D (audit premium 3A, 13/12/2026 ; règles : src/moteur/silhouettes.ts).
// Le modèle de l'aventurier (ou de l'aventurière) n'est lu qu'une fois ; chaque personnage en reçoit une copie qui
// partage ses formes (géométrie) et une matière par couleur de rôle, elle aussi partagée : léger pour le téléphone.
import * as THREE from 'three';
import { clone as copierSquelette } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { REGLES } from '../moteur/config';
import { silhouetteDe, teinteSilhouette } from '../moteur/silhouettes';
import { chargerModeleNomme, NOMS_MODELES } from './modeles';

const modeles = new Map<string, Promise<THREE.Group>>();
const habits = new Map<string, THREE.Material>();

/** Ce personnage peut-il avoir une silhouette (le modèle partagé est rangé dans le jeu) ? */
export const aUneSilhouette = (id: string): boolean => !!id && NOMS_MODELES.includes(silhouetteDe(id).modele);

// L'image des habits, repeinte de la couleur du rôle (la peau et les cheveux ne changent pas).
function repeindre(carte: THREE.Texture, couleur: number): THREE.Texture | null {
  const image = carte.image as CanvasImageSource & { width: number; height: number } | undefined;
  if (!image?.width || typeof document === 'undefined') return null;
  const toile = document.createElement('canvas');
  toile.width = image.width; toile.height = image.height;
  const ctx = toile.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0);
  const points = ctx.getImageData(0, 0, toile.width, toile.height), d = points.data;
  for (let k = 0; k < d.length; k += 4) {
    const [r, v, b] = teinteSilhouette(d[k], d[k + 1], d[k + 2], couleur);
    d[k] = r; d[k + 1] = v; d[k + 2] = b;
  }
  ctx.putImageData(points, 0, 0);
  const t = new THREE.CanvasTexture(toile);
  t.flipY = carte.flipY; t.colorSpace = carte.colorSpace; t.wrapS = carte.wrapS; t.wrapT = carte.wrapT; t.channel = carte.channel;
  t.magFilter = carte.magFilter; t.minFilter = carte.minFilter; t.anisotropy = carte.anisotropy;
  return t;
}

function habit(modele: string, matiere: THREE.Material, couleur: number): THREE.Material {
  const cle = `${modele}|${matiere.name}|${couleur}`;
  let m = habits.get(cle);
  if (!m) {
    const copie = matiere.clone() as THREE.MeshStandardMaterial;
    const carte = copie.map ? repeindre(copie.map, couleur) : null;
    if (carte) copie.map = carte;
    else copie.color.setHex(couleur); // pas d'image : la matière prend la couleur
    m = copie;
    habits.set(cle, m);
  }
  return m;
}

/** La silhouette d'un personnage : une copie du modèle partagé, habillée de la couleur de son rôle. */
export function chargerSilhouette(id: string): Promise<THREE.Object3D> {
  const s = silhouetteDe(id);
  let base = modeles.get(s.modele);
  if (!base) {
    base = chargerModeleNomme(s.modele);
    modeles.set(s.modele, base);
    base.catch(() => modeles.delete(s.modele)); // illisible : on réessaiera
  }
  return base.then((g) => {
    const copie = copierSquelette(g);
    copie.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isMesh) return;
      m.material = Array.isArray(m.material) ? m.material.map((x) => habit(s.modele, x, s.couleur)) : habit(s.modele, m.material, s.couleur);
      // Hors de l'écran, on ne la dessine pas (ni dans les ombres) : sa boule de repos, agrandie car elle bouge.
      const boule = m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere);
      if (m.isSkinnedMesh && boule) { m.boundingSphere = boule.clone(); m.boundingSphere.radius *= REGLES.monde.silhouettes.marge; m.frustumCulled = true; }
    });
    return copie;
  });
}
