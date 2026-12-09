// Le relief des îles (Corentin, 09/12/2026) : chaque île a une forme (son contour, inspiré d'une île des Caraïbes),
// des collines où l'on marche (le sol monte et redescend) et des sommets à contourner (on monte sur leurs pentes,
// mais leur cœur est infranchissable). Aucune image ici : seulement les règles. Chiffres : REGLES.monde.relief.
import { REGLES } from './config';
import type { Position } from './monde';

// Une bosse : une ellipse centrée en (x, z), de demi-largeurs rx (est-ouest) et rz (nord-sud).
// `plat` : la part du dessus qui est plate (un plateau où poser des maisons) ; sinon celle des collines (REGLES).
// `haut` : une hauteur propre à cette bosse (un volcan plus haut que les autres sommets).
export interface Bosse { type: 'colline' | 'sommet'; nom: string; x: number; z: number; rx: number; rz: number; plat?: number; haut?: number }
// Le terrain d'une île : son contour (une suite de points, x vers l'est, z vers le sud) et ses bosses.
// `trace` : les points de la maquette, avant que les angles du contour soient arrondis (arrondirContour).
export interface Terrain { contour: readonly (readonly [number, number])[]; reliefs: readonly Bosse[]; trace?: readonly (readonly [number, number])[] }

// Arrondit les angles d'un tracé (Corentin, 10/12/2026) : à chaque passe, chaque coin est coupé — on garde deux
// points sur chaque côté, à `part` de ses bouts. La côte devient une courbe douce qui reste tout près du tracé.
// `ferme` : un contour (il se referme) ; sinon un chemin, dont les deux bouts ne bougent pas.
export function arrondir(pts: readonly (readonly [number, number])[], ferme = true, passes: number = REGLES.monde.relief.arrondi.passes, part: number = REGLES.monde.relief.arrondi.part): [number, number][] {
  let c = pts.map(([x, z]) => [x, z] as [number, number]);
  for (let k = 0; k < passes && c.length > 2; k++) {
    const n = c.length, out: [number, number][] = [];
    if (!ferme) out.push(c[0]);
    for (let i = 0; i < (ferme ? n : n - 1); i++) {
      const [ax, az] = c[i], [bx, bz] = c[(i + 1) % n];
      if (ferme || i > 0) out.push([ax + (bx - ax) * part, az + (bz - az) * part]);
      if (ferme || i < n - 2) out.push([ax + (bx - ax) * (1 - part), az + (bz - az) * (1 - part)]);
    }
    if (!ferme) out.push(c[n - 1]);
    c = out;
  }
  return c;
}

// Écart d'un point au centre d'une bosse : 0 au centre, 1 sur son bord, plus de 1 dehors.
function ecart(b: Bosse, x: number, z: number): number {
  return Math.hypot((x - b.x) / b.rx, (z - b.z) / b.rz);
}

// La hauteur du sol en un point : 0 sur le plat, jusqu'à `colline` ou `sommet` au centre d'une bosse, en pente
// douce (pas de marche). Là où deux bosses se touchent, on garde la plus haute.
export function hauteurSol(t: Terrain | null | undefined, x: number, z: number): number {
  if (!t) return 0;
  const R = REGLES.monde.relief;
  let h = 0;
  for (const b of t.reliefs) {
    const d = ecart(b, x, z);
    if (d >= 1) continue;
    // Une colline a le dessus plat (on y pose des maisons), puis descend ; un sommet monte jusqu'à sa pointe.
    const plat = b.type === 'sommet' ? 0 : b.plat ?? R.platColline;
    const u = d <= plat ? 0 : (d - plat) / (1 - plat);
    const pente = (1 - u * u) ** 2; // 1 en haut, 0 au bord, sans cassure
    // Un petit sommet est moins haut qu'un grand (sinon ce serait une aiguille).
    const cime = b.haut ?? (b.type === 'sommet' ? R.sommet * Math.min(1, Math.min(b.rx, b.rz) / R.sommetLarge) : R.colline);
    h = Math.max(h, cime * pente);
  }
  return h;
}

// La plage (Corentin, 10/12/2026) : passé le bord de la terre, le sol descend en pente douce jusqu'à la mer, puis
// un peu sous l'eau (on y met les pieds). 0 sur la terre ; `descente` au bord de l'eau ; `descente + fond` au bout.
export function pentePlage(t: Terrain, x: number, z: number): number {
  const d = distanceRivage(t, x, z);
  if (d >= 0) return 0;
  const P = REGLES.monde.relief.plage;
  return -(P.descente + P.fond) * Math.min(1, -d / (P.largeur + P.eau));
}

