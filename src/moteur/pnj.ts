// Les personnages du monde se promènent (Corentin, 09/12/2026). Règles sans affichage.
// Chaque personnage marche au hasard dans une zone autour de son point d'apparition : quelques pas, une pause, et il
// repart. Il ne quitte jamais sa zone. La taille de la zone dépend de son type :
// - gardien d'un pont : toute la largeur du pont (il ne quitte pas le pont, ni sa ligne) ;
// - rival de l'Île des Lutteurs : un disque de `ile` mètres ;
// - personnage d'un tapis (Malik) : son tapis ;
// - les autres : un disque de `dehors` mètres dehors, `dedans` dans une salle.
// Quand le joueur approche (ou lui parle), il s'arrête et le regarde. JARVIS, sur son socle, ne bouge pas.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { collisionner, type Batiment, type Lieu, type Position } from './monde';
import { circuitTerrain } from './relief';

const P = REGLES.monde.pnj;

/** La zone de promenade : un disque (`rond`) de rayon `rx`, ou un rectangle de demi-côtés `rx` et `rz`. */
export interface ZonePnj { x: number; z: number; rx: number; rz: number; rond: boolean }
/** `cx`, `cz` : là où il va ; `attente` : secondes de pause restantes ; `marche` : il est en train de marcher. */
export interface EtatPnj { x: number; z: number; cx: number; cz: number; attente: number; marche: boolean; angle: number }

/** Un personnage : il parle, et ce n'est pas un objet. */
export const estPersonnage = (b: Pick<Batiment, 'dialogue' | 'objet'>): boolean => !!b.dialogue && !b.objet;

/** La zone d'un personnage, autour de son point d'apparition ; null : il ne bouge pas. */
export function zonePnj(b: Batiment, lieu: Pick<Lieu, 'limite'>): ZonePnj | null {
  if (!estPersonnage(b) || b.coureur || (P.fixes as readonly string[]).includes(b.id)) return null; // le coureur a son tour de l'île (plus bas)
  if (b.gardien) return { x: 0, z: b.z, rx: Math.max(0, (lieu.limite?.l ?? b.l) / 2 - P.margePont), rz: P.profondeurPont, rond: false };
  const r = b.fantome ? P.ile : (P.tapis as Record<string, number>)[b.id] ?? (lieu.limite ? P.dedans : P.dehors);
  return { x: b.x, z: b.z, rx: r, rz: r, rond: true };
}

/** Un point dans la zone ? (avec une petite tolérance d'arrondi) */
export function dansZone(p: Position, z: ZonePnj): boolean {
  const e = 1e-6;
  return z.rond ? Math.hypot(p.x - z.x, p.z - z.z) <= z.rx + e : Math.abs(p.x - z.x) <= z.rx + e && Math.abs(p.z - z.z) <= z.rz + e;
}

/** Ramène un point dans la zone. */
export function ramenerDansZone(p: Position, z: ZonePnj): Position {
  if (!z.rond) return { x: Math.min(Math.max(p.x, z.x - z.rx), z.x + z.rx), z: Math.min(Math.max(p.z, z.z - z.rz), z.z + z.rz) };
  const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz);
  return d <= z.rx || d === 0 ? p : { x: z.x + (dx / d) * z.rx, z: z.z + (dz / d) * z.rx };
}

/** Un point au hasard dans la zone (deux tirages). */
export function pointDansZone(z: ZonePnj, hasard: Hasard): Position {
  if (!z.rond) return { x: z.x + (hasard() * 2 - 1) * z.rx, z: z.z + (hasard() * 2 - 1) * z.rz };
  const a = hasard() * Math.PI * 2, r = Math.sqrt(hasard()) * z.rx;
  return { x: z.x + Math.sin(a) * r, z: z.z + Math.cos(a) * r };
}

/** Au départ : à son point d'apparition, une première pause tirée au hasard (ils ne partent pas tous en même temps). */
export function departPnj(b: Pick<Batiment, 'x' | 'z'>, angle: number, hasard: Hasard): EtatPnj {
  return { x: b.x, z: b.z, cx: b.x, cz: b.z, attente: hasard() * P.pause[1], marche: false, angle };
}

/**
 * Une image de plus. `arrete` : le joueur est près de lui (ou lui parle), il ne bouge pas. `corriger` : les murs et
 * les autres éléments du lieu (le point demandé, ramené là où il peut vraiment aller).
 */
export function avancerPnj(e: EtatPnj, zone: ZonePnj, dt: number, arrete: boolean, hasard: Hasard, corriger: (p: Position) => Position = (p) => p): EtatPnj {
  if (arrete) return e.marche ? { ...e, marche: false } : e;
  if (e.attente > 0) {
    const attente = e.attente - dt;
    if (attente > 0) return { ...e, attente, marche: false };
    const c = pointDansZone(zone, hasard);
    return { ...e, attente: 0, cx: c.x, cz: c.z, marche: true };
  }
  const dx = e.cx - e.x, dz = e.cz - e.z, d = Math.hypot(dx, dz), pas = P.vitesse * dt;
  const pause = () => P.pause[0] + hasard() * (P.pause[1] - P.pause[0]);
  if (d <= pas) { const p = ramenerDansZone(corriger({ x: e.cx, z: e.cz }), zone); return { ...e, x: p.x, z: p.z, attente: pause(), marche: false }; }
  const voulu = { x: e.x + (dx / d) * pas, z: e.z + (dz / d) * pas };
  const p = ramenerDansZone(corriger(voulu), zone);
  // Bloqué par un mur ou un élément : il s'arrête là et choisira un autre endroit après sa pause.
  if (Math.hypot(p.x - e.x, p.z - e.z) < pas * 0.5) return { ...e, attente: pause(), marche: false };
  return { ...e, x: p.x, z: p.z, angle: Math.atan2(dx, dz), marche: true };
}

