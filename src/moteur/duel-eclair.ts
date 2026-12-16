// Le Cercle de Poussière (combats 3D, lot 2, étape 1 ; Corentin, 16/12/2026) : le combat éclair, sans affichage.
// L'adversaire découvre une zone de son corps, un anneau se resserre dessus, le joueur la touche : la prise part. Au bon moment,
// les deux épaules sont plaquées (3 points, c'est gagné) ; un peu à côté, il est mis au sol (1 point) ; juste après la fermeture, bloqué ; sur une
// zone fermée (trop tôt compris), il se fait écraser ou contrer (1 point contre lui), parfois bloquer. Points et victoire : combat3d-regles.ts (lutte de plage).
// Chiffres : REGLES.combat3d.duel. Le hasard est donné par l'appelant (hasard.ts) : un duel se rejoue à l'identique.
import { REGLES } from './config';
import { choisirParmi, type Hasard } from './hasard';
import { appliquer, finAuTemps, scoreDepart, type Cote, type Evenement, type Score } from './combat3d-regles';
import type { Version } from './clip-a-deux';

const D = REGLES.combat3d.duel;
export type Zone = keyof typeof D.zones;
export const ZONES = Object.keys(D.zones) as Zone[];
export const NIVEAUX_DUEL = D.niveaux;

/** La zone que l'adversaire découvre : depuis combien de temps, et pour combien (secondes). */
export interface Ouverture { zone: Zone; age: number; duree: number }
export type Justesse = 'parfait' | 'bon' | 'presque' | 'rate';
/** Un échange : la zone touchée, la prise jouée et sa version, et ce que l'arbitre en dit (null : personne ne marque). */
export interface Echange { zone: Zone; action: string; version: Version; justesse: Justesse; evenement: Evenement | null }
export interface EtatDuel {
  niveau: number; phase: 'garde' | 'prise' | 'fini'; temps: number; enOr: boolean; score: Score;
  ouverture: Ouverture | null;
  /** Avant la prochaine ouverture (secondes). */
  repos: number;
  /** La dernière zone découverte, et son âge depuis qu'elle s'est refermée (un toucher un peu tardif est bloqué, pas puni). */
  derniere: { zone: Zone; depuis: number } | null;
  /** L'échange en cours ; `marque` : ses points sont déjà comptés. */
  echange: Echange | null; marque: boolean; echanges: Echange[];
}

export const duelNeuf = (niveau = 0): EtatDuel => ({
  niveau: Math.max(0, Math.min(D.niveaux.length - 1, niveau)), phase: 'garde', temps: D.dureeS, enOr: false, score: scoreDepart(),
  ouverture: null, repos: D.premiereS, derniere: null, echange: null, marque: false, echanges: [],
});
const fini = (e: EtatDuel, score: Score): EtatDuel => ({ ...e, score, phase: 'fini', ouverture: null });

/** Le temps passe. Le chrono tourne aussi pendant une prise, mais une prise partie va au bout. */
export function avancer(e: EtatDuel, dt: number, hasard: Hasard): EtatDuel {
  if (e.phase === 'fini' || dt <= 0) return e;
  const temps = e.enOr ? 0 : Math.max(0, e.temps - dt);
  if (e.phase === 'prise') return { ...e, temps };
  if (temps <= 0 && !e.enOr) return auTemps({ ...e, temps });
  const N = D.niveaux[e.niveau], derniere = e.derniere && { ...e.derniere, depuis: e.derniere.depuis + dt };
  if (e.ouverture) {
    const age = e.ouverture.age + dt;
    if (age < e.ouverture.duree) return { ...e, temps, derniere, ouverture: { ...e.ouverture, age } };
    return { ...e, temps, ouverture: null, repos: N.entreS[0] + hasard() * (N.entreS[1] - N.entreS[0]), derniere: { zone: e.ouverture.zone, depuis: age - e.ouverture.duree } };
  }
  const repos = e.repos - dt;
  if (repos > 0) return { ...e, temps, derniere, repos };
  // Jamais deux fois de suite la même zone.
  return { ...e, temps, derniere, repos: 0, ouverture: { zone: choisirParmi(hasard, ZONES.filter((z) => z !== e.derniere?.zone)), age: 0, duree: N.ouvertureS } };
}
/** Le temps est écoulé : le plus haut score gagne ; à égalité, le prochain point décide (point en or). */
function auTemps(e: EtatDuel): EtatDuel {
  const s = finAuTemps(e.score);
  return s.vainqueur === null ? { ...e, enOr: true, temps: 0 } : fini(e, s);
}

