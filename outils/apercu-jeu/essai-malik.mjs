// Essai automatique de Malik au club en duel éclair (17/12/2026 ; PLAGE=port-pecheur : un duel de plage à la place) : on ouvre le duel (window.__duelMalik, comme « Lutter » près de lui),
// un petit robot touche les zones qui brillent à l'écran jusqu'à la fin ; on vérifie les pièces et ses victoires du jour, puis le retour
// au club. Même règle d'or que essai.mjs : rien ne sort.
//   1. node outils/apercu-jeu/construire.mjs   2. python3 -m http.server 5288 -d outils/apercu-jeu/dist &   3. node outils/apercu-jeu/essai-malik.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const ADRESSE = process.env.APERCU ?? 'http://localhost:5288/', PHOTOS = process.env.PHOTOS ?? '/tmp/essais-monde';
mkdirSync(PHOTOS, { recursive: true });
const navigateur = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const sorties = [], erreurs = [], defauts = [];
await ctx.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(ADRESSE)) return r.continue(); sorties.push(u.slice(0, 100)); return r.abort(); });
await ctx.addInitScript(() => { window.__robot = true; });
const p = await ctx.newPage();
p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 200))); p.on('dialog', (d) => d.accept());
p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) erreurs.push(`console : ${m.text().slice(0, 300)}`); });
await p.goto(ADRESSE);
await p.waitForFunction(() => !!window.__duelMalik, null, { timeout: 90000 });
await p.waitForTimeout(1500);
const avant = await p.evaluate(() => window.__malikEtat());
const PLAGE = process.env.PLAGE ?? null;
await p.evaluate((plage) => { document.querySelectorAll('.voile, .hall').forEach((v) => v.remove()); if (plage) window.__duelPlage(plage); else window.__duelMalik(); }, PLAGE);
await p.waitForFunction(() => document.querySelector('main.cp')?.dataset.etape === 'accueil', null, { timeout: 90000 });
await p.waitForTimeout(1500); await p.screenshot({ path: `${PHOTOS}/${PLAGE ?? 'malik'}-1-accueil.png` });
const texte = await p.$eval('[data-cp="texte"]', (e) => e.textContent);
await p.tap('[data-cp="lancer"]');
await p.waitForFunction(() => document.querySelector('main.cp')?.dataset.etape === 'garde', null, { timeout: 30000 });
await p.waitForTimeout(2000); await p.screenshot({ path: `${PHOTOS}/${PLAGE ?? 'malik'}-2-garde.png` });
for (let i = 0; i < 1500; i++) {
  const et = await p.evaluate(() => { const z = document.querySelector('.cp-zone.ouverte[data-couleur="brillant"]:not([hidden])'); if (z) z.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return document.querySelector('main.cp').dataset.etape; });
  if (et === 'fin') break; await p.waitForTimeout(40);
}
await p.waitForTimeout(800); await p.screenshot({ path: `${PHOTOS}/${PLAGE ?? 'malik'}-3-fin.png` });
const fin = await p.evaluate(() => ({ titre: document.querySelector('[data-cp="titre"]').textContent, texte: document.querySelector('[data-cp="texte"]').textContent }));
const apres = await p.evaluate(() => window.__malikEtat());
if (!PLAGE && fin.titre === 'Victoire' && apres.pieces < avant.pieces + 25) defauts.push(`victoire sans les 25 pièces (${avant.pieces} → ${apres.pieces})`);
if (!PLAGE && fin.titre === 'Victoire' && (apres.malik?.victoires ?? 0) < 1) defauts.push('la victoire n\'est pas comptée pour Malik');
await p.tap('[data-cp="second"]'); // Retour au club
await p.waitForTimeout(1500);
const retour = await p.evaluate(() => ({ ...window.__malikEtat(), duel: !!document.querySelector('main.cp') }));
if (!retour.monde || retour.duel) defauts.push('le retour au club ne rend pas le monde');
await p.screenshot({ path: `${PHOTOS}/${PLAGE ?? 'malik'}-4-retour.png` });
console.log(JSON.stringify({ texte, fin, avant: avant.pieces, apres: apres.pieces, malik: apres.malik, sorties: sorties.slice(0, 3), erreurs: erreurs.slice(0, 5), defauts }, null, 1));
await navigateur.close();
process.exit(defauts.length || erreurs.length || sorties.length ? 1 : 0);
