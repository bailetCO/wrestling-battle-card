// L'ordinateur du Tapis Libre (Corentin, 17/12/2026) : il tourne autour du joueur, garde sa distance, attaque de temps en temps
// (plus volontiers quand l'autre est déséquilibré), réagit aux attaques avec un temps de réaction, mord parfois aux feintes, et lutte
// au sol. Aucun affichage. Les chiffres : REGLES.combat3d.tapisLibre.niveaux. Il ne voit que ce qu'un joueur verrait.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { ATTAQUES, PROJECTIONS, autre, capVers, distance, grandePrete, peutLancer, type Commande, type EtatTapis, type Qui } from './tapis-libre';

const C = REGLES.combat3d.tapisLibre;
export const NIVEAUX_TAPIS = C.niveaux;
/** Ce que l'ordinateur retient d'un instant à l'autre. */
export interface MemoireIA {
  /** Secondes avant sa prochaine attaque, et celle qu'il prépare. */ attaqueDans: number; projet: string | null;
  /** Le sens dans lequel il tourne, et quand il en change. */ sens: 1 | -1; changeDans: number;
  /** Le geste de l'autre déjà vu (pour ne décider qu'une fois), et sa réponse à venir. */ vu: object | null; reponse: { dans: number; id: string } | null;
  solDans: number;
}
const entre = (h: Hasard, [a, b]: readonly number[]) => a + (b - a) * h();
export const memoireIA = (h: Hasard, niveau: number): MemoireIA => ({ attaqueDans: entre(h, C.niveaux[niveau].attaqueS), projet: null, sens: h() < 0.5 ? 1 : -1, changeDans: 1.5, vu: null, reponse: null, solDans: 1 });

/** L'élan des attaques de l'ordinateur, selon son niveau (à donner à `tapisNeuf`). */
export const elanIA = (niveau: number): number => C.niveaux[niveau].elan;

export function commandeIA(e: EtatTapis, j: Qui, niveau: number, m: MemoireIA, dt: number, h: Hasard): Commande {
  const N = C.niveaux[niveau], moi = e.l[j], o = autre(j), lui = e.l[o], rien: Commande = { x: 0, z: 0 };
  if (e.phase === 'sol') {
    const s = e.sol!, dessus = s.dessus === j, g = s.geste;
    // Il répond au geste de l'autre (une fois par geste), après son temps de réaction.
    if (g && g.qui === o && m.vu !== g) { m.vu = g; m.reponse = h() < N.sol ? { dans: entre(h, N.reactionS), id: dessus ? 'tenir' : 'bloquer' } : null; }
    if (m.reponse) { m.reponse.dans -= dt; if (m.reponse.dans <= 0) { const id = m.reponse.id; m.reponse = null; return { ...rien, geste: id }; } }
    m.solDans -= dt;
    if (m.solDans <= 0 && !g) { m.solDans = entre(h, [1, 2.2]) / (0.6 + N.sol); return { ...rien, geste: dessus ? 'retourner' : 'relever' }; }
    return rien;
  }
  if (e.phase !== 'debout') { m.reponse = null; m.vu = null; return rien; }
  // Il voit l'autre partir : attaque ou feinte, il ne sait pas. Il décide une fois s'il réagit, et avec quoi.
  const g = lui.geste;
  if (g && m.vu !== g && (C.attaques[g.id] || g.id === 'feinte')) {
    m.vu = g;
    const vraie = !!C.attaques[g.id], reagit = h() < (vraie ? N.reagit : N.mord * N.reagit * 1.6);
    if (reagit) {
      const bonne = !vraie || C.attaques[g.id].famille === 'jambes' ? 'sprawl' : 'post';
      m.reponse = { dans: entre(h, N.reactionS), id: h() < N.juste ? bonne : bonne === 'sprawl' ? 'post' : 'sprawl' };
    } else m.reponse = null;
  }
  if (m.reponse) { m.reponse.dans -= dt; if (m.reponse.dans <= 0) { const id = m.reponse.id; m.reponse = null; if (peutLancer(e, j, id)) return { ...rien, geste: id }; } }
  if (moi.geste || moi.fige > 0) return rien;

  const d = distance(e), cap = capVers(e, j), vers = { x: Math.sin(cap), z: Math.cos(cap) }, cote = { x: vers.z * m.sens, z: -vers.x * m.sens };
  m.changeDans -= dt; if (m.changeDans <= 0) { m.changeDans = entre(h, [1.2, 3.2]); if (h() < 0.5) m.sens = m.sens === 1 ? -1 : 1; }
  m.attaqueDans -= dt * (lui.equilibre < 50 ? 1.8 : 1) * (moi.averti ? 2 : 1);
  let veut = N.distanceM, geste: string | null = null;
  if (m.attaqueDans <= 0) {
    // Il choisit sa prise : la Grande Prise s'il l'a, sinon les jambes le plus souvent ; il s'approche à sa distance, puis part.
    if (!m.projet) m.projet = grandePrete(moi) || h() < 0.3 ? PROJECTIONS[Math.floor(h() * PROJECTIONS.length)] : ATTAQUES[Math.floor(h() * 2)];
    const A = C.attaques[m.projet]; veut = (A.portee[0] + A.portee[1]) / 2;
    if (d <= A.portee[1] - 0.1 && peutLancer(e, j, m.projet)) {
      const r = h();
      geste = r < N.feinte ? 'feinte' : r < N.feinte + N.snap && peutLancer(e, j, 'snap') ? 'snap' : m.projet;
      if (geste === m.projet) { m.projet = null; m.attaqueDans = entre(h, N.attaqueS); } else m.attaqueDans = 0.45; // la vraie attaque suit la feinte
    }
  }
  const avance = Math.max(-1, Math.min(1, (d - veut) * 1.6)), tour = m.attaqueDans <= 0 ? 0.25 : 0.55;
  let x = vers.x * avance + cote.x * tour, z = vers.z * avance + cote.z * tour;
  // Près du bord, il revient vers le centre.
  const r = Math.hypot(moi.pos.x, moi.pos.z), bord = C.tapis.rayonM - C.tapis.zoneRougeM;
  if (r > bord) { x -= (moi.pos.x / r) * 0.9; z -= (moi.pos.z / r) * 0.9; }
  const n = Math.hypot(x, z), k = n > 1 ? 1 / n : 1;
  const pas = m.attaqueDans <= 0 ? 1 : 0.75; // il marche ; pour attaquer, il fonce
  return { x: x * k * pas, z: z * k * pas, geste };
}
