// Essai automatique du duel éclair à deux, en ligne (Cercle de Poussière ; 17/12/2026) : deux navigateurs séparés (deux joueurs).
// L'un crée la salle, l'autre tape son code ; deux petits robots touchent les zones à l'écran (comme un doigt) jusqu'à la fin, puis
// les deux demandent la revanche. Le robot porte lui-même les messages de l'un à l'autre (aucun relais, aucun réseau) : même règle
// d'or que essai.mjs, rien ne sort. RETARD=150 (millisecondes) et PERTE=0.1 abîment le fil.
//   1. node outils/apercu-jeu/construire.mjs
//   2. python3 -m http.server 5288 -d outils/apercu-jeu/dist &
//   3. node outils/apercu-jeu/essai-duel.mjs        (photos dans /tmp/essais-monde/, ou PHOTOS=...)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const ADRESSE = process.env.APERCU ?? 'http://localhost:5288/';
const PHOTOS = process.env.PHOTOS ?? '/tmp/essais-monde';
mkdirSync(PHOTOS, { recursive: true });
const navigateur = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'],
});
const sorties = [], erreurs = [], defauts = [];
const RETARD = Number(process.env.RETARD ?? 0), PERTE = Number(process.env.PERTE ?? 0);
const pages = {};
const ouvrir = async (nom, vers) => {
  const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(ADRESSE)) return r.continue();
    sorties.push(r.request().method() + ' ' + u.slice(0, 100));
    return r.abort();
  });
  await ctx.addInitScript(() => { window.__robot = true; });
  await ctx.exposeFunction('__filEnvoyer', (texte) => {
    if (Math.random() < PERTE) return;
    setTimeout(() => pages[vers]?.evaluate((t) => window.__filRecu?.(t), texte).catch(() => undefined), RETARD * (0.5 + Math.random()));
  });
  const p = await ctx.newPage();
  pages[nom] = p;
  p.on('pageerror', (e) => erreurs.push(`${nom} : ${String(e).slice(0, 200)}`));
  p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) erreurs.push(`${nom} console : ${m.text().slice(0, 200)}`); });
  p.on('dialog', (d) => d.accept());
  await p.goto(ADRESSE);
  await p.waitForFunction(() => !!window.__duelEclair, null, { timeout: 90000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('.voile, .hall').forEach((v) => v.remove()); window.__duelEclair(); });
  await p.waitForFunction(() => document.querySelector('main.cp')?.dataset.etape === 'accueil', null, { timeout: 90000 });
  return p;
};
const photo = (p, nom) => p.screenshot({ path: `${PHOTOS}/${nom}.png` });
const etape = (p) => p.evaluate(() => document.querySelector('main.cp')?.dataset.etape);
const hote = await ouvrir('hote', 'invite'), invite = await ouvrir('invite', 'hote');
await photo(hote, 'duel-1-accueil');

// L'hôte crée la salle ; l'invité tape le code.
await hote.tap('[data-cp="lancer"]');
await hote.waitForFunction(() => /^[A-Z]{5}$/.test(document.querySelector('.cp-code')?.textContent ?? ''), null, { timeout: 20000 });
const code = await hote.$eval('.cp-code', (e) => e.textContent);
await photo(hote, 'duel-2-salle');
await invite.tap('[data-cp="second"]');
await invite.fill('.cp-saisie', code.toLowerCase());
await photo(invite, 'duel-3-code');
await invite.tap('[data-cp="lancer"]');
for (const p of [hote, invite]) await p.waitForFunction(() => document.querySelector('main.cp')?.dataset.etape === 'garde', null, { timeout: 60000 });
await photo(invite, 'duel-4-invite-garde');

// Le robot de chaque téléphone : il touche sa zone au bon moment, et valide ses zones de défense (par l'écran, comme un doigt).
const jouer = (p) => p.evaluate(() => {
  const s = window.__duelSalle?.(); if (!s?.vu) return null;
  const e = s.vu, et = document.querySelector('main.cp').dataset.etape, NOM = { tete: 'Tête', bras: 'Bras', taille: 'Taille', jambes: 'Jambes', pression: 'Pousse !', pivot: 'Pivote !' };
  const tape = (c) => document.querySelectorAll('.cp-zone').forEach((b) => { if (b.getAttribute('aria-label') === NOM[c] && !b.hidden) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  if (et === 'garde' && e.ouverture && e.ouverture.age > e.ouverture.duree * (0.62 + Math.random() * 0.12)) tape(e.ouverture.cible);
  if (et === 'defense' && e.defense && e.echange?.qui === 1 && e.defense.age > 0.3) tape(e.defense.cibles[e.defense.rang]);
  return { et, phase: e.phase, score: e.score.points, n: e.echanges.length, fin: s.phase };
});
let photos = 0, vues = new Set(), dernier = null;
for (let i = 0; i < 900; i++) {
  const [a, b] = [await jouer(hote), await jouer(invite)];
  dernier = [a, b];
  if (a) vues.add(a.et); if (b) vues.add(b.et);
  if (photos < 3 && b && ['attaque', 'defense', 'prise'].includes(b.et) && !vues.has(`photo-${b.et}`)) { vues.add(`photo-${b.et}`); await photo(invite, `duel-5-invite-${b.et}`); photos++; }
  if ((await etape(hote)) === 'fin' && (await etape(invite)) === 'fin') break;
  await hote.waitForTimeout(80);
}
await photo(hote, 'duel-6-hote-fin'); await photo(invite, 'duel-6-invite-fin');
const scores = await Promise.all([hote, invite].map((p) => p.evaluate(() => window.__duelSalle()?.vu?.score.points)));
if ((await etape(hote)) !== 'fin' || (await etape(invite)) !== 'fin') defauts.push(`le duel ne s'est pas terminé (${JSON.stringify(dernier)})`);
else if (scores[0][0] !== scores[1][1] || scores[0][1] !== scores[1][0]) defauts.push(`scores différents : ${JSON.stringify(scores)}`);
for (const x of ['attaque', 'defense', 'prise']) if (!vues.has(x)) defauts.push(`étape jamais vue : ${x}`);

// La revanche : les deux la demandent, un nouveau duel commence.
await hote.tap('[data-cp="lancer"]'); await invite.tap('[data-cp="lancer"]');
for (const p of [hote, invite]) await p.waitForFunction(() => window.__duelSalle?.()?.partie === 2 && document.querySelector('main.cp')?.dataset.etape === 'garde', null, { timeout: 30000 }).catch(() => defauts.push('la revanche ne part pas'));
await photo(hote, 'duel-7-revanche');

console.log(JSON.stringify({ code, scores, vues: [...vues].filter((v) => !v.startsWith('photo')), sorties: sorties.slice(0, 5), erreurs: erreurs.slice(0, 8), defauts }, null, 1));
await navigateur.close();
process.exit(defauts.length || erreurs.length || sorties.length ? 1 : 0);
