// Les cartes à niveaux du monde ouvert (Corentin, 10/12/2026). Règles sans affichage.
// Dans le monde seulement (classé, amis, tournois, championnat, guerre de clan, Carrière, puissance et serveur ne
// changent pas) :
// - chaque carte a un NIVEAU. La rareté du moment (fusion comprise) fixe son plafond (`plafonds`). Même courbe
//   d'expérience que Mon lutteur (REGLES.monLutteur.courbe). Au plafond, l'expérience en trop n'est pas gardée.
// - Un niveau donne tout seul : de la Force à chaque niveau, de la Récupération et de l'Endurance tous les N niveaux.
// - La fusion relève le plafond et débloque ses actions ; son bonus en % ne s'ajoute PAS au niveau (`carteDuMonde`).
// - L'équipe du monde est à part de « Mon équipe » : Mon lutteur (une place à lui), 1 Coach, 5 Lutteurs.
//   Sont Coachs les cartes des six personnes de `coachs` ; toutes les autres cartes sont des Lutteurs.
//   Sans carte Coach, Darius tient la place (et monte en niveau comme un Coach).
// - Le Coach ne lutte pas ; il donne de la Force à l'équipe selon son niveau (`bonusCoach`).
// - Une personne, plusieurs skins : le niveau est rangé par PERSONNE (`personneDe`), chaque skin garde ses chiffres,
//   et une personne n'a qu'une place dans l'équipe.
// - Partage de l'expérience d'un combat du monde : `partagerExperience`.
// Tous les chiffres viennent de REGLES.cartesNiveaux (config.ts).
import { REGLES, avecGrade, entreeBeach, trouverLutteur } from './config';
import { experiencePourAtteindre, experiencePourNiveau } from './mon-lutteur';
import type { DefLutteur, IdAction, NiveauCarte } from './types';

export type ReglesCartesNiveaux = typeof REGLES.cartesNiveaux;
const N = REGLES.cartesNiveaux;

// ---------- Personnes, Coachs et Lutteurs ----------

/** La personne d'une carte : ses skins (Créateur, Classique, Noël, Summer…) partagent un seul niveau. */
export function personneDe(id: string, R: ReglesCartesNiveaux = N): string {
  if ((R.personnesAPart as readonly string[]).includes(id)) return id;
  const plage = entreeBeach(id);
  if (plage) return plage.nom;
  const p = R.prefixes.find((x) => id.startsWith(x) && id.length > x.length);
  return p ? id.slice(p.length) : id;
}
/** Cette carte est-elle une carte Coach (mention « Coach ») ? Toutes les autres sont des Lutteurs. */
export const estCarteCoach = (id: string, R: ReglesCartesNiveaux = N): boolean => (R.coachs as readonly string[]).includes(personneDe(id, R));

// ---------- Niveau d'une carte ----------

/** Le niveau le plus haut d'une carte de cette rareté. */
export const plafondNiveau = (rarete: NiveauCarte, R: ReglesCartesNiveaux = N): number => R.plafonds[rarete] ?? R.plafonds.commune;
/** Toute l'expérience utile à une carte de cette rareté (au-delà, rien n'est gardé). */
export const experienceAuPlafond = (rarete: NiveauCarte, R: ReglesCartesNiveaux = N): number => experiencePourAtteindre(plafondNiveau(rarete, R));

/** Où en est une carte : niveau (jamais au-dessus du plafond), expérience faite dans ce niveau, à faire pour le suivant. */
export function progressionCarte(xp: number | undefined, rarete: NiveauCarte, R: ReglesCartesNiveaux = N): { niveau: number; fait: number; aFaire: number; max: boolean; plafond: number } {
  const plafond = plafondNiveau(rarete, R);
  let reste = Math.max(0, Math.floor(xp ?? 0)), niveau = 1;
  while (niveau < plafond && reste >= experiencePourNiveau(niveau)) { reste -= experiencePourNiveau(niveau); niveau++; }
  const max = niveau >= plafond;
  return { niveau, fait: max ? 0 : reste, aFaire: max ? 0 : experiencePourNiveau(niveau), max, plafond };
}
export const niveauCarteMonde = (xp: number | undefined, rarete: NiveauCarte, R: ReglesCartesNiveaux = N): number => progressionCarte(xp, rarete, R).niveau;

