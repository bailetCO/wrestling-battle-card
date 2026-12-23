// Photos de chaque écran du jeu, en taille téléphone, pour vérifier l'affichage
// sans tester à la main. Utilisé par la skill /captures.
//
// Usage : npm run captures [-- dossier]   (par défaut : .captures/, non enregistré dans le projet)
// Le jeu doit être construit avant (npm run build). Le programme sert dist/ lui-même.
//
// En plus des photos, il signale les problèmes d'affichage visibles par la machine :
// page plus large que l'écran (défilement de côté), éléments qui dépassent du bord,
// erreurs dans la console du navigateur.

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

// Playwright n'est pas dans les dépendances du dépôt : PLAYWRIGHT=<chemin d'un package.json qui l'a> pour le prendre ailleurs
// (sur le Mac : /Users/coco/Projects/wbc-lot1/package.json, comme outils/mesure-f2/mesurer.mjs).
const require = createRequire(process.env.PLAYWRIGHT ?? import.meta.url);
const { chromium, devices } = require('playwright');

const DOSSIER = resolve(process.argv[2] ?? '.captures');
const DIST = resolve('dist');

// Les écrans photographiés, dans l'ordre (adresse après le #).
const ECRANS = [
  ['menu', ''], ['combat-menu', '#combat'], ['carriere', '#arene'], ['entrainement', '#rapide'],
  ['collection', '#collection'], ['fusion', '#fusion'], ['tournois', '#tournois'], ['club', '#club'],
  ['social', '#social'], ['histoire', '#histoire'], ['saison', '#saison'], ['quetes', '#quetes'],
  ['recompenses', '#recompenses'], ['regles', '#regles'], ['tutoriel', '#tutoriel'], ['amis', '#amis'],
  ['boutique', '#boutique'], ['personnage', '#personnage'], ['clan', '#clan'], ['pass', '#pass'], ['classement', '#classement'], ['createurs', '#challenges'],
];

// Petit serveur pour le jeu construit : la page et ses images (public/ copié dans dist/).
const TYPES = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', json: 'application/json', js: 'text/javascript', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
async function servir() {
  const html = await readFile(join(DIST, 'index.html')).catch(() => null);
  if (!html) throw new Error('dist/index.html introuvable : lance d\'abord « npm run build ».');
  const serveur = createServer(async (req, res) => {
    const chemin = decodeURIComponent((req.url ?? '/').split(/[?#]/)[0]);
    const fichier = chemin === '/' ? null : resolve(DIST, `.${chemin}`);
    if (fichier && fichier.startsWith(DIST)) {
      const contenu = await readFile(fichier).catch(() => null);
      if (contenu) { res.writeHead(200, { 'content-type': TYPES[fichier.split('.').pop()] ?? 'application/octet-stream' }); return res.end(contenu); }
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html);
  });
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  return { serveur, adresse: `http://127.0.0.1:${serveur.address().port}/` };
}

// Ce que la machine peut voir comme défaut d'affichage sur l'écran affiché.
async function defauts(page) {
  return page.evaluate(() => {
    const l = document.documentElement.clientWidth;
    const res = [];
    if (document.documentElement.scrollWidth > l + 1) res.push(`la page est plus large que l'écran (${document.documentElement.scrollWidth} px pour ${l} px)`);
    const dansDefile = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true; } return false; };
    let n = 0;
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (!r.width || getComputedStyle(e).position === 'fixed') continue;
      if ((r.right > l + 1 || r.left < -1) && !dansDefile(e)) {
        if (n++ < 5) res.push(`dépasse du bord : <${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? ` class="${e.className}"` : ''}> « ${(e.textContent ?? '').trim().slice(0, 40)} »`);
      }
    }
    if (n > 5) res.push(`… et ${n - 5} autres éléments qui dépassent`);
    // Boutons des fenêtres et des scènes recouverts par autre chose (29/11/2026 : la barre d'onglets
    // cachait « Suite » dans la première scène de dialogue, et le joueur restait bloqué).
    for (const bt of document.querySelectorAll('[role=dialog] button, .voile button, .scene-dialogue button')) {
      const r = bt.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
      const dessus = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 1));
      if (dessus && !bt.contains(dessus)) res.push(`bouton caché : « ${(bt.textContent ?? '').trim().slice(0, 30)} » est recouvert par <${dessus.tagName.toLowerCase()} class="${dessus.className}">`);
    }
    return res;
  });
}

const { serveur, adresse } = await servir();
await rm(DOSSIER, { recursive: true, force: true });
await mkdir(DOSSIER, { recursive: true });
const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({ ...devices['iPhone 13'] });
const page = await contexte.newPage();
// Bêta fermée : le photographe a déjà son invitation (le code n'est pas écrit dans le dépôt public).
await page.addInitScript(() => { localStorage.setItem('wbc-invitation', '1'); localStorage.setItem('wbc-stats', JSON.stringify({ choix: 'non', age15: false })); });
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });

