// « Mon lutteur » dans le monde ouvert (Corentin, 10/12/2026) : le lien entre les règles (src/moteur/mon-lutteur.ts)
// et la sauvegarde. Sans affichage.
// - Son état vit dans la collection (`monLutteur`, champ optionnel : une vieille sauvegarde = niveau 1, aucun point).
// - `defMonLutteurMonde` : la carte Personnage telle qu'elle combat DANS LE MONDE : ses actions, son deck et ses
//   objets sont gardés, mais ses chiffres sont ceux de son niveau (ni rareté, ni fusion, ni buff).
//   Hors du monde, rien ne change : `defJouee` (collection.ts) reste la règle.
// - `porteSkin` : un lutteur « porte un skin de combattant » quand un style est posé et affiché sur sa carte
//   (style de série, comme Noël, ou style de carte de Champion du Monde). Rien de nouveau à obtenir.
import {
  EMPLACEMENT_DE, REGLES, ajouterExperience, avecDeck, avecObjets, gagnerExperience, ilesFinies, lireObjet, niveauAAnnoncer, noterAnnonce, placerPoints, pointsAPlacer, reprendrePoints,
  progression, statsMonLutteur, type DefLutteur, type EtatMonLutteur, type PointsLutteur, type SourceExperience,
} from '../moteur';
import { deckDe, defPossede, objetsDe, possede, styleDe, type Collection } from './collection';
import { ID_PERSONNAGE, personnageComplet } from './personnage';
import { styleDe as styleSerieDe } from './series';

/** Les îles finies du joueur (ponts libres). */
export const ilesDe = (c: Collection): number => ilesFinies(c.ponts);

/** A-t-il un lutteur à lui (sa carte Personnage, avec ses 4 actions) ? */
export const aMonLutteur = (c: Collection): boolean => personnageComplet(c.personnage) && possede(c, ID_PERSONNAGE);

/** Niveau, expérience, points à placer et chiffres : tout ce que les écrans montrent. */
export function ficheMonLutteur(c: Collection) {
  const iles = ilesDe(c), p = progression(c.monLutteur, iles);
  return { ...p, points: pointsAPlacer(c.monLutteur, iles), stats: statsMonLutteur(c.monLutteur), places: c.monLutteur?.points ?? { force: 0, recuperation: 0, endurance: 0 } };
}

/** Il gagne de l'expérience (rien tant que le joueur n'a pas son lutteur). Rend ce qu'il a gagné. */
export function gagnerXp(c: Collection, source: SourceExperience): number {
  if (!aMonLutteur(c)) return 0;
  const r = gagnerExperience(c.monLutteur, source, ilesDe(c));
  c.monLutteur = r.etat;
  return r.gain;
}

/**
 * Fin d'un combat du monde. `avant` : son niveau et ses îles finies juste avant le résultat (`reperesLutteur`) ;
 * `luiMeme` : c'est lui qui a lutté. S'il a lutté, il gagne l'expérience d'une victoire ou d'une défaite ; un pont
 * libéré par ce combat compte comme une île finie, quel que soit le lutteur. Le gain est gardé pour être montré au
 * retour dans le monde (`prendreDernierGain`). Rend null s'il n'y a rien à dire.
 * `auBord` (cartes à niveaux, 10/12/2026) : l'expérience qu'il reçoit quand une autre carte de l'équipe du monde a
 * lutté et qu'il a regardé du bord du tapis (sa part vient de REGLES.cartesNiveaux.partage ; 0 : rien, l'ancienne règle).
 */
