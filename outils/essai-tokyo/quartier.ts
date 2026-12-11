// Essai « Japon · Tokyo » (Corentin, 10/12/2026) : le plan du petit quartier d'Asakusa. Aucun code d'affichage ici.
// Tout l'essai tient dans outils/essai-tokyo/ : on le retire en supprimant ce dossier (et tests/essai-tokyo.test.ts).
// Repère : x vers l'est, z vers le sud (le nord est en haut de la mini-carte), en mètres. Fidèle au vrai quartier,
// en plus petit : la grande porte au sud, la rue commerçante qui monte au temple, la pagode à l'ouest, le petit
// sanctuaire et son torii à l'est, l'avenue, puis le parc de la rive et la rivière Sumida, avec son pont rouge.

export type Genre =
  | 'porte' | 'temple' | 'pagode' | 'torii' | 'sanctuaire' | 'boutique-a' | 'boutique-b' | 'boutique-c' | 'immeuble' | 'maison'
  | 'lanterne-pierre' | 'lanterne-papier' | 'distributeur' | 'velo' | 'poteau' | 'encens' | 'bateau' | 'cerisier' | 'pin' | 'erable' | 'banc' | 'koban';
/** Un décor posé : son genre, sa place, son angle (en quarts de tour, 0 : face au sud), et de quoi le varier. */
export interface Pose { genre: Genre; x: number; z: number; tour?: number; l?: number; p?: number; h?: number; teinte?: number }
export interface Rect { x1: number; x2: number; z1: number; z2: number }
export interface Habitant { id: string; nom: string; x: number; z: number; texte: string }

/** Tous les chiffres de l'essai (un seul endroit, comme REGLES pour le jeu). */
export const TOKYO = {
  nom: 'Tokyo · Asakusa',
  // Là où le joueur peut marcher, et son point de départ (sur le trottoir, face à la grande porte).
  limite: { x1: -29, x2: 45.5, z1: -60, z2: 50 } as Rect,
  depart: { x: 0, z: 42 },
  joueur: { rayon: 0.4, vitesse: 5.2, hauteur: 1.7 },
  // La caméra : derrière le joueur (au sud) et au-dessus. Si un bâtiment la sépare du joueur, elle passe en plongée.
  camera: { recul: 19, hauteur: 14, champ: 38, reculPaysage: 15, hauteurPaysage: 9.5, champPaysage: 44, plongee: { recul: 2.5, hauteur: 26 },
    // La caméra basse (proposition du nouveau style) : plus près du sol, elle montre le ciel et l'horizon.
    basse: { recul: 11.5, hauteur: 5.2, champ: 50, devant: 9, hautVise: 2.6 } },
  // Les sols (pour le dessin et la mini-carte).
  rue: { z: 44, largeur: 9, trottoir: 2.5 }, // la rue de la porte, d'ouest en est
  avenue: { x: 27, largeur: 8, trottoir: 2 }, // l'avenue, du sud au nord : leur croisement est le carrefour
  allee: { x: 0, largeur: 5, z1: -9, z2: 31 }, // la rue commerçante (Nakamise)
  parvis: { x1: -26, x2: 22, z1: -58, z2: -9 }, // la cour du temple
  jardin: { x1: 8, x2: 22, z1: -40, z2: -11 }, // le jardin du petit sanctuaire
  rive: { x1: 31.5, x2: 43, z1: -62, z2: 38.5 }, // le parc de la rive
  riviere: { x1: 43, x2: 120 },
  pont: { z: 44, x1: 31.5, x2: 100, largeur: 9, fin: 45.5 }, // le pont rouge ; on ne va pas plus loin que `fin`
  boutiques: { nombre: 9, pas: 4, z0: 29, x: 4.75, l: 4, p: 3.5 },
  habitants: [
    { id: 'marchande', nom: 'La marchande de douceurs', x: 2.1, z: 17, texte: 'Bienvenue dans la rue Nakamise, Coach ! Ici, on vend des douceurs et des souvenirs aux visiteurs du temple depuis des siècles. Goûte mes boulettes de riz, elles sortent du gril.' },
    { id: 'moine', nom: 'Un moine du temple', x: 3, z: -17.5, texte: 'Devant toi, le grand brûle-encens. On dit que sa fumée porte bonheur : les visiteurs la ramènent vers eux avec les mains avant de monter au temple.' },
    { id: 'pecheur', nom: 'Un promeneur de la rive', x: 40.6, z: -6, texte: 'La rivière Sumida. Au printemps, les cerisiers de la rive sont en fleurs et les bateaux à lanternes passent sous le pont rouge. Regarde, en voilà un.' },
  ] as Habitant[],
} as const;

