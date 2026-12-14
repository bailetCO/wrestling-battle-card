// L'écume du bord des plages (audit 1B « Eau vivante », 13/12/2026) : une dentelle blanche peinte en code (aucune
// image), qui borde toute la côte là où l'eau touche le sable, et que porte aussi la vague qui monte sur le sable.
// Règles et chiffres : src/moteur/mer.ts, REGLES.monde.mer.eau.ecume. Très léger : un seul ruban par île, une petite
// image de 256 × 64 points partagée.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { longueursCote, niveauPlage } from '../moteur/mer';
import { decalerContour } from '../moteur/relief';

/** La dentelle d'écume : dense au milieu de la hauteur de l'image (la ligne d'écume), en bulles et en trous vers les
 *  deux bords. Elle se répète sans raccord sur la longueur (le long de la côte). */
export function dentelle(): THREE.Texture {
  const L = 256, H = 64, t = document.createElement('canvas'); t.width = L; t.height = H;
  const g = t.getContext('2d')!;
  let graine = 11;
  const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }; // toujours le même dessin
  const rond = (x: number, y: number, r: number) => { for (const dx of [-L, 0, L]) { g.beginPath(); g.ellipse(x + dx, y, r * 1.6, r, 0, 0, 7); g.fill(); } };
  // La ligne d'écume : des taches serrées autour du milieu, de plus en plus rares en s'éloignant.
  for (let i = 0; i < 1100; i++) {
    const ecart = (hasard() + hasard() + hasard() - 1.5) / 1.5, y = H / 2 + ecart * H * 0.5, x = hasard() * L;
    g.fillStyle = `rgba(255,255,255,${(0.45 + 0.55 * hasard()) * (1 - Math.abs(ecart) * 0.75)})`;
    rond(x, y, 0.8 + hasard() * 2.6 * (1 - Math.abs(ecart) * 0.6));
  }
  // Les trous de la dentelle : on efface de petits ronds dans l'écume.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.5 + 0.5 * hasard()})`; rond(hasard() * L, H / 2 + (hasard() - 0.5) * H * 0.7, 1 + hasard() * 2.4); }
  const tex = new THREE.CanvasTexture(t);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/** La frange d'écume tout autour d'une île : un ruban posé sur la pente du sable et sur l'eau, de `de` à `a` mètres
 *  après le bord de la terre. Sa transparence varie le long de la côte (des plaques d'écume, pas un trait régulier). */
export function frangeEcume(contour: readonly (readonly [number, number])[]): THREE.BufferGeometry {
  const E = REGLES.monde.mer.eau.ecume, rangs = [E.de, (E.de + E.a) / 2, E.a];
  const traces = rangs.map((d) => decalerContour(contour, d)), n = traces[0].length, long = longueursCote(traces[1]);
  const pos: number[] = [], uv: number[] = [], coul: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) { // le premier point est répété à la fin : le motif fait le tour sans se tasser
    const plaque = 0.6 + 0.4 * Math.sin(long[i] * 0.37) * Math.sin(long[i] * 0.11 + 1.3);
    rangs.forEach((d, k) => {
      const [x, z] = traces[k][i % n];
      pos.push(x, Math.max(0, niveauPlage(d)) + 0.025, z);
      uv.push(long[i] / E.motif, k / (rangs.length - 1));
      coul.push(1, 1, 1, E.force * plaque * (k === 1 ? 1 : 0.55));
    });
  }
  const R = rangs.length;
  for (let i = 0; i < n; i++) for (let k = 0; k < R - 1; k++) {
    const a = i * R + k, b = (i + 1) * R + k;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(coul, 4));
  geo.setIndex(idx);
  return geo;
}
