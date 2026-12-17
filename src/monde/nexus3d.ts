// Le dessin du Nexus WBC (Corentin, 16-17/12/2026), style « Minuit Doré » (docs/studio/GUIDE-DE-STYLE.md § 9) :
// la nuit noire de l'arcade, un soleil d'or rayé à l'horizon, un sol noir quadrillé d'or, des stands sertis d'or sur
// leurs estrades, des gradins autour de la place, des monolithes au loin ; chemins lumineux, panneau indicateur,
// bancs, bornes et tapis holographique. Formes simples, peu de volumes (léger pour un téléphone).
// Chiffres et couleurs : REGLES.hall.online.nexus (couleurs, decor).
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import type { Batiment, Lieu } from '../moteur/monde';

export interface AtelierNexus {
  scene: THREE.Scene;
  sol: number;
  mat: (couleur: number, rugosite?: number, lueur?: number) => THREE.Material;
  poser: (m: THREE.Mesh, x: number, y: number, z: number, ombres?: boolean) => THREE.Mesh;
  ajouter: (o: THREE.Object3D) => void; // dans le décor du lieu (retiré au prochain lieu)
  element: (id: string | null) => void;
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

export function dessinerNexus(lieu: Lieu, a: AtelierNexus, visibles: readonly Batiment[]): void {
  const N = REGLES.hall.online.nexus, C = N.couleurs, X = N.decor, S = a.sol, R = REGLES.monde.rayonIle;
  const or = (lueur = 0.25) => a.mat(C.or, 0.35, lueur);
  const boite = (l: number, h: number, p: number, m: THREE.Material, x: number, y: number, z: number, ombres = true) => a.poser(new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m), x, y, z, ombres);
  a.scene.background = new THREE.Color(C.ciel);
  a.scene.fog = new THREE.Fog(C.fond, 70, 220);