const B = TOKYO.boutiques;
const boutiques = (): Pose[] => [...Array(B.nombre)].flatMap((_, i) => {
  const z = B.z0 - i * B.pas, g = (['boutique-a', 'boutique-b', 'boutique-c'] as const);
  return [
    { genre: g[i % 3], x: -B.x, z, tour: 3 }, // côté ouest : sa devanture regarde l'est (vers l'allée)
    { genre: g[(i + 1) % 3], x: B.x, z, tour: 1 },
  ];
});
// Les maisons et petits immeubles qui ferment le quartier (derrière les boutiques, au sud de la rue, à l'ouest).
const maisons = (): Pose[] => {
  const m: Pose[] = [];
  const rang = (x1: number, x2: number, z: number, p: number, tour: number, graine: number, bas = false) => {
    let x = x1, k = graine;
    while (x < x2 - 3) {
      const l = Math.min(x2 - x, 5 + ((k * 7) % 4)), h = bas ? 4.5 + (k % 2) * 0.8 : 5 + ((k * 5) % 3) * 2.5;
      m.push({ genre: 'maison', x: x + l / 2, z, l: l - 0.4, p, h, tour, teinte: k % 5 });
      x += l; k++;
    }
  };
  for (const z of [27, 19, 11, 3, -5]) { rang(7, 22, z, 7, 1, z + 40); rang(-26, -7, z, 7, 3, z + 9); } // derrière les boutiques
  rang(-33, 22.5, 56.5, 7, 0, 3, true); rang(31.5, 44, 56.5, 7, 0, 11, true); // au sud de la rue : des maisons basses, qui ne cachent pas le joueur
  rang(-26, -6, 35, 6.5, 2, 5); // à gauche de la grande porte
  rang(6, 12, 35, 6.5, 2, 8);
  for (const z of [33, 22, 11, 0, -11, -22, -33, -44, -55]) m.push({ genre: 'maison', x: -33.5, z, l: 7, p: 10.4, h: 7 + ((z + 60) % 3) * 3, tour: 1, teinte: (z + 60) % 5 }); // le bord ouest
  for (const x of [-22, -11, 0, 11, 22]) m.push({ genre: 'maison', x, z: -65, l: 10.4, p: 7, h: 8, tour: 0, teinte: (x + 30) % 5 }); // le bord nord
  return m;
};

/** Tous les décors du quartier. */
export function poses(): Pose[] {
  const J = TOKYO.jardin, R = TOKYO.rive;
  return [
    { genre: 'porte', x: 0, z: 35 },
    { genre: 'temple', x: 0, z: -44 },
    { genre: 'pagode', x: -17, z: -24 },
    { genre: 'encens', x: 0, z: -21 },
    { genre: 'torii', x: 15, z: -13 },
    { genre: 'sanctuaire', x: 15, z: -34 },
    { genre: 'immeuble', x: 18.5, z: 34.8, tour: 0 }, // l'immeuble d'angle du carrefour
    { genre: 'koban', x: 35, z: 35.5 }, // le petit poste de police du carrefour, côté rive
    ...boutiques(), ...maisons(),
    // Le jardin du sanctuaire.
    ...[-17, -22, -27].flatMap((z): Pose[] => [{ genre: 'lanterne-pierre', x: 12.6, z }, { genre: 'lanterne-pierre', x: 17.4, z }]),
    { genre: 'cerisier', x: 10.5, z: -15.5 }, { genre: 'cerisier', x: 20, z: -20.5 }, { genre: 'pin', x: 10.2, z: -24 }, { genre: 'pin', x: 20, z: -37 },
    { genre: 'erable', x: 19.8, z: -29 }, { genre: 'erable', x: 10.2, z: -32.5 }, { genre: 'erable', x: 10.5, z: -38.5 },
    // La cour du temple.
    { genre: 'pin', x: -9, z: -14 }, { genre: 'cerisier', x: -22, z: -40 }, { genre: 'lanterne-pierre', x: -5.5, z: -33 }, { genre: 'lanterne-pierre', x: 5.5, z: -33 },
    { genre: 'cerisier', x: -22, z: -13 },
    // La rue commerçante : une lanterne de papier entre deux boutiques sur trois.
    ...[27, 15, 3].flatMap((z): Pose[] => [{ genre: 'lanterne-papier', x: -2.75, z }, { genre: 'lanterne-papier', x: 2.75, z }]),
    // La rue et le carrefour.
    { genre: 'distributeur', x: 13.6, z: 38.8, tour: 0 }, { genre: 'distributeur', x: -8, z: 38.8, tour: 0 },
    { genre: 'velo', x: -10.5, z: 38.9, tour: 1 }, { genre: 'velo', x: -12.6, z: 38.9, tour: 1 }, { genre: 'velo', x: 22.6, z: 27, tour: 0 },
    { genre: 'poteau', x: 22.6, z: 39 }, { genre: 'poteau', x: 22.6, z: 49.6 }, { genre: 'poteau', x: 31.8, z: 49.6 }, { genre: 'poteau', x: -14, z: 49.6 }, { genre: 'poteau', x: 22.6, z: 14 }, { genre: 'poteau', x: 22.6, z: -8 },
    // Le parc de la rive : les cerisiers, les bancs.
    ...[30, 20, 10, 0, -10, -20, -30, -42, -54].map((z, i): Pose => ({ genre: i % 4 === 3 ? 'pin' : 'cerisier', x: R.x1 + 3.6, z })),
    ...[25, 5, -15, -36].map((z): Pose => ({ genre: 'banc', x: 41.4, z, tour: 1 })),
    { genre: 'lanterne-pierre', x: 33.2, z: 15 }, { genre: 'lanterne-pierre', x: 33.2, z: -25 },
    { genre: 'bateau', x: 58, z: 6 },
    { genre: 'cerisier', x: J.x1 + 6.5, z: J.z1 + 1 },
  ];
}

