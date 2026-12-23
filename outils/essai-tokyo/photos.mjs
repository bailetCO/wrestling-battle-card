// Essai « Tokyo » : photos de contrôle (1920×1080), mesure de fluidité et images d'une orbite, prises sur la page construite
// (outils/essai-tokyo/dist/index.html) dans Chromium sans fenêtre (carte graphique du Mac). Rien ne sort du Mac : toute
// adresse autre que la page elle-même est refusée. Ajouté le 23/12/2026 (nuit, retouches de l'essai).
//
// Usage :
//   PLAYWRIGHT=/Users/coco/Projects/wbc-lot1/package.json node outils/essai-tokyo/photos.mjs <page.html> <dossier> photos
//   … mesure [passages]   → la mesure intégrée de la page (10 s), caméra du jeu puis caméra basse, à deux endroits
//   … orbite [secondes]   → les images d'un tour du quartier (24 par seconde), à assembler en MP4 (outils/essai-tokyo/mp4.swift)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.PLAYWRIGHT ?? fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const [PAGE, DOSSIER, MODE = 'photos', NOMBRE] = process.argv.slice(2);
if (!PAGE || !DOSSIER) { console.error('Usage : node outils/essai-tokyo/photos.mjs <page.html> <dossier> photos|mesure|orbite [n]'); process.exit(1); }
mkdirSync(DOSSIER, { recursive: true });
const ADRESSE = `file://${resolve(PAGE)}#finesse=1`;

// Les photos : [nom, x, z du joueur, caméra] ; puis les vues de détail : [nom, œil x, y, z, cible x, y, z].
const PHOTOS = [
  ['carrefour', 22, 47, 'jeu'], ['carrefour', 22, 47, 'basse'],
  ['porte', -14, 46, 'jeu'], ['porte', -14, 46, 'basse'],
  ['allee', 0, 20, 'jeu'], ['allee', 0, 20, 'basse'],
  ['sanctuaire', 15, -24, 'jeu'], ['sanctuaire', 15, -24, 'basse'],
  ['koban', 37, 47, 'jeu'], ['koban', 37, 47, 'basse'],
  ['banc', 39, 14, 'jeu'], ['banc', 39, 14, 'basse'],
];
const DETAILS = [
  ['detail-immeuble', [9, 6, 50, 18.5, 7, 34.8]],
  ['detail-boutiques-sud', [1.5, 3.2, 34, -5, 2, 31]],
  ['detail-boutiques-nord', [1.5, 3.5, -12, 5, 2, -5.2]],
  ['detail-sanctuaire', [8, 4.5, -25, 15, 2.2, -34]],
  ['detail-koban', [29, 3.6, 43, 35, 1.8, 35.5]],
  ['detail-banc', [37.5, 2.2, 19, 41.4, 0.5, 25]],
  ['detail-maisons', [-26, 5, 48, -16, 4, 36]],
];

const nav = await chromium.launch({ channel: 'chromium' });
const p = await nav.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
const erreurs = [];
p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 160)));
await p.goto(ADRESSE);
await p.waitForFunction(() => !!window.__essai, null, { timeout: 60000 });
await p.waitForTimeout(6000); // les modèles 3D se lisent en arrière-plan
await p.evaluate(() => { for (const s of ['#panneau', '#bulle']) { const e = document.querySelector(s); if (e) e.style.display = 'none'; } });
const images = (n) => p.evaluate((k) => new Promise((ok) => { let i = 0; const f = () => (++i >= k ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const placer = (x, z, cam) => p.evaluate(([x2, z2, c]) => { window.__essai.vue(null); window.__essai.camera(c); window.__essai.placer(x2, z2); }, [x, z, cam]);

if (MODE === 'photos') {
  for (const [nom, x, z, cam] of PHOTOS) {
    await placer(x, z, cam);
    await images(40);
    await p.screenshot({ path: `${DOSSIER}/${nom}-${cam}.png` });
  }
  for (const [nom, v] of DETAILS) {
    await p.evaluate((w) => window.__essai.vue(w), v);
    await images(20);
    await p.screenshot({ path: `${DOSSIER}/${nom}.png` });
  }
  console.log(`${PHOTOS.length + DETAILS.length} photos dans ${DOSSIER}`);
} else if (MODE === 'mesure') {
  const lignes = [];
  for (let k = 1; k <= Number(NOMBRE ?? 1); k++) for (const [nom, x, z] of [['allee', 0, 20], ['carrefour', 22, 47]]) for (const cam of ['jeu', 'basse']) {
    await placer(x, z, cam);
    await images(30);
    const r = await p.evaluate(() => window.__essai.mesurer(10));
    lignes.push(`${nom} · caméra ${cam} · ${r.ips} images/s en moyenne (${r.ms} ms), ${r.ipsBas} dans les pires moments · ${r.triangles} triangles · ${r.appels} appels · ${r.pixels}`);
    console.log(lignes.at(-1));
  }
  writeFileSync(`${DOSSIER}/mesure.txt`, lignes.join('\n') + '\n');
} else if (MODE === 'orbite') {
  const n = Math.round(Number(NOMBRE ?? 12) * 24);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 2.2, cx = 6, cz = -4;
    await p.evaluate((w) => window.__essai.vue(w), [cx + Math.cos(a) * 62, 34, cz + Math.sin(a) * 62, cx, 2, cz]);
    await images(2);
    await p.screenshot({ path: `${DOSSIER}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
  }
  console.log(`${n} images dans ${DOSSIER}`);
}
if (erreurs.length) console.log('Erreurs de la page :', erreurs.join(' | '));
await nav.close();
