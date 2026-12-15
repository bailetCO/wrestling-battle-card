// Le lecteur de clips à deux (combats 3D, lot 0, étape 2 ; Corentin, 14/12/2026 ; docs/monde-ouvert/plan-combats-3d.md).
// Une prise est jouée par les deux lutteurs à la fois, sur la même horloge, en 3 versions : réussie, bloquée, contrée.
// Sans aucun affichage : la scène 3D lit ces poses (mêmes pièces que src/moteur/action-monde.ts).
// - les versions bloquée et contrée suivent la réussie jusqu'à `branche`, puis leurs propres poses clés ;
// - le recalage : l'attaquant part de là où il est vraiment et se cale sur la place prévue en `recalS` secondes ;
// - les mains posées (IK) : la main va chercher un point du corps de l'autre (calcul des corps : corps-solides.ts) ;
// - les pieds au sol : debout, le pied le plus bas touche le tapis, sans s'y enfoncer ni flotter.
// Chiffres : REGLES.combat3d.clips.
import { REGLES } from './config';
import { dureeAction, poseAction, type PoseAction, type PosePantin } from './action-monde';
import { boudins, degagerBras, enfoncement, type Boudin } from './corps-solides';

const C = REGLES.combat3d.clips;
export type Version = 'reussie' | 'bloquee' | 'contree' | 'ecrasee';
/** `ecrasee` : la défense (Corentin, 14/12) ; `bloquee` : même famille, personne ne marque (voir versionDuDuel). */
export const VERSIONS: readonly Version[] = ['reussie', 'bloquee', 'contree', 'ecrasee'];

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
  return { haut: entre(a.haut, b.haut, k), penche: entre(a.penche, b.penche, k), tourne: entre(a.tourne ?? 0, b.tourne ?? 0, k), cote: entre(a.cote ?? 0, b.cote ?? 0, k), pieces };
}

/** Une prise jouable en clip à deux : elle a ses poses (action du monde) et ses versions (REGLES.combat3d.clips). */
export const clipExiste = (action: string): boolean => !!C.actions[action] && !!poseAction(action, 0);

/** La durée d'une version, en secondes. */
export function dureeClip(action: string, version: Version): number {
  const c = C.actions[action];
  if (!c) return 0;
  return version === 'reussie' ? dureeAction(action) : c[version].at(-1)?.t ?? c.branche;
}

/** Les deux lutteurs à l'instant `t` d'une version (null : prise inconnue). Après la fin : la dernière pose. */
export function poseClip(action: string, version: Version, t: number, ecartDepart = 1): PoseAction | null {
  const c = C.actions[action];
  if (!c) return null;
  if (version === 'reussie' || t <= c.branche) return poseAction(action, Math.min(t, dureeAction(action)), ecartDepart);
  const depart = poseAction(action, c.branche, ecartDepart)!;
  const cles = [{ t: c.branche, ecart: depart.ecart, recul: depart.recul, attaquant: depart.attaquant, defenseur: depart.defenseur }, ...c[version]];
  const quand = Math.min(t, cles[cles.length - 1].t);
  const k = Math.max(1, cles.findIndex((p) => quand <= p.t)), a = cles[k - 1], b = cles[k] ?? a;
  const part = b.t > a.t ? doux((quand - a.t) / (b.t - a.t)) : 0;
  return { ecart: entre(a.ecart ?? ecartDepart, b.ecart ?? ecartDepart, part), recul: entre(a.recul, b.recul, part),
    attaquant: melanger(a.attaquant, b.attaquant, part), defenseur: melanger(a.defenseur, b.defenseur, part) };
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
  qui === 'attaquant' ? boudins(p ?? pose.attaquant, 0, 0) : boudins(p ?? pose.defenseur, pose.ecart, Math.PI);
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

/**
 * Debout, l'appui le plus bas (un pied, ou un genou s'il est à genoux) touche le tapis : ni enfoncé, ni en l'air.
 * Couché : il repose sur le tapis ; porté, ce sont les corps solides (solidifier) qui le soulèvent.
 */
export function piedsAuSol(p: PosePantin): PosePantin {
  const corps = boudins(p, 0, 0), bas = (bs: { a: number[]; b: number[]; r: number }[]) => Math.min(...bs.flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));
  // Couché : il repose sur le tapis (la gravité) ; s'il est porté, ce sont les corps solides qui le soulèvent.
  if (Math.abs(p.penche) >= C.piedsSol.penche) return { ...p, haut: p.haut - bas(corps) };
  // Les appuis : les pieds, et les genoux (le haut des tibias).
  const appuis = [...corps.filter((b) => b.nom.startsWith('pied')), ...corps.filter((b) => b.nom.startsWith('tibia')).map((b) => ({ a: b.a, b: b.a, r: b.r }))];
  return { ...p, haut: p.haut - bas(appuis) };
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
    if (dessous && dy === 0 && Math.abs(pose[suiveur].penche) >= C.piedsSol.penche) { porte += de; continue; }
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
  const pose = poseClip(action, version, t, ecartDepart), c = C.actions[action];
  if (!pose || !c) return pose;
  const fin = dureeClip(action, version), ici = Math.min(Math.max(t, 0), fin), meneur: Qui = c.meneur[version] ?? 'attaquant';
  const base = (u: number) => {
    if (u < 0 || u > fin) return null;
    const p = u === t ? pose : poseClip(action, version, u, ecartDepart)!;
    return { pose: { ...p, attaquant: piedsAuSol(p.attaquant), defenseur: piedsAuSol(p.defenseur) }, meneur };
  };
  // La poussée lissée, puis le petit reste éventuel (les corps ne se traversent jamais).
  let out: PoseAction = solidifier(pousser(base(ici)!.pose, pousseeLisse(base, ici)), meneur);
  const propres = c.mains.filter((m) => m.versions?.includes(version));
  for (const m of c.mains) {
    const generale = !m.versions;
    if (generale && propres.some((x) => x.qui === m.qui && x.main === m.main && poidsMain(x, t) > 0)) continue;
    const w = generale ? (version === 'reussie' || t <= c.branche ? poidsMain(m, t) : 0) : m.versions!.includes(version) ? poidsMain(m, t) : 0;
    if (!w) continue;
    const autre: Qui = m.qui === 'attaquant' ? 'defenseur' : 'attaquant', point = pointPiece(out, autre, m.cible, m.part);
    if (!point) continue;
    const cible: [number, number, number] = [point[0], point[1] + (m.leve ?? 0), point[2]];
    const posee = poserMain(out, m.qui, m.main, cible), avant = out[m.qui];
    out = { ...out, [m.qui]: melanger(avant, posee, w) };
  }
  // Les bras : ils se posent sur l'autre au lieu de le traverser.
  const brasA = degagerBras(out.attaquant, (p) => corps(out, 'attaquant', p), corps(out, 'defenseur')).pieces;
  out = { ...out, attaquant: { ...out.attaquant, pieces: brasA } };
  const brasD = degagerBras(out.defenseur, (p) => corps(out, 'defenseur', p), corps(out, 'attaquant')).pieces;
  return { ...out, defenseur: { ...out.defenseur, pieces: brasD } };
}
