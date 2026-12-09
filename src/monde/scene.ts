// Monde ouvert : l'affichage en 3D avec Three.js.
// Étape 1 : un personnage simple (capsule bleue) qui marche quand on glisse le doigt, une caméra qui le suit.
// Étape 2 : l'Île principale en volumes simples (src/monde/ile-principale.ts), collisions, noms, bulle d'interaction.
// Étape 3b : des lieux (src/monde/lieux.ts). « Entrer » téléporte dans la salle du bâtiment ; dedans, des meubles et
// des personnages : « Utiliser » ouvre un écran actuel du jeu, « Parler » ouvre une boîte de dialogue, « Sortir » ramène
// devant la porte. Refonte, étape A : « Utiliser » et « Parler » ne dessinent plus rien ici, ils préviennent la page
// (options.ouvrir), qui ouvre la fenêtre d'interaction et fige le personnage (figer). La logique est dans src/moteur/monde.ts (testée) ; les chiffres dans REGLES.monde.
// Dans le jeu, ce fichier est construit à part (monde.js) : un joueur qui n'ouvre pas le monde ne le télécharge pas.

import * as THREE from 'three';
import { aUnModele, chargerModele, HAUTEUR_PERSONNAGE } from './modeles';
import { REGLES } from '../moteur/config';
import { avancerPnj, avancerTour, circuitDe, departPnj, departTour, zonePnj, type EtatPnj, type EtatTour, type ZonePnj } from '../moteur/pnj';
import { avancerSurIle, batimentProche, collisionner, nouveauPersonnage, ouvreFenetre, placeCamera, rapprocher, rapprocherZoom, zoomVoulu, decalageVue, decorDuLieu, type Decor, verbeDe, type Batiment, type Lieu, type Personnage, cibleAlerte, etiquetteSousBoutons, etiquettesSerrees, largeurEtiquette, type ZoneBoutons } from '../moteur/monde';
import { creerHasard } from '../moteur/hasard';
import { COULEURS } from './ile-principale';
import { LIEUX } from './lieux';

export interface EtatMonde { lieu: string; x: number; z: number }
// placer : met le personnage à un endroit du lieu actuel (essais). etat : où il est (pour y revenir plus tard).
// figer : une section est ouverte par-dessus le monde, le personnage ne bouge plus et la bulle se cache.
// alertes : les éléments du lieu où quelque chose attend le joueur (signe animé sur leur nom).
export interface MondeLance { arreter: () => void; placer: (x: number, z: number) => void; etat: () => EtatMonde; figer: (oui: boolean) => void; ouvrir: (id: string) => Promise<{ x: number; y: number } | null>; refermer: () => void; nommer: (id: string, nom: string) => void; voyager: (lieu: string, objet: string) => void; feter: () => void; fleche: (oui: boolean) => void; alertes: (ids: string[]) => void; cacher: (ids: string[]) => void }
export interface OptionsMonde {
  // Le joueur arrive devant un élément qui a une petite fenêtre (meuble, panneau, personnage), ou s'en éloigne
  // (null) : la page affiche ou retire la fenêtre. Les portes et paillassons gardent la bulle, gérée ici.
  devant?: (b: Batiment | null) => void;
  depart?: EtatMonde | null; // reprendre là où le joueur était
  surLieu?: (nom: string, id: string) => void; // le lieu a changé
  caches?: string[]; // les éléments à ne pas montrer dès le départ (un fantôme battu ne réapparaît pas au retour dans le jeu)
}

