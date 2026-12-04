// Mon équipe (étape 3 des idées « façon jeu mobile », Corentin, 04/12/2026) : 5 lutteurs pour les tournois
// par équipe (en plus de Mon Club, qui garde ses places) et un coach, la carte jouée dans tous les modes
// solo (carte Personnage par défaut). Bonus d'équipe en % de force sur les 6 cartes : même nation, même
// famille d'action spéciale, même série, un palier par famille, les familles s'additionnent.
// Sans affichage ; chiffres dans REGLES.equipe.

import { REGLES, trouverLutteur } from '../moteur';
import { possede, type Collection } from './collection';
import { ETAPES } from './histoire';
import { ID_PERSONNAGE } from './personnage';
import { serieDe } from './series';

const E = REGLES.equipe;

// Places ouvertes : celles du départ, puis une par quête du mode histoire réussie (dans l'ordre de la liste).
export function placesEquipe(c: Collection): number {
  let n = E.placesDepart;
  for (const id of E.quetesPlaces) {
    const i = ETAPES.findIndex((e) => e.id === id);
    if (i >= 0 && c.histoire.etape > i && !c.histoire.passees.includes(id)) n++;
  }
  return Math.min(E.places, n);
}
// Quête qui ouvre la prochaine place (null : toutes ouvertes).
export function queteProchainePlace(c: Collection): string | null {
  const n = placesEquipe(c);
  if (n >= E.places) return null;
  const id = E.quetesPlaces[n - E.placesDepart];
  return ETAPES.find((e) => e.id === id)?.titre ?? null;
}

// Coach par défaut : la carte Personnage si elle existe, sinon la première carte possédée.
function coachParDefaut(c: Collection): string | null {
  if (c.personnage && possede(c, ID_PERSONNAGE)) return ID_PERSONNAGE;
  return Object.keys(c.exemplaires).find((id) => c.exemplaires[id] > 0 && id !== ID_PERSONNAGE) ?? null;
}

// L'équipe telle qu'elle compte : cartes possédées, sans doublon, pas plus que les places ouvertes.
// Première fois (ancienne sauvegarde) : les premiers lutteurs de Mon Club.
export function equipeDe(c: Collection): string[] {
  const liste = c.equipe ? c.equipe.lutteurs : c.club;
  return [...new Set(liste)].filter((id) => possede(c, id)).slice(0, placesEquipe(c));
}
export function coachDe(c: Collection): string | null {
  const ch = c.equipe?.coach;
  return ch && possede(c, ch) ? ch : coachParDefaut(c);
}

const assurer = (c: Collection) => (c.equipe ??= { lutteurs: equipeDe(c), coach: null });

// Ajoute un lutteur à l'équipe. null si c'est fait, sinon la raison.
export function ajouterEquipe(c: Collection, id: string): string | null {
  if (!possede(c, id)) return 'Tu ne possèdes pas cette carte.';
  const eq = equipeDe(c);
  if (eq.includes(id)) return 'Ce lutteur est déjà dans ton équipe.';
  if (id === coachDe(c)) return 'C\'est ton coach : il ne peut pas aussi lutter dans l\'équipe.';
  if (eq.length >= placesEquipe(c)) {
    const q = queteProchainePlace(c);
    return q ? `Plus de place : la quête « ${q} » du mode histoire ouvre la suivante.` : 'Ton équipe est complète.';
  }
  assurer(c).lutteurs = [...eq, id];
  return null;
}
export function retirerEquipe(c: Collection, id: string) {
  assurer(c).lutteurs = equipeDe(c).filter((x) => x !== id);
}
// Change de coach (une carte de l'équipe devenue coach quitte l'équipe).
export function choisirCoach(c: Collection, id: string): string | null {
  if (!possede(c, id)) return 'Tu ne possèdes pas cette carte.';
  const eq = assurer(c);
  eq.lutteurs = equipeDe(c).filter((x) => x !== id);
  eq.coach = id;
  return null;
}

export type FamilleBonus = 'nation' | 'speciale' | 'serie';
export interface BonusFamille { famille: FamilleBonus; valeur: string; cartes: number; palier: number; bonus: number }

// Bonus d'équipe des cartes données (les 5 + le coach) : pour chaque famille, le groupe le plus nombreux,
// le palier atteint (0 = aucun) et son bonus en %. `total` : la somme des familles, en %.
export function bonusEquipe(ids: string[]): { familles: BonusFamille[]; total: number } {
  const defs = ids.map((id) => trouverLutteur(id));
  const cle: Record<FamilleBonus, (i: number) => string> = {
    nation: (i) => defs[i].nation,
    speciale: (i) => defs[i].familleSpeciale,
    serie: (i) => serieDe(ids[i]),
  };
  const familles = (['nation', 'speciale', 'serie'] as FamilleBonus[]).map((famille): BonusFamille => {
    const compte = new Map<string, number>();
    defs.forEach((_, i) => compte.set(cle[famille](i), (compte.get(cle[famille](i)) ?? 0) + 1));
    let valeur = '', cartes = 0;
    for (const [v, k] of compte) if (k > cartes) { valeur = v; cartes = k; }
    let palier = 0, bonus = 0;
    E.paliers.forEach((p, i) => { if (cartes >= p.cartes) { palier = i + 1; bonus = p.bonus; } });
    return { famille, valeur, cartes, palier, bonus };
  });
  return { familles, total: familles.reduce((n, f) => n + f.bonus, 0) };
}
// Le bonus de mon équipe (5 + coach), en %.
export const monBonusEquipe = (c: Collection) => bonusEquipe([...equipeDe(c), ...(coachDe(c) ? [coachDe(c)!] : [])]);
// Plus grand bonus possible (contrôle d'un bonus annoncé en ligne).
export const BONUS_EQUIPE_MAX = 3 * Math.max(...E.paliers.map((p) => p.bonus));

// Force augmentée du bonus d'équipe (%).
export function avecBonusEquipe<T extends { force: number }>(def: T, pourcent: number): T {
  if (!pourcent) return def;
  return { ...def, force: Math.round(def.force * (1 + Math.min(BONUS_EQUIPE_MAX, Math.max(0, pourcent)) / 100)) };
}
