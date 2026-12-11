// Se relever après une action de lutte dans le monde (Corentin, 10/12/2026). Règles sans affichage.
//
// UNE chaîne de poses, la même pour tous (REGLES.monde.releve.chaine) : sur le dos → sur le côté → à plat ventre →
// à quatre pattes → à genoux → un genou au sol et un pied d'appui → debout. Chaque position de fin dit où elle entre
// dans la chaîne (à plat ventre : on reprend à « à plat ventre »), après ses temps à elle (celui qui est sur
// l'adversaire : il s'appuie sur lui pour déplier ses jambes, redresse le haut du corps, debout). Une fois debout,
// le personnage revient à sa place en marchant (`retour`) ; le joueur, lui, reste là où il s'est relevé
// (`placeDebout` ; Corentin, 10/12/2026).
//
// L'ordre : l'attaquant se relève d'abord ; celui du dessous ne bouge pas tant que l'autre pèse sur lui. Le joueur
// reprend la main dès que SON relevé est fini, sans attendre l'autre. Le personnage dit sa phrase PENDANT qu'il se
// relève, au moment où il commence à rouler (`instantPhrase`).
//
// Les angles des poses sont côté affichage (src/monde/poses-releve.ts) : cette fiche ne connaît que leurs noms. Une
// future scène de combat s'en sert ainsi : `etapesReleve(position)` pour un lutteur, ou `planReleve` pour deux, puis
// `instantReleve` à chaque image.
import { REGLES } from './config';
import type { PosePantin } from './action-monde';

const V = REGLES.monde.releve, A = REGLES.monde.action;

/** Une pose de relevé : celle d'un pantin, plus `roule` (il tourne sur lui-même, autour de sa longueur, en radians)
 *  et `avance` (où sont ses pieds par rapport à l'endroit où il sera debout, en tailles, vers l'avant). */
export interface PoseReleve extends PosePantin { roule?: number; avance?: number }
/** Un temps du relevé : son nom, quand on commence à y aller et quand on y est (secondes). */
export interface EtapeReleve { id: string; debut: number; fin: number }
/** Le relevé de deux lutteurs. `main` : l'instant où le joueur reprend la main ; `fin` : tout le monde est à sa place. */
export interface PlanReleve { attaquant: EtapeReleve[]; defenseur: EtapeReleve[]; main: number; fin: number }
export type Gabarit = typeof V.gabarit;

/** Les positions de fin connues (sur le dos, à plat ventre, assis, sur l'adversaire…). */
export const positionsDeFin = (): string[] => Object.keys(V.positions);

/**
 * Les temps par lesquels on passe pour se relever d'une position, dans l'ordre, jusqu'à « debout » (le premier est la
 * position elle-même : il s'y installe). `seul` : il n'a plus d'adversaire sous lui. Position inconnue : debout.
 */
export function chaineReleve(position: string, seul = false): string[] {
  let p = V.positions[position];
  if (!p) return [V.chaine[V.chaine.length - 1]];
  if (seul && p.sansAdversaire) p = V.positions[p.sansAdversaire];
  return [...p.avant, ...V.chaine.slice(V.chaine.indexOf(p.rejoint))];
}

/** La durée du retour à sa place, pour `distance` mètres à parcourir (0 : il y est déjà, pas de retour). */
export function dureeRetour(distance: number): number {
  return distance > 0.01 ? Math.max(V.retour.min, distance / V.retour.vitesse) : 0;
}

/**
 * Le relevé d'un lutteur, temps par temps, à partir de l'instant `debut`. `distance` : les mètres qui le séparent de
 * sa place une fois debout (il y revient en marchant : c'est le dernier temps). `attente` : après s'être installé
 * dans sa position, il attend cet instant avant de continuer (quelqu'un pèse sur lui).
 */