/** Ce que le niveau ajoute aux chiffres de la carte (rien au niveau 1). */
export function gainsDuNiveau(niveau: number, R: ReglesCartesNiveaux = N): { force: number; recuperation: number; endurance: number } {
  const n = Math.max(1, Math.floor(niveau));
  return {
    force: (n - 1) * R.gains.forceParNiveau,
    recuperation: Math.round(Math.floor(n / R.gains.recuperation.tousLes) * R.gains.recuperation.gain * 100) / 100,
    endurance: Math.floor(n / R.gains.endurance.tousLes) * R.gains.endurance.gain,
  };
}

/** Les chiffres d'une carte à ce niveau (le reste de la carte ne change pas). */
export function avecNiveau(def: DefLutteur, niveau: number, R: ReglesCartesNiveaux = N): DefLutteur {
  const g = gainsDuNiveau(niveau, R);
  return { ...def, force: def.force + g.force, recuperation: Math.round((def.recuperation + g.recuperation) * 100) / 100, enduranceMax: def.enduranceMax + g.endurance };
}

/**
 * La carte telle qu'elle combat dans le monde, avant son deck et ses objets : le grade donne la rareté, les actions
 * débloquées et les étoiles, comme partout, mais le bonus en % de la fusion est retiré ; le niveau ajoute ses gains.
 * `base` : la carte de base ; `buff` : les buffs posés (%), gardés comme hors du monde.
 */
export function carteDuMonde(base: DefLutteur, grade: number, etoiles: Partial<Record<IdAction, number>>, buff: number, xp: number | undefined, R: ReglesCartesNiveaux = N): DefLutteur {
  const d = avecGrade(base, grade, etoiles, buff);
  const rarete = d.niveau ?? base.rarete, source = base.parNiveau?.[rarete] ?? base, b = 1 + Math.max(0, buff) / 100;
  const sansFusion: DefLutteur = { ...d, force: Math.round(source.force * b), recuperation: Math.round(source.recuperation * b * 100) / 100, enduranceMax: Math.round(source.enduranceMax * b) };
  return avecNiveau(sansFusion, niveauCarteMonde(xp, rarete, R), R);
}

/** Le bonus de Force (en %) que le coach donne à toute l'équipe, selon son niveau. */
export const bonusCoach = (niveau: number, R: ReglesCartesNiveaux = N): number =>
  Math.min(R.coach.max, Math.floor(Math.max(0, niveau) / R.coach.tousLes) * R.coach.bonus);

// ---------- L'équipe du monde ----------

/**
 * `coach` : la carte Coach choisie (null : Darius tient la place) ; `lutteurs` : les cartes Lutteurs, dans l'ordre ;
 * `xp` : l'expérience de chaque personne (clé : `personneDe`, ou `darius.id`) ; `rangement` : ce que le rangement doux
 * a fait, à expliquer une fois (`vu`).
 */
export interface MouvementRangement { id: string; vers: 'coach' | 'lutteur' | 'monLutteur' | 'reste'; raison?: 'coach' | 'doublon' | 'place' }
export interface EtatEquipeMonde { coach: string | null; lutteurs: string[]; xp: Record<string, number>; rangement?: MouvementRangement[]; vu?: boolean }
export const equipeMondeNeuve = (): EtatEquipeMonde => ({ coach: null, lutteurs: [], xp: {} });

