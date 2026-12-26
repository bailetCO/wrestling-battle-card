// La scène d'un clip à deux (combats 3D, lot 0, étapes 2 à 5 ; Corentin, 14/12/2026). Affichage seulement : deux
// lutteurs à squelette jouent une prise (src/moteur/clip-a-deux.ts) avec la sensation d'impact (src/moteur/impact.ts),
// sur un tapis de club dans la pénombre. Un seul moteur d'affichage 3D pour tout le jeu des clips : il est gardé et
// réutilisé d'une ouverture à l'autre (l'iPhone n'aime pas qu'on en crée plusieurs). Les prises sont lues dans leur
// fichier (public/clips/, chargé à la première demande puis gardé) ; en attendant, ou s'il manque, elles sont calculées.
import * as THREE from 'three';
import { type Version } from '../moteur/clip-a-deux';
import { REGLES } from '../moteur/config';
import { dureeAvecArrets, impactA, largeurVue } from '../moteur/impact';
import { HAUTEUR_PERSONNAGE } from './modeles';
import { creerLutteur, creerPoussiere, dureeDe, instantDe, poserLutteur, prechargerPrise, rendeur, viderScene } from './lutteurs3d';

export { prechargerPrise };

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

export interface OptionsClip { attaquant?: string; defenseur?: string; sol?: string; calme?: boolean;
  /** Plus de place au-dessus d'eux (en tailles de lutteur) : la hauteur montrée, et la hauteur visée. Pour les prises où l'un est soulevé à bout de bras. */ cadre?: { hauteur: number; vise: number } }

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
  let fini = false;
  const lutteurs = [creerLutteur(scene, o.attaquant ?? 'aventurier-sport', 0xc8402f, () => fini), creerLutteur(scene, o.defenseur ?? 'malik', 0x2f62c8, () => fini)];
  const poussiere = creerPoussiere(scene, o.sol ?? 'tapis');

  // La caméra de côté, un peu basse ; l'impact la rapproche.
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  const cadrer = () => {
    const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight);
    r.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix();
  };
  const taille = new ResizeObserver(cadrer); taille.observe(conteneur); cadrer();
  const calme = o.calme ?? !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const LARGEUR = 5.2, HAUTEUR = (o.cadre?.hauteur ?? 1.32) * T; // ce que la caméra doit montrer, en mètres
  const VISE_Y = (o.cadre?.vise ?? 0.46) * T; // la hauteur visée : un lutteur porté sur l'épaule reste entier dans l'image
  let instant: { action: string; version: Version; t: number } | null = null, boucle = 0, vueFace = false;
  const poser = () => {
    if (!instant) return;
    const { action, version, t } = instant, eff = impactA(action, version, t, calme);
    const I = instantDe(action, version, eff.tClip);
    if (!I) return;
    // Le milieu des deux bassins reste au centre de l'image : le tapis ne bouge pas, les lutteurs avancent vraiment dessus (un
    // pied posé reste à sa place), et la caméra les suit (`suivi`, `suiviX` : depuis le milieu du départ).
    const seul = I.seul, suivi = I.z, suiviX = I.x;
    lutteurs[1].g.visible = !seul;
    I.postures.forEach((p, j) => poserLutteur(lutteurs[j], p));
    // Caméra : de côté (x), regarde le milieu des deux ; secousse en pixels convertie en petit décalage de visée.
    // Recule juste assez pour que la scène (LARGEUR m de large, HAUTEUR m de haut) tienne, téléphone debout compris.
    const demiV = THREE.MathUtils.degToRad(camera.fov / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const S = REGLES.combat3d.clips.solo, [largeur, hauteur] = seul ? [S.largeur, S.hauteur] : [LARGEUR, HAUTEUR];
    const d = Math.max((largeur * largeurVue(action, version, eff.tClip)) / 2 / Math.tan(demiH), hauteur / 2 / Math.tan(demiV)) / (1 + eff.zoom * 2.5);
    if (vueFace) camera.position.set(suiviX + d * 0.12, 0.95 + d * 0.22, suivi - d * 0.98); else camera.position.set(suiviX + d * 0.94, 0.95 + d * 0.22, suivi + d * 0.34);
    camera.lookAt(suiviX, VISE_Y, suivi);
    eclairer(suiviX, suivi); // la lumière les suit aussi
    camera.setViewOffset(r.domElement.width, r.domElement.height, eff.secousse[0] * r.getPixelRatio(), eff.secousse[1] * r.getPixelRatio(), r.domElement.width, r.domElement.height);
    poussiere(eff.poussiere, eff.tClip, suiviX, suivi);
  };
  const dessiner = () => { boucle = requestAnimationFrame(dessiner); poser(); r.render(scene, camera); };
  dessiner();

  let enCours: { fin: () => void } | null = null;
  return {
    groupes: lutteurs.map((l) => l.g),
    vue: (v) => { vueFace = v === 'face'; },
    prets: () => Promise.all(lutteurs.map((l) => l.charge)).then(() => undefined),
    figer: (action, version, t) => { enCours?.fin(); instant = { action, version, t }; poser(); r.render(scene, camera); },
    jouer: (action, version, vitesse = 1) => prechargerPrise(action).then(() => new Promise<void>((ok) => {
      enCours?.fin();
      const debut = performance.now(), total = dureeAvecArrets(action, version, dureeDe(action, version));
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
      viderScene(scene);
      if (r.domElement.parentElement === conteneur) r.domElement.remove(); // le moteur d'affichage est gardé pour la prochaine fois (et déjà repris, si une autre fenêtre vient de s'ouvrir)
    },
  };
}
