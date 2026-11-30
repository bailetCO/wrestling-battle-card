// Filtre « style carte » (30/11/2026, demande de Corentin) : la photo du joueur prend le style dessiné
// des illustrations du jeu, avant l'envoi (toujours appliqué ; les photos déjà envoyées ne changent pas).
// 1. couleurs plus vives et plus contrastées ; 2. aplats (quelques teintes, comme un dessin) ;
// 3. traits d'encre sur les contours ; 4. lumière d'arène (bords assombris, centre un peu chaud).
// Sans affichage : travaille sur les pixels (RGBA) ; les chiffres sont dans REGLES.photos.style.

import { REGLES } from '../moteur';

export interface ReglagesStyle {
  saturation: number; // 1 = inchangé
  contraste: number; // 1 = inchangé
  niveaux: number; // teintes gardées par couleur (aplats)
  lissage: number; // rayon du flou avant les aplats (pixels)
  seuilTrait: number; // force de contour à partir de laquelle on dessine un trait (0 à 255)
  encre: number; // 0 à 1 : noirceur des traits
  vignette: number; // 0 à 1 : assombrissement des bords
  chaleur: number; // 0 à 1 : halo chaud au centre
}

const borne = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

// Flou rapide (moyenne sur une boîte), horizontal puis vertical, sur une copie des 3 couleurs.
function flou(src: Float32Array, l: number, h: number, rayon: number): Float32Array {
  if (rayon < 1) return src;
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  const passe = (de: Float32Array, vers: Float32Array, horizontal: boolean) => {
    const n = horizontal ? l : h, m = horizontal ? h : l;
    for (let j = 0; j < m; j++) {
      for (let c = 0; c < 3; c++) {
        let somme = 0, compte = 0;
        const idx = (i: number) => ((horizontal ? j * l + i : i * l + j) * 3 + c);
        for (let i = 0; i <= Math.min(rayon, n - 1); i++) { somme += de[idx(i)]; compte++; }
        for (let i = 0; i < n; i++) {
          vers[idx(i)] = somme / compte;
          const sort = i - rayon, entre = i + rayon + 1;
          if (sort >= 0) { somme -= de[idx(sort)]; compte--; }
          if (entre < n) { somme += de[idx(entre)]; compte++; }
        }
      }
    }
  };
  passe(src, tmp, true);
  passe(tmp, out, false);
  return out;
}

// Applique le style sur les pixels (modifiés sur place). `donnees` : RGBA, l × h.
export function styliserCarte(donnees: Uint8ClampedArray, l: number, h: number, r: ReglagesStyle = REGLES.photos.style): void {
  const n = l * h;
  // 1. Couleurs vives et contrastées.
  const rgb = new Float32Array(n * 3);
  for (let p = 0; p < n; p++) {
    let R = donnees[p * 4], G = donnees[p * 4 + 1], B = donnees[p * 4 + 2];
    const Y = lum(R, G, B);
    R = Y + (R - Y) * r.saturation; G = Y + (G - Y) * r.saturation; B = Y + (B - Y) * r.saturation;
    rgb[p * 3] = borne((R - 128) * r.contraste + 128);
    rgb[p * 3 + 1] = borne((G - 128) * r.contraste + 128);
    rgb[p * 3 + 2] = borne((B - 128) * r.contraste + 128);
  }
  // 2. Aplats : on lisse (les détails de peau, le grain disparaissent) puis on garde quelques teintes.
  const lisse = flou(rgb, l, h, r.lissage);
  const pas = 255 / Math.max(1, r.niveaux - 1);
  // 3. Traits d'encre : contours (Sobel) mesurés sur l'image lissée.
  // Contours cherchés sur une image à peine lissée (traits fins et nets), aplats sur l'image très lissée.
  const fin = flou(rgb, l, h, 1);
  const Y = new Float32Array(n), Yl = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    Y[p] = lum(fin[p * 3], fin[p * 3 + 1], fin[p * 3 + 2]);
    Yl[p] = lum(lisse[p * 3], lisse[p * 3 + 1], lisse[p * 3 + 2]);
  }
  const cx = l / 2, cy = h / 2, dmax = Math.hypot(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < l; x++) {
      const p = y * l + x;
      let force = 0;
      if (x > 0 && y > 0 && x < l - 1 && y < h - 1) {
        const a = (dx: number, dy: number) => Y[(y + dy) * l + (x + dx)];
        const gx = a(1, -1) + 2 * a(1, 0) + a(1, 1) - a(-1, -1) - 2 * a(-1, 0) - a(-1, 1);
        const gy = a(-1, 1) + 2 * a(0, 1) + a(1, 1) - a(-1, -1) - 2 * a(0, -1) - a(1, -1);
        force = Math.hypot(gx, gy) / 4;
      }
      const trait = force > r.seuilTrait ? Math.min(1, (force - r.seuilTrait) / r.seuilTrait) * r.encre : 0;
      // 4. Lumière d'arène : bords plus sombres, centre un peu plus chaud.
      const d = Math.hypot(x - cx, y - cy) / dmax;
      const ombre = 1 - r.vignette * d * d;
      const chaud = r.chaleur * (1 - d) * 18;
      // Aplat : la luminosité est ramenée à quelques paliers ; les couleurs gardent leurs proportions
      // (pas de taches de teinte, la peau reste de la peau).
      const yq = Math.min(255, Math.round(Yl[p] / pas) * pas + pas * 0.35);
      const k = Yl[p] > 1 ? yq / Yl[p] : 1;
      for (let c = 0; c < 3; c++) {
        let v = lisse[p * 3 + c] * k; // aplat
        v = v * (1 - trait) + 22 * trait; // encre (presque noir, un peu violet comme les traits du jeu)
        v = v * ombre + (c === 0 ? chaud : c === 1 ? chaud * 0.5 : -chaud * 0.3);
        donnees[p * 4 + c] = borne(v);
      }
    }
  }
}
