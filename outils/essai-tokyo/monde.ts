// Essai « Japon · Tokyo » : la scène, dans les deux styles. « actuel » : des volumes simples aux couleurs unies, le
// ciel uni, la mer plate, les mêmes lumières que le monde d'aujourd'hui (src/monde/scene.ts). « nouveau » : décors
// modelés et peints, sols peints, eau animée, ciel en dégradé, nuages, lumière chaude, ombres douces.
// Chaque couche du nouveau style s'allume ou s'éteint à part, pour mesurer ce qu'elle coûte.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Lot, dessiner, habillageBoutiques, habitant, vitresImmeuble } from './formes';
import { TOKYO, poses, solEn, type Pose } from './quartier';

export interface Couches { decors: boolean; sols: boolean; eau: boolean; ciel: boolean; ombres: boolean; petales: boolean }
export const TOUT: Couches = { decors: true, sols: true, eau: true, ciel: true, ombres: true, petales: true };
export const RIEN: Couches = { decors: false, sols: false, eau: false, ciel: false, ombres: false, petales: false };
export interface Monde { scene: THREE.Scene; animer: (t: number, joueur: THREE.Vector3) => void; triangles: number; detruire: () => void }

const T = TOKYO;
// Les modèles 3D générés, quand ils sont là : outils/essai-tokyo/modeles/tokyo-<genre>.glb remplace la forme du code.
const FICHIERS = import.meta.glob<string>('./modeles/*.glb', { query: '?inline', import: 'default' });
const aModele = (genre: string) => `./modeles/tokyo-${genre}.glb` in FICHIERS;
export const MODELES_RECUS = Object.keys(FICHIERS).map((f) => f.slice('./modeles/tokyo-'.length, -'.glb'.length));
async function chargerModele(genre: string): Promise<THREE.Object3D> {
  const donnees = await FICHIERS[`./modeles/tokyo-${genre}.glb`](), texte = atob(donnees.slice(donnees.indexOf(',') + 1)), octets = new Uint8Array(texte.length);
  for (let i = 0; i < texte.length; i++) octets[i] = texte.charCodeAt(i);
  const gltf = await new GLTFLoader().parseAsync(octets.buffer, '');
  gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  if (genre === 'immeuble') gltf.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.map) m.map = beige(m.map); });
  return gltf.scene;
}
/**
 * L'immeuble d'angle (retouche du 23/12/2026, D5 : « trop sombre et gris, voulu beige ») : ses murs prennent le gris neutre de sa
 * texture (107, 107, 107 : 416 m² sur 650). On repeint ce gris en plâtre beige, un peu nuancé du haut vers le bas, sans toucher
 * aux autres couleurs (enseignes, rideaux, bois). Les fenêtres éclairées sont posées à part (vitresImmeuble, formes.ts).
 */
function beige(t: THREE.Texture): THREE.Texture {
  const img = t.image as CanvasImageSource & { width: number; height: number };
  const toile = document.createElement('canvas'); toile.width = img.width; toile.height = img.height;
  const c = toile.getContext('2d')!; c.drawImage(img, 0, 0);
  const d = c.getImageData(0, 0, toile.width, toile.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2];
    if (Math.abs(r - 107) > 6 || Math.abs(g - 107) > 6 || Math.abs(b - 107) > 6) continue;
    const y = Math.floor(i / 4 / toile.width) / toile.height, v = 1 - 0.06 * y;
    p[i] = 232 * v; p[i + 1] = 214 * v; p[i + 2] = 180 * v;
  }
  c.putImageData(d, 0, 0);
  const n = new THREE.CanvasTexture(toile);
  n.flipY = t.flipY; n.colorSpace = t.colorSpace; n.wrapS = t.wrapS; n.wrapT = t.wrapT; n.magFilter = t.magFilter; n.minFilter = t.minFilter; n.anisotropy = t.anisotropy;
  t.dispose();
  return n;
}

// ---------- Les sols peints (nouveau style) : de petites images dessinées par le code, répétées ----------
function peinture(taille: number, fond: string, traits: (c: CanvasRenderingContext2D, n: number) => void, repete: number): THREE.CanvasTexture {
  const toile = document.createElement('canvas'); toile.width = toile.height = taille;
  const c = toile.getContext('2d')!;
  c.fillStyle = fond; c.fillRect(0, 0, taille, taille);
  traits(c, taille);
  const t = new THREE.CanvasTexture(toile);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repete, repete); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const alea = (g: number) => { const s = Math.sin(g * 91.7 + 13.3) * 43758.5453; return s - Math.floor(s); };
