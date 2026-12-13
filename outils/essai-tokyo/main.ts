// Essai « Japon · Tokyo » : la page. Le joueur se promène au doigt (ou aux flèches) ; « STYLE » bascule entre le style
// actuel et le nouveau, « ESSAI » ouvre les réglages (les couches une à une, la finesse, la mesure de fluidité).
// Les boutons, la mini-carte et le dialogue se replacent seuls quand le téléphone passe à l'horizontale (index.html).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import cocoach from '../../src/monde/modeles/cocoach.glb?inline';
import { MODELES_RECUS, RIEN, TOUT, construire, type Couches, type Monde } from './monde';
import { MURS, TOKYO, avancer, habitantProche, poses, solEn, emprise, vueDegagee, BATIMENTS } from './quartier';

const T = TOKYO, $ = <E extends HTMLElement>(s: string) => document.querySelector(s) as E;
const params = new URLSearchParams(location.hash.slice(1));
const robot = !!(window as unknown as { __robot?: boolean }).__robot;

// ---------- Rendu ----------
const rendu = new THREE.WebGLRenderer({ antialias: !robot, powerPreference: 'high-performance' });
let finesse = Number(params.get('finesse')) || Math.min(window.devicePixelRatio || 1, 2);
rendu.shadowMap.type = THREE.PCFSoftShadowMap;
$('#toile').append(rendu.domElement);
const camera = new THREE.PerspectiveCamera(T.camera.champ, 1, 0.3, 800);

let couches: Couches = { ...(params.get('style') === 'actuel' ? RIEN : TOUT) };
for (const k of (params.get('sans') ?? '').split(',').filter(Boolean)) (couches as unknown as Record<string, boolean>)[k] = false;
let monde!: Monde;
const joueur = new THREE.Group();
const pos = { x: Number(params.get('x') ?? T.depart.x), z: Number(params.get('z') ?? T.depart.z) };
let angle = Math.PI, pas = 0, basse = params.get('camera') === 'basse';

function rebatir() {
  monde?.detruire();
  const nouveau = couches.ciel;
  rendu.shadowMap.enabled = !robot && (couches.ombres || !nouveau);
  rendu.toneMapping = nouveau ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
  rendu.toneMappingExposure = 1.3;
  monde = construire(couches, robot, finesse > 1.2);
  monde.scene.add(joueur);
  const tout = Object.values(couches).every(Boolean), rien = Object.values(couches).every((v) => !v);
  $('#etiquette').textContent = tout ? 'Nouveau style' : rien ? 'Style actuel' : 'Mélange des deux';
  $('#bascule').classList.toggle('actif', !rien);
  document.querySelectorAll<HTMLInputElement>('[data-couche]').forEach((c) => { c.checked = (couches as unknown as Record<string, boolean>)[c.dataset.couche!]; });
  document.querySelectorAll<HTMLElement>('[data-style]').forEach((b) => b.classList.toggle('actif', b.dataset.style === 'nouveau' ? tout : rien));
}

// ---------- Le joueur : le modèle du coach, dont on balance les bras et les jambes ----------
const membres: Record<string, THREE.Object3D> = {};
{
  const texte = atob(cocoach.slice(cocoach.indexOf(',') + 1)), octets = new Uint8Array(texte.length);
  for (let i = 0; i < texte.length; i++) octets[i] = texte.charCodeAt(i);
  new GLTFLoader().parseAsync(octets.buffer, '').then((g) => {
    const boite = new THREE.Box3().setFromObject(g.scene), k = T.joueur.hauteur / (boite.max.y - boite.min.y);
    g.scene.scale.setScalar(k); g.scene.position.y = -boite.min.y * k;
    // La silhouette : le joueur redessiné d'une couleur unie là où un décor le cache (derrière un arbre, un poteau).
    const cache = new THREE.MeshBasicMaterial({ color: 0x17396f, depthFunc: THREE.GreaterDepth, depthWrite: false });
    const pieces: THREE.Mesh[] = []; g.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) pieces.push(o as THREE.Mesh); });
    for (const m of pieces) {
      const sk = (m as THREE.SkinnedMesh).isSkinnedMesh ? m as unknown as THREE.SkinnedMesh : null;
      const ombre = sk ? new THREE.SkinnedMesh(m.geometry, cache) : new THREE.Mesh(m.geometry, cache);
      if (sk) (ombre as unknown as THREE.SkinnedMesh).bind(sk.skeleton, sk.bindMatrix);
      ombre.renderOrder = 1; m.renderOrder = 2; ombre.userData.silhouette = true; m.add(ombre);
    }
    g.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.silhouette) o.castShadow = true; if (['LeftArm', 'RightArm', 'LeftLeg', 'RightLeg'].includes(o.name)) membres[o.name] = o; });
    joueur.add(g.scene);
  });
}

