// Le fondu d'une posture à la suivante, pour un lutteur du Tapis Libre (« d'un seul tenant », Corentin, 24/12/2026). L'ancienne posture ne
// se fige plus : elle continue sur sa lancée, de plus en plus freinée, pendant que la nouvelle prend le dessus. Sans cela, le corps
// s'arrêtait net au changement (0 m/s), puis rattrapait d'un coup. Affichage seulement. Chiffres : REGLES.combat3d.tapisLibre.raccords.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { doux } from '../moteur/raccords';
import { TEMOIN } from './gardes-perso';
import type { Posture } from './lutteurs3d';

const F = REGLES.combat3d.tapisLibre.raccords.lancee;
const neuve = (): Posture => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), pieces: {}, doigts: [[0, 0], [0, 0]] });
const copier = (p: Posture, s: Posture) => {
  s.pos.copy(p.pos); s.quat.copy(p.quat);
  for (const n in s.pieces) if (!(n in p.pieces)) s.pieces[n] = 0;
  for (const n in p.pieces) s.pieces[n] = p.pieces[n];
  for (const i of [0, 1]) { s.doigts[i][0] = p.doigts[i][0]; s.doigts[i][1] = p.doigts[i][1]; }
};
export const fondre = (a: Posture, b: Posture, k: number): Posture => {
  const pieces: Record<string, number> = {};
  for (const n in a.pieces) pieces[n] = a.pieces[n] * (1 - k);
  for (const n in b.pieces) pieces[n] = (pieces[n] ?? 0) + b.pieces[n] * k;
  return { pos: a.pos.clone().lerp(b.pos, k), quat: a.quat.clone().slerp(b.quat, k), pieces, doigts: a.doigts.map((d, i) => [d[0] + (b.doigts[i][0] - d[0]) * k, d[1] + (b.doigts[i][1] - d[1]) * k]) as Posture['doigts'] };
};

/** `m` : unités de la scène par mètre. */
export function creerFondu(m: number) {
  let montre: Posture | null = null, cle = '', part = false, depuis = 0, duree = 0.3, cote = 1, traces = 0;
  // Les deux dernières images montrées (copies : certaines postures sont réutilisées d'une image à l'autre), et leur heure.
  let vue = neuve(), veille = neuve(), hVue = 0, hVeille = 0;
  const avant = neuve(), lancee = neuve(), but = new THREE.Quaternion(), q = new THREE.Quaternion(), axe = new THREE.Vector3(), vit = new THREE.Vector3(), vitPieces: Record<string, number> = {}; let tour = 0;
  /** On quitte ce que l'on voit : sa posture, et sa vitesse d'après les deux dernières images (rien si elle est aberrante : un saut du réseau). */
  const quitter = (heure: number) => {
    copier(vue, avant); part = true; depuis = heure - hVue > F.trouS ? heure : hVue; vit.set(0, 0, 0); tour = 0; for (const n in vitPieces) vitPieces[n] = 0;
    const dt = hVue - hVeille; if (traces < 2 || dt < 1e-4 || dt > F.trouS) return;
    vit.subVectors(vue.pos, veille.pos).divideScalar(dt); if (vit.length() > F.sautMS * m) { vit.set(0, 0, 0); return; }
    q.copy(veille.quat).invert().premultiply(vue.quat); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    const s = Math.hypot(q.x, q.y, q.z); if (s > 1e-7) { axe.set(q.x / s, q.y / s, q.z / s); tour = (2 * Math.atan2(s, q.w)) / dt; tour = tour > F.sautRadS ? 0 : Math.min(tour, F.maxRadS); }
    for (const n in vue.pieces) { const v = (vue.pieces[n] - (veille.pieces[n] ?? 0)) / dt; vitPieces[n] = n === TEMOIN || Math.abs(v) > F.sautRadS ? 0 : Math.min(F.maxRadS, Math.max(-F.maxRadS, v)); }
  };
  /** L'ancienne posture, `t` secondes après qu'on l'a quittée : sur sa lancée, freinée. */
  const prolonger = (t: number): Posture => {
    const s = (1 - Math.exp(-F.frein * t)) / F.frein; copier(avant, lancee); lancee.pos.addScaledVector(vit, s);
    if (tour) lancee.quat.premultiply(q.setFromAxisAngle(axe, tour * s));
    for (const n in vitPieces) if (vitPieces[n]) lancee.pieces[n] = (lancee.pieces[n] ?? 0) + vitPieces[n] * s;
    return lancee;
  };
  return {
    /** La posture à montrer à la seconde `heure` : `p` est voulue, `c` dit laquelle (une nouvelle clé : un fondu de `fondu` secondes). */
    poser(p: Posture, c: string, fondu: number, heure: number): Posture {
      // Le but tourne pendant le fondu : arrivé à un demi-tour d'écart, le corps se serait retourné d'un coup (le chemin le plus court change
      // de côté). Le fondu repart alors de ce que l'on voit, pour le temps qui lui reste. (L'ancienne posture tourne aussi, sur sa lancée.)
      const signe = but.dot(p.quat) < 0 ? -1 : 1; but.set(p.quat.x * signe, p.quat.y * signe, p.quat.z * signe, p.quat.w * signe);
      if (c !== cle) { cle = c; if (montre && fondu > 0) { quitter(heure); duree = fondu; } else part = false; }
      else if (part && but.dot(prolonger(heure - depuis).quat) * cote < 0) { duree -= hVue - depuis; quitter(heure); }
      if (part) cote = Math.sign(but.dot(prolonger(heure - depuis).quat)) || 1;
      const k = part && duree > 0 ? doux((heure - depuis) / duree) : 1; if (k >= 1) part = false;
      montre = part ? fondre(prolonger(heure - depuis), p, k) : p;
      // En pause (l'heure n'avance pas), rien à retenir.
      if (heure > hVue || !traces) { [veille, vue] = [vue, veille]; hVeille = hVue; hVue = heure; traces = Math.min(2, traces + 1); } copier(montre, vue);
      return montre;
    },
    recommencer() { montre = null; cle = ''; part = false; traces = 0; },
  };
}
export type Fondu = ReturnType<typeof creerFondu>;
