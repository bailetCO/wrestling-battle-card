// Les photos de la fiche d'un personnage : chaque carte (PNG), puis le modèle 3D sous plusieurs angles.
//   node outils/fiche-perso/construire.mjs && python3 -m http.server 5291 -d outils/fiche-perso/dist &
//   node outils/fiche-perso/photos.mjs <dossier> [perso]      (arrêter ensuite le serveur, et seulement lui)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(new URL('../../package.json', import.meta.url));
const { chromium } = require('playwright');
const [dossier = 'fiche', perso = 'pedro'] = process.argv.slice(2);
mkdirSync(dossier, { recursive: true });
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await nav.newContext({ viewport: { width: 1400, height: 1800 }, deviceScaleFactor: 2 })).newPage();
const err = [], manque = [];
p.on('pageerror', (e) => err.push(String(e).slice(0, 200)));
p.on('response', (r) => { if (r.status() >= 400) manque.push(r.url()); });
await p.goto(`${process.env.FICHE ?? 'http://localhost:5291/'}?perso=${perso}`);
await p.waitForFunction(() => document.body.dataset.pret === '1', null, { timeout: 120000 }).catch(() => err.push('modèle pas prêt'));
await p.waitForTimeout(1500);
for (const f of await p.$$('[data-carte]')) await (await f.$(':scope > :first-child')).screenshot({ path: `${dossier}/carte-${await f.getAttribute('data-carte')}.png`, omitBackground: true });
for (const [nom, a] of [['face', 0], ['trois-quarts', 0.7], ['profil', 1.5708], ['dos', 3.1416]]) {
  await p.evaluate((a) => window.__fiche.tourner(a), a); await p.waitForTimeout(600);
  await p.locator('#modele').screenshot({ path: `${dossier}/modele-${nom}.png`, omitBackground: true });
}
await p.evaluate(() => { window.__fiche.tourner(0.35); window.__fiche.mouvement('wave'); }); await p.waitForTimeout(1200);
await p.locator('#modele').screenshot({ path: `${dossier}/modele-salut.png`, omitBackground: true });
console.log(err.length ? `erreurs : ${err.join(' | ')}` : 'ok', manque.length ? `\nimages manquantes : ${[...new Set(manque)].join('\n')}` : '');
await nav.close();
