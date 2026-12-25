// Des joueurs simulés pour le Tapis Libre (Corentin, 17/12/2026) : ils servent aux tests et au réglage (scripts/tapis-libre.ts), pour
// trouver les stratégies qui gagneraient toujours avant qu'un joueur ne les trouve. Ils jouent avec les trois boutons du joueur ;
// les « experts » défendent aussi à la main. Aucun affichage.
import { REGLES } from './config';
import { creerHasard, type Hasard } from './hasard';
import { attaqueDe, autre, avancer, fenetreDefense, capVers, conseil, distance, gesteDuBouton, gesteReflexe, grandePrete, type BoutonReflexe, margeBord, peutLancer, tapisNeuf, type Bouton, type Commande, type EtatTapis, type Mode, type Position, type Qui, type RaisonFin, viseSol } from './tapis-libre';
import { atoutsIA, commandeIA, elanIA, memoireIA } from './tapis-libre-ia';

const C = REGLES.combat3d.tapisLibre;
export interface Robot {
  /** La distance qu'il cherche, et les boutons qu'il touche, l'un après l'autre (`conseil` : il suit le voyant de l'écran). */ distanceM: number; boutons: readonly (Bouton | 'conseil')[];
  /** Secondes entre deux touches. */ entreS: number;
  /** Au sol : la part des fois où il touche quand le curseur entre dans sa zone (0 : il ne fait rien). */ sol: number;
  /** Expert : la part des attaques qu'il défend à la main, la part de bonnes défenses, son temps de réaction (`or` : pile dans le doré). */ reagit?: number; juste?: number; reactionS?: number | 'or';
  /** Il provoque dès qu'il peut ; `loin` : il reste à distance pour danser, jusqu'à sa Grande Prise. */ provoque?: 'toujours' | 'loin';
  /** Il fuit au lieu de lutter ; il marche sur l'autre sans arrêt ; il ne regarde pas le bord. */ fuit?: boolean; fonce?: boolean; imprudent?: boolean;
  /** Style Réflexe : les boutons qu'il touche, l'un après l'autre (parmi les huit). Il défend au signal (`reagit`, `juste`) ; `tot` : il défend trop tôt. */ reflexe?: readonly BoutonReflexe[]; tot?: boolean; /** Il prépare (tête de près, feinte de loin) tant que l'autre n'est pas à prendre. */ patient?: boolean;
  /** Style Réflexe, accrochés : il emmène l'autre vers le bord au lieu d'attaquer. */ emmene?: boolean; /** Il tient, sans rien faire de plus. */ tientSeul?: boolean;
  /** Folkstyle : la position qu'il choisit (debout par défaut) ; dessous, il vise le cœur de sa zone (le renversement). */ choix?: Position; coeur?: boolean;
}
export const ROBOTS: Record<string, Robot> = {
  debutant: { distanceM: 1.8, boutons: ['jambes', 'jambes', 'projection'], entreS: 4, sol: 0.35 },
  suitLesConseils: { distanceM: 1.7, boutons: ['conseil'], entreS: 1.6, sol: 0.6 },
  bon: { distanceM: 1.5, boutons: ['conseil'], entreS: 0.9, sol: 0.8 },
  jambesSansArret: { distanceM: 1.6, boutons: ['jambes'], entreS: 0, sol: 0.5 },
  projectionSansArret: { distanceM: 1.2, boutons: ['projection'], entreS: 0, sol: 0.5 },
  preparerSansArret: { distanceM: 1.4, boutons: ['preparer'], entreS: 0, sol: 0.5 },
  feinteJambes: { distanceM: 1.9, boutons: ['preparer', 'jambes'], entreS: 0.15, sol: 0.5 },
  tiradeProjection: { distanceM: 1.4, boutons: ['preparer', 'projection'], entreS: 0.15, sol: 0.5 },
  claqueProjection: { distanceM: 1.05, boutons: ['preparer', 'projection'], entreS: 0.15, sol: 0.5 },
  fonceur: { distanceM: 0.5, boutons: [], entreS: 99, sol: 0, fonce: true },
  tortue: { distanceM: 2.4, boutons: [], entreS: 99, sol: 0 },
  fuyard: { distanceM: 6, boutons: [], entreS: 99, sol: 0, fuit: true },
  sorteur: { distanceM: 9, boutons: [], entreS: 99, sol: 0, fuit: true, imprudent: true },
  // La Provocation (les trois styles) : danser ne doit pas suffire à gagner.
  danseur: { distanceM: 1.7, boutons: ['conseil'], entreS: 1.6, sol: 0.6, provoque: 'toujours' },
  danseurLoin: { distanceM: 1.7, boutons: ['conseil'], entreS: 1.6, sol: 0.6, provoque: 'loin' },
  // Folkstyle : ceux qui ne jouent qu'au sol.
  dessousToujours: { distanceM: 1.8, boutons: ['jambes', 'jambes', 'projection'], entreS: 4, sol: 0.8, choix: 'dessous' },
  dessusToujours: { distanceM: 1.8, boutons: ['jambes', 'jambes', 'projection'], entreS: 4, sol: 0.8, choix: 'dessus' },
  renverseur: { distanceM: 1.8, boutons: ['jambes', 'jambes', 'projection'], entreS: 4, sol: 0.8, choix: 'dessous', coeur: true },
  expertBon: { distanceM: 1.5, boutons: ['conseil'], entreS: 0.9, sol: 0.8, reagit: 0.75, juste: 0.85, reactionS: 0.33 },
  expertParfait: { distanceM: 1.5, boutons: ['conseil'], entreS: 0.9, sol: 1, reagit: 1, juste: 1, reactionS: 'or' },
  expertTortue: { distanceM: 2.4, boutons: [], entreS: 99, sol: 0, reagit: 1, juste: 1, reactionS: 0.3 },
  // Style Réflexe : ils jouent avec les huit boutons et défendent au signal.
  reflexeBon: { distanceM: 1.5, boutons: [], reflexe: ['impact', 'single', 'impact'], patient: true, entreS: 0.35, sol: 0.8, reagit: 0.8, juste: 0.9 },
  /** Il accroche et enchaîne aussitôt, sans jamais défendre ni attaquer autrement. */
  reflexeNuqueSansArret: { distanceM: 1.2, boutons: [], reflexe: ['nuque', 'hanche'], entreS: 0, sol: 0.5 },
  reflexeJambeSansArret: { distanceM: 1.7, boutons: [], reflexe: ['jambe'], entreS: 0, sol: 0.5 },
  /** Il accroche la jambe et emmène l'autre dehors, sans jamais attaquer. */
  reflexeSortie: { distanceM: 1.8, boutons: [], reflexe: ['jambe'], entreS: 0.2, sol: 0.5, reagit: 0.8, juste: 0.9, emmene: true },
  reflexeHanche: { distanceM: 1.2, boutons: [], reflexe: ['nuque', 'hanche'], entreS: 0.2, sol: 0.8, reagit: 0.8, juste: 0.9 },
  reflexeMoyen: { distanceM: 1.7, boutons: [], reflexe: ['impact', 'single'], patient: true, entreS: 1.4, sol: 0.5, reagit: 0.5, juste: 0.8 },
  reflexeDebutant: { distanceM: 1.8, boutons: [], reflexe: ['impact', 'single', 'jambe'], entreS: 3.5, sol: 0.3, reagit: 0.45, juste: 0.8 },
  reflexeImpactSansArret: { distanceM: 1.6, boutons: [], reflexe: ['impact'], entreS: 0, sol: 0.5 },
  reflexeControleSansArret: { distanceM: 2, boutons: [], reflexe: ['jambe'], entreS: 0, sol: 0.5, tientSeul: true },
  reflexeMatraquageSansArret: { distanceM: 1.1, boutons: [], reflexe: ['matraquage'], entreS: 0, sol: 0.5 },
  reflexeMur: { distanceM: 2.4, boutons: [], reflexe: [], entreS: 99, sol: 0, reagit: 1, juste: 1, reactionS: 'or' },
  reflexeTropTot: { distanceM: 2.4, boutons: [], reflexe: [], entreS: 99, sol: 0, reagit: 1, juste: 1, tot: true },
};
interface MemoireRobot { dans: number; rang: number; vu: object | null; reponse: { dans: number; id: string } | null; dedans: boolean }

