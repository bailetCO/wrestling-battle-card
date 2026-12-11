// Essai automatique du combat au chrono à deux, en ligne (Corentin, 11/12/2026) : deux navigateurs séparés (deux
// joueurs), l'un crée la salle chrono dans « Combat entre amis », l'autre tape son code ; ils combattent jusqu'à
// l'écran de fin. Le robot porte lui-même les messages de l'un à l'autre (aucun relais, aucun réseau) : même règle
// d'or que essai.mjs, rien ne sort. RETARD=300 (millisecondes) et PERTE=0.2 (un message sur cinq) abîment le fil.
//   1. node outils/apercu-jeu/construire.mjs
//   2. python3 -m http.server 5288 -d outils/apercu-jeu/dist &
//   3. node outils/apercu-jeu/essai-ligne.mjs        (photos dans /tmp/essais-monde/, ou PHOTOS=...)
//   QUITTE=1 : l'invité quitte au milieu du combat (l'hôte doit gagner par abandon).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const ADRESSE = process.env.APERCU ?? 'http://localhost:5288/';
const PHOTOS = process.env.PHOTOS ?? '/tmp/essais-monde';
mkdirSync(PHOTOS, { recursive: true });

const navigateur = await chromium.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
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
  // Le fil d'essai : ce que ce joueur envoie est remis à l'autre par le robot (avec retard et pertes si demandés).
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
  await p.waitForFunction(() => !!window.__amis, null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.__amis()); // « Combat entre amis », sans traverser le hall ni le monde
  await p.waitForSelector('main.amis form.rejoindre', { timeout: 20000 });
  await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('.voile, .hall').forEach((v) => v.remove())); // le tutoriel court de l'écran, et le hall d'accueil resté par-dessus
  return p;
};
const photo = (p, nom) => p.screenshot({ path: `${PHOTOS}/${nom}.png` });
const hote = await ouvrir('hote', 'invite'), invite = await ouvrir('invite', 'hote');

// L'hôte crée la salle : son code s'affiche sur le tapis.
if (!(await hote.$('[data-creer-tapis]'))) defauts.push('le bouton « Créer une salle chrono » manque');
await hote.tap('[data-creer-tapis]');
await hote.waitForSelector('main.combat-tapis', { timeout: 20000 });
await hote.waitForFunction(() => /Salle [A-Z]{5}/.test(document.querySelector('.tapis-message')?.textContent ?? ''), null, { timeout: 60000 });
const code = (await hote.$eval('.tapis-message', (e) => e.textContent)).match(/Salle ([A-Z]{5})/)[1];
await photo(hote, 'ligne-1-hote-attend');

// L'invité tape le code.
await invite.fill('#code', code);
await invite.tap('form.rejoindre button');
await invite.waitForSelector('main.combat-tapis', { timeout: 20000 });
for (const p of [hote, invite]) await p.waitForFunction(() => window.__tapis?.()?.pret(), null, { timeout: 90000 });
await photo(hote, 'ligne-2-hote-depart'); await photo(invite, 'ligne-2-invite-depart');
const noms = [await hote.$eval('[data-nom-adverse]', (e) => e.textContent), await invite.$eval('[data-nom-adverse]', (e) => e.textContent)];

// Chacun avance vers l'autre (toujours à droite sur son écran) et joue la première touche permise.
const jouer = (p) => p.evaluate(() => {
  const t = window.__tapis?.();
  if (!t) return null;
  t.aller({ x: 1, z: 0 });
  const libres = t.choix().filter((c) => c.refus === null && c.cle !== 'fuite');
  if (libres.length) t.jouer(libres[Math.floor(Math.random() * libres.length)].cle);
  const e = t.etat();
  return { termine: e.combat.termine, periode: e.combat.periode, x: e.pos.map((q) => Math.round(q.x * 10) / 10), scores: e.combat.joueurs.map((j) => j.score) };
});
let vu = null, photoCombat = false, photoAlerte = false;
const debut = Date.now();
for (;;) {
  const a = await jouer(hote);
  // La technique de l'hôte part : photo du « ! » chez l'invité, avant qu'il réponde.
  if (!photoAlerte && (await invite.evaluate(() => { const e = window.__tapis?.()?.etat(); return !!e?.echange && e.echange.attaquant === 0 && !!document.querySelector('.tapis-etiquette .t-bang'); }))) { photoAlerte = true; await photo(invite, 'ligne-3b-invite-alerte'); }
  const b = await jouer(invite);
  if (a && b) vu = { hote: a, invite: b };
  if (a && b && !photoCombat && Date.now() - debut > 6000) { photoCombat = true; await photo(hote, 'ligne-3-hote-combat'); await photo(invite, 'ligne-3-invite-combat'); }
  if (process.env.QUITTE && Date.now() - debut > 8000 && (await invite.$('.tapis-quitter'))) { await invite.tap('.tapis-quitter'); break; }
  if (!a || !b || (await hote.$('main.amis'))) break;
  if (Date.now() - debut > 400000) { defauts.push('le combat ne finit pas'); break; }
  await hote.waitForTimeout(120);
}
if (!photoAlerte && !process.env.QUITTE) defauts.push('le « ! » au-dessus de l\'adversaire n\'a jamais été vu chez l\'invité');
for (const [p, nom] of [[hote, 'hôte'], [invite, 'invité']]) {
  try { await p.waitForSelector('main.amis h1', { timeout: 30000 }); } catch { defauts.push(`${nom} : pas d'écran de fin`); }
}
await photo(hote, 'ligne-4-hote-fin'); await photo(invite, 'ligne-4-invite-fin');
const fin = async (p) => ({ titre: await p.$eval('main.amis h1', (e) => e.textContent).catch(() => null), texte: await p.$$eval('main.amis .bloc p', (l) => l.slice(0, 2).map((e) => e.textContent)).catch(() => []) });
const fins = { hote: await fin(hote), invite: await fin(invite) };
// « Retour » ramène à « Combat entre amis » (et le monde ouvert n'est plus mis de côté).
if (!process.env.QUITTE) {
  await hote.evaluate(() => document.querySelector('main.amis [data-retour]')?.click());
  try { await hote.waitForSelector('main.amis form.rejoindre', { timeout: 15000 }); } catch { defauts.push('hôte : « Retour » ne ramène pas à Combat entre amis'); }
  await hote.waitForTimeout(800);
  await photo(hote, 'ligne-5-hote-retour');
}
const titres = [fins.hote.titre, fins.invite.titre].sort().join(' / ');
// L'invité qui quitte revient à « Combat entre amis » ; sinon, un gagnant et un perdant.
if (process.env.QUITTE ? fins.invite.titre !== 'Combat entre amis' : titres !== 'Défaite / Victoire !') defauts.push(`un gagnant et un perdant attendus, vu : ${titres}`);
if (process.env.QUITTE && fins.hote.titre !== 'Victoire !') defauts.push('l\'invité a quitté : l\'hôte devait gagner');
console.log(JSON.stringify({ code, noms, dureeS: Math.round((Date.now() - debut) / 1000), dernierEtat: vu, fins, defauts, erreurs, sorties }, null, 1));
await navigateur.close();
process.exit(defauts.length || erreurs.length || sorties.length ? 1 : 0);