const taches = (c: CanvasRenderingContext2D, n: number, couleurs: string[], nombre: number, r1: number, r2: number, graine: number) => {
  for (let i = 0; i < nombre; i++) {
    c.fillStyle = couleurs[i % couleurs.length]; c.globalAlpha = 0.25 + alea(graine + i) * 0.4;
    const x = alea(graine + i * 3.1) * n, y = alea(graine + i * 7.7) * n, r = r1 + alea(graine + i * 1.3) * (r2 - r1);
    for (const [dx, dy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { c.beginPath(); c.ellipse(x + dx, y + dy, r, r * (0.5 + alea(graine + i) * 0.5), alea(i) * 3, 0, 7); c.fill(); } // raccord sans couture
  }
  c.globalAlpha = 1;
};
const SOLS = {
  pave: () => peinture(256, '#b9ab93', (c, n) => { // dalles de pierre claires, joints sombres, usure peinte
    taches(c, n, ['#cfc3ab', '#a89a82', '#d8ceb9'], 40, 14, 40, 1);
    c.strokeStyle = 'rgba(90,78,62,.55)'; c.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * n / 4); c.lineTo(n, i * n / 4); c.stroke(); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) { const x = (i + (r % 2) * 0.5) * n / 2; c.beginPath(); c.moveTo(x, r * n / 4); c.lineTo(x, (r + 1) * n / 4); c.stroke(); }
  }, 1),
  chaussee: () => peinture(256, '#62656d', (c, n) => { taches(c, n, ['#696c74', '#5c5f67'], 40, 10, 34, 2); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 400; i++) c.fillRect(alea(i * 1.9) * n, alea(i * 4.3) * n, 1.5, 1.5); }, 1),
  trottoir: () => peinture(256, '#a7a39a', (c, n) => {
    taches(c, n, ['#b6b2a8', '#989489'], 30, 10, 30, 3);
    c.strokeStyle = 'rgba(70,68,62,.4)'; c.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(0, i * n / 8); c.lineTo(n, i * n / 8); c.moveTo(i * n / 8, 0); c.lineTo(i * n / 8, n); c.stroke(); }
  }, 1),
  herbe: () => peinture(256, '#5f9a4e', (c, n) => {
    taches(c, n, ['#74b05c', '#4f8742', '#8cc06a', '#467a3c'], 90, 5, 26, 4);
    c.fillStyle = 'rgba(255,214,228,.9)'; for (let i = 0; i < 60; i++) c.fillRect(alea(i * 2.3) * n, alea(i * 5.1) * n, 2.5, 2.5); // des pétales tombés
  }, 1),
  gravier: () => peinture(256, '#cdbf9f', (c, n) => { taches(c, n, ['#dccfb0', '#bcae8c', '#e6dcc2'], 80, 3, 12, 5); c.fillStyle = 'rgba(120,105,80,.5)'; for (let i = 0; i < 500; i++) c.fillRect(alea(i * 1.7) * n, alea(i * 3.9) * n, 1.5, 1.5); }, 1),
};
const UNIS = { pave: 0xcdb991, chaussee: 0x3d4048, trottoir: 0x9a968c, herbe: 0x4f8a5b, gravier: 0xd8c9a3, pont: 0x6a6f78, eau: 0x1f9fb4 };

