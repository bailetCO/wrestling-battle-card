// Les touches du combat au chrono (Corentin, 11/12/2026). Règle seulement, sans affichage.
// Au-dessus de chaque famille, sa favorite (la dernière action jouée de la famille) : un toucher la lance. Toucher la
// famille ouvre toutes ses actions.

/** La part de recharge qui reste (0 : prête, 1 : elle vient d'être jouée). */
export const partRecharge = (reste: number, duree: number): number => (reste <= 0 ? 0 : Math.min(1, reste / Math.max(reste, duree, 0.01)));
