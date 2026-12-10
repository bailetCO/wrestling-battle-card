// L'équipe du monde ouvert et les cartes à niveaux (Corentin, 10/12/2026) : le lien entre les règles
// (src/moteur/cartes-niveaux.ts) et la sauvegarde. Sans affichage.
// - L'équipe du monde vit dans la collection (`equipeMonde`, champ optionnel), À PART de « Mon équipe » (`equipe`), qui
//   reste l'équipe des tournois, du championnat (vérifiée par le serveur) et des combats en ligne : rien n'y est touché.
// - La première fois, elle est faite à partir de « Mon équipe » (rangement doux), puis expliquée une fois.
// - `defCombattantMonde` : la carte telle qu'elle combat DANS LE MONDE (chiffres de son niveau, sans le bonus en % de
//   la fusion, avec le bonus d'équipe du monde et le bonus du coach). Hors du monde : `defJouee` reste la règle.
import {
  EMPLACEMENT_DE, NIVEAUX, REGLES, avecDeck, avecObjets, bonusCoach, carteDuMonde, estCarteCoach, experienceDe, lireObjet, niveauCarte, partagerExperience,
  personneDe, poserCarte, progressionCarte, progressionCoach, rangerEquipe, retirerCarte, texteRangement, trouverLutteur,
  type DefLutteur, type EtatEquipeMonde, type GainCarte, type NiveauCarte,
} from '../moteur';
import { BONUS_EQUIPE_MAX, avecForce, bonusDeCartes } from './bonus-equipe';
import { buffDe, deckDe, etoilesDe, gradeDe, illustrationDe, niveauClub, objetsDe, possede, type Collection } from './collection';
import { coachDe, equipeDe, placesEquipe } from './mon-equipe';
import { aMonLutteur, defMonLutteurMonde, finCombatMonde, type GainLutteur } from './mon-lutteur';
import { ID_PERSONNAGE } from './personnage';

const N = REGLES.cartesNiveaux;

/** La rareté du moment d'une carte (fusion comprise) : elle fixe son plafond de niveau. */
export const rareteMonde = (c: Collection, id: string): NiveauCarte => niveauCarte(trouverLutteur(id), gradeDe(c, id));

/** Les places de Lutteurs ouvertes : les mêmes que celles de « Mon équipe » (mode histoire, Club). */
export const placesMonde = (c: Collection): number => Math.min(N.lutteurs, placesEquipe(c));

/**
 * L'équipe du monde. La première fois, le rangement doux la fait à partir de « Mon équipe » (qui ne change pas).
 * Une carte qui n'est plus possédée ne compte pas (elle n'est pas effacée de la sauvegarde).
 */
export function equipeMonde(c: Collection): EtatEquipeMonde {
  c.equipeMonde ??= rangerEquipe({ lutteurs: equipeDe(c), coach: coachDe(c) }, placesMonde(c), ID_PERSONNAGE);
  return c.equipeMonde;
}
/** Le coach du monde (null : Darius tient la place) et les lutteurs, cartes possédées seulement. */
export function contenuEquipeMonde(c: Collection): { coach: string | null; lutteurs: string[]; vides: number } {
  const e = equipeMonde(c), lutteurs = e.lutteurs.filter((id) => possede(c, id)).slice(0, placesMonde(c));
  return { coach: e.coach && possede(c, e.coach) ? e.coach : null, lutteurs, vides: Math.max(0, placesMonde(c) - lutteurs.length) };
}
/** L'équipe telle qu'elle compte (cartes possédées), pour les règles. */
function equipeComptee(c: Collection): EtatEquipeMonde {
  const k = contenuEquipeMonde(c);
  return { ...equipeMonde(c), coach: k.coach, lutteurs: k.lutteurs };
}