// ---------- Commandes : une manette qui apparaît sous le doigt, ou les flèches du clavier ----------
const dir = { x: 0, z: 0 }, touches = new Set<string>(), manette = $('#manette'), bouton = manette.firstElementChild as HTMLElement;
let doigt: { id: number; x: number; y: number } | null = null;
rendu.domElement.addEventListener('pointerdown', (e) => { doigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; manette.style.display = 'block'; manette.style.left = `${e.clientX}px`; manette.style.top = `${e.clientY}px`; bouton.style.transform = ''; rendu.domElement.setPointerCapture(e.pointerId); });
rendu.domElement.addEventListener('pointermove', (e) => {
  if (!doigt || e.pointerId !== doigt.id) return;
  const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y, d = Math.hypot(dx, dy), m = Math.min(d, 46);
  dir.x = d > 6 ? dx / d * Math.min(1, d / 46) : 0; dir.z = d > 6 ? dy / d * Math.min(1, d / 46) : 0;
  bouton.style.transform = d ? `translate(${dx / d * m}px, ${dy / d * m}px)` : '';
});
const lacher = (e: PointerEvent) => { if (doigt && e.pointerId === doigt.id) { doigt = null; dir.x = dir.z = 0; manette.style.display = 'none'; } };
rendu.domElement.addEventListener('pointerup', lacher); rendu.domElement.addEventListener('pointercancel', lacher);
addEventListener('keydown', (e) => touches.add(e.key)); addEventListener('keyup', (e) => touches.delete(e.key));

// ---------- Mini-carte : le plan du quartier, le nord en haut ----------
const carte = $('#carte').firstElementChild as HTMLCanvasElement, cc = carte.getContext('2d')!;
const plan = document.createElement('canvas'), ECH = 4, L = { x1: -37, x2: 62, z1: -69, z2: 58 };
plan.width = (L.x2 - L.x1) * ECH; plan.height = (L.z2 - L.z1) * ECH;
{
  const c = plan.getContext('2d')!, teintes = { eau: '#2f9fc0', pont: '#c8372d', chaussee: '#50545d', trottoir: '#a8a49a', pave: '#d8c9a3', herbe: '#62a352', gravier: '#e3d6b4' };
  for (let x = L.x1; x < L.x2; x += 0.5) for (let z = L.z1; z < L.z2; z += 0.5) { c.fillStyle = teintes[solEn(x + 0.25, z + 0.25)]; c.fillRect((x - L.x1) * ECH, (z - L.z1) * ECH, ECH / 2 + 0.5, ECH / 2 + 0.5); }
  for (const q of poses()) { const r = emprise(q); if (!r || r.x2 - r.x1 < 2) continue; c.fillStyle = q.genre === 'temple' || q.genre === 'pagode' ? '#c8372d' : q.genre.startsWith('boutique') ? '#e8b64c' : '#6f6a62'; c.fillRect((r.x1 - L.x1) * ECH, (r.z1 - L.z1) * ECH, (r.x2 - r.x1) * ECH, (r.z2 - r.z1) * ECH); }
  c.fillStyle = '#c8372d'; c.fillRect((-5.5 - L.x1) * ECH, (33 - L.z1) * ECH, 11 * ECH, 4 * ECH);
}
function dessinerCarte() {
  const n = carte.width, vu = 34; // mètres visibles de part et d'autre du joueur
  cc.fillStyle = '#1b2c4a'; cc.fillRect(0, 0, n, n);
  const k = n / (vu * 2) / ECH;
  cc.drawImage(plan, n / 2 - (pos.x - L.x1) * ECH * k, n / 2 - (pos.z - L.z1) * ECH * k, plan.width * k, plan.height * k);
  cc.fillStyle = '#fff'; cc.strokeStyle = '#0e2a5a'; cc.lineWidth = 4;
  cc.save(); cc.translate(n / 2, n / 2); cc.rotate(Math.PI - angle); cc.beginPath(); cc.moveTo(0, -13); cc.lineTo(9, 10); cc.lineTo(0, 5); cc.lineTo(-9, 10); cc.closePath(); cc.stroke(); cc.fill(); cc.restore();
}

// ---------- Dialogues ----------
const bulle = $('#bulle'), parler = $('#parler');
let ouvert: string | null = null;
parler.onclick = () => { const h = habitantProche(pos.x, pos.z); if (!h) return; ouvert = h.id; bulle.querySelector('b')!.textContent = h.nom; bulle.querySelector('span')!.textContent = h.texte; bulle.style.display = 'block'; document.body.classList.add('dialogue'); };
const fermerBulle = () => { ouvert = null; bulle.style.display = 'none'; document.body.classList.remove('dialogue'); };
bulle.querySelector('button')!.onclick = fermerBulle;