function commandeRobot(e: EtatTapis, j: Qui, R: Robot, m: MemoireRobot, dt: number, h: Hasard): Commande {
  const rien: Commande = { x: 0, z: 0 }, o = autre(j), lui = e.l[o], moi = e.l[j];
  if (e.phase === 'choix') return e.choix!.qui === j ? { ...rien, geste: `choix-${R.choix ?? 'debout'}` } : rien;
  if (e.phase === 'sol' && e.mode === 'reflexe') {
    // Le sol aux boutons : il défend au signal (comme debout), suit sa flèche sur le dos, et tente ses actions l'une après l'autre.
    const s = e.sol!, dessus = s.dessus === j, g = lui.geste;
    if (s.danger !== null && s.fleches) return h() < R.sol ? { x: s.fleches[j].x, z: s.fleches[j].z } : rien;
    const parade: Record<string, string> = { 'sol-echapper': 'sol-retenir', 'sol-switch': 'sol-recul', 'sol-bascule': 'sol-verrou', 'sol-ceinture': 'sol-verrou' };
    if (R.reagit && g && m.vu !== g && parade[g.id]) { m.vu = g; m.reponse = h() < R.reagit ? { dans: R.tot ? 0 : Math.max(0, g.duree - g.age - fenetreDefense(e, j) * (0.25 + 0.6 * h())), id: h() < (R.juste ?? 1) ? parade[g.id] : 'sol-recul' } : null; }
    if (m.reponse) { m.reponse.dans -= dt; if (m.reponse.dans <= 0) { const id = m.reponse.id; m.reponse = null; if (peutLancer(e, j, id)) return { ...rien, geste: id }; } }
    if (moi.geste || moi.fige > 0 || !R.sol) return rien;
    m.dans -= dt; if (m.dans > 0) return rien;
    const suite = dessus ? ['sol-pression', 'sol-bascule', 'sol-pression', 'sol-ceinture'] : ['sol-feinte', 'sol-echapper', 'sol-switch'], id = suite[m.rang % suite.length]; m.rang++;
    if (!peutLancer(e, j, id)) return rien;
    m.dans = Math.max(0.4, R.entreS); return { ...rien, geste: id };
  }
  if (e.phase === 'sol') {
    const vise = viseSol(e, j, dt), folk = e.mode === 'folk' && e.sol!.danger === null, dessous = folk && e.sol!.dessus !== j, dedans = R.coeur && dessous ? vise === 'coeur' : dessous ? vise === 'zone' : vise !== 'hors', entree = dedans && !m.dedans; m.dedans = dedans;
    return entree && peutLancer(e, j, 'sol') && h() < R.sol ? { ...rien, geste: 'sol' } : rien;
  }
  m.dedans = false;
  if (e.phase !== 'debout') { m.reponse = null; m.vu = null; return rien; }
  // L'expert défend à la main : il voit l'attaque (ou la feinte) partir, et répond après son temps de réaction.
  const g = lui.geste;
  if (R.reagit && g && m.vu !== g && (attaqueDe(g.id) || g.id === 'feinte' || (e.mode === 'reflexe' && (g.id === 'snap' || !!C.reflexe.controles[g.id])))) {
    m.vu = g;
    if (attaqueDe(g.id) && h() < R.reagit) {
      const bonne = attaqueDe(g.id)!.famille === 'jambes' ? 'sprawl' : 'post';
      const F = fenetreDefense(e, j);
      m.reponse = { dans: e.mode === 'reflexe' ? (R.tot ? 0 : Math.max(0, g.duree - g.age - F * (R.reactionS === 'or' ? C.reflexe.parfait * 0.5 : 0.25 + 0.6 * h()))) : R.reactionS === 'or' ? g.duree * (1 - C.defense.orPart + 0.05) : (R.reactionS ?? 0.3) * (0.8 + 0.4 * h()), id: h() < (R.juste ?? 1) ? bonne : bonne === 'sprawl' ? 'post' : 'sprawl' };
    } else if (C.reflexe.controles[g.id] && h() < R.reagit) m.reponse = { dans: 0.25 + 0.35 * h(), id: 'sprawl' }; // il voit le bras venir et se dégage
    else m.reponse = null;
  }
  if (m.reponse) { m.reponse.dans -= dt; if (m.reponse.dans <= 0) { const id = m.reponse.id; m.reponse = null; if (peutLancer(e, j, id)) return { ...rien, geste: id }; } }
  if (e.accroche) {
    // Accrochés : tenu, il attend sa réponse (plus haut) ou finit par se dégager ; il tient : sa prise, ou il emmène l'autre dehors.
    const a = e.accroche, c = capVers(e, j), vers = { x: Math.sin(c), z: Math.cos(c) };
    if (a.qui !== j) return { ...rien, geste: !m.reponse && a.age > 1.5 && peutLancer(e, j, 'sprawl') ? 'sprawl' : null };
    if (R.emmene || R.tientSeul) return { ...(R.emmene ? vers : rien), geste: null };
    const suite = C.reflexe.controles[a.par].suite; return { ...vers, geste: a.age > Math.min(0.3, R.entreS) && peutLancer(e, j, suite) ? suite : null };
  }
  if (moi.geste || moi.fige > 0) return rien;
  const d = distance(e), cap = capVers(e, j), danse = R.provoque === 'loin' && !grandePrete(moi), avance = R.fuit ? -1 : R.fonce ? 1 : Math.max(-1, Math.min(1, (d - (danse ? 3.4 : R.distanceM)) * 2));
  if (R.provoque && !grandePrete(moi) && (!danse || d > 2.6) && peutLancer(e, j, 'provocation')) return { ...rien, geste: 'provocation' };
  let x = Math.sin(cap) * avance, z = Math.cos(cap) * avance, geste: string | null = null;
  if (R.fuit) { x += Math.cos(cap) * 0.8; z -= Math.sin(cap) * 0.8; }
  // Il ne sort pas du tapis tout seul (sauf l'imprudent).
  if (!R.imprudent && margeBord(moi) < 0.9) { const r = Math.hypot(moi.pos.x, moi.pos.z) || 1, ux = moi.pos.x / r, uz = moi.pos.z / r, dehors = x * ux + z * uz; if (dehors > 0) { x -= ux * dehors; z -= uz * dehors; } if (margeBord(moi) < 0.4) { x -= ux; z -= uz; } }
  m.dans -= dt;
  if (m.dans <= 0 && R.reflexe?.length) {
    const pret = lui.ouvert > 0 || lui.fige > 0 || lui.equilibre < 60;
    const id = gesteReflexe(e, j, R.patient && !pret ? (d <= C.reflexe.contactM + 0.2 ? 'matraquage' : m.rang % 2 ? 'feinte' : 'jambe') : R.reflexe[m.rang % R.reflexe.length]);
    if (peutLancer(e, j, id)) { geste = id; m.dans = R.entreS; }
    m.rang++; // un bouton qui ne part pas (trop loin, pas d'angle) : il passe au suivant
  } else if (m.dans <= 0 && R.boutons.length) {
    const voulu = R.boutons[m.rang % R.boutons.length], bouton = voulu === 'conseil' ? conseil(e, j).bouton : voulu, id = bouton ? gesteDuBouton(e, j, bouton) : null;
    if (peutLancer(e, j, id)) { geste = id; m.rang++; m.dans = R.entreS; }
  }
  return { x, z, geste };
}

