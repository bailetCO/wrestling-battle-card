// Le Nexus WBC (Corentin, 16/12/2026) : le monde virtuel de la porte Online du Hall, où chaque mode de combat a son
// stand. Règles sans affichage ; chiffres et textes : REGLES.hall.online.nexus. Style : GUIDE-DE-STYLE § 9.
// - Un stand montre sa fiche (aperçu), puis le joueur choisit son mode : Classé, Entre amis, Ordinateur…
// - Un mode sans adresse (`ecran: null`) est « Bientôt » : il est grisé et n'ouvre jamais un écran vide.
import { REGLES } from './config';
import { hallVide, type EtatHall } from './hall';

const N = REGLES.hall.online.nexus;
export type StandNexus = (typeof N.stands)[number];
export type ModeNexus = StandNexus['modes'][number];

/** Le Nexus remplace-t-il la fenêtre des tuiles derrière la porte Online ? */
export const nexusActif = (): boolean => N.actif;
export const STANDS_NEXUS: readonly StandNexus[] = N.stands;
export const estStandNexus = (id: string): boolean => N.stands.some((s) => s.id === id);
export const standNexus = (id: string): StandNexus | undefined => N.stands.find((s) => s.id === id);

/** Les écrans qu'un mode peut lancer par leur nom (`lance`) : le duel éclair en ligne, la lutte de plage, Malik, le Tapis Libre. */
/** Un stand qui propose plus de `MODES_VISIBLES + 1` modes les montre dans un menu glissant : on en voit `MODES_VISIBLES`, on glisse
 *  sur le côté pour les autres (Corentin, 18/12/2026). Jusqu'à trois modes, ils tiennent côte à côte. */
export const MODES_VISIBLES = 2;
export const modesGlissants = (nombre: number): boolean => nombre > MODES_VISIBLES + 1;
export const LANCEMENTS = ['duelEclair', 'duelPlage', 'duelMalik', 'tapisLibre'] as const;
export type Lancement = (typeof LANCEMENTS)[number];
/**
 * Un mode est prêt quand il a un écran à ouvrir (une adresse, ou un écran lancé par son nom). Un mode réservé (`reserve`) ne
 * l'est que pour l'administrateur et l'aperçu d'essai (`admin`) : pour les autres, il reste « Bientôt ».
 */
export const modePret = (m: ModeNexus, admin = false): boolean =>
  (!m.reserve || admin) && ((typeof m.ecran === 'string' && m.ecran.startsWith('#') && m.ecran.length > 1) || (!!m.lance && (LANCEMENTS as readonly string[]).includes(m.lance)));

/** Les modes d'un stand, chacun avec son état : prêt, ou « Bientôt ». */
export function modesDuStand(id: string, admin = false): { mode: ModeNexus; pret: boolean }[] {
  return (standNexus(id)?.modes ?? []).map((mode) => ({ mode, pret: modePret(mode, admin) }));
}

/** Le mode choisi à l'ouverture de la fiche : le premier prêt, sinon le premier (tout est « Bientôt »). */
export function modeDeDepart(id: string, admin = false): string | null {
  const m = modesDuStand(id, admin);
  return (m.find((x) => x.pret) ?? m[0])?.mode.id ?? null;
}

/** Le stand a-t-il au moins un mode prêt ? Sinon toute sa fiche est « Bientôt ». */
export const standOuvert = (id: string, admin = false): boolean => modesDuStand(id, admin).some((m) => m.pret);

/**
 * Ce que lance « Entrer » : l'écran du mode et s'il faut chercher tout de suite un adversaire (le classé), ou l'écran lancé
 * par son nom (`lance`, avec sa précision `arg`). null : stand ou mode inconnu, ou mode « Bientôt » : rien ne s'ouvre.
 */
export function lancementNexus(standId: string, modeId: string, admin = false): { ecran: string; direct: boolean; titre: string; lance?: Lancement; arg?: string } | null {
  const s = standNexus(standId), m = s?.modes.find((x) => x.id === modeId);
  if (!s || !m || !modePret(m, admin)) return null;
  if (m.lance) return { ecran: '', direct: false, titre: s.nom, lance: m.lance, ...(m.arg ? { arg: m.arg } : {}) };
  return { ecran: m.ecran as string, direct: m.direct, titre: s.nom };
}