/** La clé du niveau du coach : sa personne, ou Darius s'il tient la place. */
export const cleCoach = (e: EtatEquipeMonde, R: ReglesCartesNiveaux = N): string => (e.coach ? personneDe(e.coach, R) : R.darius.id);
/** Darius tient-il la place du coach ? */
export const dariusCoach = (e: EtatEquipeMonde): boolean => !e.coach;
export const experienceDe = (e: EtatEquipeMonde, id: string, R: ReglesCartesNiveaux = N): number => e.xp[personneDe(id, R)] ?? 0;
/** Où en est le coach (`rarete` : celle de sa carte ; null : Darius, qui a son propre plafond). */
export function progressionCoach(e: EtatEquipeMonde, rarete: NiveauCarte | null, R: ReglesCartesNiveaux = N): ReturnType<typeof progressionCarte> {
  if (e.coach && rarete) return progressionCarte(e.xp[cleCoach(e, R)], rarete, R);
  const p = progressionCarte(Math.min(e.xp[R.darius.id] ?? 0, experiencePourAtteindre(R.darius.plafond)), 'champion', R);
  const max = p.niveau >= R.darius.plafond;
  return { ...p, max, plafond: R.darius.plafond, fait: max ? 0 : p.fait, aFaire: max ? 0 : p.aFaire };
}
export const niveauCoach = (e: EtatEquipeMonde, rarete: NiveauCarte | null, R: ReglesCartesNiveaux = N): number => progressionCoach(e, rarete, R).niveau;

/** Peut-on poser cette carte à cette place ? null si oui, sinon la raison. `place` : 'coach', ou la carte remplacée, ou null (place libre). */
export function refusPlace(e: EtatEquipeMonde, place: 'coach' | string | null, id: string, places: number, idMonLutteur: string, R: ReglesCartesNiveaux = N): string | null {
  if (id === idMonLutteur) return 'Ton lutteur a déjà sa place, en tête de l’équipe.';
  const nom = trouverLutteur(id).nom, personne = personneDe(id, R);
  const autres = [...(place === 'coach' || !e.coach ? [] : [e.coach]), ...e.lutteurs.filter((x) => x !== place)];
  if (place === 'coach' ? !estCarteCoach(id, R) : estCarteCoach(id, R)) {
    return place === 'coach' ? `${nom} est un Lutteur : la place de Coach est réservée aux cartes Coach.` : `${nom} est un Coach : il ne lutte pas, sa place est au bord du tapis.`;
  }
  if (place !== 'coach' && place !== null && !e.lutteurs.includes(place)) return 'Cette carte n’est plus dans ton équipe.';
  if (e.lutteurs.includes(id) || e.coach === id) return `${nom} est déjà dans ton équipe.`;
  if (autres.some((x) => personneDe(x, R) === personne)) return `${nom} est déjà dans ton équipe avec une autre carte : une personne, une seule place.`;
  if (place === null && e.lutteurs.length >= Math.min(places, R.lutteurs)) return 'Ton équipe est complète.';
  return null;
}

/** Pose une carte à une place. Rend le nouvel état, ou la raison du refus. */
export function poserCarte(e: EtatEquipeMonde, place: 'coach' | string | null, id: string, places: number, idMonLutteur: string, R: ReglesCartesNiveaux = N): { etat: EtatEquipeMonde; refus: string | null } {
  const refus = refusPlace(e, place, id, places, idMonLutteur, R);
  if (refus) return { etat: e, refus };
  if (place === 'coach') return { etat: { ...e, coach: id }, refus: null };
  return { etat: { ...e, lutteurs: place === null ? [...e.lutteurs, id] : e.lutteurs.map((x) => (x === place ? id : x)) }, refus: null };
}
/** Retire une carte de l'équipe (le coach retiré : Darius reprend la place). Son niveau est gardé. */
export const retirerCarte = (e: EtatEquipeMonde, id: string): EtatEquipeMonde =>
  ({ ...e, coach: e.coach === id ? null : e.coach, lutteurs: e.lutteurs.filter((x) => x !== id) });

/**
 * Le rangement doux, une seule fois : l'équipe du monde est faite à partir de « Mon équipe » (qui n'est pas touchée).
 * La carte Personnage rejoint la place de Mon lutteur ; la première carte Coach prend la place de Coach ; les autres
 * cartes deviennent des Lutteurs, dans l'ordre (l'ancien coach d'abord s'il est un Lutteur), une seule carte par
 * personne, jusqu'à `places`. Ce qui ne rentre pas reste simplement dans la Collection.
 */
