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

export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(BUILD), __CANAL__: JSON.stringify(CANAL) },
  plugins: [viteSingleFile(), remplacerCaractereInvalide(), fichierVersion()],
});
