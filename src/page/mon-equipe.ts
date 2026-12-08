// Mon équipe (étape 3 des idées « façon jeu mobile », Corentin, 04/12/2026) : 5 lutteurs pour les tournois
// par équipe (en plus de Mon Club, qui garde ses places) et un coach, la carte jouée dans tous les modes
// solo (carte Personnage par défaut). Bonus d'équipe en % de force sur les 6 cartes : même nation, même
// famille d'action spéciale, même série, un palier par famille, les familles s'additionnent.
// Sans affichage ; chiffres dans REGLES.equipe.

import { REGLES, trouverLutteur } from '../moteur';
import { niveauClub, niveauCompte, possede, type Collection } from './collection';
import { ETAPES } from './histoire';
import { ID_PERSONNAGE } from './personnage';
import { bonusDeCartes } from './bonus-equipe';

const E = REGLES.equipe;

// Places ouvertes : celles du départ, puis une par quête du mode histoire réussie (dans l'ordre de la liste) OU par
// niveau de Mon Club atteint (deux chemins, Corentin, 08/12/2026 : `niveauxClubPlaces`).
const placeOuverte = (c: Collection, k: number): boolean => {
  const id = E.quetesPlaces[k], i = ETAPES.findIndex((e) => e.id === id);
  return (i >= 0 && c.histoire.etape > i && !c.histoire.passees.includes(id)) || niveauClub(c) >= (E.niveauxClubPlaces[k] ?? Infinity);
};
export function placesEquipe(c: Collection): number {
  return Math.min(E.places, E.placesDepart + E.quetesPlaces.filter((_, k) => placeOuverte(c, k)).length);
}
// Ce qui ouvre la prochaine place : la quête d'histoire et le niveau de Mon Club (null : toutes ouvertes).
function prochainePlace(c: Collection): number | null {
  const k = E.quetesPlaces.findIndex((_, i) => !placeOuverte(c, i));
  return k < 0 || placesEquipe(c) >= E.places ? null : k;
}
export function queteProchainePlace(c: Collection): string | null {
  const k = prochainePlace(c);
  return k === null ? null : ETAPES.find((e) => e.id === E.quetesPlaces[k])?.titre ?? null;
}
export function niveauClubProchainePlace(c: Collection): number | null {
  const k = prochainePlace(c);
  return k === null ? null : E.niveauxClubPlaces[k] ?? null;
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
    const n = niveauClubProchainePlace(c);
    return q ? `Plus de place : la quête « ${q} » du mode histoire${n ? ` ou le niveau ${n} de Mon Club` : ''} ouvre la suivante.` : 'Ton équipe est complète.';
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

// 5 équipes (0.93.0, plan validé par Corentin le 05/12/2026) : l'équipe en cours est toujours dans c.equipe
// (tout le jeu la lit là : combats, tournois, championnat) ; les autres sont rangées dans c.equipes. Chaque
// équipe a ses 5 lutteurs et son coach. Les équipes 2 à 5 s'ouvrent aux niveaux de compte de
// REGLES.equipe.niveauxEquipes.
export const NB_EQUIPES = E.niveauxEquipes.length;
export const equipeActive = (c: Collection) => c.equipeActive ?? 0;
export const equipeOuverte = (c: Collection, i: number) => i >= 0 && i < NB_EQUIPES && niveauCompte(c) >= E.niveauxEquipes[i];
export const niveauEquipe = (i: number) => E.niveauxEquipes[i];

// Passe à l'équipe i (l'équipe en cours est rangée). null si c'est fait, sinon la raison.
export function changerEquipeActive(c: Collection, i: number): string | null {
  if (!equipeOuverte(c, i)) return `L'équipe ${i + 1} s'ouvre au niveau ${E.niveauxEquipes[i] ?? '?'} de ton compte.`;
  const a = equipeActive(c);
  if (i === a) return null;
  const rangees = c.equipes ?? Array.from({ length: NB_EQUIPES }, () => null);
  rangees[a] = { lutteurs: equipeDe(c), coach: c.equipe?.coach ?? null };
  const suivante = rangees[i];
  c.equipe = suivante ? { lutteurs: [...suivante.lutteurs], coach: suivante.coach } : { lutteurs: [], coach: null };
  rangees[i] = null;
  c.equipes = rangees;
  c.equipeActive = i;
  return null;
}

// L'équipe numéro i (en cours ou rangée), pour l'afficher sans la choisir.
export function equipeNumero(c: Collection, i: number): { lutteurs: string[]; coach: string | null } {
  if (i === equipeActive(c)) return { lutteurs: equipeDe(c), coach: coachDe(c) };
  const e = c.equipes?.[i];
  return { lutteurs: (e?.lutteurs ?? []).filter((id) => possede(c, id)), coach: e?.coach && possede(c, e.coach) ? e.coach : null };
}

// Championnat : seule l'équipe inscrite est verrouillée (les autres restent libres).
export const estEquipeDuChampionnat = (c: Collection) => equipeActive(c) === (c.equipeChampionnat ?? 0); // inscrit avant la 0.93.0 : l'équipe 1
// Après un changement validé par le championnat : l'équipe inscrite suit, qu'elle soit en cours ou rangée.
export function suivreChangementChampionnat(c: Collection, lutteurs: string[]) {
  const i = c.equipeChampionnat ?? 0;
  if (i === equipeActive(c)) { assurer(c).lutteurs = [...lutteurs]; return; }
  const rangees = c.equipes ?? Array.from({ length: NB_EQUIPES }, () => null);
  rangees[i] = { lutteurs: [...lutteurs], coach: rangees[i]?.coach ?? null };
  c.equipes = rangees;
}

export type { FamilleBonus, BonusFamille } from './bonus-equipe';
export { BONUS_EQUIPE_MAX, avecBonusEquipe } from './bonus-equipe';

// Bonus d'équipe des cartes données (les 5 + le coach), en % par famille et au total.
export const bonusEquipe = (ids: string[]) => bonusDeCartes(ids.map((id) => ({ id, def: trouverLutteur(id) })));
// Le bonus de mon équipe (5 + coach), en %.
export const monBonusEquipe = (c: Collection) => bonusEquipe([...equipeDe(c), ...(coachDe(c) ? [coachDe(c)!] : [])]);
