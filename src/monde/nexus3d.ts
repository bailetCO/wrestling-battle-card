// Le dessin du Nexus WBC (Corentin, 16/12/2026), style « Minuit Doré » (docs/studio/GUIDE-DE-STYLE.md § 9) :
// la nuit noire de l'arcade, un soleil d'or rayé à l'horizon, un sol noir quadrillé d'or, des stands sertis d'or.
// Formes simples, peu de volumes (léger pour un téléphone). Couleurs : REGLES.hall.online.nexus.couleurs.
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

/** Le soleil d'or rayé, dessiné une fois sur une petite toile. */
function toileSoleil(haut: string, bas: string, fond: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const d = g.createLinearGradient(0, 0, 0, 256);
  d.addColorStop(0, haut); d.addColorStop(0.45, '#f6d27a'); d.addColorStop(1, bas);
  g.fillStyle = d; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
  g.fillStyle = fond; // les bandes du bas, de plus en plus larges
  for (let i = 0; i < 6; i++) { const y = 150 + i * 18; g.fillRect(0, y, 256, 3 + i * 1.6); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function dessinerNexus(_lieu: Lieu, a: AtelierNexus, visibles: readonly Batiment[]): void {
  const N = REGLES.hall.online.nexus, C = N.couleurs, L = N.taille, S = a.sol;
  a.scene.background = new THREE.Color(C.ciel);
  a.scene.fog = new THREE.Fog(C.fond, 45, 120);
  // Le sol noir, bien plus grand que la place : on ne voit jamais son bord.
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), a.mat(C.fond, 0.95));
  sol.rotation.x = -Math.PI / 2;
  a.poser(sol, 0, S - 0.01, 0, false);
  // La grille d'or, plus forte sur la place, plus douce au loin.
  const grille = new THREE.GridHelper(200, 100, C.grille, C.grille);
  (grille.material as THREE.LineBasicMaterial).transparent = true;
  (grille.material as THREE.LineBasicMaterial).opacity = 0.32;
  grille.position.y = S + 0.01;
  a.ajouter(grille);
  const place = new THREE.GridHelper(Math.max(L.l, L.p), Math.max(L.l, L.p) / 2, C.grille, C.grille);
  (place.material as THREE.LineBasicMaterial).transparent = true;
  (place.material as THREE.LineBasicMaterial).opacity = 0.6;
  place.position.y = S + 0.02;
  a.ajouter(place);
  // Le bord de la place : quatre filets d'or lumineux.
  const filet = (l: number, p: number, x: number, z: number) => a.poser(new THREE.Mesh(new THREE.BoxGeometry(l, 0.12, p), a.mat(C.or, 0.4, 0.5)), x, S + 0.06, z, false);
  filet(L.l, 0.18, 0, -L.p / 2); filet(L.l, 0.18, 0, L.p / 2); filet(0.18, L.p, -L.l / 2, 0); filet(0.18, L.p, L.l / 2, 0);
  // L'horizon : une ligne d'or au loin, et le soleil rayé posé dessus, au nord (derrière le Cercle de Poussière).
  const horizon = new THREE.Mesh(new THREE.BoxGeometry(400, 0.6, 0.6), new THREE.MeshBasicMaterial({ color: C.or, fog: false }));
  horizon.position.set(0, S + 0.3, -110);
  a.ajouter(horizon);
  const lueur = new THREE.Mesh(new THREE.PlaneGeometry(400, 26), new THREE.MeshBasicMaterial({ color: C.horizon, transparent: true, opacity: 0.55, fog: false, depthWrite: false }));
  lueur.position.set(0, S + 13, -112);
  a.ajouter(lueur);
  const tex = toileSoleil(C.soleilHaut, C.soleilBas, `#${C.fond.toString(16).padStart(6, '0')}`);
  if (tex) {
    const soleil = new THREE.Mesh(new THREE.CircleGeometry(24, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false }));
    soleil.position.set(0, S + 14, -115);
    a.ajouter(soleil);
  }
  // Les stands : un socle noir serti d'or, un écran d'émail sombre, un liseré lumineux ; la vedette brille plus fort.
  for (const b of visibles) {
    a.element(b.id);
    if (b.id === N.sortie.id) { // la porte du Hall : une arche d'or
      const pilier = (x: number) => a.poser(new THREE.Mesh(new THREE.BoxGeometry(0.4, b.h, 0.5), a.mat(C.or, 0.35, 0.25)), x, S + b.h / 2, b.z);
      pilier(b.x - b.l / 2 + 0.2); pilier(b.x + b.l / 2 - 0.2);
      a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l, 0.45, 0.6), a.mat(C.or, 0.35, 0.35)), b.x, S + b.h, b.z);
      a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l - 0.8, b.h - 0.3, 0.08), a.mat(0x3b2a12, 0.6, 0.35)), b.x, S + (b.h - 0.3) / 2, b.z, false);
      continue;
    }
    const vedette = REGLES.hall.online.nexus.stands.find((s) => s.id === b.id)?.vedette;
    const or = a.mat(C.or, 0.35, vedette ? 0.45 : 0.25), haut = b.h - 1, dos = b.z - b.p / 2 + 0.3;
    a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l, 0.9, b.p), a.mat(C.stand, 0.6)), b.x, S + 0.45, b.z);
    // Le sertissage du comptoir : quatre baguettes d'or, pas une plaque.
    for (const k of [-1, 1]) {
      a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l + 0.1, 0.1, 0.12), or), b.x, S + 0.92, b.z + k * b.p / 2, false);
      a.poser(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, b.p + 0.1), or), b.x + k * b.l / 2, S + 0.92, b.z, false);
    }
    // Le panneau du fond : émail sombre serti d'or, un écran qui luit doucement (la vedette : un écran d'or).
    a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l * 0.85, haut, 0.25), a.mat(C.stand, 0.5)), b.x, S + 0.9 + haut / 2, dos);
    a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l * 0.72, haut * 0.68, 0.05), a.mat(vedette ? 0x6b3a12 : 0x2a2140, 0.4, vedette ? 0.6 : 0.4)), b.x, S + 0.9 + haut / 2, dos + 0.15, false);
    a.poser(new THREE.Mesh(new THREE.BoxGeometry(b.l * 0.85 + 0.1, 0.12, 0.3), or), b.x, S + b.h - 0.05, dos, false);
    for (const k of [-1, 1]) a.poser(new THREE.Mesh(new THREE.BoxGeometry(0.1, haut, 0.3), or), b.x + k * b.l * 0.425, S + 0.9 + haut / 2, dos, false);
  }
  a.element(null);
}
