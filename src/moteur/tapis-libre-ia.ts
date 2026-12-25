// L'ordinateur du Tapis Libre (Corentin, 17/12/2026) : il tourne autour du joueur, garde sa distance, se tient loin du bord, prépare
// ses attaques (feinte, tirade de bras, tête claquée) plus ou moins souvent selon son niveau, attaque quand l'autre est ouvert ou
// déséquilibré, et vise la jauge au sol avec plus ou moins de précision. Il joue avec les trois mêmes boutons que le joueur, et sa
// défense est automatique, comme la sienne. Aucun affichage. Les chiffres : REGLES.combat3d.tapisLibre.niveaux.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { autre, type Accroche, type Mode, estTenu, peutContrer, capVers, distance, gesteDuBouton, gesteReflexe, grandePrete, hancheOuvert, margeBord, peutLancer, viseSol, type Atouts, type Bouton, type Commande, type EtatTapis, type Qui } from './tapis-libre';

const C = REGLES.combat3d.tapisLibre;
export const NIVEAUX_TAPIS = C.niveaux;
/** Les niveaux de l'ordinateur selon les règles : 3 en lutte libre et en Folkstyle, 13 (de 0 à 12) dans le style Réflexe. */
export const NIVEAUX_REFLEXE = C.reflexe.niveaux;
interface Niveau { nom: string; phrase?: string; attaque: number; defense: number; elan: number; attaqueS: readonly number[]; prepare: number; sol: number; distanceM: number; punit?: number; rythme?: number }
export const niveauxDe = (mode: Mode = 'libre'): readonly Niveau[] => (mode === 'reflexe' ? C.reflexe.niveaux : C.niveaux);
/** Ce que l'ordinateur retient d'un instant à l'autre. */
export interface MemoireIA {
  /** Secondes avant sa prochaine attaque, le bouton qu'il prépare, et s'il a déjà fait sa pré-action. */ attaqueDans: number; projet: Bouton | null; prepare: boolean;
  /** Le sens dans lequel il tourne, et quand il en change. */ sens: 1 | -1; changeDans: number;
  /** Style Réflexe, accrochés : l'accrochage qu'il a vu, dans combien de secondes il réagit, et s'il va contrer. */ accroche?: Accroche; accrocheDans?: number; contre?: boolean;
  /** Style Réflexe, sur le dos : la flèche qu'il a vue, son temps de réaction, et s'il la suit bien. */ fleche?: object; flecheDans?: number; flecheJuste?: boolean;
  /** Au sol : il était dans sa zone à l'image d'avant, quand il essaiera au hasard, et s'il vise le cœur (Folkstyle : le renversement, la bascule). */ dedans: boolean; solDans: number; coeur: boolean;
  /** Au sol : il a vu le curseur entrer dans sa zone et va appuyer dans ces secondes-là (son temps de réaction) ; null : rien de prévu. */ appuiDans?: number | null; /** Cet appui-là vise le cœur (la bascule du Folkstyle) : il part à son heure, jamais avancé. */ appuiCoeur?: boolean;
}
const entre = (h: Hasard, [a, b]: readonly number[]) => a + (b - a) * h();
export const memoireIA = (h: Hasard, niveau: number, mode: Mode = 'libre'): MemoireIA => ({ attaqueDans: entre(h, niveauxDe(mode)[niveau].attaqueS), projet: null, prepare: false, sens: h() < 0.5 ? 1 : -1, changeDans: 1.5, dedans: false, solDans: 1.5, coeur: false, appuiDans: null });
/** L'élan des attaques de l'ordinateur et ses atouts, selon son niveau (à donner à `tapisNeuf`). */
export const elanIA = (niveau: number, mode: Mode = 'libre'): number => niveauxDe(mode)[niveau].elan;
export const atoutsIA = (niveau: number, mode: Mode = 'libre'): Atouts => ({ attaque: niveauxDe(mode)[niveau].attaque, defense: niveauxDe(mode)[niveau].defense });

/** Accrochés (style Réflexe). Il tient : il emmène l'autre vers le bord, puis lance sa prise. Il est tenu : il pousse vers le centre, puis se
 *  dégage, ou contre s'il est plus endurant. Plus son niveau est haut, plus il réagit vite. */
