// L'écran « Connexion… » d'une salle entre amis, sans le reste de la page (21/12/2026, test joueur de ClaudeByCoco).
// Le défaut : reprendre une salle déjà vue (alerte « Combat entre amis en cours : Reprendre » du menu) laissait l'écran
// « Connexion… » pour toujours. La salle était bien ouverte, mais le jeu croyait l'avoir déjà dessinée (signature de
// l'écran de salle gardée de la fois d'avant) et ne la redessinait pas ; l'écran n'avait ni Annuler ni Retour.
// Maintenant : chaque connexion repart d'un écran de salle neuf, et l'écran « Connexion… » a toujours une sortie.
// F5 (lot F, 22/12/2026) : l'invité qui rejoint avec un code cherche d'abord la salle (texteRechercheSalle, htmlRechercheSalle),
// comme au Tapis Libre, au lieu d'arriver sur un écran de salle vide qu'il croyait avoir créé.

import { REGLES } from '../../moteur/config';

const EA = REGLES.primeTime.tapis.entreAmis;

/** Ce que l'écran de salle garde en mémoire d'un affichage à l'autre (l'état de la page, S, en a d'autres). */
export interface AffichageSalle {
  signatureSalle: string;
  toursAffiches: number;
  fenetreLigne: string;
}

/** Une nouvelle connexion : rien de l'affichage d'une salle précédente (ou de la même, avant) ne doit empêcher de la dessiner. */
export function oublierAffichageSalle(s: AffichageSalle): void {
  s.signatureSalle = '';
  s.toursAffiches = -1;
  s.fenetreLigne = '';
}

/** L'écran « Connexion… ». `abandon` : quitter compterait comme un abandon (combat classé déjà commencé). */
export function htmlConnexion(abandon: boolean): string {
  const quitter = abandon ? 'Abandonner ce combat' : 'Quitter la salle';
  const note = abandon ? '<p class="note">Le combat classé a commencé : le quitter compte comme un abandon.</p>' : '';
  return `<main class="amis"><header class="titre"><h1>Connexion…</h1><p>Ouverture de la salle.</p></header>
    <section class="bloc"><button type="button" class="secondaire" data-quitter-salle>${quitter}</button>${note}</section></main>`;
}

/** L'écran de salle est-il à redessiner ? (rafraichirLigne, src/page/ecrans/amis.ts) Une signature oubliée force le dessin. */
export const doitDessinerSalle = (signature: string, s: AffichageSalle): boolean => signature !== s.signatureSalle;

/** Le texte de l'invité qui cherche sa salle (F5) : « introuvable » strictement après EA.introuvableS secondes, et la recherche
 *  continue. Le même aux cartes (amis.ts) et au Tapis Libre (tapis-libre-ligne.ts). `classe` : adversaire du classé (pas de code). */
export function texteRechercheSalle(connecte: boolean, ecouleS: number, classe = false): string {
  if (!connecte) return 'Connexion…';
  if (ecouleS <= EA.introuvableS) return EA.recherche;
  return classe ? EA.adversaireAbsent : EA.introuvable;
}

/** L'écran de la recherche (cartes), sur le gabarit de « Connexion… ». `code` : déjà en majuscules et échappé, vide au classé.
 *  `abandon` : quitter compte comme un abandon (combat classé commencé), comme à l'écran « Connexion… ». */
export function htmlRechercheSalle(code: string, texte: string, abandon: boolean): string {
  const quitter = abandon ? 'Abandonner ce combat' : 'Annuler';
  const note = abandon ? '<p class="note">Le combat classé a commencé : le quitter compte comme un abandon.</p>' : '';
  return `<main class="amis"><header class="titre"><h1>${code ? `Salle ${code}` : 'Salle'}</h1>
    <p>${code ? 'Tu rejoins la salle de ton ami.' : 'Tu rejoins la salle de ton adversaire.'}</p>
    <p class="note" data-recherche-etat role="status">${texte}</p></header>
    <section class="bloc"><button type="button" class="secondaire" data-quitter-salle>${quitter}</button>${note}</section></main>`;
}
