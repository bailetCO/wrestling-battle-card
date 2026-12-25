// Le plan d'une ville (New York ; demande de Corentin, 25/12/2026) : la mini-carte était trop petite, et le grand plan ne
// laissait distinguer ni les quartiers ni les bâtiments. Ici, la géométrie sans affichage : passer de l'écran à la ville,
// les limites du zoom, les repères à montrer, et la place des noms pour qu'ils ne se chevauchent jamais.
// Chiffres, quartiers et noms courts : REGLES.monde.newYork.plan ; dessin : src/page/ecrans/plan-ville.ts.
import { REGLES } from './config';
import type { Lieu, Position } from './monde';
import { stationsMetro } from './metro';
import { largeurTerre, type Ville } from './ville';

const P = REGLES.monde.newYork.plan;

/** Ce qu'on regarde : le point de la ville au milieu de l'écran, et `k` pixels d'écran par mètre. */
export interface VuePlan { x: number; z: number; k: number }
export interface EcranPlan { l: number; h: number }
export interface CadrePlan { x: number; z: number; l: number; p: number }
export interface PointEcran { x: number; y: number }
export type ZonePlan = (typeof P.zones)[number];

// ---------- L'écran et la ville ----------
export const versEcran = (v: VuePlan, e: EcranPlan, p: Position): PointEcran => ({ x: e.l / 2 + (p.x - v.x) * v.k, y: e.h / 2 + (p.z - v.z) * v.k });
export const versVille = (v: VuePlan, e: EcranPlan, q: PointEcran): Position => ({ x: v.x + (q.x - e.l / 2) / v.k, z: v.z + (q.y - e.h / 2) / v.k });

/** La partie de la ville montrée : toute la côte, sauf au nord où elle s'arrête un peu après l'autoroute barrée. */
export function cadreVille(ville: Pick<Ville, 'terrain' | 'barriere'>): CadrePlan {
  const xs = ville.terrain.contour.map((q) => q[0]), zs = ville.terrain.contour.map((q) => q[1]);
  const x = Math.min(...xs) - P.marge, z = Math.max(Math.min(...zs), ville.barriere.z - P.nord) - P.marge;
  return { x, z, l: Math.max(...xs) + P.marge - x, p: Math.max(...zs) + P.marge - z };
}
/** Le zoom le plus éloigné : la ville entière tient dans l'écran. Le plus proche : `zoomMax`. */
export const zoomMin = (e: EcranPlan, c: CadrePlan): number => Math.min(e.l / c.l, e.h / c.p, P.zoomMax);
/** La vue ramenée dans ses limites : ni trop près, ni trop loin, et jamais perdue au large. */
export function bornerVue(v: VuePlan, e: EcranPlan, c: CadrePlan): VuePlan {
  const k = Math.min(P.zoomMax, Math.max(zoomMin(e, c), v.k));
  const axe = (m: number, debut: number, long: number, vu: number) => (long <= vu ? debut + long / 2 : Math.min(debut + long - vu / 2, Math.max(debut + vu / 2, m)));
  return { x: axe(v.x, c.x, c.l, e.l / k), z: axe(v.z, c.z, c.p, e.h / k), k };
}
export const vueEntiere = (e: EcranPlan, c: CadrePlan): VuePlan => bornerVue({ x: 0, z: 0, k: 0 }, e, c);
export const vueCentree = (p: Position, e: EcranPlan, c: CadrePlan): VuePlan => bornerVue({ x: p.x, z: p.z, k: P.zoomMoi }, e, c);
/** Glisser le plan au doigt, de `dx`, `dy` pixels. */
export const glisserVue = (v: VuePlan, dx: number, dy: number, e: EcranPlan, c: CadrePlan): VuePlan => bornerVue({ ...v, x: v.x - dx / v.k, z: v.z - dy / v.k }, e, c);
/** Zoomer en gardant sous le doigt (ou au milieu) le même endroit de la ville. */
export function zoomerVue(v: VuePlan, facteur: number, autour: PointEcran, e: EcranPlan, c: CadrePlan): VuePlan {
  const k = Math.min(P.zoomMax, Math.max(zoomMin(e, c), v.k * facteur)), p = versVille(v, e, autour);
  return bornerVue({ x: p.x - (autour.x - e.l / 2) / k, z: p.z - (autour.y - e.h / 2) / k, k }, e, c);
}
/** Pincer : deux doigts, avant et après le geste. */
export function pincerVue(v: VuePlan, avant: readonly [PointEcran, PointEcran], apres: readonly [PointEcran, PointEcran], e: EcranPlan, c: CadrePlan): VuePlan {
  const milieu = ([a, b]: readonly [PointEcran, PointEcran]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), ecart = ([a, b]: readonly [PointEcran, PointEcran]) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  const m0 = milieu(avant), m1 = milieu(apres);
  return glisserVue(zoomerVue(v, ecart(apres) / ecart(avant), m0, e, c), m1.x - m0.x, m1.y - m0.y, e, c);
}
/** Un point trop loin, ramené sur le bord d'un rectangle, dans sa direction (la mini-carte, la mission hors de la vue). */
export function auBord(q: PointEcran, e: EcranPlan, marge: number): PointEcran & { bord: boolean } {
  const dx = q.x - e.l / 2, dy = q.y - e.h / 2, f = Math.min(1, (e.l / 2 - marge) / Math.max(1e-6, Math.abs(dx)), (e.h / 2 - marge) / Math.max(1e-6, Math.abs(dy)));
  return { x: e.l / 2 + dx * f, y: e.h / 2 + dy * f, bord: f < 1 };
}

