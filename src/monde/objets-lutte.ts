// Les objets de lutte des îles (Corentin, audit premium 2B du 13/12/2026) : sacs de frappe, bannières, trophées,
// vieux tapis, pierres de force, mannequin, cercle de lutte de plage. Formes simples, peintes par sommets, sans texte
// ni logo ; tous les objets d'une île sont réunis en une seule pièce (un seul appel de dessin, aucune lumière).
// Où ils sont : src/moteur/monde.ts (avecObjetsDeLutte) ; chiffres : REGLES.monde.objetsLutte.
import * as THREE from 'three';
import { Lot, boite, boule, cyl, dur } from './peint';
import { REGLES } from '../moteur/config';
import type { Decor, ObjetLutte } from '../moteur/monde';

const BOIS: [number, number] = [0x5e3d22, 0x8a5f38], FER = 0x3a3d44, OR: [number, number] = [0xb07d26, 0xf3cf68];
const pierre = (r: number) => new THREE.DodecahedronGeometry(r, 0);

// Chaque objet est dessiné autour de (0, 0), posé sur le sol (y = 0), sa face vers +z.
const DESSINS: Record<ObjetLutte, (L: Lot, c: [number, number]) => void> = {
  sac(L) { // la potence de bois et le sac de cuir rouge, cerclé de deux bandes sombres
    L.mettre(dur(2.2, 0.18, 0.32), 0, 0.09, 0, BOIS).mettre(dur(0.32, 0.18, 1.6), -0.9, 0.09, 0, BOIS);
    L.mettre(cyl(0.13, 0.15, 3.9, 8), -0.9, 1.95, 0, BOIS, { ombre: 0.6 });
    L.mettre(dur(1.45, 0.17, 0.17), -0.25, 3.78, 0, BOIS).mettre(dur(0.12, 0.9, 0.12), -0.62, 3.42, 0, BOIS, { rz: -0.75 });
    L.mettre(cyl(0.03, 0.03, 0.55, 4), 0.3, 3.45, 0, FER);
    L.mettre(cyl(0.42, 0.42, 1.6, 12), 0.3, 2.35, 0, [0x8f2a22, 0xc4473a]);
    L.mettre(boule(0.42), 0.3, 3.15, 0, 0xc4473a, { sy: 0.3 }).mettre(boule(0.42), 0.3, 1.55, 0, 0x8f2a22, { sy: 0.3 });
    for (const y of [1.85, 2.85]) L.mettre(cyl(0.435, 0.435, 0.09, 12), 0.3, y, 0, 0x2a2a30);
  },
  banniere(L, [a, b]) { // deux mâts, une barre, une toile à trois bandes et des pointes en bas
    for (const x of [-1.55, 1.55]) { L.mettre(cyl(0.08, 0.1, 4.4, 7), x, 2.2, 0, BOIS, { ombre: 0.6 }); L.mettre(boule(0.15), x, 4.48, 0, OR[1]); }
    L.mettre(cyl(0.05, 0.05, 3.2, 6), 0, 4.15, 0, BOIS, { rz: Math.PI / 2 });
    L.mettre(dur(2.8, 0.55, 0.05), 0, 3.82, 0, a).mettre(dur(2.8, 0.8, 0.05), 0, 3.15, 0, b).mettre(dur(2.8, 0.4, 0.05), 0, 2.55, 0, a);
    L.mettre(dur(1.2, 0.12, 0.07), -0.42, 3.15, 0, a, { rz: -0.5 }).mettre(dur(1.2, 0.12, 0.07), 0.42, 3.15, 0, a, { rz: 0.5 }); // un chevron
    for (let i = 0; i < 5; i++) L.mettre(new THREE.ConeGeometry(0.2, 0.38, 3), -1.12 + i * 0.56, 2.17, 0, a, { rx: Math.PI });
  },
  trophee(L) { // un socle de pierre à deux marches et une grande coupe dorée à deux anses
    L.mettre(boite(1.6, 1.05, 1.6, 0.06), 0, 0.52, 0, [0x857f76, 0xb3ada2], { ombre: 0.5 }).mettre(boite(1.15, 0.28, 1.15, 0.05), 0, 1.19, 0, 0xc2bcb0);
    const profil = [[0.46, 0], [0.46, 0.12], [0.16, 0.22], [0.11, 0.62], [0.2, 0.78], [0.5, 0.92], [0.66, 1.3], [0.7, 1.72], [0.62, 1.74], [0.56, 1.36]].map(([r, y]) => new THREE.Vector2(r, y));
    L.mettre(new THREE.LatheGeometry(profil, 14), 0, 1.33, 0, OR);
    for (const s of [-1, 1]) L.mettre(new THREE.TorusGeometry(0.3, 0.055, 6, 10, Math.PI), s * 0.68, 2.85, 0, OR[1], { rz: -s * Math.PI / 2 });
  },
  tapis(L) { // un vieux tapis passé (bleu délavé, cercle orange pâli, taches d'usure) et un autre roulé derrière
    // Mince (dessus à 4 cm) : les pieds ne s'y enfoncent pas et les traces du guidage (à 6 cm) passent dessus.
    L.mettre(cyl(2.3, 2.3, 0.024, 28), 0, 0.012, 0, 0x3d5886).mettre(cyl(1.78, 1.78, 0.028, 28), 0, 0.014, 0, 0xc08a52).mettre(cyl(1.5, 1.5, 0.032, 28), 0, 0.016, 0, 0x45618f);
    L.mettre(cyl(0.26, 0.26, 0.036, 14), 0, 0.018, 0, 0xd9d2c0);
    for (const [x, z, r] of [[0.7, 0.5, 0.5], [-0.9, -0.3, 0.38], [0.2, -1.1, 0.3]]) L.mettre(cyl(r, r, 0.037, 10), x, 0.0185, z, 0x5d76a0, { sz: 0.7 });
    const R = REGLES.monde.objetsLutte.modeles.tapis.rouleau; // le rouleau arrête le joueur (src/moteur/monde.ts)
    L.mettre(cyl(R.r, R.r, R.long, 14), 0, R.r, -R.recul, [0x2f4a78, 0x4a6a9c], { rz: Math.PI / 2 });
    for (const x of [-1, 1]) L.mettre(cyl(R.r + 0.01, R.r + 0.01, 0.06, 14), x * (R.long / 2 + 0.01), R.r, -R.recul, 0xb07a44, { rz: Math.PI / 2 });
  },
  pierres(L) { // trois pierres de force, de la plus petite à la plus grosse
    for (const [x, r] of [[-1.25, 0.42], [-0.15, 0.58], [1.2, 0.78]]) L.mettre(pierre(r), x, r * 0.68, 0, [0x66625c, 0xa29d94], { sy: 0.8, ry: x });
  },
  mannequin(L) { // un mannequin de toile sur son pied : buste, tête, bras courts
    L.mettre(dur(1.4, 0.16, 0.26), 0, 0.08, 0, BOIS).mettre(dur(0.26, 0.16, 1.4), 0, 0.08, 0, BOIS);
    L.mettre(cyl(0.08, 0.08, 1.3, 6), 0, 0.75, 0, FER);
    L.mettre(cyl(0.38, 0.44, 1.25, 12), 0, 1.95, 0, [0x7d5f3f, 0xa98458]).mettre(boule(0.44), 0, 2.58, 0, 0xa98458, { sy: 0.45 });
    L.mettre(boule(0.3), 0, 2.92, 0, 0xb08c60);
    for (const s of [-1, 1]) L.mettre(cyl(0.15, 0.13, 0.85, 8), s * 0.55, 2.2, 0, 0x9a7650, { rz: s * 0.55 });
  },
  cercle(L) { // un cercle de lutte de plage : huit piquets et une corde
    const R = 2.8;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; L.mettre(cyl(0.08, 0.09, 0.95, 6), Math.sin(a) * R, 0.47, Math.cos(a) * R, BOIS); }
    L.mettre(new THREE.TorusGeometry(R, 0.05, 4, 40), 0, 0.78, 0, 0xc9a66b, { rx: Math.PI / 2 });
  },
};

/** Les objets de lutte d'une île, réunis en une pièce. `sol` : la hauteur du sol en un point. */
export function dessinerObjetsLutte(objets: readonly Decor[], lieu: string, sol: (x: number, z: number) => number): THREE.Mesh | null {
  const liste = objets.filter((o) => o.type === 'lutte' && o.objet);
  if (!liste.length) return null;
  const L = new Lot(), couleurs = REGLES.monde.objetsLutte.couleurs[lieu] ?? [0x17396f, 0xe8b64c];
  for (const o of liste) {
    L.placer(o.x, o.z, (-2 * (o.angle ?? 0)) / Math.PI, sol(o.x, o.z)); // `placer` tourne par quarts de tour
    DESSINS[o.objet!](L, couleurs);
  }
  const piece = L.finir().decor;
  if (piece) (piece.material as THREE.Material).userData.peint = true; // pas de taches de peinture des grands sols (src/monde/style.ts)
  return piece;
}
