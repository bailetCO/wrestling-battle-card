// Mon lutteur, étape 3 : l'aperçu 3D en direct (Corentin, 18/12/2026). Le moteur de l'hologramme du combat BD
// (hologramme.ts), pour un seul lutteur : il tourne doucement sur lui-même (le doigt le fait tourner), en entier ou en
// zoom sur le buste, en garde (« Match ») ou détendu (« Entraînement »). Affichage seulement ; chiffres :
// REGLES.primeTime.lutteur.apercu. Construit avec le monde (monde.js), exporté par scene.ts.

import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { repeindreImage, type CouleursLutteur } from '../moteur/couleurs-lutteur';
import { chargerModeleNomme, HAUTEUR_PERSONNAGE, pantinDe, poserPantin } from './modeles';

const A = REGLES.primeTime.lutteur.apercu, GARDE = REGLES.combatChrono.ecran.garde;

export type CadreApercu = 'entier' | 'zoom';
export type PoseApercu = 'match' | 'entrainement';
export interface ReglagesApercu { cadre: CadreApercu; pose: PoseApercu }

export interface ApercuLance {
  /** Pour les essais : le modèle est-il chargé (false : la silhouette de secours) ? */
  charge: () => boolean;
  regler: (r: ReglagesApercu) => void;
  arreter: () => void;
}

/** Ouvre l'aperçu dans `conteneur` avec le modèle `nom` (null : la silhouette de secours). */
/** Étape 4 : repeint la texture du modèle selon le choix du joueur (sur une copie du matériau : le monde garde l'original). */
function repeindreModele(m: THREE.Object3D, couleurs: CouleursLutteur): void {
  m.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = (mesh.material as THREE.MeshStandardMaterial).clone(), map = mat.map;
    const image = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
    if (!map || !image?.width) return;
    const toile = document.createElement('canvas');
    toile.width = image.width; toile.height = image.height;
    const ctx = toile.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(image, 0, 0);
    const donnees = ctx.getImageData(0, 0, toile.width, toile.height);
    if (!repeindreImage(donnees.data, couleurs)) return;
    ctx.putImageData(donnees, 0, 0);
    const t = new THREE.CanvasTexture(toile);
    t.flipY = map.flipY; t.colorSpace = map.colorSpace; t.wrapS = map.wrapS; t.wrapT = map.wrapT;
    mat.map = t; mesh.material = mat;
  });
}

export function lancerApercuLutteur(conteneur: HTMLElement, nom: string | null, depart: ReglagesApercu, couleurs: CouleursLutteur = {}): ApercuLance {
  const leger = !!(window as unknown as { __robot?: boolean }).__robot;
  const rendu = new THREE.WebGLRenderer({ antialias: !leger, alpha: true });
  rendu.setPixelRatio(leger ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  rendu.domElement.className = 'pt-ml-toile';
  conteneur.append(rendu.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fa5, 2));
  const lampe = new THREE.DirectionalLight(0xffffff, 2);
  lampe.position.set(1.5, 4, 5);
  scene.add(lampe);

  let reglages = { ...depart };
  const g = new THREE.Group();
  const secours = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, HAUTEUR_PERSONNAGE - 0.52, 4, 12), new THREE.MeshStandardMaterial({ color: 0x9aa3b5 }));
  secours.position.y = HAUTEUR_PERSONNAGE / 2;
  g.add(secours);
  scene.add(g);
  let modele: THREE.Object3D | null = null, fini = false;
  const poser = () => {
    if (!modele) return;
    poserPantin(pantinDe(modele), reglages.pose === 'match' ? GARDE.pieces : A.detente);
  };
  if (nom) void chargerModeleNomme(nom).then((m) => {
    if (fini) return;
    const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
    if (h > 0.01) m.scale.multiplyScalar(HAUTEUR_PERSONNAGE / h);
    m.position.y = -new THREE.Box3().setFromObject(m).min.y;
    m.traverse((x) => { if ((x as THREE.Mesh).isMesh) x.frustumCulled = false; });
    repeindreModele(m, couleurs);
    modele = m;
    poser();
    g.remove(secours);
    g.add(m);
  }, () => { /* pas de modèle : la silhouette reste */ });

  // La caméra, de face : le lutteur en entier, ou le haut du corps (Zoom).
  const camera = new THREE.PerspectiveCamera(A.champ, 1, 0.1, 60);
  const cadrer = () => {
    const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight);
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    const demiV = THREE.MathUtils.degToRad(A.champ / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const zoom = reglages.cadre === 'zoom';
    const haut = HAUTEUR_PERSONNAGE * (zoom ? A.zoomHauteur : A.margeEntier), large = 1.1 * (zoom ? 0.7 : A.margeEntier);
    const centre = HAUTEUR_PERSONNAGE * (zoom ? A.zoomCentre : 0.5);
    const d = Math.max(haut / 2 / Math.tan(demiV), large / 2 / Math.tan(demiH));
    camera.position.set(0, centre, d);
    camera.lookAt(0, centre, 0);
    camera.updateProjectionMatrix();
  };
  const taille = new ResizeObserver(cadrer);
  taille.observe(conteneur);
  cadrer();

  // Le tour : tout seul, doucement ; le doigt le fait tourner (et la rotation reprend ensuite d'où il l'a laissée).
  let angle = 0, doigt: number | null = null;
  const toile = rendu.domElement;
  toile.style.touchAction = 'pan-y';
  toile.addEventListener('pointerdown', (e) => { doigt = e.clientX; toile.setPointerCapture(e.pointerId); });
  toile.addEventListener('pointermove', (e) => { if (doigt === null) return; angle += (e.clientX - doigt) * A.tourDoigt; doigt = e.clientX; });
  const lacher = () => { doigt = null; };
  toile.addEventListener('pointerup', lacher);
  toile.addEventListener('pointercancel', lacher);

  let image = 0, avant = performance.now();
  const dessiner = () => {
    image = requestAnimationFrame(dessiner);
    const maintenant = performance.now(), dt = Math.min(0.1, (maintenant - avant) / 1000);
    avant = maintenant;
    if (doigt === null) angle += dt * A.tourVitesse;
    g.rotation.y = angle;
    g.position.y = reglages.pose === 'match' ? GARDE.haut : 0;
    rendu.render(scene, camera);
  };
  dessiner();

  return {
    charge: () => !!modele,
    regler: (r) => { reglages = { ...r }; poser(); cadrer(); },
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
      toile.remove();
    },
  };
}