export function rangerEquipe(ancienne: { lutteurs: string[]; coach: string | null }, places: number, idMonLutteur: string, R: ReglesCartesNiveaux = N): EtatEquipeMonde {
  const e = equipeMondeNeuve(), rangement: MouvementRangement[] = [];
  const max = Math.min(places, R.lutteurs), personnes = new Set<string>();
  for (const id of [...new Set([...(ancienne.coach ? [ancienne.coach] : []), ...ancienne.lutteurs])]) {
    if (id === idMonLutteur) { rangement.push({ id, vers: 'monLutteur' }); continue; }
    const p = personneDe(id, R);
    if (personnes.has(p)) { rangement.push({ id, vers: 'reste', raison: 'doublon' }); continue; }
    if (estCarteCoach(id, R)) {
      if (e.coach) { rangement.push({ id, vers: 'reste', raison: 'coach' }); continue; }
      e.coach = id; personnes.add(p); rangement.push({ id, vers: 'coach' });
    } else if (e.lutteurs.length < max) { e.lutteurs.push(id); personnes.add(p); rangement.push({ id, vers: 'lutteur' }); }
    else rangement.push({ id, vers: 'reste', raison: 'place' });
  }
  return { ...e, rangement, vu: false };
}

/** Les phrases de la fenêtre du rangement doux. */
export function texteRangement(e: EtatEquipeMonde, R: ReglesCartesNiveaux = N): string[] {
  const nom = (id: string) => trouverLutteur(id).nom, liste = (ids: string[]) => ids.map(nom).join(', ');
  const de = (vers: MouvementRangement['vers'], raison?: MouvementRangement['raison']) => (e.rangement ?? []).filter((m) => m.vers === vers && (!raison || m.raison === raison)).map((m) => m.id);
  const lignes: string[] = [];
  if (de('monLutteur').length) lignes.push('Ton lutteur a sa place à lui, en tête.');
  const coach = de('coach')[0];
  lignes.push(coach ? `${nom(coach)} est ton Coach, au bord du tapis.` : R.textes.darius);
  if (de('lutteur').length) lignes.push(`Lutteurs : ${liste(de('lutteur'))}.`);
  const enTrop = de('reste', 'coach'), doubles = de('reste', 'doublon'), sansPlace = de('reste', 'place');
  if (enTrop.length) lignes.push(`${liste(enTrop)} : une seule place de Coach, ${enTrop.length > 1 ? 'ils attendent' : 'il attend'} dans ta Collection.`);
  if (doubles.length) lignes.push(`${liste(doubles)} : cette personne est déjà dans l’équipe avec une autre carte.`);
  if (sansPlace.length) lignes.push(`${liste(sansPlace)} : plus de place de Lutteur pour l’instant.`);
  return lignes;
}

// ---------- Le partage de l'expérience ----------

/** Les combats du monde : on y lutte avec les niveaux du monde et ils donnent l'expérience (REGLES.cartesNiveaux.combats). */
export type CombatDuMonde = 'malik' | 'gardien' | 'rivalMonde' | 'coureur' | 'toto' | 'ileLutteurs' | 'avis';
export const estCombatDuMonde = (combat: string | null | undefined, R: ReglesCartesNiveaux = N): combat is CombatDuMonde =>
  !!combat && (R.combats as readonly string[]).includes(combat);

export interface GainCarte { id: string; role: 'lutte' | 'equipe' | 'coach'; darius?: boolean; gain: number; avant: number; apres: number; max: boolean }
/**
 * Fin d'un combat du monde. `lutte` : la carte qui a lutté (null : c'est Mon lutteur). `rarete` : la rareté du moment
 * de chaque carte. La carte qui lutte reçoit toute l'expérience (si elle est dans l'équipe) ; les autres lutteurs de
 * l'équipe et le coach (carte ou Darius) en reçoivent une part ; les cartes hors de l'équipe : rien. Au plafond de la
 * carte, l'expérience en trop n'est pas gardée. `monLutteur` : l'expérience qui revient à Mon lutteur (à lui donner
 * avec `ajouterExperience`, src/moteur/mon-lutteur.ts).
 */