export interface GainLutteur { gagne: boolean; combat: number; iles: number; avant: number; apres: number; auBord?: boolean }
export const reperesLutteur = (c: Collection) => ({ niveau: ficheMonLutteur(c).niveau, iles: ilesDe(c) });
let dernierGain: GainLutteur | null = null;
export function prendreDernierGain(): GainLutteur | null { const g = dernierGain; dernierGain = null; return g; }
export function finCombatMonde(c: Collection, avant: { niveau: number; iles: number }, gagne: boolean, luiMeme: boolean, auBord = 0): GainLutteur | null {
  if (!aMonLutteur(c)) return null;
  let combat = luiMeme ? gagnerXp(c, gagne ? 'victoire' : 'defaite') : 0;
  if (!luiMeme && auBord > 0) {
    const r = ajouterExperience(c.monLutteur, auBord, ilesDe(c));
    c.monLutteur = r.etat;
    combat = r.gain;
  }
  const iles = Math.max(0, ilesDe(c) - avant.iles) * REGLES.monLutteur.experience.ileFinie;
  const apres = ficheMonLutteur(c).niveau;
  if (!combat && !iles && apres === avant.niveau) return null;
  return (dernierGain = { gagne, combat, iles, avant: avant.niveau, apres, ...(!luiMeme && combat ? { auBord: true } : {}) });
}
/** La phrase du gain (écran de fin de combat, fenêtre du monde). */
export function texteGain(g: GainLutteur | null): string {
  if (!g) return '';
  const parts = [g.combat ? `+${g.combat} d’expérience (${g.auBord ? 'au bord du tapis' : g.gagne ? 'victoire' : 'défaite'})` : '', g.iles ? `+${g.iles} d’expérience (île finie)` : ''].filter(Boolean);
  return `${parts.length ? `Ton lutteur : ${parts.join(', ')}.` : ''}${g.apres > g.avant ? ` Il passe niveau ${g.apres} !` : ''}`.trim();
}

/** Le niveau à annoncer (fenêtre « Niveau ! »), sinon null ; `annonceFaite` : elle ne revient pas. */
export const niveauNouveau = (c: Collection): number | null => (aMonLutteur(c) ? niveauAAnnoncer(c.monLutteur, ilesDe(c)) : null);
export function annonceFaite(c: Collection) { c.monLutteur = noterAnnonce(c.monLutteur, ilesDe(c)); }

/** Valide des points placés. null si c'est fait, sinon la raison. */
export function validerPoints(c: Collection, ajout: PointsLutteur): string | null {
  const r = placerPoints(c.monLutteur, ilesDe(c), ajout);
  if (!r.refus) c.monLutteur = r.etat;
  return r.refus;
}

/**
 * En combat, sa carte montre-t-elle le cadre « Le galon » et son niveau (Corentin, 10/12/2026) ? Seulement dans un
 * combat du monde où Mon lutteur est sur le tapis. Hors du monde : sa carte habituelle, avec sa rareté.
 */
export const galonEnCombat = (c: Collection, idHumain: string, combatDuMonde: boolean): boolean =>
  combatDuMonde && idHumain === ID_PERSONNAGE && aMonLutteur(c);

/** Reprend tous ses points placés (ils retournent dans la réserve). null si c'est fait, sinon la raison. */
export function reprendreMesPoints(c: Collection): string | null {
  const r = reprendrePoints(c.monLutteur);
  if (!r.refus) c.monLutteur = r.etat;
  return r.refus;
}

/** Les chiffres de son niveau posés sur une carte (le reste de la carte ne change pas). */
export function avecStatsMonde(def: DefLutteur, e: EtatMonLutteur | undefined): DefLutteur {
  const s = statsMonLutteur(e);
  return { ...def, force: s.force, recuperation: s.recuperation, enduranceMax: s.endurance };
}

/**
 * Mon lutteur tel qu'il combat dans le monde : la carte Personnage (actions, deck, objets), avec les chiffres de son
 * niveau à la place de ceux de sa rareté (ni fusion, ni buff). `objetPrete` : un objet prêté pour ce combat (Toto).
 */
export function defMonLutteurMonde(c: Collection, objetPrete?: string): DefLutteur {
  const base = avecStatsMonde(avecDeck(defPossede(c, ID_PERSONNAGE, false), deckDe(c, ID_PERSONNAGE)), c.monLutteur);
  const o = objetPrete ? lireObjet(objetPrete) : null;
  return avecObjets(base, o ? { ...(objetsDe(c, ID_PERSONNAGE) ?? {}), [EMPLACEMENT_DE[o.sorte]]: objetPrete } : objetsDe(c, ID_PERSONNAGE));
}

/** Ce lutteur porte-t-il un skin de combattant ? (un style posé et affiché sur sa carte) */
export const porteSkin = (c: Collection, id: string): boolean => possede(c, id) && (styleSerieDe(c.stylesSerie, id) !== null || styleDe(c, id) > 0);
