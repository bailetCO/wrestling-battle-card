// Filtres de l'écran Fusion (signalement de Mathis, 10/12/2026 ; choix de Corentin, 17/12/2026). Sans affichage.
// Sert aux deux écrans de la fusion : l'ancienne page (#fusion, ecrans/collection.ts) et la Forge du monde
// (présentoir « fusion », ecrans/presentoirs.ts).
// - Rareté : la rareté ACTUELLE de la carte (fusion comprise) ; seulement les raretés présentes.
// - Série : Base, Classique, Noël, Beach, New York… ; seulement celles présentes ; une série future apparaît d'elle-même.
// - Recherche par nom : accents, majuscules et signes ignorés (« eric » trouve « Éric »).
// L'ordre de la liste reste celui de l'écran (prêtes d'abord…) : les filtres ne font que retirer des cartes.
// « Tout fusionner » ne porte que sur les cartes gardées par les filtres (choix de Corentin, 17/12/2026).

import { NIVEAUX, type NiveauCarte } from '../moteur';
import { SERIES_ORDRE, type IdSerie } from './series';

export interface FiltresFusion { rarete: NiveauCarte | 'toutes'; serie: IdSerie | 'toutes'; recherche: string }
/** Gardés pendant la partie (jusqu'à la fermeture du jeu), communs aux deux écrans de la fusion. */
export const FILTRES_FUSION: FiltresFusion = { rarete: 'toutes', serie: 'toutes', recherche: '' };

/** Un nom sans accents, sans majuscules, sans espaces ni signes : « Éric O'Neil » → « ericoneil ». */
export const normaliserNom = (texte: string) => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Le nom contient-il la recherche ? Une recherche vide (ou faite seulement d'espaces et de signes) garde tout. */
export const nomCorrespond = (nom: string, recherche: string) => normaliserNom(nom).includes(normaliserNom(recherche));

/** Les raretés présentes, de Commune à Champion du Monde. */
export const raretesPresentes = <T>(cartes: T[], niveau: (c: T) => NiveauCarte): NiveauCarte[] =>
  NIVEAUX.filter((n) => cartes.some((c) => niveau(c) === n));

/** Les séries présentes, dans l'ordre habituel ; une série inconnue de cet ordre (nouvelle collection) se met au bout. */
export function seriesPresentes<T>(cartes: T[], serie: (c: T) => IdSerie): IdSerie[] {
  const vues = [...new Set(cartes.map(serie))];
  return [...SERIES_ORDRE.filter((s) => vues.includes(s)), ...vues.filter((s) => !SERIES_ORDRE.includes(s))];
}

/** Un filtre dont la valeur n'est plus présente (carte fusionnée, échangée…) revient à « Toutes ». */
export function corrigerFiltres(f: FiltresFusion, raretes: NiveauCarte[], series: IdSerie[]) {
  if (f.rarete !== 'toutes' && !raretes.includes(f.rarete)) f.rarete = 'toutes';
  if (f.serie !== 'toutes' && !series.includes(f.serie)) f.serie = 'toutes';
}

/** Les cartes gardées par les filtres, dans l'ordre reçu. */
export function filtrerFusion<T extends { nom: string }>(cartes: T[], f: FiltresFusion, niveau: (c: T) => NiveauCarte, serie: (c: T) => IdSerie): T[] {
  return cartes.filter((c) => (f.rarete === 'toutes' || niveau(c) === f.rarete)
    && (f.serie === 'toutes' || serie(c) === f.serie)
    && nomCorrespond(c.nom, f.recherche));
}

/** Au moins un filtre retire des cartes (pour prévenir que « Tout fusionner » ne porte que sur elles). */
export const filtreActif = (f: FiltresFusion) => f.rarete !== 'toutes' || f.serie !== 'toutes' || normaliserNom(f.recherche) !== '';
