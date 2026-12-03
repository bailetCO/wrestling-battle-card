// Recherche d'un adversaire en ligne (28/11/2026), sans affichage. File d'attente dans la base en
// direct de Firebase : attente/<identifiant> = { t (heure du serveur), d (division en ligne),
// avec (identifiant proposé), code (salle) }. Chacun rafraîchit sa fiche toutes les quelques secondes.
//
// Mise en relation sans arbitre central, en deux temps :
//   1. un joueur propose à un autre (seulement à un identifiant plus grand que le sien, pour que deux
//      joueurs ne se proposent pas l'un à l'autre) : il écrit « avec » et un code de salle ;
//   2. l'autre voit la proposition, accepte (il écrit « avec » à son tour) et rejoint la salle ;
//      le premier voit l'acceptation et ouvre la salle (hôte). Une proposition sans réponse expire.
// Adversaire : d'abord la même division, puis ±1 après 10 s, puis n'importe qui après 20 s.
// Après 45 s sans adversaire : combat contre l'ordinateur (annoncé clairement).

export interface Fiche { t: number; d: number; avec?: string; code?: string }
export type Decision =
  | { action: 'attendre' }
  | { action: 'proposer'; avec: string; code: string }
  | { action: 'annuler' } // ma proposition est restée sans réponse
  | { action: 'rejoindre'; code: string; role: 'hote' | 'invite'; avec: string };

import { REGLES } from '../moteur';

export const RECHERCHE = { dureeMs: REGLES.classement.rechercheS * 1000, fraicheMs: 15_000, reponseMs: 6_000, ecartDivision: [[0, 0], [10_000, 1], [20_000, 99]] as [number, number][] };

// Durée de la recherche (02/12/2026) : 15 s pour le tout premier combat classé (aucun combat en ligne
// compté jusque-là), 45 s ensuite (REGLES.classement.rechercheS).
export const dureeRecherche = (derniereEnLigne: number) => (derniereEnLigne ? RECHERCHE.dureeMs : REGLES.classement.premiereRechercheS * 1000);

const ecartPermis = (ecoule: number) => RECHERCHE.ecartDivision.filter(([t]) => ecoule >= t).at(-1)![1];

// `maintenant` : heure du serveur ; `debut` : début de ma recherche ; `proposeA` : heure de ma proposition.
export function decider(moi: string, file: Record<string, Fiche>, maintenant: number, debut: number, proposeA: number | null, nouveauCode: () => string): Decision {
  const mienne = file[moi];
  const fraiche = (f: Fiche | undefined): f is Fiche => !!f && maintenant - f.t <= RECHERCHE.fraicheMs;
  // 1. On m'a proposé un combat : j'accepte la proposition la plus ancienne.
  const pourMoi = Object.entries(file).filter(([uid, f]) => uid !== moi && fraiche(f) && f.avec === moi && f.code).sort((a, b) => a[1].t - b[1].t);
  if (mienne?.avec) {
    const lui = file[mienne.avec];
    // Il a accepté ma proposition (ou j'ai déjà accepté la sienne).
    if (fraiche(lui) && lui.avec === moi) {
      const hote = moi < mienne.avec; // celui qui a proposé (le plus petit identifiant) ouvre la salle
      const code = (hote ? mienne.code : lui.code) ?? mienne.code ?? lui.code ?? '';
      return { action: 'rejoindre', code, role: hote ? 'hote' : 'invite', avec: mienne.avec };
    }
    if (!fraiche(lui) || (lui.avec && lui.avec !== moi) || (proposeA !== null && maintenant - proposeA > RECHERCHE.reponseMs)) return { action: 'annuler' };
    return { action: 'attendre' };
  }
  if (pourMoi.length) {
    const [uid, f] = pourMoi[0];
    return { action: 'rejoindre', code: f.code!, role: moi < uid ? 'hote' : 'invite', avec: uid };
  }
  // 2. Personne ne m'a proposé : je propose au plus proche (identifiants plus grands que le mien).
  const d = mienne?.d ?? 0;
  const ecart = ecartPermis(maintenant - debut);
  const candidats = Object.entries(file)
    .filter(([uid, f]) => uid > moi && fraiche(f) && !f.avec && Math.abs(f.d - d) <= ecart)
    .sort((a, b) => Math.abs(a[1].d - d) - Math.abs(b[1].d - d) || a[1].t - b[1].t);
  if (candidats.length) return { action: 'proposer', avec: candidats[0][0], code: nouveauCode() };
  return { action: 'attendre' };
}

// Niveau de l'ordinateur quand personne n'est trouvé : normal jusqu'à Or, fort ensuite.
export const niveauOrdiRecherche = (division: number) => (division >= 3 ? 'fort' : 'normal');
