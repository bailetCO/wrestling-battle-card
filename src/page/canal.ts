// Mise à jour du soir (01/12/2026, demande de Corentin) : le jeu existe en deux versions.
//   - la version normale (…/wrestling-battle-card/), celle des joueurs, mise à jour à 20 h (heure de
//     Paris) avec la dernière version validée par l'administrateur ;
//   - la version de test (…/wrestling-battle-card/test/), mise à jour à chaque fusion sur main,
//     réservée au compte administrateur, qui la valide depuis son tableau de bord.
// Le choix se fait à la construction (variable CANAL=test, voir vite.config.ts et .github/workflows/pages.yml).

export const CANAL: 'normal' | 'test' = typeof __CANAL__ !== 'undefined' && __CANAL__ === 'test' ? 'test' : 'normal';
export const versionTest = CANAL === 'test';

// Adresses des deux versions, vues depuis la page ouverte.
export const adresseNormale = () => (versionTest ? '../' : './');
export const adresseTest = () => (versionTest ? './' : './test/');