function commandeAccroche(e: EtatTapis, j: Qui, niveau: number, m: MemoireIA, dt: number, h: Hasard): Commande {
  const a = e.accroche!, X = C.reflexe.accroche.ia, K = C.reflexe.controles[a.par], t = niveau / (C.reflexe.niveaux.length - 1), de = ([x, y]: readonly number[]) => x + (y - x) * t;
  if (m.accroche !== a) {
    m.accroche = a; m.projet = null; m.prepare = false;
    m.contre = K.contre && h() < de(X.contreP);
    m.accrocheDans = a.qui === j ? de(X.suiteS) * (0.6 + 0.8 * h()) : entre(h, h() < de(X.vite) ? X.viteS : X.lentS);
  }
  m.accrocheDans! -= dt;
  const p = e.l[j].pos, r = Math.hypot(p.x, p.z) || 1, sens = a.qui === j ? 1 : -1, geste = m.accrocheDans! > 0 ? null : a.qui === j ? K.suite : m.contre && peutContrer(e, j) ? gesteReflexe(e, j, 'hanche') : 'sprawl';
  // Il ne pousse vers le bord que si c'est l'autre qui sortirait le premier.
  const cap = capVers(e, j), dehors = Math.sin(cap) * p.x + Math.cos(cap) * p.z > 0 ? 1 : 0, pousse = sens === 1 ? (dehors ? { x: Math.sin(cap), z: Math.cos(cap) } : { x: -p.x / r, z: -p.z / r }) : { x: -p.x / r, z: -p.z / r };
  return { ...pousse, geste: peutLancer(e, j, geste) ? geste : null };
}