/** Où en est une carte dans le monde : niveau, expérience, plafond. */
export const ficheCarteMonde = (c: Collection, id: string) => progressionCarte(experienceDe(equipeMonde(c), id), rareteMonde(c, id));
/** Où en est le coach du monde (carte Coach, ou Darius), et le bonus de Force qu'il donne à l'équipe (en %). */
export function ficheCoachMonde(c: Collection) {
  const k = contenuEquipeMonde(c), e = equipeComptee(c);
  const p = progressionCoach(e, k.coach ? rareteMonde(c, k.coach) : null);
  return { ...p, carte: k.coach, darius: !k.coach, nom: k.coach ? trouverLutteur(k.coach).nom : N.darius.nom, illustration: k.coach ?? N.darius.carte, bonus: bonusCoach(p.niveau) };
}

/** Le bonus de Force dans le monde, en % : le bonus d'équipe (les cartes de l'équipe du monde, Coach compris) et celui du coach. */
export function bonusMonde(c: Collection): { equipe: number; coach: number; total: number } {
  const k = contenuEquipeMonde(c);
  const equipe = Math.min(BONUS_EQUIPE_MAX, bonusDeCartes([...k.lutteurs, ...(k.coach ? [k.coach] : [])].map((id) => ({ id, def: trouverLutteur(id) }))).total);
  const coach = ficheCoachMonde(c).bonus;
  return { equipe, coach, total: equipe + coach };
}

/** Une carte Lutteur telle qu'elle combat dans le monde, sans bonus d'équipe : niveau, deck, objets (et un objet prêté). */
export function defCarteMonde(c: Collection, id: string, objetPrete?: string): DefLutteur {
  let d = carteDuMonde(trouverLutteur(id), gradeDe(c, id), etoilesDe(c, id), buffDe(c, id), experienceDe(equipeMonde(c), id));
  const ill = illustrationDe(c, id);
  if (ill) d = { ...d, illustration: ill };
  const o = objetPrete ? lireObjet(objetPrete) : null;
  return avecObjets(avecDeck(d, deckDe(c, id)), o ? { ...(objetsDe(c, id) ?? {}), [EMPLACEMENT_DE[o.sorte]]: objetPrete } : objetsDe(c, id));
}

/** Cette carte lutte-t-elle pour l'équipe du monde ? (Mon lutteur, ou un Lutteur de l'équipe) */
export const dansEquipeMonde = (c: Collection, id: string): boolean =>
  (id === ID_PERSONNAGE && aMonLutteur(c)) || contenuEquipeMonde(c).lutteurs.includes(id);

/**
 * Le combattant d'un combat du monde : Mon lutteur (chiffres de son niveau) ou un Lutteur de l'équipe du monde
 * (chiffres de son niveau de carte), avec le bonus d'équipe du monde et celui du coach (`bonus`). undefined : cette
 * carte n'est pas de l'équipe du monde (elle combat comme partout ailleurs).
 */
export function defCombattantMonde(c: Collection, id: string, objetPrete?: string, bonus = true): DefLutteur | undefined {
  if (!dansEquipeMonde(c, id)) return undefined;
  const def = id === ID_PERSONNAGE ? defMonLutteurMonde(c, objetPrete) : defCarteMonde(c, id, objetPrete);
  return bonus ? avecForce(def, bonusMonde(c).total) : def;
}

/** Qui lutte si le joueur ne choisit pas : Mon lutteur, sinon le premier Lutteur de l'équipe du monde (null : personne). */
export const lutteurParDefaut = (c: Collection): string | null => (aMonLutteur(c) ? ID_PERSONNAGE : contenuEquipeMonde(c).lutteurs[0] ?? null);
/** Les lutteurs proposés avant un combat du monde : Mon lutteur en tête, puis les Lutteurs de l'équipe (jamais le Coach). */
export const lutteursDuMonde = (c: Collection): string[] => [...(aMonLutteur(c) ? [ID_PERSONNAGE] : []), ...contenuEquipeMonde(c).lutteurs];

// ---------- Changer l'équipe ----------

const possedees = (c: Collection): string[] => Object.keys(c.exemplaires).filter((id) => c.exemplaires[id] > 0 && id !== ID_PERSONNAGE);
/**
 * Les cartes qui peuvent prendre cette place (`'coach'`, une carte de l'équipe, ou null pour une place libre).
 * Coach : toutes les cartes Coach possédées. Lutteur : l'effectif du Club et les cartes de « Mon équipe » (toute la
 * Collection tant que le Club est fermé), sans les cartes Coach ni une personne déjà dans l'équipe.
 */
