// Essai « Japon · Tokyo » : construit la page de l'essai en un seul fichier. Usage : node outils/essai-tokyo/construire.mjs
// → outils/essai-tokyo/dist/index.html, à publier en artifact claude.ai (page privée). Rien d'autre du jeu n'est touché.
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { statSync } from 'node:fs';
await build({
  configFile: false, root: 'outils/essai-tokyo', base: './', publicDir: false, assetsInclude: ['**/*.glb'], logLevel: 'warn',
  plugins: [viteSingleFile()],
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 10000, assetsInlineLimit: 100000000 },
});
console.log(`ok : outils/essai-tokyo/dist/index.html (${Math.round(statSync('outils/essai-tokyo/dist/index.html').size / 1024)} Ko)`);