// ---------- Réglages ----------
const panneau = $('#panneau');
$('#ouvrir').onclick = () => { panneau.style.display = 'block'; };
$('#fermer').onclick = () => { panneau.style.display = 'none'; };
$('#bascule').onclick = () => { couches = { ...(Object.values(couches).every((v) => !v) ? TOUT : RIEN) }; rebatir(); };
document.querySelectorAll<HTMLElement>('[data-style]').forEach((b) => { b.onclick = () => { couches = { ...(b.dataset.style === 'nouveau' ? TOUT : RIEN) }; rebatir(); }; });
document.querySelectorAll<HTMLInputElement>('[data-couche]').forEach((c) => { c.onchange = () => { (couches as unknown as Record<string, boolean>)[c.dataset.couche!] = c.checked; rebatir(); }; });
const majCamera = () => { document.querySelectorAll<HTMLElement>('[data-cam]').forEach((b) => b.classList.toggle('actif', (b.dataset.cam === 'basse') === basse)); document.getElementById('vue')!.classList.toggle('actif', basse); taille(); };
document.getElementById('vue')!.onclick = () => { basse = !basse; majCamera(); };
document.querySelectorAll<HTMLElement>('[data-cam]').forEach((b) => { b.onclick = () => { basse = b.dataset.cam === 'basse'; majCamera(); }; });
const majFinesse = () => { rendu.setPixelRatio(robot ? 1 : finesse); taille(); document.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => b.classList.toggle('actif', Math.abs(Number(b.dataset.f) - finesse) < 0.26)); };
document.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => { b.onclick = () => { finesse = Number(b.dataset.f); majFinesse(); rebatir(); }; });

// ---------- Mesure de la fluidité ----------
const durees: number[] = [];
let mesure: { fin: number; durees: number[]; rendre?: (r: Resultat) => void } | null = null;
interface Resultat { ips: number; ipsBas: number; ms: number; triangles: number; appels: number; finesse: number; pixels: string }
function bilan(d: number[]): Resultat {
  const tri = [...d].sort((a, b) => a - b), moy = d.reduce((s, x) => s + x, 0) / d.length, lent = tri[Math.floor(tri.length * 0.99)] ?? moy;
  return { ips: Math.round(1000 / moy), ipsBas: Math.round(1000 / lent), ms: Math.round(moy * 10) / 10, triangles: rendu.info.render.triangles, appels: rendu.info.render.calls, finesse, pixels: `${rendu.domElement.width}×${rendu.domElement.height}` };
}
const mesurer = (secondes = 10) => new Promise<Resultat>((rendre) => { mesure = { fin: performance.now() + secondes * 1000, durees: [], rendre }; });
$('#mesurer').onclick = async () => {
  $('#resultat').textContent = 'Mesure en cours : promène-toi…'; panneau.style.display = 'none';
  const r = await mesurer(); panneau.style.display = 'block';
  $('#resultat').textContent = `${$('#etiquette').textContent} · finesse ${r.finesse}\n${r.ips} images/s en moyenne (${r.ms} ms)\n${r.ipsBas} images/s dans les pires moments\n${r.triangles.toLocaleString('fr')} triangles, ${r.appels} appels de dessin\nimage de ${r.pixels} points`;
};

