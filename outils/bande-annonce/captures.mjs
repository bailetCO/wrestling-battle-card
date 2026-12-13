// Les photos du jeu pour la bande-annonce et le Reel (iPhone 390 × 844, ×3), prises dans l'aperçu du jeu.
// Avant : node outils/apercu-jeu/construire.mjs, copier public/ui/videos/*.mp4 dans outils/apercu-jeu/dist/ui/videos/,
// servir outils/apercu-jeu/dist sur le port 5288 (python3 -m http.server 5288).
// Usage : BANDE=/dossier/de/travail node outils/bande-annonce/captures.mjs  → $BANDE/img/*.png
// Réseau coupé (seul l'aperçu local répond), pas de vrai joueur.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const D = `${process.env.BANDE ?? '/tmp/wbc-bande'}/img`; mkdirSync(D, { recursive: true });
const A = process.env.APERCU ?? 'http://localhost:5288/';
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const erreurs = [];
async function ouvrir(scene, avant) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(A) ? r.continue() : r.abort()));
  await ctx.addInitScript(() => { window.__robot = 1; setInterval(() => document.querySelector('body > .scene-montre [data-passer]:not([hidden])')?.click(), 250); });
  if (avant) await ctx.addInitScript(avant);
  const p = await ctx.newPage(); p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 160)));
  await p.goto(`${A}#scene=${scene}`);
  return [p, ctx];
}
const fermer = async (p) => { for (let i = 0; i < 5; i++) { const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /^\s*(Passer|Fermer|OK|Compris)\s*$/i.test(x.textContent ?? '') && x.offsetParent); if (b) { b.click(); return true; } return false; }); if (!ok) break; await p.waitForTimeout(600); } };

// 1. Le monde, de jour : avec l'interface (jour-*) et sans (nu-*).
for (const [s, h] of [['port', '17:40'], ['darius', '12:00'], ['newyork', '17:40'], ['club', '12:00']]) {
  const [p, ctx] = await ouvrir(s);
  await p.waitForFunction(() => !!window.__monde, null, { timeout: 120000 }); await p.waitForTimeout(4000);
  await p.evaluate((h) => window.__monde.heure?.(new Date(`2026-12-13T${h}:00`)), h); await p.waitForTimeout(3000);
  await fermer(p); await p.screenshot({ path: `${D}/jour-${s}.png` });
  await p.evaluate(() => { const cv = document.querySelector('canvas'); const garder = new Set(); for (let n = cv; n; n = n.parentElement) garder.add(n); document.querySelectorAll('body *').forEach((e) => { if (!garder.has(e)) e.style.visibility = 'hidden'; }); });
  await p.waitForTimeout(600); await p.screenshot({ path: `${D}/nu-${s}.png` });
  console.log('monde', s); await ctx.close();
}

// 2. Le combat BD contre Malik : le choix de la case, et un gros plan au ralenti glissé dans une case qui marque.
{
  const [p, ctx] = await ouvrir('malik');
  await p.waitForFunction(() => !!window.__monde, null, { timeout: 120000 }); await p.waitForTimeout(3000); await fermer(p);
  await (await p.$('.monde-carte .mc-choix button[data-action="malik"]'))?.tap();
  await p.waitForSelector('main.combat-bd', { timeout: 60000 }); await p.waitForTimeout(1500);
  let choix = 0, bam = false;
  for (let i = 0; i < 200 && !(choix && bam); i++) {
    const ph = await p.evaluate(() => window.__bd?.()?.phase() ?? 'parti'); if (ph === 'parti') break;
    if (ph === 'choix' && !choix) { await p.waitForTimeout(900); await p.screenshot({ path: `${D}/combat-choix-1.png` }); choix = 1; }
    if (ph === 'scene' && !bam && await p.evaluate(() => { const t = document.querySelector('.bd-technique.ton-marque'); if (!t) return false; if (!t.querySelector('.bd-gros-plan')) { t.classList.add('a-gros-plan'); t.insertAdjacentHTML('afterbegin', '<video class="bd-gros-plan" src="./ui/videos/gros-plan-german_suplex.mp4" muted playsinline autoplay></video>'); t.querySelector('video').playbackRate = 0.8; } return true; })) {
      await p.waitForTimeout(2300); await p.screenshot({ path: `${D}/combat-bam.png` }); bam = true;
    }
    await p.evaluate((i) => { const b = window.__bd(); const ph = b.phase(); if (ph === 'choix' || ph === 'action') { const c = b.choix(); const pris = (i % 3 === 2 ? c.find((x) => x.famille === 'feinte') : c.find((x) => x.famille === 'attaque')) ?? c.find((x) => x.famille !== 'secours') ?? c[0]; if (pris.famille !== 'secours') b.glisser(pris.famille); b.jouer(pris.cle); } else b.suite(); }, i);
    await p.waitForTimeout(500);
  }
  console.log('combat', choix, bam); await ctx.close();
}

// 3. Un booster d'essai, tirage truqué vers le haut : le dos, la lueur (film de fête) et la face d'une légendaire.
{
  const [p, ctx] = await ouvrir('carte-equipe', () => {
    const vrai = Math.random; let n = 0;
    const t = setInterval(() => { const b = window.__booster; if (b && !window.__truque) { window.__truque = 1; window.__booster = () => { Math.random = () => (n++ % 2 ? 0.0001 : 0.9999); try { b(); } finally { Math.random = vrai; } }; clearInterval(t); } }, 50);
  });
  await p.waitForSelector('.revelation', { timeout: 120000 });
  let vu = false;
  for (let i = 0; i < 40 && !vu; i++) {
    const etat = await p.evaluate(() => { const r = document.querySelector('.revelation'); if (!r) return 'fini'; return (r.querySelector('.rev-carte')?.className ?? '') + (r.querySelector('.rev-film') ? ' film' : ''); });
    if (/r-legendaire.*rv-phase-0/.test(etat)) { await p.waitForTimeout(700); await p.screenshot({ path: `${D}/booster-dos.png` }); }
    if (/ film$/.test(etat)) { vu = true; break; }
    await p.mouse.click(195, 500); await p.waitForTimeout(900);
  }
  if (vu) { await p.waitForTimeout(800); await p.screenshot({ path: `${D}/booster-lueur.png` }); await p.mouse.click(195, 500); await p.waitForTimeout(1500); await p.screenshot({ path: `${D}/booster-face.png` }); }
  console.log('booster', vu); await ctx.close();
}
console.log('erreurs', erreurs.slice(0, 5));
await nav.close();
