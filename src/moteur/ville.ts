// Une ville du monde ouvert (Corentin, 10/12/2026) : la carte « USA » du hall, New York. Règles sans affichage ;
// tous les chiffres sont dans REGLES.monde.newYork.
// Une ville n'est pas une île : c'est une grande carte quadrillée d'avenues (nord-sud) et de rues (est-ouest).
// - Entre les rues : des pâtés de maisons. Le joueur marche sur la chaussée et sur les trottoirs ; les immeubles
//   l'arrêtent. Un « square » est un pâté de maisons sans immeuble (un petit parc).
// - Le grand parc n'a ni rue ni immeuble : des arbres, des lacs (on en fait le tour), des buttes, des allées.
// - Les bords sont fermés : l'eau tout autour (un quai, on ne descend pas dans l'eau), et au nord une autoroute
//   barrée d'un bord à l'autre. Les ponts et les tunnels sont barrés eux aussi : on ne quitte pas la ville.
import { REGLES } from './config';
import { arrondir, distanceRivage, surTerre, type Terrain } from './relief';
import { distanceSegment, type Batiment, type Decor, type Position } from './monde';

export interface Rect { x1: number; x2: number; z1: number; z2: number }
/** Un pâté de maisons, trottoirs compris. `square` : le nom du petit parc qu'il porte (alors sans immeuble). */
export interface Pate extends Rect { square?: string; arene?: string }
/** Un immeuble : son centre, sa largeur (x), sa profondeur (z), sa hauteur. `teinte` : le rang de sa couleur. */
/** `quartier` : le rang de son quartier (ses couleurs). `arene` : c'est l'arène de lutte du quartier (son identifiant). */
export interface Immeuble { x: number; z: number; l: number; p: number; h: number; teinte: number; quartier: number; nom?: string; fleche?: number; arene?: string }
export interface Lac { nom: string; x: number; z: number; r: number }
/** Un pont (côté est) ou un tunnel (côté ouest) barré : là où il quitte la rive, et de quel côté il part (1 : est). */
export interface Sortie { nom: string; x: number; z: number; cote: 1 | -1 }
export interface Ville {
  nom: string; terrain: Terrain; pates: Pate[]; immeubles: Immeuble[];
  parc: Rect & { nom: string }; lacs: Lac[]; arbres: Position[]; allees: readonly (readonly [number, number][])[];
  /** L'autoroute barrée du nord : un mur d'un bord à l'autre de la carte. */
  barriere: { x: number; z: number; l: number; p: number };
  ponts: Sortie[]; tunnels: Sortie[]; depart: Position;
  /** Les places gardées libres pour les lieux utiles (pas d'immeuble, pas d'arbre) : REGLES.monde.newYork.lieux. */
  reserves: Rect[];
  /** L'avenue en diagonale (Broadway) : son tracé, d'un carrefour à l'autre. */
  diagonale: readonly (readonly [number, number])[];
  /** Ce qui ferme chaque pont et chaque tunnel : un mur de la rive jusqu'à sa barrière de chantier (`face` : où elle est dessinée), en travers de la rue. */
  barrages: { x: number; z: number; l: number; p: number; face: number }[];
}
type Reglages = typeof REGLES.monde.newYork;

// Un nombre entre 0 et 1, toujours le même pour les mêmes rangs (la variété des immeubles et des arbres : ce n'est
// pas le hasard du jeu, rien ne se tire au sort).
const varie = (a: number, b: number, c = 0): number => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
const dans = (r: Rect, x: number, z: number, marge = 0): boolean => x >= r.x1 - marge && x <= r.x2 + marge && z >= r.z1 - marge && z <= r.z2 + marge;

/** La distance d'un point à un tracé (une suite de segments). */
export const distanceTrace = (x: number, z: number, trace: readonly (readonly [number, number])[]): number =>
  Math.min(...trace.slice(1).map((b, i) => distanceSegment(x, z, trace[i], b)));
