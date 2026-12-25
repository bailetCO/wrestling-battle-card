// L'atelier du sol (24/12/2026) : regarder de près les poses et les enchaînements du combat au sol. Mode d'emploi : construire.mjs.
// - __atelier.planche : une grille de photos d'un clip (une colonne par instant, une ligne par angle) ;
// - __atelier.ouvrir / avancer : un vrai combat (mêmes règles, même scène que le jeu), conduit par un scénario, image par image.
import * as THREE from 'three';
import { rendeur, creerLutteur, instantDe, poserLutteur, prechargerPrise, dureeDe, type Lutteur3D } from '../../src/monde/lutteurs3d';
import { lancerTapisLibre } from '../../src/monde/scene-tapis-libre';
import { avancer, tapisNeuf, TAILLE_M, type Commande, type EtatTapis, type Mode, type Qui } from '../../src/moteur/tapis-libre';
import type { Version } from '../../src/moteur/clip-a-deux';
import { SCENARIOS } from './scenarios';

let lutteurs: Lutteur3D[] | null = null, scene: THREE.Scene, camera: THREE.PerspectiveCamera;
async function preparer() {
  if (lutteurs) return;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x13204a);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8090b0, 1.7));
  const lampe = new THREE.DirectionalLight(0xffffff, 2.2); lampe.position.set(3, 8, 4); lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); scene.add(lampe);
  const tapis = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0xe8c23a, roughness: 0.9 })); tapis.rotation.x = -Math.PI / 2; tapis.receiveShadow = true; scene.add(tapis);
  const grille = new THREE.GridHelper(12, 24, 0x8a6a10, 0xc09a20); grille.position.y = 0.003; scene.add(grille);
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  lutteurs = [creerLutteur(scene, 'aventurier-sport', 0xc8402f, () => false), creerLutteur(scene, 'rival', 0x2f62c8, () => false)];
  await Promise.all(lutteurs.map((l) => l.charge));
}
/** `angles` : [azimut en degrés, hauteur en degrés]. Rend une image PNG (adresse data:). */
async function planche(clip: string, version: Version, temps: number[], angles: [number, number][], cote = 300, loin = 4.6): Promise<string> {
  await preparer(); await prechargerPrise(clip);
  const r = rendeur(), W = cote * temps.length, H = cote * angles.length, sortie = document.createElement('canvas'); sortie.width = W; sortie.height = H;
  const c = sortie.getContext('2d')!; r.setPixelRatio(1); r.setSize(cote, cote, false); camera.aspect = 1; camera.updateProjectionMatrix();
  temps.forEach((t, i) => {
    const I = instantDe(clip, version, Math.min(t, dureeDe(clip, version)))!;
    lutteurs!.forEach((l, k) => { l.g.visible = !(I.seul && k === 1); poserLutteur(l, I.postures[I.seul ? 0 : k]); });
    angles.forEach(([az, haut], n) => {
      const a = az * Math.PI / 180, h = haut * Math.PI / 180, y = I.seul ? 0.6 : 0.35;
      camera.position.set(I.x + Math.sin(a) * Math.cos(h) * loin, y + Math.sin(h) * loin, I.z + Math.cos(a) * Math.cos(h) * loin); camera.up.set(0, 1, 0); if (haut > 85) camera.up.set(0, 0, 1);
      camera.lookAt(I.x, y, I.z); r.render(scene, camera); c.drawImage(r.domElement, i * cote, n * cote);
      if (!n) { c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.fillText(t.toFixed(2), i * cote + 8, 22); }
    });
  });
  return sortie.toDataURL('image/png');
}

// ---------- Un vrai combat, conduit par un scénario ----------
type Scene = ReturnType<typeof lancerTapisLibre>;
let S: Scene | null = null, e: EtatTapis, scn: (typeof SCENARIOS)[string], horloge = 0; const PAS = 1 / 60;
async function ouvrir(nom: string, options: Record<string, unknown> = {}) {
  scn = SCENARIOS[nom]; if (!scn) throw new Error(`scénario inconnu : ${nom} (${Object.keys(SCENARIOS).join(', ')})`);
  S?.arreter(); const boite = document.getElementById('scene')!;
  S = lancerTapisLibre(boite, options); await S.prets(); await S.toutCharge(); S.recommencer();
  e = tapisNeuf({ mode: scn.mode as Mode, manuel: [false, false], ...(scn.sol === undefined ? {} : { sol: scn.sol }) }); scn.depart?.(e); horloge = 0;
}
/** Avance de `dt` secondes de combat (par pas de 1/60) et dessine. Rend ce qu'on veut lire dans l'état. */
function pas(dt: number): Record<string, unknown> {
  const n = Math.max(1, Math.round(dt / PAS)), dits: string[] = [];
  for (let i = 0; i < n; i++) {
    horloge += PAS; const cmds = scn.commandes(e, horloge) as [Commande, Commande];
    for (const x of avancer(e, PAS, cmds, () => scn.hasard ?? 0)) { if (x.texte) dits.push(`${x.texte}${x.sous ? ` (${x.sous})` : ''}`); if (x.type === 'fin') S!.finir(x.qui!); }
  }
  S!.montrer(e, dt);
  return { t: horloge, phase: e.phase, score: e.score, dits, pos: e.l.map((l) => [l.pos.x, l.pos.z]), sol: e.sol };
}
// Les vrais os des modèles, pour mesurer leurs sauts (cm par image) : la dernière scène créée.
let monde: THREE.Scene | null = null; const ajouter = THREE.Object3D.prototype.add;
THREE.Object3D.prototype.add = function (...o: THREE.Object3D[]) { if ((this as THREE.Scene).isScene) monde = this as THREE.Scene; return ajouter.apply(this, o); };
const OS = ['LeftForeArm', 'LeftHand', 'RightForeArm', 'RightHand', 'Head'];
/** Joue `duree` secondes sans photo : le plus grand saut de chaque os des deux lutteurs, et quand. */
function sauts(duree: number, m: number) {
  const pire: Record<string, [number, number]> = {}; let avant: THREE.Vector3[] = []; const v = () => new THREE.Vector3();
  for (let i = 0; i < duree * 60; i++) {
    const x = pas(PAS); monde!.updateMatrixWorld(true); const os: [string, THREE.Vector3][] = [];
    for (const n of OS) { let k = 0; monde!.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === n && k < 8) os.push([`${n}.${k++}`, o.getWorldPosition(v())]); }); }
    if (avant.length === os.length) os.forEach(([n, p], j) => { const d = p.distanceTo(avant[j]) * 100 / m; if (d > (pire[n]?.[0] ?? 0)) pire[n] = [d, x.t as number]; });
    avant = os.map(([, p]) => p);
  }
  return pire;
}
Object.assign(window, { __atelier: { sauts, planche, ouvrir, avancer: pas, etat: () => e, TAILLE_M, qui: 0 as Qui } });
