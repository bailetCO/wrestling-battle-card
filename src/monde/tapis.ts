// Le tapis du combat au chrono, en 3D (Corentin, 11/12/2026). Affichage seulement : un cercle de lutte, deux lutteurs,
// une caméra fixe de côté. Les règles sont dans src/moteur/combat-chrono.ts, les poses dans src/moteur/poses-tapis.ts ;
// l'écran (touches, chrono, scores) dans src/page/ecrans/combat-tapis.ts. Construit avec le monde (monde.js).

import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import type { PoseTapis } from '../moteur/poses-tapis';
import { chargerModeleNomme, HAUTEUR_PERSONNAGE, NOMS_MODELES, pantinDe, poserPantin, type Pantin } from './modeles';

const C = REGLES.combatChrono, E = C.ecran;

export interface TapisLance {
  /** Les poses des deux lutteurs, à dessiner à la prochaine image. */
  montrer: (poses: [PoseTapis, PoseTapis]) => void;
  /** Où est à l'écran le dessus de la tête d'un lutteur (pixels dans le conteneur) : pour l'étiquette au-dessus de lui. */
  tete: (j: 0 | 1) => { x: number; y: number };
  /** Pour les essais : les modèles chargés (false : la silhouette de secours). */
  modeles: () => [boolean, boolean];
  arreter: () => void;
}

/** Ouvre le tapis dans `conteneur`. `choisir` : parmi les modèles 3D rangés dans le jeu, le nom de fichier de celui de
 *  chaque lutteur (le joueur, l'adversaire ; null : la silhouette de secours). */
export function lancerTapis(conteneur: HTMLElement, choisir: (ranges: readonly string[]) => [string | null, string | null]): TapisLance {
  const leger = !!(window as unknown as { __robot?: boolean }).__robot;
  const rendu = new THREE.WebGLRenderer({ antialias: !leger, alpha: true }); // fond transparent : l'illustration de la page se voit derrière
  rendu.setPixelRatio(leger ? 0.5 : Math.min(window.devicePixelRatio || 1, 2));
  rendu.shadowMap.enabled = !leger;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  rendu.domElement.className = 'tapis-toile';
  conteneur.append(rendu.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fa5, 1.7));
  const lampe = new THREE.DirectionalLight(0xfff1d6, 2.4);
  lampe.position.set(-4, 11, 6);
  lampe.castShadow = true;
  lampe.shadow.mapSize.set(1024, 1024);
  const o = lampe.shadow.camera;
  o.left = -7; o.right = 7; o.top = 7; o.bottom = -7; o.near = 1; o.far = 30;
  scene.add(lampe);

  // Le sol de la salle, le carré du tapis, puis le cercle de lutte : zone centrale, zone de passivité (anneau), bord.
  const plat = (g: THREE.BufferGeometry, couleur: number, y: number) => {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.9 }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const r = C.tapis.rayon;
  // Le tour bleu du tapis : un disque, pour qu'il tienne en entier dans un téléphone debout (un carré serait coupé en bande).
  const ombre = plat(new THREE.CircleGeometry(r + E.camera.tour + 0.5, 64), 0x05070f, -0.01);
  (ombre.material as THREE.MeshStandardMaterial).transparent = true; (ombre.material as THREE.MeshStandardMaterial).opacity = 0.45;
  plat(new THREE.CircleGeometry(r + E.camera.tour, 64), 0x2456a6, 0);
  plat(new THREE.CircleGeometry(r, 64), 0xd8572f, 0.005);
  plat(new THREE.CircleGeometry(r - 1, 64), 0xe9b93a, 0.01);
  plat(new THREE.RingGeometry(0.48, 0.56, 40), 0xd8572f, 0.015);

  // Les deux lutteurs. En attendant leur modèle (ou s'il manque) : une silhouette simple, rouge pour le joueur, bleue en face.
  const lutteurs = ([0, 1] as const).map((j) => {
    const g = new THREE.Group();
    const secours = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, HAUTEUR_PERSONNAGE - 0.52, 4, 12), new THREE.MeshStandardMaterial({ color: j === 0 ? 0xc8402f : 0x2f62c8 }));
    secours.position.y = HAUTEUR_PERSONNAGE / 2; secours.castShadow = true;
    g.add(secours);
    scene.add(g);
    return { g, secours, modele: null as THREE.Object3D | null, pantin: null as Pantin | null };
  });
  let fini = false;
  choisir(NOMS_MODELES).forEach((nom, j) => nom && void chargerModeleNomme(nom).then((m) => {
    if (fini) return;
    // À la taille d'un personnage, les pieds au sol.
    const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
    if (h > 0.01) m.scale.multiplyScalar(HAUTEUR_PERSONNAGE / h);
    m.position.y = -new THREE.Box3().setFromObject(m).min.y;
    m.traverse((x) => { if ((x as THREE.Mesh).isMesh) { x.castShadow = true; x.frustumCulled = false; } });
    const pivot = new THREE.Group();
    pivot.add(m);
    lutteurs[j].g.remove(lutteurs[j].secours);
    lutteurs[j].g.add(pivot);
    lutteurs[j].modele = pivot; lutteurs[j].pantin = pantinDe(m);
  }, () => { /* pas de modèle : la silhouette reste */ }));

  // La caméra fixe, de côté : elle recule juste assez pour que tout le cercle tienne dans l'écran (téléphone debout compris).
  const camera = new THREE.PerspectiveCamera(E.camera.champ, 1, 0.1, 120);
  const cadrer = () => {
    const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight);
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    const demiV = THREE.MathUtils.degToRad(E.camera.champ / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const d = ((r + E.camera.tour) * E.camera.marge) / Math.tan(Math.min(demiV, demiH));
    camera.position.set(0, E.camera.viseY + Math.sin(E.camera.plongee) * d, Math.cos(E.camera.plongee) * d);
    camera.lookAt(0, E.camera.viseY, 0);
    // Téléphone debout : le cercle est remonté vers le milieu de la place libre, entre le score et les touches.
    camera.setViewOffset(l, h, 0, h * E.camera.decalage, l, h);
    camera.updateProjectionMatrix();
  };
  const taille = new ResizeObserver(cadrer);
  taille.observe(conteneur);
  cadrer();

  const AXE_Y = new THREE.Vector3(0, 1, 0), AXE_X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), v = new THREE.Vector3();
  let poses: [PoseTapis, PoseTapis] | null = null, image = 0;
  const dessiner = () => {
    image = requestAnimationFrame(dessiner);
    if (poses) for (const j of [0, 1] as const) {
      const p = poses[j], L = lutteurs[j];
      L.g.position.set(p.x, Math.max(-0.6, p.haut), p.z);
      L.g.quaternion.setFromAxisAngle(AXE_Y, p.cap).multiply(q.setFromAxisAngle(AXE_X, p.penche));
      if (L.pantin) poserPantin(L.pantin, p.pieces);
    }
    rendu.render(scene, camera);
  };
  dessiner();

  return {
    montrer: (p) => { poses = p; },
    tete: (j) => {
      const L = lutteurs[j];
      v.set(L.g.position.x, HAUTEUR_PERSONNAGE + 0.25, L.g.position.z).project(camera);
      return { x: (v.x * 0.5 + 0.5) * conteneur.clientWidth, y: (-v.y * 0.5 + 0.5) * conteneur.clientHeight };
    },
    modeles: () => [!!lutteurs[0].modele, !!lutteurs[1].modele],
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
