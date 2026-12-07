// Aperçu d'essai du monde ouvert (Corentin, 07/12/2026) : une page seule, sans le jeu, sans Firebase ni sauvegarde,
// pour essayer le monde sur téléphone sans toucher au jeu en ligne. Usage : node outils/apercu-monde/construire.mjs
// → outils/apercu-monde/dist/index.html (un seul fichier), à publier en artifact claude.ai (même lien à chaque étape).
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
await build({
  configFile: false,
  root: 'outils/apercu-monde',
  logLevel: 'warn',
  define: { __BUILD__: '"apercu"', __CANAL__: '"apercu"' },
  plugins: [viteSingleFile()],
  build: { outDir: 'dist', emptyOutDir: true },
});
console.log('ok : outils/apercu-monde/dist/index.html');
