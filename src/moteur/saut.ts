// Sauter et grimper dans le monde ouvert (Corentin, 14/12/2026 ; plan : docs/monde-ouvert/plan-5-idees-iphone.md).
// Règles sans affichage ; chiffres : REGLES.monde.saut.
// - Le gros bouton orange devient « Sauter » quand rien n'est devant le joueur (dehors, à pied).
// - Un appui : un saut de `hauteur` mètres. Pendant le saut, ce qui est plus bas que ses pieds ne l'arrête plus : il
//   franchit buissons, petits rochers et barrières.
// - Un second appui en l'air : il grimpe sur ce qui est devant lui (rocher, toit bas, muret, barrière, arbre) si le
//   dessus est à `grimperMax` mètres ou moins. Il y reste perché ; en quittant le dessus, il retombe.
// - Les hauteurs sont comptées au-dessus du sol du relief (hauteurSol, que la scène ajoute elle-même).
// - L'état « vol » est celui du parachute : ses règles sont dans src/moteur/parachute.ts.
import { REGLES } from './config';
import type { Batiment, Decor, Lieu, Position } from './monde';

export type EtatSaut = 'sol' | 'air' | 'grimpe' | 'perche' | 'vol';
/** `y` : hauteur des pieds au-dessus du sol du relief. `vy` : vitesse verticale (m/s, vers le haut).
 *  `grimpe` : l'escalade en cours (point d'arrivée sur le dessus). `secondFait` : le second appui de ce saut est utilisé. */
export interface Vertical { etat: EtatSaut; y: number; vy: number; grimpe: { x: number; z: number; y: number } | null; secondFait: boolean; /** en vol : « Redescendre » est touché (src/moteur/parachute.ts) */ rapide?: boolean }

export const auSol = (): Vertical => ({ etat: 'sol', y: 0, vy: 0, grimpe: null, secondFait: false });
export const enLAir = (v: Vertical): boolean => v.etat === 'air' || v.etat === 'grimpe' || v.etat === 'vol';

/** Une surface où l'on peut se tenir : un disque (rocher, arbre, élément rond) ou un rectangle (maison, stand, muret). */
export interface Surface { x: number; z: number; haut: number; r?: number; l?: number; p?: number; type: string }

// Ce qui ne se grimpe jamais : un personnage, un gardien, un passage, une trouvaille, un élément plat (on marche dessus).
const pasUnPerchoir = (b: Batiment): boolean => !!(b.plat || b.gardien || b.coureur || b.fantome || b.vers || b.trouvaille || (b.dialogue && !b.objet));

/** Les surfaces d'un lieu (sa hauteur `haut` = le dessus). Les arbres se grimpent jusqu'à leurs branches basses. */
export function surfaces(batiments: readonly Batiment[], decor: readonly Decor[]): Surface[] {
  const S = REGLES.monde.saut;
  const out: Surface[] = [];
  for (const d of decor) {
    if (d.r <= 0 || d.mer) continue;
    if (d.type === 'rocher' || d.type === 'buisson') out.push({ type: d.type, x: d.x, z: d.z, r: d.r, haut: d.haut });
    else if (d.type === 'arbre' && d.essence !== 'cactus') out.push({ type: 'arbre', x: d.x, z: d.z, r: d.r + S.margeArbre, haut: Math.min(d.haut, S.brancheArbre) });
  }
  for (const b of batiments) {
    if (pasUnPerchoir(b)) continue;
    out.push(b.rond ? { type: 'batiment', x: b.x, z: b.z, r: b.l / 2, haut: b.h } : { type: 'batiment', x: b.x, z: b.z, l: b.l, p: b.p, haut: b.h });
  }
  return out;
}

const dedans = (s: Surface, x: number, z: number, marge = 0): boolean => s.r !== undefined
  ? Math.hypot(x - s.x, z - s.z) < s.r + marge
  : Math.abs(x - s.x) < (s.l ?? 0) / 2 + marge && Math.abs(z - s.z) < (s.p ?? 0) / 2 + marge;

/** La hauteur sur laquelle le joueur se tient en (x, z) quand ses pieds sont à `y` : le plus haut dessus qui est sous
 *  lui (jamais au-dessus de ses pieds). 0 : le sol. */
export function appuiSous(pos: Position, y: number, liste: readonly Surface[]): number {
  let h = 0;
  for (const s of liste) if (s.haut <= y + 1e-6 && s.haut > h && dedans(s, pos.x, pos.z)) h = s.haut;
  return h;
}

/** Ce qui arrête encore le joueur, ses pieds à `y` : seulement ce qui dépasse ses pieds. Les mêmes listes que
 *  `collisionner` (src/moteur/monde.ts), filtrées. Au sol (y = 0), rien ne change. */
export function bloquants<B extends Batiment, D extends { x: number; z: number; r: number; haut?: number; type?: string; essence?: string }>(y: number, batiments: readonly B[], decor: readonly D[]): { batiments: B[]; decor: D[] } {
  if (y <= 0) return { batiments: [...batiments], decor: [...decor] };
  const S = REGLES.monde.saut;
  const hautDecor = (d: D) => (d.type === 'arbre' && d.essence !== 'cactus' ? Math.min(d.haut ?? Infinity, S.brancheArbre) : d.haut ?? Infinity);
  return {
    batiments: batiments.filter((b) => b.plat || pasUnPerchoir(b) || b.h > y + 1e-6),
    decor: decor.filter((d) => hautDecor(d) > y + 1e-6),
  };
}

