// La maquette du Cercle de Poussière (combats 3D, lot 2). Usage : node outils/cercle-poussiere/construire.mjs
// → outils/cercle-poussiere/dist/ : index.html, son script, les prises (clips/) et un petit fichier par modèle 3D (seuls les deux lutteurs et les décors de la plage sont
// téléchargés). À publier ensemble en artifact claude.ai (même lien à chaque version).
import { build } from 'vite';
import { cpSync } from 'node:fs';
await build({
  configFile: false,
  root: 'outils/cercle-poussiere',
  base: './',
  publicDir: false,
  assetsInclude: ['**/*.glb'],
  logLevel: 'warn',
  define: { __BUILD__: JSON.stringify(`cercle-${Date.now()}`), __CANAL__: '"apercu"', __BETA__: 'false' },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 10000, assetsInlineLimit: 0 },
});
// La prise, dans son fichier à part (chargé à la demande), comme dans le jeu.
cpSync('public/clips', 'outils/cercle-poussiere/dist/clips', { recursive: true });
console.log('ok : outils/cercle-poussiere/dist/');