const rapport = [];
let num = 0;
async function photo(nom) {
  // Écran de chargement (ouverture du jeu, avant un combat) : attendre qu'il s'efface, sauf pour la
  // toute première photo (l'accueil, où on veut justement le voir).
  if (num > 0) await page.waitForSelector('#chargement', { state: 'detached', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(400); // laisser finir les animations
  const fichier = `${String(++num).padStart(2, '0')}-${nom}.png`;
  await page.screenshot({ path: join(DOSSIER, fichier), fullPage: true });
  const d = [...await defauts(page), ...erreurs.splice(0).map((e) => `erreur : ${e}`)];
  rapport.push({ fichier, d });
}
// Ferme une scène de dialogue ou une fenêtre qui s'ouvrirait toute seule.
async function fermerFenetres() {
  // Avant de fermer : un bouton de fenêtre ou de scène recouvert est un défaut (le joueur serait bloqué).
  for (const d of await defauts(page)) if (d.startsWith('bouton caché')) erreurs.push(d);
  for (let i = 0; i < 30; i++) {
    const b = page.locator('[role=dialog] button[data-suite], [role=dialog] button, .fenetre button, dialog[open] button').first();
    if (!(await b.isVisible().catch(() => false))) return;
    await b.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
}

// 1. Accueil, puis entrée dans le jeu avec un pseudo de test.
await page.goto(adresse);
await photo('accueil');
// Écran « Nouveau joueur / J'ai déjà un compte » (0.28) : entrer comme nouveau joueur.
if (await page.$('[data-nouveau]')) { await page.click('[data-nouveau]'); await page.waitForTimeout(400); }
await page.fill('#pseudo', 'Photographe');
await page.click('form.form-pseudo button[type=submit]');
await page.waitForTimeout(600);
// Nouveau joueur (06/12/2026) : Darius demande du renfort (scène), période guidée, puis création du lutteur.
if (await page.$('.scene-dialogue')) {
  await photo('premier-renfort');
  await page.click('.scene-dialogue [data-passer]');
  await page.waitForTimeout(500);
  await photo('premier-combat');
  await page.click('[data-quitter]'); // quitter le combat guidé : création du lutteur
  await page.waitForTimeout(400);
}
// Carte Personnage (29/11/2026) : création avec Darius (illustration, nation ; actions données d'office
// depuis le 06/12/2026), photo de chaque étape.
if (await page.$('[data-etape=illustration]')) {
  await photo('perso-darius');
  await page.click('[data-etape=illustration]'); await page.click('[data-source]'); await photo('perso-illustration');
  await page.click('[data-etape=nation]'); await page.click('[data-nation]'); await photo('perso-nation');
  await page.click('[data-etape=fin]'); await photo('perso-apercu');
  await page.click('[data-creer]'); await photo('perso-cree');
  await page.evaluate(() => { location.hash = '#menu'; });
}
await fermerFenetres();

// 2. Chaque écran.
for (const [nom, h] of ECRANS) {
  await page.evaluate((x) => { location.hash = x || '#menu'; }, h);
  await page.waitForTimeout(200);
  await photo(nom);
  await fermerFenetres();
}

// 3. Un combat d'entraînement : début, puis après quelques tours.
await page.evaluate(() => { location.hash = '#rapide'; });
await page.waitForTimeout(300);
// Depuis la 0.64.0 : « Combattre » lance le combat (30 s pour choisir sa carte), puis « Lutter avec… ».
if (await page.$('[data-combattre]')) { await page.click('[data-combattre]'); await page.waitForTimeout(300); }
// Depuis la carte Personnage (06/12/2026), « Combattre avec <coach> » lance directement le combat : pas de
// « Lutter avec… » à toucher. On attend alors les boutons d'action.
await page.waitForSelector('#chargement', { state: 'detached', timeout: 15000 }).catch(() => {});
const lutter = page.locator('button.cl-choisir').first();
const dejaEnCombat = async () => page.locator('button[data-action]').first().isVisible().catch(() => false);
if (await lutter.isVisible().catch(() => false) || await dejaEnCombat()) {
  if (await lutter.isVisible().catch(() => false)) await lutter.click({ timeout: 5000 });
  await page.waitForSelector('#chargement', { state: 'detached', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  await fermerFenetres();
  await photo('combat-debut');
  // Un tour joué : on voit le résultat du tour pendant le combat.
  const jouer = async () => {
    const action = page.locator('button[data-action]:not([disabled])').first();
    if (!(await action.isVisible().catch(() => false))) return false;
    await action.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(600);
    await fermerFenetres();
    return true;
  };
  if (await jouer()) await photo('combat-apres-un-tour');
  for (let t = 0; t < 40 && await jouer(); t++);
  await photo('fin-de-combat');
  // Puis l'écran des résultats (on touche l'écran de l'arbitre).
  const arbitre = page.locator('[data-passer-arbitre]');
  if (await arbitre.isVisible().catch(() => false)) {
    await arbitre.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(700);
    await fermerFenetres();
    await photo('resultats-du-combat');
  }
} else rapport.push({ fichier: '(combat)', d: ['aucun bouton « Lutter avec… » ni combat lancé'] });

await navigateur.close();
serveur.close();

// Rapport en français.
console.log(`Photos dans : ${DOSSIER}\n`);
let problemes = 0;
for (const { fichier, d } of rapport) {
  console.log(`${d.length ? '⚠️ ' : '✅'} ${fichier}`);
  for (const x of d) { console.log(`     - ${x}`); problemes++; }
}
console.log(`\n${rapport.length} photos, ${problemes} problème(s) repéré(s) automatiquement.`);