// La hauteur où l'on marche : le relief sur la terre, la pente de la plage au-delà.
export function hauteurMarche(t: Terrain | null | undefined, x: number, z: number): number {
  if (!t) return 0;
  const p = pentePlage(t, x, z);
  if (p === 0) return hauteurSol(t, x, z);
  const P = REGLES.monde.relief.plage, k = Math.min(1, -p / (P.descente + P.fond));
  return hauteurSol(t, x, z) * (1 - k) + p; // une bosse qui touche la côte s'efface dans le sable, sans marche
}

// Jusqu'où le joueur avance vers le large, depuis le bord de la terre : tout le sable, puis les pieds dans l'eau.
export function limitePlage(): number {
  const P = REGLES.monde.relief.plage;
  return -(P.largeur + P.eau);
}

// Le point est-il sur la terre (à l'intérieur du contour) ?
export function surTerre(t: Terrain, x: number, z: number): boolean {
  const c = t.contour;
  let dedans = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const [xi, zi] = c[i], [xj, zj] = c[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) dedans = !dedans;
  }
  return dedans;
}

// Le point du rivage le plus proche, et sa distance.
function rivageProche(t: Terrain, x: number, z: number): { x: number; z: number; d: number } {
  const c = t.contour;
  let m = { x: c[0][0], z: c[0][1], d: Infinity };
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const [ax, az] = c[j], [bx, bz] = c[i];
    const ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz;
    const k = l2 === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / l2));
    const px = ax + ux * k, pz = az + uz * k, d = Math.hypot(x - px, z - pz);
    if (d < m.d) m = { x: px, z: pz, d };
  }
  return m;
}

// La distance au rivage : positive sur la terre, négative dans l'eau.
export function distanceRivage(t: Terrain, x: number, z: number): number {
  const d = rivageProche(t, x, z).d;
  return surTerre(t, x, z) ? d : -d;
}

// Le centre de l'île (la moyenne des points du contour) : un point sûr vers lequel revenir.
export function centreTerrain(t: Terrain): Position {
  let x = 0, z = 0;
  for (const [px, pz] of t.contour) { x += px; z += pz; }
  return { x: x / t.contour.length, z: z / t.contour.length };
}

// Garde un point sur la terre, à `marge` du rivage au moins : trop près du bord ou dans l'eau, il est ramené
// vers l'intérieur (on glisse le long de la côte). Une marge négative laisse avancer d'autant vers le large
// (la plage et le bord de l'eau).
export function resterSurTerrain(t: Terrain, p: Position, marge: number = REGLES.monde.margeBord): Position {
  let { x, z } = p;
  for (let tour = 0; tour < 4; tour++) {
    const r = rivageProche(t, x, z), dedans = surTerre(t, x, z);
    if ((dedans ? r.d : -r.d) >= marge - 1e-6) return { x, z };
    // La direction « vers l'intérieur » : du rivage vers le point si on est sur terre, l'inverse dans l'eau.
    let nx = x - r.x, nz = z - r.z, n = Math.hypot(nx, nz);
    if (n < 1e-9) { const c = centreTerrain(t); nx = c.x - r.x; nz = c.z - r.z; n = Math.hypot(nx, nz) || 1; }
    else if (!dedans) { nx = -nx; nz = -nz; }
    x = r.x + (nx / n) * marge; z = r.z + (nz / n) * marge;
  }
  if (distanceRivage(t, x, z) >= marge - 0.02) return { x, z };
  // Une pointe très étroite (pas la place de tenir à la marge) : on revient pas à pas vers le centre.
  const c = centreTerrain(t);
  for (let k = 1; k <= 60; k++) {
    const qx = x + ((c.x - x) * k) / 60, qz = z + ((c.z - z) * k) / 60;
    if (distanceRivage(t, qx, qz) >= marge) return { x: qx, z: qz };
  }
  return c;
}

// Les sommets se contournent : leur cœur (une part `coeurSommet` de l'ellipse) repousse le personnage (un disque
// de rayon r), qui glisse le long. Les collines, elles, se traversent.
export function contournerSommets(t: Terrain, p: Position, r: number = REGLES.monde.rayonPerso): Position {
  const k = REGLES.monde.relief.coeurSommet;
  let { x, z } = p;
  for (const b of t.reliefs) {
    if (b.type !== 'sommet') continue;
    const rx = b.rx * k + r, rz = b.rz * k + r;
    const dx = (x - b.x) / rx, dz = (z - b.z) / rz, d = Math.hypot(dx, dz);
    if (d >= 1) continue;
    if (d === 0) { z = b.z + rz; continue; }
    x = b.x + (dx / d) * rx; z = b.z + (dz / d) * rz;
  }
  return { x, z };
}

