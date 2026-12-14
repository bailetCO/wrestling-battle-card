// La nuit de lune du monde ouvert (Corentin, audit premium 1A du 13/12/2026) : les lampes allumées devant les
// bâtiments et le chemin de lune sur la mer. Tout est très léger pour les vieux iPhone : aucune lumière en plus (les
// lampes sont des matières qui brillent, des halos et des flaques de lumière peintes au sol), quatre objets à dessiner
// par lieu, plus le reflet. Règles : src/moteur/nuit.ts ; chiffres : REGLES.monde.ciel.nuit. Le jour, rien n'est montré.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { REGLES } from '../moteur/config';
import { refletLune, type Lumieres } from '../moteur/nuit';

export interface NuitDuMonde {
  /** Les lampes du lieu qu'on vient de dessiner (`sol` : la hauteur où l'on marche, `ajouter` : dans le décor du lieu, vidé au changement de lieu). */
  poser: (l: Lumieres, sol: (x: number, z: number) => number, ajouter: (o: THREE.Object3D) => void) => void;
  /** Le moment de la journée a changé. `nuit` : la part de nuit (0 à 1) ; `lune` : la force de la lune (0 à 1) ;
   *  `soleil` : l'éclat du chemin de soleil quand il est bas (audit 1B, src/moteur/mer.ts refletSoleil). */
  regler: (nuit: number, lune: number, soleil?: number) => void;
  /** À chaque image. `visible` : dehors, en caméra de suivi ; `azimut` : la direction de l'astre (la lune, ou le soleil bas). */
  animer: (s: number, camera: THREE.Camera, visible: boolean, azimut: number) => void;
  liberer: () => void;
}

