// Aperçu d'essai du monde ouvert avec le vrai jeu (Corentin, 07/12/2026). Usage : node outils/apercu-jeu/construire.mjs
// → outils/apercu-jeu/dist/ : index.html (le jeu en un fichier, canal « apercu ») + les images du jeu, allégées
// (python3 outils/apercu-jeu/images.py), à publier ensemble en artifact claude.ai (même lien à chaque étape).
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
await build({
  configFile: false,
  root: 'outils/apercu-jeu',
  base: './',
  publicDir: false,
  assetsInclude: ['**/*.glb'],
  logLevel: 'warn',
  define: { __BUILD__: JSON.stringify(`apercu-${Date.now()}`), __CANAL__: '"apercu"', __BETA__: JSON.stringify(!!process.env.BETA) }, // BETA=1 : la bêta publiée à côté du vrai jeu (rangement.ts)
  plugins: [viteSingleFile()],
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 10000 },
});
// Le caractère U+FFFD écrit tel quel (bibliothèque du relais) est refusé à la publication : on l'écrit \\ufffd.
const page = 'outils/apercu-jeu/dist/index.html';
writeFileSync(page, readFileSync(page, 'utf8').replaceAll('\uFFFD', '\\ufffd'));
execFileSync('python3', ['outils/apercu-jeu/images.py'], { stdio: 'inherit' });
// Les prises du Tapis Libre (WBC-04, lot F2.4, 22/12/2026) : la 3D les cherche dans ./clips/ ; sans elles, chaque pose est
// recalculée à chaque image. Elles sont publiées telles quelles à côté de index.html (37 fichiers, ≈ 1,5 Mo).
cpSync('public/clips', 'outils/apercu-jeu/dist/clips', { recursive: true });
console.log('ok : outils/apercu-jeu/dist/');