export function etapesReleve(position: string, o: { debut?: number; distance?: number; seul?: boolean; attente?: number } = {}): EtapeReleve[] {
  let t = o.debut ?? 0;
  const etapes = chaineReleve(position, o.seul).map((id, k) => {
    const debut = k === 1 ? Math.max(t, o.attente ?? 0) : t;
    t = debut + (V.temps[id] ?? 0);
    return { id, debut, fin: t };
  });
  const retour = dureeRetour(o.distance ?? 0);
  if (retour) etapes.push({ id: V.retour.id, debut: t, fin: t + retour });
  return etapes;
}

/** L'instant où un relevé est fini. */
export const finReleve = (etapes: EtapeReleve[]): number => etapes.at(-1)?.fin ?? 0;

/** L'instant où celui qui se relève ne pèse plus sur l'autre (la fin de son dernier temps d'appui). */
export function finAppui(etapes: EtapeReleve[]): number {
  return Math.max(etapes[0]?.debut ?? 0, ...etapes.filter((e) => V.appuis.includes(e.id)).map((e) => e.fin));
}

/** Une action suivie d'un enchaînement au sol : l'attaquant ne se relève pas, il garde son animation de base. */
export const enchaineAuSol = (action: string): boolean => V.enchainements.includes(action);

/**
 * Le relevé des deux lutteurs. `positions` : celle de chacun à la fin de l'action ; `distances` : les mètres qui
 * séparent chacun de sa place une fois debout. En général l'attaquant se relève d'abord ; celui du dessous s'installe, attend
 * que l'autre ne pèse plus sur lui, puis se relève à son tour. `enchaine` : l'attaquant enchaîne au sol : il ne se
 * relève pas ici (ses temps sont vides), et celui du dessous non plus : l'action suivante prend la suite.
 */
export function planReleve(positions: { attaquant: string; defenseur: string }, distances: { attaquant: number; defenseur: number } = { attaquant: 0, defenseur: 0 }, enchaine = false): PlanReleve {
  if (enchaine) return { attaquant: [], defenseur: [], main: 0, fin: 0 };
  // Celui du dessous d'abord (fin de la double jambe) : il s'appuie sur l'attaquant pour s'asseoir ; l'attaquant roule
  // sur le ventre dès que l'autre commence, puis repasse à quatre pattes.
  if (V.dessousDabord.includes(positions.defenseur)) {
    const dessous = etapesReleve(positions.defenseur, { distance: distances.defenseur });
    const dessus = etapesReleve(positions.attaquant, { distance: distances.attaquant, attente: dessous[1]?.debut ?? 0 });
    return { attaquant: dessus, defenseur: dessous, main: finReleve(dessus), fin: Math.max(finReleve(dessus), finReleve(dessous)) };
  }
  const attaquant = etapesReleve(positions.attaquant, { distance: distances.attaquant });
  const defenseur = etapesReleve(positions.defenseur, { distance: distances.defenseur, attente: finAppui(attaquant) });
  return { attaquant, defenseur, main: finReleve(attaquant), fin: Math.max(finReleve(attaquant), finReleve(defenseur)) };
}

/** L'instant du relevé où celui du dessous commence à se relever (il ne porte plus l'autre) : c'est là qu'il dit sa
 *  phrase, pendant qu'il se relève, et non une fois debout (Corentin, 10/12/2026). */
export const instantPhrase = (plan: PlanReleve): number => (plan.defenseur[1] ?? plan.defenseur[0])?.debut ?? 0;

/**
 * Où le joueur reste debout après son relevé : là où il s'est relevé (`leve`), il ne recule plus jusqu'à son point de
 * départ. Seule exception : il ne reste pas sur la place du personnage, qui y revient. S'il est à moins de `ecart`
 * mètres de cette place (`perso` ; null : le personnage n'est plus là), il fait juste le pas qu'il faut, vers son
 * point de départ (`depart`), sans jamais le dépasser.
 */
export function placeDebout(leve: { x: number; z: number }, depart: { x: number; z: number }, perso: { x: number; z: number } | null, ecart: number): { x: number; z: number } {
  if (!perso || Math.hypot(leve.x - perso.x, leve.z - perso.z) >= ecart) return { x: leve.x, z: leve.z };
  const dx = depart.x - perso.x, dz = depart.z - perso.z, d = Math.hypot(dx, dz);
  if (d <= ecart) return { x: depart.x, z: depart.z };
  return { x: perso.x + (dx / d) * ecart, z: perso.z + (dz / d) * ecart };
}

