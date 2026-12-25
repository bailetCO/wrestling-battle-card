// Le nouvel accueil (lot A du dossier WBC-Menu, nuit du 23/12/2026), le menu de tous les joueurs depuis la 0.141.0 (Corentin,
// 25/12/2026 : « Oui pour tous »). Règles sans affichage : le choix du menu (le nouveau par défaut, le classique sur demande),
// les quatre rubriques et la cible de chaque tuile.
// Chiffres et textes : REGLES.primeTime.accueilNouveau (config.ts). Écran : src/page/ecrans/accueil-nouveau.ts.
import { REGLES } from './config';

const N = REGLES.primeTime.accueilNouveau;

export type IdRubrique = (typeof N.rubriques)[number]['id'];
export type Rubrique = (typeof N.rubriques)[number];
export type TuileRubrique = Rubrique['tuiles'][number];

/**
 * Ce que demande l'adresse du jeu : `?accueil=nouveau` remet le nouvel accueil sur cet appareil, `?accueil=ancien` le menu classique,
 * rien (ou autre chose) : on ne change rien (null). Majuscules et espaces ignorés.
 */
export function demandeAccueil(recherche: string): 'nouveau' | 'ancien' | null {
  let v: string | null = null;
  try { v = new URLSearchParams(recherche).get(N.parametre); } catch { return null; }
  const x = (v ?? '').trim().toLowerCase();
  return x === 'nouveau' || x === 'ancien' ? x : null;
}

/** Le nouvel accueil, sauf si le joueur a choisi le menu classique sur cet appareil (réglage local « 0 »). */
export const nouveauMenuChoisi = (memorise: string | null | undefined): boolean => memorise !== '0';

/** Le réglage local à garder après une demande (null : l'effacer, le menu par défaut suffit). */
export const memoriserDemande = (demande: 'nouveau' | 'ancien'): string | null => (demande === 'ancien' ? '0' : null);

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
// Aucune action ne part à l'ouverture d'une rubrique : une tuile n'agit qu'au toucher, et « Classé » ouvre l'écran des salles
// sans lancer de recherche (01-Navigation.md : « Aucun lancement automatique de recherche à l'ouverture du menu »).
