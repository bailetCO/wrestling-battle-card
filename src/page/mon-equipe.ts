// Mon équipe (étape 3 des idées « façon jeu mobile », Corentin, 04/12/2026) : 5 lutteurs pour les tournois
// par équipe (en plus de Mon Club, qui garde ses places) et un coach, la carte jouée dans tous les modes
// solo (carte Personnage par défaut). Bonus d'équipe en % de force sur les 6 cartes : même nation, même
// famille d'action spéciale, même série, un palier par famille, les familles s'additionnent.
// Sans affichage ; chiffres dans REGLES.equipe.

import { REGLES, trouverLutteur } from '../moteur';
import { possede, type Collection } from './collection';
import { ETAPES } from './histoire';
import { ID_PERSONNAGE } from './personnage';
import { bonusDeCartes } from './bonus-equipe';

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
  const eq = new Set(equipeDe(c));
  const miennes = Object.keys(c.exemplaires).filter((id) => c.exemplaires[id] > 0 && id !== ID_PERSONNAGE);
  // Hors de l'équipe si possible (le coach ne lutte pas aussi dans l'équipe).
  return miennes.find((id) => !eq.has(id)) ?? miennes[0] ?? null;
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
export const assurerEquipe = assurer;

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
// Remplace une carte de l'équipe par une autre, à la même place (bouton « Changer », 04/12/2026).
export function remplacerEquipe(c: Collection, ancien: string, nouveau: string): string | null {
  if (!possede(c, nouveau)) return 'Tu ne possèdes pas cette carte.';
  const eq = equipeDe(c);
  const i = eq.indexOf(ancien);
  if (i < 0) return 'Cette carte n\'est plus dans ton équipe.';
  if (eq.includes(nouveau)) return 'Ce lutteur est déjà dans ton équipe.';
  if (nouveau === coachDe(c)) return 'C\'est ton coach : il ne peut pas aussi lutter dans l\'équipe.';
  const l = [...eq];
  l[i] = nouveau;
  assurer(c).lutteurs = l;
  return null;
}
// Change de coach (une carte de l'équipe devenue coach quitte l'équipe).
export function choisirCoach(c: Collection, id: string): string | null {
  if (!possede(c, id)) return 'Tu ne possèdes pas cette carte.';
  const eq = assurer(c);
  eq.lutteurs = equipeDe(c).filter((x) => x !== id);
  eq.coach = id;
  return null;
}

// Bouton « Utiliser » de la Collection (05/12/2026, façon Clash Royale) : la carte choisie prend la place
// touchée. place : l'id d'une carte de l'équipe (remplacée, elle retourne dans la collection), 'coach'
// (l'ancien coach retourne dans la collection) ou null (une place vide de l'équipe). null si c'est fait,
// sinon la raison.
export function utiliserCarte(c: Collection, id: string, place: string | 'coach' | null): string | null {
  if (!possede(c, id)) return 'Tu ne possèdes pas cette carte.';
  if (place === 'coach') {
    if (coachDe(c) === id) return 'C\'est déjà ton coach.';
    return choisirCoach(c, id);
  }
  if (place === null) return ajouterEquipe(c, id);
  return remplacerEquipe(c, place, id);
}

export type { FamilleBonus, BonusFamille } from './bonus-equipe';
export { BONUS_EQUIPE_MAX, avecBonusEquipe } from './bonus-equipe';

// Bonus d'équipe des cartes données (les 5 + le coach), en % par famille et au total.
export const bonusEquipe = (ids: string[]) => bonusDeCartes(ids.map((id) => ({ id, def: trouverLutteur(id) })));
// Le bonus de mon équipe (5 + coach), en %.
export const monBonusEquipe = (c: Collection) => bonusEquipe([...equipeDe(c), ...(coachDe(c) ? [coachDe(c)!] : [])]);