// ---------- Les quartiers et les repères ----------
export const zoneDe = (p: Position): ZonePlan => P.zones.find((q) => p.x >= q.x1 && p.x < q.x2 && p.z >= q.z1 && p.z < q.z2) ?? P.zones[P.zones.length - 1];
export const quartierDe = (p: Position): string => zoneDe(p).nom;

export type TypeRepere = 'arene' | 'metro' | 'lieu' | 'sortie' | 'immeuble' | 'perso';
/** Un repère du plan. `rang` : son importance (0 : à faire ou mission ; 1 à 4 : de plus en plus de zoom pour le voir). */
export interface Repere extends Position { id: string; nom: string; type: TypeRepere; icone: string | null; rang: number; aFaire: boolean; mission: boolean }
export function reperesVille(lieu: Pick<Lieu, 'objets' | 'ville'>, o: { caches: ReadonlySet<string>; aFaire: ReadonlySet<string>; mission: string | null }): Repere[] {
  const ville = lieu.ville;
  if (!ville) return [];
  const connus = P.lieux as Record<string, { nom?: string; icone: string; rang: number }>, stations = new Map(stationsMetro(ville).map((s) => [s.id, s]));
  const sans = { aFaire: false, mission: false };
  const r: Repere[] = ville.immeubles.filter((b) => b.nom).map((b) => (b.arene
    ? { ...sans, id: b.arene, nom: b.nom!, x: b.x, z: b.z, type: 'arene' as const, icone: P.iconeArene, rang: 1 }
    : { ...sans, id: `immeuble-${b.nom}`, nom: b.nom!, x: b.x, z: b.z, type: 'immeuble' as const, icone: null, rang: 3 }));
  for (const s of [...ville.ponts, ...ville.tunnels]) r.push({ ...sans, id: `sortie-${s.nom}`, nom: `${s.nom} (fermé)`, x: s.x, z: s.z, type: 'sortie', icone: null, rang: 3 });
  for (const b of lieu.objets) {
    if (b.trouvaille || o.caches.has(b.id)) continue;
    const c = connus[b.id], urgent = { aFaire: o.aFaire.has(b.id), mission: b.id === o.mission }, fort = urgent.aFaire || urgent.mission;
    if (stations.has(b.id)) r.push({ ...urgent, id: b.id, nom: b.nom.replace(/^Station /, 'Métro '), x: b.x, z: b.z, type: 'metro', icone: null, rang: fort ? 0 : 1 });
    else if (c) r.push({ ...urgent, id: b.id, nom: c.nom ?? b.nom, x: b.x, z: b.z, type: 'lieu', icone: c.icone, rang: fort ? 0 : c.rang });
    else if (b.dialogue && !b.objet) r.push({ ...urgent, id: b.id, nom: b.nom.split(',')[0], x: b.x, z: b.z, type: 'perso', icone: null, rang: fort ? 0 : 4 });
    else if (fort) r.push({ ...urgent, id: b.id, nom: b.nom, x: b.x, z: b.z, type: 'lieu', icone: null, rang: 0 });
  }
  return r.sort((a, b) => Number(b.mission) - Number(a.mission) || a.rang - b.rang);
}

