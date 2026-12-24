// L'atelier du sol : une page pour regarder les poses et les enchaînements du combat au sol (24/12/2026), sans jouer tout un combat.
// 1. node outils/atelier-sol/construire.mjs && python3 -m http.server 5401 -d outils/atelier-sol/dist &
// 2. PLAYWRIGHT=<…/playwright/package.json> node outils/atelier-sol/photo.mjs planche <clip> <sortie.png> [instants] [angles]
//    … ou : photo.mjs film <scénario> <dossier> [images par seconde]   (les scénarios : main.ts)
// Une pose changée (public/clips) : recopier le dossier suffit (node outils/atelier-sol/construire.mjs --clips).
import { cpSync } from 'node:fs';
if (!process.argv.includes('--clips')) {
  const { build } = await import('vite');
  await build({
    configFile: false, root: 'outils/atelier-sol', base: './', publicDir: false, assetsInclude: ['**/*.glb'], logLevel: 'warn',
    define: { __BUILD__: JSON.stringify('atelier'), __CANAL__: '"apercu"', __BETA__: 'false' },
    build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 10000, assetsInlineLimit: 0 },
  });
}
cpSync('public/clips', 'outils/atelier-sol/dist/clips', { recursive: true });
console.log('ok : outils/atelier-sol/dist/');