// Couleurs de la direction artistique WBC (fiche de style).
const C = { mer: 0x1f9fb4, merProfonde: 0x0b3b6b, sable: 0xe8d39b, herbe: 0x4f8a5b, tapis: 0x17396f, passivite: 0xf2a33a, blanc: 0xeef2f8, bleuCoin: 0x5fb0ff, rougeCoin: 0xe5394a, ciel: 0x9fd6f0, tronc: 0x7a4f2e, feuillage: 0x2f6b3d, pave: 0xcdb991, toit: 0x5a3b2a, bois: 0x8a6a4a, or: 0xe8b64c, porte: 0x2a1a12, parquet: 0xb08a5a, mur: 0x24365f, nuit: 0x061127, peau: 0xc98f62, vert: 0x4cd38a };
const SOL = 0.88; // hauteur du sol où marche le personnage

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
  const camera = new THREE.PerspectiveCamera(R.camera.champ, 1, 0.1, 400);
  scene.add(new THREE.HemisphereLight(0xdff3ff, 0x3a5a3a, 1.1));
  const soleil = new THREE.DirectionalLight(0xffe2b0, 2.2);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024);
  const ombre = soleil.shadow.camera;
  ombre.left = -24; ombre.right = 24; ombre.top = 24; ombre.bottom = -24; ombre.near = 1; ombre.far = 100;
  scene.add(soleil, soleil.target);

  // ---------- Outils de construction (tout va dans « decor », vidé à chaque changement de lieu) ----------
  let decor = new THREE.Group();
  let caches = new Set<string>(options.caches ?? []); // éléments à ne pas montrer (fantômes battus)
  let presents: Batiment[] = [];
  const visibles = (): Batiment[] => lieu.objets.filter((b) => !caches.has(b.id));
  scene.add(decor);
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: number, rugosite = 0.9, lueur = 0) => {
    const cle = `${color}-${rugosite}-${lueur}`;
    let m = mats.get(cle);
    if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rugosite, emissive: lueur ? color : 0, emissiveIntensity: lueur }); mats.set(cle, m); }
    return m;
  };
  // Les volumes de chaque élément du lieu, pour pouvoir l'animer (un coffre qui s'ouvre).
  const volumes = new Map<string, THREE.Mesh[]>();
  let courant: string | null = null;
  const poser = (m: THREE.Mesh, x: number, y: number, z: number, ombres = true) => {
    m.position.set(x, y, z); m.castShadow = ombres; m.receiveShadow = true;
    decor.add(m);
    if (courant) volumes.set(courant, [...(volumes.get(courant) ?? []), m]);
    return m;
  };
  const bloc = (l: number, h: number, p: number, color: number, x: number, y: number, z: number, ombres = true) =>
    poser(new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(color)), x, y, z, ombres);
  const aplat = (geo: THREE.BufferGeometry, color: number, y: number, x = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat(color, 0.8));
    m.rotation.x = -Math.PI / 2;
    return poser(m, x, y, z, false);
  };
  const tapisLutte = (x: number, z: number, r: number, y: number) => {
    aplat(new THREE.CircleGeometry(r, 48), C.tapis, y, x, z);
    aplat(new THREE.RingGeometry(r * 0.72, r * 0.84, 48), C.passivite, y + 0.01, x, z);
    aplat(new THREE.RingGeometry(r * 0.09, r * 0.12, 32), C.blanc, y + 0.01, x, z);
  };
  // Un personnage (provisoire). `holo` : un hologramme (JARVIS), lumineux et à moitié transparent, sur son socle.
  // Les gardiens des ponts et les lutteurs de l'Île des Lutteurs sont des personnages comme les autres (Corentin,
  // 09/12/2026 : « fantôme » était une façon de parler) : jamais transparents.
  // Chaque personnage a un nez : il regarde vers sa « porte », et se tourne vers le joueur quand il approche.
  // `groupe` : le corps du bonhomme provisoire, qu'on déplace d'un bloc. Promenade (src/moteur/pnj.ts) : `b` son
  // élément, `zone` sa zone, `etat` où il en est, `porte` l'écart entre lui et son point d'interaction.
  let tetes: { id: string; x: number; z: number; y: number; nez: THREE.Object3D; face: number; angle: number; corps?: THREE.Object3D; groupe?: THREE.Group;
    b?: Batiment; zone?: ZonePnj; etat?: EtatPnj; tour?: EtatTour; circuit?: { x: number; z: number }[]; porte?: { x: number; z: number }; nom?: THREE.Vector3; yCorps?: number }[] = [];
  // Le point d'apparition de chaque personnage : il y revient à chaque arrivée dans le lieu.
  const apparitions = new Map<Batiment, { x: number; z: number; px: number; pz: number }>();
  // Le hasard de la promenade (la fonction unique du jeu, src/moteur/hasard.ts).
  const hasardPnj = creerHasard(Date.now());
  // E : les bonshommes provisoires sont dessinés pour 1,9 de haut, puis mis à la taille des personnages.
  const E = R.personnage.hauteur / 1.9;
  // La hauteur libre sous le linteau d'une entrée de pont : au-dessus de la tête des personnages.
  const PASSAGE = R.personnage.hauteur + R.decor.passage;
  let obstacles: Decor[] = [];
  const bonhomme = (x: number, z: number, couleur: number, holo = false, face = 0, id = '') => {
    const y = SOL + (holo ? 2 : 1.85) * E;
    // Un personnage qui a son modèle 3D : tout le corps se tourne vers le joueur. Modèle illisible : le bonhomme.
    if (aUnModele(id)) {
      const tete: (typeof tetes)[number] = { id, x, z, y, nez: new THREE.Object3D(), face, angle: face, corps: undefined };
      tetes.push(tete);
      const ici = decor;
      chargerModele(id).then((g) => {
        const boite = new THREE.Box3().setFromObject(g);
        g.scale.setScalar(HAUTEUR_PERSONNAGE / (boite.max.y - boite.min.y));
        g.position.set(x, SOL - boite.min.y * g.scale.y, z); g.rotation.y = tete.angle;
        g.traverse((o) => { o.castShadow = true; });
        g.position.x = tete.x; g.position.z = tete.z;
        ici.add(g); tete.corps = g; tete.yCorps = g.position.y;
      }).catch(() => { if (ici === decor) { tetes = tetes.filter((t) => t !== tete); bonhomme(x, z, couleur, holo, face); } });
      return;
    }
    // Le corps : un groupe posé à sa place, pour pouvoir le faire marcher.
    const groupe = new THREE.Group();
    groupe.position.set(x, SOL, z);
    decor.add(groupe);
    const grand = (m: THREE.Mesh, h: number, ombres = true) => { m.position.set(0, h * E, 0); m.castShadow = ombres; m.receiveShadow = true; m.scale.setScalar(E); groupe.add(m); return m; };
    const nez = poser(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.2), mat(holo ? 0xe8fbff : C.blanc, 0.6, holo ? 1 : 0)), x, y, z, false);
    nez.scale.setScalar(E);
    tetes.push({ id, x, z, y, nez, face, angle: face, groupe });
    if (holo) {
      const m = new THREE.MeshStandardMaterial({ color: couleur, emissive: couleur, emissiveIntensity: 1.1, transparent: true, opacity: 0.6, roughness: 0.3 });
      grand(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.16, 20), mat(0x26344f, 0.5)), 0.08);
      grand(new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.85, 6, 12), m), 1.05, false);
      grand(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), m), 2, false);
      return;
    }
    grand(new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.9, 6, 12), mat(couleur, 0.6)), 0.85);
    grand(new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), mat(C.peau, 0.7)), 1.85);
  };

  // ---------- L'Île principale ----------
  function construireIle(lieu: Lieu) {
    scene.background = new THREE.Color(C.ciel);
    scene.fog = new THREE.Fog(C.ciel, 60, 140);
    aplat(new THREE.CircleGeometry(220, 48), C.mer, 0);
    aplat(new THREE.RingGeometry(R.rayonIle + 14, 220, 48), C.merProfonde, 0.01);
    poser(new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle + 2, R.rayonIle + 4, 0.6, 64), mat(C.sable)), 0, 0.3, 0, false);
    const roche = lieu.decor === 'montagne', plage = lieu.decor === 'sable';
    poser(new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle - 4, R.rayonIle - 3, 0.3, 64), mat(roche ? 0x8d949c : plage ? 0xf0dca4 : C.herbe)), 0, 0.72, 0, false);
    // Le décor planté (sommet, rochers, arbres) : la liste du moteur (decorDuLieu), qui sert aussi aux collisions.
    for (const o of decorDuLieu(lieu)) {
      if (o.type === 'sommet') {
        poser(new THREE.Mesh(new THREE.ConeGeometry(o.taille, o.haut, 7), mat(0x6b7280)), o.x, SOL + o.haut / 2, o.z);
        poser(new THREE.Mesh(new THREE.ConeGeometry(4.5, 5, 7), mat(C.blanc)), o.x, SOL + 18.4, o.z, false);
      } else if (o.type === 'rocher') poser(new THREE.Mesh(new THREE.ConeGeometry(o.taille, o.haut, 6), mat(0x6b7280)), o.x, SOL + 1.2, o.z);
      else {
        poser(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 8), mat(C.tronc)), o.x, SOL + 1.1, o.z);
        poser(new THREE.Mesh(new THREE.ConeGeometry(o.taille, o.haut, 10), mat(C.feuillage)), o.x, SOL + 3.4, o.z);
      }
    }
    if (!roche) {
      aplat(new THREE.CircleGeometry(7.5, 48), C.pave, SOL);
      tapisLutte(0, 0, 5, SOL + 0.01);
    }
    for (const b of roche ? [] : lieu.objets) { // chemins pavés : de la place à chaque porte
      const long = Math.hypot(b.porte.x, b.porte.z) - 7;
      if (long <= 0) continue;
      const ang = Math.atan2(b.porte.x, b.porte.z), milieu = 7 + long / 2;
      const chemin = aplat(new THREE.PlaneGeometry(2.2, long + 1), C.pave, SOL + 0.005, Math.sin(ang) * milieu, Math.cos(ang) * milieu);
      chemin.rotation.z = ang;
    }
    for (const b of lieu.objets) {
      courant = b.id;
      const couleur = COULEURS[b.id] ?? C.bois;
      if (b.dialogue && !b.objet) { bonhomme(b.x, b.z, COULEURS[b.id] ?? C.rougeCoin, b.id === 'jarvis', Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id); continue; }
      if (b.id.endsWith('-bateau') || b.id.endsWith('-navette')) { bateau(b); continue; }
      if (b.vers) { arche(b); continue; }
      if (b.id.startsWith('evenement-stand-')) { // un stand de foire : comptoir, quatre poteaux, auvent rayé à ses couleurs
        bloc(b.l, 1, b.p * 0.6, C.bois, b.x, SOL + 0.5, b.z);
        for (const kx of [-1, 1]) for (const kz of [-1, 1]) bloc(0.18, b.h + 0.4, 0.18, C.tronc, b.x + kx * (b.l / 2 - 0.1), SOL + (b.h + 0.4) / 2, b.z + kz * (b.p / 2 - 0.1));
        for (let i = 0; i < 6; i++) bloc(b.l / 6, 0.12, b.p + 0.8, i % 2 ? C.blanc : couleur, b.x - b.l / 2 + (i + 0.5) * b.l / 6, SOL + b.h + 0.45, b.z, false);
        continue;
      }
      if (b.id === 'quetes' || b.id.endsWith('-panneau')) { // grand panneau en bois sur deux poteaux, feuilles épinglées
        bloc(0.25, 2.4, 0.25, C.tronc, b.x - b.l / 2 + 0.3, SOL + 1.2, b.z);
        bloc(0.25, 2.4, 0.25, C.tronc, b.x + b.l / 2 - 0.3, SOL + 1.2, b.z);
        bloc(b.l, 1.5, 0.2, couleur, b.x, SOL + 1.6, b.z);
        for (let i = 0; i < 4; i++) bloc(0.5, 0.6, 0.05, C.blanc, b.x - 1.1 + i * 0.75, SOL + 1.6 + (i % 2) * 0.2, b.z + 0.13, false);
        continue;
      }
      if (b.id === 'lettres' || b.id.endsWith('-lettres')) { // boîte aux lettres dorée sur un poteau
        bloc(0.18, 1.1, 0.18, C.tronc, b.x, SOL + 0.55, b.z);
        bloc(b.l, 0.7, b.p, couleur, b.x, SOL + 1.35, b.z);
        continue;
      }
      if (b.rond) { // kiosque rond, toit conique
        poser(new THREE.Mesh(new THREE.CylinderGeometry(b.l / 2, b.l / 2, b.h, 20), mat(couleur)), b.x, SOL + b.h / 2, b.z);
        poser(new THREE.Mesh(new THREE.ConeGeometry(b.l / 2 + 0.5, 1.6, 20), mat(C.tapis)), b.x, SOL + b.h + 0.8, b.z);
      } else {
        bloc(b.l, b.h, b.p, couleur, b.x, SOL + b.h / 2, b.z);
        const toit = poser(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), mat(b.id === 'club' ? C.or : C.toit)), b.x, SOL + b.h + 0.65, b.z);
        toit.scale.set((b.l + 0.4) * Math.SQRT1_2, 1.3, (b.p + 0.4) * Math.SQRT1_2);
        toit.rotation.y = Math.PI / 4;
      }
      const vx = Math.sign(Math.round(b.porte.x - b.x)), vz = Math.sign(Math.round(b.porte.z - b.z));
      poser(new THREE.Mesh(new THREE.BoxGeometry(vx ? 0.1 : 1.3, 2, vz ? 0.1 : 1.3), mat(C.porte, 0.6)),
        b.x + (b.rond ? vx * b.l / 2 : vx * (b.l / 2 + 0.05)), SOL + 1, b.z + (b.rond ? vz * b.l / 2 : vz * (b.p / 2 + 0.05)), false);
      if (b.id === 'boutique') for (let i = 0; i < 6; i++) { // auvent rayé rouge et blanc
        bloc(1, 0.08, b.p * 0.8 / 6, i % 2 ? C.blanc : C.rougeCoin, b.x - b.l / 2 - 0.4, SOL + 3.1, b.z - b.p * 0.4 + (i + 0.5) * b.p * 0.8 / 6, false).rotation.z = -0.35;
      }
      if (b.id === 'forge') {
        poser(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.6), mat(0xffa040, 0.9, 1.6)), b.x + b.l / 2 + 0.06, SOL + 2.4, b.z - 1.4, false);
        bloc(0.6, 1.6, 0.6, 0x2a2a2a, b.x - 1.4, SOL + b.h + 1.2, b.z - 1.2);
      }
      if (b.id === 'club') for (const fx of [-3.2, 3.2]) bloc(2.2, 1.6, 0.1, C.bleuCoin, b.x + fx, SOL + 2.6, b.z + b.p / 2 + 0.05, false);
      if (b.id === 'port') {
        bloc(3, 0.3, 9, C.bois, b.x + 4, SOL - 0.2, b.z + 4.5);
        bloc(4, 1.6, 10, C.blanc, b.x + 9, 0.6, b.z + 9);
        bloc(3.2, 1.4, 4, C.tapis, b.x + 9, 2.1, b.z + 8);
      }
    }
  }

  // Un petit bateau au bord de l'île (l'Île d'événement) : une passerelle, une coque, un mât et sa voile.
  function bateau(b: Batiment) {
    const versZ = Math.sign(Math.round(b.z - b.porte.z)) || 1; // vers le large
    bloc(1.4, 0.2, 3, C.bois, b.x, SOL - 0.05, b.z + versZ * 1.2, false);
    bloc(2.6, 1, 5, C.blanc, b.x, 0.5, b.z + versZ * 5.2);
    bloc(2.2, 0.3, 4.4, C.rougeCoin, b.x, 1.05, b.z + versZ * 5.2, false);
    bloc(0.16, 4, 0.16, C.tronc, b.x, 3, b.z + versZ * 5.2);
    bloc(0.06, 2.4, 1.8, C.or, b.x, 3.6, b.z + versZ * 6.2, false);
  }

  // L'entrée d'un pont, sur une île : deux poteaux, un linteau doré, et les premières planches vers le large.
  function arche(b: Batiment) {
    const versX = Math.sign(Math.round(b.x - b.porte.x)), versZ = Math.sign(Math.round(b.z - b.porte.z)); // vers le large
    const large = Math.max(b.l, b.p);
    for (const k of [-1, 1]) bloc(0.4, PASSAGE, 0.4, C.tronc, b.x + (versX ? 0 : k * large / 2), SOL + PASSAGE / 2, b.z + (versZ ? 0 : k * large / 2));
    bloc(versX ? 0.5 : large + 0.6, 0.4, versZ ? 0.5 : large + 0.6, C.or, b.x, SOL + PASSAGE + 0.1, b.z, false);
    bloc(versX ? 12 : large - 0.6, 0.2, versZ ? 12 : large - 0.6, C.bois, b.x + versX * 6, SOL - 0.1, b.z + versZ * 6, false);
  }

  // ---------- Un pont : des planches au-dessus de la mer, deux rambardes, ses gardiens fantômes ----------
  function construirePont(lieu: Lieu) {
    const { l, p } = lieu.limite!;
    scene.background = new THREE.Color(C.ciel);
    scene.fog = new THREE.Fog(C.ciel, 60, 140);
    aplat(new THREE.CircleGeometry(220, 48), C.mer, 0);
    bloc(l + 0.6, 0.3, p + 8, C.bois, 0, SOL - 0.15, 0);
    for (let z = -p / 2; z <= p / 2; z += 2) aplat(new THREE.PlaneGeometry(l + 0.6, 0.12), C.tronc, SOL + 0.005, 0, z);
    for (const k of [-1, 1]) {
      bloc(0.15, 0.15, p + 8, C.tronc, k * (l / 2 + 0.25), SOL + 1, 0, false);
      for (let z = -p / 2 - 4; z <= p / 2 + 4; z += 4) bloc(0.25, 1.1, 0.25, C.tronc, k * (l / 2 + 0.25), SOL + 0.55, z);
    }
    for (const b of visibles()) {
      courant = b.id;
      if (b.vers || (b.plat && !b.dialogue)) { // les deux bouts : un paillasson doré et un portique
        aplat(new THREE.PlaneGeometry(b.l, 1), C.or, SOL + 0.01, b.x, b.z);
        for (const k of [-1, 1]) bloc(0.3, PASSAGE, 0.3, C.tronc, k * (l / 2 + 0.25), SOL + PASSAGE / 2, b.z);
        bloc(l + 0.8, 0.35, 0.4, C.or, 0, SOL + PASSAGE + 0.1, b.z, false);
      } else if (b.dialogue) bonhomme(b.x, b.z, COULEURS[b.id] ?? C.blanc, !!b.gardien && !b.vivant, Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id);
    }
  }

  // ---------- L'intérieur d'un bâtiment : parquet, trois murs (le quatrième est ouvert vers la caméra), éléments ----------
  function construireSalle(lieu: Lieu) {
    const { l, p } = lieu.limite!;
    scene.background = new THREE.Color(C.nuit);
    scene.fog = null;
    aplat(new THREE.PlaneGeometry(l, p), C.parquet, SOL).receiveShadow = true;
    const teinte = COULEURS[lieu.id] ?? C.mur;
    bloc(l + 0.6, 3.4, 0.3, teinte, 0, SOL + 1.7, -p / 2 - 0.15);
    bloc(0.3, 3.4, p, C.mur, -l / 2 - 0.15, SOL + 1.7, 0);
    bloc(0.3, 3.4, p, C.mur, l / 2 + 0.15, SOL + 1.7, 0);
    bloc(l + 0.6, 0.25, 0.3, C.mur, 0, SOL + 0.12, p / 2 + 0.15, false); // seuil, côté caméra
    for (const b of lieu.objets) {
      courant = b.id;
      if (b.sortie) { // paillasson vert et montants de porte
        aplat(new THREE.PlaneGeometry(b.l, 1), C.vert, SOL + 0.01, b.x, b.z - 0.3);
        bloc(0.2, 2.2, 0.3, C.or, b.x - b.l / 2 - 0.1, SOL + 1.1, p / 2 + 0.15, false);
        bloc(0.2, 2.2, 0.3, C.or, b.x + b.l / 2 + 0.1, SOL + 1.1, p / 2 + 0.15, false);
      } else if (b.plat) tapisLutte(b.x, b.z, b.l / 2, SOL + 0.01);
      else if (b.dialogue && !b.objet) bonhomme(b.x, b.z, COULEURS[b.id] ?? C.rougeCoin, false, Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id);
      else {
        bloc(b.l, b.h, b.p, C.bois, b.x, SOL + b.h / 2, b.z);
        bloc(b.l + 0.1, 0.08, b.p + 0.1, C.or, b.x, SOL + b.h + 0.04, b.z, false); // liseré doré : « on peut l'utiliser »
        if (b.id === 'moi-miroir') bloc(b.l - 0.3, b.h - 0.4, 0.05, C.bleuCoin, b.x, SOL + b.h / 2, b.z + b.p / 2 + 0.03, false);
        if (b.id === 'forge-enclume') poser(new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 0.6), mat(0xffa040, 0.9, 1.4)), b.x, SOL + b.h + 0.25, b.z, false);
      }
    }
  }

  // ---------- Personnage (provisoire : une capsule, et un petit repère qui montre où il regarde) ----------
  const corps = new THREE.Group();
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1, 6, 12), new THREE.MeshStandardMaterial({ color: C.bleuCoin, roughness: 0.6 }));
  capsule.position.y = 0.9; capsule.castShadow = true;
  const nez = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), new THREE.MeshStandardMaterial({ color: C.blanc }));
  nez.position.set(0, 1.35, 0.36);
  corps.add(capsule, nez);
  corps.scale.setScalar(E);
  corps.position.y = SOL;
  scene.add(corps);
  let perso: Personnage = nouveauPersonnage();
  const vise = new THREE.Vector3();

  // ---------- Lieu actuel, noms flottants, bulle d'interaction, boîte de dialogue ----------
  let lieu: Lieu = LIEUX.ile;
  let etiquettes: { b: Batiment; e: HTMLElement; pos: THREE.Vector3; x: number; y: number }[] = [];
  const bulle = document.createElement('button');
  bulle.type = 'button';
  bulle.className = 'monde-bulle';
  bulle.hidden = true;
  conteneur.append(bulle);
  const fleche = document.createElement('div');
  fleche.className = 'monde-fleche';
  fleche.hidden = true;
  fleche.setAttribute('aria-hidden', 'true');
  conteneur.append(fleche);
  let flecheVisible = false;
  let devant: Batiment | null = null;
  let fige = false;
  let zoom = 1; // le zoom de la scène (1 = normal), voir zoomVoulu
  let alertes = new Set<string>();
  const noms = new Map<string, string>(); // un nom qui change (le personnage du Défi du jour)
  let fete = 0; // le personnage saute de joie jusqu'à cet instant
  const marquer = () => etiquettes.forEach((t) => t.e.classList.toggle('alerte', alertes.has(t.b.id)));

  // ---------- Un élément qui s'ouvre (coffre, boîte aux lettres) : il sursaute, son dessus se soulève, une lueur dorée
  // en sort. Il reste ouvert jusqu'à `refermer`. Renvoie l'endroit de l'écran d'où la récompense jaillit.
  let ouvert: { debut: number; tous: THREE.Mesh[]; dessus: THREE.Mesh; y0: number; lueur: THREE.Mesh } | null = null;
  function refermer() {
    if (!ouvert) return;
    ouvert.tous.forEach((m) => m.scale.setScalar(1));
    ouvert.dessus.position.y = ouvert.y0;
    ouvert.dessus.rotation.z = 0;
    scene.remove(ouvert.lueur);
    ouvert.lueur.geometry.dispose();
    (ouvert.lueur.material as THREE.Material).dispose();
    ouvert = null;
  }
  function ouvrir(id: string): Promise<{ x: number; y: number } | null> {
    refermer();
    const tous = volumes.get(id) ?? [];
    if (!tous.length) return Promise.resolve(null);
    const dessus = tous.reduce((a, m) => (m.position.y > a.position.y ? m : a));
    const lueur = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.9, depthWrite: false }));
    lueur.position.set(dessus.position.x, dessus.position.y + 0.2, dessus.position.z);
    scene.add(lueur);
    ouvert = { debut: performance.now(), tous, dessus, y0: dessus.position.y, lueur };
    return new Promise((fini) => setTimeout(() => {
      if (!ouvert) return fini(null);
      const p = ouvert.lueur.position.clone().project(camera);
      fini({ x: ((p.x + 1) / 2) * largeur, y: ((1 - p.y) / 2) * hauteur });
    }, R.recompense.ouvertureMs));
  }
  function animerOuverture(maintenant: number) {
    if (!ouvert) return;
    const t = Math.min(1, (maintenant - ouvert.debut) / R.recompense.ouvertureMs);
    const doux = 1 - (1 - t) * (1 - t);
    const saut = 1 + 0.14 * Math.sin(Math.PI * t);
    ouvert.tous.forEach((m) => m.scale.setScalar(m === ouvert!.dessus ? 1 : saut));
    ouvert.dessus.position.y = ouvert.y0 + 0.55 * doux;
    ouvert.dessus.rotation.z = 0.45 * doux;
    ouvert.lueur.scale.setScalar(0.3 + 1.5 * doux + (t >= 1 ? 0.12 * Math.sin(maintenant / 260) : 0));
    (ouvert.lueur.material as THREE.MeshBasicMaterial).opacity = 0.9 - 0.45 * doux;
  }

  function placer(x: number, z: number) {
    perso = { ...perso, x, z, vitesse: 0 };
    zoom = zoomVoulu(perso, presents, false, !!lieu.limite);
    const c = placeCamera(perso, zoom);
    camera.position.set(c.x, c.y, c.z);
    vise.set(x, SOL, z);
  }
  function charger(id: string, ou?: { x: number; z: number }) {
    lieu = LIEUX[id] ?? LIEUX.ile;
    // Les personnages qui se sont promenés reviennent à leur point d'apparition.
    for (const b of lieu.objets) {
      const a = apparitions.get(b);
      if (a) { b.x = a.x; b.z = a.z; b.porte = { x: a.px, z: a.pz }; }
      else if (zonePnj(b, lieu) || b.coureur) apparitions.set(b, { x: b.x, z: b.z, px: b.porte.x, pz: b.porte.z });
    }
    presents = visibles();
    obstacles = decorDuLieu(lieu);
    // Les matières d'un modèle 3D lui sont propres : on les libère avec lui.
    tetes.forEach((t) => t.corps?.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose()); }));
    decor.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    scene.remove(decor);
    decor = new THREE.Group();
    scene.add(decor);
    refermer();
    volumes.clear();
    tetes = [];
    if (lieu.decor === 'pont') construirePont(lieu); else if (lieu.limite) construireSalle(lieu); else construireIle(lieu);
    courant = null;
    etiquettes.forEach((t) => t.e.remove());
    etiquettes = visibles().filter((b) => !b.sortie && !(b.vers && b.plat)).map((b) => {
      const e = document.createElement('div');
      e.className = 'monde-etiquette';
      e.textContent = noms.get(b.id) ?? b.nom;
      if (b.dialogue && !b.objet) e.classList.add('parle');
      e.hidden = true;
      conteneur.append(e);
      return { b, e, pos: new THREE.Vector3(b.x, SOL + Math.max(b.h, b.dialogue && !b.objet ? 2.2 * E : 0.6) + (lieu.limite ? 0.7 : 1.1), b.z), x: 0, y: 0 };
    });
    // La promenade des personnages : chacun sa zone autour de son point d'apparition.
    for (const t of tetes) {
      const b = lieu.objets.find((o) => o.id === t.id), zone = b ? zonePnj(b, lieu) : null;
      if (!b || (!zone && !b.coureur)) continue;
      t.b = b;
      // Le personnage d'événement fait le tour de l'île ; les autres se promènent dans leur zone.
      if (zone) { t.zone = zone; t.etat = departPnj(b, t.face, hasardPnj); }
      else { t.circuit = circuitDe(lieu.id); t.tour = departTour(b, t.circuit, hasardPnj); }
      t.porte = { x: b.porte.x - b.x, z: b.porte.z - b.z };
      t.nom = etiquettes.find((q) => q.b === b)?.pos;
    }
    if (devant) options.devant?.(null);
    devant = null; bulle.hidden = true;
    marquer();
    perso = { ...nouveauPersonnage(), angle: Math.PI };
    placer((ou ?? lieu.depart).x, (ou ?? lieu.depart).z);
    options.surLieu?.(lieu.nom, lieu.id);
  }
  const agir = () => {
    const b = devant;
    if (!b) return;
    if (b.interieur && LIEUX[b.interieur]) charger(b.interieur);
    else if (b.sortie || b.vers) { // dehors, un pas devant la porte du bâtiment ; ou de l'autre côté d'un passage
      const cible = b.vers ?? lieu.dehors, dehors = cible && LIEUX[cible.lieu]?.objets.find((o) => o.id === cible.objet);
      if (!cible || !dehors) return charger('ile');
      const dx = dehors.porte.x - dehors.x, dz = dehors.porte.z - dehors.z, d = Math.hypot(dx, dz) || 1;
      charger(cible.lieu, { x: dehors.porte.x + (dx / d) * 1.2, z: dehors.porte.z + (dz / d) * 1.2 });
    }
  };
  bulle.addEventListener('click', agir);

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
  // Événements tactiles (téléphones, y compris dans une page intégrée où le défilement autour pourrait voler le geste)
  // et, sans écran tactile, la souris. Écoutés sur toute la zone du monde.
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
    if (e.pointerType === 'touch' && tactile) return;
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
  // La place des boutons du haut de l'écran, mesurée de temps en temps (les noms ne passent pas dessous).
  let zoneBoutons: ZoneBoutons = R.etiquette.bandeau, zoneVue = 0;
  const mesurerZone = () => {
    const page = conteneur.parentElement, o = conteneur.getBoundingClientRect();
    const bas = (sel: string) => Math.max(0, ...[...(page?.querySelectorAll<HTMLElement>(sel) ?? [])].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().bottom - o.top));
    const droite = Math.max(0, ...[...(page?.querySelectorAll<HTMLElement>('.monde-plan, .monde-gain') ?? [])].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().right - o.left));
    const haut = bas('.monde-objectif, .monde-menus, .monde-titre'), boutons = bas('.monde-plan, .monde-gain');
    zoneBoutons = haut || boutons ? { haut: haut || R.etiquette.bandeau.haut, bas: Math.max(boutons, haut), droite: droite || R.etiquette.bandeau.droite } : R.etiquette.bandeau;
  };
  const ajuster = () => {
    largeur = conteneur.clientWidth || window.innerWidth; hauteur = conteneur.clientHeight || window.innerHeight;
    rendu.setSize(largeur, hauteur);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
  };
  const observateur = new ResizeObserver(ajuster);
  observateur.observe(conteneur);
  ajuster();

  // ---------- Mesure de fluidité ----------
  const ips = document.createElement('div');
  ips.className = 'monde-ips';
  conteneur.append(ips);
  let images = 0, depuis = performance.now();

  // Départ : là où le joueur était, sinon sur l'île.
  const dep = options.depart && LIEUX[options.depart.lieu] ? options.depart : null;
  charger(dep?.lieu ?? 'ile', dep ? { x: dep.x, z: dep.z } : undefined);

  // ---------- Boucle ----------
  const ecran = new THREE.Vector3();
  let avant = performance.now(), boucle = 0;
  const image = (maintenant: number) => {
    const dt = (maintenant - avant) / 1000;
    avant = maintenant;
    const libre = doigt.actif && !fige;
    perso = avancerSurIle(perso, libre ? doigt.x - doigt.x0 : 0, libre ? doigt.y - doigt.y0 : 0, dt, presents, lieu.limite, obstacles);
    corps.position.set(perso.x, SOL, perso.z);
    corps.rotation.y = perso.angle;
    capsule.position.y = 0.9 + (perso.vitesse ? Math.abs(Math.sin(maintenant / 1000 * perso.vitesse * 2.2)) * 0.12 : 0)
      + (maintenant < fete ? Math.abs(Math.sin((fete - maintenant) / 150)) * 0.55 : 0);
    // Le zoom suit ce que fait le joueur : rapproché devant une fenêtre, plus large loin de tout.
    zoom = rapprocherZoom(zoom, zoomVoulu(perso, presents, fige || (!!devant && ouvreFenetre(devant)), !!lieu.limite), dt);
    const c = placeCamera(perso, zoom), nord = decalageVue(zoom);
    camera.position.set(rapprocher(camera.position.x, c.x, dt), c.y, rapprocher(camera.position.z, c.z - nord, dt));
    vise.set(rapprocher(vise.x, perso.x, dt), SOL, rapprocher(vise.z, perso.z - nord, dt));
    camera.lookAt(vise);
    soleil.position.set(perso.x - 20, 35, perso.z + 15);
    soleil.target.position.set(perso.x, 0, perso.z);
    camera.updateMatrixWorld();
    if (performance.now() - zoneVue > 1000) { zoneVue = performance.now(); mesurerZone(); }
    for (const t of etiquettes) {
      const loin = Math.hypot(perso.x - t.b.x, perso.z - t.b.z) > R.distanceEtiquette;
      ecran.copy(t.pos).project(camera);
      const visible = !loin && ecran.z < 1 && Math.abs(ecran.x) < 1.1 && Math.abs(ecran.y) < 1.1;
      t.e.hidden = !visible;
      if (!visible) continue;
      // Le nom reste entier à l'écran : il glisse le long du bord quand son élément en est proche.
      const w = largeurEtiquette(t.e.textContent ?? '', alertes.has(t.b.id)), bord = Math.min(w / 2 + 6, largeur / 2);
      t.x = Math.min(Math.max(((ecran.x + 1) / 2) * largeur, bord), largeur - bord);
      t.y = Math.max(((1 - ecran.y) / 2) * hauteur, 90);
      if (etiquetteSousBoutons({ x: t.x, y: t.y, w }, zoneBoutons)) { t.e.hidden = true; continue; }
      t.e.style.transform = `translate(${t.x}px, ${t.y}px) translate(-50%, -100%)`;
    }
    // Deux noms qui se chevauchent : une icône d'interaction à la place de chacun (Corentin, 08/12/2026).
    const vues = etiquettes.filter((t) => !t.e.hidden);
    const serrees = etiquettesSerrees(vues.map((t) => ({ x: t.x, y: t.y, w: largeurEtiquette(t.e.textContent ?? '', alertes.has(t.b.id)) })));
    vues.forEach((t, k) => t.e.classList.toggle('serree', serrees[k]));
    // Les personnages se tournent vers le joueur quand il approche, puis reprennent leur place.
    for (const t of tetes) {
      const pres = Math.hypot(perso.x - t.x, perso.z - t.z) < R.distanceRegard;
      // La promenade : il marche dans sa zone, et s'arrête quand le joueur est près de lui ou lui parle.
      if (t.b && ((t.zone && t.etat) || (t.tour && t.circuit))) {
        const b = t.b, gardien = !!b.gardien, arrete = pres || fige || devant === b, pasDeTemps = Math.min(dt, 0.1);
        const corriger = (p: { x: number; z: number }) => collisionner(p, presents.filter((o) => o !== b), lieu.limite, obstacles);
        let e: { x: number; z: number; angle: number; marche: boolean };
        if (t.tour && t.circuit) e = t.tour = avancerTour(t.tour, t.circuit, pasDeTemps, arrete, hasardPnj, corriger);
        else e = t.etat = avancerPnj(t.etat!, t.zone!, pasDeTemps, arrete, hasardPnj, gardien ? undefined : corriger);
        if (e.x !== t.x || e.z !== t.z) {
          t.x = e.x; t.z = e.z; t.face = e.angle;
          // Un gardien barre toujours tout son pont : seul son corps se déplace, pas sa barrière ni son point de défi.
          if (!gardien && t.porte) { b.x = e.x; b.z = e.z; b.porte = { x: e.x + t.porte.x, z: e.z + t.porte.z }; }
          if (t.nom) { t.nom.x = e.x; t.nom.z = e.z; }
        }
        const saut = e.marche ? Math.abs(Math.sin(maintenant / 1000 * (t.tour ? 11 : 7))) * (t.tour ? 0.12 : 0.07) : 0;
        if (t.groupe) t.groupe.position.set(t.x, SOL + saut, t.z);
        if (t.corps && t.yCorps !== undefined) t.corps.position.set(t.x, t.yCorps + saut, t.z);
      }
      const vers = pres ? Math.atan2(perso.x - t.x, perso.z - t.z) : t.face;
      t.angle += Math.atan2(Math.sin(vers - t.angle), Math.cos(vers - t.angle)) * Math.min(1, dt * 6);
      t.nez.position.set(t.x + Math.sin(t.angle) * 0.3 * E, t.y, t.z + Math.cos(t.angle) * 0.3 * E);
      t.nez.rotation.y = t.angle;
      if (t.corps) t.corps.rotation.y = t.angle;
    }
    // La flèche d'aide : posée autour du personnage, tournée vers l'élément en alerte le plus proche.
    const cible = flecheVisible ? cibleAlerte(perso, lieu.objets, [...alertes]) : null;
    fleche.hidden = !cible;
    if (cible) {
      ecran.set(perso.x, SOL + 1, perso.z).project(camera);
      const px = ((ecran.x + 1) / 2) * largeur, py = ((1 - ecran.y) / 2) * hauteur;
      ecran.set(cible.porte.x, SOL + 1, cible.porte.z).project(camera);
      const a = Math.atan2(((1 - ecran.y) / 2) * hauteur - py, ((ecran.x + 1) / 2) * largeur - px);
      fleche.style.transform = `translate(${px + Math.cos(a) * R.fleche}px, ${py + Math.sin(a) * R.fleche}px) translate(-50%, -50%) rotate(${a}rad)`;
    }
    const proche = fige ? null : batimentProche(perso, presents);
    if (proche !== devant) {
      devant = proche;
      const fenetre = !!proche && ouvreFenetre(proche);
      bulle.hidden = !proche || fenetre;
      if (proche && !fenetre) bulle.textContent = verbeDe(proche);
      options.devant?.(fenetre ? proche : null);
    }
    animerOuverture(maintenant);
    rendu.render(scene, camera);
    images++;
    if (maintenant - depuis >= 1000) { ips.textContent = `${Math.round(images * 1000 / (maintenant - depuis))} i/s`; images = 0; depuis = maintenant; }
    boucle = requestAnimationFrame(image);
  };
  boucle = requestAnimationFrame(image);

  return {
    placer,
    etat: () => ({ lieu: lieu.id, x: perso.x, z: perso.z }),
    figer(oui: boolean) { fige = oui; if (oui) finir(); },
    ouvrir,
    refermer,
    nommer(id: string, nom: string) { noms.set(id, nom); const t = etiquettes.find((x) => x.b.id === id); if (t) t.e.textContent = nom; },
    feter() { fete = performance.now() + 150 * Math.PI * 3; },
    fleche(oui: boolean) { flecheVisible = oui; if (!oui) fleche.hidden = true; },
    alertes(ids: string[]) { alertes = new Set(ids); marquer(); },
    // Les éléments à ne plus montrer (un fantôme battu) : le lieu est redessiné s'il en contient un, sans déplacer le joueur.
    cacher(ids: string[]) {
      const avant = [...caches].sort().join(), apres = [...ids].sort().join();
      if (avant === apres) return;
      const touche = lieu.objets.some((b) => caches.has(b.id) !== ids.includes(b.id));
      caches = new Set(ids);
      if (touche) charger(lieu.id, { x: perso.x, z: perso.z }); else presents = visibles();
    },
    // Voyage rapide : le joueur arrive devant le quai `objet` du lieu `id`, assez loin pour que la fenêtre du quai
    // ne s'ouvre pas toute seule (plus loin que `distancePorte`).
    voyager(id: string, objet: string) {
      const quai = LIEUX[id]?.objets.find((o) => o.id === objet);
      if (!quai) return;
      const dx = quai.porte.x - quai.x, dz = quai.porte.z - quai.z, d = Math.hypot(dx, dz) || 1, recul = REGLES.monde.distancePorte + 1;
      charger(id, { x: quai.porte.x + (dx / d) * recul, z: quai.porte.z + (dz / d) * recul });
    },
    arreter() {
      refermer();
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
      bulle.removeEventListener('click', agir);
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      mats.forEach((m) => m.dispose());
      rendu.dispose();
      toile.remove(); repere.remove(); ips.remove(); bulle.remove(); fleche.remove();
      etiquettes.forEach((t) => t.e.remove());
    },
  };
}