// Un point est-il dans le cœur d'un sommet (là où rien ne se pose et où personne ne marche) ?
export function dansSommet(t: Terrain, x: number, z: number, marge = 0): boolean {
  const k = REGLES.monde.relief.coeurSommet;
  return t.reliefs.some((b) => b.type === 'sommet' && Math.hypot((x - b.x) / (b.rx * k + marge), (z - b.z) / (b.rz * k + marge)) < 1);
}

// Tout ensemble : le personnage contourne les sommets, puis reste sur l'île : la terre, le sable de la plage et le
// bord de l'eau (il y met les pieds, pas plus).
export function tenirSurTerrain(t: Terrain, p: Position): Position {
  return resterSurTerrain(t, contournerSommets(t, p), limitePlage());
}

// Le contour décalé de `d` (vers le large si d > 0, vers l'intérieur si d < 0) : pour dessiner la plage et l'herbe.
export function decalerContour(contour: Terrain['contour'], d: number): [number, number][] {
  const n = contour.length;
  let aire = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) aire += contour[j][0] * contour[i][1] - contour[i][0] * contour[j][1];
  const s = aire > 0 ? 1 : -1; // le sens du tracé, pour savoir où est le large
  return contour.map(([x, z], i) => {
    const [ax, az] = contour[(i + n - 1) % n], [bx, bz] = contour[(i + 1) % n];
    const n1 = Math.hypot(x - ax, z - az) || 1, n2 = Math.hypot(bx - x, bz - z) || 1;
    // Les deux côtés qui se rejoignent ici, chacun avec sa direction « vers le large ».
    const u1x = ((z - az) / n1) * s, u1z = (-(x - ax) / n1) * s, u2x = ((bz - z) / n2) * s, u2z = (-(bx - x) / n2) * s;
    let mx = u1x + u2x, mz = u1z + u2z;
    const m = Math.hypot(mx, mz) || 1;
    mx /= m; mz /= m;
    const k = Math.min(2.5, 1 / Math.max(0.4, mx * u1x + mz * u1z)); // un coin pointu ne part pas trop loin
    return [x + mx * d * k, z + mz * d * k];
  });
}

// La plus grande distance du centre (0, 0) à la côte : la taille de l'île, pour la mer et la brume.
export function rayonTerrain(t: Terrain): number {
  return Math.max(...t.contour.map(([x, z]) => Math.hypot(x, z)));
}

// Le tour de l'île (le circuit du personnage d'événement) : `n` étapes qui longent la côte à `retrait` du rivage,
// en contournant les sommets.
export function circuitTerrain(t: Terrain, n: number, retrait: number): Position[] {
  const c = t.contour, long: number[] = [];
  let total = 0;
  for (let i = 0; i < c.length; i++) { const [ax, az] = c[i], [bx, bz] = c[(i + 1) % c.length]; long.push(Math.hypot(bx - ax, bz - az)); total += long[i]; }
  const out: Position[] = [];
  for (let k = 0; k < n; k++) {
    let reste = (k / n) * total, i = 0;
    while (reste > long[i]) { reste -= long[i]; i++; }
    const [ax, az] = c[i], [bx, bz] = c[(i + 1) % c.length], f = long[i] ? reste / long[i] : 0;
    let p = resterSurTerrain(t, { x: ax + (bx - ax) * f, z: az + (bz - az) * f }, retrait);
    // Dans un sommet : on le longe du côté de la mer.
    for (const b of t.reliefs) {
      if (b.type !== 'sommet') continue;
      const rx = b.rx * REGLES.monde.relief.coeurSommet + retrait / 2, rz = b.rz * REGLES.monde.relief.coeurSommet + retrait / 2;
      const dx = (p.x - b.x) / rx, dz = (p.z - b.z) / rz, d = Math.hypot(dx, dz);
      if (d < 1 && d > 0) p = { x: b.x + (dx / d) * rx, z: b.z + (dz / d) * rz };
    }
    if (distanceRivage(t, p.x, p.z) < REGLES.monde.margeBord) p = resterSurTerrain(t, p);
    const prec = out[out.length - 1];
    if (prec && Math.hypot(prec.x - p.x, prec.z - p.z) < 1) continue; // deux étapes confondues (une pointe étroite)
    out.push(p);
  }
  return out;
}
