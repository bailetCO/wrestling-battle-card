// L'équipe de départ de la bêta 2.0 (Corentin, 10/12/2026). Règles sans affichage ; la liste : REGLES.departBeta.
// « Au lancement de la bêta 2.0 le joueur recommence le jeu avec une équipe déjà prête et jouable de la série
// Classique. » Une partie NEUVE de la démo reçoit un Coach et cinq Lutteurs classiques, déjà rangés. Une partie déjà
// commencée n'est jamais touchée (c'est l'aperçu qui décide : outils/apercu-jeu/apercu.ts).
import { CARTES_CLASSIQUE, REGLES, SERIE_CLASSIQUE } from './config';
import { estCarteCoach, personneDe, rangerEquipe, type EtatEquipeMonde } from './cartes-niveaux';

export interface EquipeDepart { coach: string; lutteurs: string[] }

/** L'équipe de départ écrite dans la config. */
export const equipeDepartBeta = (): EquipeDepart => ({ coach: REGLES.departBeta.coach, lutteurs: [...REGLES.departBeta.lutteurs] });

/**
 * Ce qui clocherait dans une équipe de départ (liste vide : tout va bien). Elle doit être complète et jouable :
 * six cartes de la série Classique ouvertes à tous, un vrai Coach, cinq Lutteurs (aucun Coach), six personnes
 * différentes.
 */
export function defautsEquipeDepart(e: EquipeDepart = equipeDepartBeta()): string[] {
  const d: string[] = [], toutes = [e.coach, ...e.lutteurs];
  for (const id of toutes) {
    if (!CARTES_CLASSIQUE.some((l) => l.id === id)) d.push(`${id} n'est pas une carte de la série Classique`);
    else if (SERIE_CLASSIQUE.find((x) => x.id === id)?.cachee) d.push(`${id} n'est pas encore ouverte aux joueurs`);
  }
  if (!estCarteCoach(e.coach)) d.push(`${e.coach} n'est pas une carte Coach`);
  for (const id of e.lutteurs) if (estCarteCoach(id)) d.push(`${id} est une carte Coach : elle ne peut pas lutter dans l'équipe du monde`);
  if (e.lutteurs.length !== REGLES.cartesNiveaux.lutteurs) d.push(`il faut ${REGLES.cartesNiveaux.lutteurs} Lutteurs`);
  if (new Set(toutes.map((id) => personneDe(id))).size !== toutes.length) d.push('une même personne est deux fois dans l\'équipe');
  return d;
}

/** « Mon équipe » de départ : les cinq Lutteurs, et le Coach à la place du coach. */
export const monEquipeDepart = (e: EquipeDepart = equipeDepartBeta()): { lutteurs: string[]; coach: string | null } => ({ lutteurs: [...e.lutteurs], coach: e.coach });

/**
 * L'équipe du monde de départ : le Coach au bord du tapis, les cinq Lutteurs, dans l'ordre ; rien à expliquer
 * (`vu`), aucune carte n'a été déplacée.
 */
export function equipeMondeDepart(idMonLutteur: string, e: EquipeDepart = equipeDepartBeta()): EtatEquipeMonde {
  const r = rangerEquipe(monEquipeDepart(e), REGLES.cartesNiveaux.lutteurs, idMonLutteur);
  return { coach: r.coach, lutteurs: r.lutteurs, xp: r.xp, vu: true };
}

/** L'équipe de départ est-elle encore en place ? (`possede` : la carte est dans la collection) Sert au mot d'accueil du Hall. */
export function equipeDepartEnPlace(monde: EtatEquipeMonde | undefined, possede: (id: string) => boolean, e: EquipeDepart = equipeDepartBeta()): boolean {
  return !!monde && monde.coach === e.coach && e.lutteurs.length === monde.lutteurs.length && e.lutteurs.every((id, i) => monde.lutteurs[i] === id) && [e.coach, ...e.lutteurs].every(possede);
}