/** La distance d'un tracé à un rectangle (0 : il le traverse). */
function distanceTraceRect(trace: readonly (readonly [number, number])[], r: Rect): number {
  let m = Infinity;
  trace.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = trace[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5));
    for (let k = 0; k <= n; k++) {
      const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n;
      m = Math.min(m, Math.hypot(Math.max(r.x1 - x, 0, x - r.x2), Math.max(r.z1 - z, 0, z - r.z2)));
    }
  });
  return m;
}

/** La terre à la hauteur `z` : de quel x à quel x (null : que de l'eau). */
export function largeurTerre(contour: Terrain['contour'], z: number): [number, number] | null {
  const xs: number[] = [];
  for (let i = 0, j = contour.length - 1; i < contour.length; j = i++) {
    const [ax, az] = contour[j], [bx, bz] = contour[i];
    if ((az > z) !== (bz > z)) xs.push(ax + ((z - az) / (bz - az)) * (bx - ax));
  }
  return xs.length < 2 ? null : [Math.min(...xs), Math.max(...xs)];
}

/** La surface d'un contour, en m² (pour comparer la taille de la ville à celle de l'archipel). */
export function aireContour(contour: Terrain['contour']): number {
  let a = 0;
  for (let i = 0, j = contour.length - 1; i < contour.length; j = i++) a += contour[j][0] * contour[i][1] - contour[i][0] * contour[j][1];
  return Math.abs(a) / 2;
}

/** Les rues (z) de la ville, du nord au sud. */
export const ruesDe = (V: Reglages = REGLES.monde.newYork): number[] => Array.from({ length: Math.round((V.rues.a - V.rues.de) / V.rues.pas) + 1 }, (_, i) => V.rues.de + i * V.rues.pas);

