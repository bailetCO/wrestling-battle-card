// Embellir un modèle 3D sans le refaire (Corentin, 10/12/2026 : « améliorer la qualité des modèles 3D avec ce qu'on a »).
// Les modèles livrés sont faits de petits volumes de couleur unie. Ici, sans rien régénérer :
// 1. « fondre » : tous les volumes d'une même partie du corps (tête, bras, jambes, tronc) deviennent UN seul volume
//    coloré point par point : deux fois moins de dessins à faire par image pour le téléphone ;
// 2. rendu « dessin animé » : l'ombre passe par paliers nets au lieu d'un dégradé (couleurs plus franches) ;
// 3. contour sombre : la même forme, un peu gonflée et vue de l'intérieur (lisible de loin, vue de dessus) ;
// 4. tête plus grosse : la partie « Head » pivote au cou, on la grossit.
// Réglages : REGLES.monde.modeles (src/moteur/config.ts). Aucun affichage ici : seulement des formes (testé).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { REGLES } from '../moteur/config';

export interface ReglagesModeles { actif: boolean; paliers: readonly number[]; contour: number; couleurContour: number; tete: number }
// Les parties qu'un modèle peut nommer (circuit 3D, outils/pieces-a-joindre/lots/LISEZ-MOI.md) : elles restent
// séparées pour que le jeu puisse les faire bouger (marche, porte qui s'ouvre, cocotier qui tombe).
export const PARTIES = ['Body', 'Head', 'LeftArm', 'RightArm', 'LeftLeg', 'RightLeg', 'Door', 'Trunk', 'Leaves', 'Rock', 'Palm', 'Hatch', 'Propeller'];

/** La petite image des paliers d'ombre (du plus sombre au plus clair, de 0 à 1). */
export function degrade(paliers: readonly number[]): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array(paliers.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255))), paliers.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

// Une copie de la forme en nombres décimaux, placée dans le repère de sa partie. (Un modèle compressé range ses
// points en nombres entiers : on ne peut pas les déplacer sur place.)
function copie(m: THREE.Mesh, versPartie: THREE.Matrix4): THREE.BufferGeometry {
  const src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
  const g = new THREE.BufferGeometry(), v = new THREE.Vector3();
  for (const nom of ['position', 'normal'] as const) {
    const a = src.getAttribute(nom);
    if (!a) continue;
    const t = new Float32Array(a.count * 3);
    for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k); t[3 * k] = v.x; t[3 * k + 1] = v.y; t[3 * k + 2] = v.z; }
    g.setAttribute(nom, new THREE.BufferAttribute(t, 3));
  }
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  g.applyMatrix4(versPartie);
  const c = (m.material as THREE.MeshStandardMaterial).color ?? new THREE.Color(0xffffff), n = g.getAttribute('position').count, couleurs = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { couleurs[3 * k] = c.r; couleurs[3 * k + 1] = c.g; couleurs[3 * k + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
  return g;
}

/** Embellit un modèle sur place (voir l'en-tête) et le rend. Un volume qui porte une image (écusson) reste tel quel. */
export function embellir<T extends THREE.Object3D>(racine: T, o: ReglagesModeles = REGLES.monde.modeles): T {
  if (!o.actif) return racine;
  racine.updateMatrixWorld(true);
  const hauteur = new THREE.Box3().setFromObject(racine).getSize(new THREE.Vector3()).y || 1; // avant de défaire les volumes
  const partieDe = (m: THREE.Object3D): THREE.Object3D => { let p: THREE.Object3D | null = m; while (p && !PARTIES.includes(p.name)) p = p.parent; return p ?? racine; };
  const volumes: THREE.Mesh[] = [];
  racine.traverse((n) => { if ((n as THREE.Mesh).isMesh) volumes.push(n as THREE.Mesh); });
  const parPartie = new Map<THREE.Object3D, THREE.BufferGeometry[]>();
  for (const m of volumes) {
    const mat = m.material as THREE.MeshStandardMaterial;
    if (Array.isArray(m.material) || mat.map || mat.transparent || (m as THREE.SkinnedMesh).isSkinnedMesh) continue; // image, vitre, squelette : on n'y touche pas
    const partie = partieDe(m);
    const g = copie(m, new THREE.Matrix4().copy(partie.matrixWorld).invert().multiply(m.matrixWorld));
    parPartie.set(partie, [...(parPartie.get(partie) ?? []), g]);
    if (m !== partie) m.removeFromParent();
  }
  // Une matière par modèle (pas une pour tout le jeu) : la scène règle ses matières lieu par lieu (le monde en boule).
  const aplats = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: degrade(o.paliers), side: THREE.DoubleSide });
  const sombre = new THREE.MeshBasicMaterial({ color: o.couleurContour, side: THREE.BackSide });
  for (const [partie, formes] of parPartie) {
    const g = mergeGeometries(formes);
    if (!g) continue;
    let corps = partie as THREE.Mesh;
    if (corps.isMesh) { corps.geometry = g; corps.material = aplats; } else { corps = new THREE.Mesh(g, aplats); partie.add(corps); }
    corps.userData.fondu = true;
    if (o.contour > 0) {
      // Le contour : les points soudés (sinon chaque facette s'écarte de ses voisines), poussés vers l'extérieur.
      const lisse = new THREE.BufferGeometry();
      lisse.setAttribute('position', g.getAttribute('position').clone());
      const soude = mergeVertices(lisse, hauteur * 1e-4);
      soude.computeVertexNormals();
      const p = soude.getAttribute('position'), n = soude.getAttribute('normal'), e = o.contour * hauteur;
      for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) + n.getX(k) * e, p.getY(k) + n.getY(k) * e, p.getZ(k) + n.getZ(k) * e);
      const trait = new THREE.Mesh(soude, sombre);
      trait.userData.contour = true; // la scène ne lui fait pas porter d'ombre (src/monde/scene.ts)
      partie.add(trait);
    }
  }
  const tete = racine.getObjectByName('Head');
  if (tete && o.tete !== 1) tete.scale.multiplyScalar(o.tete);
  return racine;
}