// Ce que chaque décor occupe au sol (largeur, profondeur), pour les collisions. 0 : on passe dessus ou dessous.
const EMPRISE: Record<Genre, [number, number]> = {
  porte: [0, 0], temple: [18, 14], pagode: [7, 7], torii: [0, 0], sanctuaire: [4.4, 3.6], 'boutique-a': [4, 3.5], 'boutique-b': [4, 3.5], 'boutique-c': [4, 3.5],
  immeuble: [7, 7], maison: [0, 0], 'lanterne-pierre': [0.8, 0.8], 'lanterne-papier': [0.3, 0.3], distributeur: [1.1, 0.8], velo: [0.6, 1.8], poteau: [0.4, 0.4],
  encens: [2.4, 2.4], bateau: [0, 0], cerisier: [0.9, 0.9], pin: [0.9, 0.9], erable: [0.7, 0.7], banc: [1.6, 0.6], koban: [4.5, 3.5],
};
const autour = (x: number, z: number, l: number, p: number): Rect => ({ x1: x - l / 2, x2: x + l / 2, z1: z - p / 2, z2: z + p / 2 });
/** La place d'un décor au sol (tourné d'un quart de tour, largeur et profondeur s'échangent). */
export function emprise(q: Pose): Rect | null {
  const [l0, p0] = q.genre === 'maison' ? [q.l ?? 6, q.p ?? 6] : EMPRISE[q.genre];
  if (!l0) return null;
  const tourne = (q.tour ?? 0) % 2 === 1 && q.genre !== 'maison';
  return autour(q.x, q.z, tourne ? p0 : l0, tourne ? l0 : p0);
}
/** Tout ce qui arrête le joueur : les décors, les piliers de la grande porte, les pieds du torii, les garde-corps. */
export function murs(): Rect[] {
  const P = TOKYO.pont, R = TOKYO.rive;
  return [
    ...poses().map(emprise).filter((r): r is Rect => !!r),
    autour(-3.9, 35, 3.2, 5), autour(3.9, 35, 3.2, 5), // la grande porte : ses deux travées fermées, le passage au milieu
    autour(12.7, -13, 0.6, 0.6), autour(17.3, -13, 0.6, 0.6), // les pieds du torii
    { x1: R.x2 - 0.1, x2: R.x2 + 0.5, z1: R.z1, z2: P.z - P.largeur / 2 }, // le garde-corps de la rive
    { x1: R.x1, x2: P.x2, z1: P.z - P.largeur / 2 - 0.5, z2: P.z - P.largeur / 2 }, // les deux garde-corps du pont
    { x1: R.x1, x2: P.x2, z1: P.z + P.largeur / 2, z2: P.z + P.largeur / 2 + 0.5 },
    ...TOKYO.habitants.map((h) => autour(h.x, h.z, 0.7, 0.7)),
  ];
}
/** Le sol sous un point (pour le dessin, la mini-carte et le bruit des pas). */
export function solEn(x: number, z: number): 'eau' | 'pont' | 'chaussee' | 'trottoir' | 'pave' | 'herbe' | 'gravier' {
  const T = TOKYO, dans = (r: { x1: number; x2: number; z1: number; z2: number }) => x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2;
  if (x > T.riviere.x1) return Math.abs(z - T.pont.z) <= T.pont.largeur / 2 ? 'pont' : 'eau';
  if (Math.abs(z - T.rue.z) <= T.rue.largeur / 2 || (Math.abs(x - T.avenue.x) <= T.avenue.largeur / 2)) return 'chaussee';
  if (dans(T.rive)) return Math.abs(x - 39.8) < 1.6 ? 'gravier' : 'herbe';
  if (dans(T.jardin)) return Math.abs(x - 15) < 1.3 ? 'pave' : 'herbe';
  if (dans(T.parvis)) return Math.abs(x) < 4 || (z > -37 && z < -9 && Math.abs(z + 13) < 2.2) ? 'pave' : 'gravier';
  if (Math.abs(x - T.allee.x) <= T.allee.largeur / 2 && z >= T.allee.z1 - 1 && z <= T.allee.z2 + 8) return 'pave';
  return 'trottoir';
}
/** Fait avancer le joueur de (dx, dz) sans traverser un mur ni sortir du quartier : il glisse le long des obstacles. */
export function avancer(p: { x: number; z: number }, dx: number, dz: number, obstacles: readonly Rect[] = MURS): { x: number; z: number } {
  const r = TOKYO.joueur.rayon, L = TOKYO.limite;
  const bloque = (x: number, z: number) => x < L.x1 || x > L.x2 || z < L.z1 || z > L.z2 || obstacles.some((m) => x > m.x1 - r && x < m.x2 + r && z > m.z1 - r && z < m.z2 + r);
  let { x, z } = p;
  if (!bloque(x + dx, z)) x += dx;
  if (!bloque(x, z + dz)) z += dz;
  return { x, z };
}
export const MURS: readonly Rect[] = murs();
/** L'habitant à qui l'on peut parler depuis ce point (à moins de 2,2 m), ou null. */
export const habitantProche = (x: number, z: number): Habitant | null => TOKYO.habitants.find((h) => Math.hypot(h.x - x, h.z - z) < 2.2) ?? null;