export function partagerExperience(e: EtatEquipeMonde, gagne: boolean, lutte: string | null, rarete: (id: string) => NiveauCarte, R: ReglesCartesNiveaux = N): { etat: EtatEquipeMonde; gains: GainCarte[]; monLutteur: number } {
  const X = REGLES.monLutteur.experience, base = gagne ? X.victoire : X.defaite;
  const part = (p: number) => Math.max(0, Math.floor(base * p));
  const xp = { ...e.xp }, gains: GainCarte[] = [];
  const donner = (id: string, cle: string, role: GainCarte['role'], prog: (v: number) => { niveau: number; max: boolean }, plafondXp: number, darius = false) => {
    const avantXp = xp[cle] ?? 0;
    // Jamais moins qu'avant : une personne montée avec un skin plus rare garde son expérience.
    const apresXp = Math.max(avantXp, Math.min(plafondXp, avantXp + part(role === 'lutte' ? R.partage.lutte : R.partage.equipe)));
    if (apresXp !== avantXp) xp[cle] = apresXp;
    gains.push({ id, role, ...(darius ? { darius } : {}), gain: apresXp - avantXp, avant: prog(avantXp).niveau, apres: prog(apresXp).niveau, max: prog(apresXp).max });
  };
  const carte = (id: string, role: GainCarte['role']) => donner(id, personneDe(id, R), role, (v) => progressionCarte(v, rarete(id), R), experienceAuPlafond(rarete(id), R));
  for (const id of e.lutteurs) carte(id, id === lutte ? 'lutte' : 'equipe');
  if (e.coach) carte(e.coach, 'coach');
  else donner(R.darius.carte, R.darius.id, 'coach', (v) => progressionCoach({ ...e, coach: null, xp: { [R.darius.id]: v } }, null, R), experiencePourAtteindre(R.darius.plafond), true);
  return { etat: { ...e, xp }, gains, monLutteur: part(lutte === null ? R.partage.lutte : R.partage.monLutteurAuBord) };
}

// ---------- Sauvegarde ----------

const texte = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 60;
const INTERDITS = ['__proto__', 'constructor', 'prototype'];
/**
 * Lecture d'une sauvegarde : valeurs sûres. `connue` : la carte existe-t-elle ? Une carte inconnue, un Lutteur à la
 * place du Coach, un Coach parmi les Lutteurs ou une personne en double sont écartés de l'équipe (jamais de la
 * Collection). Ce que cette version ne connaît pas dans l'état est gardé tel quel.
 */
export function lireEquipeMonde(x: unknown, connue: (id: string) => boolean, R: ReglesCartesNiveaux = N): EtatEquipeMonde {
  const b = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const coach = texte(b.coach) && connue(b.coach) && estCarteCoach(b.coach, R) ? b.coach : null;
  const personnes = new Set(coach ? [personneDe(coach, R)] : []), lutteurs: string[] = [];
  for (const id of Array.isArray(b.lutteurs) ? b.lutteurs : []) {
    if (!texte(id) || !connue(id) || estCarteCoach(id, R) || personnes.has(personneDe(id, R)) || lutteurs.length >= R.lutteurs) continue;
    personnes.add(personneDe(id, R)); lutteurs.push(id);
  }
  const xp: Record<string, number> = {}, max = experiencePourAtteindre(Math.max(...Object.values(R.plafonds), R.darius.plafond));
  if (b.xp && typeof b.xp === 'object') {
    for (const [k, v] of Object.entries(b.xp as Record<string, unknown>).slice(0, 2000)) {
      if (texte(k) && !INTERDITS.includes(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) xp[k] = Math.min(max, Math.floor(v));
    }
  }
  const vers = ['coach', 'lutteur', 'monLutteur', 'reste'];
  const rangement = Array.isArray(b.rangement)
    ? (b.rangement as MouvementRangement[]).filter((m) => !!m && typeof m === 'object' && texte(m.id) && connue(m.id) && vers.includes(m.vers)).slice(0, 12)
    : undefined;
  const autres = Object.fromEntries(Object.entries(b).filter(([k]) => !INTERDITS.includes(k)));
  return { ...autres, coach, lutteurs, xp, ...(rangement ? { rangement } : {}), vu: b.vu === true };
}