/** La ville construite d'après ses réglages : toujours la même. */
export function construireVille(V: Reglages = REGLES.monde.newYork): Ville {
  const P = V.parc, demi = V.largeurRue / 2;
  const terrain: Terrain = {
    contour: arrondir(V.contour), trace: V.contour, quai: V.bordQuai,
    reliefs: P.buttes.map((b) => ({ type: 'colline' as const, nom: b.nom, x: b.x, z: b.z, rx: b.rx, rz: b.rz })),
  };
  const parc = { nom: P.nom, x1: P.x1 + demi, x2: P.x2 - demi, z1: P.z1 + demi, z2: P.z2 - demi };
  // Les colonnes entre deux avenues, plus une de chaque côté jusqu'à l'eau ; les rangées entre deux rues.
  const av = [...V.avenues].sort((a, b) => a - b), rues = ruesDe(V);
  const colonnes: [number, number][] = [[-Infinity, av[0] - demi], ...av.slice(1).map((a, i): [number, number] => [av[i] + demi, a - demi]), [av[av.length - 1] + demi, Infinity]];
  const pates: Pate[] = [], immeubles: Immeuble[] = [];
  // Les places gardées pour les lieux utiles et pour l'héliport : aucun immeuble, aucun arbre.
  const garde = (cx: number, cz: number, [l, p]: readonly [number, number]): Rect => ({ x1: cx - l / 2, x2: cx + l / 2, z1: cz - p / 2, z2: cz + p / 2 });
  const reserves: Rect[] = [
    ...V.lieux.filter((e) => e.libre).map((e) => garde(e.centre?.[0] ?? e.x, e.centre?.[1] ?? e.z, e.libre!)),
    garde(V.heliport.helico.x, V.heliport.helico.z, V.heliport.libre),
    garde(REGLES.tour.place.x, REGLES.tour.place.z, REGLES.tour.place.libre as [number, number]),
  ];
  const reserve = (r: Rect) => reserves.some((g) => r.x1 < g.x2 - 0.2 && r.x2 > g.x1 + 0.2 && r.z1 < g.z2 - 0.2 && r.z2 > g.z1 + 0.2);
  rues.slice(1).forEach((rue, j) => {
    const z1 = rues[j] + demi, z2 = rue - demi;
    // La terre disponible le long de la rangée, à `quai` de l'eau.
    const bords = [z1, (z1 + z2) / 2, z2].map((z) => largeurTerre(terrain.contour, z));
    if (bords.some((b) => !b)) return;
    const gauche = Math.max(...bords.map((b) => b![0])) + V.quai, droite = Math.min(...bords.map((b) => b![1])) - V.quai;
    colonnes.forEach(([c1, c2], i) => {
      const x1 = Math.max(c1, gauche), x2 = Math.min(c2, droite);
      if (x2 - x1 < V.largeurMin) return;
      if (x1 >= P.x1 && x2 <= P.x2 && z1 >= P.z1 && z2 <= P.z2) return; // le grand parc : ni rue ni immeuble
      const pate: Pate = { x1, x2, z1, z2 };
      const square = V.squares.find((s) => dans(pate, s.x, s.z));
      if (square) { pates.push({ ...pate, square: square.nom }); return; }
      const rang = V.quartiers.findIndex((k) => (z1 + z2) / 2 < k.jusqua), quartier = rang < 0 ? V.quartiers.length - 1 : rang;
      // L'arène du quartier : seule au milieu de son pâté de maisons.
      const arene = V.quartiers.map((k) => k.arene).find((a) => dans(pate, a.x, a.z));
      if (arene) {
        pates.push({ ...pate, arene: arene.id });
        immeubles.push({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, l: Math.min(V.arene.l, x2 - x1 - 2 * V.trottoir), p: Math.min(V.arene.p, z2 - z1 - 2 * V.trottoir), h: V.arene.h, teinte: 0, quartier, nom: arene.nom, arene: arene.id });
        return;
      }
      pates.push(pate);
      // Un gratte-ciel célèbre : seul sur son pâté (son parvis), à sa place, derrière le trottoir.
      const celebre = V.gratteCiels.find((g) => dans(pate, g.x, g.z));
      if (celebre) {
        const c = (celebre as { cote?: number }).cote ?? V.parvis, m = V.trottoir + c / 2;
        const borne = (v: number, a: number, b: number) => (b - a < 2 * m ? (a + b) / 2 : Math.min(b - m, Math.max(a + m, v)));
        immeubles.push({ x: borne(celebre.x, x1, x2), z: borne(celebre.z, z1, z2), l: c, p: c, h: celebre.h, teinte: 0, quartier, nom: celebre.nom, fleche: celebre.fleche });
        return;
      }
      // Ses immeubles, côte à côte, derrière le trottoir.
      const l = x2 - x1 - 2 * V.trottoir, p = z2 - z1 - 2 * V.trottoir, n = Math.max(1, Math.round(l / V.lot));
      const q = V.quartiers.find((k) => (z1 + z2) / 2 < k.jusqua) ?? V.quartiers[V.quartiers.length - 1];
      for (let k = 0; k < n; k++) {
        const x = x1 + V.trottoir + (k + 0.5) * (l / n), z = (z1 + z2) / 2;
        // Broadway passe par ici : pas d'immeuble sur son tracé (il reste une petite place).
        const sol: Rect = { x1: x - l / n / 2, x2: x + l / n / 2, z1: z - p / 2, z2: z + p / 2 };
        if (distanceTraceRect(V.broadway.trace, sol) < V.broadway.libre || reserve(sol)) continue;
        // La ligne d'horizon : haut au milieu de l'île et face au parc, bas vers les quais.
        const H = V.horizon, facePark = z > P.z1 && z < P.z2 && Math.abs(x - (P.x1 + P.x2) / 2) < H.pres ? H.parc : 0;
        const t = Math.max(0, Math.min(1, 1 - Math.min(1, Math.abs(x - H.milieu) / H.demi) * H.bord + facePark)) * (1 - H.hasard) + varie(i, j, k) * H.hasard;
        immeubles.push({ x, z, l: l / n, p, h: Math.round((q.min + (q.max - q.min) * t) * 2) / 2, teinte: Math.floor(varie(j, i, k + 7) * 6), quartier });
      }
    });
  });
  // Les arbres : ceux du grand parc (ni dans un lac, ni sur une allée), et quatre par square.
  const arbres: Position[] = [];
  let k = 0;
  for (let gx = parc.x1 + 2; gx <= parc.x2 - 2; gx += P.pasArbres) for (let gz = parc.z1 + 2; gz <= parc.z2 - 2; gz += P.pasArbres) {
    k++;
    const x = Math.min(parc.x2 - 1.5, Math.max(parc.x1 + 1.5, gx + (varie(k, 1) - 0.5) * 3)), z = Math.min(parc.z2 - 1.5, Math.max(parc.z1 + 1.5, gz + (varie(k, 2) - 0.5) * 3));
    if (P.lacs.some((l) => Math.hypot(x - l.x, z - l.z) < l.r + 2)) continue;
    if (P.allees.some((c) => c.some((a, i) => i > 0 && distanceSegment(x, z, c[i - 1], a) < P.libreAllee))) continue;
    if (varie(k, 3) < 0.15) continue; // des clairières
    arbres.push({ x, z });
  }
  for (const s of pates.filter((q) => q.square)) for (const kx of [0.25, 0.75]) for (const kz of [0.25, 0.75]) {
    const x = s.x1 + (s.x2 - s.x1) * kx, z = s.z1 + (s.z2 - s.z1) * kz;
    if (distanceTrace(x, z, V.broadway.trace) > demi + 1.5 && !reserve({ x1: x - 2, x2: x + 2, z1: z - 2, z2: z + 2 })) arbres.push({ x, z }); // pas d'arbre au milieu de Broadway, ni sur un lieu utile
  }
  const rive = (z: number, cote: 1 | -1) => { const t = largeurTerre(terrain.contour, z)!; return cote === 1 ? t[1] : t[0]; };
  const xs = terrain.contour.map(([x]) => x), milieu = (Math.min(...xs) + Math.max(...xs)) / 2;
  const ponts = V.ponts.map((p) => ({ nom: p.nom, z: p.z, x: rive(p.z, 1), cote: 1 as const })), tunnels = V.tunnels.map((p) => ({ nom: p.nom, z: p.z, x: rive(p.z, -1), cote: -1 as const }));
  return {
    nom: V.nom, terrain, pates, immeubles, parc, lacs: P.lacs.map((l) => ({ ...l })), arbres, allees: P.allees,
    barriere: { x: milieu, z: V.barriere.z, l: Math.max(...xs) - Math.min(...xs) + 20, p: V.barriere.epaisseur },
    ponts, tunnels, reserves, diagonale: V.broadway.trace,
    barrages: [...ponts, ...tunnels].map((p) => {
      const recul = p.cote === 1 ? V.barrage.pont : V.barrage.tunnel, l = recul + V.barrage.epaisseur / 2;
      return { x: p.x - p.cote * l / 2, z: p.z, l, p: V.largeurRue + 2 * V.trottoir, face: p.x - p.cote * recul };
    }),
    depart: { ...V.depart },
  };
}

