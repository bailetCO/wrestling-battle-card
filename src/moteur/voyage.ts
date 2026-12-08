// Le voyage rapide du monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// Une navette (un bateau) relie les îles. Elle dessert une île dès que le joueur a ouvert son pont (tous ses fantômes
// battus) : le pont ne se marche qu'une fois. L'Île principale est toujours desservie ; l'Île d'événement seulement
// quand le bateau des événements est là. On prend la navette à son quai, ou d'un toucher sur la Carte de l'archipel.
// Le Calendrier des bateaux, au Port, annonce les navettes disponibles, celles qui le seront bientôt, et les
// passages du bateau des événements. Réglages : REGLES.voyage (config.ts).
import { EVENEMENT_NEMEA, EVENEMENT_NOEL, REGLES } from './config';
import { pontLibre, type EtatPonts } from './ponts';

export interface Escale { lieu: string; nom: string; quai: string; pont?: string; ponts?: string[]; bateau?: boolean }
/** `ouverte` : la navette y va. `pont` : il faut d'abord ouvrir son pont. `ponts` : il faut d'abord ouvrir tous les
 * ponts de la liste (l'Île des Lutteurs). `absent` : le bateau des événements n'est pas là. */
export type EtatEscale = 'ouverte' | 'pont' | 'ponts' | 'absent';
export interface Passage { nom: string; debut: string; fin: string }

const ESCALES: readonly Escale[] = REGLES.voyage.escales;

export function etatEscale(e: Escale, ponts: EtatPonts | undefined, bateauLa: boolean): EtatEscale {
  if (e.bateau) return bateauLa ? 'ouverte' : 'absent';
  if (e.ponts) return e.ponts.every((p) => pontLibre(ponts, p)) ? 'ouverte' : 'ponts';
  return !e.pont || pontLibre(ponts, e.pont) ? 'ouverte' : 'pont';
}

/** Toutes les escales, avec leur état aujourd'hui. */
export const escales = (ponts: EtatPonts | undefined, bateauLa: boolean, E: readonly Escale[] = ESCALES): { escale: Escale; etat: EtatEscale }[] =>
  E.map((escale) => ({ escale, etat: etatEscale(escale, ponts, bateauLa) }));

/** Où la navette peut emmener le joueur depuis le lieu `ici` (jamais là où il est déjà). */
export const destinations = (ici: string, ponts: EtatPonts | undefined, bateauLa: boolean, E: readonly Escale[] = ESCALES): Escale[] =>
  escales(ponts, bateauLa, E).filter((x) => x.etat === 'ouverte' && x.escale.lieu !== ici).map((x) => x.escale);

/** Le joueur peut-il voyager vers ce lieu ? */
export const peutVoyager = (ici: string, vers: string, ponts: EtatPonts | undefined, bateauLa: boolean, E: readonly Escale[] = ESCALES): Escale | null =>
  destinations(ici, ponts, bateauLa, E).find((e) => e.lieu === vers) ?? null;

/** Les passages du bateau des événements (dates des événements du jeu). */
export const PASSAGES: readonly Passage[] = [
  { nom: 'le Marché de Noël', debut: EVENEMENT_NOEL.debut, fin: EVENEMENT_NOEL.fin },
  { nom: 'le stand Nemea', debut: EVENEMENT_NEMEA.debut, fin: EVENEMENT_NEMEA.fin },
  { nom: 'le stand Yalouz', debut: REGLES.stands.yalouz.debut, fin: REGLES.stands.yalouz.fin },
];

/** Le calendrier du bateau des événements : les passages en cours (dernier jour compris) et ceux à venir, par date. */
export function calendrierBateau(jour: string, passages: readonly Passage[] = PASSAGES): { aQuai: Passage[]; aVenir: Passage[] } {
  const tri = [...passages].sort((a, b) => a.debut.localeCompare(b.debut));
  return { aQuai: tri.filter((p) => p.debut <= jour && jour <= p.fin), aVenir: tri.filter((p) => p.debut > jour) };
}

const dateFr = (j: string): string => {
  const [, m, d] = j.split('-').map(Number);
  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][m - 1];
  return `${d === 1 ? '1er' : d} ${mois}`;
};
const liste = (noms: string[]): string => (noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}` : noms[0] ?? '');

/** Le texte du Calendrier des bateaux : navettes disponibles, bientôt disponibles, bateau des événements. */
export function texteCalendrier(jour: string, ponts: EtatPonts | undefined, E: readonly Escale[] = ESCALES, passages: readonly Passage[] = PASSAGES): string {
  const iles = E.filter((e) => !e.bateau && e.pont);
  const dispo = iles.filter((e) => etatEscale(e, ponts, false) === 'ouverte').map((e) => e.nom);
  const bientot = iles.filter((e) => etatEscale(e, ponts, false) === 'pont').map((e) => e.nom);
  const derniere = E.filter((e) => e.ponts && etatEscale(e, ponts, false) === 'ponts').map((e) => e.nom);
  const c = calendrierBateau(jour, passages);
  const lignes = [
    dispo.length ? `Navettes disponibles : ${liste(dispo)}.` : 'Aucune navette pour l’instant.',
    bientot.length ? `Bientôt disponibles : ${liste(bientot)}. Ouvre d’abord leur pont : bats ses fantômes.` : 'Toutes les navettes sont ouvertes, bravo !',
    ...(derniere.length ? [`${liste(derniere)} : la navette y va quand tous les ponts sont ouverts.`] : []),
    c.aQuai.length ? `Bateau des événements : à quai pour ${liste(c.aQuai.map((p) => `${p.nom} (jusqu’au ${dateFr(p.fin)} inclus)`))}.` : 'Bateau des événements : pas à quai aujourd’hui.',
    ...(c.aVenir.length ? [`Prochains passages : ${liste(c.aVenir.map((p) => `${p.nom}, du ${dateFr(p.debut)} au ${dateFr(p.fin)}`))}.`] : []),
  ];
  return lignes.join(' ');
}
