// Les gardes personnelles du Tapis Libre (Corentin, 23/12/2026 : essai n° 2 de la page « Vidéo Vision IA pour WBC ») : trois lutteurs
// existants gagnent chacun une garde qui leur ressemble (plus haute, plus basse, plus mobile). Affichage seulement : aucune règle, aucune
// distance, aucun bouton ne change. Chiffres : REGLES.combat3d.tapisLibre.gardesPerso ; calcul : src/moteur/gardes-perso.ts.
// Ici : les mesures du modèle montré (ses jambes, sa semelle), l'horloge de la garde, son fondu, et des poses gardées (rien n'est créé à
// chaque image).
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { ecartsGarde, ecartsNeufs, gardeDe, mesuresGabarit, poserGarde, type EcartsGarde, type GardePerso, type MesuresCorps, type MesuresJambe } from '../moteur/gardes-perso';
import { TAILLE_M } from '../moteur/tapis-libre';
import type { Lutteur3D, Posture } from './lutteurs3d';

const C = REGLES.combat3d.tapisLibre.gardesPerso.commun;
export interface GardesPerso {
  /** La pose de garde du lutteur `j`, à sa façon (`clip` : la garde jouée, `t` : sa seconde). Rend la même pose s'il n'a pas de garde à lui. */
  /** `part` : la part de cette garde (moins de 1 quand ils s'accrochent : elle s'efface). */
  appliquer(j: 0 | 1, p: Posture, clip: string, t: number, part?: number): Posture;
}

/** Les jambes et les semelles d'un modèle à squelette, lues dans sa pose de repos ; null : il n'a pas les os qu'il faut. */
export function mesurerCorps(g: THREE.Object3D): MesuresCorps | null {
  g.updateMatrixWorld(true);
  const os = new Map<string, THREE.Object3D>(), peaux: THREE.SkinnedMesh[] = [], v = new THREE.Vector3(), M = new THREE.Matrix4();
  g.traverse((o) => { if ((o as THREE.Bone).isBone && !os.has(o.name)) os.set(o.name, o); if ((o as THREE.SkinnedMesh).isSkinnedMesh) peaux.push(o as THREE.SkinnedMesh); });
  const jambe = (c: 'Left' | 'Right'): MesuresJambe | null => {
    const cuisse = os.get(`${c}Leg`), genou = os.get(`${c}Shin`), pied = os.get(`${c}Foot`);
    if (!cuisse || !genou || !pied || genou.parent !== cuisse || pied.parent !== genou) return null;
    const e = cuisse.getWorldScale(v).y / g.getWorldScale(new THREE.Vector3()).y, dans = (o: THREE.Object3D) => { for (let x: THREE.Object3D | null = o; x; x = x.parent) if (x === pied) return true; return false; };
    // Les sommets portés par le pied (et ses orteils), comptés depuis la cheville.
    const pts: number[] = [];
    for (const s of peaux) {
      const k = s.skeleton.bones.indexOf(pied as THREE.Bone); if (k < 0) continue;
      const duPied = s.skeleton.bones.map(dans), P = s.geometry.getAttribute('position'), I = s.geometry.getAttribute('skinIndex'), W = s.geometry.getAttribute('skinWeight');
      M.multiplyMatrices(s.skeleton.boneInverses[k], s.bindMatrix);
      for (let i = 0; i < P.count; i++) {
        let n = 0; for (let q = 1; q < 4; q++) if (W.getComponent(i, q) > W.getComponent(i, n)) n = q;
        if (duPied[I.getComponent(i, n)]) { v.fromBufferAttribute(P, i).applyMatrix4(M).multiplyScalar(e); pts.push(v.x, v.y, v.z); }
      }
    }
    if (!pts.length) return null;
    // Seulement ceux qui peuvent toucher : le plus bas pour chaque inclinaison du pied, à plat et un peu sur chaque tranche.
    const S = C.semelle, gardes = new Set<number>();
    for (let a = 0; a < S.n; a++) for (const r of [-S.tranche, 0, S.tranche]) {
      const x = S.de + ((S.a - S.de) * a) / (S.n - 1), sx = Math.sin(x), cx = Math.cos(x), sr = Math.sin(r), cr = Math.cos(r); let bas = Infinity, qui = 0;
      for (let i = 0; i < pts.length; i += 3) { const y = cx * (sr * pts[i] + cr * pts[i + 1]) - sx * pts[i + 2]; if (y < bas) { bas = y; qui = i; } }
      gardes.add(qui);
    }
    const semelle = new Float64Array(gardes.size * 3); let n = 0; for (const i of gardes) { semelle[n++] = pts[i]; semelle[n++] = pts[i + 1]; semelle[n++] = pts[i + 2]; }
    // Le point sur lequel le pied bascule quand le talon se lève : celui qui touche, le pied sur sa pointe.
    const sx = Math.sin(S.pointe), cx = Math.cos(S.pointe); let av = 0; for (let i = 0; i < semelle.length; i += 3) if (cx * semelle[i + 1] - sx * semelle[i + 2] < cx * semelle[av + 1] - sx * semelle[av + 2]) av = i;
    return { hanche: g.worldToLocal(cuisse.getWorldPosition(new THREE.Vector3())), cuisse: genou.position.clone().multiplyScalar(e), tibia: pied.position.clone().multiplyScalar(e), semelle, rayon: 0, avant: [semelle[av + 1], semelle[av + 2]] };
  };
  const a = jambe('Left'), b = jambe('Right');
  return a && b ? [a, b] : null;
}

