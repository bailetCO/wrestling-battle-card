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
import { boudins, type Boudin } from './corps-solides';

const C = REGLES.combat3d.clips;
export type Version = 'reussie' | 'bloquee' | 'contree';
export const VERSIONS: readonly Version[] = ['reussie', 'bloquee', 'contree'];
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

/** Debout, le pied le plus bas touche le tapis (ni enfoncé, ni en l'air). Couché ou porté : jamais sous le tapis. */
export function piedsAuSol(p: PosePantin): PosePantin {
  const bas = (qui: (n: string) => boolean) => Math.min(...boudins(p, 0, 0).filter((b) => qui(b.nom)).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));
  // Couché ou soulevé : il peut être en l'air (porté), mais jamais sous le tapis.
  if (Math.abs(p.penche) >= C.piedsSol.penche) { const sous = bas(() => true); return sous < 0 ? { ...p, haut: p.haut - sous } : p; }
  return { ...p, haut: p.haut - bas((n) => n.startsWith('pied')) };
}

/** Le poids d'une main posée à l'instant `t` : 0 hors de sa fenêtre, monte et descend en `fondu`. */
export function poidsMain(m: { de: number; a: number; fondu: number }, t: number): number {
  if (t <= m.de || t >= m.a) return 0;
  return doux(Math.min((t - m.de) / m.fondu, (m.a - t) / m.fondu, 1));
}

/**
 * L'image complète d'un clip : la pose de la version, les mains posées sur l'autre (selon leur poids) et les pieds au
 * sol. Les mains ne se posent que dans la version réussie, et dans les autres avant la `branche`.
 */
export function imageClip(action: string, version: Version, t: number, ecartDepart = 1): PoseAction | null {
  const pose = poseClip(action, version, t, ecartDepart), c = C.actions[action];
  if (!pose || !c) return pose;
  const out: PoseAction = { ...pose, attaquant: pose.attaquant, defenseur: pose.defenseur };
  for (const m of c.mains) {
    const w = version === 'reussie' || t <= c.branche ? poidsMain(m, t) : 0;
    if (!w) continue;
    const autre: Qui = m.qui === 'attaquant' ? 'defenseur' : 'attaquant', cible = pointPiece(out, autre, m.cible, m.part);
    if (!cible) continue;
    const posee = poserMain(out, m.qui, m.main, cible), avant = out[m.qui];
    out[m.qui] = melanger(avant, posee, w);
  }
  out.attaquant = piedsAuSol(out.attaquant);
  out.defenseur = piedsAuSol(out.defenseur);
  return out;
}