export function commandeIA(e: EtatTapis, j: Qui, niveau: number, m: MemoireIA, dt: number, h: Hasard): Commande {
  const N = niveauxDe(e.mode)[niveau], moi = e.l[j], lui = e.l[autre(j)], rien: Commande = { x: 0, z: 0 };
  // Folkstyle : à lui de choisir sa position. Dessous le plus souvent (un échappement est vite pris), parfois debout ou dessus.
  if (e.phase === 'choix') {
    if (e.choix!.qui !== j || e.choix!.age < C.folk.choixIaS) return rien;
    const x = h(); return { ...rien, geste: x < 0.5 ? 'choix-dessous' : x < 0.8 ? 'choix-debout' : 'choix-dessus' };
  }
  if (e.phase === 'sol' && e.mode === 'reflexe') {
    // Le sol aux boutons. Sur le dos : il suit sa flèche, plus ou moins vite et plus ou moins juste selon son niveau.
    const s = e.sol!, dessus = s.dessus === j;
    if (s.danger !== null && s.fleches) {
      if (m.fleche !== s.fleches[j]) { m.fleche = s.fleches[j]; m.flecheDans = (1 - N.sol) * 0.7; m.flecheJuste = h() < 0.35 + 0.65 * N.sol; }
      m.flecheDans = (m.flecheDans ?? 0) - dt;
      return m.flecheDans > 0 || !m.flecheJuste ? rien : { x: s.fleches[j].x, z: s.fleches[j].z };
    }
    if (moi.geste || moi.fige > 0) return rien;
    m.solDans -= dt * (N.rythme ?? 1) * (lui.ouvert > 0 || lui.equilibre < 50 ? 2.5 : 1);
    if (m.solDans > 0) return rien;
    // Dessus : il presse d'abord (selon son niveau), puis il bascule. Dessous : il feinte parfois, puis il s'échappe ou tente le Switch.
    const id = dessus ? (lui.equilibre >= 60 && h() < N.prepare ? 'sol-pression' : h() < 0.5 ? 'sol-bascule' : 'sol-ceinture') : h() < N.prepare * 0.5 ? 'sol-feinte' : h() < 0.55 ? 'sol-echapper' : 'sol-switch';
    if (!peutLancer(e, j, id)) return rien;
    m.solDans = entre(h, N.attaqueS) * 0.7; return { ...rien, geste: id };
  }
  if (e.phase === 'sol') {
    // Quand le curseur entre dans sa zone, il touche (selon sa précision) ; de temps en temps, il essaie au mauvais moment.
    // Folkstyle : il vise parfois le cœur de sa zone (dessous, le renversement ; dessus, la bascule sur le dos), surtout aux niveaux élevés.
    const vise = viseSol(e, j, dt), veutCoeur = m.coeur && e.mode === 'folk' && e.sol!.danger === null;
    // Le cœur est très court : il l'anticipe de son temps de réaction (sinon le curseur en est toujours sorti quand il appuie).
    const dedans = veutCoeur ? (e.sol!.dessus === j ? viseSol(e, j, dt + C.sol.reactionIAS) : vise) === 'coeur' : e.mode === 'folk' && e.sol!.dessus !== j ? vise === 'zone' : vise !== 'hors', entree = dedans && !m.dedans; m.dedans = dedans; m.solDans -= dt;
    if (!peutLancer(e, j, 'sol')) { m.appuiDans = null; return rien; }
    // Son temps de réaction (C.sol.reactionIAS, Corentin, 23/12/2026) : il appuie un peu après avoir vu le curseur entrer, et rate
    // si le curseur est déjà sorti de sa zone (comme un joueur).
    if (m.appuiDans != null) {
      m.appuiDans -= dt;
      // `auBordIA` : au bord de sa zone, il n'attend plus (le curseur en sortirait avant son appui).
      const auBord = C.sol.auBordIA && !m.appuiCoeur && viseSol(e, j, dt) !== 'hors' && viseSol(e, j, 2 * dt) === 'hors';
      if (m.appuiDans > 0 && !auBord) return rien;
      m.appuiDans = null; return { ...rien, geste: 'sol' };
    }
    if (entree && h() < N.sol) { m.coeur = h() < N.sol * (e.sol!.dessus === j ? 0.7 : 0.3); if (C.sol.reactionIAS > 0) { m.appuiDans = C.sol.reactionIAS; m.appuiCoeur = !!veutCoeur && e.sol!.dessus === j; return rien; } return { ...rien, geste: 'sol' }; }
    if (m.solDans <= 0) { m.solDans = entre(h, [1.6, 3.2]); if (vise === 'hors' && h() < 0.5) return { ...rien, geste: 'sol' }; }
    return rien;
  }
  m.dedans = false; m.appuiDans = null;
  if (e.phase !== 'debout') return rien;
  if (e.accroche) return commandeAccroche(e, j, niveau, m, dt, h);
  m.accroche = undefined;
  if (moi.geste || moi.fige > 0 || estTenu(e, j)) return rien;

  const d = distance(e), cap = capVers(e, j), vers = { x: Math.sin(cap), z: Math.cos(cap) }, cote = { x: vers.z * m.sens, z: -vers.x * m.sens };
  m.changeDans -= dt; if (m.changeDans <= 0) { m.changeDans = entre(h, [1.2, 3.2]); if (h() < 0.5) m.sens = m.sens === 1 ? -1 : 1; }
  const occasion = lui.ouvert > 0 || lui.fige > 0 || lui.equilibre < 50;
  // Style Réflexe : il punit une attaque arrêtée (l'autre est resté ouvert), plus ou moins vite selon son niveau.
  m.attaqueDans -= dt * (occasion ? 2.5 : 1) * (moi.averti ? 2 : 1) * (e.mode === 'reflexe' ? (N.rythme ?? 1) * (lui.ouvert > 0 ? N.punit ?? 1 : 1) : 1);
  let veut: number = N.distanceM, geste: string | null = null;
  if (m.attaqueDans <= 0) {
    // Il choisit son bouton : la Grande Prise s'il l'a, une projection quand l'autre est très déséquilibré, sinon les jambes le plus
    // souvent. Il s'approche à sa distance ; il prépare d'abord (selon son niveau), puis il part.
    if (!m.projet) { m.projet = grandePrete(moi) || h() < (lui.equilibre < 55 ? 0.55 : 0.2) ? 'projection' : 'jambes'; m.prepare = !occasion && !grandePrete(moi) && h() < N.prepare; }
    if (lui.ouvert > 0 && lui.dos) m.projet = 'projection'; // il peut passer dans le dos : la ceinture arrière
    // Style Réflexe : ses huit boutons. Le hanché demande d'abord le contrôle de la nuque ; avant les jambes, il matraque au contact,
    // attrape la jambe ou feinte de plus loin.
    const rx = e.mode === 'reflexe';
    if (rx && m.projet === 'projection' && !hancheOuvert(e, j)) m.prepare = true;
    veut = m.projet === 'projection' ? 1.3 : 1.75;
    if (m.prepare) {
      const g = !rx ? gesteDuBouton(e, j, 'preparer') : m.projet === 'projection' ? 'controle-nuque' : d <= C.reflexe.contactM ? 'snap' : m.sens === 1 ? 'controle-jambe' : 'feinte';
      if (d <= veut + 0.25 && peutLancer(e, j, g)) { geste = g; m.prepare = false; m.attaqueDans = 0; }
    } else {
      const g = !rx ? gesteDuBouton(e, j, m.projet) : m.projet === 'projection' ? gesteReflexe(e, j, 'hanche') : d <= 1.7 ? 'double-jambe' : 'simple-jambe';
      if (d <= veut + 0.15 && peutLancer(e, j, g)) { geste = g; m.projet = null; m.attaqueDans = entre(h, N.attaqueS); }
    }
  }
  const presse = m.attaqueDans <= 0, avance = Math.max(-1, Math.min(1, (d - veut) * 1.6)), tour = presse ? 0.25 : 0.55;
  let x = vers.x * avance + cote.x * tour, z = vers.z * avance + cote.z * tour;
  // Près du bord : il ne recule plus, il revient vers le centre en tournant (un pied dehors donne 1 point à l'autre).
  const marge = margeBord(moi);
  if (marge < 1.4) {
    const r = Math.hypot(moi.pos.x, moi.pos.z) || 1, ux = moi.pos.x / r, uz = moi.pos.z / r, dehors = x * ux + z * uz, force = marge < 0.7 ? 1.4 : 0.8;
    if (dehors > 0) { x -= ux * dehors; z -= uz * dehors; }
    x -= ux * force; z -= uz * force;
  }
  const n = Math.hypot(x, z), k = n > 1 ? 1 / n : 1, pas = presse || marge < 1.4 ? 1 : 0.75; // il marche ; pour attaquer ou s'écarter du bord, il fonce
  return { x: x * k * pas, z: z * k * pas, geste };
}