/** Un morceau de sol plat (x1..x2, z1..z2). Peint : son image se répète tous les `maille` mètres. */
function sol(scene: THREE.Scene, sorte: keyof typeof SOLS, r: { x1: number; x2: number; z1: number; z2: number }, peint: boolean, y = 0, maille = 6) {
  const l = r.x2 - r.x1, p = r.z2 - r.z1, g = new THREE.PlaneGeometry(l, p);
  let mat: THREE.Material;
  if (peint) { const t = SOLS[sorte](); t.repeat.set(l / maille, p / maille); t.offset.set(r.x1 / maille, -r.z1 / maille); mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); }
  else mat = new THREE.MeshStandardMaterial({ color: UNIS[sorte], roughness: 0.9 });
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = -Math.PI / 2; m.position.set((r.x1 + r.x2) / 2, y, (r.z1 + r.z2) / 2); m.receiveShadow = true;
  scene.add(m);
}
function sols(scene: THREE.Scene, peint: boolean) {
  const R = T.rue, A = T.avenue, L = { x1: -37, x2: T.riviere.x1, z1: -69, z2: 58 };
  sol(scene, 'trottoir', L, peint, -0.02, 4);
  sol(scene, 'chaussee', { x1: L.x1, x2: T.pont.x1, z1: R.z - R.largeur / 2, z2: R.z + R.largeur / 2 }, peint, 0, 8);
  sol(scene, 'chaussee', { x1: A.x - A.largeur / 2, x2: A.x + A.largeur / 2, z1: L.z1, z2: L.z2 }, peint, 0.005, 8);
  sol(scene, 'gravier', T.parvis, peint, 0.01, 7);
  sol(scene, 'pave', { x1: -4, x2: 4, z1: T.parvis.z1 + 6, z2: T.parvis.z2 }, peint, 0.02, 4);
  sol(scene, 'pave', { x1: -2.5, x2: 2.5, z1: T.allee.z1 - 0.5, z2: 39.5 }, peint, 0.02, 4);
  sol(scene, 'pave', { x1: -26, x2: 22, z1: -15.2, z2: -10.8 }, peint, 0.02, 4);
  sol(scene, 'herbe', T.jardin, peint, 0.03, 7);
  sol(scene, 'pave', { x1: 13.7, x2: 16.3, z1: T.jardin.z1 + 8, z2: T.jardin.z2 }, peint, 0.04, 4);
  sol(scene, 'herbe', T.rive, peint, 0.03, 7);
  sol(scene, 'gravier', { x1: 38.2, x2: 41.4, z1: T.rive.z1, z2: T.rive.z2 }, peint, 0.04, 6);
  // Le marquage : passages piétons du carrefour, ligne centrale.
  const blanc = new THREE.MeshStandardMaterial({ color: peint ? 0xf2efe6 : 0xeef2f8, roughness: 0.9 }), bandes: THREE.Mesh[] = [];
  const bande = (x: number, z: number, l: number, p: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), blanc); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.receiveShadow = true; bandes.push(m); };
  for (let i = 0; i < 7; i++) { bande(A.x - A.largeur / 2 - 1.6, R.z - 3.6 + i * 1.2, 2.4, 0.6); bande(A.x + A.largeur / 2 + 1.6, R.z - 3.6 + i * 1.2, 2.4, 0.6); bande(-2.4 + i * 0.8, R.z, 0.45, 7); }
  for (let i = 0; i < 6; i++) { bande(A.x - 3 + i * 1.2, R.z - R.largeur / 2 - 1.6, 0.6, 2.4); bande(A.x - 3 + i * 1.2, R.z + R.largeur / 2 + 1.6, 0.6, 2.4); }
  for (let x = -34; x < 18; x += 5) if (Math.abs(x) > 5) bande(x, R.z, 2.4, 0.16);
  for (let z = -66; z < 34; z += 5) bande(A.x, z, 0.16, 2.4);
  scene.add(...bandes);
}