// ---------- Le départ vers le Nexus (Corentin, 17/12/2026) : billet, tampon « Online », téléportation ----------
const B = N.billet;
/** Le billet du Nexus : tout ce que le jeu écrit dessus. */
export function billetNexus(coach: string): { vol: string; depart: string; nomDepart: string; arrivee: string; nomArrivee: string; coach: string; porte: string; siege: string; mode: string; talon: string } {
  return { vol: B.vol, depart: B.depart, nomDepart: B.nomDepart, arrivee: B.arrivee, nomArrivee: B.nomArrivee, coach: coach || 'Coach', porte: B.porte, siege: B.siege, mode: B.mode, talon: `${B.arrivee} · ${B.vol.replace(/\D/g, '')}` };
}
/**
 * Partir vers le Nexus : le tampon « Online » se pose au premier départ, daté du jour. Il est rangé à part des six
 * guichets : il ne compte pas comme un embarquement d'aventure (le joueur n'est pas « parti » à SBH).
 */
export function embarquerNexus(hall: EtatHall | undefined, jour: string): { hall: EtatHall; pose: boolean } {
  const h = hall ?? hallVide(), id = N.tampon.id;
  if (h.tampons[id]) return { hall: h, pose: false };
  return { hall: { ...h, tampons: { ...h.tampons, [id]: jour } }, pose: true };
}
/** Le jour du tampon « Online » (null : jamais parti vers le Nexus). */
export const tamponNexus = (hall: EtatHall | undefined): string | null => hall?.tampons[N.tampon.id] ?? null;

// ---------- Les Terrasses (Corentin, 17/12/2026) : où se trouve chaque élément, et à quelle hauteur ----------
export type Cote = 'nord' | 'sud' | 'est' | 'ouest';
/**
 * Un point de l'anneau : `angle` en degrés (0 = le nord, 90 = l'est), `rayon` en mètres depuis le socle. `cote` : le
 * côté de l'élément qui regarde le socle (sa porte), arrondi au plus proche des quatre (les éléments restent droits).
 */
export function placeSurAnneau(angle: number, rayon: number): { x: number; z: number; cote: Cote } {
  const a = (angle * Math.PI) / 180, x = Math.round(Math.sin(a) * rayon * 100) / 100, z = Math.round(-Math.cos(a) * rayon * 100) / 100;
  return { x, z, cote: coteVersSocle(x, z) };
}
/** Le côté d'un élément placé en (x, z) qui regarde le socle (au centre). */
export const coteVersSocle = (x: number, z: number): Cote => (Math.abs(x) > Math.abs(z) ? (x < 0 ? 'est' : 'ouest') : z < 0 ? 'sud' : 'nord');

const G = N.etages;
/** La hauteur du sol du Nexus en (x, z), en mètres : place, terrasse, arène, village, extérieur, gradins, escaliers. */
export function hauteurNexus(x: number, z: number): number {
  const Bv = N.secrets.belvedere;
  if (Math.abs(x - Bv.x) <= Bv.l / 2 && Math.abs(z - Bv.z) <= Bv.p / 2) return Bv.haut; // le Belvédère, en haut des gradins
  for (const e of [...G.escaliers, Bv.escalier]) { // un escalier : la hauteur monte d'un bout à l'autre
    const [ax, az] = e.de, [bx, bz] = e.a, lx = bx - ax, lz = bz - az, l2 = lx * lx + lz * lz;
    const t = ((x - ax) * lx + (z - az) * lz) / l2, ecart = Math.abs((x - ax) * lz - (z - az) * lx) / Math.sqrt(l2);
    if (t >= 0 && t <= 1 && ecart <= e.large / 2) return e.h0 + (e.h1 - e.h0) * t;
  }
  const A = G.arene, V = G.village, T = G.terrasse, R = G.gradins, L = G.route;
  if (x >= A.x0 && x <= A.x1 && z >= A.z0 && z <= A.z1) return A.haut;
  if (Math.abs(x) <= L.large / 2 && z < A.z0 && z >= L.fin) return A.haut; // la route de lumière, au-dessus des gradins
  if (x >= V.x0 && x <= V.x1 && z >= V.z0 && z <= V.z1) return 0;
  const r = Math.hypot(x, z);
  if (r < T.de) return 0;
  if (r <= T.a) return T.haut;
  if (r < R.de) return 0;
  return Math.min(R.marches, Math.floor((r - R.de) / R.marche) + 1) * R.monte;
}
/**
 * Un pas dans le Nexus : on ne monte pas plus haut que `seuil` d'un coup (un mur de terrasse se contourne par
 * l'escalier) ; on peut descendre, même de haut. Le long d'un mur, on glisse (on garde le mouvement possible).
 */
