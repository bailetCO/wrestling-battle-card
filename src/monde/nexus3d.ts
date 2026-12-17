// Le dessin du Nexus WBC (Corentin, 16-17/12/2026), style « Minuit Doré » (docs/studio/GUIDE-DE-STYLE.md § 9) :
// la nuit noire de l'arcade, un soleil d'or rayé à l'horizon, un sol noir quadrillé d'or, des stands sertis d'or sur
// leurs estrades, des gradins autour de la place, des monolithes au loin ; chemins lumineux, panneau indicateur,
// bancs, bornes et tapis holographique. Formes simples, peu de volumes (léger pour un téléphone).
// Chiffres et couleurs : REGLES.hall.online.nexus (couleurs, decor).
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import type { Batiment, Lieu } from '../moteur/monde';
import { creerLutteur, dureeDe, instantDe, poserLutteur, prechargerPrise } from './lutteurs3d';
import { cheminAllume, eclatsChemin, hauteurNexus, imageStand, parcoursNexus, placesNexus } from '../moteur/nexus';

export interface AtelierNexus {
  scene: THREE.Scene;
  sol: number;
  mat: (couleur: number, rugosite?: number, lueur?: number) => THREE.Material;
  poser: (m: THREE.Mesh, x: number, y: number, z: number, ombres?: boolean) => THREE.Mesh;
  ajouter: (o: THREE.Object3D) => void; // dans le décor du lieu (retiré au prochain lieu)
  element: (id: string | null) => void;
  rendu?: THREE.WebGLRenderer; // pour prendre l'image des reflets du sol (une fois)
}

