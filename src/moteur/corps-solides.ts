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
/** Les mesures d'un corps : où sont ses articulations, ses rayons, ses longueurs (facultatif : le corps de référence). */
export interface Gabarit {
  pivots: { bassin: number; taille: number; cou: number; epaule: { x: number; y: number; z?: number }; coude: number; poignet: number; hanche: { x: number; y: number }; genou: number; cheville: number;
    coudeX?: number; poignetX?: number; chevilleX?: number; semelle?: number; /** De combien l'avant de la semelle est plus haut que le talon, pied « droit » (les chaussures des modèles rebiquent). */ semelleAvant?: number };
  rayons: Record<'bassin' | 'buste' | 'epaules' | 'tete' | 'bras' | 'avantBras' | 'cuisse' | 'tibia' | 'pied', number>;
  longueurs: Record<'bassin' | 'buste' | 'tete' | 'main' | 'pied', number>;
}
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

/** Où est un lutteur : ses pieds (`x`, `z`, en tailles), où il regarde (`face` : 0 vers +z), et s'il a roulé sur lui-même. */
export interface Place { x?: number; z: number; face: number; roule?: number }

/** Une jambe dans le monde. */
export interface Membre { hanche: V; genou: V; cheville: V; /** Un vecteur du repère du tibia (avant la cheville), vu du monde. */ tibia: (v: V) => V; /** L'axe autour duquel la cuisse avance ou recule. */ axe: V }
/** Le pied tourne autour de la cheville : pointe (x), de côté (y, `tournePied`), sur la tranche (z, `roulePied`). */
const dansPied = (v: V, p: Record<string, number>, cote: string): V => rotX(rotY(rotZ(v, p['roulePied' + cote] ?? 0), p['tournePied' + cote] ?? 0), -(p['pied' + cote] ?? 0));
/** Une jambe dans le monde : ses articulations et l'orientation du tibia (pour poser le pied : appuis.ts). */
export function jambeMonde(pose: PosePantin, z: number, face: number, gabarit: Gabarit, cote: 'Gauche' | 'Droit'): Membre {
  const P = gabarit.pivots, p = pose.pieces, sx = cote === 'Gauche' ? 1 : -1, J = cote === 'Droit' ? 'Droite' : 'Gauche';
  const tourner = (v: V): V => rotY(rotX(pose.roule ? rotY(v, pose.roule) : v, pose.penche), face + (pose.tourne ?? 0));
  const monde = (v: V): V => plus(tourner(v), [pose.cote ?? 0, pose.haut, z]);
  const ej = p['ecarteJambe' + J] ?? 0, j1 = -(p['jambe' + J] ?? 0), pli = p['tibia' + cote] ?? 0, vj = p['vrilleJambe' + J] ?? 0, haut = (v: V): V => rotX(rotZ(vj ? rotY(v, sx * vj) : v, sx * ej), j1);
  const hanche: V = [sx * P.hanche.x, P.hanche.y, 0], genou = plus(hanche, haut([0, -P.genou, 0])), cheville = plus(genou, haut(rotX([sx * (P.chevilleX ?? 0), -P.cheville, 0], pli)));
  return { hanche: monde(hanche), genou: monde(genou), cheville: monde(cheville), tibia: (v) => tourner(haut(rotX(v, pli))), axe: tourner([1, 0, 0]) };
}

/**
 * Les boudins d'un lutteur, en tailles. `z` : où sont ses pieds sur la ligne d'attaque ; `face` : 0 s'il regarde
 * vers +z (l'attaquant), π vers -z (le défenseur). Gauche : +x quand il regarde vers +z. `cote` de la pose : décalé vers +x.
 * Pour le relevé, `z` peut être une place complète (pieds n'importe où, corps roulé sur lui-même).
 */