/** La position de chacun à l'instant `t` d'une action (celle d'où il se relève si l'action s'arrête là) ; après la fin : sa dernière. */
export function positionsA(action: string, t: number): { attaquant: string; defenseur: string } {
  const phases = A.actions[action]?.phases ?? [], p = phases.find((x) => t < x.fin) ?? phases.at(-1);
  return { attaquant: p?.attaquant ?? 'debout', defenseur: p?.defenseur ?? 'debout' };
}

/** Le joueur a la main : pas d'action en cours, ou bien elle est finie et son relevé aussi. */
export const mainRendue = (action: string, t: number, plan: PlanReleve): boolean => t >= (A.actions[action]?.phases.at(-1)?.fin ?? 0) + plan.main;

const doux = (k: number) => k * k * (3 - 2 * k);
const entre = (a: number, b: number, k: number) => a + (b - a) * k;
function melanger(a: PoseReleve, b: PoseReleve, k: number): PoseReleve {
  const pieces: Record<string, number> = {};
  for (const nom of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[nom] = entre(a.pieces[nom] ?? 0, b.pieces[nom] ?? 0, k);
  return { haut: entre(a.haut, b.haut, k), penche: entre(a.penche, b.penche, k), roule: entre(a.roule ?? 0, b.roule ?? 0, k), avance: entre(a.avance ?? 0, b.avance ?? 0, k), pieces };
}
/** La même pose, vue par quelqu'un qui a fait demi-tour : couché sur le dos tête au nord = couché sur le ventre tête au nord, roulé d'un demi-tour. */
export const retourner = (p: PoseReleve): PoseReleve => ({ ...p, penche: -p.penche, roule: (p.roule ?? 0) - Math.PI, avance: -(p.avance ?? 0) });

/**
 * La hauteur du point le plus bas d'une pose au-dessus de ses pieds de référence (tailles), d'après les proportions
 * du pantin : pieds, mains, hanches, épaules, tête, chacun avec son épaisseur. Sert à poser le corps sur le sol.
 */
export function plusBas(pose: PoseReleve, g: Gabarit = V.gabarit): number {
  const cp = Math.cos(pose.penche), sp = Math.sin(pose.penche), cr = Math.cos(pose.roule ?? 0), sr = Math.sin(pose.roule ?? 0);
  // Un point du corps (x : vers sa gauche, y : vers sa tête, z : vers l'avant) → sa hauteur une fois roulé puis penché.
  const hauteur = (x: number, y: number, z: number) => y * cp - (-x * sr + z * cr) * sp;
  const a = (nom: string) => pose.pieces[nom] ?? 0, e = g.epaisseur;
  // Un membre en deux morceaux (cuisse et tibia, bras et avant-bras), moitié-moitié : le plus bas de son articulation
  // du milieu (genou, coude) et de son bout (pied, main). `plie` : l'angle du tibia ou de l'avant-bras par rapport au
  // premier morceau, dans le sens du pantin (genou : le pied part en arrière ; coude : la main monte vers l'avant).
  // Sans pli (modèle à six pièces), c'est le membre droit d'avant.
  const membre = (x: number, y: number, longueur: number, angle: number, plie: number, bout: number) => {
    const l = longueur / 2, my = y - l * Math.cos(angle), mz = l * Math.sin(angle);
    return Math.min(plie ? hauteur(x, my, mz) - bout : Infinity, hauteur(x, my - l * Math.cos(angle + plie), mz + l * Math.sin(angle + plie)) - bout);
  };
  return Math.min(
    membre(g.demiHanche, g.hanche, g.jambe, a('jambeGauche'), -a('tibiaGauche'), e.pied), membre(-g.demiHanche, g.hanche, g.jambe, a('jambeDroite'), -a('tibiaDroit'), e.pied),
    membre(g.demiEpaule, g.epaule, g.bras, a('brasGauche'), a('avantBrasGauche'), e.main), membre(-g.demiEpaule, g.epaule, g.bras, a('brasDroit'), a('avantBrasDroit'), e.main),
    hauteur(g.demiHanche, g.hanche, 0) - e.hanche, hauteur(-g.demiHanche, g.hanche, 0) - e.hanche,
    hauteur(g.demiEpaule, g.epaule, 0) - e.epaule, hauteur(-g.demiEpaule, g.epaule, 0) - e.epaule,
    hauteur(0, 1 - e.tete, 0) - e.tete);
}

/** Où en est un relevé à l'instant `t`. `pose` : celle du corps (`haut` : posé sur le sol) ; `demiTour` : il regarde
 *  à l'opposé de son départ ; `etape` : le temps en cours (null : fini) ; `retour` : la part du chemin du retour
 *  déjà faite (0 à 1) ; `pas` : le balancement des jambes pendant ce retour (radians). */
export interface InstantReleve { pose: PoseReleve; demiTour: boolean; etape: string | null; retour: number; pas: number; fini: boolean }

/**
 * La pose d'un lutteur à l'instant `t` de son relevé. `depart` : la pose qu'il avait quand le relevé a commencé ;
 * `poses` : les angles de chaque temps (src/monde/poses-releve.ts). Entre deux temps, le mouvement est continu ; à
 * chaque instant le point le plus bas du corps touche le sol (ni dessous, ni en l'air). Passé le `pivot`, celui qui
 * était sur le dos est face au sol : la suite se lit dans l'autre sens (`demiTour`).
 */
export function instantReleve(etapes: EtapeReleve[], t: number, depart: PoseReleve, poses: Record<string, PoseReleve>, g: Gabarit = V.gabarit): InstantReleve {
  const debout = poses[V.chaine[V.chaine.length - 1]] ?? { haut: 0, penche: 0, pieces: {} };
  const de = (id: string): PoseReleve => (id === V.retour.id ? debout : poses[id] ?? debout);
  if (!etapes.length) return { pose: { ...depart }, demiTour: false, etape: null, retour: 0, pas: 0, fini: true };
  // Le départ : là où il est vraiment, avec les pieds là où sa position les place.
  const d0: PoseReleve = { ...depart, roule: depart.roule ?? 0, avance: de(etapes[0].id).avance ?? 0 };
  const fini = t >= finReleve(etapes);
  // Le temps en cours : le premier qui n'est pas encore atteint.
  let k = etapes.findIndex((e) => t < e.fin);
  if (k < 0) k = etapes.length - 1;
  const e = etapes[k], part = e.fin > e.debut ? doux(Math.min(1, Math.max(0, (t - e.debut) / (e.fin - e.debut)))) : 1;
  const avantPivot = (i: number) => !etapes.slice(0, i).some((x) => x.id === V.pivot);
  const demiTour = !avantPivot(k);
  const estRetour = e.id === V.retour.id;
  let a = k === 0 ? d0 : de(etapes[k - 1].id);
  if (k > 0 && etapes[k - 1].id === V.pivot) a = retourner(a);
  const pose = estRetour ? { ...debout, pieces: { ...debout.pieces } } : melanger(a, de(e.id), part);
  // Posé sur le sol. L'écart du départ (sa pose d'avant n'était pas forcément posée ainsi) s'efface pendant le premier temps.
  const ecartDepart = k === 0 ? (depart.haut + plusBas(d0, g)) * (1 - part) : 0;
  pose.haut = -plusBas(pose, g) + ecartDepart;
  const pas = estRetour && !fini ? Math.sin(part * Math.PI * 2 * V.retour.pas) * V.retour.jambes : 0;
  if (pas) { pose.pieces.jambeGauche = pas; pose.pieces.jambeDroite = -pas; pose.pieces.brasGauche = -pas * 0.8; pose.pieces.brasDroit = pas * 0.8; pose.haut = 0; }
  return { pose, demiTour, etape: fini ? null : e.id, retour: estRetour ? part : 0, pas, fini };
}
