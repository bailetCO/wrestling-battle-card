// Les corps solides (Corentin, 11/12/2026) : pendant une action, les deux lutteurs ne se traversent plus.
// Règles sans affichage. Chiffres : REGLES.monde.action.solide (src/moteur/config.ts).
//
// Chaque pièce du corps est un boudin (deux bouts et un rayon). À partir de la pose écrite à la main, on calcule où
// sont les boudins des deux lutteurs, puis :
// 1. si les corps (tête, buste, bassin, jambes : tout sauf les bras) se traversent, l'attaquant est repoussé (en arrière, ou vers le
//    haut s'il est sur l'autre) jusqu'au simple contact : c'est l'impact ;
// 2. un bras qui traverse l'autre est dégagé : on tourne l'épaule et le coude, le moins possible, jusqu'à ce que
//    la main se pose dessus au lieu de passer à travers.
// Le défenseur ne bouge pas (il subit) ; sa chute « physique » est une étape à part.
import { REGLES } from './config';
import type { PoseAction, PosePantin } from './action-monde';

const S = REGLES.monde.action.solide;
type V = [number, number, number];
/** Un boudin : ses deux bouts, son rayon, la pièce qu'il représente. */
export interface Boudin { nom: string; a: V; b: V; r: number }

const rotX = (v: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
const rotZ = (v: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
const rotY = (v: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const fois = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const scal = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Les pièces dures : tout sauf les bras (eux se dégagent en tournant, étape 2). */
const dur = (nom: string) => !nom.includes('ras');
const jambe = (nom: string) => /^(cuisse|tibia|pied)/.test(nom);
/** Deux pièces qui ont le droit de se croiser : jambe contre jambe. */
export const seCroisent = (x: string, y: string) => jambe(x) && jambe(y);
const BRAS = ['Gauche', 'Droit'] as const;

/**
 * Les boudins d'un lutteur, en tailles. `z` : où sont ses pieds sur la ligne d'attaque ; `face` : 0 s'il regarde
 * vers +z (l'attaquant), π vers -z (le défenseur). Gauche : +x quand il regarde vers +z. `cote` de la pose : décalé vers +x.
 */
export function boudins(pose: PosePantin, z: number, face: number): Boudin[] {
  const P = S.pivots, R = S.rayons, L = S.longueurs, p = pose.pieces, ang = (n: string) => p[n] ?? 0;
  // Du repère du corps (pieds à l'origine) au monde : il penche autour de ses pieds, se tourne, puis se place.
  const monde = (v: V): V => plus(rotY(rotX(v, pose.penche), face + (pose.tourne ?? 0)), [pose.cote ?? 0, pose.haut, z]);
  const sortie: Boudin[] = [];
  const ajoute = (nom: string, a: V, b: V, r: number) => sortie.push({ nom, a: monde(a), b: monde(b), r });
  ajoute('bassin', [-L.bassin, P.bassin, 0], [L.bassin, P.bassin, 0], R.bassin);
  // Le buste plie à la taille ; la tête et les bras suivent.
  const taille: V = [0, P.taille, 0], dansBuste = (v: V): V => plus(taille, rotX(moins(v, taille), ang('buste')));
  ajoute('buste', dansBuste([0, P.taille + 0.03, 0]), dansBuste([0, P.taille + 0.03 + L.buste, 0]), R.buste);
  // La ligne des épaules : c'est elle qui percute (l'épaule dans les cuisses), pas le bras.
  ajoute('epaules', dansBuste([-P.epaule.x, P.epaule.y, 0]), dansBuste([P.epaule.x, P.epaule.y, 0]), R.epaules);
  const cou: V = [0, P.cou, 0];
  ajoute('tete', dansBuste(plus(cou, rotX([0, 0.05, 0], ang('tete')))), dansBuste(plus(cou, rotX([0, 0.05 + L.tete, 0], ang('tete')))), R.tete);
  for (const [k, cote] of BRAS.entries()) {
    const sx = k === 0 ? 1 : -1;
    // Un membre : il s'écarte d'abord sur le côté (autour de z), puis part vers l'avant (autour de x) ; son second
    // morceau (avant-bras, tibia) plie ensuite autour de x.
    const haut = (v: V, ecarte: number, avance: number): V => rotX(rotZ(v, sx * ecarte), avance);
    const epaule: V = [sx * P.epaule.x, P.epaule.y, 0], eb = ang('ecarteBras' + cote), a1 = -ang('bras' + cote);
    const coude = plus(epaule, haut([0, -P.coude, 0], eb, a1)), main = plus(coude, haut(rotX([0, -P.poignet - L.main, 0], -ang('avantBras' + cote)), eb, a1));
    ajoute('bras' + cote, dansBuste(epaule), dansBuste(coude), R.bras);
    ajoute('avantBras' + cote, dansBuste(coude), dansBuste(main), R.avantBras);
    const J = cote === 'Droit' ? 'Droite' : 'Gauche', ej = ang('ecarteJambe' + J), j1 = -ang('jambe' + J), pli = ang('tibia' + cote);
    const hanche: V = [sx * P.hanche.x, P.hanche.y, 0];
    const genou = plus(hanche, haut([0, -P.genou, 0], ej, j1)), cheville = plus(genou, haut(rotX([0, -P.cheville, 0], pli), ej, j1));
    ajoute('cuisse' + cote, hanche, genou, R.cuisse);
    ajoute('tibia' + cote, genou, cheville, R.tibia);
    ajoute('pied' + cote, cheville, plus(cheville, haut(rotX([0, 0, L.pied], pli - ang('pied' + cote)), ej, j1)), R.pied);
  }
  return sortie;
}

/** Les deux points les plus proches de deux segments (un sur chacun). */
function plusProches(p1: V, q1: V, p2: V, q2: V): [V, V] {
  const d1 = moins(q1, p1), d2 = moins(q2, p2), r = moins(p1, p2), a = scal(d1, d1), e = scal(d2, d2), f = scal(d2, r);
  const borne = (x: number) => Math.min(1, Math.max(0, x));
  let s = 0, t = 0;
  if (a <= 1e-12 && e <= 1e-12) { /* deux points */ } else if (a <= 1e-12) t = borne(f / e);
  else {
    const c = scal(d1, r);
    if (e <= 1e-12) s = borne(-c / a);
    else {
      const b = scal(d1, d2), den = a * e - b * b;
      s = den > 1e-12 ? borne((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = borne(-c / a); } else if (t > 1) { t = 1; s = borne((b - c) / a); }
    }
  }
  return [plus(p1, fois(d1, s)), plus(p2, fois(d2, t))];
}

/** De combien deux boudins s'enfoncent l'un dans l'autre (négatif : ils ne se touchent pas), et dans quel sens pousser le premier. */
export function enfoncement(x: Boudin, y: Boudin): { de: number; vers: V } {
  const [c1, c2] = plusProches(x.a, x.b, y.a, y.b), d = moins(c1, c2), l = Math.hypot(d[0], d[1], d[2]);
  return { de: x.r + y.r - l, vers: l > 1e-9 ? fois(d, 1 / l) : [0, 1, 0] };
}

/** Le pire enfoncement entre deux groupes de boudins (au-delà de la tolérance) ; null : rien ne se traverse. */
export function pireEnfoncement(xs: Boudin[], ys: Boudin[]): { de: number; vers: V; x: string; y: string } | null {
  let pire: { de: number; vers: V; x: string; y: string } | null = null;
  for (const x of xs) for (const y of ys) {
    const e = enfoncement(x, y);
    if (e.de > S.tolerance && (!pire || e.de > pire.de)) pire = { ...e, x: x.nom, y: y.nom };
  }
  return pire;
}

const somme = (xs: Boudin[], ys: Boudin[]) => { let t = 0; for (const x of xs) for (const y of ys) t += Math.max(0, enfoncement(x, y).de - S.tolerance); return t; };

/** Dégage les bras de `moi` qui traversent `autre` : épaule et coude tournés le moins possible. Rend les angles changés. */
function degagerBras(moi: PosePantin, z: number, face: number, autre: Boudin[]): Record<string, number> {
  const pieces = { ...moi.pieces };
  for (const cote of BRAS) {
    const noms = ['bras' + cote, 'avantBras' + cote], depart = noms.map((n) => pieces[n] ?? 0);
    const cout = () => {
      const b = boudins({ ...moi, pieces }, z, face).filter((x) => noms.includes(x.nom));
      return somme(b, autre) + S.fidelite * noms.reduce((t, n, i) => t + Math.abs((pieces[n] ?? 0) - depart[i]), 0);
    };
    let mieux = cout();
    if (mieux <= 1e-9) continue;
    for (const pas of S.pasBras) for (let tour = 0; tour < 4; tour++) {
      let bouge = false;
      for (const n of noms) for (const sens of [1, -1]) {
        const avant = pieces[n] ?? 0;
        pieces[n] = avant + sens * pas;
        if (n.startsWith('avantBras') && (pieces[n] < 0 || pieces[n] > 2.4)) { pieces[n] = avant; continue; } // un coude ne plie que dans un sens
        const c = cout();
        if (c < mieux - 1e-9) { mieux = c; bouge = true; } else pieces[n] = avant;
      }
      if (!bouge) break;
    }
  }
  return pieces;
}

/** Ce que les corps solides changent à une pose : l'attaquant repoussé (tailles), et les bras dégagés des deux. */
export interface PoseSolide { pose: PoseAction; recule: number; monte: number; cote: number }

/**
 * La pose rendue solide. L'attaquant est à z = 0 et regarde le défenseur, posé à `pose.ecart`.
 * `recule` : de combien l'attaquant est repoussé loin de l'autre ; `monte` : de combien il est soulevé ; `cote` : de
 * combien il glisse sur le côté (déjà compté dans le `cote` de sa pose).
 */
export function rendreSolide(pose: PoseAction): PoseSolide {
  const troncs = (b: Boudin[]) => b.filter((x) => dur(x.nom));
  const def = boudins(pose.defenseur, pose.ecart, Math.PI), defTronc = troncs(def);
  // Le déplacement de l'attaquant : par le plus court chemin (en arrière, sur le côté, ou vers le haut ; jamais dans le sol).
  let dx = 0, dy = 0, dz = 0, coince = false;
  const place = (): PosePantin => ({ ...pose.attaquant, haut: pose.attaquant.haut + dy, cote: (pose.attaquant.cote ?? 0) + dx });
  for (let k = 0; k < S.tours; k++) {
    const att = troncs(boudins(place(), dz, 0));
    // Jambes contre jambes : on laisse (en lutte les jambes s'emmêlent, et elles passent à côté les unes des autres).
    let pire: { de: number; vers: V } | null = null;
    for (const x of att) for (const y of defTronc) {
      if (jambe(x.nom) && jambe(y.nom)) continue;
      const e = enfoncement(x, y);
      if (e.de > S.tolerance && (!pire || e.de > pire.de)) pire = e;
    }
    if (!pire) break;
    const de = pire.de - S.tolerance + 1e-4;
    // Jamais vers le sol, jamais à travers l'autre (vers l'avant) ; coincé entre deux pièces (poussé à gauche puis à
    // droite), il ne glisse plus sur le côté : il recule.
    const v: V = [pire.vers[0], Math.max(0, pire.vers[1]), Math.min(0, pire.vers[2])];
    if (v[0] * dx < 0) { v[0] = 0; coince = true; }
    if (coince) v[0] = 0;
    const n = Math.hypot(v[0], v[1], v[2]);
    if (n < 0.3) { dz -= de; continue; }
    dx += v[0] * de / n; dy += v[1] * de / n; dz += v[2] * de / n;
  }
  const recule = -dz, monte = dy, cote = dx;
  const attaquant: PosePantin = place();
  attaquant.pieces = degagerBras(attaquant, -recule, 0, def);
  const defenseur: PosePantin = { ...pose.defenseur };
  defenseur.pieces = degagerBras(defenseur, pose.ecart, Math.PI, boudins(attaquant, -recule, 0));
  return { pose: { ...pose, attaquant, defenseur }, recule, monte, cote };
}

/** Une action dont les corps sont solides (REGLES.monde.action.actions[…].solide). */
export const actionSolide = (action: string): boolean => !!REGLES.monde.action.actions[action]?.solide;