// ---------- La place des noms ----------
/** Une boîte de l'écran, par son centre. */
export interface Boite { x: number; y: number; l: number; h: number }
export const seTouchent = (a: Boite, b: Boite, marge = 0): boolean => Math.abs(a.x - b.x) < (a.l + b.l) / 2 + marge && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + marge;
const dedans = (b: Boite, e: EcranPlan): boolean => b.x - b.l / 2 >= 0 && b.x + b.l / 2 <= e.l && b.y - b.h / 2 >= 0 && b.y + b.h / 2 <= e.h;
/** La première place libre parmi celles proposées (dans l'écran, sans toucher ce qui est déjà posé) ; aucune : null, le nom attend le zoom. */
export function placeLibre(places: readonly PointEcran[], taille: { l: number; h: number }, pris: readonly Boite[], e: EcranPlan): Boite | null {
  for (const q of places) {
    const b = { ...q, ...taille };
    if (dedans(b, e) && !pris.some((p) => seTouchent(b, p, P.ecart))) return b;
  }
  return null;
}

export interface NomPose extends Boite { texte: string; genre: 'quartier' | 'lieu'; id: string; couleur: string | null }
/** Un repère posé : son icône, ou un simple point quand la place manque (`point`). `bord` : la mission, hors de la vue. */
export interface ReperePose extends PointEcran { repere: Repere; point: boolean; bord: boolean }
export interface Disposition { reperes: ReperePose[]; noms: NomPose[] }

// Où écrire le nom d'un quartier : sur l'eau, à côté de lui, tant que la place y est ; sinon dedans, au milieu de ce
// qu'on en voit, en s'écartant des repères. Le parc n'a pas de rive : son nom reste sur lui.
function placesQuartier(q: ZonePlan, ville: Pick<Ville, 'terrain'>, taille: { l: number; h: number }, v: VuePlan, e: EcranPlan, c: CadrePlan): PointEcran[] {
  const a = versEcran(v, e, { x: Math.max(q.x1, c.x), z: Math.max(q.z1, c.z) }), b = versEcran(v, e, { x: Math.min(q.x2, c.x + c.l), z: Math.min(q.z2, c.z + c.p) });
  const x1 = Math.max(0, a.x), x2 = Math.min(e.l, b.x), y1 = Math.max(0, a.y), y2 = Math.min(e.h, b.y);
  if (x2 <= x1 || y2 <= y1) return [];
  const parts = [0.5, 0.35, 0.65, 0.2, 0.8, 0.08, 0.92], ys = parts.map((t) => y1 + (y2 - y1) * t), r: PointEcran[] = [];
  const ouest = q.x1 < c.x, est = q.x2 > c.x + c.l;
  for (const y of ys) {
    // La rive la plus avancée sur la hauteur du nom.
    const rives = [y - taille.h / 2, y, y + taille.h / 2].map((yy) => largeurTerre(ville.terrain.contour, versVille(v, e, { x: 0, y: yy }).z)).filter((t): t is [number, number] => !!t);
    if (!rives.length) continue;
    if (ouest) r.push({ x: versEcran(v, e, { x: Math.min(...rives.map((t) => t[0])), z: 0 }).x - P.rive - taille.l / 2, y });
    if (est) r.push({ x: versEcran(v, e, { x: Math.max(...rives.map((t) => t[1])), z: 0 }).x + P.rive + taille.l / 2, y });
  }
  if (x2 - x1 >= taille.l || (!ouest && !est && x1 > 0 && x2 < e.l)) for (const y of ys) for (const t of [0.5, 0.25, 0.75]) r.push({ x: Math.min(Math.max((x1 + x2) / 2, x1 + (x2 - x1) * t), x2), y });
  // L'eau est trop étroite (petit téléphone) : le nom se colle au bord de l'écran et mord un peu sur la rive.
  if (ouest) for (const y of ys) r.push({ x: taille.l / 2 + 1, y });
  if (est) for (const y of ys) r.push({ x: e.l - taille.l / 2 - 1, y });
  return r;
}

