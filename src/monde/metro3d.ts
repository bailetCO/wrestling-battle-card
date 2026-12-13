// Le métro de New York en 3D (Corentin, 11/12/2026) : l'entrée dans la rue (un escalier qui plonge dans le sol, ses
// rambardes vertes, ses deux lampadaires rouges, le panneau « METROPOLITAIN » et le numéro de la station) et la gare
// (le quai, les barrières, les voies, le mur de carreaux blancs et la plaque au nom de la station). Formes simples,
// inspirées des entrées de métro parisiennes sans en copier une. Règles : src/moteur/metro.ts.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import type { Batiment } from '../moteur/monde';
import type { StationMetro } from '../moteur/metro';
import type { Atelier, Pinceau } from './meubles';

const M = REGLES.monde.newYork.metro;
const VERT = 0x2f7d55, VERT_SOMBRE = 0x1f5a3c, PIERRE = 0xb9b4a6, ACIER = 0xb9bec7, CREME = '#f1e3a0';
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** Un panneau écrit : une image dessinée une fois, posée sur un rectangle visible des deux côtés. */
function panneau(l: number, h: number, dessin: (g: CanvasRenderingContext2D, L: number, H: number) => void): THREE.Mesh {
  const toile = document.createElement('canvas');
  toile.width = 512; toile.height = Math.max(32, Math.round((512 * h) / l));
  const g = toile.getContext('2d');
  if (g) dessin(g, toile.width, toile.height);
  const t = new THREE.CanvasTexture(toile);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide }));
}
const ecrire = (g: CanvasRenderingContext2D, texte: string, x: number, y: number, large: number, haut: number, couleur: string) => {
  let taille = haut;
  do { g.font = `800 ${taille}px system-ui, -apple-system, 'Segoe UI', sans-serif`; taille -= 2; } while (g.measureText(texte).width > large && taille > 10);
  g.fillStyle = couleur; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texte, x, y);
};

interface Outils { sol: number; bloc: (l: number, h: number, p: number, c: number, x: number, y: number, z: number, ombres?: boolean) => THREE.Mesh; poser: Atelier['poser']; mat: Atelier['mat'] }

/** L'entrée d'une station dans la rue : l'escalier s'ouvre au sud (là où le joueur se présente), le panneau au-dessus. */
export function dessinerBouche(b: Batiment, s: StationMetro, o: Outils) {
  const { x, z, l, p } = b, S = o.sol, sud = z + p / 2, nord = z - p / 2;
  o.bloc(l + 0.3, 0.14, p + 0.2, PIERRE, x, S + 0.07, z); // la margelle de pierre
  // L'escalier : des marches de plus en plus sombres vers le fond, où il disparaît sous terre.
  const N = 7, long = (p - 0.3) / N;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), gris = new THREE.Color(0x9a9a96).lerp(new THREE.Color(0x0e1014), k).getHex();
    o.bloc(l - 0.16, 0.03, long * 0.96, gris, x, S + 0.15 + 0.001 * i, sud - 0.1 - long * (i + 0.5), false);
  }
  o.bloc(l - 0.16, 0.5, 0.5, 0x0b0d10, x, S + 0.39, nord + 0.4, false); // la bouche sombre, au fond
  // Les rambardes : deux lisses et des barreaux, sur les deux côtés et au fond.
  for (const k of [-1, 1]) {
    const rx = x + k * (l / 2 + 0.02);
    for (const y of [0.55, 1.05]) o.bloc(0.07, 0.07, p, VERT, rx, S + y, z);
    for (let d = 0; d <= p + 0.01; d += p / 6) o.bloc(0.06, 1.0, 0.06, VERT_SOMBRE, rx, S + 0.6, nord + d);
  }
  for (const y of [0.55, 1.05]) o.bloc(l + 0.1, 0.07, 0.07, VERT, x, S + y, nord);
  o.bloc(l + 0.1, 0.5, 0.04, VERT_SOMBRE, x, S + 0.8, nord, false);
  // Les deux lampadaires, penchés l'un vers l'autre, et leur globe rouge.
  for (const k of [-1, 1]) {
    const px = x + k * (l / 2 + 0.12), mat = o.bloc(0.11, M.h - 0.5, 0.11, VERT, px - k * 0.06, S + (M.h - 0.5) / 2, sud);
    mat.rotation.z = k * 0.045;
    o.bloc(0.2, 0.2, 0.2, VERT_SOMBRE, px, S + 0.24, sud);
    o.poser(new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), o.mat(0xe2392b, 0.4, 0.9)), px - k * 0.16, S + M.h - 0.42, sud, false);
  }
  // Le panneau : l'enseigne en vert sur fond crème, cerclé de vert ; à gauche, le numéro de la station dans un rond.
  const large = l + 0.9, haut = 0.46;
  o.bloc(large + 0.12, haut + 0.12, 0.06, VERT, x, S + 2.55, sud);
  for (const f of [0.04, -0.04]) {
    const e = panneau(large, haut, (g, L, H) => {
      g.fillStyle = CREME; g.fillRect(0, 0, L, H);
      g.fillStyle = hex(VERT_SOMBRE); g.beginPath(); g.arc(H * 0.55, H / 2, H * 0.38, 0, Math.PI * 2); g.fill();
      ecrire(g, String(s.numero), H * 0.55, H / 2 + 2, H * 0.5, H * 0.56, CREME);
      ecrire(g, M.enseigne, H + (L - H) / 2 - 6, H / 2 + 2, L - H - 22, H * 0.58, hex(VERT_SOMBRE));
    });
    if (f < 0) e.rotation.y = Math.PI;
    o.poser(e, x, S + 2.55, sud + f, false);
  }
}

