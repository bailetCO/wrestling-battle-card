// Vite construit la page du jeu. Le module « singlefile » met tout dans un seul
// fichier HTML (dist/index.html), facile à publier et à ouvrir depuis un lien.
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// La bibliothèque du relais contient le caractère « � » (U+FFFD) écrit tel quel dans
// son code. Certains hébergeurs le refusent : on l'écrit sous la forme \ufffd, qui
// donne exactement le même caractère quand le code tourne.
function remplacerCaractereInvalide(): Plugin {
  return {
    name: 'remplacer-caractere-invalide',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const fichier of Object.values(bundle)) {
        if (fichier.type === 'asset' && typeof fichier.source === 'string') {
          fichier.source = fichier.source.replaceAll('\uFFFD', '\\ufffd');
        }
        if (fichier.type === 'chunk') fichier.code = fichier.code.replaceAll('\uFFFD', '\\ufffd');
      }
    },
  };
}

// Mises à jour (27/11/2026) : chaque construction reçoit un numéro (« build »), écrit dans le jeu et
// dans un petit fichier version.json publié à côté. Le jeu compare les deux pour savoir qu'une
// nouvelle version est en ligne, et se recharge (voir src/page/mise-a-jour.ts).
const BUILD = (process.env.GITHUB_SHA ?? '').slice(0, 12) || `local-${Date.now()}`;
const VERSION = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;
// Mise à jour du soir (01/12/2026) : CANAL=test construit la version de test (adresse …/test/, réservée
// à l'administrateur, voir src/page/canal.ts) ; sinon la version normale.
const CANAL = process.env.CANAL === 'test' ? 'test' : 'normal';

function fichierVersion(): Plugin {
  return {
    name: 'fichier-version',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: VERSION, build: BUILD, canal: CANAL }) });
    },
  };
}

// Monde ouvert (07/12/2026) : la 3D (Three.js) est lourde. Elle n'entre pas dans le fichier unique du jeu : elle est
// construite à part, dans monde.js, publié à côté de index.html, et chargée seulement quand on ouvre le monde
// (src/page/ecrans/monde.ts). Les deux constructions (normale et test) le produisent.
function moduleMonde(): Plugin {
  return {
    name: 'module-monde',
    apply: 'build',
    async generateBundle() {
      const { build } = await import('vite');
      const sortie = await build({
        configFile: false,
        logLevel: 'warn',
        // WBC-04 (lot F2.4, 22/12/2026) : la même base que le jeu. Sans elle, monde.js cherchait les prises à la racine du site
        // (/clips/…) au lieu de …/wrestling-battle-card/clips/… : 19 prises sur 19 en 404, les poses recalculées à chaque image
        // (≈ 200 ms), 4 à 5 images par seconde (mesure « avant » : docs/studio/mesures/F2-avant-2026-12-22/).
        base: './',
        define: { __BUILD__: JSON.stringify(BUILD), __CANAL__: JSON.stringify(CANAL) },
        assetsInclude: ['**/*.glb'],
        build: {
          write: false,
          emptyOutDir: false,
          minify: true,
          lib: { entry: 'src/monde/scene.ts', formats: ['es'], fileName: () => 'monde.js' },
          // Les modèles 3D (src/monde/modeles.ts) : un petit fichier par modèle (monde-<nom>-….js), publié à côté de
          // monde.js et téléchargé seulement quand un lieu en a besoin (10/12/2026).
          rollupOptions: { output: { chunkFileNames: 'monde-[name]-[hash].js' } },
        },
      });
      const resultats = Array.isArray(sortie) ? sortie : [sortie];
      for (const r of resultats) {
        if (!('output' in r)) continue;
        for (const f of r.output) {
          if (f.type === 'chunk') this.emitFile({ type: 'asset', fileName: f.isEntry ? 'monde.js' : f.fileName, source: f.code.replaceAll('�', '\\ufffd') });
        }
      }
    },
  };
}

// WBC-RELAIS (23/12/2026) : l'essai du fil Firebase (src/page/fil-firebase.ts) embarque la bibliothèque officielle de Firebase.
// Construit à part, comme monde.js : fil-firebase.js n'est téléchargé que si l'essai est allumé, et le jeu ne grossit pas.
function moduleFil(): Plugin {
  return {
    name: 'module-fil',
    apply: 'build',
    async generateBundle() {
      const { build } = await import('vite');
      const sortie = await build({
        configFile: false,
        logLevel: 'warn',
        build: { write: false, emptyOutDir: false, copyPublicDir: false, minify: true, lib: { entry: 'src/page/fil-firebase.ts', formats: ['es'], fileName: () => 'fil-firebase.js' }, rollupOptions: { output: { minify: true } } },
      });
      for (const r of Array.isArray(sortie) ? sortie : [sortie]) {
        if (!('output' in r)) continue;
        for (const f of r.output) if (f.type === 'chunk') this.emitFile({ type: 'asset', fileName: f.isEntry ? 'fil-firebase.js' : f.fileName, source: f.code.replaceAll('\uFFFD', '\\ufffd') });
      }
    },
  };
}

export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(BUILD), __CANAL__: JSON.stringify(CANAL) },
  plugins: [viteSingleFile(), remplacerCaractereInvalide(), fichierVersion(), moduleMonde(), moduleFil()],
  // Les modèles 3D des personnages (src/monde/modeles.ts) sont rangés dans le jeu, pas téléchargés.
  assetsInclude: ['**/*.glb'],
});
