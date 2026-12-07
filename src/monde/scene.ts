// Monde ouvert : l'affichage en 3D avec Three.js.
// Étape 1 (socle) : une île, un personnage simple (capsule bleue) qui marche quand on glisse le doigt, une caméra qui le suit.
// Étape 2 (Île principale) : les maisons en volumes simples (src/monde/ile-principale.ts), les chemins pavés, le port,
// les collisions, le nom des maisons proches et la bulle « Entrer » devant une porte.
// La logique est dans src/moteur/monde.ts (testée) ; les chiffres dans REGLES.monde.
// Ce fichier est construit à part (monde.js, voir vite.config.ts) : un joueur qui n'ouvre pas le monde ne le télécharge pas.

import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { avancerSurIle, batimentProche, nouveauPersonnage, placeCamera, rapprocher, type Batiment, type Personnage } from '../moteur/monde';
import { BATIMENTS, COULEURS, DEPART } from './ile-principale';

// placer : met le personnage à un endroit (au retour d'un écran, devant la porte de la maison quittée ; et pour les essais).
export interface MondeLance { arreter: () => void; placer: (x: number, z: number) => void }
export interface OptionsMonde {
  // Toucher « Entrer » : dans le jeu, ouvre l'écran de la maison ; dans l'aperçu d'essai, l'annonce seulement.
  ouvrir?: (b: Batiment) => void;
}

// Couleurs de la direction artistique WBC (fiche de style).
const C = { mer: 0x1f9fb4, merProfonde: 0x0b3b6b, sable: 0xe8d39b, herbe: 0x4f8a5b, tapis: 0x17396f, passivite: 0xf2a33a, blanc: 0xeef2f8, bleuCoin: 0x5fb0ff, ciel: 0x9fd6f0, tronc: 0x7a4f2e, feuillage: 0x2f6b3d, pave: 0xcdb991, toit: 0x5a3b2a, bois: 0x8a6a4a, or: 0xe8b64c, porte: 0x2a1a12 };

