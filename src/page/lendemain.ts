// Le retour d'un joueur (06/12/2026, Corentin : « le parcours du lendemain »). Règles sans affichage :
// - le lendemain de son premier jour, Darius l'accueille une fois : « ton cadeau du jour t'attend » (et ses
//   récompenses à ouvrir), avant toute autre fenêtre ;
// - le rappel « tu n'es pas connecté » attend une ouverture où rien d'autre n'a été montré (une fenêtre à la fois) ;
// - après REGLES.rappels.defaitesCarrierePourConseil défaites de Carrière d'affilée, s'il a des récompenses fermées,
//   Darius lui conseille de les ouvrir pour renforcer son équipe ;
// - le bouton « X récompenses à ouvrir » de l'accueil brille à partir de REGLES.rappels.recompensesQuiBrillent.
import { REGLES } from '../moteur';
import type { Collection } from './collection';

export const CLE_LENDEMAIN = 'lendemain-cadeau';

// Accueil du lendemain : seulement pour un nouveau joueur (premier jour connu), à partir du jour suivant, une fois,
// et s'il a quelque chose à prendre (cadeau du jour ou récompenses à ouvrir).
// jour : AAAA-MM-JJ à l'heure de Paris.
export const accueilLendemainAMontrer = (c: Pick<Collection, 'premierJour' | 'scenesVues'>, jour: string, cadeau: boolean, aOuvrir: number): boolean =>
  !!c.premierJour && jour > c.premierJour && !c.scenesVues.includes(CLE_LENDEMAIN) && (cadeau || aOuvrir > 0);

export function texteAccueilLendemain(cadeau: boolean, aOuvrir: number): string {
  const boite = aOuvrir > 0 ? `${aOuvrir} récompense${aOuvrir > 1 ? 's' : ''} à ouvrir` : '';
  if (cadeau && boite) return `Content de te revoir, Coach ! Ton cadeau du jour t'attend, et tu as ${boite} : de nouvelles cartes pour ton équipe.`;
  if (cadeau) return 'Content de te revoir, Coach ! Ton cadeau du jour t\'attend. Reviens chaque jour : le 7e jour, c\'est un booster rare !';
  return `Content de te revoir, Coach ! Tu as ${boite} : de nouvelles cartes pour ton équipe.`;
}

// « Tu n'es pas connecté » : gardé pour une prochaine ouverture si une autre fenêtre a déjà été montrée.
// Un joueur connecté garde toujours sa petite bulle (ou l'alerte si la sauvegarde a échoué).
export const rappelCompteAuPlusTard = (autreFenetreVue: boolean, connecte: boolean): boolean => autreFenetreVue && !connecte;

// Fin d'un combat de Carrière (hors tutoriel) : la série de défaites d'affilée.
export function noterCarriere(c: Pick<Collection, 'defaitesCarriere'>, gagne: boolean) {
  c.defaitesCarriere = gagne ? 0 : (c.defaitesCarriere ?? 0) + 1;
}

export const conseilOuvrirRecompenses = (c: Pick<Collection, 'defaitesCarriere' | 'aOuvrir'>): boolean =>
  c.defaitesCarriere >= REGLES.rappels.defaitesCarrierePourConseil && c.aOuvrir.length > 0;

export const texteConseilRecompenses = (n: number): string =>
  `Ce combat résiste, Coach ! Tu as ${n} récompense${n > 1 ? 's' : ''} pas encore ouverte${n > 1 ? 's' : ''} : de nouvelles cartes t'attendent peut-être. Ouvre-les, puis choisis ta meilleure carte et retente ta chance.`;

export const recompensesBrillent = (n: number): boolean => n >= REGLES.rappels.recompensesQuiBrillent;
