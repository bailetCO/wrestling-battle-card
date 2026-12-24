// Le lecteur de clips à deux (combats 3D, lot 0, étape 2 ; Corentin, 14/12/2026 ; docs/monde-ouvert/plan-combats-3d.md).
// Une prise est jouée par les deux lutteurs à la fois, sur la même horloge, en 4 versions : réussie, bloquée, contrée,
// écrasée. Les poses sont relevées image par image sur les vidéos de Corentin (lot 1 ; outils/clips/).
// Sans aucun affichage : la scène 3D lit ces poses (mêmes pièces que src/moteur/action-monde.ts).
// - les versions bloquée et contrée suivent la réussie jusqu'à `branche`, puis leurs propres poses clés ;
// - le recalage : l'attaquant part de là où il est vraiment et se cale sur la place prévue en `recalS` secondes ;
// - les mains posées (IK) : la main va chercher un point du corps de l'autre (calcul des corps : corps-solides.ts) ;
// - au sol : le point le plus bas du corps touche le tapis, sauf quand il est porté (hauteur du bassin écrite).
// Chiffres : REGLES.combat3d.clips.
import { REGLES } from './config';
import { ACTIONS, type CorpsCle, type MainPosee, type PoseEcrite, type PoseVideo } from './clips-releves';
import type { PoseAction, PosePantin } from './action-monde';
import { boudins, degagerBras, enfoncement, type Boudin } from './corps-solides';
import { chutes, hauteurChute, lisserJambes, pasLeves, poserPieds, rebond, secousse } from './appuis';

const C = REGLES.combat3d.clips;
export type Version = 'reussie' | 'bloquee' | 'contree' | 'ecrasee';
/** `ecrasee` : la défense (Corentin, 14/12) ; `bloquee` : même famille, personne ne marque (voir versionDuDuel). */
export const VERSIONS: readonly Version[] = ['reussie', 'bloquee', 'contree', 'ecrasee'];
/** Les versions relevées d'une prise (un geste de poussée n'en a qu'une). */
export const versionsDe = (action: string): readonly Version[] => VERSIONS.filter((v) => ACTIONS[action]?.poses[v]?.length);

/** L'issue d'un duel du combat : l'attaque passe, la défense gagne, le contre gagne, même famille sans point, ou rien. */
export type IssueDuel = 'attaque' | 'defense' | 'contre' | 'memeFamille' | 'rien';
/** La version de la prise à jouer pour une issue (REGLES.combat3d.clips.versionParIssue) ; null : rien à jouer. */
export const versionDuDuel = (issue: IssueDuel): Version | null => (C.versionParIssue[issue] as Version | undefined) ?? null;
type Qui = 'attaquant' | 'defenseur';

