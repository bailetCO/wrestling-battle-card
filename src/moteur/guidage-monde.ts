// Le guidage dans le décor (audit premium 5C, 13/12/2026). En plus de la flèche et des signes « ! », la destination
// de la mission suivie se voit dans le monde : une colonne de lumière dorée se dresse au-dessus du lieu ou du
// personnage visé, et un chemin de petites traces lumineuses mène du joueur vers lui, en s'effaçant près du but.
// Tout reste doux : la colonne respire lentement et un reflet glisse le long des traces, rien ne clignote ; avec
// « réduire les animations » (prefers-reduced-motion), tout est fixe. Règles sans affichage (le dessin :
// src/monde/guidage.ts). Chiffres : REGLES.monde.guidage.
import { REGLES } from './config';
import type { Batiment } from './monde';
import { estPersonnage } from './pnj';

export type SorteSigne = 'principale' | 'secondaire' | 'rendre';
interface Point { x: number; z: number }

const borne = (v: number) => Math.min(1, Math.max(0, v));

/**
 * L'élément vers lequel guider dans ce lieu : celui choisi avec « Y aller » (`guide`) s'il est là, sinon le plus proche
 * de ceux que la mission principale désigne (`signes` : la personne à aller voir, ou la porte qui mène à elle).
 * Rien sinon. `objets` : les éléments présents du lieu.
 */
export function cibleGuidage(joueur: Point, objets: readonly Batiment[], guide: string | null, signes: Readonly<Record<string, SorteSigne>>): Batiment | null {
  if (guide) { const b = objets.find((o) => o.id === guide); if (b) return b; }
  let mieux: Batiment | null = null, dMieux = Infinity;
  for (const b of objets) {
    if (signes[b.id] !== 'principale') continue;
    const p = pointGuidage(b), d = Math.hypot(p.x - joueur.x, p.z - joueur.z);
    if (d < dMieux) { mieux = b; dMieux = d; }
  }
  return mieux;
}

/** Où se dresse la colonne : sur un personnage, à sa place ; sur un bâtiment ou un objet, devant sa porte. */
export function pointGuidage(b: Batiment): Point & { personnage: boolean } {
  const personnage = estPersonnage(b);
  return personnage ? { x: b.x, z: b.z, personnage } : { x: b.porte.x, z: b.porte.z, personnage };
}

/** L'éclat de la colonne (de 0 à 1) : elle respire lentement ; fixe si `calme` (réduire les animations). */
export function eclatColonne(temps: number, calme: boolean): number {
  const C = REGLES.monde.guidage.colonne;
  return calme ? C.force : C.force * (1 - C.respire / 2 + (C.respire / 2) * Math.cos((2 * Math.PI * temps) / C.periode));
}

/**
 * Les traces lumineuses au sol, du joueur vers le but : une tous les `pas` mètres, à partir de `depart` mètres du
 * joueur, sur `longueur` mètres au plus, et jusqu'à `arret` mètres du but. Elles apparaissent en douceur près du
 * joueur et s'effacent près du but (`fondu` mètres). Un reflet (`onde` mètres de long) les parcourt vers le but à
 * `vitesse` mètres par seconde, sauf si `calme`. `libre` : faux pour un point dans un bâtiment, un meuble ou l'eau.
 * Elles vont droit au but, mais contournent ce qui barre la ligne (audit vague 4, n° 7) : une trace qui tomberait dans
 * un arbre ou un mur s'écarte sur le côté (de `contour.pas` en `contour.pas` mètres, jusqu'à `contour.max`), du même
 * côté que sa voisine, et ses voisines s'écartent à moitié pour que le chemin s'incurve en douceur. Sans place libre
 * à portée (un mur trop large), pas de trace à cet endroit.
 */
export function tracesGuidage(joueur: Point, but: Point, temps: number, libre: (x: number, z: number) => boolean, calme: boolean): (Point & { eclat: number })[] {
  const T = REGLES.monde.guidage.traces, D = Math.hypot(but.x - joueur.x, but.z - joueur.z);
  const fin = Math.min(T.depart + T.longueur, D - T.arret), traces: (Point & { eclat: number })[] = [];
  if (fin <= T.depart) return traces;
  const ux = (but.x - joueur.x) / D, uz = (but.z - joueur.z) / D, nx = -uz, nz = ux; // n : sur le côté de la ligne
  // Les traces restent attachées au sol : elles ne glissent pas quand le joueur avance (leur rang suit la distance au but).
  const premier = Math.ceil((D - fin) / T.pas), dernier = Math.floor((D - T.depart) / T.pas);
  const ligne: { reste: number; d: number; ecart: number | null }[] = []; // `ecart` : de combien la trace s'écarte (null : pas de place)
  const place = (d: number, e: number) => libre(joueur.x + ux * d + nx * e, joueur.z + uz * d + nz * e);
  let cote = 1;
  for (let k = dernier; k >= premier; k--) {
    const reste = k * T.pas, d = D - reste; // `reste` : sa distance au but ; `d` : sa distance au joueur
    let ecart: number | null = place(d, 0) ? 0 : null;
    for (let e = T.contour.pas; ecart === null && e <= T.contour.max + 1e-9; e += T.contour.pas) {
      if (place(d, cote * e)) ecart = cote * e; else if (place(d, -cote * e)) { ecart = -cote * e; cote = -cote; }
    }
    ligne.push({ reste, d, ecart });
  }
  // Les voisines d'un détour s'écartent à moitié (puis au quart), du même côté : le chemin s'incurve au lieu de sauter.
  const doux = ligne.map((p, i) => {
    if (p.ecart !== 0) return p.ecart;
    let e = 0;
    for (const [j, part] of [[i - 1, 0.5], [i + 1, 0.5], [i - 2, 0.25], [i + 2, 0.25]] as const) { const v = ligne[j]?.ecart; if (v && Math.abs(v * part) > Math.abs(e)) e = v * part; }
    return e && place(p.d, e) ? e : 0;
  });
  ligne.forEach(({ reste, d }, i) => {
    const e = doux[i];
    if (e === null) return;
    const fondu = borne((d - T.depart) / T.fondu) * borne((reste - T.arret) / T.fondu) * borne((T.depart + T.longueur - d) / T.fondu);
    const reflet = calme ? 1 : T.base + (1 - T.base) * (0.5 + 0.5 * Math.cos((2 * Math.PI * (reste + temps * T.vitesse)) / T.onde));
    traces.push({ x: joueur.x + ux * d + nx * e, z: joueur.z + uz * d + nz * e, eclat: T.force * fondu * reflet });
  });
  return traces.filter((t) => t.eclat > 0.005);
}
