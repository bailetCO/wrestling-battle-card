// Le classé sur le tapis (Tapis Libre à deux, étape 3b, Corentin, QCM du 19/12/2026) : ce qu'un combat classé fait compter, sans
// affichage. Chiffres et textes : REGLES.classement.tapis (et REGLES.classement pour défaites et abandons, comme aux cartes).
import { REGLES } from './config';
import type { RaisonFinLigne } from './tapis-deux-compte';

/** Le barème du classé sur le tapis : contre un joueur, ou contre l'ordinateur (personne trouvé : compté à moitié). */
export function baremeTapis(contreOrdi: boolean): { victoire: number; defaite: number; abandon: number } {
  const R = REGLES.classement, T = R.tapis, O = R.ordiSiPersonne;
  return contreOrdi ? { victoire: T.victoireOrdi, defaite: O.defaite, abandon: O.abandon } : { victoire: T.victoire, defaite: R.defaiteEnLigne, abandon: R.abandonEnLigne };
}

/** Le niveau de l'ordinateur (0 à 2 du Tapis Libre) selon la division du joueur. */
export function niveauOrdiTapis(division: number): number {
  const n = REGLES.classement.tapis.niveauOrdi;
  return n[Math.max(0, Math.min(n.length - 1, division))];
}

export type IssueClasse = 'victoire' | 'defaite' | 'abandon' | null;

/**
 * Ce que compte la fin d'un combat classé sur le tapis. Connexion perdue : rien (ni gain ni perte). J'abandonne : la perte
 * d'abandon. L'autre abandonne : victoire, seulement après un vrai combat (REGLES.combat3d.tapisLibre.ligne.compte.abandonMinS).
 * `quetes` : le combat compte pour les quêtes (pas sur un abandon) ; `consolation` : défaite au combat (booster rare toutes les 2).
 */
export function issueClasseTapis(f: { gagne: boolean; raison: RaisonFinLigne; dureeS: number }): { issue: IssueClasse; quetes: boolean; consolation: boolean } {
  if (f.raison === 'coupure') return { issue: null, quetes: false, consolation: false };
  if (f.raison === 'abandon') {
    if (!f.gagne) return { issue: 'abandon', quetes: false, consolation: false };
    return { issue: f.dureeS >= REGLES.combat3d.tapisLibre.ligne.compte.abandonMinS ? 'victoire' : null, quetes: false, consolation: false };
  }
  return f.gagne ? { issue: 'victoire', quetes: true, consolation: false } : { issue: 'defaite', quetes: true, consolation: true };
}

/** La phrase de la carte de fin (le changement réel vient du classement : `gain`, positif ou négatif). */
export function texteFinClasse(issue: IssueClasse, gain: number): string {
  const T = REGLES.classement.tapis;
  if (issue === null) return T.finRien;
  return gain >= 0 ? T.finVictoire.replace('{n}', String(gain)) : T.finDefaite.replace('{n}', String(-gain));
}
