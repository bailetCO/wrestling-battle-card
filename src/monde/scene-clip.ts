// La scène d'un clip à deux (combats 3D, lot 0, étapes 2 à 5 ; Corentin, 14/12/2026). Affichage seulement : deux
// lutteurs à squelette jouent une prise (src/moteur/clip-a-deux.ts) avec la sensation d'impact (src/moteur/impact.ts),
// sur un tapis de club dans la pénombre. Un seul moteur d'affichage 3D pour tout le jeu des clips : il est gardé et
// réutilisé d'une ouverture à l'autre (l'iPhone n'aime pas qu'on en crée plusieurs). Les prises sont lues dans leur
// fichier (public/clips/, chargé à la première demande puis gardé) ; en attendant, ou s'il manque, elles sont calculées.
import * as THREE from 'three';
import { doigts, estSolo, imageClip, dureeClip, type Version } from '../moteur/clip-a-deux';
import { avanceesAction } from '../moteur/action-monde';
import { cacheClips, dureeFichier, imageFichier, type FichierClip } from '../moteur/clip-fichier';
import { REGLES } from '../moteur/config';
import { dureeAvecArrets, impactA, largeurVue, poussiereDu } from '../moteur/impact';
import { chargerModeleNomme, HAUTEUR_PERSONNAGE, NOMS_MODELES, pantinDe, poserPantin, type Pantin } from './modeles';
import { doigtsDe, fermerMain, type Doigts } from './doigts';

const F = REGLES.combat3d.fichiers;
/** Les prises déjà téléchargées (une seule fois chacune, pour tout le jeu). */
const prises = cacheClips((action) => fetch(`${import.meta.env.BASE_URL}${F.dossier}${action}.json`).then((r) => {
  if (!r.ok) throw new Error(`prise ${action} : ${r.status}`);
  return r.json() as Promise<FichierClip>;
}));
/** Télécharge une prise à l'avance (sans attendre de la jouer). Un échec n'empêche rien : elle sera calculée. */
export const prechargerPrise = (action: string): Promise<boolean> => prises.obtenir(action).then(() => true, () => false);
const duree = (action: string, version: Version) => { const f = prises.deja(action); return f ? dureeFichier(f, version) : dureeClip(action, version); };
const image = (action: string, version: Version, t: number) => { const f = prises.deja(action); return f ? imageFichier(f, version, t) : imageClip(action, version, t, F.ecartDepart); };

let rendu: THREE.WebGLRenderer | null = null;
/** Le moteur d'affichage partagé (créé une fois). */
function rendeur(): THREE.WebGLRenderer {
  if (!rendu) {
    rendu = new THREE.WebGLRenderer({ antialias: true });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    rendu.shadowMap.enabled = true;
    rendu.shadowMap.type = THREE.PCFSoftShadowMap;
    rendu.domElement.className = 'clip-toile';
  }
  return rendu;
}

export interface ClipLance {
  /** Joue une version d'une prise, du début ; se résout à la fin (la dernière pose reste). */
  jouer: (action: string, version: Version, vitesse?: number) => Promise<void>;
  /** Pour les essais et les photos : montre l'instant `t` (temps réel) d'une version, sans la jouer. */
  figer: (action: string, version: Version, t: number) => void;
  /** Pour les essais : les deux lutteurs affichés (mesurer les vrais os et les vraies semelles). */
  groupes: THREE.Object3D[];
  /** Pour les essais : la vue de côté (celle du jeu) ou de face. */
  vue: (v: 'profil' | 'face') => void;
  /** Les deux modèles sont chargés. */
  prets: () => Promise<void>;
  arreter: () => void;
}

export interface OptionsClip { attaquant?: string; defenseur?: string; sol?: string; calme?: boolean }

const trouver = (nom: string) => NOMS_MODELES.find((n) => n === nom || n.replace(/\.glb$/, '') === nom) ?? null;

