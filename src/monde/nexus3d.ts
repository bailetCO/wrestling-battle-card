// Le dessin du Nexus WBC (Corentin, 16-17/12/2026), style « Minuit Doré » (docs/studio/GUIDE-DE-STYLE.md § 9) :
// la nuit noire de l'arcade, un soleil d'or rayé à l'horizon, un sol noir quadrillé d'or, des stands sertis d'or sur
// leurs estrades, des gradins autour de la place, des monolithes au loin ; chemins lumineux, panneau indicateur,
// bancs, bornes et tapis holographique. Formes simples, peu de volumes (léger pour un téléphone).
// Chiffres et couleurs : REGLES.hall.online.nexus (couleurs, decor).
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import type { Batiment, Lieu } from '../moteur/monde';
import { imageStand, placesNexus } from '../moteur/nexus';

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
  {
    const H = N.chemins, places = placesNexus(), depart = lieu.depart, marge = N.socle.rayon + 0.6;
    const matieres = new Map<string, THREE.Material>();
    const matiere = (c: number) => { let m = matieres.get(String(c)); if (!m) { m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: H.opacite, depthWrite: false }); matieres.set(String(c), m); } return m; };
    // Les motifs, couchés au sol, pointe vers la destination (+z local).
    const motif = (forme: string): THREE.BufferGeometry => {
      if (forme === 'carte') return new THREE.PlaneGeometry(0.32, 0.46);
      if (forme === 'piece') return new THREE.CircleGeometry(0.2, 16);
      if (forme === 'point') return new THREE.CircleGeometry(0.11, 10);
      if (forme === 'grain') return new THREE.CircleGeometry(0.07, 6);
      if (forme === 'tiret') return new THREE.PlaneGeometry(0.12, 0.8);
      const t = new THREE.Shape(); // chevron et flèche : un « V » ou un triangle
      if (forme === 'fleche') { t.moveTo(-0.28, -0.22); t.lineTo(0, 0.3); t.lineTo(0.28, -0.22); t.closePath(); }
      else { t.moveTo(-0.3, -0.12); t.lineTo(0, 0.18); t.lineTo(0.3, -0.12); t.lineTo(0.3, -0.26); t.lineTo(0, 0.04); t.lineTo(-0.3, -0.26); t.closePath(); }
      return new THREE.ShapeGeometry(t);
    };
    for (const e of places) {
      const st = H.styles[e.chemin] ?? H.styles.futur, b = visibles.find((o) => o.id === e.id);
      if (!b || !st) continue;
      const dx = b.porte.x - depart.x, dz = b.porte.z - depart.z, long = Math.hypot(dx, dz) - marge;
      if (long < 1) continue;
      const ux = dx / (long + marge), uz = dz / (long + marge), geo = motif(st.forme), m = matiere(st.couleur);
      const pas = st.forme === 'grain' ? H.pas * 0.45 : st.forme === 'point' ? H.pas * 0.7 : H.pas;
      const n = Math.floor(long / pas);
      for (let k = 0; k <= n; k++) {
        const d = marge + k * pas;
        const grains = st.forme === 'grain' ? [[-0.12, 0], [0.1, 0.08], [0.02, -0.1]] : [[0, 0]]; // le sable : trois grains un peu dispersés
        for (const [ox, oz] of grains) {
          const o = new THREE.Mesh(geo, m);
          o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(dx, dz) + Math.PI; o.rotation.x = -Math.PI / 2; // couché, pointe vers le lieu
          a.poser(o, depart.x + ux * d + ox, S + 0.03, depart.z + uz * d + oz, false);
        }
      }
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
      g.position.set(b.x, S, b.z);
      g.rotation.y = tourner[e.cote];
      a.ajouter(g);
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
  a.element(null);
}
