// La musique qui monte avec le combat (essai n° 4, Corentin, 23/12/2026), sans haut-parleur : l'état du combat du Tapis Libre
// donne une tension de 0 à 1, et la tension donne le filtre et le volume de la musique du combat. Elle ne dépend que de ce que
// le tableau d'affichage montre : le temps, le score, la période (et les périodes gagnées), le point en or. Le branchement :
// src/page/musique-combat.ts (l'écran) et src/moteur/ambiance-sonore.ts (la piste). Chiffres : REGLES.son.musiqueCombat.

import { REGLES } from './config';
import { ecartDe, periodesDuCombat, type EtatTapis } from './tapis-libre';

const M = REGLES.son.musiqueCombat;
const borne = (v: number) => Math.min(1, Math.max(0, v));

/** Ce que la tension lit d'un combat. */
export type CombatEcoute = Pick<EtatTapis, 'mode' | 'periodesS' | 'temps' | 'periode' | 'score' | 'orPoint' | 'manches'>;

/** La tension que le combat demande à cet instant (0 : coup d'envoi ; 1 : tout se joue). Elle monte avec le temps écoulé sur la
 *  durée totale, beaucoup quand le score est serré, peu quand il est à sens unique ; dans les dernières secondes d'une période
 *  qui peut finir le combat, un score serré la mène à 1 ; au point en or, elle est à 1. */
export function tensionDuCombat(e: CombatEcoute): number {
  if (e.orPoint) return 1;
  const P = periodesDuCombat(e), R = REGLES.combat3d.tapisLibre.reflexe;
  let total = 0, ecoule = 0;
  for (let i = 0; i < P.length; i++) {
    total += P[i]!;
    if (i < e.periode - 1) ecoule += P[i]!;
    else if (i === e.periode - 1) ecoule += P[i]! - Math.min(P[i]!, Math.max(0, e.temps));
  }
  const serre = borne(1 - Math.abs(e.score[0] - e.score[1]) / (ecartDe(e.mode) ?? R.pointsPeriode));
  const corps = borne(ecoule / total) * M.avantLaFin * (M.sensUnique + (1 - M.sensUnique) * serre);
  // La période peut finir le combat : la dernière, ou (style Réflexe) l'un des deux n'a plus qu'une période à gagner.
  const decisive = e.periode >= P.length || (e.mode === 'reflexe' && Math.max(e.manches[0], e.manches[1]) >= R.periodesGagnantes - 1);
  if (!decisive) return corps;
  const fin = borne((M.finDebutS - e.temps) / (M.finDebutS - M.finPleinS));
  const plein = borne((serre - M.serreMin) / (M.serrePlein - M.serreMin));
  return corps + (1 - corps) * fin * plein;
}

/** La tension entendue rejoint celle que le combat demande à vitesse limitée : jamais de saut. `dtS` : secondes passées. */
export function adoucir(entendue: number, demandee: number, dtS: number): number {
  const pas = Math.max(0, dtS) * M.vitesseParS;
  return entendue + Math.min(pas, Math.max(-pas, demandee - entendue));
}

/** Le filtre (Hz, `null` = sans filtre) et le facteur de volume d'une tension, par paliers : le haut-parleur ne reçoit un ordre
 *  qu'au changement de palier. À 1, la musique du combat telle qu'elle est sans tension. */
export function sonDeLaTension(tension: number): { etouffe: number | null; volume: number } {
  const t = Math.round(borne(tension) / M.palier) * M.palier;
  return {
    etouffe: t >= 1 - M.palier / 2 ? null : Math.round(M.filtreBasHz * (M.filtreHautHz / M.filtreBasHz) ** t),
    volume: M.volumeBas + (1 - M.volumeBas) * Math.min(1, t),
  };
}