// ---------- La boucle ----------
function taille() {
  const l = innerWidth, h = innerHeight, paysage = l > h;
  rendu.setSize(l, h, false);
  camera.aspect = l / h; camera.fov = basse ? (paysage ? T.camera.champPaysage : T.camera.basse.champ) : paysage ? T.camera.champPaysage : T.camera.champ; camera.updateProjectionMatrix();
}
addEventListener('resize', taille); addEventListener('orientationchange', () => setTimeout(taille, 250));
const vise = new THREE.Vector3(), horloge = new THREE.Clock();
let avant = performance.now(), tempsCarte = 0, plongee = 0, proche = 1;
function image() {
  const maintenant = performance.now(), dt = Math.min(0.05, horloge.getDelta());
  durees.push(maintenant - avant); if (durees.length > 60) durees.shift();
  if (mesure) { mesure.durees.push(maintenant - avant); if (maintenant >= mesure.fin) { const m = mesure; mesure = null; m.rendre?.(bilan(m.durees.slice(5))); } }
  avant = maintenant;
  // Le déplacement.
  let dx = dir.x, dz = dir.z;
  if (touches.has('ArrowLeft')) dx -= 1; if (touches.has('ArrowRight')) dx += 1; if (touches.has('ArrowUp')) dz -= 1; if (touches.has('ArrowDown')) dz += 1;
  const force = Math.min(1, Math.hypot(dx, dz));
  if (force > 0.05 && !ouvert) {
    const n = Math.hypot(dx, dz), v = T.joueur.vitesse * force * dt, p = avancer(pos, dx / n * v, dz / n * v, MURS);
    pos.x = p.x; pos.z = p.z; pas += v * 2.2;
    const cible = Math.atan2(dx, dz); let d = cible - angle; d = Math.atan2(Math.sin(d), Math.cos(d)); angle += d * Math.min(1, dt * 12);
  } else if (ouvert && !habitantProche(pos.x, pos.z)) fermerBulle();
  const balance = force > 0.05 && !ouvert ? Math.sin(pas) * 0.7 : 0;
  if (membres.LeftArm) { membres.LeftArm.rotation.x = balance; membres.RightArm.rotation.x = -balance; membres.LeftLeg.rotation.x = -balance; membres.RightLeg.rotation.x = balance; }
  joueur.position.set(pos.x, solEn(pos.x, pos.z) === 'pont' ? 0 : 0.02, pos.z); joueur.rotation.y = angle;
  // La caméra : derrière (au sud) et au-dessus ; plus basse et plus large à l'horizontale.
  const paysage = innerWidth > innerHeight, B = T.camera.basse, recul = basse ? B.recul : paysage ? T.camera.reculPaysage : T.camera.recul, haut = basse ? B.hauteur : paysage ? T.camera.hauteurPaysage : T.camera.hauteur;
  // Un bâtiment entre elle et le joueur : elle se rapproche d'abord ; si rien n'y fait, elle passe en plongée. En douceur.
  // Un arbre ne fait pas bouger la caméra (elle plongeait, et le joueur devenait minuscule) : il reste visible en silhouette.
  const libre = [1, 0.75, 0.55, 0.4].find((k) => vueDegagee(pos.x, pos.z, pos.x, haut, pos.z + recul * k, BATIMENTS));
  proche += ((libre ?? 1) - proche) * Math.min(1, dt * 5);
  plongee += ((libre ? 0 : 1) - plongee) * Math.min(1, dt * 5);
  const r = recul * proche + (T.camera.plongee.recul - recul * proche) * plongee, y = haut + (T.camera.plongee.hauteur - haut) * plongee;
  camera.position.set(pos.x, y, pos.z + r);
  vise.set(pos.x, basse ? 1.4 + (B.hautVise - 1.4) * (1 - plongee) : 1.4, pos.z - (basse ? B.devant : paysage ? 5 : 2) * (1 - plongee)); camera.lookAt(vise);
  if (vueLibre) { camera.position.set(vueLibre[0], vueLibre[1], vueLibre[2]); camera.lookAt(vueLibre[3], vueLibre[4], vueLibre[5]); } // pour les photos de contrôle des décors
  monde.animer(horloge.elapsedTime, joueur.position);
  rendu.render(monde.scene, camera);
  parler.style.display = habitantProche(pos.x, pos.z) && !ouvert ? 'block' : 'none';
  if (maintenant - tempsCarte > 120) {
    tempsCarte = maintenant; dessinerCarte();
    const moy = durees.reduce((s, x) => s + x, 0) / Math.max(1, durees.length);
    $('#mesure').textContent = `${Math.round(1000 / moy)} images/s\n${rendu.info.render.triangles.toLocaleString('fr')} triangles\n${rendu.info.render.calls} appels`;
  }
  requestAnimationFrame(image);
}
let vueLibre: number[] | null = null;
rebatir(); majFinesse(); majCamera(); image();
// Pour les photos et les mesures automatiques.
(window as unknown as Record<string, unknown>).__essai = {
  placer: (x: number, z: number, a = Math.PI) => { pos.x = x; pos.z = z; angle = a; },
  vue: (v: number[] | null) => { vueLibre = v; }, poses: () => poses(),
  style: (s: 'actuel' | 'nouveau', sans: string[] = []) => { couches = { ...(s === 'nouveau' ? TOUT : RIEN) }; for (const k of sans) (couches as unknown as Record<string, boolean>)[k] = false; rebatir(); },
  seule: (k: string) => { couches = { ...RIEN, [k]: true }; rebatir(); },
  mesurer, etat: () => ({ ...pos, couches, modeles: MODELES_RECUS, triangles: rendu.info.render.triangles, appels: rendu.info.render.calls }),
  camera: (c: 'jeu' | 'basse') => { basse = c === 'basse'; majCamera(); },
  parler: () => parler.click(), marcher: (x: number, z: number) => { dir.x = x; dir.z = z; },
};
