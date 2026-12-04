// Retour à l'accueil après un combat (signalement duRSYYzt, 04/12/2026) : à la fin d'un combat, le joueur
// touchait l'annonce « Pass : palier atteint » ; le Pass s'ouvrait mais le combat terminé restait en mémoire,
// et la flèche retour (adresse « # ») ne redessinait pas l'accueil : le joueur restait bloqué sur le Pass.
// Règle : un combat terminé qui n'est plus à l'écran (ni le combat, ni l'arbitre, ni l'écran de fin) est oublié.

export const ECRANS_DU_COMBAT = 'main.combat, main.fin, main.moment-arbitre';

export function oublierCombatFini(partie: { etat: { termine: unknown } } | null, combatAffiche: boolean): boolean {
  return !!partie && !!partie.etat.termine && !combatAffiche;
}