// ---------- L'eau ----------
function eau(scene: THREE.Scene, belle: boolean): { maj: (t: number) => void } {
  const R = T.riviere, g = new THREE.PlaneGeometry(R.x2 - R.x1 + 200, 420, 1, 1);
  if (!belle) {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: UNIS.eau, roughness: 0.4 }));
    m.rotation.x = -Math.PI / 2; m.position.set(R.x1 + (R.x2 - R.x1 + 200) / 2, -0.9, 0); scene.add(m);
    return { maj: () => {} };
  }
  // Une eau de dessin animé : vaguelettes, reflet du ciel plus fort au loin, scintillement du soleil, écume au bord.
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, bord: { value: R.x1 }, soleil: { value: new THREE.Vector3(-0.62, 0.42, 0.66).normalize() } },
    vertexShader: 'varying vec3 P; void main(){ vec4 w = modelMatrix * vec4(position,1.0); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform float t; uniform float bord; uniform vec3 soleil; varying vec3 P;
      float h(vec2 p){ return sin(p.x*0.9+t*1.1)*0.5 + sin(p.y*1.3-t*0.9)*0.5 + sin((p.x+p.y)*2.1+t*1.7)*0.25 + sin((p.x*1.7-p.y*2.3)+t*2.3)*0.18; }
      void main(){
        vec2 p = P.xz*0.55; float e = 0.12;
        vec3 n = normalize(vec3(h(p-vec2(e,0.))-h(p+vec2(e,0.)), 1.6, h(p-vec2(0.,e))-h(p+vec2(0.,e))));
        vec3 v = normalize(cameraPosition - P);
        float f = pow(1.0 - max(dot(v, n), 0.0), 3.0);
        vec3 fond = mix(vec3(0.05,0.33,0.50), vec3(0.13,0.58,0.70), smoothstep(-0.6, 0.9, h(p*0.5)));
        vec3 ciel = mix(vec3(1.0,0.80,0.62), vec3(0.55,0.75,0.95), clamp(reflect(-v,n).y*1.4, 0.0, 1.0));
        vec3 c = mix(fond, ciel, clamp(f*0.7+0.04, 0.0, 0.72));
        float s = pow(max(dot(reflect(-soleil, n), v), 0.0), 90.0);
        c += vec3(1.0,0.86,0.6) * s * 1.6;
        float rive = 1.0 - smoothstep(0.0, 1.0, P.x - bord);
        float ecume = smoothstep(0.55, 0.9, rive + 0.25*sin(P.z*1.7 + t*1.4) * rive + 0.2*h(p*2.0)*rive);
        c = mix(c, vec3(1.0), ecume*0.85);
        float loin = smoothstep(90.0, 260.0, distance(cameraPosition, P));
        gl_FragColor = vec4(mix(c, vec3(0.98,0.82,0.70), loin*0.5), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = -Math.PI / 2; m.position.set(R.x1 + (R.x2 - R.x1 + 200) / 2, -0.9, 0); scene.add(m);
  return { maj: (t) => { mat.uniforms.t.value = t; } };
}

// ---------- Le ciel ----------
function ciel(scene: THREE.Scene, beau: boolean): { maj: (t: number, joueur: THREE.Vector3) => void } {
  if (!beau) { scene.background = new THREE.Color(0x9fd6f0); scene.fog = new THREE.Fog(0x9fd6f0, 60, 140); return { maj: () => {} }; }
  scene.fog = new THREE.Fog(0xf6cfae, 70, 300);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(360, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { soleil: { value: new THREE.Vector3(-0.62, 0.3, 0.66).normalize() } },
    vertexShader: 'varying vec3 D; void main(){ D = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform vec3 soleil; varying vec3 D;
      void main(){
        float y = clamp(D.y, -0.1, 1.0);
        vec3 c = mix(vec3(1.0,0.80,0.62), vec3(0.62,0.80,0.96), smoothstep(0.0, 0.35, y));
        c = mix(c, vec3(0.30,0.52,0.86), smoothstep(0.3, 0.95, y));
        float s = max(dot(normalize(D), soleil), 0.0);
        c += vec3(1.0,0.72,0.42) * pow(s, 6.0) * 0.45 + vec3(1.0,0.95,0.8) * pow(s, 400.0) * 2.0;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  scene.add(dome);
  // Les nuages : des masses rondes, roses dessous, crème dessus, qui glissent lentement.
  const L = new Lot();
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.3, d = 190 + alea(i) * 90, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a)) * d - 20 + (i % 3) * 60, y = 55 + alea(i + 3) * 45;
    L.placer(x, z, 0, y);
    for (let k = 0; k < 5; k++) L.mettre(new THREE.IcosahedronGeometry(9 + alea(i * 5 + k) * 7, 1), (k - 2) * 11, alea(k + i) * 4, alea(k * 3 + i) * 8, [0xf2a58e, 0xfff6e8], { sy: 0.55, lueur: true });
  }
  const nuages = L.finir().lueur!;
  (nuages.material as THREE.MeshBasicMaterial).fog = false;
  scene.add(nuages);
  return { maj: (t, j) => { dome.position.set(j.x, 0, j.z); nuages.position.set(j.x * 0.9 + Math.sin(t * 0.01) * 30, 0, j.z * 0.9); } };
}