/** Peut-on sauter ici ? Dehors seulement (jamais dans une salle), à pied (pas sur un véhicule), sans action en cours. */
export const peutSauter = (lieu: Pick<Lieu, 'limite' | 'decor'> | null | undefined, roule: boolean): boolean => !!lieu && !lieu.limite && !roule;

/** Le gros bouton orange montre « Sauter » quand rien n'est devant le joueur et qu'il peut sauter. */
export const boutonSauter = (devant: Batiment | null, lieu: Pick<Lieu, 'limite' | 'decor'> | null | undefined, roule: boolean): boolean => !devant && peutSauter(lieu, roule);

/** La surface devant le joueur qu'il pourrait atteindre en grimpant, ou null. `angle` : sa direction (0 = vers le sud,
 *  comme Personnage.angle). Le dessus doit dépasser ses pieds et rester à `grimperMax` ou moins. */
export function priseDevant(pos: Position, angle: number, y: number, liste: readonly Surface[]): Surface | null {
  const S = REGLES.monde.saut, r = REGLES.monde.rayonPerso;
  const fx = Math.sin(angle), fz = Math.cos(angle);
  let meilleure: Surface | null = null, dMin = Infinity;
  for (const s of liste) {
    if (s.haut <= y + 1e-6 || s.haut > S.grimperMax + 1e-6) continue;
    // Un point juste devant le joueur, à portée de main.
    for (let k = 0; k <= 4; k++) {
      const d = (S.portee * k) / 4;
      const px = pos.x + fx * (r + d), pz = pos.z + fz * (r + d);
      if (dedans(s, px, pz)) { if (d < dMin) { dMin = d; meilleure = s; } break; }
    }
  }
  return meilleure;
}

/** Un appui sur Sauter. Au sol ou perché : le saut. En l'air (une fois par saut) : grimper sur ce qui est devant. */
export function appuyerSauter(v: Vertical, pos: Position, angle: number, liste: readonly Surface[]): Vertical {
  const S = REGLES.monde.saut;
  if (v.etat === 'sol' || v.etat === 'perche') return { ...v, etat: 'air', vy: Math.sqrt(2 * S.gravite * S.hauteur), secondFait: false, grimpe: null };
  if (v.etat !== 'air' || v.secondFait) return v;
  const s = priseDevant(pos, angle, v.y, liste);
  if (!s) return { ...v, secondFait: true };
  // On arrive sur le dessus, un peu à l'intérieur du bord : là où la main a pris, avancé de `poseSurDessus`.
  const fx = Math.sin(angle), fz = Math.cos(angle);
  let x = pos.x, z = pos.z;
  for (let d = 0; d <= S.portee + REGLES.monde.rayonPerso + S.poseSurDessus * 4; d += 0.05) {
    x = pos.x + fx * d; z = pos.z + fz * d;
    if (dedans(s, x, z, -Math.min(S.poseSurDessus, (s.r ?? Math.min(s.l ?? 1, s.p ?? 1) / 2) * 0.5))) break;
  }
  return { ...v, etat: 'grimpe', vy: 0, secondFait: true, grimpe: { x, z, y: s.haut } };
}

/** Une image : la gravité, l'atterrissage, l'escalade, la chute en quittant un perchoir. Rend aussi la position (que
 *  l'escalade déplace). `pos` : la position après le déplacement horizontal de l'image. */
export function avancerSaut(v: Vertical, pos: Position, dt: number, liste: readonly Surface[]): { v: Vertical; pos: Position } {
  const S = REGLES.monde.saut, t = Math.min(Math.max(dt, 0), REGLES.monde.pasMax);
  if (v.etat === 'vol') return { v, pos }; // le parachute : avancerVol (src/moteur/parachute.ts)
  if (v.etat === 'grimpe' && v.grimpe) {
    const g = v.grimpe, dy = g.y - v.y, pas = S.vitesseGrimpe * t;
    if (dy <= pas) {
      const fini: Vertical = { etat: 'perche', y: g.y, vy: 0, grimpe: null, secondFait: true };
      return { v: fini, pos: { x: g.x, z: g.z } };
    }
    // Il monte, puis bascule sur le dessus : la position glisse vers le point d'arrivée au fil de la montée.
    const part = pas / Math.max(dy, 1e-6);
    return { v: { ...v, y: v.y + pas }, pos: { x: pos.x + (g.x - pos.x) * part, z: pos.z + (g.z - pos.z) * part } };
  }
  const appui = appuiSous(pos, v.etat === 'air' ? v.y : v.y + 1e-6, liste);
  if (v.etat === 'sol') return { v, pos };
  if (v.etat === 'perche') {
    if (appui >= v.y - 1e-6) return { v: { ...v, y: appui }, pos };
    return { v: { ...v, etat: 'air', vy: 0, secondFait: false }, pos }; // il a quitté le dessus : il tombe
  }
  // En l'air : la gravité, puis l'atterrissage sur le plus haut dessus qui est sous lui.
  const vy = v.vy - S.gravite * t, y = v.y + vy * t;
  const sous = appuiSous(pos, Math.max(v.y, y), liste);
  if (vy <= 0 && y <= sous) return { v: sous > 0 ? { etat: 'perche', y: sous, vy: 0, grimpe: null, secondFait: false } : auSol(), pos };
  return { v: { ...v, y, vy }, pos };
}
