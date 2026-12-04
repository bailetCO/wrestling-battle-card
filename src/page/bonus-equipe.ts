// Bonus d'équipe (étape 3, 04/12/2026), sans dépendre de la collection : utilisé par le jeu (mon-equipe.ts) ET
// par le serveur du championnat. Par famille (même nation, même famille d'action spéciale, même série), le
// groupe le plus nombreux donne le palier atteint (REGLES.equipe.paliers) ; les familles s'additionnent.

import { REGLES, type DefLutteur } from '../moteur';
import { serieDe } from './series';

export type FamilleBonus = 'nation' | 'speciale' | 'serie';
export interface BonusFamille { famille: FamilleBonus; valeur: string; cartes: number; palier: number; bonus: number }

// `cartes` : l'identifiant de chaque carte et sa définition (nation, famille spéciale).
export function bonusDeCartes(cartes: { id: string; def: Pick<DefLutteur, 'nation' | 'familleSpeciale'> }[]): { familles: BonusFamille[]; total: number } {
  const cle: Record<FamilleBonus, (i: number) => string> = {
    nation: (i) => cartes[i].def.nation,
    speciale: (i) => cartes[i].def.familleSpeciale,
    serie: (i) => serieDe(cartes[i].id),
  };
  const familles = (['nation', 'speciale', 'serie'] as FamilleBonus[]).map((famille): BonusFamille => {
    const compte = new Map<string, number>();
    cartes.forEach((_, i) => compte.set(cle[famille](i), (compte.get(cle[famille](i)) ?? 0) + 1));
    let valeur = '', n = 0;
    for (const [v, k] of compte) if (k > n) { valeur = v; n = k; }
    let palier = 0, bonus = 0;
    REGLES.equipe.paliers.forEach((p, i) => { if (n >= p.cartes) { palier = i + 1; bonus = p.bonus; } });
    return { famille, valeur, cartes: n, palier, bonus };
  });
  return { familles, total: familles.reduce((s, f) => s + f.bonus, 0) };
}

// Plus grand bonus possible, en %.
export const BONUS_EQUIPE_MAX = 3 * Math.max(...REGLES.equipe.paliers.map((p) => p.bonus));

// Force augmentée (ou diminuée : blessure) d'un pourcentage. Le bonus d'équipe est borné.
export function avecBonusEquipe<T extends { force: number }>(def: T, pourcent: number): T {
  if (!pourcent) return def;
  return { ...def, force: Math.round(def.force * (1 + Math.min(BONUS_EQUIPE_MAX, Math.max(0, pourcent)) / 100)) };
}
export const avecForce = <T extends { force: number }>(def: T, pourcent: number): T =>
  (pourcent ? { ...def, force: Math.max(1, Math.round(def.force * (1 + pourcent / 100))) } : def);
