// La fiche d'un personnage (Corentin, 16/12/2026) : ses cartes telles que le jeu les dessine, et son modèle 3D seul, qui
// tourne sur un socle. Sert aux diaporamas et aux vidéos de présentation. Personnage : ?perso=pedro (par défaut Pedro).
// Construction : node outils/fiche-perso/construire.mjs → outils/fiche-perso/dist/ ; photos : outils/fiche-perso/photos.mjs.
import '../../src/page/style.css';
import '../../src/page/collection-monde.css';
import '../../src/page/or-email.css';
import * as THREE from 'three';
import { faceCarte } from '../../src/page/carte';
import { enregistrerCreateur } from '../../src/page/createurs';
import { trouverLutteur, type NiveauCarte } from '../../src/moteur';
import { chargerModeleNomme } from '../../src/monde/modeles';
import { animateurDe, type Animateur } from '../../src/monde/animations';

const q = new URLSearchParams(location.search);
const perso = q.get('perso') ?? 'pedro', code = perso.toUpperCase(), nom = q.get('nom') ?? perso[0].toUpperCase() + perso.slice(1);
const cartes: { id: string; niveau: NiveauCarte; titre: string }[] = [];
try { enregistrerCreateur({ code, nom, nation: 'france', image: '' } as never); cartes.push({ id: `createur-${perso}`, niveau: 'champion', titre: 'Creator Collection' }); } catch { /* pas de carte Créateur */ }
for (const n of ['epique', 'legendaire', 'champion'] as NiveauCarte[]) cartes.push({ id: `classique-${perso}`, niveau: n, titre: `Classique · ${n}` });
for (const n of ['commune', 'rare', 'epique', 'legendaire', 'champion'] as NiveauCarte[]) cartes.push({ id: `beach-${perso}-${n}`, niveau: n, titre: `Beach · ${n}` });
const zone = document.getElementById('cartes')!;
for (const c of cartes) {
  try { zone.insertAdjacentHTML('beforeend', `<figure class="fp-carte" data-carte="${c.id.startsWith(`beach-`) ? c.id : `${c.id}-${c.niveau}`}">${faceCarte(trouverLutteur(c.id), c.niveau, { puissance: null })}<small>${c.titre}</small></figure>`); }
  catch (e) { console.warn('carte absente', c.id, e); }
}

// Le modèle 3D seul : socle doré, lumière de studio, il tourne lentement et joue son attente.
const boite = document.getElementById('modele')!;
const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
rendu.setPixelRatio(Math.min(2, devicePixelRatio)); rendu.setSize(boite.clientWidth, boite.clientHeight); rendu.outputColorSpace = THREE.SRGBColorSpace;
boite.appendChild(rendu.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, boite.clientWidth / boite.clientHeight, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xfff3d6, 0x1d3a6e, 1.6));
const soleil = new THREE.DirectionalLight(0xffffff, 2.2); soleil.position.set(2, 4, 3); scene.add(soleil);
const contre = new THREE.DirectionalLight(0xf6d27a, 1.4); contre.position.set(-3, 2, -3); scene.add(contre);
const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.08, 64), new THREE.MeshStandardMaterial({ color: 0xc8902e, metalness: 0.7, roughness: 0.3 }));
socle.position.y = -0.04; scene.add(socle);
const pivot = new THREE.Group(); scene.add(pivot);
let anim: Animateur | null = null, mouvement = q.get('mouvement') ?? 'idle', angle = Number(q.get('angle') ?? NaN);
chargerModeleNomme(perso).then(async (m) => {
  const b = new THREE.Box3().setFromObject(m), h = b.max.y - b.min.y, k = 1.8 / h;
  m.scale.setScalar(k); m.position.y = -b.min.y * k; pivot.add(m);
  camera.position.set(0, 1.05, 5.2); camera.lookAt(0, 0.92, 0);
  anim = await animateurDe(m);
  document.getElementById('charge')?.remove();
  document.body.dataset.pret = '1';
}).catch((e) => { document.getElementById('charge')!.textContent = `Modèle absent : ${e}`; });
let avant = performance.now();
rendu.setAnimationLoop((t) => {
  const dt = Math.min(0.05, (t - avant) / 1000); avant = t;
  if (Number.isFinite(angle)) pivot.rotation.y = angle; else pivot.rotation.y += dt * 0.5;
  anim?.jouer({ clip: mouvement, cadence: 1 }, dt);
  rendu.render(scene, camera);
});
// Pour les photos : tourner à un angle, changer de mouvement.
(window as unknown as { __fiche?: unknown }).__fiche = { tourner: (a: number) => { angle = a; }, mouvement: (m: string) => { mouvement = m; } };
