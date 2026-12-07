// Monde ouvert, étape 1 (socle) : l'affichage en 3D avec Three.js.
// Une île plate (plage et herbe) sur la mer, un tapis de lutte au centre, quelques arbres pour se repérer,
// un personnage simple (une capsule bleue) qui marche quand on glisse le doigt, et la caméra qui le suit.
// La logique du déplacement est dans src/moteur/monde.ts (testée) ; les chiffres dans REGLES.monde.
// Ce fichier est construit à part (monde.js, voir vite.config.ts) : un joueur qui n'ouvre pas le monde ne le
// télécharge pas.

import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { avancer, nouveauPersonnage, placeCamera, rapprocher, type Personnage } from '../moteur/monde';

export interface MondeLance { arreter: () => void }

// Couleurs de la direction artistique WBC (fiche de style).
const C = { mer: 0x1f9fb4, merProfonde: 0x0b3b6b, sable: 0xe8d39b, herbe: 0x4f8a5b, tapis: 0x17396f, passivite: 0xf2a33a, blanc: 0xeef2f8, bleuCoin: 0x5fb0ff, ciel: 0x9fd6f0, tronc: 0x7a4f2e, feuillage: 0x2f6b3d };

export function lancerMonde(conteneur: HTMLElement): MondeLance {
  const R = REGLES.monde;
  // ---------- Rendu ----------
  const rendu = new THREE.WebGLRenderer({ antialias: true });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  rendu.domElement.className = 'monde-toile';
  conteneur.append(rendu.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.ciel);
  scene.fog = new THREE.Fog(C.ciel, 60, 140);
  const camera = new THREE.PerspectiveCamera(R.camera.champ, 1, 0.1, 400);

  // Lumière de fin d'après-midi : ciel + soleil doré qui fait des ombres douces.
  scene.add(new THREE.HemisphereLight(0xdff3ff, 0x3a5a3a, 1.1));
  const soleil = new THREE.DirectionalLight(0xffe2b0, 2.2);
  soleil.position.set(-20, 35, 15);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024);
  const ombre = soleil.shadow.camera;
  ombre.left = -20; ombre.right = 20; ombre.top = 20; ombre.bottom = -20; ombre.near = 1; ombre.far = 90;
  scene.add(soleil, soleil.target);

  // ---------- Décor ----------
  const mat = (color: number, rugosite = 0.9) => new THREE.MeshStandardMaterial({ color, roughness: rugosite });
  const mer = new THREE.Mesh(new THREE.CircleGeometry(220, 48), mat(C.mer, 0.35));
  mer.rotation.x = -Math.PI / 2;
  scene.add(mer);
  const fond = new THREE.Mesh(new THREE.RingGeometry(R.rayonIle + 14, 220, 48), mat(C.merProfonde, 0.4));
  fond.rotation.x = -Math.PI / 2; fond.position.y = 0.01;
  scene.add(fond);
  const plage = new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle + 2, R.rayonIle + 4, 0.6, 64), mat(C.sable));
  plage.position.y = 0.3; plage.receiveShadow = true;
  scene.add(plage);
  const herbe = new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle - 4, R.rayonIle - 3, 0.3, 64), mat(C.herbe));
  herbe.position.y = 0.72; herbe.receiveShadow = true;
  scene.add(herbe);
  const SOL = 0.88; // hauteur du sol où marche le personnage

  // Tapis de lutte au centre : bleu, anneau orange de passivité, cercle central blanc.
  const disque = (r1: number, r2: number, color: number, y: number) => {
    const m = new THREE.Mesh(r1 ? new THREE.RingGeometry(r1, r2, 48) : new THREE.CircleGeometry(r2, 48), mat(color, 0.7));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
    scene.add(m);
  };
  disque(0, 5, C.tapis, SOL);
  disque(3.6, 4.2, C.passivite, SOL + 0.01);
  disque(0.45, 0.6, C.blanc, SOL + 0.01);

  // Arbres pour se repérer (placés à la main, toujours les mêmes).
  const PLACES_ARBRES: [number, number][] = [[-12, -8], [-9, -14], [10, -12], [15, -4], [13, 9], [-14, 7], [-4, 16], [6, 18], [20, 14], [-20, -2], [2, -20], [-18, -16], [22, -10], [-6, 22]];
  const geoTronc = new THREE.CylinderGeometry(0.25, 0.35, 2.2, 8);
  const geoFeuilles = new THREE.ConeGeometry(1.6, 3.2, 10);
  const matTronc = mat(C.tronc), matFeuilles = mat(C.feuillage);
  for (const [x, z] of PLACES_ARBRES) {
    const tronc = new THREE.Mesh(geoTronc, matTronc);
    tronc.position.set(x, SOL + 1.1, z); tronc.castShadow = true;
    const feuilles = new THREE.Mesh(geoFeuilles, matFeuilles);
    feuilles.position.set(x, SOL + 3.4, z); feuilles.castShadow = true;
    scene.add(tronc, feuilles);
  }

  // ---------- Personnage (provisoire : une capsule, et un petit repère qui montre où il regarde) ----------
  const corps = new THREE.Group();
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1, 6, 12), mat(C.bleuCoin, 0.6));
  capsule.position.y = 0.9; capsule.castShadow = true;
  const nez = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), mat(C.blanc, 0.5));
  nez.position.set(0, 1.35, 0.36);
  corps.add(capsule, nez);
  corps.position.y = SOL;
  scene.add(corps);

  let perso: Personnage = { ...nouveauPersonnage(), z: 7 }; // départ au sud du tapis, face à lui (la caméra est au sud)
  perso.angle = Math.PI;
  const cam = placeCamera(perso);
  camera.position.set(cam.x, cam.y, cam.z);
  const vise = new THREE.Vector3(perso.x, SOL, perso.z);

  // ---------- Doigt ----------
  const doigt = { actif: false, x0: 0, y0: 0, x: 0, y: 0, id: -1 };
  const repere = document.createElement('div');
  repere.className = 'monde-repere';
  repere.hidden = true;
  conteneur.append(repere);
  const toile = rendu.domElement;
  const appui = (e: PointerEvent) => {
    if (doigt.actif) return;
    Object.assign(doigt, { actif: true, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId });
    toile.setPointerCapture?.(e.pointerId);
    repere.style.left = `${e.clientX}px`; repere.style.top = `${e.clientY}px`; repere.hidden = false;
    conteneur.classList.add('monde-touche');
  };
  const glisse = (e: PointerEvent) => { if (doigt.actif && e.pointerId === doigt.id) { doigt.x = e.clientX; doigt.y = e.clientY; } };
  const lache = (e: PointerEvent) => { if (e.pointerId === doigt.id) { doigt.actif = false; repere.hidden = true; } };
  toile.addEventListener('pointerdown', appui);
  toile.addEventListener('pointermove', glisse);
  toile.addEventListener('pointerup', lache);
  toile.addEventListener('pointercancel', lache);

  // ---------- Taille de l'écran ----------
  const ajuster = () => {
    const l = conteneur.clientWidth || window.innerWidth, h = conteneur.clientHeight || window.innerHeight;
    rendu.setSize(l, h);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
  };
  const observateur = new ResizeObserver(ajuster);
  observateur.observe(conteneur);
  ajuster();

  // ---------- Mesure de fluidité (images par seconde, moyenne sur une seconde) ----------
  const ips = document.createElement('div');
  ips.className = 'monde-ips';
  conteneur.append(ips);
  let images = 0, depuis = performance.now();

  // ---------- Boucle ----------
  let avant = performance.now(), boucle = 0;
  const image = (maintenant: number) => {
    const dt = (maintenant - avant) / 1000;
    avant = maintenant;
    perso = avancer(perso, doigt.actif ? doigt.x - doigt.x0 : 0, doigt.actif ? doigt.y - doigt.y0 : 0, dt);
    corps.position.set(perso.x, SOL, perso.z);
    corps.rotation.y = perso.angle;
    // Petit balancement quand il marche, pour sentir le mouvement.
    capsule.position.y = 0.9 + (perso.vitesse ? Math.abs(Math.sin(maintenant / 1000 * perso.vitesse * 2.2)) * 0.12 : 0);
    const c = placeCamera(perso);
    camera.position.set(rapprocher(camera.position.x, c.x, dt), c.y, rapprocher(camera.position.z, c.z, dt));
    vise.set(rapprocher(vise.x, perso.x, dt), SOL, rapprocher(vise.z, perso.z, dt));
    camera.lookAt(vise);
    soleil.position.set(perso.x - 20, 35, perso.z + 15);
    soleil.target.position.set(perso.x, 0, perso.z);
    rendu.render(scene, camera);
    images++;
    if (maintenant - depuis >= 1000) { ips.textContent = `${Math.round(images * 1000 / (maintenant - depuis))} i/s`; images = 0; depuis = maintenant; }
    boucle = requestAnimationFrame(image);
  };
  boucle = requestAnimationFrame(image);

  return {
    arreter() {
      cancelAnimationFrame(boucle);
      observateur.disconnect();
      toile.removeEventListener('pointerdown', appui);
      toile.removeEventListener('pointermove', glisse);
      toile.removeEventListener('pointerup', lache);
      toile.removeEventListener('pointercancel', lache);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mt)) mt.forEach((x) => x.dispose()); else mt?.dispose();
      });
      rendu.dispose();
      toile.remove(); repere.remove(); ips.remove();
    },
  };
}
