// WBC-04 (lot F2.4, 22/12/2026) : dans la version construite, la 3D (monde.js) cherchait les prises du Tapis Libre à la racine du
// site (/clips/…) au lieu du dossier du jeu (…/wrestling-battle-card/clips/…) : 19 prises sur 19 en 404, chaque pose recalculée à
// chaque image, 4 à 5 images par seconde (docs/studio/mesures/F2-avant-2026-12-22/). Le serveur de développement ne le montre pas
// (il charge les sources) : ces tests lisent la configuration de construction, et la version construite si elle est là.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

describe('WBC-04 : les prises du Tapis Libre se trouvent dans la version construite', () => {
  it('monde.js est construit avec la même base relative que le jeu', () => {
    const vite = lire('vite.config.ts');
    const monde = vite.slice(vite.indexOf('function moduleMonde'), vite.indexOf('export default defineConfig'));
    assert.ok(monde.length > 100, 'la construction de monde.js');
    assert.match(monde, /await build\(\{[\s\S]*?base: '\.\/',[\s\S]*?lib: \{ entry: 'src\/monde\/scene\.ts'/);
    assert.match(vite, /export default defineConfig\(\{\s*base: '\.\/',/, 'le jeu lui-même');
  });
  it('les prises sont lues dans le dossier du jeu (BASE_URL), comme les autres fichiers de la 3D', () => {
    assert.match(lire('src/monde/lutteurs3d.ts'), /fetch\(`\$\{import\.meta\.env\.BASE_URL\}\$\{F\.dossier\}\$\{action\}\.json`\)/);
  });
  it('l’aperçu et la bêta (outils/apercu-jeu) publient aussi les prises', () => {
    assert.match(lire('outils/apercu-jeu/construire.mjs'), /cpSync\('public\/clips', 'outils\/apercu-jeu\/dist\/clips', \{ recursive: true \}\);/);
  });
  it('si la version construite est là : monde.js ne cherche plus les prises à la racine du site', { skip: !existsSync(new URL('../dist/monde.js', import.meta.url)) }, () => {
    const js = lire('dist/monde.js');
    // Avec le défaut : fetch(`/${…dossier}${action}.json`), depuis la racine du site.
    assert.doesNotMatch(js, /fetch\(`\/\$\{\w+\.dossier\}/, 'aucune adresse de prise partant de la racine');
    assert.match(js, /fetch\(`\.\/\$\{\w+\.dossier\}\$\{\w+\}\.json`\)/, 'les prises lues à côté de la page');
  });
});