/** Une petite toile dessinée une fois (soleil, flèches, tapis), en texture. */
function toile(l: number, h: number, dessin: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = l; c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;
  dessin(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

/** Dessine le Nexus ; rend l'animation à appeler à chaque image (la lumière qui court sur les chemins). */
export function dessinerNexus(lieu: Lieu, a: AtelierNexus, visibles: readonly Batiment[]): (t: number, x: number, z: number, y: number) => void {
  const N = REGLES.hall.online.nexus, C = N.couleurs, X = N.decor, S = a.sol;
  const or = (lueur = 0.25) => a.mat(C.or, 0.35, lueur);
  const boite = (l: number, h: number, p: number, m: THREE.Material, x: number, y: number, z: number, ombres = true) => a.poser(new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m), x, y, z, ombres);
  a.scene.background = new THREE.Color(C.ciel);
  a.scene.fog = new THREE.Fog(C.fond, 70, 220);

  // ---------- Le sol, la grille, le bord de la place ----------
  // Un sol noir lisse : il reflète le ciel et le décor (l'image des reflets est prise à la fin du dessin).
  const R0 = N.sol.reflet, matSol = new THREE.MeshStandardMaterial({ color: C.fond, metalness: R0.metal, roughness: R0.rugosite, envMapIntensity: R0.force });
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), matSol);
  sol.rotation.x = -Math.PI / 2;
  a.poser(sol, 0, S - 0.01, 0, false);
  // La grille d'or : seulement autour du joueur (un disque qui le suit, la grille reste calée sur le monde).
  const GR = N.sol.grille, matGrille = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    uniforms: { couleur: { value: new THREE.Color(C.grille) }, centre: { value: new THREE.Vector2() }, rayon: { value: GR.rayon }, fondu: { value: GR.fondu }, pas: { value: GR.pas }, opacite: { value: GR.opacite } },
    vertexShader: 'varying vec3 vM; void main() { vec4 m = modelMatrix * vec4(position, 1.0); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `uniform vec3 couleur; uniform vec2 centre; uniform float rayon, fondu, pas, opacite; varying vec3 vM;
      void main() {
        vec2 q = vM.xz / pas, g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        float ligne = 1.0 - min(min(g.x, g.y), 1.0), d = distance(vM.xz, centre);
        float a = ligne * (1.0 - smoothstep(rayon - fondu, rayon, d)) * opacite;
        if (a < 0.01) discard;
        gl_FragColor = vec4(couleur, a);
      }`,
  });
  const disque = new THREE.Mesh(new THREE.CircleGeometry(GR.rayon + 0.2, 48), matGrille);
  disque.rotation.x = -Math.PI / 2; disque.renderOrder = 2;
  a.ajouter(disque);

  // ---------- Les étages (plan « Les Terrasses ») : terrasse en anneau, arène, escaliers, gradins ----------
  {
    const G = N.etages, T = G.terrasse, A = G.arene, V = G.village, email = a.mat(C.stand, 0.7), filetOr = new THREE.LineBasicMaterial({ color: C.or });
    // La terrasse : un anneau plein, coupé droit au sud par le village. Tracé à plat (x, -z), puis monté de `haut`.
    const n = 96, dehors: THREE.Vector2[] = [];
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, x = Math.cos(t) * T.a, z = Math.min(Math.sin(t) * T.a, V.z0); dehors.push(new THREE.Vector2(x, -z)); }
    const forme = new THREE.Shape(dehors), trou = new THREE.Path();
    trou.absarc(0, 0, T.de, 0, Math.PI * 2, true);
    forme.holes.push(trou);
    const terrasse = new THREE.Mesh(new THREE.ExtrudeGeometry(forme, { depth: T.haut, bevelEnabled: false, curveSegments: 64 }), email);
    terrasse.rotation.x = -Math.PI / 2;
    a.poser(terrasse, 0, S, 0);
    const ligne = (pts: THREE.Vector3[]) => a.ajouter(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), filetOr));
    ligne(dehors.map((v) => new THREE.Vector3(v.x, S + T.haut + 0.03, -v.y)));
    ligne(Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * Math.PI * 2; return new THREE.Vector3(Math.cos(t) * T.de, S + T.haut + 0.03, Math.sin(t) * T.de); }));
    // L'arène : un grand bloc d'émail sombre serti d'or, au nord.
    const al = A.x1 - A.x0, ap = A.z1 - A.z0;
    boite(al, A.haut, ap, email, (A.x0 + A.x1) / 2, S + A.haut / 2, (A.z0 + A.z1) / 2);
    ligne([[A.x0, A.z0], [A.x1, A.z0], [A.x1, A.z1], [A.x0, A.z1]].map(([x, z]) => new THREE.Vector3(x, S + A.haut + 0.03, z)));
    // Les escaliers : des marches de 25 cm, nez d'or.
    for (const e of G.escaliers) {
      const [ax, az] = e.de, [bx, bz] = e.a, long = Math.hypot(bx - ax, bz - az), k = Math.max(2, Math.ceil(Math.abs(e.h1 - e.h0) / 0.25)), cap = Math.atan2(bx - ax, bz - az);
      for (let i = 0; i < k; i++) {
        const t = (i + 0.5) / k, h = e.h0 + (e.h1 - e.h0) * ((i + 1) / k), x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(e.large, h, long / k + 0.02), email); m.position.y = h / 2; m.receiveShadow = true;
        const nez = new THREE.Mesh(new THREE.BoxGeometry(e.large, 0.04, 0.06), or(0.45)); nez.position.set(0, h + 0.01, (e.h1 > e.h0 ? -1 : 1) * (long / k) / 2);
        g.add(m, nez); g.position.set(x, S, z); g.rotation.y = cap; a.ajouter(g);
      }
    }
    // Les gradins : des marches noires aux nez d'or, qu'on peut gravir pour voir tout le Nexus.
    const R = G.gradins, profil: THREE.Vector2[] = [new THREE.Vector2(R.de, 0)];
    for (let i = 0; i < R.marches; i++) profil.push(new THREE.Vector2(R.de + i * R.marche, (i + 1) * R.monte), new THREE.Vector2(R.de + (i + 1) * R.marche, (i + 1) * R.monte));
    profil.push(new THREE.Vector2(R.de + R.marches * R.marche + 0.4, 0));
    const gradins = new THREE.Mesh(new THREE.LatheGeometry(profil, 128), email);
    (gradins.material as THREE.Material).side = THREE.DoubleSide;
    a.poser(gradins, 0, S, 0, false);
    for (let i = 0; i < R.marches; i += 2) {
      const bord = new THREE.Mesh(new THREE.TorusGeometry(R.de + i * R.marche, 0.04, 4, 128), or(0.35));
      bord.rotation.x = Math.PI / 2;
      a.poser(bord, 0, S + (i + 1) * R.monte + 0.02, 0, false);
    }
  }

  // ---------- La route de lumière (façon Tron) : de l'arrière de l'arène, tout droit vers le nord ----------
  {
    const G = N.etages, L = G.route, A = G.arene, long = A.z0 - L.fin, cz = (A.z0 + L.fin) / 2, P = L.piliers;
    boite(L.large, 0.5, long, a.mat(C.stand, 0.5), 0, S + A.haut - 0.25, cz); // le tablier, à la hauteur de l'arène
    for (const k of [-1, 1]) { // ses deux bords de lumière bleue, et des piles fines jusqu'au sol
      const bord = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, long), new THREE.MeshBasicMaterial({ color: P.couleur }));
      a.poser(bord, k * (L.large / 2 - 0.08), S + A.haut + 0.04, cz, false);
      for (let z = A.z0 - 8; z > L.fin; z -= 12) boite(0.3, A.haut - 0.5, 0.3, a.mat(C.stand, 0.5), k * (L.large / 2 - 0.4), S + (A.haut - 0.5) / 2, z, false);
    }
    const milieu = new THREE.MeshBasicMaterial({ color: C.or, transparent: true, opacity: 0.6 });
    for (let z = A.z0 - 1; z > L.fin; z -= 2.2) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 1.1), milieu); a.poser(t, 0, S + A.haut + 0.02, z, false); }
    // Les deux piliers bleutés, au bout : un fût lumineux, un halo autour.
    for (const k of [-1, 1]) {
      const fut = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, P.h, 16), new THREE.MeshBasicMaterial({ color: P.couleur, fog: false }));
      fut.position.set(k * P.x, S + P.h / 2, P.z); a.ajouter(fut);
      const halo = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, P.h * 1.05, 24, 1, true), new THREE.MeshBasicMaterial({ color: P.couleur, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      halo.position.set(k * P.x, S + P.h / 2, P.z); a.ajouter(halo);
      const socle = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.4, 0.6, 24), a.mat(C.stand, 0.5)); a.poser(socle, k * P.x, S + 0.3, P.z, false);
    }
  }

  // ---------- L'horizon, le soleil rayé, les monolithes ----------
  const D = X.soleil;
  const horizon = new THREE.Mesh(new THREE.BoxGeometry(600, 0.8, 0.8), new THREE.MeshBasicMaterial({ color: C.or, fog: false }));
  horizon.position.set(0, S + 0.4, D.z - 20);
  a.ajouter(horizon);
  const lueur = new THREE.Mesh(new THREE.PlaneGeometry(600, D.y * 2), new THREE.MeshBasicMaterial({ color: C.horizon, transparent: true, opacity: 0.5, fog: false, depthWrite: false }));
  lueur.position.set(0, S + D.y * 0.6, D.z - 22);
  a.ajouter(lueur);
  const texSoleil = toile(256, 256, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 256);
    d.addColorStop(0, C.soleilHaut); d.addColorStop(0.45, '#f6d27a'); d.addColorStop(1, C.soleilBas);
    g.fillStyle = d; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
    g.fillStyle = hex(C.fond); // les bandes du bas, de plus en plus larges
    for (let i = 0; i < 6; i++) g.fillRect(0, 150 + i * 18, 256, 3 + i * 1.6);
  });
  if (texSoleil) {
    const soleil = new THREE.Mesh(new THREE.CircleGeometry(D.rayon, 48), new THREE.MeshBasicMaterial({ map: texSoleil, transparent: true, fog: false, depthWrite: false }));
    soleil.position.set(0, S + D.y, D.z - 21);
    a.ajouter(soleil);
  }
  for (const m of X.monolithes) {
    const corps = m.forme === 'pyramide' ? new THREE.ConeGeometry(m.l * 0.75, m.h, 4) : new THREE.BoxGeometry(m.l, m.h, m.l);
    const o = new THREE.Mesh(corps, a.mat(C.stand, 0.5));
    if (m.forme === 'pyramide') o.rotation.y = Math.PI / 4;
    a.poser(o, m.x, S + m.h / 2, m.z, false);
    const arete = new THREE.LineSegments(new THREE.EdgesGeometry(corps), new THREE.LineBasicMaterial({ color: C.or, fog: false }));
    arete.position.set(m.x, S + m.h / 2, m.z);
    arete.rotation.y = o.rotation.y;
    a.ajouter(arete);
  }

  // ---------- Le socle d'apparition, au centre : un disque d'or à deux étages, un anneau qui luit ----------
  {
    const Q = N.socle;
    const etage = (r: number, y: number, h: number, m: THREE.Material) => a.poser(new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, h, 48), m), lieu.depart.x, S + y, lieu.depart.z, false);
    etage(Q.rayon, Q.hauteur / 4, Q.hauteur / 2, a.mat(C.stand, 0.5));
    etage(Q.rayon * 0.8, Q.hauteur * 0.75, Q.hauteur / 2, a.mat(0x2a2140, 0.45, 0.2));
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(Q.rayon * 0.8, 0.06, 6, 64), or(0.9));
    anneau.rotation.x = Math.PI / 2;
    a.poser(anneau, lieu.depart.x, S + Q.hauteur + 0.02, lieu.depart.z, false);
    const bord = new THREE.Mesh(new THREE.TorusGeometry(Q.rayon + 0.05, 0.05, 6, 64), or(0.5));
    bord.rotation.x = Math.PI / 2;
    a.poser(bord, lieu.depart.x, S + Q.hauteur / 2, lieu.depart.z, false);
  }

  // ---------- Les chemins : du socle jusque devant chaque lieu, un motif et une couleur par destination ----------
  // Des lignes blanches continues (Corentin, 17/12/2026), larges vers les lieux principaux, fines ailleurs. Chaque ligne
  // suit le sol (les escaliers aussi) ; allumée, des éclats blancs filent dessus vers la destination.
  type Echantillon = { x: number; y: number; z: number; d: number };
  const traces: { pts: [number, number][]; mat: THREE.MeshBasicMaterial; long: number; ech: Echantillon[]; eclats: THREE.Mesh[] }[] = [];
  {
    const H = N.chemins, places = placesNexus(), marge = N.socle.rayon + 0.4, pas = 0.4;
    for (const e of places) {
      const b = visibles.find((o) => o.id === e.id);
      if (!b) continue;
      const principal = (H.principaux as readonly string[]).includes(e.chemin), large = principal ? H.largeur.principal : H.largeur.secondaire;
      const pts = parcoursNexus(b.porte), ech: Echantillon[] = [];
      let fait = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1], long = Math.hypot(bx - ax, bz - az);
        for (let d = 0; d < long; d += pas) {
          const D = fait + d;
          if (D < marge) continue; // la ligne part du bord du socle
          const x = ax + ((bx - ax) * d) / long, z = az + ((bz - az) * d) / long;
          ech.push({ x, z, y: S + hauteurNexus(x, z) + (principal ? 0.035 : 0.03), d: D });
        }
        fait += long;
      }
      ech.push({ x: pts.at(-1)![0], z: pts.at(-1)![1], y: S + hauteurNexus(pts.at(-1)![0], pts.at(-1)![1]) + 0.03, d: fait });
      if (ech.length < 2) continue;
      // Le ruban : deux sommets par échantillon, de part et d'autre de la ligne.
      const pos: number[] = [], idx: number[] = [];
      ech.forEach((q, i) => {
        const n = ech[Math.min(i + 1, ech.length - 1)], p0 = ech[Math.max(i - 1, 0)], dx = n.x - p0.x, dz = n.z - p0.z, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * large / 2, nz = (dx / l) * large / 2;
        pos.push(q.x + nx, q.y, q.z + nz, q.x - nx, q.y, q.z - nz);
        if (i > 0) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      const mat = new THREE.MeshBasicMaterial({ color: H.couleur, transparent: true, opacity: H.opacite, depthWrite: false, side: THREE.DoubleSide });
      a.ajouter(new THREE.Mesh(geo, mat));
      // Les éclats : de petites barres blanches, cachées tant que le chemin n'est pas allumé.
      const eclats: THREE.Mesh[] = [], mEclat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      for (let k = 0; k <= Math.floor(fait / H.eclat.ecart) + 1; k++) {
        const o = new THREE.Mesh(new THREE.BoxGeometry(large * 1.5, 0.04, H.eclat.longueur), mEclat);
        o.visible = false; a.ajouter(o); eclats.push(o);
      }
      traces.push({ pts, mat, long: fait, ech, eclats });
    }
  }

  // ---------- Les deux tapis de lutte holographiques, en diagonale sur la place ----------
  {
    const tex = toile(256, 256, (g) => {
      g.strokeStyle = hex(C.or); g.lineWidth = 6;
      for (const [r, al] of [[122, 1], [84, 0.7], [26, 1]] as const) { g.globalAlpha = al; g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 0.18; g.fillStyle = hex(C.or); g.beginPath(); g.arc(128, 128, 84, 0, Math.PI * 2); g.fill();
    });
    if (tex) for (const T of X.tapis) {
      const tapis = new THREE.Mesh(new THREE.CircleGeometry(T.rayon, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      tapis.rotation.x = -Math.PI / 2;
      a.poser(tapis, T.x, S + 0.04, T.z, false);
    }
  }

  // ---------- Les robots d'entraînement : deux mannequins par tapis, qui enchaînent les prises en boucle ----------
  // (les vraies animations des combats 3D ; Corentin, 17/12/2026). Une garde, une prise, une garde… ; l'attaquant change à chaque
  // prise. Tant qu'une prise n'est pas chargée, ils restent en garde.
  const RB = N.robots, robots = X.tapis.map((T, k) => {
    const g = new THREE.Group(); g.position.set(T.x, S + 0.04, T.z); g.rotation.y = 0.6 + k * 2.2; a.ajouter(g);
    const L = [creerLutteur(g, RB.modeles[0], 0xc8402f, () => false), creerLutteur(g, RB.modeles[1], 0x2f62c8, () => false)];
    return { L, rang: k * 3, debut: 0, enGarde: true };
  });
  for (const action of new Set([RB.garde, ...RB.prises])) void prechargerPrise(action);
  const animerRobots = (t: number) => {
    for (const r of robots) {
      const action = r.enGarde ? RB.garde : RB.prises[r.rang % RB.prises.length];
      const duree = r.enGarde ? RB.pauseS : dureeDe(action, 'reussie');
      let ici = t - r.debut;
      if (ici > duree || !(duree > 0)) { // au suivant : une prise après la garde, une garde après la prise
        if (!r.enGarde) r.rang++;
        r.enGarde = !r.enGarde; r.debut = t; ici = 0;
      }
      const I = r.enGarde ? instantDe(RB.garde, 'reussie', ici % Math.max(0.1, dureeDe(RB.garde, 'reussie'))) : instantDe(action, 'reussie', ici);
      if (!I) { if (!r.enGarde) { r.enGarde = true; r.debut = t; } continue; } // prise pas encore chargée : on reste en garde
      const attaquant = r.rang % 2; // l'attaquant change à chaque prise
      r.L.forEach((l, j) => { poserLutteur(l, I.postures[j === attaquant ? 0 : 1]); l.g.visible = !I.seul || j === attaquant; });
    }
  };

  // ---------- Bancs et bornes ----------
  for (const b of X.bancs) {
    const g = new THREE.Group();
    const assise = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.55), a.mat(C.stand, 0.6)); assise.position.y = 0.45;
    const dossier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.1), a.mat(C.stand, 0.6)); dossier.position.set(0, 0.75, -0.25);
    const lisere = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.05, 0.12), or(0.5)); lisere.position.set(0, 1.01, -0.25);
    g.add(assise, dossier, lisere);
    for (const k of [-1, 1]) { const pied = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.5), or(0.2)); pied.position.set(k * 0.8, 0.22, 0); g.add(pied); }
    g.position.set(b.x, S + hauteurNexus(b.x, b.z), b.z); g.rotation.y = b.angle;
    a.ajouter(g);
  }
  for (const b of X.bornes) {
    const y = S + hauteurNexus(b.x, b.z);
    boite(0.3, 1.2, 0.3, a.mat(C.stand, 0.5), b.x, y + 0.6, b.z);
    const tete = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
    a.poser(tete, b.x, y + 1.35, b.z, false);
  }

  // ---------- Les stands sur leurs estrades, les petits bâtiments, la porte du Hall, le panneau indicateur ----------
  // Chaque élément est dessiné dans son propre repère, face vers +z, puis tourné vers le socle (son côté `porte`).
  const E = X.estrade, places = new Map(placesNexus().map((e) => [e.id, e]));
  const tourner = { sud: 0, nord: Math.PI, est: Math.PI / 2, ouest: -Math.PI / 2 } as const;
  const BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
  for (const b of visibles) {
    a.element(b.id);
    const e = places.get(b.id);
    if (e) {
      const g = new THREE.Group(), large = e.cote === 'est' || e.cote === 'ouest' ? b.p : b.l, prof = e.cote === 'est' || e.cote === 'ouest' ? b.l : b.p;
      const piece = (l: number, h: number, p: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
      if (e.genre === 'porte') { // la porte du Hall : une arche d'or
        for (const k of [-1, 1]) piece(0.4, b.h, 0.5, or(0.25), k * (large / 2 - 0.2), b.h / 2, 0);
        piece(large, 0.45, 0.6, or(0.35), 0, b.h, 0);
        piece(large - 0.8, b.h - 0.3, 0.08, a.mat(0x3b2a12, 0.6, 0.35), 0, (b.h - 0.3) / 2, 0);
      } else if (e.genre === 'batiment') { // un petit bâtiment : murs d'émail sombre, toit à deux pans serti d'or, porte lumineuse
        piece(large, b.h * 0.7, prof, a.mat(C.stand, 0.6), 0, b.h * 0.35, 0);
        const toit = new THREE.Mesh(new THREE.CylinderGeometry(0.01, prof * 0.62, large + 0.3, 3, 1), a.mat(0x2a2140, 0.5));
        toit.rotation.z = Math.PI / 2; toit.rotation.y = 0; toit.position.set(0, b.h * 0.7 + prof * 0.28, 0); g.add(toit);
        piece(large + 0.4, 0.1, 0.1, or(0.5), 0, b.h * 0.7, prof / 2 + 0.05);
        piece(1.2, 2, 0.06, a.mat(0x6b3a12, 0.4, 0.7), 0, 1, prof / 2 + 0.04);
        for (const k of [-1, 1]) piece(0.9, 0.7, 0.05, a.mat(0xfff3c4, 0.4, 0.5), k * large * 0.3, b.h * 0.42, prof / 2 + 0.04);
      } else { // un stand (la vedette plus grand), ou un socle réservé : estrade, comptoir, écran
        const vedette = e.genre === 'vedette', socle = e.genre === 'socle', marches = E.marches + (vedette ? 1 : 0), leve = marches * E.hauteur;
        for (let k = 0; k < marches; k++) {
          const part = 1 - k / marches, l = large + 2 * E.deborde * part, arriere = -prof / 2 - E.deborde * part, devant = prof / 2 + 0.6 - 0.25 * k;
          piece(l, E.hauteur, devant - arriere, a.mat(C.stand, 0.65), 0, E.hauteur * (k + 0.5), (devant + arriere) / 2);
          piece(l, 0.04, 0.08, or(vedette ? 0.6 : 0.4), 0, E.hauteur * (k + 1), devant);
        }
        if (socle) { // un emplacement réservé : un socle vide, un anneau qui attend son mode
          const r = new THREE.Mesh(new THREE.TorusGeometry(large * 0.32, 0.06, 6, 48), or(0.5)); r.rotation.x = Math.PI / 2; r.position.set(0, leve + 0.05, 0); g.add(r);
          const f = new THREE.Mesh(new THREE.CylinderGeometry(large * 0.3, large * 0.3, 0.02, 32), new THREE.MeshBasicMaterial({ color: 0x8c7bb0, transparent: true, opacity: 0.35 })); f.position.set(0, leve + 0.03, 0); g.add(f);
        } else {
          const lueurOr = or(vedette ? 0.45 : 0.25), haut = b.h - 1, dos = -prof / 2 + 0.3;
          piece(large, 0.9, prof, a.mat(C.stand, 0.6), 0, leve + 0.45, 0);
          for (const k of [-1, 1]) { piece(large + 0.1, 0.1, 0.12, lueurOr, 0, leve + 0.92, k * prof / 2); piece(0.12, 0.1, prof + 0.1, lueurOr, k * large / 2, leve + 0.92, 0); }
          piece(large * 0.85, haut, 0.25, a.mat(C.stand, 0.5), 0, leve + 0.9 + haut / 2, dos);
          // L'écran : l'illustration du stand (public/ui/nexus/), sinon une lueur (violette ; d'or pour la vedette).
          const ecran = piece(large * 0.78, haut * 0.8, 0.05, a.mat(vedette ? 0x6b3a12 : 0x2a2140, 0.4, vedette ? 0.6 : 0.4), 0, leve + 0.9 + haut / 2, dos + 0.15);
          const img = imageStand(b.id);
          if (img && typeof Image !== 'undefined') {
            const photo = new Image(), tex = new THREE.Texture(photo);
            tex.colorSpace = THREE.SRGBColorSpace;
            const vue = new THREE.Mesh(new THREE.PlaneGeometry(large * 0.76, haut * 0.78), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
            vue.position.set(0, leve + 0.9 + haut / 2, dos + 0.18); vue.visible = false; g.add(vue);
            // L'aperçu d'essai remplace l'image en route : on suit chaque chargement.
            photo.addEventListener('load', () => { if (photo.naturalWidth > 2) { tex.needsUpdate = true; vue.visible = true; ecran.visible = true; } });
            photo.src = `${BASE}ui/nexus/${img}.webp`;
          }
          piece(large * 0.85 + 0.1, 0.12, 0.3, lueurOr, 0, leve + b.h - 0.05, dos);
          for (const k of [-1, 1]) piece(0.1, haut, 0.3, lueurOr, k * large * 0.425, leve + 0.9 + haut / 2, dos);
        }
      }
      g.position.set(b.x, S + e.y, b.z); // à la hauteur de son étage
      g.rotation.y = tourner[e.cote];
      a.ajouter(g);
      continue;
    }
    if (b.id === N.club.id) { // la trappe du club clandestin : un cadre d'or au ras du sol, un trou noir, une lueur bordeaux
      const T0 = S + hauteurNexus(b.x, b.z);
      boite(b.l, 0.12, b.p, a.mat(C.stand, 0.6), b.x, T0 + 0.06, b.z);
      for (const k of [-1, 1]) { boite(b.l, 0.08, 0.1, or(0.5), b.x, T0 + 0.16, b.z + k * (b.p / 2 - 0.05), false); boite(0.1, 0.08, b.p, or(0.5), b.x + k * (b.l / 2 - 0.05), T0 + 0.16, b.z, false); }
      const trou = new THREE.Mesh(new THREE.PlaneGeometry(b.l - 0.5, b.p - 0.5), new THREE.MeshBasicMaterial({ color: 0x050308 }));
      trou.rotation.x = -Math.PI / 2; a.poser(trou, b.x, T0 + 0.13, b.z, false);
      const lueur = new THREE.Mesh(new THREE.PlaneGeometry(b.l - 0.9, b.p - 0.9), new THREE.MeshBasicMaterial({ color: 0x8e2436, transparent: true, opacity: 0.45 }));
      lueur.rotation.x = -Math.PI / 2; a.poser(lueur, b.x, T0 + 0.135, b.z, false);
      // Le battant relevé, à moitié ouvert : charnière du côté opposé à la porte.
      const dx = b.porte.x - b.x, dz = b.porte.z - b.z, battant = new THREE.Group(), charniere = new THREE.Group();
      const planche = new THREE.Mesh(new THREE.BoxGeometry(b.l - 0.4, 0.08, b.p * 0.5), a.mat(0x1a1626, 0.5)); planche.position.set(0, 0, b.p * 0.25);
      const filet = new THREE.Mesh(new THREE.BoxGeometry(b.l - 0.4, 0.1, 0.06), or(0.5)); filet.position.set(0, 0, b.p * 0.5);
      charniere.add(planche, filet); charniere.rotation.x = -0.9; charniere.position.z = -(b.p / 2 - 0.2);
      battant.add(charniere); battant.rotation.y = Math.atan2(dx, dz); battant.position.set(b.x, T0 + 0.2, b.z);
      a.ajouter(battant);
      continue;
    }
    if (b.id === X.plan.id) { // le panneau indicateur : un poteau, une flèche holographique vers chaque lieu
      boite(0.16, b.h, 0.16, a.mat(C.stand, 0.5), b.x, S + b.h / 2, b.z);
      boite(0.3, 0.1, 0.3, or(0.6), b.x, S + b.h + 0.05, b.z, false);
      // Les lieux ouverts seulement (pas les emplacements « Bientôt »), du nord au sud.
      const cibles = visibles.filter((o) => { const e = places.get(o.id); return !!e && e.chemin !== 'futur'; });
      cibles.forEach((o, i) => {
        // Une flèche pointée vers le lieu ; son envers porte la même flèche dessinée dans l'autre sens, pour que le nom
        // se lise des deux côtés sans être retourné.
        const fleche = (pointeADroite: boolean) => toile(256, 64, (g) => {
          if (!pointeADroite) { g.translate(256, 0); g.scale(-1, 1); }
          g.fillStyle = 'rgba(26,22,38,0.92)'; g.beginPath(); g.moveTo(0, 6); g.lineTo(220, 6); g.lineTo(254, 32); g.lineTo(220, 58); g.lineTo(0, 58); g.closePath(); g.fill();
          g.strokeStyle = hex(C.or); g.lineWidth = 3; g.stroke();
          if (!pointeADroite) { g.setTransform(1, 0, 0, 1, 0, 0); }
          g.fillStyle = '#fff3c4'; g.font = '700 26px "Roboto Condensed", sans-serif'; g.textBaseline = 'middle';
          g.fillText(o.nom, pointeADroite ? 12 : 44, 33, 200);
        });
        const angle = Math.atan2(o.porte.z - b.z, o.porte.x - b.x), y = S + b.h - 0.25 - i * 0.36;
        for (const envers of [false, true]) {
          const tex = fleche(!envers);
          if (!tex) return;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
          m.rotation.y = -angle + (envers ? Math.PI : 0);
          a.poser(m, b.x + Math.cos(angle) * 0.8, y, b.z + Math.sin(angle) * 0.8, false);
        }
      });
      continue;
    }
  }
  // ---------- Les lieux secrets : le Belvédère, la Salle des archives, le terminal de JARVIS ----------
  let tourne: THREE.Object3D | null = null; // l'hologramme du terminal de JARVIS
  {
    const Z = N.secrets, Bv = Z.belvedere, email = a.mat(C.stand, 0.6);
    // Le Belvédère : une plate-forme sur pieds, rambarde d'or, son petit escalier caché derrière, un grand pilier devant.
    boite(Bv.l, 0.4, Bv.p, email, Bv.x, S + Bv.haut - 0.2, Bv.z);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) boite(0.3, Bv.haut - 0.4, 0.3, email, Bv.x + dx * (Bv.l / 2 - 0.3), S + (Bv.haut - 0.4) / 2, Bv.z + dz * (Bv.p / 2 - 0.3), false);
    for (const k of [-1, 1]) { boite(Bv.l, 0.06, 0.06, or(0.6), Bv.x, S + Bv.haut + 0.9, Bv.z + k * Bv.p / 2, false); boite(0.06, 0.06, Bv.p, or(0.6), Bv.x + k * Bv.l / 2, S + Bv.haut + 0.9, Bv.z, false); }
    const E = Bv.escalier, long = Math.hypot(E.a[0] - E.de[0], E.a[1] - E.de[1]), k = Math.ceil((E.h1 - E.h0) / 0.25), cap = Math.atan2(E.a[0] - E.de[0], E.a[1] - E.de[1]);
    for (let i = 0; i < k; i++) {
      const t = (i + 0.5) / k, h = E.h0 + (E.h1 - E.h0) * ((i + 1) / k), g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(E.large, 0.25, long / k + 0.02), email);
      m.position.y = h - 0.125; g.add(m); g.position.set(E.de[0] + (E.a[0] - E.de[0]) * t, S, E.de[1] + (E.a[1] - E.de[1]) * t); g.rotation.y = cap; a.ajouter(g);
    }
    const P = Bv.pilier;
    boite(1.4, P.h, 1.4, email, P.x, S + hauteurNexus(P.x, P.z) + P.h / 2, P.z);
    boite(1.5, 0.12, 1.5, or(0.6), P.x, S + hauteurNexus(P.x, P.z) + P.h, P.z, false);
    // La Salle des archives : une porte sombre dans le mur de la terrasse, un liseré d'or, une lueur au fond.
    const Ar = Z.archives, cote = Math.atan2(-Ar.x, -Ar.z);
    const porte = new THREE.Group();
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.4), new THREE.MeshBasicMaterial({ color: 0x2a1a08 })); fond.position.set(0, 1.2, 0.02);
    const lueurPorte = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({ color: C.or, transparent: true, opacity: 0.25 })); lueurPorte.position.set(0, 1, 0.03);
    porte.add(fond, lueurPorte);
    for (const kx of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), or(0.5)); m.position.set(kx * 1.04, 1.25, 0.05); porte.add(m); }
    const linteau = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.08, 0.08), or(0.5)); linteau.position.set(0, 2.48, 0.05); porte.add(linteau);
    const r = Math.hypot(Ar.x, Ar.z), mur = N.etages.terrasse.de / r;
    porte.position.set(Ar.x * mur, S, Ar.z * mur); porte.rotation.y = cote; a.ajouter(porte);
    // Le terminal de JARVIS : une colonne sombre, un écran cyan, un petit hologramme qui tourne.
    const J = Z.jarvis, yj = S + hauteurNexus(J.x, J.z);
    boite(0.8, 1.3, 0.5, email, J.x, yj + 0.65, J.z);
    const ecran = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), new THREE.MeshBasicMaterial({ color: 0x3ee6ff })); ecran.position.set(J.x, yj + 1.05, J.z + 0.26); a.ajouter(ecran);
    const holo = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshBasicMaterial({ color: 0x3ee6ff, transparent: true, opacity: 0.7, wireframe: true })); holo.position.set(J.x, yj + 1.75, J.z); a.ajouter(holo);
    tourne = holo;
  }
  a.element(null);

  // Les reflets du sol : une image du décor tout autour, prise une fois depuis le socle (léger pour le téléphone).
  if (a.rendu) {
    const cible = new THREE.WebGLCubeRenderTarget(R0.taille), cam = new THREE.CubeCamera(0.5, 500, cible);
    cam.position.set(0, S + R0.hauteur, 0);
    sol.visible = false; disque.visible = false;
    try { cam.update(a.rendu, a.scene); matSol.envMap = cible.texture; matSol.needsUpdate = true; } catch { /* pas de reflets : le sol reste lisse */ }
    sol.visible = true; disque.visible = true;
  }

  // La lumière qui court : les chemins proches du joueur s'allument point après point vers leur destination.
  const EC = N.chemins.eclat;
  return (t, x, z, y) => {
    if (tourne) tourne.rotation.y = t * 1.2;
    animerRobots(t);
    disque.position.set(x, S + y + 0.05, z); // la grille suit le joueur, à son étage
    matGrille.uniforms.centre.value.set(x, z);
    for (const c of traces) {
      const actif = cheminAllume(c.pts, x, z, y);
      c.mat.opacity = actif ? EC.opaciteActive : N.chemins.opacite;
      const ds = actif ? eclatsChemin(c.long, t) : [];
      c.eclats.forEach((o, k) => {
        const d = ds[k];
        o.visible = d !== undefined && d > c.ech[0].d;
        if (!o.visible) return;
        let i = 1; while (i < c.ech.length - 1 && c.ech[i].d < d) i++; // l'échantillon juste après l'éclat
        const p0 = c.ech[i - 1], p1 = c.ech[i], u = Math.min(1, Math.max(0, (d - p0.d) / ((p1.d - p0.d) || 1)));
        o.position.set(p0.x + (p1.x - p0.x) * u, p0.y + (p1.y - p0.y) * u + 0.01, p0.z + (p1.z - p0.z) * u);
        o.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      });
    }
  };
}
