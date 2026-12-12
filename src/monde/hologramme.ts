// L'hologramme en pied du combat BD (Corentin, 12/12/2026) : les deux lutteurs debout, face à face, en entier, avec
// leur modèle 3D (le skin du joueur, le personnage adverse). Affichage seulement ; l'effet hologramme (teinte, lignes,
// scintillement) est posé en CSS sur la toile (src/page/combat-bd.css). Construit avec le monde (monde.js).

import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { chargerModeleNomme, HAUTEUR_PERSONNAGE, NOMS_MODELES, pantinDe, poserPantin } from './modeles';

const H = REGLES.combatBD.hologramme, GARDE = REGLES.combatChrono.ecran.garde;

export interface HologrammeLance {
  /** Pour les essais : les modèles chargés (false : la silhouette de secours). */
  modeles: () => [boolean, boolean];
  arreter: () => void;
}

/** Ouvre l'hologramme dans `conteneur`. `choisir` : parmi les modèles 3D rangés dans le jeu, le nom de fichier de celui
 *  de chaque lutteur (le joueur à gauche, l'adversaire à droite ; null : la silhouette de secours). */
export function lancerHologramme(conteneur: HTMLElement, choisir: (ranges: readonly string[]) => [string | null, string | null]): HologrammeLance {
  const leger = !!(window as unknown as { __robot?: boolean }).__robot;
  const rendu = new THREE.WebGLRenderer({ antialias: !leger, alpha: true });
  rendu.setPixelRatio(leger ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  rendu.domElement.className = 'bd-holo-toile';
  conteneur.append(rendu.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fa5, 2));
  const lampe = new THREE.DirectionalLight(0xffffff, 2);
  lampe.position.set(0, 4, 6);
  scene.add(lampe);

  const lutteurs = ([0, 1] as const).map((j) => {
    const g = new THREE.Group();
    const secours = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, HAUTEUR_PERSONNAGE - 0.52, 4, 12), new THREE.MeshStandardMaterial({ color: 0x9fdcff }));
    secours.position.y = HAUTEUR_PERSONNAGE / 2;
    g.add(secours);
    g.position.x = (j === 0 ? -1 : 1) * H.ecart / 2;
    scene.add(g);
    return { g, secours, charge: false };
  });
  let fini = false;
  choisir(NOMS_MODELES).forEach((nom, j) => nom && void chargerModeleNomme(nom).then((m) => {
    if (fini) return;
    const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
    if (h > 0.01) m.scale.multiplyScalar(HAUTEUR_PERSONNAGE / h);
    m.position.y = -new THREE.Box3().setFromObject(m).min.y;
    m.traverse((x) => { if ((x as THREE.Mesh).isMesh) x.frustumCulled = false; });
    poserPantin(pantinDe(m), GARDE.pieces); // en garde de lutteur (la même posture que sur le tapis 3D)
    lutteurs[j].g.remove(lutteurs[j].secours);
    lutteurs[j].g.add(m);
    lutteurs[j].charge = true;
  }, () => { /* pas de modèle : la silhouette reste */ }));

  // La caméra, de face : elle recule juste assez pour que les deux lutteurs tiennent en entier.
  const camera = new THREE.PerspectiveCamera(H.champ, 1, 0.1, 60);
  const cadrer = () => {
    const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight);
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    const demiV = THREE.MathUtils.degToRad(H.champ / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const haut = HAUTEUR_PERSONNAGE * H.marge, large = (H.ecart + H.carrure) * H.marge;
    const d = Math.max(haut / 2 / Math.tan(demiV), large / 2 / Math.tan(demiH));
    camera.position.set(0, HAUTEUR_PERSONNAGE / 2, d);
    camera.lookAt(0, HAUTEUR_PERSONNAGE / 2, 0);
    camera.updateProjectionMatrix();
  };
  const taille = new ResizeObserver(cadrer);
  taille.observe(conteneur);
  cadrer();

  const AXE_Y = new THREE.Vector3(0, 1, 0), AXE_X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion();
  let image = 0;
  const depart = performance.now();
  const dessiner = () => {
    image = requestAnimationFrame(dessiner);
    const t = (performance.now() - depart) / 1000;
    // Chacun tourné vers l'autre, de trois quarts, avec un léger balancement (l'hologramme « flotte »).
    lutteurs.forEach((L, j) => {
      const sens = j === 0 ? 1 : -1;
      L.g.quaternion.setFromAxisAngle(AXE_Y, sens * (H.troisQuarts + Math.sin(t * H.balanceVitesse + j) * H.balance)).multiply(q.setFromAxisAngle(AXE_X, GARDE.penche));
      L.g.position.y = GARDE.haut + Math.sin(t * 1.7 + j * 2) * H.flotte;
    });
    rendu.render(scene, camera);
  };
  dessiner();

  return {
    modeles: () => [lutteurs[0].charge, lutteurs[1].charge],
    arreter: () => {
      fini = true;
      cancelAnimationFrame(image);
      taille.disconnect();
      scene.traverse((x) => {
        const m = x as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose();
      });
      rendu.dispose();
      rendu.domElement.remove();
    },
  };
}