// ---------- Les décors en blocs (style actuel) ----------
function blocs(scene: THREE.Scene): number {
  const mats = new Map<number, THREE.MeshStandardMaterial>(), geo = new THREE.BoxGeometry(1, 1, 1);
  let n = 0;
  const bloc = (l: number, h: number, p: number, c: number, x: number, y: number, z: number) => {
    let m = mats.get(c); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }); mats.set(c, m); }
    const b = new THREE.Mesh(geo, m); b.scale.set(l, h, p); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; scene.add(b); n += 12;
  };
  const rouge = 0xc8372d, toit = 0x3f4b4a, platre = 0xf4e3c1, tronc = 0x7a4f2e;
  for (const q of poses()) {
    const t = (q.tour ?? 0) % 4, dev = (d: number): [number, number] => (t === 0 ? [0, d] : t === 1 ? [-d, 0] : t === 2 ? [0, -d] : [d, 0]), tourne = t % 2 === 1;
    const B = (l: number, h: number, p: number, c: number, y: number, dx = 0, dz = 0) => { const [ax, az] = dev(dz); bloc(tourne ? p : l, h, tourne ? l : p, c, q.x + ax + (tourne ? 0 : dx), y, q.z + az + (tourne ? dx : 0)); };
    switch (q.genre) {
      case 'porte': for (const k of [-1, 1]) bloc(3.2, 6.5, 5, rouge, q.x + k * 3.9, 3.25, q.z); bloc(13.5, 2.6, 8, toit, q.x, 7.8, q.z); bloc(2.4, 3.2, 2.4, 0xd9342b, q.x, 4.4, q.z); break;
      case 'temple': bloc(19, 1.2, 15, 0xa9a69c, q.x, 0.6, q.z); bloc(16.4, 6.2, 11.6, rouge, q.x, 4.3, q.z); bloc(21, 4.5, 16, toit, q.x, 9.6, q.z); break;
      case 'pagode': for (let i = 0; i < 5; i++) { const s = 5.2 - i * 0.5, y = 0.8 + i * 3.75; bloc(s, 2.5, s, rouge, q.x, y + 1.25, q.z); bloc(s + 2.6, 0.9, s + 2.6, toit, q.x, y + 2.95, q.z); } bloc(0.4, 4.4, 0.4, 0xe8b64c, q.x, 21.8, q.z); break;
      case 'torii': for (const k of [-1, 1]) bloc(0.55, 4.5, 0.55, 0xa9a69c, q.x + k * 2.3, 2.25, q.z); bloc(5.4, 0.3, 0.35, 0xa9a69c, q.x, 3.6, q.z); bloc(6.4, 0.45, 0.6, 0xa9a69c, q.x, 4.75, q.z); break;
      case 'sanctuaire': bloc(3.6, 2.6, 2.8, tronc, q.x, 1.3, q.z); bloc(5.4, 1.2, 4.6, 0x4f8a5b, q.x, 3.2, q.z); break;
      case 'boutique-a': case 'boutique-b': case 'boutique-c': {
        const c = q.genre === 'boutique-a' ? 0xe5394a : q.genre === 'boutique-b' ? 0x17396f : 0x3fae6b;
        B(4, 3.3, 3.2, platre, 1.65); B(3.4, 2.4, 0.3, 0x2a1c14, 1.4, 0, 1.5); B(3.9, 0.15, 1.4, c, 2.75, 0, 2.2); B(4.3, 0.8, 3.8, toit, 3.7); break;
      }
      case 'immeuble': bloc(7, 14, 7, 0xd8ccb3, q.x, 7, q.z); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { bloc(0.95, 1.25, 0.08, 0x26344d, q.x - 2.55 + i * 1.7, 4.6 + r * 2.5, q.z + 3.52); bloc(0.08, 1.25, 0.95, 0x26344d, q.x + 3.52, 4.6 + r * 2.5, q.z - 2.55 + i * 1.7); } break;
      case 'maison': {
        const l = q.l ?? 6, p = q.p ?? 6, h = q.h ?? 6, c = [0xd8ccb3, 0xa3afba, 0xd49f88, 0xaab8a3, 0x9a7a65][(q.teinte ?? 0) % 5];
        bloc(l, h, p, c, q.x, h / 2, q.z);
        const nb = Math.max(1, Math.floor((tourne ? p : l) / 1.7)), rangs = Math.max(1, Math.floor((h - 0.9) / 2.7));
        for (let r = 0; r < rangs; r++) for (let i = 0; i < nb; i++) B(0.95, 1.25, 0.08, 0x26344d, 0.6 + (r + 0.5) * (h - 0.9) / rangs, ((i + 0.5) / nb - 0.5) * ((tourne ? p : l) - 0.8), (tourne ? l : p) / 2 + 0.02);
        if (h <= 5.5) bloc(l + 0.6, 0.7, p + 0.6, toit, q.x, h + 0.35, q.z);
        break;
      }
      case 'koban': bloc(4.5, 3.2, 3.5, 0xeef2f8, q.x, 1.6, q.z); bloc(4.9, 0.3, 3.9, 0x17396f, q.x, 3.35, q.z); break;
      case 'lanterne-pierre': bloc(0.35, 1.3, 0.35, 0xa9a69c, q.x, 0.65, q.z); bloc(0.7, 0.5, 0.7, 0xa9a69c, q.x, 1.55, q.z); bloc(1, 0.25, 1, 0xa9a69c, q.x, 1.95, q.z); break;
      case 'lanterne-papier': bloc(0.14, 3.6, 0.14, 0x2a4a3c, q.x, 1.8, q.z); bloc(0.5, 0.75, 0.5, 0xd9342b, q.x + 0.6, 2.9, q.z); break;
      case 'distributeur': bloc(1.1, 1.9, 0.8, 0xeef2f8, q.x, 0.95, q.z); bloc(0.9, 0.85, 0.05, 0x5fb0ff, q.x, 1.15, q.z + 0.41); break;
      case 'velo': B(0.15, 0.7, 1.7, 0x5fd0a8, 0.55); break;
      case 'poteau': bloc(0.3, 8, 0.3, 0x8a8c8c, q.x, 4, q.z); bloc(1.8, 0.12, 0.12, tronc, q.x, 7.1, q.z); break;
      case 'encens': bloc(2, 1.2, 2, 0x5e6b58, q.x, 1, q.z); bloc(2.8, 0.5, 2.8, 0x5e6b58, q.x, 2.9, q.z); break;
      case 'bateau': bloc(3, 1, 12, 0x5a3f2d, q.x, -0.4, q.z); bloc(2.5, 1.3, 7.4, platre, q.x, 0.75, q.z - 0.6); bloc(3, 0.3, 8, toit, q.x, 1.55, q.z - 0.6); break;
      case 'cerisier': bloc(0.5, 3, 0.5, tronc, q.x, 1.5, q.z); bloc(4.2, 2.8, 4.2, 0xf6c9d8, q.x, 4.2, q.z); break;
      case 'pin': bloc(0.45, 3.4, 0.45, tronc, q.x, 1.7, q.z); bloc(3, 1.2, 3, 0x2f6b3d, q.x, 3.2, q.z); bloc(2, 1.1, 2, 0x2f6b3d, q.x, 4.4, q.z); break;
      case 'erable': bloc(0.35, 2.6, 0.35, tronc, q.x, 1.3, q.z); bloc(3.2, 2, 3.2, 0xd9442f, q.x, 3.4, q.z); break;
      case 'banc': B(1.6, 0.5, 0.5, tronc, 0.25); break;
    }
  }
  // Le pont rouge, le quai, la rive d'en face.
  const P = T.pont;
  bloc(P.x2 - P.x1, 0.5, P.largeur, 0x6a6f78, (P.x1 + P.x2) / 2, -0.25, P.z);
  for (const k of [-1, 1]) bloc(P.x2 - P.x1, 1.1, 0.4, 0xc8372d, (P.x1 + P.x2) / 2, 0.55, P.z + k * (P.largeur / 2 + 0.25));
  bloc(0.5, 1, T.rive.z2 - T.rive.z1, 0x8a8c8c, T.rive.x2 + 0.2, 0.5, (T.rive.z1 + T.rive.z2) / 2);
  bloc(1.2, 1.4, 130, 0x9a968c, T.riviere.x1 - 0.1, -0.7, -5);
  bloc(60, 2, 200, 0x9a968c, 150, -0.2, 0);
  for (let i = 0; i < 14; i++) bloc(9 + (i % 3) * 3, 10 + (i * 7 % 5) * 6, 9, [0xa3afba, 0xd8ccb3, 0x9a7a65][i % 3], 130, 6 + (i * 7 % 5) * 3, -90 + i * 13);
  bloc(3, 90, 3, 0xc9d3dc, 165, 45, -70);
  for (const h of T.habitants) { bloc(0.7, 1.3, 0.5, 0xe5394a, h.x, 0.65, h.z); bloc(0.45, 0.45, 0.45, 0xf0c8a0, h.x, 1.55, h.z); }
  return n;
}