export function lancerClip(conteneur: HTMLElement, o: OptionsClip = {}): ClipLance {
  const r = rendeur(), T = HAUTEUR_PERSONNAGE;
  conteneur.append(r.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1226);
  scene.fog = new THREE.Fog(0x0b1226, 9, 22);
  scene.add(new THREE.HemisphereLight(0xbfd2ff, 0x2a2030, 0.9));
  // Le cône de lumière chaude du club, au-dessus du tapis.
  const cone = new THREE.SpotLight(0xffe2b0, 60, 18, 0.62, 0.45, 1.2);
  const eclairer = (x: number, z: number) => { cone.position.set(x + 0.5, 7.5, z + 1.5); cone.target.position.set(x, 0, z); };
  eclairer(0, 0);
  cone.castShadow = true; cone.shadow.mapSize.set(1024, 1024);
  scene.add(cone, cone.target);
  const plat = (g: THREE.BufferGeometry, couleur: number, y: number) => {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.92 }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); return m;
  };
  plat(new THREE.PlaneGeometry(40, 40), 0x2a2b33, -0.01); // le parquet de la salle
  plat(new THREE.CircleGeometry(5.2, 64), 0x2456a6, 0);
  plat(new THREE.CircleGeometry(4.5, 64), 0xd8572f, 0.004);
  plat(new THREE.CircleGeometry(3.5, 64), 0xe9b93a, 0.008);
  plat(new THREE.RingGeometry(0.48, 0.56, 40), 0xd8572f, 0.012);

  // Les deux lutteurs : rouge (le joueur, l'attaquant) et bleu. Silhouette en attendant le modèle.
  const lutteurs = ([0, 1] as const).map((j) => {
    const g = new THREE.Group();
    const secours = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, T - 0.52, 4, 12), new THREE.MeshStandardMaterial({ color: j === 0 ? 0xc8402f : 0x2f62c8 }));
    secours.position.y = T / 2; secours.castShadow = true; g.add(secours); scene.add(g);
    return { g, secours, pantin: null as Pantin | null, doigts: { Gauche: [], Droit: [] } as Doigts };
  });
  let fini = false;
  const charges = [o.attaquant ?? 'aventurier-sport', o.defenseur ?? 'malik'].map((nom, j) => {
    const n = trouver(nom);
    if (!n) return Promise.resolve();
    return chargerModeleNomme(n).then((m) => {
      if (fini) return;
      const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
      if (h > 0.01) m.scale.multiplyScalar(T / h);
      m.position.y = -new THREE.Box3().setFromObject(m).min.y;
      m.traverse((x) => { if ((x as THREE.Mesh).isMesh) { x.castShadow = true; x.frustumCulled = false; } });
      lutteurs[j].g.remove(lutteurs[j].secours); lutteurs[j].g.add(m); lutteurs[j].pantin = pantinDe(m); lutteurs[j].doigts = doigtsDe(m);
    }, () => { /* la silhouette reste */ });
  });

  // La poussière : quelques grains qui jaillissent du sol à l'impact (couleur et quantité selon l'arène).
  const P = poussiereDu(o.sol ?? 'tapis'), N = 90;
  const grains = new THREE.BufferGeometry(), depart = new Float32Array(N * 3), vitesse = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 * 7.3, v = 0.6 + ((i * 37) % 11) / 11; vitesse.set([Math.cos(a) * v, 0.8 + ((i * 13) % 7) / 7, Math.sin(a) * v], i * 3); }
  grains.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const poussiere = new THREE.Points(grains, new THREE.PointsMaterial({ color: P.couleur, size: 0.07, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(poussiere);

  // La caméra de côté, un peu basse ; l'impact la rapproche.
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  const cadrer = () => {
    const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight);
    r.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix();
  };
  const taille = new ResizeObserver(cadrer); taille.observe(conteneur); cadrer();
  const calme = o.calme ?? !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const AXE_Y = new THREE.Vector3(0, 1, 0), AXE_X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion();
  const ECART0 = F.ecartDepart; // tailles entre les deux au départ (la garde de la double jambe)
  const LARGEUR = 5.2, HAUTEUR = 1.32 * T; // ce que la caméra doit montrer, en mètres
  const VISE_Y = 0.46 * T; // la hauteur visée : un lutteur porté sur l'épaule reste entier dans l'image
  let instant: { action: string; version: Version; t: number } | null = null, boucle = 0, coup = -1, vueFace = false;
  const poser = () => {
    if (!instant) return;
    const { action, version, t } = instant, eff = impactA(action, version, t, calme);
    const pose = image(action, version, Math.min(eff.tClip, duree(action, version)));
    if (!pose) return;
    const av = avanceesAction(pose, ECART0), zA = av.attaquant * T, zD = (ECART0 - av.defenseur) * T;
    // Le milieu des deux bassins (pas des pieds : un corps couché a ses pieds loin de lui) reste au centre de l'image.
    const B = REGLES.combat3d.clips.gabarit.pivots.bassin * T, versBassin = (p: typeof pose.attaquant, angle: number, vers: (a: number) => number = Math.cos) => B * Math.sin(p.penche) * vers(angle + (p.tourne ?? 0));
    const seul = estSolo(action), milieu = seul ? zA + versBassin(pose.attaquant, 0) : (zA + versBassin(pose.attaquant, 0) + zD + versBassin(pose.defenseur, Math.PI)) / 2;
    lutteurs[1].g.visible = !seul;
    // Le tapis ne bouge pas : les lutteurs avancent ou reculent vraiment dessus (un pied posé reste à sa place), et la
    // caméra les suit (`suivi`, `suiviX` : depuis le milieu du départ).
    const mains = doigts(action, version, eff.tClip), centre = seul ? 0 : (ECART0 / 2) * T, suivi = milieu - centre;
    const suiviX = seul ? (pose.attaquant.cote ?? 0) * T + versBassin(pose.attaquant, 0, Math.sin) : ((pose.attaquant.cote ?? 0) * T + versBassin(pose.attaquant, 0, Math.sin) + (pose.defenseur.cote ?? 0) * T + versBassin(pose.defenseur, Math.PI, Math.sin)) / 2;
    for (const [j, p, z, angle] of [[0, pose.attaquant, zA, 0], [1, pose.defenseur, zD, Math.PI]] as const) {
      const L = lutteurs[j];
      L.g.position.set((p.cote ?? 0) * T, p.haut * T, z - centre);
      L.g.quaternion.setFromAxisAngle(AXE_Y, angle + (p.tourne ?? 0)).multiply(q.setFromAxisAngle(AXE_X, p.penche)).multiply(q.setFromAxisAngle(AXE_Y, p.roule ?? 0));
      if (L.pantin) poserPantin(L.pantin, p.pieces);
      for (const cote of ['Gauche', 'Droit'] as const) fermerMain(L.doigts, cote, p.pieces['poing' + cote] ?? mains[j === 0 ? 'attaquant' : 'defenseur'][cote], p.pieces['pointe' + cote]);
    }
    // Caméra : de côté (x), regarde le milieu des deux ; secousse en pixels convertie en petit décalage de visée.
    // Recule juste assez pour que la scène (LARGEUR m de large, HAUTEUR m de haut) tienne, téléphone debout compris.
    const demiV = THREE.MathUtils.degToRad(camera.fov / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const S = REGLES.combat3d.clips.solo, [largeur, hauteur] = seul ? [S.largeur, S.hauteur] : [LARGEUR, HAUTEUR];
    const d = Math.max((largeur * largeurVue(action, version, eff.tClip)) / 2 / Math.tan(demiH), hauteur / 2 / Math.tan(demiV)) / (1 + eff.zoom * 2.5);
    if (vueFace) camera.position.set(suiviX + d * 0.12, 0.95 + d * 0.22, suivi - d * 0.98); else camera.position.set(suiviX + d * 0.94, 0.95 + d * 0.22, suivi + d * 0.34);
    camera.lookAt(suiviX, VISE_Y, suivi);
    eclairer(suiviX, suivi); // la lumière les suit aussi
    camera.setViewOffset(r.domElement.width, r.domElement.height, eff.secousse[0] * r.getPixelRatio(), eff.secousse[1] * r.getPixelRatio(), r.domElement.width, r.domElement.height);
    // La poussière : relancée à chaque nouvel instant fort, entre les pieds des deux.
    const pos = grains.getAttribute('position') as THREE.BufferAttribute, age = 1 - eff.poussiere;
    if (eff.poussiere > 0.98 && coup !== Math.round(eff.tClip * 100)) { coup = Math.round(eff.tClip * 100); poussiere.position.set(suiviX, 0, suivi); for (let i = 0; i < N; i++) depart.set([(((i * 7) % 9) / 9 - 0.5) * 0.5, 0.02, (((i * 5) % 9) / 9 - 0.5) * 0.6], i * 3); }
    for (let i = 0; i < N; i++) pos.setXYZ(i, depart[i * 3] + vitesse[i * 3] * age * 0.6, depart[i * 3 + 1] + vitesse[i * 3 + 1] * age * 0.5 - age * age * 0.3, depart[i * 3 + 2] + vitesse[i * 3 + 2] * age * 0.6);
    pos.needsUpdate = true;
    (poussiere.material as THREE.PointsMaterial).opacity = eff.poussiere * P.quantite * 0.9;
  };
  const dessiner = () => { boucle = requestAnimationFrame(dessiner); poser(); r.render(scene, camera); };
  dessiner();

  let enCours: { fin: () => void } | null = null;
  return {
    groupes: lutteurs.map((l) => l.g),
    vue: (v) => { vueFace = v === 'face'; },
    prets: () => Promise.all(charges).then(() => undefined),
    figer: (action, version, t) => { enCours?.fin(); instant = { action, version, t }; poser(); r.render(scene, camera); },
    jouer: (action, version, vitesse = 1) => prechargerPrise(action).then(() => new Promise<void>((ok) => {
      enCours?.fin();
      const debut = performance.now(), total = dureeAvecArrets(action, version, duree(action, version));
      const minuteur = setInterval(() => {
        const t = ((performance.now() - debut) / 1000) * vitesse;
        instant = { action, version, t: Math.min(t, total) };
        if (t >= total) arret();
      }, 1000 / 60);
      const arret = () => { clearInterval(minuteur); enCours = null; ok(); };
      enCours = { fin: arret };
      instant = { action, version, t: 0 };
    })),
    arreter: () => {
      fini = true; enCours?.fin(); cancelAnimationFrame(boucle); taille.disconnect();
      scene.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh && !(x as THREE.Points).isPoints) return; m.geometry.dispose(); for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose(); });
      r.domElement.remove(); // le moteur d'affichage est gardé pour la prochaine fois
    },
  };
}
