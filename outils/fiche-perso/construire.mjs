// La fiche d'un personnage (cartes du jeu + modèle 3D seul). Usage : node outils/fiche-perso/construire.mjs [perso]
// → outils/fiche-perso/dist/ (images du personnage et des cadres copiées). Servir dist, ouvrir ?perso=<id>.
import { build } from 'vite';
import { cpSync, existsSync } from 'node:fs';
const perso = process.argv[2] ?? 'pedro';
await build({
  configFile: false, root: 'outils/fiche-perso', base: './', publicDir: false, assetsInclude: ['**/*.glb'], logLevel: 'warn',
  define: { __BUILD__: JSON.stringify(`fiche-${Date.now()}`), __CANAL__: '"apercu"', __BETA__: 'false' },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 20000, assetsInlineLimit: 0 },
});
for (const d of ['ui', 'fonts', `createurs/${perso}`, `beach/${perso}`, 'series', 'cadres']) if (existsSync(`public/${d}`)) cpSync(`public/${d}`, `outils/fiche-perso/dist/${d}`, { recursive: true });
console.log('ok : outils/fiche-perso/dist/');