/** Tout ce que le plan montre dans cette vue : les repères, puis les noms des quartiers, puis les autres noms là où ils tiennent. */
export function disposerPlan(ville: Pick<Ville, 'terrain'>, reperes: readonly Repere[], v: VuePlan, e: EcranPlan, c: CadrePlan, largeur: (texte: string, genre: 'quartier' | 'lieu') => number, joueur: Position | null = null): Disposition {
  const I = P.icone, pris: Boite[] = [], poses: ReperePose[] = [], noms: NomPose[] = [];
  const visible = (r: Repere) => v.k >= (P.seuils[r.rang] ?? 0);
  for (const r of reperes) {
    if (r.type === 'immeuble' || r.type === 'sortie' || !visible(r)) continue;
    let q: PointEcran & { bord?: boolean } = versEcran(v, e, r);
    if (r.mission) q = auBord(q, e, I / 2 + 2);
    else if (q.x < -I || q.y < -I || q.x > e.l + I || q.y > e.h + I) continue;
    const boite = { x: q.x, y: q.y, l: I, h: I }, libre = (b: Boite) => !pris.some((p) => seTouchent(b, p, 1));
    // Une bouche de métro est au pied de son arène : de loin, son signe se range juste à côté d'elle.
    const voisin = r.type === 'metro' ? pris.find((p) => seTouchent(boite, p, 1)) : undefined, g = I + 2; // 1 px de plus que l'écart exigé : un arrondi ne refuse pas la place
    const places: PointEcran[] = voisin ? [[g, 0], [-g, 0], [0, g], [0, -g]].map(([dx, dy]) => ({ x: voisin.x + dx, y: voisin.y + dy })) : [q];
    const place = r.type === 'perso' && !r.mission && !r.aFaire ? null : places.map((t) => ({ ...boite, x: t.x, y: t.y })).find(libre) ?? null;
    if (place || r.mission) { const b = place ?? boite; pris.push(b); poses.push({ repere: r, x: b.x, y: b.y, point: false, bord: !!q.bord }); }
    else poses.push({ repere: r, x: q.x, y: q.y, point: true, bord: false });
  }
  if (joueur) { const m = versEcran(v, e, joueur); pris.push({ ...m, l: P.moi, h: P.moi }); }
  const poser = (texte: string, genre: 'quartier' | 'lieu', id: string, couleur: string | null, places: (t: { l: number; h: number }) => PointEcran[]) => {
    const taille = { l: Math.ceil(largeur(texte, genre)) + 2 * P.bordNom, h: P.tailles[genre] + 6 }, b = placeLibre(places(taille), taille, pris, e);
    if (b) { pris.push(b); noms.push({ ...b, texte, genre, id, couleur }); }
  };
  for (const q of P.zones) poser(q.nom, 'quartier', `quartier-${q.nom}`, q.couleur, (t) => placesQuartier(q, ville, t, v, e, c));
  const parId = new Map(poses.map((p) => [p.repere.id, p]));
  for (const r of reperes) {
    if (!visible(r)) continue;
    const p = parId.get(r.id), seul = r.type === 'immeuble' || r.type === 'sortie';
    if (p ? p.bord || (p.point && r.type !== 'perso') : !seul) continue;
    const q = p ?? versEcran(v, e, r), d = seul ? 0 : p!.point ? 4 : I / 2;
    poser(r.nom, 'lieu', r.id, null, (t) => {
      const bas = d + t.h / 2 + 2, cote = d + t.l / 2 + 2;
      return [...(seul ? [{ x: q.x, y: q.y }] : []), { x: q.x, y: q.y + bas }, { x: q.x + cote, y: q.y }, { x: q.x - cote, y: q.y }, { x: q.x, y: q.y - bas }];
    });
  }
  return { reperes: poses, noms };
}

/** Le repère touché du doigt : le plus proche, à `P.doigt` pixels au plus ; toucher un nom compte aussi. */
export function repereTouche(d: Disposition, q: PointEcran): Repere | null {
  const nom = d.noms.find((n) => n.genre === 'lieu' && seTouchent(n, { ...q, l: 0, h: 0 }));
  const parNom = nom && d.reperes.find((r) => r.repere.id === nom.id);
  if (parNom) return parNom.repere;
  const proches = d.reperes.map((r) => ({ r: r.repere, d: Math.hypot(r.x - q.x, r.y - q.y) })).filter((x) => x.d <= P.doigt).sort((a, b) => a.d - b.d);
  return proches[0]?.r ?? null;
}
