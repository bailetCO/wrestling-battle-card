// L'écran « Connexion… » d'une salle entre amis, sans le reste de la page (21/12/2026, test joueur de ClaudeByCoco).
// Le défaut : reprendre une salle déjà vue (alerte « Combat entre amis en cours : Reprendre » du menu) laissait l'écran
// « Connexion… » pour toujours. La salle était bien ouverte, mais le jeu croyait l'avoir déjà dessinée (signature de
// l'écran de salle gardée de la fois d'avant) et ne la redessinait pas ; l'écran n'avait ni Annuler ni Retour.
// Maintenant : chaque connexion repart d'un écran de salle neuf, et l'écran « Connexion… » a toujours une sortie.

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
