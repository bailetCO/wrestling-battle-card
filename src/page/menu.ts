// Ouverture progressive du menu principal, sans affichage : au départ, seuls Combat et
// Collection sont visibles ; les autres tuiles apparaissent à l'étape du mode histoire qui
// les utilise (ajouté le 26/11/2026). Une tuile qui vient d'apparaître porte « Nouveau »
// jusqu'à la première visite. Depuis le 27/11/2026, les réglages et modes avancés (ordinateur
// fort, combat entre amis, Enchaînement, durée infinie…) suivent le même principe, ainsi que les
// tutoriels courts et les quêtes qui en parlent.

import { REGLES } from '../moteur';
import type { Collection } from './collection';

export type IdTuile = 'combat' | 'collection' | 'tournois' | 'club' | 'saison' | 'social' | 'classement' | 'challenges' | 'fusion' | 'recompenses';

export const TUILES: IdTuile[] = ['combat', 'tournois', 'saison', 'collection', 'fusion', 'club', 'social', 'classement', 'challenges', 'recompenses'];

// Étape du mode histoire (0 = étape 1) à partir de laquelle chaque tuile apparaît.
const ETAPE_TUILE: Record<IdTuile, number> = REGLES.menu.etapeTuile;

export const tuileVisible = (c: Collection, t: IdTuile) =>
  c.histoire.etape >= ETAPE_TUILE[t] || c.ouverts.includes(t) || (t === 'recompenses' && c.aOuvrir.length > 0);
export const tuilesVisibles = (c: Collection) => TUILES.filter((t) => tuileVisible(c, t));
export const tuileNouvelle = (c: Collection, t: IdTuile) => tuileVisible(c, t) && !c.menusVus.includes(t);

// Adresse de l'écran de chaque tuile, pour noter la première visite.
const ADRESSES: Record<string, IdTuile> = { '#combat': 'combat', '#collection': 'collection', '#tournois': 'tournois', '#club': 'club', '#saison': 'saison', '#social': 'social', '#classement': 'classement', '#challenges': 'challenges', '#fusion': 'fusion', '#recompenses': 'recompenses' };

// Note la visite de l'écran d'une tuile ; vrai si c'était la première.
export function noterVisite(c: Collection, adresse: string): boolean {
  const t = ADRESSES[adresse];
  if (!t || c.menusVus.includes(t)) return false;
  c.menusVus.push(t);
  return true;
}

// ---------- Réglages et modes avancés ----------

export type IdFonction = 'fort' | 'amis' | 'combos' | 'enchainement' | 'infini' | 'equipe';
const ETAPE_FONCTION: Record<IdFonction, number> = REGLES.menu.etapeFonction;
export const fonctionVisible = (c: Collection, f: IdFonction) => c.histoire.etape >= ETAPE_FONCTION[f] || c.ouverts.includes(f);

// Tutoriels courts : visibles quand le mode qu'ils présentent l'est.
const FONCTION_TUTO: Record<string, IdFonction | 'tournois' | null> = {
  combos: 'combos', enchainement: 'enchainement', infini: 'infini', amis: 'amis', equipe: 'equipe', individuel: 'tournois', arene: null,
};
export function tutoVisible(c: Collection, id: string): boolean {
  const f = FONCTION_TUTO[id];
  if (f === undefined || f === null) return true;
  return f === 'tournois' ? tuileVisible(c, 'tournois') : fonctionVisible(c, f);
}

// ---------- Écran « Débloqué ! » (0.70.0, choix de Corentin) ----------
// Chaque tuile du menu ou mode qui s'ouvre est annoncé par une animation plein écran, une seule fois.
// Identifiants : « tuile:<IdTuile> » ou « fonction:<IdFonction> ». Combat, Collection et la boîte à
// récompenses sont là dès le départ : jamais annoncés.

export interface Deblocage { id: string; nom: string; icone: string; texte: string; lien: string }

const INFOS_TUILE: Partial<Record<IdTuile, Omit<Deblocage, 'id'>>> = {
  tournois: { nom: 'Tournois', icone: 'tournois', texte: 'Affronte plusieurs adversaires d\'affilée pour une grosse récompense.', lien: '#tournois' },
  club: { nom: 'Mon Club', icone: 'club', texte: 'Recrute tes lutteurs, la Boutique et le marchand du jour.', lien: '#club' },
  saison: { nom: 'Saison sportive', icone: 'saison', texte: 'Monte les paliers de la saison jusqu\'aux Jeux.', lien: '#saison' },
  social: { nom: 'Social', icone: 'social', texte: 'Tes amis, les transferts de cartes et le Championnat par équipe.', lien: '#social' },
  classement: { nom: 'Classement', icone: 'classement', texte: 'Le combat classé en ligne et les divisions du mois.', lien: '#classement' },
  challenges: { nom: 'Challenges', icone: 'createur', texte: 'Relève les défis des cartes des créateurs.', lien: '#challenges' },
  fusion: { nom: 'Fusion', icone: 'fusion', texte: 'Fusionne tes doubles pour faire monter tes cartes.', lien: '#fusion' },
};
const INFOS_FONCTION: Record<IdFonction, Omit<Deblocage, 'id'>> = {
  fort: { nom: 'Ordinateur fort', icone: 'ordinateur-fort', texte: 'Un adversaire plus coriace, pour les vrais coachs.', lien: '#combat' },
  amis: { nom: 'Combat entre amis', icone: 'combat-amis', texte: 'Défie un ami en ligne avec un code de salle.', lien: '#amis' },
  combos: { nom: 'Combos', icone: 'combat', texte: 'Enchaîne les bonnes actions pour des points en plus.', lien: '#combat' },
  enchainement: { nom: 'Mode Enchaînement', icone: 'enchainement', texte: 'Compose des séquences de 3 actions.', lien: '#combat' },
  infini: { nom: 'Durée infinie', icone: 'temps', texte: 'Un combat sans limite de périodes.', lien: '#combat' },
  equipe: { nom: 'Championnat par équipe', icone: 'equipe', texte: 'Combats en équipe avec tes amis.', lien: '#tournois' },
};

export function deblocagesOuverts(c: Collection): string[] {
  const t = TUILES.filter((x) => INFOS_TUILE[x] && tuileVisible(c, x)).map((x) => `tuile:${x}`);
  const f = (Object.keys(INFOS_FONCTION) as IdFonction[]).filter((x) => fonctionVisible(c, x)).map((x) => `fonction:${x}`);
  return [...t, ...f];
}

// Ce qui vient de s'ouvrir et n'a pas encore été annoncé.
export function nouveauxDeblocages(c: Collection): Deblocage[] {
  return deblocagesOuverts(c).filter((id) => !c.deblocagesVus.includes(id)).map((id) => {
    const [type, x] = id.split(':');
    const info = type === 'tuile' ? INFOS_TUILE[x as IdTuile]! : INFOS_FONCTION[x as IdFonction];
    return { id, ...info };
  });
}

export function noterDeblocage(c: Collection, id: string) {
  if (!c.deblocagesVus.includes(id)) c.deblocagesVus.push(id);
}
