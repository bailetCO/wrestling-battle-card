// La planche d'une prise (14/12/2026) : des photos de la scène 3D, figée à quelques instants, pour chaque version.
// Une image montre d'un coup ce qui cloche (cadrage, corps enfoncés ou qui flottent, mains mal posées).
//   1. node outils/preuve-prise/construire.mjs && python3 -m http.server 5290 -d outils/preuve-prise/dist &
//   2. node outils/preuve-prise/planche.mjs <prise> <dossier> [instants]   ex. : double-jambe /tmp/planche 0,0.66,1.2,1.9
//   3. python3 outils/preuve-prise/planche.py <dossier> <prise>   → <dossier>/planche-<prise>.png (une ligne par version)
// Arrêter ensuite le serveur lancé au point 1 (et seulement lui).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(new URL('../../package.json', import.meta.url));
const { chromium } = require('playwright');
const [prise = 'double-jambe', dossier = 'planche', instants = '0,0.45,0.66,0.85,1.21,1.46,1.75'] = process.argv.slice(2);
mkdirSync(dossier, { recursive: true });
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const p = await ctx.newPage();
const err = [];
p.on('pageerror', (e) => err.push(String(e).slice(0, 200)));
p.on('console', (m) => m.type() === 'error' && err.push(m.text().slice(0, 200)));
await p.goto(process.env.PREUVE ?? 'http://localhost:5290/');
await p.waitForFunction(() => !document.getElementById('charge'), null, { timeout: 120000 });
await p.waitForTimeout(500);
for (const v of ['reussie', 'ecrasee', 'contree', 'bloquee']) for (const t of instants.split(',').map(Number)) {
  await p.evaluate(([pr, v, t]) => window.__clip.figer(pr, v, t), [prise, v, t]);
  await p.waitForTimeout(250);
  await p.locator('#scene').screenshot({ path: `${dossier}/${prise}-${v}-${t}.png` });
}
console.log(err.length ? `erreurs : ${err.join(' | ')}` : 'ok, aucune erreur');
await nav.close();