  // ---------- Le sol, la grille, le bord de la place ----------
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), a.mat(C.fond, 0.95));
  sol.rotation.x = -Math.PI / 2;
  a.poser(sol, 0, S - 0.01, 0, false);
  const grille = (taille: number, cases: number, opacite: number, y: number) => {
    const g = new THREE.GridHelper(taille, cases, C.grille, C.grille);
    (g.material as THREE.LineBasicMaterial).transparent = true;
    (g.material as THREE.LineBasicMaterial).opacity = opacite;
    g.position.y = S + y;
    a.ajouter(g);
  };
  grille(300, 75, 0.3, 0.01);
  grille(R * 2, R, 0.55, 0.02);
  const filet = new THREE.Mesh(new THREE.TorusGeometry(R, 0.09, 6, 120), or(0.6));
  filet.rotation.x = Math.PI / 2;
  a.poser(filet, 0, S + 0.06, 0, false);

  // ---------- Les gradins tout autour : des marches noires serties d'or, qui montent vers l'horizon ----------
  {
    const G = X.gradins, profil: THREE.Vector2[] = [new THREE.Vector2(G.de, 0)];
    for (let i = 0; i < G.marches; i++) profil.push(new THREE.Vector2(G.de + i * G.largeur, (i + 1) * G.hauteur), new THREE.Vector2(G.de + (i + 1) * G.largeur, (i + 1) * G.hauteur));
    profil.push(new THREE.Vector2(G.de + G.marches * G.largeur, 0));
    const gradins = new THREE.Mesh(new THREE.LatheGeometry(profil, 96), a.mat(C.stand, 0.7));
    (gradins.material as THREE.Material).side = THREE.DoubleSide;
    a.poser(gradins, 0, S, 0, false);
    for (let i = 0; i < G.marches; i++) {
      const bord = new THREE.Mesh(new THREE.TorusGeometry(G.de + i * G.largeur, 0.05, 4, 96), or(i % 2 ? 0.3 : 0.6));
      bord.rotation.x = Math.PI / 2;
      a.poser(bord, 0, S + (i + 1) * G.hauteur + 0.02, 0, false);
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

  // ---------- Les chemins lumineux : de l'arrivée jusque devant chaque stand et la porte du Hall ----------
  const depart = lieu.depart;
  for (const b of visibles) {
    if (b.id === X.plan.id) continue;
    const dx = b.porte.x - depart.x, dz = b.porte.z - depart.z, long = Math.hypot(dx, dz);
    if (long < 1) continue;
    const pas = 1.2, n = Math.floor(long / pas);
    for (let k = 1; k < n; k++) { // des tirets d'or, comme une piste d'atterrissage
      const t = k / n, tiret = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.45), or(0.45));
      tiret.rotation.y = Math.atan2(dx, dz);
      a.poser(tiret, depart.x + dx * t, S + 0.03, depart.z + dz * t, false);
    }
  }

  // ---------- Le tapis de lutte holographique, au centre ----------
  {
    const T = X.tapis, tex = toile(256, 256, (g) => {
      g.strokeStyle = hex(C.or); g.lineWidth = 6;
      for (const [r, al] of [[122, 1], [84, 0.7], [26, 1]] as const) { g.globalAlpha = al; g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 0.18; g.fillStyle = hex(C.or); g.beginPath(); g.arc(128, 128, 84, 0, Math.PI * 2); g.fill();
    });
    if (tex) {
      const tapis = new THREE.Mesh(new THREE.CircleGeometry(T.rayon, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      tapis.rotation.x = -Math.PI / 2;
      a.poser(tapis, T.x, S + 0.04, T.z, false);
    }
  }

  // ---------- Bancs et bornes ----------
  for (const b of X.bancs) {
    const g = new THREE.Group();
    const assise = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.55), a.mat(C.stand, 0.6)); assise.position.y = 0.45;
    const dossier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.1), a.mat(C.stand, 0.6)); dossier.position.set(0, 0.75, -0.25);
    const lisere = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.05, 0.12), or(0.5)); lisere.position.set(0, 1.01, -0.25);
    g.add(assise, dossier, lisere);
    for (const k of [-1, 1]) { const pied = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.5), or(0.2)); pied.position.set(k * 0.8, 0.22, 0); g.add(pied); }
    g.position.set(b.x, S, b.z); g.rotation.y = b.angle;
    a.ajouter(g);
  }
  for (const b of X.bornes) {
    boite(0.3, 1.2, 0.3, a.mat(C.stand, 0.5), b.x, S + 0.6, b.z);
    const tete = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
    a.poser(tete, b.x, S + 1.35, b.z, false);
  }

  // ---------- Les stands sur leurs estrades, la porte du Hall, le panneau indicateur ----------
  const E = X.estrade;
  for (const b of visibles) {
    a.element(b.id);
    if (b.id === N.sortie.id) { // la porte du Hall : une arche d'or
      const pilier = (x: number) => boite(0.4, b.h, 0.5, or(0.25), x, S + b.h / 2, b.z);
      pilier(b.x - b.l / 2 + 0.2); pilier(b.x + b.l / 2 - 0.2);
      boite(b.l, 0.45, 0.6, or(0.35), b.x, S + b.h, b.z);
      boite(b.l - 0.8, b.h - 0.3, 0.08, a.mat(0x3b2a12, 0.6, 0.35), b.x, S + (b.h - 0.3) / 2, b.z, false);
      continue;
    }
    if (b.id === X.plan.id) { // le panneau indicateur : un poteau, une flèche holographique vers chaque lieu
      boite(0.16, b.h, 0.16, a.mat(C.stand, 0.5), b.x, S + b.h / 2, b.z);
      boite(0.3, 0.1, 0.3, or(0.6), b.x, S + b.h + 0.05, b.z, false);
      const cibles = visibles.filter((o) => o.id !== X.plan.id);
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
        const angle = Math.atan2(o.porte.z - b.z, o.porte.x - b.x), y = S + b.h - 0.35 - i * 0.45;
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
    const vedette = N.stands.find((s) => s.id === b.id)?.vedette;
    // L'estrade : des marches noires serties d'or sous le stand et sur ses côtés ; l'avant s'arrête avant la porte.
    const marches = E.marches + (vedette ? 1 : 0), leve = marches * E.hauteur, avant = b.z + b.p / 2 + 0.6;
    for (let k = 0; k < marches; k++) {
      const part = 1 - k / marches, l = b.l + 2 * E.deborde * part, arriere = b.z - b.p / 2 - E.deborde * part, devant = avant - 0.25 * k;
      boite(l, E.hauteur, devant - arriere, a.mat(C.stand, 0.65), b.x, S + E.hauteur * (k + 0.5), (devant + arriere) / 2, false);
      boite(l, 0.04, 0.08, or(vedette ? 0.6 : 0.4), b.x, S + E.hauteur * (k + 1), devant, false);
    }
    const y0 = S + leve, lueurOr = or(vedette ? 0.45 : 0.25), haut = b.h - 1, dos = b.z - b.p / 2 + 0.3;
    boite(b.l, 0.9, b.p, a.mat(C.stand, 0.6), b.x, y0 + 0.45, b.z);
    // Le sertissage du comptoir : quatre baguettes d'or, pas une plaque.
    for (const k of [-1, 1]) {
      boite(b.l + 0.1, 0.1, 0.12, lueurOr, b.x, y0 + 0.92, b.z + k * b.p / 2, false);
      boite(0.12, 0.1, b.p + 0.1, lueurOr, b.x + k * b.l / 2, y0 + 0.92, b.z, false);
    }
    // Le panneau du fond : émail sombre serti d'or, un écran qui luit doucement (la vedette : un écran d'or).
    boite(b.l * 0.85, haut, 0.25, a.mat(C.stand, 0.5), b.x, y0 + 0.9 + haut / 2, dos);
    boite(b.l * 0.72, haut * 0.68, 0.05, a.mat(vedette ? 0x6b3a12 : 0x2a2140, 0.4, vedette ? 0.6 : 0.4), b.x, y0 + 0.9 + haut / 2, dos + 0.15, false);
    boite(b.l * 0.85 + 0.1, 0.12, 0.3, lueurOr, b.x, y0 + b.h - 0.05, dos, false);
    for (const k of [-1, 1]) boite(0.1, haut, 0.3, lueurOr, b.x + k * b.l * 0.425, y0 + 0.9 + haut / 2, dos, false);
  }
  a.element(null);
}