export interface Bilan { gagnant: Qui; fin: RaisonFin; score: [number, number]; dureeS: number }
/** Un combat entier : le robot (lutteur 0) contre l'ordinateur du niveau donné. `dureeS` : le temps de jeu, replacements compris. */
export function combatRobot(nom: string, niveau: number, graine: number, pas = 1 / 20, mode: Mode = 'libre', sol?: boolean): Bilan {
  const h = creerHasard(graine), e = tapisNeuf({ elan: [1, elanIA(niveau, mode)], atouts: [{ attaque: 1, defense: 1 }, atoutsIA(niveau, mode)], mode, manuel: [mode === 'reflexe', false], ...(sol === undefined ? {} : { sol }) }), R = ROBOTS[nom];
  const mr: MemoireRobot = { dans: 1, rang: 0, vu: null, reponse: null, dedans: false }, mi = memoireIA(h, niveau, mode);
  let t = 0;
  while (e.phase !== 'fin' && t < 1500) { avancer(e, pas, [commandeRobot(e, 0, R, mr, pas, h), commandeIA(e, 1, niveau, mi, pas, h)], h); t += pas; }
  return { gagnant: e.gagnant ?? 1, fin: e.fin ?? 'temps', score: e.score, dureeS: t };
}
/** Sur `n` combats : la part de victoires du robot, la durée moyenne, les points moyens, et comment ils finissent. */
export function serie(nom: string, niveau: number, n: number, graine = 1, mode: Mode = 'libre', sol?: boolean) {
  let gagnes = 0, duree = 0; const points = [0, 0], fins: Record<string, number> = {};
  for (let i = 0; i < n; i++) { const b = combatRobot(nom, niveau, graine + i * 7919, 1 / 20, mode, sol); if (b.gagnant === 0) gagnes++; duree += b.dureeS; points[0] += b.score[0]; points[1] += b.score[1]; fins[b.fin] = (fins[b.fin] ?? 0) + 1; }
  return { victoires: gagnes / n, dureeS: duree / n, points: [points[0] / n, points[1] / n], fins };
}
