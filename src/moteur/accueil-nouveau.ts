// Le nouvel accueil (lot A du dossier WBC-Menu, nuit du 23/12/2026 ; Corentin : « Lot A derrière une option »).
// Règles sans affichage : l'option qui l'allume (éteinte par défaut), les quatre rubriques et la cible de chaque tuile.
// Chiffres et textes : REGLES.primeTime.accueilNouveau (config.ts). Écran : src/page/ecrans/accueil-nouveau.ts.
import { REGLES } from './config';

const N = REGLES.primeTime.accueilNouveau;

export type IdRubrique = (typeof N.rubriques)[number]['id'];
export type Rubrique = (typeof N.rubriques)[number];
export type TuileRubrique = Rubrique['tuiles'][number];

/**
 * Ce que demande l'adresse du jeu : `?accueil=nouveau` allume le nouvel accueil sur cet appareil, `?accueil=ancien` l'éteint,
 * rien (ou autre chose) : on ne change rien (null). Majuscules et espaces ignorés.
 */
export function demandeAccueil(recherche: string): 'nouveau' | 'ancien' | null {
  let v: string | null = null;
  try { v = new URLSearchParams(recherche).get(N.parametre); } catch { return null; }
  const x = (v ?? '').trim().toLowerCase();
  return x === 'nouveau' || x === 'ancien' ? x : null;
}

/** L'option est allumée seulement si le réglage local vaut exactement « 1 » : éteinte par défaut, et pour toute autre valeur. */
export const optionAllumee = (memorise: string | null | undefined): boolean => memorise === '1';

/** Le réglage local à garder après une demande (null : l'effacer, l'option est éteinte). */
export const memoriserDemande = (demande: 'nouveau' | 'ancien'): string | null => (demande === 'nouveau' ? '1' : null);

/** La rubrique de l'adresse `h` (« #rubrique-cartes »), ou undefined. */
export const rubriqueDe = (h: string): Rubrique | undefined => N.rubriques.find((r) => r.adresse === h);

export const estRubrique = (h: string): boolean => !!rubriqueDe(h);

/** Une cible de tuile : une adresse du jeu (« #collection »), ou une action (« action:solo » → « solo »). */
export type Cible = { type: 'adresse'; adresse: string } | { type: 'action'; action: string };
export function lireCible(cible: string): Cible {
  if (cible.startsWith('action:')) return { type: 'action', action: cible.slice('action:'.length) };
  return { type: 'adresse', adresse: cible };
}

/** Les actions que l'écran sait faire (src/page/ecrans/accueil-nouveau.ts) ; une tuile n'en vise jamais une autre. */
export const ACTIONS_ACCUEIL = ['solo', 'cocoach', 'partenaire', 'plage', 'prises', 'classe', 'defi', 'nexus', 'regarder', 'cadeau', 'nouveautes', 'compte', 'ancien'] as const;

/**
 * Les actions qui ne lancent rien d'elles-mêmes à l'ouverture d'une rubrique : aucune. Une tuile n'agit qu'au toucher, et
 * la tuile « Classé » ouvre l'écran des salles sans lancer de recherche (01-Navigation.md : « Aucun lancement automatique
 * de recherche à l'ouverture du menu »). Les actions avec un effet (un combat, une récompense) sont listées ici.
 */
export const ACTIONS_AVEC_EFFET: readonly string[] = ['solo', 'cocoach', 'plage', 'defi', 'cadeau'];
