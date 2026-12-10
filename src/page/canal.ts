// Mise à jour du soir (01/12/2026, demande de Corentin) : le jeu existe en deux versions.
//   - la version normale (…/wrestling-battle-card/), celle des joueurs, mise à jour à 20 h (heure de
//     Paris) avec la dernière version validée par l'administrateur ;
//   - la version de test (…/wrestling-battle-card/test/), mise à jour à chaque fusion sur main,
//     réservée au compte administrateur, qui la valide depuis son tableau de bord.
// Le choix se fait à la construction (variable CANAL=test, voir vite.config.ts et .github/workflows/pages.yml).

// « apercu » (07/12/2026) : l'aperçu d'essai du monde ouvert, publié sur claude.ai, coupé du serveur (outils/apercu-jeu).
export const CANAL: 'normal' | 'test' | 'apercu' = typeof __CANAL__ !== 'undefined' && __CANAL__ === 'test' ? 'test' : typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu' ? 'apercu' : 'normal';
export const versionApercu = CANAL === 'apercu';
export const versionTest = CANAL === 'test';

// Adresses des deux versions, vues depuis la page ouverte.
export const adresseNormale = () => (versionTest ? '../' : './');
export const adresseTest = () => (versionTest ? './' : './test/');
// Bêta 2.0 du monde ouvert (Corentin, 10/12/2026) : une version d'essai à part, publiée dans …/beta/ depuis la
// branche monde-ouvert (.github/workflows/pages.yml). Coupée du serveur, avec sa propre partie d'essai.
export const adresseBeta = () => (versionTest ? '../beta/' : './beta/');
