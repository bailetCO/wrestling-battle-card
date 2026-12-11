// Les touches du combat au chrono (Corentin, 11/12/2026) : l'action favorite d'une famille. Règle seulement, sans affichage.
// Un toucher court sur une famille lance sa favorite (la dernière action jouée de cette famille) ; un appui long
// (REGLES.combatChrono.ecran.touches.appuiLongMs) ouvre toutes ses actions pour en choisir une autre.

/**
 * Toucher court sur une famille. `favorite` : la dernière action jouée de la famille (null : aucune encore) ;
 * `permises` : ses actions jouables à cet instant. Rend l'action à lancer, ou null : ouvrir les actions de la famille
 * (pas encore de favorite, ou elle n'est pas jouable maintenant : on laisse le joueur choisir).
 */
export const toucherFamille = (favorite: string | null, permises: readonly string[]): string | null =>
  (favorite !== null && permises.includes(favorite) ? favorite : null);

/** La part de recharge qui reste (0 : prête, 1 : elle vient d'être jouée). */
export const partRecharge = (reste: number, duree: number): number => (reste <= 0 ? 0 : Math.min(1, reste / Math.max(reste, duree, 0.01)));