/** Sur quoi on marche en un point : l'eau, le quai (au bord de l'eau), le parc, un trottoir ou la chaussée. */
export function solVille(v: Ville, x: number, z: number, V: Reglages = REGLES.monde.newYork, sansDiagonale = false): 'eau' | 'quai' | 'parc' | 'trottoir' | 'chaussee' {
  if (!surTerre(v.terrain, x, z)) return 'eau';
  if (dans(v.parc, x, z)) return 'parc';
  if (!sansDiagonale && distanceTrace(x, z, v.diagonale) <= V.largeurRue / 2) return 'chaussee'; // Broadway
  const pate = v.pates.find((p) => dans(p, x, z));
  if (pate) return pate.square ? 'parc' : 'trottoir';
  return distanceRivage(v.terrain, x, z) < V.quai - 0.5 ? 'quai' : 'chaussee';
}

// Ce qui arrête le joueur, sous la forme que connaissent les collisions du monde (collisionner) : un mur par
// immeuble, et l'autoroute barrée. Ces murs ne proposent aucune interaction.
// `h` : la vraie hauteur de l'immeuble (sauter et grimper, src/moteur/saut.ts) ; les barrages sont infranchissables.
const mur = (id: string, x: number, z: number, l: number, p: number, h = 99): Batiment => ({ id, nom: '', ecran: null, x, z, l, p, h, porte: { x: 1e6, z: 1e6 } });
/** Un grand immeuble a un étage en retrait sur son toit (dès `retrait.des` m, ou s'il a un nom : un gratte-ciel connu). */
export const aRetrait = (b: Pick<Immeuble, 'h' | 'nom'>): boolean => b.h >= REGLES.monde.newYork.retrait.des || !!b.nom;
/** L'étage en retrait d'un immeuble, solide : son emprise au milieu du toit et son dessus (null : pas d'étage). La flèche
 *  d'un gratte-ciel connu, plus haute, est comptée avec lui (sa base carrée). */