export function reserveMonde(c: Collection, place: 'coach' | string | null): string[] {
  const e = equipeComptee(c);
  const source = place === 'coach' || niveauClub(c) === 0 ? possedees(c)
    : [...new Set([...c.club, ...equipeDe(c), ...(coachDe(c) ? [coachDe(c)!] : [])])].filter((id) => id !== ID_PERSONNAGE && possede(c, id));
  const ordre = (id: string) => NIVEAUX.indexOf(rareteMonde(c, id));
  return source.filter((id) => estCarteCoach(id) === (place === 'coach') && !poserCarte(e, place, id, placesMonde(c), ID_PERSONNAGE).refus).sort((x, y) => ordre(y) - ordre(x));
}
/** Pose une carte à une place de l'équipe du monde. null si c'est fait, sinon la raison. */
export function poserEquipeMonde(c: Collection, place: 'coach' | string | null, id: string): string | null {
  if (!possede(c, id)) return 'Tu ne possèdes pas cette carte.';
  const r = poserCarte(equipeComptee(c), place, id, placesMonde(c), ID_PERSONNAGE);
  if (!r.refus) c.equipeMonde = r.etat;
  return r.refus;
}
/** Retire une carte de l'équipe du monde (le Coach retiré : Darius reprend la place). Elle garde son niveau. */
export function retirerEquipeMonde(c: Collection, id: string) { c.equipeMonde = retirerCarte(equipeComptee(c), id); }

// ---------- Le rangement doux, expliqué une fois ----------

/** Les phrases du rangement à montrer (une seule fois), sinon null. */
export function rangementAAnnoncer(c: Collection): string[] | null {
  const e = equipeMonde(c);
  return e.vu || !e.rangement ? null : texteRangement(e);
}
export function rangementVu(c: Collection) { c.equipeMonde = { ...equipeMonde(c), vu: true }; }

// ---------- La fin d'un combat du monde ----------

/** Ce que le dernier combat du monde a donné à l'équipe (montré à la fin du combat, puis au retour dans le monde). */
export interface GainEquipeMonde { gagne: boolean; cartes: GainCarte[]; monLutteur: GainLutteur | null }
let dernier: GainEquipeMonde | null = null;
export function prendreDernierGainEquipe(): GainEquipeMonde | null { const g = dernier; dernier = null; return g; }

/**
 * Fin d'un combat du monde : l'expérience est partagée. La carte qui a lutté (`idHumain`) reçoit tout, les autres
 * Lutteurs de l'équipe du monde et le coach une part ; Mon lutteur reçoit tout s'il a lutté, une part s'il a regardé.
 * Les cartes hors de l'équipe du monde ne reçoivent rien. `avant` : les repères de Mon lutteur avant le résultat.
 */
export function finCombatEquipeMonde(c: Collection, avant: { niveau: number; iles: number }, gagne: boolean, idHumain: string): GainEquipeMonde {
  const luiMeme = idHumain === ID_PERSONNAGE;
  const r = partagerExperience(equipeComptee(c), gagne, luiMeme ? null : idHumain, (id) => rareteMonde(c, id));
  c.equipeMonde = { ...equipeMonde(c), xp: r.etat.xp };
  return (dernier = { gagne, cartes: r.gains, monLutteur: finCombatMonde(c, avant, gagne, luiMeme, r.monLutteur) });
}
/** La phrase du gain de l'équipe (écran de fin de combat). */
export function texteGainEquipe(g: GainEquipeMonde | null): string {
  if (!g) return '';
  const recu = g.cartes.filter((x) => x.gain > 0);
  if (!recu.length) return '';
  const nom = (x: GainCarte) => (x.darius ? N.darius.nom : trouverLutteur(x.id).nom);
  const montee = recu.filter((x) => x.apres > x.avant).map((x) => `${nom(x)} passe niveau ${x.apres} !`).join(' ');
  return `Ton équipe : ${recu.map((x) => `${nom(x)} +${x.gain}`).join(', ')} d’expérience.${montee ? ` ${montee}` : ''}`;
}
export { personneDe };