export function lancerMonde(conteneur: HTMLElement, options: OptionsMonde = {}): MondeLance {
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
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024);
  const ombre = soleil.shadow.camera;
  ombre.left = -24; ombre.right = 24; ombre.top = 24; ombre.bottom = -24; ombre.near = 1; ombre.far = 100;
  scene.add(soleil, soleil.target);

  // ---------- Outils ----------
  const mats = new Map<number, THREE.MeshStandardMaterial>();
  const mat = (color: number, rugosite = 0.9) => {
    const cle = color * 10 + Math.round(rugosite * 9);
    let m = mats.get(cle);
    if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rugosite }); mats.set(cle, m); }
    return m;
  };
  const bloc = (l: number, h: number, p: number, color: number, x: number, y: number, z: number, ombres = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(color));
    m.position.set(x, y, z);
    m.castShadow = ombres; m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const aplat = (geo: THREE.BufferGeometry, color: number, y: number, x = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat(color, 0.8));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
    scene.add(m);
    return m;
  };

  // ---------- Île ----------
  aplat(new THREE.CircleGeometry(220, 48), C.mer, 0);
  aplat(new THREE.RingGeometry(R.rayonIle + 14, 220, 48), C.merProfonde, 0.01);
  const plage = new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle + 2, R.rayonIle + 4, 0.6, 64), mat(C.sable));
  plage.position.y = 0.3; plage.receiveShadow = true;
  scene.add(plage);
  const herbe = new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle - 4, R.rayonIle - 3, 0.3, 64), mat(C.herbe));
  herbe.position.y = 0.72; herbe.receiveShadow = true;
  scene.add(herbe);
  const SOL = 0.88; // hauteur du sol où marche le personnage

  // Place centrale : dallage clair, tapis de lutte bleu, anneau orange de passivité, cercle central blanc.
  aplat(new THREE.CircleGeometry(7.5, 48), C.pave, SOL);
  aplat(new THREE.CircleGeometry(5, 48), C.tapis, SOL + 0.01);
  aplat(new THREE.RingGeometry(3.6, 4.2, 48), C.passivite, SOL + 0.02);
  aplat(new THREE.RingGeometry(0.45, 0.6, 32), C.blanc, SOL + 0.02);

  // Chemins pavés : de la place à chaque porte.
  for (const b of BATIMENTS) {
    const dx = b.porte.x, dz = b.porte.z, long = Math.hypot(dx, dz) - 7;
    if (long <= 0) continue;
    const ang = Math.atan2(dx, dz), milieu = 7 + long / 2;
    const chemin = new THREE.Mesh(new THREE.PlaneGeometry(2.2, long + 1), mat(C.pave, 0.85));
    chemin.rotation.x = -Math.PI / 2; chemin.rotation.z = ang;
    chemin.position.set(Math.sin(ang) * milieu, SOL + 0.005, Math.cos(ang) * milieu);
    chemin.receiveShadow = true;
    scene.add(chemin);
  }

  // ---------- Maisons (volumes simples, chacune reconnaissable à un détail) ----------
  for (const b of BATIMENTS) {
    const couleur = COULEURS[b.id] ?? C.bois;
    if (b.id === 'quetes') { // grand panneau en bois sur deux poteaux, feuilles épinglées
      bloc(0.25, 2.4, 0.25, C.tronc, b.x - b.l / 2 + 0.3, SOL + 1.2, b.z);
      bloc(0.25, 2.4, 0.25, C.tronc, b.x + b.l / 2 - 0.3, SOL + 1.2, b.z);
      bloc(b.l, 1.5, 0.2, couleur, b.x, SOL + 1.6, b.z);
      for (let i = 0; i < 4; i++) bloc(0.5, 0.6, 0.05, C.blanc, b.x - 1.1 + i * 0.75, SOL + 1.6 + (i % 2) * 0.2, b.z + 0.13, false);
      continue;
    }
    if (b.id === 'lettres') { // boîte aux lettres dorée sur un poteau
      bloc(0.18, 1.1, 0.18, C.tronc, b.x, SOL + 0.55, b.z);
      bloc(b.l, 0.7, b.p, couleur, b.x, SOL + 1.35, b.z);
      continue;
    }
    if (b.rond) { // kiosque rond, toit conique
      const corps = new THREE.Mesh(new THREE.CylinderGeometry(b.l / 2, b.l / 2, b.h, 20), mat(couleur));
      corps.position.set(b.x, SOL + b.h / 2, b.z); corps.castShadow = true;
      const toit = new THREE.Mesh(new THREE.ConeGeometry(b.l / 2 + 0.5, 1.6, 20), mat(C.tapis));
      toit.position.set(b.x, SOL + b.h + 0.8, b.z); toit.castShadow = true;
      scene.add(corps, toit);
    } else {
      bloc(b.l, b.h, b.p, couleur, b.x, SOL + b.h / 2, b.z);
      // Toit à deux pentes (prisme), un peu plus large que les murs.
      const toit = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), mat(b.id === 'club' ? C.or : C.toit));
      toit.scale.set((b.l + 0.4) * Math.SQRT1_2, 1.3, (b.p + 0.4) * Math.SQRT1_2);
      toit.rotation.y = Math.PI / 4;
      toit.position.set(b.x, SOL + b.h + 0.65, b.z);
      toit.castShadow = true;
      scene.add(toit);
    }
    // Porte, sur le mur qui fait face à sa bulle.
    const vx = Math.sign(Math.round(b.porte.x - b.x)), vz = Math.sign(Math.round(b.porte.z - b.z));
    const porte = new THREE.Mesh(new THREE.BoxGeometry(vx ? 0.1 : 1.3, 2, vz ? 0.1 : 1.3), mat(C.porte, 0.6));
    porte.position.set(
      b.x + (b.rond ? vx * b.l / 2 : vx * (b.l / 2 + 0.05)),
      SOL + 1,
      b.z + (b.rond ? vz * b.l / 2 : vz * (b.p / 2 + 0.05)),
    );
    scene.add(porte);
    // Détails : auvent rayé de la boutique, lueur de la forge, fenêtres du club, ponton et ferry du port.
    if (b.id === 'boutique') for (let i = 0; i < 6; i++) { // auvent rayé rouge et blanc au-dessus de la porte
      const bande = bloc(1, 0.08, b.p * 0.8 / 6, i % 2 ? C.blanc : 0xe5394a, b.x - b.l / 2 - 0.4, SOL + 3.1, b.z - b.p * 0.4 + (i + 0.5) * b.p * 0.8 / 6, false);
      bande.rotation.z = -0.35;
    }
    if (b.id === 'forge') {
      const lueur = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.6), new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff7a1a, emissiveIntensity: 1.6 }));
      lueur.position.set(b.x + b.l / 2 + 0.06, SOL + 2.4, b.z - 1.4);
      scene.add(lueur);
      bloc(0.6, 1.6, 0.6, 0x2a2a2a, b.x - 1.4, SOL + b.h + 1.2, b.z - 1.2); // cheminée
    }
    if (b.id === 'club') for (const fx of [-3.2, 3.2]) bloc(2.2, 1.6, 0.1, C.bleuCoin, b.x + fx, SOL + 2.6, b.z + b.p / 2 + 0.05, false);
    if (b.id === 'port') {
      bloc(3, 0.3, 9, C.bois, b.x + 4, SOL - 0.2, b.z + 4.5); // ponton
      const coque = bloc(4, 1.6, 10, 0xeef2f8, b.x + 9, 0.6, b.z + 9);
      coque.castShadow = true;
      bloc(3.2, 1.4, 4, C.tapis, b.x + 9, 2.1, b.z + 8); // cabine du ferry
    }
  }

  // Arbres pour se repérer, en couronne autour du village (jamais sur une maison ni un chemin du port).
  const geoTronc = new THREE.CylinderGeometry(0.25, 0.35, 2.2, 8);
  const geoFeuilles = new THREE.ConeGeometry(1.6, 3.2, 10);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + 0.11, r = 21 + (i % 3) * 2.2;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > 18 && Math.abs(x) < 9) continue; // devant le port
    if (BATIMENTS.some((b) => Math.abs(x - b.x) < b.l / 2 + 2.5 && Math.abs(z - b.z) < b.p / 2 + 2.5)) continue;
    const tronc = new THREE.Mesh(geoTronc, mat(C.tronc));
    tronc.position.set(x, SOL + 1.1, z); tronc.castShadow = true;
    const feuilles = new THREE.Mesh(geoFeuilles, mat(C.feuillage));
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

  let perso: Personnage = { ...nouveauPersonnage(), x: DEPART.x, z: DEPART.z, angle: Math.PI }; // face au nord, vers la place
  const cam = placeCamera(perso);
  camera.position.set(cam.x, cam.y, cam.z);
  const vise = new THREE.Vector3(perso.x, SOL, perso.z);

  // ---------- Noms des maisons (au-dessus d'elles, quand on s'approche) et bulle « Entrer » ----------
  const etiquettes = BATIMENTS.map((b) => {
    const e = document.createElement('div');
    e.className = 'monde-etiquette';
    e.textContent = b.nom;
    e.hidden = true;
    conteneur.append(e);
    return { b, e, pos: new THREE.Vector3(b.x, SOL + b.h + 1.1, b.z) };
  });
  const bulle = document.createElement('button');
  bulle.type = 'button';
  bulle.className = 'monde-bulle';
  bulle.hidden = true;
  conteneur.append(bulle);
  let devant: Batiment | null = null;
  const entrer = () => { if (devant) options.ouvrir?.(devant); };
  bulle.addEventListener('click', entrer);

  // ---------- Doigt ----------
  const doigt = { actif: false, x0: 0, y0: 0, x: 0, y: 0, id: -1 };
  const repere = document.createElement('div');
  repere.className = 'monde-repere';
  repere.hidden = true;
  conteneur.append(repere);
  const toile = rendu.domElement;
  const commencer = (id: number, x: number, y: number) => {
    Object.assign(doigt, { actif: true, x0: x, y0: y, x, y, id });
    repere.style.left = `${x}px`; repere.style.top = `${y}px`; repere.hidden = false;
  };
  const finir = () => { doigt.actif = false; repere.hidden = true; };
  // Deux façons d'écouter le doigt : les événements tactiles (téléphones, y compris dans une page intégrée comme
  // l'aperçu claude.ai, où le défilement de la page autour pourrait sinon voler le geste) et, sans écran tactile,
  // la souris (ordinateur). Les écouteurs sont posés sur toute la zone du monde, pas seulement sur l'image 3D.
  const tactile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const surBouton = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('button, a');
  const tDebut = (e: TouchEvent) => {
    if (surBouton(e.target)) return;
    e.preventDefault();
    if (doigt.actif) return;
    const t = e.changedTouches[0];
    commencer(t.identifier, t.clientX, t.clientY);
  };
  const tBouge = (e: TouchEvent) => {
    if (!doigt.actif) return;
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) if (t.identifier === doigt.id) { doigt.x = t.clientX; doigt.y = t.clientY; }
  };
  const tFin = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (t.identifier === doigt.id) finir(); };
  const appui = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && tactile) return; // déjà géré par les événements tactiles
    if (doigt.actif || surBouton(e.target)) return;
    toile.setPointerCapture?.(e.pointerId);
    commencer(e.pointerId, e.clientX, e.clientY);
  };
  const glisse = (e: PointerEvent) => { if (doigt.actif && e.pointerId === doigt.id) { doigt.x = e.clientX; doigt.y = e.clientY; } };
  const lache = (e: PointerEvent) => { if (e.pointerId === doigt.id) finir(); };
  const zone = conteneur;
  zone.addEventListener('touchstart', tDebut, { passive: false });
  zone.addEventListener('touchmove', tBouge, { passive: false });
  zone.addEventListener('touchend', tFin);
  zone.addEventListener('touchcancel', tFin);
  zone.addEventListener('pointerdown', appui);
  window.addEventListener('pointermove', glisse);
  window.addEventListener('pointerup', lache);
  window.addEventListener('pointercancel', lache);

  // ---------- Taille de l'écran ----------
  let largeur = 1, hauteur = 1;
  const ajuster = () => {
    largeur = conteneur.clientWidth || window.innerWidth; hauteur = conteneur.clientHeight || window.innerHeight;
    rendu.setSize(largeur, hauteur);
    camera.aspect = largeur / hauteur;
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
  const ecran = new THREE.Vector3();
  let avant = performance.now(), boucle = 0;
  const image = (maintenant: number) => {
    const dt = (maintenant - avant) / 1000;
    avant = maintenant;
    perso = avancerSurIle(perso, doigt.actif ? doigt.x - doigt.x0 : 0, doigt.actif ? doigt.y - doigt.y0 : 0, dt, BATIMENTS);
    corps.position.set(perso.x, SOL, perso.z);
    corps.rotation.y = perso.angle;
    capsule.position.y = 0.9 + (perso.vitesse ? Math.abs(Math.sin(maintenant / 1000 * perso.vitesse * 2.2)) * 0.12 : 0);
    const c = placeCamera(perso);
    camera.position.set(rapprocher(camera.position.x, c.x, dt), c.y, rapprocher(camera.position.z, c.z, dt));
    vise.set(rapprocher(vise.x, perso.x, dt), SOL, rapprocher(vise.z, perso.z, dt));
    camera.lookAt(vise);
    soleil.position.set(perso.x - 20, 35, perso.z + 15);
    soleil.target.position.set(perso.x, 0, perso.z);
    camera.updateMatrixWorld();

    // Noms des maisons proches, placés au-dessus d'elles à l'écran.
    for (const t of etiquettes) {
      const loin = Math.hypot(perso.x - t.b.x, perso.z - t.b.z) > R.distanceEtiquette;
      ecran.copy(t.pos).project(camera);
      const visible = !loin && ecran.z < 1 && Math.abs(ecran.x) < 1.1 && Math.abs(ecran.y) < 1.1;
      t.e.hidden = !visible;
      if (visible) t.e.style.transform = `translate(${Math.min(Math.max(((ecran.x + 1) / 2) * largeur, 70), largeur - 70)}px, ${Math.max(((1 - ecran.y) / 2) * hauteur, 90)}px) translate(-50%, -100%)`;
    }
    // Bulle « Entrer » devant une porte.
    const proche = batimentProche(perso, BATIMENTS);
    if (proche !== devant) {
      devant = proche;
      bulle.hidden = !proche;
      if (proche) bulle.textContent = proche.ecran ? `Entrer · ${proche.nom}` : proche.nom;
    }

    rendu.render(scene, camera);
    images++;
    if (maintenant - depuis >= 1000) { ips.textContent = `${Math.round(images * 1000 / (maintenant - depuis))} i/s`; images = 0; depuis = maintenant; }
    boucle = requestAnimationFrame(image);
  };
  boucle = requestAnimationFrame(image);

  return {
    placer(x: number, z: number) {
      perso = { ...perso, x, z, vitesse: 0 };
      const c2 = placeCamera(perso);
      camera.position.set(c2.x, c2.y, c2.z);
      vise.set(x, SOL, z);
    },
    arreter() {
      cancelAnimationFrame(boucle);
      observateur.disconnect();
      zone.removeEventListener('touchstart', tDebut);
      zone.removeEventListener('touchmove', tBouge);
      zone.removeEventListener('touchend', tFin);
      zone.removeEventListener('touchcancel', tFin);
      zone.removeEventListener('pointerdown', appui);
      window.removeEventListener('pointermove', glisse);
      window.removeEventListener('pointerup', lache);
      window.removeEventListener('pointercancel', lache);
      bulle.removeEventListener('click', entrer);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); });
      mats.forEach((m) => m.dispose());
      rendu.dispose();
      toile.remove(); repere.remove(); ips.remove(); bulle.remove();
      etiquettes.forEach((t) => t.e.remove());
    },
  };
}