export function retraitDe(b: Pick<Immeuble, 'x' | 'z' | 'l' | 'p' | 'h' | 'nom'>): { x: number; z: number; l: number; p: number; h: number } | null {
  if (!aRetrait(b)) return null;
  const R = REGLES.monde.newYork.retrait;
  return { x: b.x, z: b.z, l: b.l * R.part + 0.2, p: b.p * R.part + 0.2, h: b.h * (1 + R.haut) + R.corniche + R.chapeau };
}
/** Le petit hasard fixe des décors peints (le même que src/monde/peint.ts) : un nombre entre 0 et 1 pour une graine. */
export const bruitDecor = (g: number): number => { const s = Math.sin(g * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** La graine des décors d'une boîte d'immeuble : son centre (x, z) et la hauteur de sa base, arrondis (la même pour
 *  l'affichage, src/monde/style.ts, et pour les collisions). */
export const graineBoite = (x: number, z: number, base: number): number => Math.round((x * 7 + z * 13 + base) * 10) / 10;
/** Les objets posés sur le toit d'une boîte d'immeuble par le nouveau style (src/monde/style.ts) : le réservoir d'eau en
 *  bois, rond, et le petit cabanon. `h` : la hauteur de la boîte ; `base` : la hauteur de son pied. Coordonnées du monde. */
export function objetsDeToit(x: number, z: number, l: number, p: number, h: number, base: number): { type: 'reservoir' | 'cabanon'; x: number; z: number; l: number; p: number; haut: number }[] {
  const g = graineBoite(x, z, base), out: ReturnType<typeof objetsDeToit> = [];
  if (l > 6 && p > 6 && bruitDecor(g + 5) > 0.35) out.push({ type: 'reservoir', x: x + l * 0.27 * (bruitDecor(g + 6) > 0.5 ? 1 : -1), z: z - p * 0.27, l: 2, p: 2, haut: base + h + 4.25 });
  if (l > 5 && bruitDecor(g + 8) > 0.5) out.push({ type: 'cabanon', x: x - l * 0.2, z: z + p * 0.2, l: 1.4, p: 1, haut: base + h + 1.4 });
  return out;
}
/** Les objets des toits d'une ville (toit de l'immeuble et dessus de l'étage en retrait), solides : on ne les traverse
 *  pas (Corentin, 14/12/2026) ; le cabanon, bas, se grimpe. Seulement avec le nouveau style, qui les dessine. */
export function objetsToitsVille(v: Ville): Batiment[] {
  const R = REGLES.monde.newYork.retrait;
  return v.immeubles.flatMap((b, i) => {
    if (b.arene) return [];
    const boites = [{ x: b.x, z: b.z, l: b.l, p: b.p, h: b.h, base: 0 }, ...(aRetrait(b) ? [{ x: b.x, z: b.z, l: b.l * R.part, p: b.p * R.part, h: b.h * R.haut, base: b.h + R.corniche }] : [])];
    return boites.flatMap((c, k) => objetsDeToit(c.x, c.z, c.l, c.p, c.h, c.base).map((o, j) => ({ ...mur(`ville-toit-${i}-${k}-${j}`, o.x, o.z, o.l, o.p, o.haut), ...(o.type === 'reservoir' ? { rond: true } : {}) })));
  });
}
export function solidesVille(v: Ville): Batiment[] {
  return [
    ...v.immeubles.map((b, i) => mur(`ville-immeuble-${i}`, b.x, b.z, b.l, b.p, b.h)),
    // L'étage en retrait sur le toit (Corentin, 14/12/2026) : solide, on en fait le tour sans le traverser.
    ...v.immeubles.flatMap((b, i) => { const r = retraitDe(b); return r ? [mur(`ville-retrait-${i}`, r.x, r.z, r.l, r.p, r.h)] : []; }),
    mur('ville-barriere', v.barriere.x, v.barriere.z, v.barriere.l, v.barriere.p),
    ...v.barrages.map((b, i) => mur(`ville-barrage-${i}`, b.x, b.z, b.l, b.p)),
  ];
}

/** Le décor planté d'une ville : ses arbres (feuillus) et ses lacs, que le joueur contourne. */
export function decorVille(v: Ville): Decor[] {
  const D = REGLES.monde.decor;
  return [
    ...v.lacs.map((l): Decor => ({ type: 'lac', nom: l.nom, x: l.x, z: l.z, r: l.r, taille: l.r, haut: 0 })),
    ...v.arbres.map((a, i): Decor => ({ type: 'arbre', essence: 'feuillu', x: a.x, z: a.z, r: D.rayonArbre * 0.6, taille: 1.1 + varie(i, 5) * 0.6, haut: 3.4 + varie(i, 6) * 1.4 })),
  ];
}

/**
 * La caméra en ville : la part du recul (de 0 à 1) qu'elle peut prendre derrière le joueur sans entrer dans un mur.
 * `de` : le joueur ; `vers` : là où la caméra voudrait être ; `murs` : les immeubles (rectangles droits).
 * 1 : rien ne gêne. Un mur sur le trajet : elle s'arrête `marge` mètres avant, jamais sous la part `min`.
 */
export function vueDegagee(de: Position, vers: Position, murs: readonly { x: number; z: number; l: number; p: number }[], marge: number = REGLES.monde.newYork.camera.marge, min: number = REGLES.monde.newYork.camera.min): number {
  const dx = vers.x - de.x, dz = vers.z - de.z, d = Math.hypot(dx, dz);
  if (d < 1e-6) return 1;
  let t = 1;
  for (const m of murs) {
    const g = 0.3, x1 = m.x - m.l / 2 - g, x2 = m.x + m.l / 2 + g, z1 = m.z - m.p / 2 - g, z2 = m.z + m.p / 2 + g; // un peu plus large : la caméra ne rase pas un angle
    if (de.x > x1 && de.x < x2 && de.z > z1 && de.z < z2) continue; // le joueur est dedans (jamais en jeu) : on l'ignore
    // Entrée du segment dans le rectangle (méthode des tranches).
    let a = 0, b = 1;
    if (Math.abs(dx) < 1e-9) { if (de.x <= x1 || de.x >= x2) continue; } else { const u = (x1 - de.x) / dx, w = (x2 - de.x) / dx; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); }
    if (Math.abs(dz) < 1e-9) { if (de.z <= z1 || de.z >= z2) continue; } else { const u = (z1 - de.z) / dz, w = (z2 - de.z) / dz; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); }
    if (a <= b && a < t) t = a;
  }
  return t >= 1 ? 1 : Math.max(min, t - marge / d);
}
/**
 * La hauteur de la caméra en ville : quand un immeuble l'empêche de reculer, elle monte d'autant, pour rester à la
 * même distance du joueur (elle le regarde alors d'en haut, entre les façades). `recul`, `hauteur` : sa place
 * habituelle ; `part` : la part du recul qu'elle peut prendre (vueDegagee).
 */
export function hauteurVue(recul: number, hauteur: number, part: number): number {
  const k = Math.min(1, Math.max(0, part));
  return Math.sqrt(recul * recul * (1 - k * k) + hauteur * hauteur);
}
