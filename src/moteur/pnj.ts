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
import type { Batiment, Lieu, Position } from './monde';

const P = REGLES.monde.pnj;

/** La zone de promenade : un disque (`rond`) de rayon `rx`, ou un rectangle de demi-côtés `rx` et `rz`. */
export interface ZonePnj { x: number; z: number; rx: number; rz: number; rond: boolean }
/** `cx`, `cz` : là où il va ; `attente` : secondes de pause restantes ; `marche` : il est en train de marcher. */
export interface EtatPnj { x: number; z: number; cx: number; cz: number; attente: number; marche: boolean; angle: number }

/** Un personnage : il parle, et ce n'est pas un objet. */
export const estPersonnage = (b: Pick<Batiment, 'dialogue' | 'objet'>): boolean => !!b.dialogue && !b.objet;

/** La zone d'un personnage, autour de son point d'apparition ; null : il ne bouge pas. */
export function zonePnj(b: Batiment, lieu: Pick<Lieu, 'limite'>): ZonePnj | null {
  if (!estPersonnage(b) || (P.fixes as readonly string[]).includes(b.id)) return null;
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