const doux = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const entre = (a: number, b: number, k: number) => a + (b - a) * k;
function melanger(a: PosePantin, b: PosePantin, k: number): PosePantin {
  const pieces: Record<string, number> = {};
  for (const n of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[n] = entre(a.pieces[n] ?? 0, b.pieces[n] ?? 0, k);
  return { haut: entre(a.haut, b.haut, k), penche: entre(a.penche, b.penche, k), tourne: entre(a.tourne ?? 0, b.tourne ?? 0, k), cote: entre(a.cote ?? 0, b.cote ?? 0, k), roule: entre(a.roule ?? 0, b.roule ?? 0, k), pieces };
}

/** Une prise jouable en clip à deux (REGLES.combat3d.clips). */
/** Une scène d'un lutteur seul (entrée, victoire, défaite, rituel). */
export const estSolo = (action: string): boolean => !!ACTIONS[action]?.solo;
export const clipExiste = (action: string): boolean => !!ACTIONS[action];

// ---------- Les prises relevées sur une vidéo (lot 1) ----------
// Les corps sont placés par leur bassin (PoseVideo, config.ts) : quand un corps est porté ou se retourne, c'est le bassin
// qui suit un chemin lisse, pas les pieds. Entre les poses clés, une courbe qui ne s'arrête pas à chaque pose et ne
// dépasse jamais les valeurs écrites (Fritsch-Carlson) : le mouvement coule au lieu d'avancer par à-coups.

/** Les poses clés d'une version : la réussie en entier ; les autres, la réussie jusqu'à la `branche`, puis les leurs. */
export function clesVideo(action: string, version: Version): readonly PoseVideo[] {
  if (!estSolo(action)) return clesEcrites(action, version) as readonly PoseVideo[];
  // Un lutteur seul : l'autre, jamais montré, attend debout à sa place.
  const ecrites = ACTIONS[action].poses.reussie;
  let cles = solos.get(ecrites);
  if (!cles) solos.set(ecrites, (cles = ecrites.map((p) => ({ ...p, defenseur: ABSENT }))));
  return cles;
}
const ABSENT: CorpsCle = { bassin: [0, REGLES.combat3d.fichiers.ecartDepart], penche: 0, pieces: {} };
const solos = new WeakMap<object, PoseVideo[]>();
function clesEcrites(action: string, version: Version): readonly PoseEcrite[] {
  const c = ACTIONS[action], v = c.poses;
  return version === 'reussie' || !v[version] ? v.reussie : [...v.reussie.filter((p) => p.t <= c.branche + 1e-9), ...(v[version] ?? [])];
}
/** La valeur à l'instant `t` d'une courbe qui passe par les points (ts, vs), sans dépasser ni s'arrêter. */
export function courbe(ts: readonly number[], vs: readonly number[], t: number): number {
  const n = ts.length;
  if (n === 1 || t <= ts[0]) return vs[0];
  if (t >= ts[n - 1]) return vs[n - 1];
  let i = 0; while (t > ts[i + 1]) i++;
  const h = (k: number) => ts[k + 1] - ts[k], d = (k: number) => (vs[k + 1] - vs[k]) / h(k);
  const pente = (k: number) => { // départ et arrivée en douceur ; un sommet est plat
    if (k === 0 || k === n - 1 || d(k - 1) * d(k) <= 0) return 0;
    const a = 2 * h(k) + h(k - 1), b = h(k) + 2 * h(k - 1);
    return (a + b) / (a / d(k - 1) + b / d(k));
  };
  const H = h(i), k = (t - ts[i]) / H, k2 = k * k, k3 = k2 * k;
  return vs[i] * (2 * k3 - 3 * k2 + 1) + H * pente(i) * (k3 - 2 * k2 + k) + vs[i + 1] * (3 * k2 - 2 * k3) + H * pente(i + 1) * (k3 - k2);
}
/** Les mesures des vrais modèles à squelette (les mains se posent là où on les voit). */
const G = C.gabarit;
const BASSIN = G.pivots.bassin;
/** La hauteur du bassin d'une pose clé posée sur le tapis. */
const bassinAuSol = (c: CorpsCle) => poserPieds({ haut: 0, penche: c.penche, roule: c.roule, pieces: c.pieces }, 0, 0).haut + BASSIN * Math.cos(c.penche);
const hauteurs = new WeakMap<CorpsCle, number>(); // calculée une fois par pose clé
const bassinPose = (c: CorpsCle) => { let h = hauteurs.get(c); if (h === undefined) { h = bassinAuSol(c); hauteurs.set(c, h); } return h; };
/** Un corps à l'instant `t`, ses jambes moyennées avec les instants voisins. */
function corpsVideo(ts: readonly number[], t: number, garde: (u: number) => Corps): { p: PosePantin; z: number } {
  const n = C.appuis.lisse, ici = garde(t), autres: [PosePantin, number][] = [[ici.p, n + 1]];
  for (let k = 1; k <= n; k++) for (const s of [-1, 1]) autres.push([garde(Math.min(ts[ts.length - 1], Math.max(0, t + (s * k) / 60))).p, n + 1 - k]);
  return { p: lisserJambes(autres, ici.porte), z: ici.z };
}
interface Corps { p: PosePantin; z: number; porte: number }
function corpsBrut(ts: readonly number[], cs: readonly CorpsCle[], t: number, face: number): Corps {
  const v = (f: (c: CorpsCle) => number, a = t) => courbe(ts, cs.map(f), a), porte = v((c) => (c.y === undefined ? 0 : 1)), K = C.physique;
  // Porté, il subit : sa tête et ses membres suivent le mouvement avec un petit retard ; après une chute, ils ballottent.
  const tombe = chutes(ts, cs, bassinPose), retard = t - K.retardS * porte, bal = secousse(tombe, t);
  const pieces: Record<string, number> = {};
  for (const n of new Set(cs.flatMap((c) => Object.keys(c.pieces)))) pieces[n] = v((c) => c.pieces[n] ?? 0, retard) + (K.ballotte.some((x) => n.startsWith(x)) ? bal : 0);
  for (const n of ['tibiaGauche', 'tibiaDroit']) if (n in pieces) pieces[n] = Math.max(0, pieces[n]);
  // Du bassin aux pieds (le repère des corps) : le bassin est à BASSIN au-dessus des pieds, le long du corps penché.
  const place = (u: number, pc: Record<string, number>) => {
    const penche = v((c) => c.penche, u), tourne = v((c) => c.tourne ?? 0, u), roule = v((c) => c.roule ?? 0, u), a = face + tourne;
    return { p: { haut: 0, penche, tourne, roule, cote: v((c) => c.bassin[0], u) - BASSIN * Math.sin(penche) * Math.sin(a), pieces: pc } as PosePantin, z: v((c) => c.bassin[1], u) - BASSIN * Math.sin(penche) * Math.cos(a) };
  };
  const { p: brut, z } = place(t, pieces), penche = brut.penche, h = 0.05;
  const jambes = (u: number) => Object.fromEntries(Object.keys(pieces).filter((n) => /ambe|tibia/.test(n)).map((n) => [n, v((c) => c.pieces[n] ?? 0, u)]));
  const pas = pasLeves(place(t - h, jambes(t - h)), place(t + h, jambes(t + h)), face, 2 * h);
  // Porté : la hauteur écrite du bassin (en chute : elle accélère jusqu'au tapis) ; sinon posé, les pieds à plat.
  const chute = hauteurChute(tombe, t), y = chute ?? (porte > 0 ? v((c) => c.y ?? bassinPose(c)) : 0);
  const tenu = chute === null ? porte : 1, saut = rebond(tombe, t), p = poserPieds(brut, tenu, y - BASSIN * Math.cos(penche), pas);
  p.haut += saut;
  return { p, z, porte: saut > 0 ? 1 : tenu };
}
function poseVideo(cles: readonly PoseVideo[], t: number, ecartDepart: number, r: Map<string, Corps>): PoseAction {
  const ts = cles.map((c) => c.t), un = (qui: Qui, face: number) => {
    const cs = cles.map((c) => c[qui]);
    return corpsVideo(ts, t, (u) => { const n = qui + u.toFixed(5); let b = r.get(n); if (!b) r.set(n, (b = corpsBrut(ts, cs, Number(u.toFixed(5)), face))); return b; });
  };
  const A = un('attaquant', 0), D = un('defenseur', Math.PI);
  return { ecart: D.z - A.z, recul: D.z - ecartDepart, attaquant: A.p, defenseur: D.p };
}

/** La durée d'une version, en secondes. */
export const dureeClip = (action: string, version: Version): number => (ACTIONS[action] ? clesVideo(action, version).at(-1)!.t : 0);

/** Les deux lutteurs à l'instant `t` d'une version (null : prise inconnue). Après la fin : la dernière pose. */
export function poseClip(action: string, version: Version, t: number, ecartDepart = 1): PoseAction | null {
  return ACTIONS[action] ? garder(action, `pose ${version} ${ecartDepart} ${t.toFixed(5)}`, () => poseVideo(clesVideo(action, version), Number(t.toFixed(5)), ecartDepart, bruts(action, version))) : null;
}
/** Les instants déjà calculés : une image regarde ses voisins (poussée et bras lissés), souvent les mêmes d'une image à l'autre. */
const reserve = new WeakMap<object, Map<string, PoseAction>>();
const corpsBruts = new WeakMap<object, Map<string, Corps>>();
function bruts(action: string, version: Version): Map<string, Corps> {
  const de = ACTIONS[action].poses[version] ?? ACTIONS[action].poses.reussie;
  let r = corpsBruts.get(de);
  if (!r || r.size > 8000) corpsBruts.set(de, (r = new Map()));
  return r;
}
function garder(action: string, cle: string, calcul: () => PoseAction): PoseAction {
  const de = ACTIONS[action].poses;
  let r = reserve.get(de);
  if (!r || r.size > 4000) reserve.set(de, (r = new Map()));
  let p = r.get(cle);
  if (!p) r.set(cle, (p = calcul()));
  return p;
}

/**
 * Le recalage : au départ, les deux sont là où le combat les a mis (`ecartReel` tailles entre eux, l'attaquant tourné de
 * `capReel` radians par rapport à la ligne qui les relie) ; en `recalS` secondes, il glisse vers la place du clip.
 */
export function recalage(ecartReel: number, ecartClip: number, capReel: number, t: number): { ecart: number; cap: number } {
  const reste = 1 - doux(t / C.recalS);
  return { ecart: ecartClip + (ecartReel - ecartClip) * reste, cap: capReel * reste };
}

// ---------- Les corps dans le repère du clip : l'attaquant à z = 0 vers +z, le défenseur à `ecart`, tourné vers lui ----------

const corps = (pose: PoseAction, qui: Qui, p?: PosePantin): Boudin[] =>
  qui === 'attaquant' ? boudins(p ?? pose.attaquant, 0, 0, G) : boudins(p ?? pose.defenseur, pose.ecart, Math.PI, G);
const bout = (b: Boudin[], nom: string) => b.find((x) => x.nom === nom);
/** Le point d'une pièce : `part` de 0 (début) à 1 (bout). */
export function pointPiece(pose: PoseAction, qui: Qui, piece: string, part: number): [number, number, number] | null {
  const b = bout(corps(pose, qui), piece);
  return b ? [entre(b.a[0], b.b[0], part), entre(b.a[1], b.b[1], part), entre(b.a[2], b.b[2], part)] : null;
}
/** Le bout de la main (fin de l'avant-bras). */
export const main = (pose: PoseAction, qui: Qui, cote: 'Gauche' | 'Droit', p?: PosePantin): [number, number, number] =>
  bout(corps(pose, qui, p), 'avantBras' + cote)!.b;
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * La main de `qui` posée sur un point de l'autre : on tourne l'épaule (avant et sur le côté) et le coude, pas à pas, tant
 * que la main se rapproche (bornes : REGLES.combat3d.clips.ik.bornes). Rend la pose de `qui` changée.
 */
export function poserMain(pose: PoseAction, qui: Qui, cote: 'Gauche' | 'Droit', cible: [number, number, number]): PosePantin {
  const I = C.ik, moi = qui === 'attaquant' ? pose.attaquant : pose.defenseur;
  const noms: [string, readonly number[]][] = [['bras' + cote, I.bornes.bras], ['avantBras' + cote, I.bornes.avantBras], ['ecarteBras' + cote, I.bornes.ecarteBras]];
  const pieces = { ...moi.pieces };
  const ecart = () => dist(main(pose, qui, cote, { ...moi, pieces }), cible);
  let d = ecart();
  for (const pas of I.pas) {
    for (let tour = 0; tour < I.tours && d > I.precision; tour++) {
      let mieux = false;
      for (const [n, [mini, maxi]] of noms) for (const s of [pas, -pas]) {
        const avant = pieces[n] ?? 0, essai = Math.min(maxi, Math.max(mini, avant + s));
        if (essai === avant) continue;
        pieces[n] = essai;
        const e = ecart();
        if (e < d - 1e-6) { d = e; mieux = true; } else pieces[n] = avant;
      }
      if (!mieux) break;
    }
  }
  return { ...moi, pieces };
}

const RAYON_MAIN = G.rayons.avantBras;
/** La main à plat sur le tapis, sous (ou au-dessus de) là où la pose l'a mise, sans sortir de la portée du bras. */
function surTapis(pose: PoseAction, qui: Qui, cote: 'Gauche' | 'Droit'): [number, number, number] {
  const m = main(pose, qui, cote), e = bout(corps(pose, qui), 'bras' + cote)!.a, P = G.pivots;
  const bras = Math.hypot(P.coude + P.poignet + G.longueurs.main, P.coudeX + P.poignetX), portee = Math.sqrt(Math.max(0, bras ** 2 - (e[1] - RAYON_MAIN) ** 2));
  const loin = Math.hypot(m[0] - e[0], m[2] - e[2]) || 1, k = Math.min(1, portee / loin);
  return [e[0] + (m[0] - e[0]) * k, RAYON_MAIN, e[2] + (m[2] - e[2]) * k];
}

/** Le point à la surface d'une pièce de l'autre, du côté de mon épaule : la main se pose dessus, pas dedans. */
function surPeau(pose: PoseAction, qui: Qui, cote: 'Gauche' | 'Droit', piece: string, p: [number, number, number]): [number, number, number] {
  const e = bout(corps(pose, qui), 'bras' + cote)!.a, r = bout(corps(pose, qui === 'attaquant' ? 'defenseur' : 'attaquant'), piece)!.r + RAYON_MAIN, d = dist(e, p) || 1;
  return [0, 1, 2].map((i) => p[i] + ((e[i] - p[i]) * r) / d) as [number, number, number];
}

/** Le poids d'une main posée à l'instant `t` : 0 hors de sa fenêtre, monte et descend en `fondu`. */
export function poidsMain(m: { de: number; a: number; fondu: number }, t: number): number {
  if (t <= m.de || t >= m.a) return 0;
  return doux(Math.min((t - m.de) / m.fondu, (m.a - t) / m.fondu, 1));
}

const S = REGLES.monde.action.solide;
const jambe = (n: string) => /^(cuisse|tibia|pied)/.test(n), dur = (n: string) => !n.includes('ras');

/**
 * Les corps solides (Corentin, 14/12/2026) : les deux corps ne se traversent jamais. Celui qui mène le mouvement
 * (`meneur`) pousse ; celui qu'il touche suit : il est poussé sur le côté, en arrière, ou soulevé (si le mouvement
 * monte), jamais enfoncé dans le tapis : s'il est dessous, c'est le meneur qui repose sur lui. Jambes contre jambes : elles s'emmêlent, on laisse. Les bras ne poussent pas
 * (on les dégage ensuite).
 */
export interface Poussee { meneur: Qui; dx: number; dy: number; dz: number; porte: number }
/** La pose une fois la poussée appliquée : le suiveur déplacé (côté, haut, ligne d'attaque), le meneur soulevé de `porte`. */
export function pousser(pose: PoseAction, d: Poussee): PoseAction {
  const suiveur: Qui = d.meneur === 'attaquant' ? 'defenseur' : 'attaquant';
  const p = pose[suiveur], q: PosePantin = { ...p, haut: p.haut + d.dy, cote: (p.cote ?? 0) + d.dx };
  const m = pose[d.meneur], l: PosePantin = { ...m, haut: m.haut + d.porte };
  return suiveur === 'defenseur' ? { ...pose, ecart: pose.ecart + d.dz, recul: pose.recul + d.dz, defenseur: q, attaquant: l } : { ...pose, ecart: pose.ecart - d.dz, attaquant: q, defenseur: l };
}

export function solidifier(pose: PoseAction, meneur: Qui): PoseAction { return pousser(pose, poussee(pose, meneur)); }

/** La poussée qui sépare les deux corps (voir solidifier). */
export function poussee(pose: PoseAction, meneur: Qui): Poussee {
  const suiveur: Qui = meneur === 'attaquant' ? 'defenseur' : 'attaquant';
  let dx = 0, dy = 0, dz = 0, porte = 0; // dz : le long de la ligne d'attaque (+ : vers le défenseur) ; porte : le meneur soulevé
  const placee = () => pousser(pose, { meneur, dx, dy, dz, porte });
  const milieu = (bs: Boudin[]) => { const b = bs.find((x) => x.nom === 'bassin')!; return (b.a[2] + b.b[2]) / 2; };
  for (let k = 0; k < S.tours * 2; k++) {
    const p = placee(), moi = corps(p, suiveur).filter((b) => dur(b.nom)), lui = corps(p, meneur).filter((b) => dur(b.nom));
    let pire: { de: number; vers: number[] } | null = null;
    for (const x of moi) for (const y of lui) {
      if (jambe(x.nom) && jambe(y.nom)) continue;
      const e = enfoncement(x, y);
      if (e.de > S.tolerance && (!pire || e.de > pire.de)) pire = e;
    }
    if (!pire) break;
    const de = pire.de - S.tolerance + 1e-4;
    // Il est dessous (on le pousserait dans le tapis) : couché, c'est le meneur, au-dessus, qui repose sur lui ; debout
    // (la tête sous la poitrine de l'autre), il est repoussé à plat, en arrière.
    const dessous = pire.vers[1] < -S.dessus;
    // (Jamais les deux à tour de rôle : une fois l'un soulevé, l'autre n'est plus que poussé à plat.)
    if (dessous && dy === 0 && Math.abs(pose[suiveur].penche) >= C.couche) { porte += de; continue; }
    // Soulevé seulement s'il n'est plus debout (pris, basculé) et qu'il est sur l'autre : sinon il garde ses appuis et recule.
    const leve = porte === 0 && Math.abs(pose[suiveur].penche) > S.couche && pire.vers[1] > S.dessus ? pire.vers[1] : 0;
    // On ne le pousse jamais à travers l'autre : le long de la ligne d'attaque, seulement du côté où est son bassin.
    const cote = Math.sign(milieu(moi) - milieu(lui)) || (suiveur === 'defenseur' ? 1 : -1);
    const v = dessous ? [0, 0, 0] : [pire.vers[0], leve, cote > 0 ? Math.max(0, pire.vers[2]) : Math.min(0, pire.vers[2])];
    let n = Math.hypot(v[0], v[1], v[2]);
    if (n < 0.3) { v[0] = 0; v[1] = 0; v[2] = cote; n = 1; }
    dx += (v[0] * de) / n; dy += (v[1] * de) / n; dz += (v[2] * de) / n;
  }
  return { meneur, dx, dy, dz, porte };
}

/**
 * La poussée lissée dans le temps : on regarde aussi les instants voisins (± `C.solide.fenetre` secondes) et l'on garde
 * la plus forte, atténuée avec la distance. Le lutteur touché commence donc à céder un peu avant le contact et se remet
 * en place doucement : il ne saute jamais d'une image à l'autre, et il est toujours au moins aussi poussé qu'il le faut.
 */
export function pousseeLisse(base: (t: number) => { pose: PoseAction; meneur: Qui } | null, t: number): Poussee {
  const ici = base(t)!, F = C.solide, d0 = poussee(ici.pose, ici.meneur), out = { ...d0 };
  for (let k = 1; k <= F.pas; k++) for (const sens of [-1, 1]) {
    const b = base(t + sens * (k * F.fenetre) / F.pas);
    if (!b || b.meneur !== ici.meneur) continue;
    const d = poussee(b.pose, b.meneur), w = 1 - k / (F.pas + 1);
    for (const c of ['dx', 'dy', 'dz', 'porte'] as const) if (Math.abs(d[c] * w) > Math.abs(out[c])) out[c] = d[c] * w;
  }
  return out;
}

/**
 * L'image complète d'un clip : la pose de la version, les pieds au sol, les corps solides (le meneur de la version
 * pousse, celui qu'il touche suit),
 * les mains posées sur l'autre (selon leur poids), puis les bras dégagés au lieu de traverser l'autre. Une main sans
 * `versions` se pose dans la réussie, et dans les autres avant la `branche` ; une main d'une version remplace alors la
 * même main générale.
 */
export function imageClip(action: string, version: Version, t: number, ecartDepart = 1): PoseAction | null {
  const ici = imageBrute(action, version, t, ecartDepart), c = ACTIONS[action];
  if (!ici || !c) return ici;
  // Prises relevées sur vidéo : les bras (posés, dégagés) sont moyennés avec les instants voisins, pour ne jamais sauter.
  const fin = dureeClip(action, version), L = C.brasLisses, autres: [PoseAction, number][] = [[ici, L.pas + 1]];
  for (let k = 1; k <= L.pas; k++) for (const sens of [-1, 1]) autres.push([imageBrute(action, version, Math.min(fin, Math.max(0, t + (sens * k * L.fenetre) / L.pas)), ecartDepart)!, L.pas + 1 - k]);
  const total = autres.reduce((x, [, w]) => x + w, 0);
  const lisser = (qui: Qui): PosePantin => {
    const pieces = { ...ici[qui].pieces };
    for (const cote of ['Gauche', 'Droit']) for (const n of ['bras' + cote, 'avantBras' + cote, 'ecarteBras' + cote]) pieces[n] = autres.reduce((x, [p, w]) => x + w * (p[qui].pieces[n] ?? 0), 0) / total;
    return { ...ici[qui], pieces };
  };
  const lisse = { ...ici, attaquant: lisser('attaquant'), defenseur: lisser('defenseur') };
  return c.auSol ? { ...lisse, attaquant: leverBras(lisse, 'attaquant'), defenseur: leverBras(lisse, 'defenseur') } : lisse;
}
/** Combat au sol : un bras qui passerait sous le tapis (épaule à part : coude ou main) est relevé, du plus petit changement qui suffit. */
export function leverBras(pose: PoseAction, qui: Qui): PosePantin {
  const I = C.ik, pieces = { ...pose[qui].pieces };
  for (const cote of ['Gauche', 'Droit'] as const) {
    const sous = () => { const b = bout(corps(pose, qui, { ...pose[qui], pieces }), 'avantBras' + cote)!; return Math.max(0, b.r - b.a[1]) + Math.max(0, b.r - b.b[1]); };
    const noms: [string, readonly number[]][] = [['bras' + cote, I.bornes.bras], ['ecarteBras' + cote, I.bornes.ecarteBras], ['avantBras' + cote, I.bornes.avantBras]];
    let d = sous();
    for (let tour = 0; tour < I.tours * 2 && d > 1e-4; tour++) {
      let mieux: [string, number, number] | null = null;
      for (const [n, [mini, maxi]] of noms) for (const s of [0.03, -0.03]) {
        const avant = pieces[n] ?? 0, essai = Math.min(maxi, Math.max(mini, avant + s)); if (essai === avant) continue;
        pieces[n] = essai; const e = sous(); pieces[n] = avant;
        if (e < d - 1e-6 && (!mieux || e < mieux[2])) mieux = [n, essai, e];
      }
      if (!mieux) break;
      pieces[mieux[0]] = mieux[1]; d = mieux[2];
    }
  }
  return { ...pose[qui], pieces };
}
/** Combat au sol : celui qui repose sur l'autre est soulevé par lui ; ses jambes descendent d'autant, ses genoux ou ses orteils restent
 *  au tapis (il pèse au lieu de flotter). `ecrite` : la pose d'avant la poussée. */
export function garderAppuis(ecrite: PoseAction, pose: PoseAction, qui: Qui): PoseAction {
  const bas = (p: PoseAction, moi: PosePantin, cote: string) => Math.min(...corps(p, qui, moi).filter((b) => new RegExp(`^(cuisse|tibia|pied)${cote}$`).test(b.nom)).map((b) => Math.min(b.a[1], b.b[1]) - b.r));
  const moi = pose[qui], pieces = { ...moi.pieces };
  for (const [cote, J] of [['Gauche', 'jambeGauche'], ['Droit', 'jambeDroite']]) {
    const but = Math.max(0, bas(ecrite, ecrite[qui], cote)), avec = (d: number) => bas(pose, { ...moi, pieces: { ...pieces, [J]: (pieces[J] ?? 0) + d } }, cote);
    if (avec(0) <= but + 1e-3) continue;
    // On descend la jambe petit à petit : au premier angle qui touche, ou, si le tapis est trop loin, à l'angle où elle est le plus bas.
    const N = 12, pas = C.appuis.descend / N, h = Array.from({ length: N + 1 }, (_, k) => avec(k * pas)), touche = h.findIndex((x) => x <= but);
    if (touche > 0) {
      let a = (touche - 1) * pas, b = touche * pas; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (avec(m) > but) a = m; else b = m; }
      pieces[J] = (pieces[J] ?? 0) + b; continue;
    }
    const m = h.indexOf(Math.min(...h)); let a = Math.max(0, m - 1) * pas, b = Math.min(N, m + 1) * pas;
    for (let k = 0; k < 18; k++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (avec(u) <= avec(v)) b = v; else a = u; }
    pieces[J] = (pieces[J] ?? 0) + (a + b) / 2;
  }
  return { ...pose, [qui]: { ...moi, pieces } };
}
function imageBrute(action: string, version: Version, t: number, ecartDepart: number): PoseAction | null {
  return ACTIONS[action] ? garder(action, `image ${version} ${ecartDepart} ${t.toFixed(5)}`, () => calculerImage(action, version, Number(t.toFixed(5)), ecartDepart)) : null;
}
/** Les mains posées à l'instant `t` d'une version, et leur poids. Une main d'une version remplace la même main générale. */
function mainsPosees(action: string, version: Version, t: number): [MainPosee, number][] {
  const c = ACTIONS[action], propres = c.mains.filter((m) => m.versions?.includes(version));
  return c.mains.flatMap((m) => {
    if (m.versions ? !m.versions.includes(version) : (version !== 'reussie' && t > c.branche) || propres.some((x) => x.qui === m.qui && x.main === m.main && poidsMain(x, t) > 0)) return [];
    const w = poidsMain(m, t);
    return w ? [[m, w] as [typeof m, number]] : [];
  });
}
/** De combien chaque main est fermée (0 : ouverte ; 1 : le poing) : elle serre ce qu'elle tient, à plat sur le tapis. */
export function doigts(action: string, version: Version, t: number): Record<Qui, { Gauche: number; Droit: number }> {
  const D = C.doigts, libre = (): { Gauche: number; Droit: number } => ({ Gauche: D.garde, Droit: D.garde }), out = { attaquant: libre(), defenseur: libre() };
  if (ACTIONS[action]) for (const [m, w] of mainsPosees(action, version, t)) out[m.qui][m.main] = entre(out[m.qui][m.main], m.cible === 'tapis' ? D.tapis : D.serre, w);
  return out;
}
function calculerImage(action: string, version: Version, t: number, ecartDepart: number): PoseAction {
  const pose = poseClip(action, version, t, ecartDepart)!, c = ACTIONS[action];
  const fin = dureeClip(action, version), ici = Math.min(Math.max(t, 0), fin), meneur: Qui = c.meneur[version] ?? 'attaquant';
  const seul = estSolo(action), base = (u: number) => {
    if (u < 0 || u > fin) return null;
    const p = u === t ? pose : poseClip(action, version, u, ecartDepart)!;
    return { pose: p, meneur }; // déjà posé sur le tapis, ou porté à sa hauteur
  };
  // La poussée lissée, puis le petit reste éventuel (les corps ne se traversent jamais).
  let out: PoseAction = seul ? pose : solidifier(pousser(base(ici)!.pose, pousseeLisse(base, ici)), meneur);
  if (c.appuis) out = garderAppuis(pose, out, meneur === 'attaquant' ? 'defenseur' : 'attaquant');
  const posees = new Set<string>(); // les bras qui tiennent l'autre : ils ne se dégagent pas, ils enlacent
  for (const [m, w] of mainsPosees(action, version, t)) {
    const autre: Qui = m.qui === 'attaquant' ? 'defenseur' : 'attaquant', point = m.cible === 'tapis' ? surTapis(out, m.qui, m.main) : pointPiece(out, autre, m.cible, m.part);
    if (!point) continue;
    let cible: [number, number, number] = [point[0], point[1] + (m.leve ?? 0), point[2]];
    if (m.cible !== 'tapis') { cible = surPeau(out, m.qui, m.main, m.cible, cible); if (w > 0.5) posees.add(m.qui + m.main); }
    const posee = poserMain(out, m.qui, m.main, cible), avant = out[m.qui];
    out = { ...out, [m.qui]: melanger(avant, posee, w) };
  }
  // Une main ne passe jamais sous le tapis.
  for (const qui of ['attaquant', 'defenseur'] as const) for (const cote of ['Gauche', 'Droit'] as const)
    if (main(out, qui, cote)[1] < RAYON_MAIN) out = { ...out, [qui]: poserMain(out, qui, cote, surTapis(out, qui, cote)) };
  // Les bras : ils se posent sur l'autre au lieu de le traverser.
  if (!seul) for (const qui of ['attaquant', 'defenseur'] as const) {
    const autre: Qui = qui === 'attaquant' ? 'defenseur' : 'attaquant', ecrit = out[qui].pieces, libre = degagerBras(out[qui], (p) => corps(out, qui, p), corps(out, autre)).pieces;
    const pieces = { ...libre };
    for (const cote of ['Gauche', 'Droit']) if (posees.has(qui + cote)) for (const n of ['bras', 'avantBras', 'ecarteBras']) pieces[n + cote] = ecrit[n + cote] ?? 0;
    out = { ...out, [qui]: { ...out[qui], pieces } };
  }
  return out;
}