/** Une tache ronde, claire au milieu, qui s'efface vers le bord (halos et flaques). */
function tache(): THREE.Texture {
  const t = document.createElement('canvas'); t.width = t.height = 64;
  const g = t.getContext('2d')!, d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.55)'); d.addColorStop(0.6, 'rgba(255,255,255,.14)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(t); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Le chemin de lune : des reflets en tirets, plus serrés au milieu (l'image se répète sur la longueur, pour glisser). */
function reflets(): THREE.Texture {
  const L = 64, H = 512, t = document.createElement('canvas'); t.width = L; t.height = H;
  const g = t.getContext('2d')!;
  let graine = 7;
  const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }; // toujours le même dessin
  for (let i = 0; i < 900; i++) {
    const y = hasard() * H, ecart = (hasard() + hasard() + hasard() - 1.5) / 1.5, x = L / 2 + ecart * L * 0.45, long = 3 + hasard() * 12;
    g.fillStyle = `rgba(255,255,255,${(0.35 + 0.65 * hasard()) * (1 - Math.abs(ecart) * 0.7)})`;
    g.fillRect(x - long / 2, y, long, 1 + hasard() * 1.5);
  }
  const tex = new THREE.CanvasTexture(t); tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function creerNuit(scene: THREE.Scene): NuitDuMonde {
  const N = REGLES.monde.ciel.nuit, L = N.lampes;
  const TACHE = tache(), REFLETS = reflets();
  const chaud = new THREE.Color(L.couleur);
  // Les matières partagées : le poteau (fer sombre, éclairé comme le reste), la lanterne (brille d'elle-même), le halo
  // (des points qui s'ajoutent à l'image), la flaque au sol.
  const matPoteau = new THREE.MeshStandardMaterial({ color: 0x2b303b, roughness: 0.6, metalness: 0.3 });
  const matLanterne = new THREE.MeshBasicMaterial({ color: 0x5a4a32 });
  const matHalo = new THREE.PointsMaterial({ map: TACHE, color: chaud, size: L.halo, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const matFlaque = new THREE.MeshBasicMaterial({ map: TACHE, color: chaud, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const matReflet = new THREE.MeshBasicMaterial({ map: REFLETS, color: new THREE.Color(N.lune.couleur), vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  // Le même ruban sert de chemin de soleil, le matin et le soir (audit 1B) : il prend alors la couleur du soleil bas.
  const couleurLune = new THREE.Color(N.lune.couleur), couleurSoleil = new THREE.Color(REGLES.monde.mer.eau.soleil.couleur);
  // Le chemin de lune : un long ruban posé sur la mer, découpé en morceaux pour suivre le monde en boule.
  // Il s'efface aux deux bouts et sur les bords (la transparence de chaque point du ruban : l'image, elle, glisse).
  const ruban = new THREE.PlaneGeometry(N.reflet.largeur, N.reflet.longueur, 2, 40), pos = ruban.getAttribute('position'), teintes: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const pres = pos.getY(i) / N.reflet.longueur + 0.5, bord = Math.abs(pos.getX(i)) / (N.reflet.largeur / 2); // pres : 0 au loin, 1 du côté de la caméra
    const doux = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    teintes.push(1, 1, 1, doux(0, 0.4, pres) * (1 - doux(0.82, 1, pres)) * (1 - bord));
  }
  ruban.setAttribute('color', new THREE.Float32BufferAttribute(teintes, 4));
  ruban.rotateX(-Math.PI / 2); // à plat ; le bout « près » (y positif) du côté des z négatifs
  const reflet = new THREE.Mesh(ruban, matReflet);
  reflet.frustumCulled = false; reflet.renderOrder = 1; reflet.visible = false;
  scene.add(reflet);
  let objets: THREE.Object3D[] = [], nuitVue = 0, luneVue = 0, soleilVu = 0;

  return {
    poser(l, sol, ajouter) {
      objets = [];
      if (!l.lampes.length) return;
      const poteaux: THREE.BufferGeometry[] = [], lanternes: THREE.BufferGeometry[] = [], halos: number[] = [];
      for (const p of l.lampes) {
        const y = sol(p.x, p.z);
        const fut = new THREE.CylinderGeometry(0.06, 0.08, L.hauteur, 6); fut.translate(p.x, y + L.hauteur / 2, p.z); poteaux.push(fut);
        const pied = new THREE.CylinderGeometry(0.14, 0.17, 0.18, 6); pied.translate(p.x, y + 0.09, p.z); poteaux.push(pied);
        const chapeau = new THREE.ConeGeometry(0.24, 0.2, 4); chapeau.rotateY(Math.PI / 4); chapeau.translate(p.x, y + L.hauteur + 0.38, p.z); poteaux.push(chapeau);
        const verre = new THREE.BoxGeometry(0.24, 0.3, 0.24); verre.translate(p.x, y + L.hauteur + 0.13, p.z); lanternes.push(verre);
        halos.push(p.x, y + L.hauteur + 0.14, p.z);
      }
      const poteau = new THREE.Mesh(mergeGeometries(poteaux), matPoteau);
      poteau.castShadow = false; poteau.receiveShadow = true;
      const lanterne = new THREE.Mesh(mergeGeometries(lanternes), matLanterne);
      poteaux.forEach((g) => g.dispose()); lanternes.forEach((g) => g.dispose());
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(halos, 3));
      const halo = new THREE.Points(g, matHalo);
      halo.renderOrder = 3;
      // Les flaques : un disque par porte, posé au sol, fondus en un seul objet. Posées au-dessus des chemins pavés
      // (L.dessus : un chemin est à 4,5 cm du sol, une flaque dessous ne se voyait pas) ; le disque est découpé en
      // anneaux et chaque point suit la hauteur du sol (une pente, le monde en boule) : il ne s'enfonce nulle part.
      const disques = l.flaques.map((f) => {
        const d = new THREE.RingGeometry(0, L.flaque, 20, 4); d.rotateX(-Math.PI / 2);
        const p = d.getAttribute('position');
        for (let i = 0; i < p.count; i++) { const x = f.x + p.getX(i), z = f.z + p.getZ(i); p.setXYZ(i, x, sol(x, z) + L.dessus, z); }
        return d;
      });
      const flaque = new THREE.Mesh(mergeGeometries(disques), matFlaque);
      disques.forEach((d) => d.dispose());
      flaque.renderOrder = 2;
      objets = [poteau, lanterne, halo, flaque];
      objets.forEach((o) => { o.visible = nuitVue > 0.01; ajouter(o); });
    },
    regler(nuit, lune, soleil = 0) {
      nuitVue = nuit; luneVue = lune; soleilVu = soleil;
      objets.forEach((o) => { o.visible = nuit > 0.01; });
      matLanterne.color.setHex(0x5a4a32).lerp(chaud, nuit);
      matHalo.opacity = 0.9 * nuit;
      matFlaque.opacity = L.force * nuit;
    },
    animer(s, camera, visible, azimut) {
      const r = refletLune(camera.position.x, camera.position.z, azimut, nuitVue, luneVue), eclat = Math.max(r.eclat, soleilVu);
      reflet.visible = visible && eclat > 0.01;
      if (!reflet.visible) return;
      reflet.position.set(r.x, 0.04, r.z);
      reflet.rotation.y = r.angle; // le bout « près » vers la caméra, l'autre vers l'astre
      matReflet.opacity = eclat;
      matReflet.color.copy(soleilVu > r.eclat ? couleurSoleil : couleurLune);
      REFLETS.offset.y = (s * N.reflet.vitesse) % 1;
    },
    liberer() {
      scene.remove(reflet);
      ruban.dispose();
      [matPoteau, matLanterne, matHalo, matFlaque, matReflet].forEach((m) => m.dispose());
      TACHE.dispose(); REFLETS.dispose();
    },
  };
}