// ---------- Le personnage d'événement : il court en faisant le tour de l'île ----------
// Il suit un circuit fermé (un cercle, ou un tracé à la main), dans un sens ou dans l'autre. De temps en temps il se
// repose, ou fait demi-tour. Un obstacle sur sa route : il le contourne ; vraiment coincé, il fait demi-tour.
// Comme les autres, il s'arrête quand le joueur est près de lui : c'est là qu'on peut le défier.
const T = P.tour;

/** `vers` : le numéro de l'étape du circuit qu'il vise ; `sens` : +1 ou -1 ; `repos` : secondes de repos restantes. */
export interface EtatTour { x: number; z: number; vers: number; sens: 1 | -1; repos: number; marche: boolean; angle: number }

/** Le circuit d'une île : son tracé à la main s'il existe, sinon un cercle. */
export function circuitDe(lieu: string, ile?: Pick<Lieu, 'terrain' | 'objets'>): Position[] {
  const trace = T.circuits[lieu];
  if (trace) return trace.map(([x, z]) => ({ x, z }));
  // Une île en relief sans tracé : le tour longe sa côte ; une étape qui tomberait dans une maison est poussée dehors.
  if (ile?.terrain) {
    const t = ile.terrain, murs = ile.objets.filter((b) => !estPersonnage(b) && !b.trouvaille);
    return circuitTerrain(t, REGLES.monde.relief.pointsCircuit, REGLES.monde.relief.retraitCircuit).map((p) => collisionner(p, murs, t));
  }
  return Array.from({ length: T.points }, (_, i) => { const a = (i / T.points) * Math.PI * 2; return { x: Math.sin(a) * T.rayon, z: Math.cos(a) * T.rayon }; });
}

/** Au départ : sur l'étape du circuit la plus proche de son point d'apparition, dans un sens tiré au hasard. */
export function departTour(b: Pick<Batiment, 'x' | 'z'>, circuit: readonly Position[], hasard: Hasard): EtatTour {
  let i = 0;
  circuit.forEach((p, k) => { if (Math.hypot(p.x - b.x, p.z - b.z) < Math.hypot(circuit[i].x - b.x, circuit[i].z - b.z)) i = k; });
  const sens = hasard() < 0.5 ? 1 : -1, n = circuit.length;
  return { x: circuit[i].x, z: circuit[i].z, vers: (i + sens + n) % n, sens, repos: 0, marche: false, angle: 0 };
}

/** Une image de plus. `arrete` : le joueur est près de lui. `corriger` : les murs et les éléments du lieu. */
export function avancerTour(e: EtatTour, circuit: readonly Position[], dt: number, arrete: boolean, hasard: Hasard, corriger: (p: Position) => Position = (p) => p): EtatTour {
  if (arrete) return e.marche ? { ...e, marche: false } : e;
  if (e.repos > 0) return { ...e, repos: Math.max(0, e.repos - dt), marche: false };
  const n = circuit.length, h = hasard();
  if (h < dt / T.reposTous) return { ...e, repos: T.repos[0] + hasard() * (T.repos[1] - T.repos[0]), marche: false };
  const demiTour = (): EtatTour => ({ ...e, sens: (e.sens === 1 ? -1 : 1), vers: (e.vers - e.sens + n) % n });
  if (h > 1 - dt / T.demiTourTous) return demiTour();
  const c = circuit[e.vers], dx = c.x - e.x, dz = c.z - e.z, d = Math.hypot(dx, dz), pas = T.vitesse * dt;
  if (d <= Math.max(pas, 0.6)) return { ...e, vers: (e.vers + e.sens + n) % n }; // étape atteinte (ou presque : un obstacle peut être posé dessus)
  // Tout droit vers l'étape ; si un obstacle gêne, il essaie de biais, puis de côté, et garde ce qui le rapproche le plus.
  const cap = Math.atan2(dx, dz);
  let mieux: Position | null = null, gain = pas * 0.35;
  for (const ecart of [0, 0.8, -0.8, 1.5, -1.5]) {
    const p = corriger({ x: e.x + Math.sin(cap + ecart) * pas, z: e.z + Math.cos(cap + ecart) * pas });
    const g = ecart === 0 ? d - Math.hypot(c.x - p.x, c.z - p.z) : Math.hypot(p.x - e.x, p.z - e.z) * 0.6;
    if (g > gain) { gain = g; mieux = p; }
    if (ecart === 0 && mieux) break; // la voie est libre
  }
  if (!mieux) return demiTour(); // coincé
  return { ...e, x: mieux.x, z: mieux.z, marche: true, angle: Math.atan2(mieux.x - e.x, mieux.z - e.z) };
}

/**
 * La respiration d'un personnage dans une salle, à l'instant `s` (secondes) : de combien il grandit (`taille`, autour
 * de 1) et de combien il penche (`penche`, radians). `rang` décale chaque personnage : ils ne respirent pas ensemble.
 */
export function souffle(s: number, rang: number): { taille: number; penche: number } {
  const S = REGLES.monde.souffle, a = (s / S.periode) * Math.PI * 2 + rang * 1.7;
  return { taille: 1 + S.ampli * Math.sin(a), penche: S.penche * Math.sin(a * 0.5 + rang) };
}
