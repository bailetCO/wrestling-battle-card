// Le décor du Cercle de Poussière (combats 3D, lot 2) : la plage de l'Île du Sable, autour du cercle. Affichage seulement.
// Léger, pour l'iPhone : un sol, la mer, un ciel peint, quelques cocotiers du jeu, des piquets et leur corde, et le cercle d'or
// qui se trace dans le sable. Ce qui se trouve entre la caméra et les lutteurs se cache (`degager`).
import * as THREE from 'three';
import { chargerDecor } from './decors3d';

const hasardDe = (graine: number) => () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }; // décor : toujours le même dessin
function toile(l: number, h: number, peindre: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const t = document.createElement('canvas'); t.width = l; t.height = h; peindre(t.getContext('2d')!);
  const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.SRGBColorSpace; return x;
}
/** Le sable : des grains, des creux et des rides du vent. */
const sable = () => {
  const x = toile(512, 512, (g) => {
    const h = hasardDe(7); g.fillStyle = '#e6cd92'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { const r = 20 + h() * 60, X = h() * 512, Y = h() * 512; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { const d = g.createRadialGradient(X + dx, Y + dy, 0, X + dx, Y + dy, r); const c = h() < 0.5 ? '255,240,200' : '196,160,104'; d.addColorStop(0, `rgba(${c},.16)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(X + dx - r, Y + dy - r, 2 * r, 2 * r); } }
    for (let i = 0; i < 5200; i++) { g.fillStyle = h() < 0.5 ? 'rgba(255,246,214,.5)' : 'rgba(170,132,82,.38)'; g.fillRect(h() * 512, h() * 512, 1 + h(), 1 + h()); }
  });
  x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x;
};

export interface PlageDuel {
  /** Le rayon du cercle de lutte (mètres). */ rayon: number;
  /** Trace le cercle d'or (0 : rien, 1 : entier) ; `t` : les secondes, pour son éclat et les vagues ; `alerte` (0 à 1) : il rougit, quelqu'un est au bord. */
  animer: (trace: number, t: number, alerte?: number) => void;
  /** Cache ce qui passe entre la caméra et les lutteurs (leurs bassins), ou qui est contre eux. */ degager: (camera: THREE.Vector3, vers: THREE.Vector3, corps: readonly THREE.Vector3[]) => void;
  /** Le soleil suit les lutteurs (son ombre reste nette). */ eclairer: (x: number, z: number) => void;
}

export function creerPlage(scene: THREE.Scene, rayon: number, fini: () => boolean): PlageDuel {
  const HORIZON = 0xbfe6f2;
  scene.background = new THREE.Color(HORIZON); scene.fog = new THREE.Fog(HORIZON, 26, 95);
  scene.add(new THREE.HemisphereLight(0xdff3ff, 0xc9a66b, 1.5));
  const soleil = new THREE.DirectionalLight(0xfff0cf, 2.9);
  soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.02;
  Object.assign(soleil.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 20 }); scene.add(soleil, soleil.target);
  const eclairer = (x: number, z: number) => { soleil.position.set(x + 4.2, 8.5, z - 3.4); soleil.target.position.set(x, 0, z); };
  eclairer(0, 0);

  // Le ciel : un dôme peint, du blanc chaud de l'horizon au bleu, avec quelques nuages.
  const ciel = toile(1024, 512, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#2f8fd6'); d.addColorStop(0.3, '#66b8e8'); d.addColorStop(0.46, '#a9def2'); d.addColorStop(0.5, '#d9f0f2'); d.addColorStop(1, '#d9f0f2'); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
    const h = hasardDe(21);
    for (let n = 0; n < 13; n++) { const X = h() * 1024, Y = 150 + h() * 76, L = 34 + h() * 70; for (let i = 0; i < 16; i++) { const x = X + (h() - 0.5) * 2 * L, r = (1 - Math.abs(x - X) / L) * 15 + 5, y = Y - h() * r * 0.7; for (const dx of [-1024, 0, 1024]) { const c = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); c.addColorStop(0, 'rgba(255,255,255,.62)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(x + dx - r, y - r, 2 * r, 2 * r); } } }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.MeshBasicMaterial({ map: ciel, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -2; scene.add(dome);

  // La mer tout autour, puis le banc de sable ; la mer est au fond de la vue de côté et de la vue derrière l'épaule.
  const plat = (g: THREE.BufferGeometry, m: THREE.Material, y: number, x = 0, z = 0) => { const p = new THREE.Mesh(g, m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); scene.add(p); return p; };
  const mer = toile(256, 256, (g) => { g.fillStyle = '#25b3c4'; g.fillRect(0, 0, 256, 256); const h = hasardDe(5); for (let i = 0; i < 240; i++) { const X = h() * 256, Y = h() * 256, l = 8 + h() * 30; g.strokeStyle = h() < 0.55 ? 'rgba(190,246,246,.30)' : 'rgba(10,110,150,.22)'; g.lineWidth = 1 + h() * 2; for (const dx of [-256, 0, 256]) { g.beginPath(); g.ellipse(X + dx, Y, l, 2 + h() * 3, 0, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); } } });
  mer.wrapS = mer.wrapT = THREE.RepeatWrapping; mer.repeat.set(26, 26);
  plat(new THREE.CircleGeometry(88, 48), new THREE.MeshBasicMaterial({ map: mer }), -0.16);
  const SX = 7, SZ = -6, RS = 19; // le banc de sable : son milieu et son rayon
  // L'eau claire du bord, l'écume, puis le sable mouillé : des anneaux posés l'un sur l'autre.
  const anneauDe = (de: number, a: number, couleur: number, opacite: number, y: number) => plat(new THREE.RingGeometry(de, a, 72), new THREE.MeshBasicMaterial({ color: couleur, transparent: opacite < 1, opacity: opacite, depthWrite: opacite === 1 }), y, SX, SZ);
  anneauDe(RS - 0.5, RS + 7, 0x8ff0e4, 0.5, -0.12);
  const ecume = [anneauDe(RS + 0.1, RS + 0.55, 0xffffff, 0.9, -0.1), anneauDe(RS + 1.5, RS + 1.75, 0xffffff, 0.5, -0.11), anneauDe(RS + 3.4, RS + 3.55, 0xffffff, 0.3, -0.115)];
  anneauDe(RS - 1.4, RS + 0.35, 0xc9a871, 1, -0.06);
  const grain = sable(); grain.repeat.set(9, 9);
  const sol = plat(new THREE.CircleGeometry(RS - 0.6, 64), new THREE.MeshStandardMaterial({ map: grain, roughness: 1 }), 0, SX, SZ); sol.receiveShadow = true;

  // Le cercle d'or : une trace creusée, un trait d'or plein et un fin liseré clair. Il se dessine au départ.
  const N = 96, cercles = [[rayon - 0.1, rayon + 0.1, 0xb98d4c, 0.55, 0.006], [rayon - 0.045, rayon + 0.045, 0xffd166, 1, 0.012], [rayon - 0.2, rayon - 0.175, 0xfff3c4, 0.75, 0.01]].map(([a, b, c, o, y]) => {
    const m = plat(new THREE.RingGeometry(a, b, N, 1), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }), y); m.renderOrder = 1; return m;
  });

  // Les piquets et la corde du cercle de lutte de plage (comme sur l'Île du Sable), hors du cercle d'or.
  const caches: { o: THREE.Object3D; r: number }[] = [], bois = new THREE.MeshStandardMaterial({ color: 0x8a5f38, roughness: 0.9 }), corde = new THREE.MeshStandardMaterial({ color: 0xd9bd85, roughness: 1 });
  const P = 14, RP = rayon + 3, coin = (i: number) => new THREE.Vector3(Math.sin((i / P) * Math.PI * 2 + 0.2) * RP, 0, Math.cos((i / P) * Math.PI * 2 + 0.2) * RP);
  for (let i = 0; i < P; i++) {
    const a = coin(i), b = coin(i + 1), q = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.85, 8), bois); q.position.copy(a).setY(0.4); q.castShadow = true; scene.add(q); caches.push({ o: q, r: 0.2 });
    const milieu = a.clone().add(b).multiplyScalar(0.5).setY(0.5), c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a.clone().setY(0.7), milieu, b.clone().setY(0.7)), 10, 0.022, 5), corde); scene.add(c);
    c.userData.centre = milieu; caches.push({ o: c, r: 1.1 });
  }
  // Les cocotiers et les rochers du jeu, au bord de l'eau.
  const poser = (nom: string, x: number, z: number, k: number, tour: number, r: number) => void chargerDecor(nom).then((m) => {
    if (fini()) return;
    const g = new THREE.Group(), boite = new THREE.Box3().setFromObject(m); m.position.y -= boite.min.y; g.add(m); g.userData.partage = true; g.position.set(x, 0, z); g.rotation.y = tour; g.scale.setScalar(k); scene.add(g); caches.push({ o: g, r });
  }, () => { /* sans ce décor, la plage reste jouable */ });
  for (const [x, z, k, t] of [[-6.6, 4.6, 1, 0.4], [-8.4, -3.2, 1.15, 2.1], [-3.4, 9.2, 1.1, 1.2], [5.4, 10.4, 0.95, 4], [11, 5.5, 1.1, 5.2], [10, -9, 1.2, 3]] as const) poser('cocotier', x, z, k, t, 1.6);
  for (const [x, z, k, t] of [[-9.6, 1.4, 0.8, 1], [1.8, 11.4, 0.7, 3]] as const) poser('rocher', x, z, k, t, 1.4);
  for (const [n, x, z, k, t] of [['coquillages', -5.2, 6.6, 1, 0.5], ['palme-tombee', -7.4, -0.9, 1, 1.9], ['herbes', -7.2, 5.4, 1, 0], ['herbes', 4.6, 8.6, 1, 2], ['herbes', -8.8, -4.4, 1, 4]] as const) poser(n, x, z, k, t, 0.8);

  const CLAIR = new THREE.Color(0xfff3c4), ROUGE = new THREE.Color(0xff3b30), vers = new THREE.Vector3(), au = new THREE.Vector3(), ici = new THREE.Vector3();
  return {
    rayon, eclairer,
    animer: (trace, t, alerte = 0) => {
      for (const [i, c] of cercles.entries()) { c.geometry.setDrawRange(0, Math.round(N * Math.min(1, Math.max(0, trace))) * 6); if (i === 1) (c.material as THREE.MeshBasicMaterial).color.setHex(0xffd166).lerp(CLAIR, 0.35 + 0.35 * Math.sin(t * 2.2)).lerp(ROUGE, alerte * (0.75 + 0.25 * Math.sin(t * 9))); }
      mer.offset.set(t * 0.006, t * 0.011);
      ecume.forEach((e, i) => { const k = 1 + 0.012 * Math.sin(t * (0.7 - i * 0.1) + i * 2); e.scale.set(k, k, 1); });
    },
    degager: (camera, cible, corps) => {
      vers.copy(cible).sub(camera).setY(0); const loin = vers.length(); vers.normalize();
      for (const { o, r } of caches) {
        au.copy((o.userData.centre as THREE.Vector3 | undefined) ?? o.position).sub(camera).setY(0); const contre = corps.some((b) => Math.hypot(b.x - camera.x - au.x, b.z - camera.z - au.z) < 1.3 + r), avant = au.dot(vers), cote = ici.copy(au).addScaledVector(vers, -avant).length();
        // Devant les lutteurs, dans le couloir du regard (qui s'élargit vers eux), ou tout contre la caméra : caché.
        o.visible = !contre && !(avant < loin - 0.6 && avant > -1 && cote < r + 0.4 + 2.6 * Math.max(0, avant / loin));
      }
    },
  };
}
