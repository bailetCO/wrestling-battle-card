// Les détails du sol d'une île (Corentin, 11/12/2026) : touffes d'herbe, fleurs, coquillages, galets, palmes tombées,
// et l'herbe qui déborde sur les chemins. On marche dessus : aucun n'arrête le joueur (les buissons, eux, sont dans le
// décor planté, src/moteur/monde.ts). Tout est calculé, sans hasard : toujours les mêmes détails aux mêmes endroits.
// Chiffres : REGLES.monde.relief.sol.
import { REGLES } from './config';
import { decorDuLieu, distanceSegment, type Decor, type Lieu } from './monde';
import { dansSommet, decalerContour, distanceRivage, rayonTerrain, surSentier, surTerre } from './relief';

export type TypeSol = 'herbe' | 'fleur' | 'bord' | 'galet' | 'terre' | 'coquillage' | 'bois' | 'palme' | 'coco' | 'caillou' | 'pousse';
/** Un détail posé au sol : son type, sa variante (0, 1, 2…), sa place, son sens et sa taille. */
export interface DetailSol { type: TypeSol; variante: number; x: number; z: number; angle: number; echelle: number }

const S = REGLES.monde.relief.sol;
/** Vrai si ce lieu a des détails au sol. */
export const aDesDetails = (lieu: Lieu): boolean => !!lieu.terrain && !!S[lieu.id];

// La distance d'un point au chemin le plus proche (l'infini s'il n'y en a pas).
function auChemin(lieu: Lieu, x: number, z: number): number {
  let d = Infinity;
  for (const c of lieu.chemins ?? []) for (let i = 1; i < c.length; i++) d = Math.min(d, distanceSegment(x, z, c[i - 1], c[i]));
  return d;
}
const dansUnObjet = (lieu: Lieu, x: number, z: number, marge: number): boolean => lieu.objets.some((b) => Math.abs(x - b.x) < b.l / 2 + marge && Math.abs(z - b.z) < b.p / 2 + marge);

/** Tous les détails du sol du lieu (rien pour un lieu sans réglage). `plantes` : le décor du lieu (decorDuLieu), quand
 *  l'appelant l'a déjà : il coûte cher à refaire (revue de la vague 4). */
