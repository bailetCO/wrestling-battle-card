// Les titres des vidéos (ruban et pastille Or & Émail), écrits par le code en PNG transparents 1080 × 1920.
// Usage : BANDE=/dossier/de/travail node outils/bande-annonce/titres.mjs (textes dans titres.json)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const R = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
const D = `${process.env.BANDE ?? '/tmp/wbc-bande'}/titres`; mkdirSync(D, { recursive: true });
// [nom, ruban, pastille, place] ; place : haut (défaut) ou fin (carte de fin)
const T = JSON.parse(readFileSync(new URL('./titres.json', import.meta.url), 'utf8'));
const css = `
@font-face { font-family: RC; src: url(file://${R}/src/page/polices/roboto-condensed-latin-wght-normal.woff2) format('woff2'); font-weight: 100 900; }
@font-face { font-family: RC; src: url(file://${R}/src/page/polices/roboto-condensed-latin-ext-wght-normal.woff2) format('woff2'); font-weight: 100 900; unicode-range: U+0100-024F; }
html, body { margin: 0; width: 1080px; height: 1920px; background: transparent; font-family: RC, sans-serif; }
.zone { position: absolute; left: 0; right: 0; top: 250px; display: grid; justify-items: center; gap: 26px; }
.fin .zone { top: 560px; gap: 40px; }
.ruban { box-sizing: border-box; width: 1040px; height: 400px; display: block; text-align: center; white-space: nowrap; line-height: 1;
  background: url(file://${R}/public/ui/or-email/ruban.webp) center / 100% 100% no-repeat; color: #fff; font-weight: 800; letter-spacing: .06em; text-transform: uppercase;
  text-shadow: 0 6px 0 rgba(120, 40, 0, .7), 0 0 26px rgba(120, 40, 0, .35); filter: drop-shadow(0 18px 24px rgba(0,0,0,.45)); }
.ruban + .pastille { margin-top: -150px; }
.zone { top: 130px; }
.pastille { padding: 20px 44px; border: 8px solid transparent; border-radius: 56px; max-width: 960px; box-sizing: border-box; text-align: center;
  background: linear-gradient(180deg, #1d4f96 0%, #113772 52%, #0a2250 100%) padding-box, linear-gradient(160deg, #fff3c4 0%, #f6d27a 22%, #c8902e 50%, #f6d27a 74%, #9a6a1f 100%) border-box;
  box-shadow: inset 0 5px 0 rgba(255,255,255,.22), inset 0 -8px 0 rgba(0,0,0,.28), 0 11px 0 #7a5416, 0 26px 44px rgba(0,0,0,.45);
  color: #fff; font: 800 46px/1.15 RC, sans-serif; letter-spacing: .04em; text-transform: uppercase; white-space: nowrap; }
.medaillon { width: 300px; filter: drop-shadow(0 20px 30px rgba(0,0,0,.5)); }
.logo { color: #fff3c4; font: 800 112px/0.95 RC, sans-serif; letter-spacing: .04em; text-align: center; text-transform: uppercase;
  background: linear-gradient(180deg, #fff3c4 0%, #f6d27a 40%, #c8902e 70%, #f6d27a 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 6px 0 #0a2250) drop-shadow(0 0 3px #0a2250) drop-shadow(0 18px 26px rgba(0,0,0,.5)); }
`;
const nav = await chromium.launch();
const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [nom, ruban, pastille, place] of T) {
  const taille = Math.min(66, Math.floor(700 / (Math.max(ruban.length, 1) * .6)));
  const tp = Math.min(46, Math.floor(840 / (Math.max((pastille ?? '').length, 1) * .56)));
  const html = `<html><head><style>${css}</style></head><body class="${place ?? ''}"><div class="zone">
    ${place === 'fin' ? `<img class="medaillon" src="file://${R}/public/ui/or-email/medaillon.webp"><div class="logo">Wrestling<br>Battle Card</div>` : ''}
    ${ruban ? `<div class="ruban" style="font-size:${taille}px; padding-top:${Math.round(400 * .43 - taille * .55)}px">${ruban}</div>` : ''}
    ${pastille ? `<div class="pastille" style="font-size:${tp}px">${pastille}</div>` : ''}
  </div></body></html>`;
  writeFileSync(`${D}/page.html`, html); await p.goto(`file://${D}/page.html`); await p.evaluate(() => document.fonts.ready); await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth)); await p.waitForTimeout(150);
  await p.screenshot({ path: `${D}/${nom}.png`, omitBackground: true });
}
await nav.close();
unlinkSync(`${D}/page.html`);
console.log('titres', T.length);