/** La gare, côté voies : à la place du mur du fond, les barrières, la fosse et ses rails, le mur de carreaux et ses plaques. */
export function dessinerVoies(l: number, p: number, couleur: number, nom: string, numero: number, o: Pinceau, A: Atelier) {
  const V = M.gare.voies, bord = -p / 2, fond = bord - V, L = l + 0.6, bas = -1;
  const sombre = (c: number, k: number) => new THREE.Color(c).lerp(new THREE.Color(0x000000), k).getHex();
  // Le bord du quai : la bande jaune et sa ligne de vigilance.
  o.sol(l, 0.45, 0xf2c230, 0, bord + 0.75, 0.012);
  o.sol(l, 0.1, 0xf7f3e8, 0, bord + 0.38, 0.012);
  // Les barrières qui ferment l'accès aux voies : poteaux d'acier, panneaux à la couleur de la station, lisse d'acier.
  for (let x = -l / 2; x <= l / 2 + 0.01; x += 2) o.b(0.14, 1.35, 0.14, ACIER, x, 0.675, bord + 0.12);
  for (let x = -l / 2 + 1; x < l / 2; x += 2) { o.b(1.8, 0.85, 0.06, couleur, x, 0.6, bord + 0.12); o.b(1.8, 0.07, 0.1, ACIER, x, 1.3, bord + 0.12); }
  for (const k of [-1, 1]) o.b(0.2, 0.2, 0.2, 0xe2392b, k * 1, 1.5, bord + 0.12, { lueur: 0.9 }); // les voyants rouges du portillon : fermé
  // La fosse : son mur, le ballast, les traverses et les deux rails.
  o.b(L, 1.1, 0.24, 0x8d8a80, 0, bas + 0.55 - 0.05, bord - 0.12);
  o.sol(L, V, 0x2b2d33, 0, bord - V / 2, bas);
  for (let x = -l / 2; x <= l / 2; x += 1.1) o.b(0.34, 0.1, 2.3, 0x5a4a3a, x, bas + 0.06, bord - V / 2);
  for (const k of [-1, 1]) o.b(L, 0.14, 0.12, ACIER, 0, bas + 0.16, bord - V / 2 + k * 0.75);
  // Le mur d'en face : carreaux blancs (des joints fins), un bandeau à la couleur de la station, une corniche.
  const h = 6.2, mz = fond - 0.15;
  o.b(L, h, 0.3, 0xf4f1ea, 0, bas + h / 2, mz);
  for (let y = 0.2; y < h - 1; y += 0.62) o.b(L, 0.03, 0.02, 0xd9d4c6, 0, bas + y, mz + 0.16);
  o.b(L, 0.42, 0.06, couleur, 0, 1.15, mz + 0.17); o.b(L, 0.42, 0.06, couleur, 0, 3.75, mz + 0.17);
  o.b(L, 0.3, 0.5, sombre(couleur, 0.25), 0, bas + h, mz + 0.1);
  // Les murs de côté se prolongent le long des voies ; au bout de chaque voie, le tunnel, tout noir.
  for (const k of [-1, 1]) {
    o.b(0.3, h, V, 0xe9e5db, k * (l / 2 + 0.15), bas + h / 2, bord - V / 2);
    o.b(0.06, 3.1, 3.4, 0x0a0c10, k * (l / 2 - 0.02), bas + 1.55, bord - V / 2);
    o.b(0.1, 0.3, 3.8, sombre(couleur, 0.2), k * (l / 2 - 0.04), bas + 3.25, bord - V / 2);
  }
  // Les plaques au nom de la station (émail bleu nuit, lettres blanches, liseré à sa couleur) et deux affiches.
  for (const x of [-l / 4, l / 4]) {
    const e = panneau(4.4, 0.9, (g, W, H) => {
      g.fillStyle = hex(couleur); g.fillRect(0, 0, W, H);
      g.fillStyle = '#12224a'; g.fillRect(8, 8, W - 16, H - 16);
      g.fillStyle = CREME; g.beginPath(); g.arc(H * 0.6, H / 2, H * 0.3, 0, Math.PI * 2); g.fill();
      ecrire(g, String(numero), H * 0.6, H / 2 + 2, H * 0.4, H * 0.42, '#12224a');
      ecrire(g, nom.toUpperCase(), H + (W - H) / 2 - 8, H / 2 + 2, W - H - 40, H * 0.46, '#ffffff');
    });
    A.poser(e, x, A.sol + 2.45, mz + 0.2, false);
  }
  o.b(1.5, 2, 0.05, 0xf2a33a, 0, 2.4, mz + 0.17); o.b(1.2, 0.5, 0.06, 0x12224a, 0, 2.9, mz + 0.18);
}