export function pasNexus(avant: { x: number; z: number }, apres: { x: number; z: number }): { x: number; z: number } {
  const h0 = hauteurNexus(avant.x, avant.z), ok = (x: number, z: number) => hauteurNexus(x, z) - h0 <= G.seuil;
  if (ok(apres.x, apres.z)) return apres;
  if (ok(apres.x, avant.z)) return { x: apres.x, z: avant.z };
  if (ok(avant.x, apres.z)) return { x: avant.x, z: apres.z };
  return { x: avant.x, z: avant.z };
}
/** Le bord du Nexus : un cercle (en points) au sommet des gradins, avec la route de lumière qui part vers le nord. */
export function contourNexus(n = 72): [number, number][] {
  const r = G.bord, l = G.route.large / 2, d = Math.asin(l / r), debut = (3 * Math.PI) / 2 + d, fin = debut + Math.PI * 2 - 2 * d;
  const arrondi = (v: number) => Math.round(v * 100) / 100;
  const cercle = Array.from({ length: n + 1 }, (_, i) => { const a = debut + ((fin - debut) * i) / n; return [arrondi(Math.cos(a) * r), arrondi(Math.sin(a) * r)] as [number, number]; });
  return [...cercle, [-l, G.route.fin], [l, G.route.fin]];
}

/**
 * Le parcours d'un chemin, du socle jusque devant un lieu : il passe par les escaliers (le plus proche pour monter
 * sur la terrasse ; l'escalier nord puis celui de l'arène ; l'escalier sud puis celui du village).
 */
export function parcoursNexus(vers: { x: number; z: number }): [number, number][] {
  // `monter` : les escaliers de la place vers la terrasse (pas ceux du pourtour extérieur).
  const E = G.escaliers, d = (p: readonly [number, number]) => Math.hypot(p[0] - vers.x, p[1] - vers.z);
  const monter = E.filter((e) => e.h0 === 0 && e.h1 === G.terrasse.haut && Math.hypot(e.de[0], e.de[1]) < G.terrasse.de), arene = E.filter((e) => e.h1 === G.arene.haut), village = E.filter((e) => e.h1 === 0);
  const h = hauteurNexus(vers.x, vers.z), A = G.arene, V = G.village, fin: [number, number] = [vers.x, vers.z];
  const par = (e: (typeof E)[number]): [number, number][] => [[e.de[0], e.de[1]], [e.a[0], e.a[1]]];
  const proche = <T extends (typeof E)[number]>(l: T[], cible: (e: T) => readonly [number, number]) => l.reduce((m, e) => (d(cible(e)) < d(cible(m)) ? e : m));
  if (vers.x >= A.x0 && vers.x <= A.x1 && vers.z >= A.z0 && vers.z <= A.z1) { // l'arène
    const nord = monter.reduce((m, e) => (e.a[1] < m.a[1] ? e : m)), e2 = proche(arene, (e) => e.a);
    return [[0, 0], ...par(nord), ...par(e2), fin];
  }
  if (vers.x >= V.x0 && vers.x <= V.x1 && vers.z >= V.z0 && vers.z <= V.z1) { // le village
    const sud = monter.reduce((m, e) => (e.a[1] > m.a[1] ? e : m));
    return [[0, 0], ...par(sud), ...par(village[0]), fin];
  }
  if (h === G.terrasse.haut) return [[0, 0], ...par(proche(monter, (e) => e.a)), fin]; // la terrasse
  return [[0, 0], fin]; // la place
}