/** Où en est l'anneau : 1 = il touche la zone (le bon moment) ; avant, plus de 1 ; après, il s'efface (moins de 1). */
export const anneau = (o: Ouverture): number => { const k = o.age / (o.duree * D.pic); return k <= 1 ? 2 - k : 1 - (o.age - o.duree * D.pic) / (o.duree * (1 - D.pic)); };
/** De combien on est en avance (négatif) ou en retard (positif) sur le bon moment, en secondes. */
export const decalage = (o: Ouverture): number => o.age - o.duree * D.pic;
/** La tolérance du bon moment (secondes) : l'adversaire fatigue, elle grandit à chaque échange. */
export const toleranceParfait = (e: EtatDuel): number => { const P = D.niveaux[e.niveau].parfaitS; return P[Math.min(e.echanges.length, P.length - 1)]; };
export function justesseDe(e: EtatDuel, zone: Zone): Justesse {
  const o = e.ouverture;
  if (o?.zone === zone) return Math.abs(decalage(o)) <= toleranceParfait(e) ? 'parfait' : 'bon';
  if (e.derniere?.zone === zone && e.derniere.depuis <= D.presqueS) return 'presque';
  return 'rate';
}

const JOUEUR: Cote = 0, ADVERSAIRE: Cote = 1;
/** Le joueur touche une zone : la prise part (l'état ne change pas si ce n'est pas le moment : une prise est en cours, ou c'est fini). */
export function toucher(e: EtatDuel, zone: Zone, hasard: Hasard): EtatDuel {
  if (e.phase !== 'garde') return e;
  const justesse = justesseDe(e, zone);
  // Les prises d'une zone, à tour de rôle ; au bon moment, une prise qui met sur le dos : les deux épaules plaquées se voient.
  const prises = justesse === 'parfait' ? D.zones[zone].filter((p) => D.surLeDos.includes(p)) : D.zones[zone];
  const action = prises[e.echanges.filter((x) => x.zone === zone).length % prises.length];
  let version: Version = 'reussie', evenement: Evenement | null = null;
  if (justesse === 'parfait') evenement = { type: 'projection', auteur: JOUEUR, epaules: 2 };
  else if (justesse === 'bon') evenement = { type: 'chute', qui: ADVERSAIRE };
  else if (justesse === 'presque') version = 'bloquee';
  else {
    const F = D.niveaux[e.niveau].faute, n = hasard() * (F.ecrasee + F.contree + F.bloquee);
    version = n < F.ecrasee ? 'ecrasee' : n < F.ecrasee + F.contree ? 'contree' : 'bloquee';
    if (version !== 'bloquee') evenement = { type: 'chute', qui: JOUEUR };
  }
  const echange: Echange = { zone, action, version, justesse, evenement };
  return { ...e, phase: 'prise', ouverture: null, derniere: null, echange, marque: false, echanges: [...e.echanges, echange] };
}
/** Les points de l'échange en cours tombent (au moment de l'impact). Une seule fois. */
export function marquer(e: EtatDuel): EtatDuel {
  if (e.phase !== 'prise' || !e.echange || e.marque) return e;
  const score = e.echange.evenement ? appliquer(D.style, e.score, e.echange.evenement) : e.score;
  // Au point en or, le premier qui marque a gagné.
  const s = e.enOr ? finAuTemps(score) : score;
  return { ...e, marque: true, score: e.enOr && s.vainqueur !== null ? { ...s, raison: 'or' } : s };
}
/** Ce que l'échange rapporte : à qui, et combien de points (null : rien, ou pas encore compté). */
export function gain(avant: Score, apres: Score): { qui: Cote; points: number } | null {
  const d = ([0, 1] as const).map((c) => apres.points[c] - avant.points[c]), qui = d[0] > 0 ? 0 : d[1] > 0 ? 1 : null;
  return qui === null ? null : { qui, points: d[qui] };
}
/** La prise est finie : on compte (si ce n'est fait), puis retour en garde, ou fin du duel. */
export function reprendre(e: EtatDuel): EtatDuel {
  if (e.phase !== 'prise') return e;
  const m = marquer(e);
  if (m.score.vainqueur !== null) return fini(m, m.score);
  const suite: EtatDuel = { ...m, phase: 'garde', echange: null, marque: false, ouverture: null, derniere: null, repos: D.premiereS };
  return suite.temps <= 0 && !suite.enOr ? auTemps(suite) : suite;
}
