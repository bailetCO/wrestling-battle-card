// Ce que le téléphone retient des abandons en classé aux cartes (F4 bis, Corentin, QCM J3 à J6 du 22/12/2026).
//
// J6 : le combat classé aux cartes contre l'ordinateur (personne trouvé) en cours est noté
// sur le téléphone dès qu'il commence (après le choix de la carte), comme le classé sur le tapis (wbc-classe-tapis). La marque
// s'efface à la fin normale du combat, quand l'abandon est compté, ou quand la fenêtre « Rafraîchir » annule le combat (rien n'est
// compté, règle de l'étape 7). Restée là au lancement suivant (appli fermée en plein combat) : abandon −10
// (ecrans/abandon-classe.ts). Sans aucun import : rafraichir.ts s'en sert aussi.

const CLE = 'wbc-classe-cartes-ordi';

/** Le combat classé contre l'ordinateur commence : sa clé de comptage (tableau de bord), pour le lancement suivant. */
export function marquerClasseOrdi(cle: string): void {
  try { localStorage.setItem(CLE, JSON.stringify({ cle })); } catch { /* pas de sauvegarde possible */ }
}

/** La marque d'un combat classé contre l'ordinateur pas terminé, ou null. */
export function lireClasseOrdi(): { cle: string } | null {
  try {
    const x = JSON.parse(localStorage.getItem(CLE) ?? 'null') as { cle?: unknown } | null;
    return x && typeof x.cle === 'string' ? { cle: x.cle } : null;
  } catch {
    return null;
  }
}

export function effacerClasseOrdi(): void {
  try { localStorage.removeItem(CLE); } catch { /* rien à faire */ }
}

// Le message « Combat classé compté comme abandon » attend ici d'être montré : l'abandon peut être compté juste avant que la
// fenêtre « Rafraîchir » recharge le jeu (retour après une longue absence) ; le message est alors montré après le rechargement.
const CLE_MESSAGE = 'wbc-abandon-annonce';
export interface AnnonceAbandon { titre: string; sousTitre: string }

const lireListe = (): AnnonceAbandon[] => {
  try {
    const x = JSON.parse(localStorage.getItem(CLE_MESSAGE) ?? '[]') as unknown;
    return (Array.isArray(x) ? x : [])
      .filter((m): m is AnnonceAbandon => !!m && typeof (m as AnnonceAbandon).titre === 'string' && typeof (m as AnnonceAbandon).sousTitre === 'string')
      .map((m) => ({ titre: m.titre, sousTitre: m.sousTitre }));
  } catch {
    return [];
  }
};

/** Garde un message (à la suite des autres : deux abandons comptés au même lancement ont chacun le leur ; 3 au plus). */
export function retenirAnnonceAbandon(m: AnnonceAbandon): void {
  try { localStorage.setItem(CLE_MESSAGE, JSON.stringify([...lireListe(), m].slice(-3))); } catch { /* pas de sauvegarde possible */ }
}

/** Les messages en attente, dans l'ordre (une seule fois : ils sont effacés en les prenant). */
export function prendreAnnoncesAbandon(): AnnonceAbandon[] {
  const l = lireListe();
  try { localStorage.removeItem(CLE_MESSAGE); } catch { /* rien à faire */ }
  return l;
}
