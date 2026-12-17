// Des joueurs simulés pour le Tapis Libre (Corentin, 17/12/2026) : ils servent aux tests et au réglage (scripts/tapis-libre.ts), pour
// trouver les stratégies qui gagneraient toujours avant qu'un joueur ne les trouve. Aucun affichage.
import { REGLES } from './config';
import { creerHasard, type Hasard } from './hasard';
import { autre, avancer, capVers, distance, peutLancer, tapisNeuf, type Commande, type EtatTapis, type Qui, type RaisonFin } from './tapis-libre';
import { commandeIA, elanIA, memoireIA } from './tapis-libre-ia';

const C = REGLES.combat3d.tapisLibre;
export interface Robot {
  /** La distance qu'il cherche, et ce qu'il lance quand il peut (dans l'ordre : le premier possible part). */ distanceM: number; attaques: readonly string[];
  /** Secondes entre deux attaques. */ entreS: number;
  /** Il réagit aux attaques : la part des fois, la part de bonnes défenses, son temps de réaction (0 : pile dans le doré). */ reagit: number; juste: number; reactionS: number | 'or';
  /** Il mord aux feintes (part des fois). */ mord: number;
  /** Au sol : il agit, et il répond aux gestes de l'autre (part des fois). */ sol: boolean; solReagit: number;
  /** Il fuit au lieu de lutter. */ fuit?: boolean;
}
export const ROBOTS: Record<string, Robot> = {
  debutant: { distanceM: 1.8, attaques: ['double-jambe', 'simple-jambe'], entreS: 4.5, reagit: 0.3, juste: 0.5, reactionS: 0.45, mord: 0.8, sol: true, solReagit: 0.1 },
  bon: { distanceM: 1.7, attaques: ['feinte', 'double-jambe', 'snap', 'simple-jambe', 'tour-de-hanche'], entreS: 2.6, reagit: 0.75, juste: 0.85, reactionS: 0.33, mord: 0.4, sol: true, solReagit: 0.6 },
  parfait: { distanceM: 1.7, attaques: ['feinte', 'double-jambe', 'snap', 'simple-jambe'], entreS: 2, reagit: 1, juste: 1, reactionS: 'or', mord: 0, sol: true, solReagit: 1 },
  doubleSansArret: { distanceM: 1.6, attaques: ['double-jambe'], entreS: 0, reagit: 0, juste: 0, reactionS: 0.4, mord: 0, sol: true, solReagit: 0 },
  projectionSansArret: { distanceM: 1.15, attaques: ['tour-de-hanche'], entreS: 0, reagit: 0, juste: 0, reactionS: 0.4, mord: 0, sol: true, solReagit: 0 },
  feinteur: { distanceM: 1.6, attaques: ['feinte', 'double-jambe'], entreS: 0.2, reagit: 0, juste: 0, reactionS: 0.4, mord: 0, sol: true, solReagit: 0 },
  claqueur: { distanceM: 1.3, attaques: ['snap', 'double-jambe'], entreS: 0.2, reagit: 0, juste: 0, reactionS: 0.4, mord: 0, sol: true, solReagit: 0 },
  pousseur: { distanceM: 1.2, attaques: ['post'], entreS: 0, reagit: 0, juste: 0, reactionS: 0.4, mord: 0, sol: true, solReagit: 0 },
  tortue: { distanceM: 2.4, attaques: [], entreS: 99, reagit: 1, juste: 1, reactionS: 0.3, mord: 0, sol: false, solReagit: 1 },
  fuyard: { distanceM: 6, attaques: [], entreS: 99, reagit: 0, juste: 0, reactionS: 0.3, mord: 0, sol: false, solReagit: 0, fuit: true },
};
interface MemoireRobot { dans: number; rang: number; vu: object | null; reponse: { dans: number; id: string } | null; solDans: number }

