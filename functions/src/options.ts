// Réglages communs à toutes les fonctions du serveur : en Europe (Belgique), 5 copies au plus.
// Donnés à chaque fonction (et pas par setGlobalOptions dans index.ts) : les fichiers importés par
// index.ts sont lus avant lui, leurs fonctions partaient sinon aux États-Unis (29/11/2026).
export const OPTIONS = { region: 'europe-west1', maxInstances: 5 } as const;