export function boudins(pose: PosePantin, z: number | Place, face = 0, gabarit: Gabarit = S): Boudin[] {
  const P = gabarit.pivots, R = gabarit.rayons, L = gabarit.longueurs, ez = P.epaule.z ?? 0, p = pose.pieces, ang = (n: string) => p[n] ?? 0;
  const ou: Place = typeof z === 'number' ? { z, face } : z, roule = ou.roule ?? pose.roule ?? 0;
  // Du repère du corps (pieds à l'origine) au monde : il roule sur lui-même, penche autour de ses pieds, se tourne, puis se place.
  const monde = (v: V): V => plus(rotY(rotX(roule ? rotY(v, roule) : v, pose.penche), ou.face + (pose.tourne ?? 0)), [(ou.x ?? 0) + (pose.cote ?? 0), pose.haut, ou.z]);
  const sortie: Boudin[] = [];
  const ajoute = (nom: string, a: V, b: V, r: number) => sortie.push({ nom, a: monde(a), b: monde(b), r });
  ajoute('bassin', [-L.bassin, P.bassin, 0], [L.bassin, P.bassin, 0], R.bassin);
  // Le buste plie à la taille, se tourne et s'incline sur le côté (tourné : positif vers sa gauche ; incliné : vers sa droite) ; la tête et les bras suivent.
  const taille: V = [0, P.taille, 0], dansBuste = (v: V): V => plus(taille, rotX(rotY(rotZ(moins(v, taille), ang('inclineBuste')), ang('tourneBuste')), ang('buste')));
  ajoute('buste', dansBuste([0, P.taille + 0.03, 0]), dansBuste([0, P.taille + 0.03 + L.buste, 0]), R.buste);
  // La ligne des épaules : c'est elle qui percute (l'épaule dans les cuisses), pas le bras.
  ajoute('epaules', dansBuste([-P.epaule.x, P.epaule.y, ez]), dansBuste([P.epaule.x, P.epaule.y, ez]), R.epaules);
  const cou: V = [0, P.cou, 0];
  ajoute('tete', dansBuste(plus(cou, rotX([0, 0.05, 0], ang('tete')))), dansBuste(plus(cou, rotX([0, 0.05 + L.tete, 0], ang('tete')))), R.tete);
  for (const [k, cote] of BRAS.entries()) {
    const sx = k === 0 ? 1 : -1;
    // Un membre : il s'écarte d'abord sur le côté (autour de z), puis part vers l'avant (autour de x) ; son second
    // morceau (avant-bras, tibia) plie ensuite autour de x. `vrille` : il tourne sur lui-même (positif : le genou ou le coude s'ouvre).
    const haut = (v: V, ecarte: number, avance: number, vrille: number): V => rotX(rotZ(vrille ? rotY(v, sx * vrille) : v, sx * ecarte), avance);
    const epaule: V = [sx * P.epaule.x, P.epaule.y, ez], eb = ang('ecarteBras' + cote), a1 = -ang('bras' + cote), vb = ang('vrilleBras' + cote);
    const coude = plus(epaule, haut([sx * (P.coudeX ?? 0), -P.coude, 0], eb, a1, vb)), main = plus(coude, haut(rotX([sx * (P.poignetX ?? 0), -P.poignet - L.main, 0], -ang('avantBras' + cote)), eb, a1, vb));
    ajoute('bras' + cote, dansBuste(epaule), dansBuste(coude), R.bras);
    ajoute('avantBras' + cote, dansBuste(coude), dansBuste(main), R.avantBras);
    const J = cote === 'Droit' ? 'Droite' : 'Gauche', ej = ang('ecarteJambe' + J), j1 = -ang('jambe' + J), pli = ang('tibia' + cote), vj = ang('vrilleJambe' + J);
    const hanche: V = [sx * P.hanche.x, P.hanche.y, 0];
    const genou = plus(hanche, haut([0, -P.genou, 0], ej, j1, vj)), cheville = plus(genou, haut(rotX([sx * (P.chevilleX ?? 0), -P.cheville, 0], pli), ej, j1, vj));
    ajoute('cuisse' + cote, hanche, genou, R.cuisse);
    ajoute('tibia' + cote, genou, cheville, R.tibia);
    const pied = (v: V): V => plus(cheville, haut(rotX(dansPied(v, p, cote), pli), ej, j1, vj)), semelle = -(P.semelle ?? 0);
    ajoute('pied' + cote, pied([0, semelle, 0]), pied([0, semelle + (P.semelleAvant ?? 0), L.pied]), R.pied);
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

const NOMS_BRAS = BRAS.map((cote) => ['bras' + cote, 'avantBras' + cote, 'ecarteBras' + cote]);
/** Va de `avant` vers `voulu`, sans faire plus de `pas`. */
const sansSaut = (avant: number, voulu: number, pas: number) => avant + Math.max(-pas, Math.min(pas, voulu - avant));

/**
 * Dégage les bras de `moi` qui traversent `autre` : épaule et coude tournés le moins possible. `fabrique` : les boudins
 * de `moi` pour une pose donnée. `avant` : les écarts de l'image d'avant (le bras repart de là et ne saute pas : il
 * glisse, à `vitesseBras` au plus). Rend les angles changés, et leurs écarts avec la pose écrite.
 */
export function degagerBras(moi: PosePantin, fabrique: (p: PosePantin) => Boudin[], autre: Boudin[], avant?: { ecarts: Record<string, number>; dt: number }): { pieces: Record<string, number>; ecarts: Record<string, number> } {
  const pieces = { ...moi.pieces }, ecarts: Record<string, number> = {};
  const permis = (n: string, v: number, depuis: number) => (n.startsWith('avantBras') ? v >= Math.min(0, depuis) && v <= Math.max(2.4, depuis) // un coude ne plie que dans un sens
    : n.startsWith('ecarteBras') ? v >= Math.min(S.ecarteBras[0], depuis) && v <= Math.max(S.ecarteBras[1], depuis) : true); // une épaule ne s'ouvre pas sans fin
  for (const noms of NOMS_BRAS) {
    // Trois façons de bouger : l'épaule vers l'avant ou l'arrière, l'épaule sur le côté (le bras passe par l'extérieur), le coude.
    const membres = noms.slice(0, 2), ecrit = noms.map((n) => moi.pieces[n] ?? 0);
    const repris = noms.map((n) => avant?.ecarts[n] ?? 0);
    if (repris.some((e) => e)) noms.forEach((n, i) => { const v = ecrit[i] + repris[i]; if (permis(n, v, ecrit[i])) pieces[n] = v; });
    const cout = () => {
      const b = fabrique({ ...moi, pieces }).filter((x) => membres.includes(x.nom));
      return somme(b, autre) + S.fidelite * noms.reduce((t, n, i) => t + Math.abs((pieces[n] ?? 0) - ecrit[i]), 0);
    };
    let mieux = cout();
    if (mieux > 1e-9) for (const pas of S.pasBras) for (let tour = 0; tour < 4; tour++) {
      let bouge = false;
      for (const [i, n] of noms.entries()) for (const sens of [1, -1]) {
        const v0 = pieces[n] ?? 0;
        if (!permis(n, v0 + sens * pas, ecrit[i])) continue;
        pieces[n] = v0 + sens * pas;
        const c = cout();
        if (c < mieux - 1e-9) { mieux = c; bouge = true; } else if (n in moi.pieces || v0) pieces[n] = v0; else delete pieces[n];
      }
      if (!bouge) break;
    }
    noms.forEach((n, i) => {
      let e = (pieces[n] ?? 0) - ecrit[i];
      if (avant) e = sansSaut(avant.ecarts[n] ?? 0, e, S.vitesseBras * avant.dt);
      if (Math.abs(e) < 1e-9) { if (n in moi.pieces) pieces[n] = ecrit[i]; else delete pieces[n]; return; }
      pieces[n] = ecrit[i] + e; ecarts[n] = e;
    });
  }
  return { pieces, ecarts };
}

/** Ce que les corps solides ont fait à l'image d'avant : pour que rien ne saute d'une image à l'autre. `dt` : le temps
 *  écoulé depuis (secondes). `d` : le déplacement de l'attaquant (côté, haut, avant). */
export interface MemoireSolide { dt: number; d: V; leve?: number; bras: { attaquant: Record<string, number>; defenseur: Record<string, number> } }
const reprise = (m: MemoireSolide | undefined, qui: 'attaquant' | 'defenseur') => (m ? { ecarts: m.bras[qui], dt: m.dt } : undefined);
const deplacer = (b: Boudin[], d: V): Boudin[] => b.map((x) => ({ ...x, a: plus(x.a, d), b: plus(x.b, d) }));

/** Ce que les corps solides changent à une pose : l'attaquant repoussé (tailles), et les bras dégagés des deux. */
export interface PoseSolide { pose: PoseAction; recule: number; monte: number; cote: number; leve: number; memoire: MemoireSolide }

/**
 * La pose rendue solide. L'attaquant est à z = 0 et regarde le défenseur, posé à `pose.ecart`.
 * `recule` : de combien l'attaquant est repoussé loin de l'autre ; `monte` : de combien il est soulevé ; `cote` : de
 * combien il glisse sur le côté (déjà compté dans le `cote` de sa pose) ; `leve` : de combien le défenseur est soulevé
 * quand il passe par-dessus (déjà compté dans son `haut`). `avant` : la mémoire de l'image d'avant (rien :
 * image seule, pour un essai ou une photo) : le déplacement et les bras glissent au lieu de sauter.
 */
export function rendreSolide(pose: PoseAction, avant?: MemoireSolide): PoseSolide {
  const troncs = (b: Boudin[]) => b.filter((x) => dur(x.nom));
  // Le déplacement de l'attaquant : par le plus court chemin (en arrière, sur le côté, ou vers le haut s'il est sur l'autre ;
  // jamais dans le sol). `leve` : quand c'est l'autre qui est au-dessus (il passe par-dessus pendant une projection),
  // c'est lui qui est soulevé.
  let dx = 0, dy = 0, dz = 0, leve = 0, coince = false;
  const place = (): PosePantin => ({ ...pose.attaquant, haut: pose.attaquant.haut + dy, cote: (pose.attaquant.cote ?? 0) + dx });
  const pose2 = (): PosePantin => ({ ...pose.defenseur, haut: pose.defenseur.haut + leve });
  const milieu = (bs: Boudin[]) => { const x = bs.find((y) => y.nom === 'bassin')!; return fois(plus(x.a, x.b), 0.5); };
  // Un attaquant debout face à un adversaire debout ne décolle jamais : il n'est soulevé que s'il est couché sur
  // l'autre, ou si l'autre est couché par terre sous lui (il s'agenouille dessus).
  const allonge = (p: PosePantin) => Math.abs(Math.sin(p.penche)) > Math.sin(S.couche);
  const couche = allonge(pose.attaquant) || (allonge(pose.defenseur) && pose.defenseur.haut < S.auSol);
  for (let k = 0; k < S.tours; k++) {
    const att = troncs(boudins(place(), dz, 0)), defTronc = troncs(boudins(pose2(), pose.ecart, Math.PI));
    // Jambes contre jambes : on laisse (en lutte les jambes s'emmêlent, et elles passent à côté les unes des autres).
    let pire: { de: number; vers: V } | null = null;
    for (const x of att) for (const y of defTronc) {
      if (jambe(x.nom) && jambe(y.nom)) continue;
      const e = enfoncement(x, y);
      if (e.de > S.tolerance && (!pire || e.de > pire.de)) pire = e;
    }
    if (!pire) break;
    const de = pire.de - S.tolerance + 1e-4;
    // L'autre est au-dessus : c'est lui qui est soulevé.
    if (pire.vers[1] < -S.dessus) { leve += de; continue; }
    // De quel côté est l'autre : on ne passe jamais à travers lui.
    const cote = Math.sign(milieu(defTronc)[2] - milieu(att)[2]) || 1;
    // Vers le haut seulement s'il est vraiment sur l'autre (deux lutteurs debout qui se penchent l'un vers l'autre
    // reculent, ils ne décollent pas) ; jamais vers le sol ; coincé entre deux pièces (poussé à gauche puis à droite),
    // il ne glisse plus sur le côté : il recule.
    const v: V = [pire.vers[0], pire.vers[1] > S.dessus && couche ? pire.vers[1] : 0, cote > 0 ? Math.min(0, pire.vers[2]) : Math.max(0, pire.vers[2])];
    if (v[0] * dx < 0) { v[0] = 0; coince = true; }
    if (coince) v[0] = 0;
    const n = Math.hypot(v[0], v[1], v[2]);
    if (n < 0.3) { dz -= cote * de; continue; }
    dx += v[0] * de / n; dy += v[1] * de / n; dz += v[2] * de / n;
  }
  if (avant) { const pas = S.vitesse * avant.dt; dx = sansSaut(avant.d[0], dx, pas); dy = Math.max(0, sansSaut(avant.d[1], dy, pas)); dz = sansSaut(avant.d[2], dz, pas); leve = Math.max(0, sansSaut(avant.leve ?? 0, leve, pas)); }
  const recule = -dz, monte = dy, cote = dx;
  const attaquant: PosePantin = place();
  const def = boudins(pose2(), pose.ecart, Math.PI);
  const brasA = degagerBras(attaquant, (p) => boudins(p, -recule, 0), def, reprise(avant, 'attaquant'));
  attaquant.pieces = brasA.pieces;
  const defenseur: PosePantin = pose2();
  const brasD = degagerBras(defenseur, (p) => boudins(p, pose.ecart, Math.PI), boudins(attaquant, -recule, 0), reprise(avant, 'defenseur'));
  defenseur.pieces = brasD.pieces;
  return { pose: { ...pose, attaquant, defenseur }, recule, monte, cote, leve, memoire: { dt: 0, d: [dx, dy, dz], leve, bras: { attaquant: brasA.ecarts, defenseur: brasD.ecarts } } };
}

/** Un lutteur pendant le relevé : sa pose (avec `roule`), et où il est (tailles). */
export interface CorpsPlace { pose: PosePantin & { roule?: number }; x: number; z: number; face: number }
/** Le relevé rendu solide : `d` : de combien déplacer l'attaquant (côté x, haut, z ; tailles) ; les pièces des deux (bras dégagés). */
export interface ReleveSolide { d: V; attaquant: Record<string, number>; defenseur: Record<string, number>; memoire: MemoireSolide }

/**
 * Le relevé rendu solide (Corentin, 11/12/2026) : pendant que les deux se relèvent, ils ne se traversent pas. C'est
 * l'attaquant (celui du dessus) qui cède : il est soulevé ou poussé de côté par l'autre qui s'assoit ou se redresse,
 * jamais enfoncé dans le sol ; coincé dessous, il est poussé loin du bassin de l'autre. Les bras des deux se posent
 * au lieu de traverser. Loin l'un de l'autre : rien ne change.
 */
export function releveSolide(attaquant: CorpsPlace, defenseur: CorpsPlace, avant?: MemoireSolide): ReleveSolide {
  const lieu = (c: CorpsPlace): Place => ({ x: c.x, z: c.z, face: c.face, roule: c.pose.roule });
  const rien: ReleveSolide = { d: [0, 0, 0], attaquant: attaquant.pose.pieces, defenseur: defenseur.pose.pieces, memoire: { dt: 0, d: [0, 0, 0], bras: { attaquant: {}, defenseur: {} } } };
  const suivi = !!avant && (avant.d.some((v) => v) || Object.keys(avant.bras.attaquant).length + Object.keys(avant.bras.defenseur).length > 0);
  if (!suivi && Math.hypot(attaquant.x - defenseur.x, attaquant.z - defenseur.z) > S.portee) return rien;
  const def = boudins(defenseur.pose, lieu(defenseur), 0), defTronc = def.filter((x) => dur(x.nom));
  const att0 = boudins(attaquant.pose, lieu(attaquant), 0), tronc0 = att0.filter((x) => dur(x.nom));
  const bassin = def.find((x) => x.nom === 'bassin')!, centre = fois(plus(bassin.a, bassin.b), 0.5);
  let d: V = [0, 0, 0];
  for (let k = 0; k < S.tours; k++) {
    const att = deplacer(tronc0, d);
    let pire: { de: number; vers: V } | null = null;
    for (const x of att) for (const y of defTronc) {
      if (jambe(x.nom) && jambe(y.nom)) continue;
      const e = enfoncement(x, y);
      if (e.de > S.tolerance && (!pire || e.de > pire.de)) pire = e;
    }
    if (!pire) break;
    const de = pire.de - S.tolerance + 1e-4;
    let v: V = [pire.vers[0], Math.max(0, pire.vers[1]), pire.vers[2]];
    if (Math.hypot(v[0], v[1], v[2]) < 0.3) { // poussé vers le sol : il sort à plat, loin du bassin de l'autre
      const a = att.find((x) => x.nom === 'bassin')!, m = fois(plus(a.a, a.b), 0.5);
      v = [m[0] - centre[0], 0, m[2] - centre[2]];
      if (Math.hypot(v[0], v[2]) < 1e-6) v = [Math.sin(attaquant.face + Math.PI), 0, Math.cos(attaquant.face + Math.PI)];
    }
    const n = Math.hypot(v[0], v[1], v[2]);
    d = plus(d, fois(v, de / n));
  }
  if (avant) { const pas = S.vitesse * avant.dt; d = [sansSaut(avant.d[0], d[0], pas), Math.max(0, sansSaut(avant.d[1], d[1], pas)), sansSaut(avant.d[2], d[2], pas)]; }
  const brasA = degagerBras(attaquant.pose, (p) => deplacer(boudins(p, lieu(attaquant), 0), d), def, reprise(avant, 'attaquant'));
  const attFinal = deplacer(boudins({ ...attaquant.pose, pieces: brasA.pieces }, lieu(attaquant), 0), d);
  const brasD = degagerBras(defenseur.pose, (p) => boudins(p, lieu(defenseur), 0), attFinal, reprise(avant, 'defenseur'));
  return { d, attaquant: brasA.pieces, defenseur: brasD.pieces, memoire: { dt: 0, d, bras: { attaquant: brasA.ecarts, defenseur: brasD.ecarts } } };
}

/** Une action dont les corps sont solides (REGLES.monde.action.actions[…].solide). */
export const actionSolide = (action: string): boolean => !!REGLES.monde.action.actions[action]?.solide;