/** Un élément de la place : sa place, sa taille (tournée selon son côté), son genre et le motif de son chemin. */
export interface PlaceNexus { id: string; nom: string; genre: 'stand' | 'vedette' | 'socle' | 'batiment' | 'porte'; x: number; z: number; y: number; l: number; p: number; h: number; cote: Cote; chemin: string }
const taille = (t: { l: number; p: number; h: number }, cote: Cote) => (cote === 'est' || cote === 'ouest' ? { l: t.p, p: t.l, h: t.h } : { l: t.l, p: t.p, h: t.h });
/** Tous les éléments : stands (et emplacements réservés), petits bâtiments, porte du Hall. */
export function placesNexus(): PlaceNexus[] {
  const out: PlaceNexus[] = [];
  for (const s of N.stands) {
    const genre = s.vedette ? 'vedette' : s.petit ? 'socle' : 'stand', t = s.vedette ? N.vedette : s.petit ? { l: 3, p: 3, h: 1.6 } : N.stand, cote = coteVersSocle(s.x, s.z);
    out.push({ id: s.id, nom: s.nom, genre, x: s.x, z: s.z, y: hauteurNexus(s.x, s.z), ...taille(t, cote), cote, chemin: s.chemin });
  }
  for (const b of N.batiments) {
    const cote = coteVersSocle(b.x, b.z);
    out.push({ id: b.id, nom: b.nom, genre: 'batiment', x: b.x, z: b.z, y: hauteurNexus(b.x, b.z), ...taille(N.batiment, cote), cote, chemin: b.chemin });
  }
  const S = N.sortie;
  out.push({ id: S.id, nom: S.nom, genre: 'porte', x: S.x, z: S.z, y: hauteurNexus(S.x, S.z), l: S.l, p: S.p, h: S.h, cote: coteVersSocle(S.x, S.z), chemin: S.chemin });
  return out;
}
/** L'illustration d'un stand (public/ui/nexus/), s'il en a une. */
export const imageStand = (id: string): string | null => standNexus(id)?.image ?? null;

// ---------- La lumière qui court sur les chemins (Corentin, 17/12/2026) ----------
const EC = N.chemins.eclat;
/** La distance (à plat) entre un point et un parcours (une suite de points). */
export function distanceAuParcours(pts: readonly (readonly [number, number])[], x: number, z: number): number {
  let m = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], lx = bx - ax, lz = bz - az, l2 = lx * lx + lz * lz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * lx + (z - az) * lz) / l2));
    m = Math.min(m, Math.hypot(x - (ax + lx * t), z - (az + lz * t)));
  }
  return m;
}
/** Le joueur (x, z, à la hauteur y) est-il sur ce chemin ou tout près ? Un chemin sur un autre étage ne s'allume pas. */
export function cheminAllume(pts: readonly (readonly [number, number])[], x: number, z: number, y: number): boolean {
  if (distanceAuParcours(pts, x, z) > EC.distance) return false;
  // le point du chemin le plus proche doit être à peu près à la même hauteur que le joueur
  let best = Infinity, h = 0;
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k <= 20; k++) {
    const t = k / 20, px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pz = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, d = Math.hypot(px - x, pz - z);
    if (d < best) { best = d; h = hauteurNexus(px, pz); }
  }
  return Math.abs(h - y) <= EC.hauteur;
}
/**
 * Où sont les éclats blancs qui filent sur un chemin allumé, à l'instant `t` (en secondes) : leurs distances depuis le
 * socle, le long du parcours (`longueur` m). Ils partent du socle, espacés de `ecart` m, et avancent vers la destination.
 */
export function eclatsChemin(longueur: number, t: number): number[] {
  const debut = (t * EC.vitesse) % EC.ecart, out: number[] = [];
  for (let d = debut; d <= longueur; d += EC.ecart) out.push(d);
  return out;
}