// ---------- Le décor fixe du nouveau style (pont, quai, rive d'en face, câbles) ----------
function fixe(L: Lot) {
  const P = T.pont, long = P.x2 - P.x1, mx = (P.x1 + P.x2) / 2, rouge: [number, number] = [0xa82d24, 0xe0503f], pierre: [number, number] = [0x8a877f, 0xbdb9ad];
  L.placer(0, 0);
  L.mettre(new THREE.BoxGeometry(long, 0.6, P.largeur), mx, -0.3, P.z, [0x5a5e66, 0x7c818a]);
  for (const k of [-1, 1]) {
    const z = P.z + k * (P.largeur / 2 + 0.25);
    L.mettre(new THREE.BoxGeometry(long, 0.16, 0.2), mx, 1.05, z, rouge);
    for (let x = P.x1 + 1; x < P.x2; x += 1.6) L.mettre(new THREE.BoxGeometry(0.12, 1, 0.12), x, 0.5, z, rouge);
    for (let a = 0; a < 3; a++) { // trois arches rouges sous le tablier
      const x0 = P.x1 + 12 + a * 19, arche = new THREE.CatmullRomCurve3([...Array(9)].map((_, i) => new THREE.Vector3(x0 + i * 2.2, -0.6 - 0.9 * (1 - Math.sin(i / 8 * Math.PI)) * 1.2, z)));
      L.mettre(new THREE.TubeGeometry(arche, 12, 0.3, 6), 0, 0, 0, rouge);
    }
  }
  for (let a = 0; a < 4; a++) L.mettre(new THREE.BoxGeometry(2.2, 3, P.largeur + 2), P.x1 + 11 + a * 19, -1.8, P.z, pierre);
  // Le quai : son mur de pierre, le garde-corps de la rive.
  L.mettre(new THREE.BoxGeometry(1.2, 1.5, 132), T.riviere.x1 - 0.1, -0.76, -6, pierre);
  for (let z = T.rive.z1; z < P.z - P.largeur / 2 - 1; z += 2) L.mettre(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), T.rive.x2 + 0.2, 0.5, z, [0x2c3a35, 0x52685f]);
  L.mettre(new THREE.BoxGeometry(0.1, 0.08, P.z - P.largeur / 2 - T.rive.z1), T.rive.x2 + 0.2, 1, (T.rive.z1 + P.z - P.largeur / 2) / 2, [0x2c3a35, 0x52685f]);
  L.mettre(new THREE.BoxGeometry(0.06, 0.05, P.z - P.largeur / 2 - T.rive.z1), T.rive.x2 + 0.2, 0.55, (T.rive.z1 + P.z - P.largeur / 2) / 2, [0x2c3a35, 0x52685f]);
  // Les bordures de trottoir.
  const R = T.rue, A = T.avenue, bord: [number, number] = [0x8d897f, 0xc9c5ba];
  for (const k of [-1, 1]) { L.mettre(new THREE.BoxGeometry(59, 0.14, 0.25), -7.5, 0.07, R.z + k * (R.largeur / 2 + 0.12), bord); L.mettre(new THREE.BoxGeometry(0.25, 0.14, 104), A.x + k * (A.largeur / 2 + 0.12), 0.07, -17, bord); }
  // La rive d'en face : un quai, des immeubles dans la brume, la grande tour.
  L.mettre(new THREE.BoxGeometry(70, 2.4, 300), 156, -0.3, 0, pierre);
  for (let i = 0; i < 22; i++) { const h = 10 + alea(i) * 30, l = 8 + alea(i + 9) * 8; L.mettre(new THREE.BoxGeometry(l, h, 9), 128 + alea(i + 4) * 26, h / 2 + 0.9, -140 + i * 13, [0x8fa0b8, 0xd9cfd0], { lueur: true }); }
  L.mettre(new THREE.CylinderGeometry(0.8, 3.2, 96, 8), 170, 48, -70, [0xa8b6c9, 0xe9e4ea], { lueur: true });
  L.mettre(new THREE.CylinderGeometry(4.2, 3.4, 5, 10), 170, 72, -70, [0xb8c4d4, 0xf2eef2], { lueur: true });
  L.mettre(new THREE.CylinderGeometry(0.2, 0.5, 26, 6), 170, 109, -70, 0xe9e4ea, { lueur: true });
  // Les câbles entre les poteaux.
  const poteaux = poses().filter((q) => q.genre === 'poteau'), cable = (a: Pose, b: Pose) => {
    for (const d of [-0.6, 0.6]) {
      const c = new THREE.CatmullRomCurve3([new THREE.Vector3(a.x + d, 7.2, a.z), new THREE.Vector3((a.x + b.x) / 2 + d, 6.5, (a.z + b.z) / 2), new THREE.Vector3(b.x + d, 7.2, b.z)]);
      L.mettre(new THREE.TubeGeometry(c, 10, 0.025, 4), 0, 0, 0, 0x22262c);
    }
  };
  for (let i = 0; i < poteaux.length; i++) for (let j = i + 1; j < poteaux.length; j++) { const d = Math.hypot(poteaux[i].x - poteaux[j].x, poteaux[i].z - poteaux[j].z); if (d > 8 && d < 37 && (poteaux[i].x === poteaux[j].x || poteaux[i].z === poteaux[j].z)) cable(poteaux[i], poteaux[j]); }
}

