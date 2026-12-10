// L'action de lutte du joueur dans le monde (Corentin, 10/12/2026). Règles sans affichage.
// Le joueur a une action de lutte choisie (aujourd'hui une seule : la double jambe). Près d'un personnage qui a un
// modèle 3D, il peut la faire sur lui : les deux modèles jouent l'action en pantin, puis le personnage réagit selon
// son style. Plus tard : si le personnage proposait un combat, l'action lancera ce combat (voir `suiteAction`).
//
// L'animation est décrite en données (REGLES.monde.action.actions) : une suite de poses clés. Les pièces ont des
// noms génériques (tete, brasGauche…) : la scène fait le lien avec les pièces du modèle (src/monde/modeles.ts).
// Un modèle plus détaillé (15 pièces) ajoutera ses noms dans les poses, sans rien changer ici.
import { REGLES } from './config';

const A = REGLES.monde.action;

/** La pose d'un pantin : voir REGLES.monde.action (haut, penche, angle de chaque pièce). */
export interface PosePantin { haut: number; penche: number; pieces: Record<string, number> }
/** Les deux lutteurs à un instant de l'action. `ecart` : la distance entre leurs pieds ; `recul` : celui du défenseur (en tailles). */
export interface PoseAction { ecart: number; recul: number; attaquant: PosePantin; defenseur: PosePantin }
/** Un personnage près duquel on peut agir : `modele` : il a un modèle 3D chargé. */
export interface PnjAction { id: string; x: number; z: number; modele: boolean }

/** L'action de lutte du joueur (une seule pour l'instant ; il la choisira plus tard). */
export const actionChoisie = (): string => A.choisie;
/** Le nom d'une action, écrit sur son bouton. */
export const nomAction = (action: string): string => A.actions[action]?.nom ?? '';
/** La durée totale d'une action, en secondes (la fin de sa dernière phase). */
export const dureeAction = (action: string): number => A.actions[action]?.phases.at(-1)?.fin ?? 0;

/**
 * Le personnage sur qui le joueur peut faire son action : le plus proche de ceux qui ont un modèle 3D, à moins de
 * `distance` mètres. Aucun pendant qu'une action se joue (`enCours`) ou quand les commandes sont figées (`fige`).
 */
export function cibleAction(joueur: { x: number; z: number }, pnjs: PnjAction[], enCours = false, fige = false): string | null {
  if (enCours || fige) return null;
  let mieux: PnjAction | null = null, dMieux = Infinity;
  for (const p of pnjs) {
    const d = Math.hypot(p.x - joueur.x, p.z - joueur.z);
    if (p.modele && d <= A.distance && d < dMieux) { mieux = p; dMieux = d; }
  }
  return mieux?.id ?? null;
}

/** Le moment de l'action à l'instant `t` (secondes) : approche, plongeon… ; null avant le début et après la fin. */
export function phaseAction(action: string, t: number): string | null {
  const a = A.actions[action];
  if (!a || t < 0 || t >= dureeAction(action)) return null;
  return a.phases.find((p) => t < p.fin)?.id ?? null;
}

/** L'action est finie à l'instant `t` : les commandes sont rendues au joueur. */
export const actionFinie = (action: string, t: number): boolean => t >= dureeAction(action);

const doux = (k: number) => k * k * (3 - 2 * k); // départ et arrivée en douceur entre deux poses
const entre = (a: number, b: number, k: number) => a + (b - a) * k;
function melanger(a: PosePantin, b: PosePantin, k: number): PosePantin {
  const pieces: Record<string, number> = {};
  for (const nom of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[nom] = entre(a.pieces[nom] ?? 0, b.pieces[nom] ?? 0, k);
  return { haut: entre(a.haut, b.haut, k), penche: entre(a.penche, b.penche, k), pieces };
}

/**
 * La pose des deux lutteurs à l'instant `t` (secondes), entre les deux poses clés qui l'encadrent.
 * `ecartDepart` : la distance entre les deux au départ, en tailles (celle des poses qui n'en fixent pas).
 */
export function poseAction(action: string, t: number, ecartDepart = 1): PoseAction | null {
  const poses = A.actions[action]?.poses;
  if (!poses?.length) return null;
  const quand = Math.min(Math.max(t, poses[0].t), poses[poses.length - 1].t);
  const k = Math.max(1, poses.findIndex((p) => quand <= p.t)), a = poses[k - 1], b = poses[k] ?? a;
  const part = b.t > a.t ? doux((quand - a.t) / (b.t - a.t)) : 0;
  return { ecart: entre(a.ecart ?? ecartDepart, b.ecart ?? ecartDepart, part), recul: entre(a.recul, b.recul, part),
    attaquant: melanger(a.attaquant, b.attaquant, part), defenseur: melanger(a.defenseur, b.defenseur, part) };
}

/**
 * Où poser les lutteurs au sol pendant l'action. `ecartDepart` : la distance entre les deux au départ (tailles).
 * Rend, pour chacun, son avancée vers l'autre depuis sa place, en tailles (négatif : il recule).
 * Le défenseur ne fait que reculer ; l'attaquant se place à `ecart` de lui, là où il est.
 */
export function avanceesAction(pose: PoseAction, ecartDepart: number): { attaquant: number; defenseur: number } {
  return { attaquant: ecartDepart + pose.recul - pose.ecart, defenseur: -pose.recul };
}

/**
 * Le point que la vue suit pendant l'action : part du chemin du joueur vers le personnage (0 : le joueur, 1 : le
 * personnage), et la distance à ajouter derrière le personnage (tailles). Hors action : le joueur.
 */
export function cadrageAction(enCours: boolean): { vers: number; derriere: number } {
  return enCours ? { vers: A.cadrage.vers, derriere: A.cadrage.derriere } : { vers: 0, derriere: 0 };
}

/** Le style d'un personnage (sa façon de réagir). */
export const styleDe = (pnj: string): string => A.styles[pnj] ?? A.styleDefaut;

/** Ce que dit le personnage après l'action, selon son style. `fois` : combien de fois il l'a déjà subie (les phrases tournent). */
export function reactionDe(pnj: string, fois = 0): string {
  const phrases = A.reactions[styleDe(pnj)] ?? A.reactions[A.styleDefaut];
  return phrases[Math.max(0, Math.floor(fois)) % phrases.length];
}

/**
 * Ce qui suit l'action. `proposeCombat` : la fenêtre du personnage proposait un combat à ce moment-là.
 * « combat » : l'action lance directement ce combat ; « reaction » : le personnage dit sa phrase.
 * Prévu, pas encore branché à l'écran : aucun personnage qui propose un combat n'a encore de modèle 3D, et
 * `REGLES.monde.action.combats` est vide. Pour le brancher : lister le personnage dans `combats`, et faire
 * lancer par l'écran (src/page/ecrans/monde.ts, `lancerAction`) le choix de combat de sa fenêtre.
 */
export function suiteAction(pnj: string, proposeCombat: boolean): 'combat' | 'reaction' {
  return proposeCombat && A.combats.includes(pnj) ? 'combat' : 'reaction';
}