export function detailsDuSol(lieu: Lieu, plantes: readonly Decor[] = decorDuLieu(lieu)): DetailSol[] {
  const G = S[lieu.id], t = lieu.terrain, out: DetailSol[] = [];
  if (!G || !t) return out;
  const tour = (n: number) => (((n * 73) % 32) / 32) * Math.PI * 2, taille = (n: number) => 0.85 + ((n * 19) % 7) * 0.05;
  const R = Math.ceil(rayonTerrain(t));
  // Les objets de lutte (audit 2B) : pas d'herbe à travers un vieux tapis ou au pied d'une potence.
  const lutte = plantes.filter((o) => o.type === 'lutte');
  const sousObjet = (x: number, z: number) => lutte.some((o) => Math.hypot(x - o.x, z - o.z) < o.taille + 0.2);
  // 1. L'herbe et les fleurs, sur toute la zone verte ; dans les places nues, parfois des cailloux ou une pousse.
  let k = 0;
  for (let gx = -R; gx <= R; gx += G.herbe.pas) for (let gz = -R; gz <= R; gz += G.herbe.pas) {
    k++;
    const x = gx + (((k * 41) % 23) / 11 - 1) * 0.7, z = gz + (((k * 59) % 29) / 14 - 1) * 0.7, nu = k % G.herbe.trou === 0, j = k / G.herbe.trou;
    const type: TypeSol | null = !nu ? (k % G.herbe.fleur === 0 ? 'fleur' : 'herbe') : j % G.herbe.caillou === 0 ? 'caillou' : (j + 1) % G.herbe.pousse === 0 ? 'pousse' : null;
    if (!type || !surTerre(t, x, z) || distanceRivage(t, x, z) < 0.6 || dansSommet(t, x, z, 0.5) || surSentier(t, x, z, 0.4)) continue;
    if (lieu.place && Math.hypot(x - lieu.place.x, z - lieu.place.z) < lieu.place.rayon + 0.4) continue;
    if (dansUnObjet(lieu, x, z, 0.5) || auChemin(lieu, x, z) < G.herbe.libre || sousObjet(x, z)) continue;
    out.push({ type, variante: type === 'caillou' || type === 'pousse' ? 0 : k % 3, x, z, angle: tour(k), echelle: taille(k) });
  }
  // 2. Le bord des chemins : l'herbe déborde, quelques galets, une plaque de terre de temps en temps.
  let n = 0;
  for (const c of lieu.chemins ?? []) for (let i = 1; i < c.length; i++) {
    const [ax, az] = c[i - 1], [bx, bz] = c[i], l = Math.hypot(bx - ax, bz - az);
    if (l < 0.01) continue;
    const ux = (bx - ax) / l, uz = (bz - az) / l;
    for (let d = G.bord.pas / 2; d < l; d += G.bord.pas) for (const cote of [-1, 1]) {
      n++;
      const e = G.bord.ecart + ((n * 7) % 5) * 0.06, x = ax + ux * d - uz * cote * e, z = az + uz * d + ux * cote * e;
      if (!surTerre(t, x, z) || dansUnObjet(lieu, x, z, 0.3) || (lieu.place && Math.hypot(x - lieu.place.x, z - lieu.place.z) < lieu.place.rayon)) continue;
      if (auChemin(lieu, x, z) < G.bord.ecart * 0.8) continue; // à un croisement : pas au milieu de l'autre chemin
      const type: TypeSol = n % 7 === 0 ? 'terre' : n % 4 === 0 ? 'galet' : 'bord';
      out.push({ type, variante: type === 'bord' ? n % 2 : 0, x, z, angle: Math.atan2(ux, uz) + (cote > 0 ? 0 : Math.PI), echelle: taille(n) });
    }
  }
  // 3. La plage : coquillages, galets, bois flotté, sur le sable.
  const large = (G.plage.pres + G.plage.loin) / 2, bord = decalerContour(t.contour, large);
  let reste = G.plage.pas / 2, m = 0;
  for (let i = 0; i < bord.length; i++) {
    const [ax, az] = bord[i], [bx, bz] = bord[(i + 1) % bord.length], l = Math.hypot(bx - ax, bz - az);
    for (; reste <= l; reste += G.plage.pas) {
      m++;
      const dec = (((m * 37) % 11) / 5 - 1) * (G.plage.loin - G.plage.pres) / 2, nx = l ? -(bz - az) / l : 0, nz = l ? (bx - ax) / l : 0;
      const x = ax + ((bx - ax) * reste) / l + nx * dec, z = az + ((bz - az) * reste) / l + nz * dec, rive = -distanceRivage(t, x, z);
      if (m % 5 === 0 || rive < G.plage.pres * 0.6 || rive > G.plage.loin + 0.4 || dansUnObjet(lieu, x, z, 1)) continue;
      const type: TypeSol = m % 9 === 0 ? 'bois' : m % 4 === 0 ? 'galet' : 'coquillage';
      out.push({ type, variante: type === 'coquillage' ? m % 4 : 0, x, z, angle: tour(m), echelle: taille(m) });
    }
    reste -= l;
  }
  // 4. Les palmes tombées et les noix de coco, au pied des palmiers et des cocotiers.
  let p = 0;
  for (const o of plantes) {
    if (o.type !== 'arbre' || (o.essence !== 'palmier' && o.essence !== 'cocotier')) continue;
    p++;
    if (p % G.palme.tous !== 0) continue;
    const a = tour(p), x = o.x + Math.sin(a) * G.palme.ecart, z = o.z + Math.cos(a) * G.palme.ecart;
    if (dansUnObjet(lieu, x, z, 0.5) || auChemin(lieu, x, z) < 1) continue;
    out.push({ type: 'palme', variante: p % 2, x, z, angle: a + 0.6, echelle: taille(p) });
    if (o.essence === 'cocotier' && p % 4 === 0) out.push({ type: 'coco', variante: 0, x: o.x - Math.sin(a) * 1.1, z: o.z - Math.cos(a) * 1.1, angle: a, echelle: 1 });
  }
  return out;
}
/** La zone d'un détail (pour ne dessiner que les zones à l'écran). */
export const zoneSol = (lieu: Lieu, x: number, z: number): string => { const pas = S[lieu.id]?.zone ?? 40; return `${Math.floor(x / pas)},${Math.floor(z / pas)}`; };