function commandeRobot(e: EtatTapis, j: Qui, R: Robot, m: MemoireRobot, dt: number, h: Hasard): Commande {
  const rien: Commande = { x: 0, z: 0 }, o = autre(j), lui = e.l[o], moi = e.l[j];
  if (e.phase === 'sol') {
    const s = e.sol!, dessus = s.dessus === j, g = s.geste;
    if (g && g.qui === o && m.vu !== g) { m.vu = g; m.reponse = h() < R.solReagit ? { dans: R.reactionS === 'or' ? g.duree * (1 - C.sol.orPart + 0.05) : R.reactionS, id: dessus ? 'tenir' : 'bloquer' } : null; }
    if (m.reponse) { m.reponse.dans -= dt; if (m.reponse.dans <= 0) { const id = m.reponse.id; m.reponse = null; return { ...rien, geste: id }; } }
    m.solDans -= dt;
    if (R.sol && m.solDans <= 0 && !g) { m.solDans = 0.8; return { ...rien, geste: dessus ? 'retourner' : 'relever' }; }
    return rien;
  }
  if (e.phase !== 'debout') { m.reponse = null; m.vu = null; return rien; }
  const g = lui.geste;
  if (g && m.vu !== g && (C.attaques[g.id] || g.id === 'feinte')) {
    m.vu = g;
    const vraie = !!C.attaques[g.id];
    if (h() < (vraie ? R.reagit : R.mord)) {
      const bonne = !vraie || C.attaques[g.id].famille === 'jambes' ? 'sprawl' : 'post';
      m.reponse = { dans: R.reactionS === 'or' ? g.duree * (1 - C.defense.orPart + 0.05) : R.reactionS * (0.8 + 0.4 * h()), id: h() < R.juste ? bonne : bonne === 'sprawl' ? 'post' : 'sprawl' };
    } else m.reponse = null;
  }
  if (m.reponse) { m.reponse.dans -= dt; if (m.reponse.dans <= 0) { const id = m.reponse.id; m.reponse = null; if (peutLancer(e, j, id)) return { ...rien, geste: id }; } }
  if (moi.geste || moi.fige > 0) return rien;
  const d = distance(e), cap = capVers(e, j), avance = R.fuit ? -1 : Math.max(-1, Math.min(1, (d - R.distanceM) * 2));
  let x = Math.sin(cap) * avance, z = Math.cos(cap) * avance, geste: string | null = null;
  if (R.fuit) { x += Math.cos(cap) * 0.8; z -= Math.sin(cap) * 0.8; }
  m.dans -= dt;
  if (m.dans <= 0 && R.attaques.length) {
    const id = R.attaques[m.rang % R.attaques.length];
    if (peutLancer(e, j, id)) { geste = id; m.rang++; m.dans = id === 'feinte' || id === 'snap' ? 0.4 : R.entreS; }
  }
  return { x, z, geste };
}

export interface Bilan { gagnant: Qui; fin: RaisonFin; score: [number, number]; dureeS: number }
/** Un combat entier : le robot (lutteur 0) contre l'ordinateur du niveau donné. */
export function combatRobot(nom: string, niveau: number, graine: number, pas = 1 / 20): Bilan {
  const h = creerHasard(graine), e = tapisNeuf({ elan: [1, elanIA(niveau)] }), R = ROBOTS[nom], mr: MemoireRobot = { dans: 1, rang: 0, vu: null, reponse: null, solDans: 0.5 }, mi = memoireIA(h, niveau);
  let t = 0;
  while (e.phase !== 'fin' && t < 900) { avancer(e, pas, [commandeRobot(e, 0, R, mr, pas, h), commandeIA(e, 1, niveau, mi, pas, h)], h); t += pas; }
  return { gagnant: e.gagnant ?? 1, fin: e.fin ?? 'temps', score: e.score, dureeS: t };
}
/** Sur `n` combats : la part de victoires du robot, la durée moyenne, les points moyens, et comment ils finissent. */
export function serie(nom: string, niveau: number, n: number, graine = 1) {
  let gagnes = 0, duree = 0; const points = [0, 0], fins: Record<string, number> = {};
  for (let i = 0; i < n; i++) { const b = combatRobot(nom, niveau, graine + i * 7919); if (b.gagnant === 0) gagnes++; duree += b.dureeS; points[0] += b.score[0]; points[1] += b.score[1]; fins[b.fin] = (fins[b.fin] ?? 0) + 1; }
  return { victoires: gagnes / n, dureeS: duree / n, points: [points[0] / n, points[1] / n], fins };
}