// La hauteur de chaque décor qui peut cacher le joueur à la caméra.
const HAUTEUR: Partial<Record<Genre, number>> = { temple: 15, pagode: 26, immeuble: 16, 'boutique-a': 4.4, 'boutique-b': 4.4, 'boutique-c': 4.4, koban: 3.7, sanctuaire: 5, cerisier: 6, pin: 5, erable: 4.5 };
/** Un volume qui cache la vue : sa place au sol, sa hauteur, et le dessous de son feuillage (on voit sous un arbre). */
export type Volume = { r: Rect; h: number; bas?: number };
const ARBRE = (g: Genre) => g === 'cerisier' || g === 'pin' || g === 'erable';
const volumes = (arbres: boolean) => poses().flatMap((q) => { const r = emprise(q), h = q.genre === 'maison' ? (q.h ?? 6) + 1.4 : HAUTEUR[q.genre]; return r && h && ARBRE(q.genre) === arbres ? [{ r: arbres ? autour(q.x, q.z, 4, 4) : r, h, bas: arbres ? 2.2 : 0 }] : []; });
/** Les arbres : ils gênent la vue (la caméra se rapproche) mais ne la font jamais passer en plongée. */
export const ARBRES: readonly Volume[] = volumes(true);
/** Les bâtiments : leur place au sol et leur hauteur. Eux seuls peuvent faire passer la caméra en plongée. */
export const BATIMENTS: readonly Volume[] = [...volumes(false), { r: autour(0, 35, 15, 9), h: 11.5 }]; // + la grande porte et son toit
/** Tout ce qui cache la vue. */
export const VOLUMES: readonly Volume[] = [...BATIMENTS, ...ARBRES];
/** La caméra voit-elle le joueur (sa tête) depuis (cx, cy, cz) ? Faux si un volume coupe la ligne de vue. */
export function vueDegagee(px: number, pz: number, cx: number, cy: number, cz: number, volumes = VOLUMES): boolean {
  const tete = TOKYO.joueur.hauteur;
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = px + (cx - px) * t, y = tete + (cy - tete) * t, z = pz + (cz - pz) * t;
    if (volumes.some((v) => y < v.h && y > (v.bas ?? 0) && x > v.r.x1 && x < v.r.x2 && z > v.r.z1 && z < v.r.z2)) return false;
  }
  return true;
}