const postureNeuve = (): Posture => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), pieces: {}, doigts: [[0, 0], [0, 0]] });
/** Ce qu'on garde d'un lutteur. `poses` : deux, pour ne jamais écrire dans celle dont la scène part en fondu (elle garde la dernière montrée
 *  quand la garde change de clip). `temoin` : une pièce qui n'existe pas dans le corps ; elle dit quel poids de la garde personnelle était
 *  vraiment à l'écran à l'image d'avant (0 : une autre pose, une prise, un replacement… : la garde se réinstalle en douceur). */
interface Suivi { g: GardePerso; corps: MesuresCorps | null; ecarts: EcartsGarde; poses: [Posture, Posture]; k: 0 | 1; clip: string; t: number; horloge: number; poids: number; temoin: THREE.Object3D }
export const TEMOIN = 'gardePerso';

/** `modeles` : le modèle 3D de chacun ; `m` : combien de mètres de scène pour un mètre du tapis. `null` : personne n'a de garde à lui. */
export function creerGardesPerso(modeles: readonly [string, string], lutteurs: readonly Lutteur3D[], m: number): GardesPerso | null {
  const suivis = modeles.map((nom, j): Suivi | null => {
    const g = gardeDe(nom); if (!g || !lutteurs[j]) return null;
    const s: Suivi = { g, corps: null, ecarts: ecartsNeufs(), poses: [postureNeuve(), postureNeuve()], k: 0, clip: '', t: 0, horloge: 0, poids: 0, temoin: new THREE.Object3D() }, L = lutteurs[j];
    // Dès que le modèle est là (au repos) : ses mesures, et le témoin parmi ses pièces.
    void L.charge.then(() => { if (!L.pantin) return; s.corps = mesurerCorps(L.g); L.pantin.pieces[TEMOIN] = { o: s.temoin, repos: 0, sens: 1, axe: 'x' }; }, () => undefined);
    return s;
  });
  if (!suivis[0] && !suivis[1]) return null;
  const calcul = mesuresGabarit(TAILLE_M * m), vif = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  return {
    appliquer(j, p, clip, t, part = 1) {
      const s = suivis[j]; if (!s?.corps) return p;
      if (s.temoin.rotation.x <= 0) s.poids = 0;
      if (clip !== s.clip) { s.clip = clip; s.k = s.k ? 0 : 1; } else {
        // Le temps passé, lu sur la seconde du clip (il peut revenir à zéro ou se jouer à l'envers : ce saut-là ne compte pas).
        const d = Math.abs(t - s.t); if (d <= C.sautS) { s.horloge += d; s.poids = Math.min(1, s.poids + d / C.fonduS); }
      }
      s.t = t; if (s.poids <= 0) s.poids = 1e-3;
      const d = s.poses[s.k], w = s.poids * s.poids * (3 - 2 * s.poids) * part, surPlace = clip === 'garde-base';
      poserGarde(p, s.g, ecartsGarde(s.g, s.horloge, s.ecarts, vif, surPlace), w, s.corps, calcul, m, surPlace, d);
      for (let i = 0; i < 2; i++) { d.doigts[i][0] = p.doigts[i][0]; d.doigts[i][1] = p.doigts[i][1]; }
      d.pieces[TEMOIN] = w;
      return d;
    },
  };
}