/** Construit le quartier. `couches` : ce qui est dans le nouveau style (tout à faux : le style actuel). */
export function construire(couches: Couches, leger: boolean, ombresFines = true): Monde {
  const scene = new THREE.Scene(), nouveau = couches.ciel;
  let triangles = 0;
  // Les lumières : celles du monde d'aujourd'hui, ou la lumière chaude de fin d'après-midi.
  const dome = nouveau ? new THREE.HemisphereLight(0xfff0dc, 0x8a95b8, 1.75) : new THREE.HemisphereLight(0xdff3ff, 0x3a5a3a, 1.1);
  const soleil = new THREE.DirectionalLight(nouveau ? 0xffd2a0 : 0xffe2b0, nouveau ? 2.5 : 2.2);
  const versSoleil = nouveau ? new THREE.Vector3(-0.5, 0.85, 0.42).normalize() : new THREE.Vector3(0.4, 0.8, 0.45).normalize();
  if (couches.ombres || !nouveau) {
    soleil.castShadow = true;
    const cote = leger ? 512 : nouveau && ombresFines ? 2048 : 1024; // en finesse « légère », des ombres deux fois moins fines
    soleil.shadow.mapSize.set(cote, cote);
    const o = soleil.shadow.camera, d = nouveau ? 34 : 24;
    o.left = -d; o.right = d; o.top = d; o.bottom = -d; o.near = 1; o.far = 140;
    soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.04; soleil.shadow.radius = nouveau ? 4 : 1;
  }
  scene.add(dome, soleil, soleil.target);
  sols(scene, couches.sols);
  const E = eau(scene, couches.eau), C = ciel(scene, couches.ciel);
  const attente: Promise<void>[] = [];
  if (couches.decors) {
    // Le décor est rangé par zones de 30 m : le téléphone ne dessine que les zones à l'écran (et dans l'ombre portée).
    const lots = new Map<string, Lot>(), lot = (x: number, z: number) => { const k = `${Math.floor(x / 30)},${Math.floor(z / 30)}`; let l = lots.get(k); if (!l) { l = new Lot(); lots.set(k, l); } return l; };
    const recus = new Map<string, Pose[]>();
    for (const q of poses()) {
      if (aModele(q.genre)) {
        const k = `${q.genre}|${Math.floor(q.x / 30)},${Math.floor(q.z / 30)}`; recus.set(k, [...(recus.get(k) ?? []), q]);
        if (q.genre === 'immeuble') vitresImmeuble(lot(q.x, q.z), q); // ses fenêtres éclairées (retouche du 23/12/2026)
        continue;
      }
      dessiner(lot(q.x, q.z), q);
    }
    // Les modèles 3D reçus : chaque modèle est lu une seule fois, puis dessiné en série (un seul appel par pièce et par
    // zone de 30 m, pour que le téléphone ne dessine que les zones à l'écran).
    const lus = new Map<string, Promise<THREE.Object3D>>(), pose = new THREE.Matrix4(), quart = new THREE.Quaternion(), UN = new THREE.Vector3(1, 1, 1), HAUT = new THREE.Vector3(0, 1, 0);
    for (const [k, liste] of recus) {
      const genre = k.split('|')[0];
      if (!lus.has(genre)) lus.set(genre, chargerModele(genre));
      attente.push(lus.get(genre)!.then((m) => {
        m.updateMatrixWorld(true);
        m.traverse((o) => {
          const piece = o as THREE.Mesh;
          if (!piece.isMesh) return;
          const serie = new THREE.InstancedMesh(piece.geometry, piece.material, liste.length);
          liste.forEach((q, i) => { pose.compose(new THREE.Vector3(q.x, 0, q.z), quart.setFromAxisAngle(HAUT, -(q.tour ?? 0) * Math.PI / 2), UN); serie.setMatrixAt(i, pose.clone().multiply(piece.matrixWorld)); });
          serie.instanceMatrix.needsUpdate = true; serie.computeBoundingSphere();
          serie.castShadow = true; serie.receiveShadow = true;
          scene.add(serie);
        });
      }));
    }
    const loin = new Lot(); fixe(loin); lots.set('fixe', loin);
    if (aModele('boutique-a')) { const bouts = new Lot(); habillageBoutiques(bouts); lots.set('bouts', bouts); } // les bouts et le dos de la rue commerçante
    for (const l of lots.values()) {
      const f = l.finir();
      if (f.decor) scene.add(f.decor);
      if (f.lueur) scene.add(f.lueur);
      triangles += f.triangles;
    }
    const tenues = [[0xd98aa5, 0x2a1c14], [0x8a6a4a, 0xd9d2c3], [0x3f6a9a, 0x3a3a3a]];
    T.habitants.forEach((h, i) => { const g = habitant(tenues[i][0], tenues[i][1]); g.position.set(h.x, 0, h.z); g.rotation.y = Math.atan2(-h.x + (i === 2 ? 60 : 0), 1); scene.add(g); triangles += 900; });
  } else triangles += blocs(scene);
  // Les pétales qui tombent (nouveau style) : de petits points roses portés par le vent.
  let petales: THREE.Points | null = null;
  if (couches.petales) {
    const n = leger ? 120 : 320, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) pos.set([(alea(i) - 0.5) * 60, alea(i + 0.5) * 14, (alea(i + 0.25) - 0.5) * 60], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    petales = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd3e2, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false }));
    petales.frustumCulled = false; scene.add(petales);
  }
  return {
    scene, get triangles() { return triangles; },
    animer(t, j) {
      E.maj(t); C.maj(t, j);
      soleil.target.position.set(j.x, 0, j.z - 6); soleil.position.copy(soleil.target.position).addScaledVector(versSoleil, 70);
      if (petales) {
        const p = petales.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) - 0.012 - alea(i) * 0.01, x = p.getX(i) + 0.012 + Math.sin(t * 0.8 + i) * 0.006;
          if (y < 0) { y = 14; x = (alea(i + t) - 0.5) * 60; }
          p.setXYZ(i, x > 30 ? x - 60 : x, y, p.getZ(i));
        }
        p.needsUpdate = true; petales.position.set(j.x, 0, j.z);
      }
    },
    detruire() { scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); } }); },
  };
}
export { solEn };
