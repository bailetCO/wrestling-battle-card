// La maquette du Tapis Libre (combats 3D, lot 5). Usage : node outils/tapis-libre/construire.mjs
// → outils/tapis-libre/dist/ : index.html, son script, les prises (clips/) et un petit fichier par modèle 3D (seuls les lutteurs et les personnages de la salle sont
// téléchargés). À publier ensemble en artifact claude.ai (même lien à chaque version).
import { build } from 'vite';
import { cpSync } from 'node:fs';
await build({
  configFile: false,
  root: 'outils/tapis-libre',
  base: './',
  publicDir: false,
  assetsInclude: ['**/*.glb'],
  logLevel: 'warn',
  define: { __BUILD__: JSON.stringify(`tapis-${Date.now()}`), __CANAL__: '"apercu"', __BETA__: 'false' },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 10000, assetsInlineLimit: 0 },
});
// La prise, dans son fichier à part (chargé à la demande), comme dans le jeu.
cpSync('public/clips', 'outils/tapis-libre/dist/clips', { recursive: true });
console.log('ok : outils/tapis-libre/dist/');
