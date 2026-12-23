// Photos de chaque écran du jeu, en taille téléphone, pour vérifier l'affichage
// sans tester à la main. Utilisé par la skill /captures.
//
// Usage : npm run captures [-- dossier]   (par défaut : .captures/, non enregistré dans le projet)
// Le jeu doit être construit avant (npm run build). Le programme sert dist/ lui-même.
//
// En plus des photos, il signale les problèmes d'affichage visibles par la machine :
// page plus large que l'écran (défilement de côté), éléments qui dépassent du bord,
// erreurs dans la console du navigateur, et deux écrans qui donnent la même photo (l'un des deux ne s'est pas ouvert).
//
// Téléphone couché (844 × 390) : le jeu se joue ainsi ; debout, il se tourne d'un quart de tour et les photos sont de côté.
// Rien ne sort du Mac : les adresses extérieures (Firebase : comptes, réglages) sont coupées, le jeu se croit hors ligne.

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';

// Playwright n'est pas dans les dépendances du dépôt : PLAYWRIGHT=<chemin d'un package.json qui l'a> pour le prendre ailleurs
// (sur le Mac : /Users/coco/Projects/wbc-lot1/package.json, comme outils/mesure-f2/mesurer.mjs).
const require = createRequire(process.env.PLAYWRIGHT ?? import.meta.url);
const { chromium, devices } = require('playwright');

const DOSSIER = resolve(process.argv[2] ?? '.captures');
const DIST = resolve('dist');

// Les écrans photographiés, dans l'ordre (adresse après le #).
const ECRANS = [
  ['menu', '#accueil'], ['aventure', '#aventure'], ['combat-menu', '#combat'], ['carriere', '#arene'], ['entrainement', '#rapide'],
  ['collection', '#collection'], ['fusion', '#fusion'], ['tournois', '#tournois'], ['club', '#club'],
  ['social', '#social'], ['histoire', '#histoire'], ['saison', '#saison'], ['quetes', '#quetes'],
  ['recompenses', '#recompenses'], ['regles', '#regles'], ['tutoriel', '#tutoriel'], ['amis', '#amis'],
  ['boutique', '#boutique'], ['personnage', '#personnage'], ['clan', '#clan'], ['pass', '#pass'], ['classement', '#classement'], ['createurs', '#challenges'],
  ['en-ligne', '#enligne'], ['tapis-libre', '#tapis'], ['luttes-du-monde', '#luttes'], ['reglages', '#reglages'],
  ['profil', '#profil'], ['support', '#support'], ['championnat', '#championnat'], ['tournoi-noel', '#tournoi-noel'], ['legal', '#legal'],
];
// Le nouvel accueil en essai (lot A) : photographié à part, son option allumée sur l'appareil du photographe seulement.
const NOUVEL_ACCUEIL = [
  ['nouvel-accueil', '#accueil'], ['nouvel-accueil-entrainement', '#rubrique-entrainement'], ['nouvel-accueil-competition', '#rubrique-competition'],
  ['nouvel-accueil-cartes', '#rubrique-cartes'], ['nouvel-accueil-profil', '#rubrique-profil'],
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
    // Pas un défaut : ce qui est dans une bande qu'on fait glisser du doigt, ou rogné par un cadre lui-même entier à l'écran
    // (une illustration dans sa carte), ou un décor. Le cadre de l'écran entier (main) ne compte pas : ce qu'il rogne est perdu.
    const permis = (e) => {
      if (e.closest('[aria-hidden=true]')) return true;
      for (let p = e.parentElement; p && !p.matches('main, #app, body'); p = p.parentElement) {
        const o = getComputedStyle(p).overflowX, b = p.getBoundingClientRect();
        if ((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth + 1) return true;
        if (o !== 'visible' && b.left >= -1 && b.right <= l + 1) return true;
      }
      return false;
    };
    let n = 0;
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (!r.width || getComputedStyle(e).position === 'fixed') continue;
      if ((r.right > l + 1 || r.left < -1) && !permis(e)) {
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
const contexte = await navigateur.newContext({ ...devices['iPhone 13'], viewport: { width: 844, height: 390 } });
// Sans cette coupure, chaque passage demandait un compte anonyme au vrai serveur (vu le 23/12/2026).
await contexte.route((u) => /^https?:$/.test(u.protocol) && !u.href.startsWith(adresse), (route) => route.abort());
const page = await contexte.newPage();
// Bêta fermée : le photographe a déjà son invitation (le code n'est pas écrit dans le dépôt public).
await page.addInitScript(() => { localStorage.setItem('wbc-invitation', '1'); localStorage.setItem('wbc-stats', JSON.stringify({ choix: 'non', age15: false })); });
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
// Les adresses extérieures coupées exprès (ERR_FAILED) ne sont pas des défauts du jeu.
page.on('console', (m) => { if (m.type() === 'error' && !(m.text().includes('net::ERR_FAILED') && !m.location().url.startsWith(adresse))) erreurs.push(m.text()); });

const rapport = [];
let num = 0;
const dejaVues = new Map(); // empreinte de la photo → son nom
async function photo(nom) {
  // Écran de chargement (ouverture du jeu, avant un combat) : attendre qu'il s'efface, sauf pour la
  // toute première photo (l'accueil, où on veut justement le voir).
  if (num > 0) await page.waitForSelector('#chargement', { state: 'detached', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(400); // laisser finir les animations
  const fichier = `${String(++num).padStart(2, '0')}-${nom}.png`;
  const image = await page.screenshot({ path: join(DOSSIER, fichier) });
  const d = [...await defauts(page), ...erreurs.splice(0).map((e) => `erreur : ${e}`)];
  const empreinte = createHash('md5').update(image).digest('hex');
  if (dejaVues.has(empreinte)) d.push(`même photo que ${dejaVues.get(empreinte)} : cet écran ne s'est pas ouvert ?`);
  else dejaVues.set(empreinte, fichier);
  rapport.push({ fichier, d });
}
// Les écrans défilent à l'intérieur de leur cadre : une seconde photo montre le bas du plus grand cadre qui défile.
async function photoDuBas(nom) {
  const reste = await page.evaluate(() => {
    const cadres = [document.scrollingElement, ...document.querySelectorAll('#app *')]
      .filter((e) => e.scrollHeight > e.clientHeight + 80 && e.clientHeight > 150 && (e === document.scrollingElement || /auto|scroll/.test(getComputedStyle(e).overflowY)))
      .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
    const c = cadres[0];
    if (!c) return null; // rien ne défile
    c.scrollTop = c.scrollHeight;
    return c.scrollHeight - 2 * c.clientHeight; // ce qui reste caché entre les deux photos
  });
  if (reste === null) return;
  await photo(`${nom}-bas`);
  if (reste > 20) rapport.at(-1).note = `${Math.round(reste)} px entre le haut et le bas, non photographiés`;
}
// Ferme une scène de dialogue ou une fenêtre qui s'ouvrirait toute seule ; vrai s'il y en avait une.
const FENETRES = '[role=dialog], .fenetre, dialog[open], .scene-dialogue';
async function fermerFenetres() {
  // Avant de fermer : un bouton de fenêtre ou de scène recouvert est un défaut (le joueur serait bloqué).
  for (const d of await defauts(page)) if (d.startsWith('bouton caché')) erreurs.push(d);
  for (let i = 0; i < 30; i++) {
    // « Fermer » ou « Passer » d'abord : le premier bouton d'un tutoriel mène à « Lancer la partie d'essai » (un vrai combat).
    let b = page.locator(`:is(${FENETRES}) :is([data-fermer], [data-passer])`).first();
    if (!(await b.isVisible().catch(() => false))) b = page.locator(`:is(${FENETRES}) button`).first();
    if (!(await b.isVisible().catch(() => false))) return i > 0;
    await b.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
  erreurs.push('une fenêtre reste ouverte : impossible de la fermer');
  return true;
}
// Un écran : sa photo ; si une fenêtre le cachait, une seconde sans elle ; puis le bas de la page.
async function photographier(nom, adresseEcran) {
  await page.evaluate((x) => { location.hash = x; }, adresseEcran);
  await page.waitForTimeout(200);
  await photo(nom);
  if (await fermerFenetres()) await photo(`${nom}-sans-fenetre`);
  await photoDuBas(nom);
}

let arret = null;
try {
// 1. Accueil, puis entrée dans le jeu avec un pseudo de test.
await page.goto(adresse);
await photo('accueil');
// Écran « Nouveau joueur / J'ai déjà un compte » (0.28) : entrer comme nouveau joueur.
if (await page.$('[data-nouveau]')) { await page.click('[data-nouveau]'); await page.waitForTimeout(400); }
await page.fill('#pseudo', 'Photographe');
await page.click('form.form-pseudo button[type=submit]');
await page.waitForTimeout(600);
await photo('premier-lancement'); // « Tu connais la lutte ? » (17/12/2026) ; on passe sans répondre
// Carte Personnage : créée avec Darius à la première ouverture d'un écran de cartes (17/12/2026). Sans elle, tous ces
// écrans montrent « Créer mon lutteur » : si la création échoue, on s'arrête là au lieu de photographier 20 fois la même page.
await page.evaluate(() => { location.hash = '#rapide'; });
await page.waitForSelector('[data-etape=illustration]', { timeout: 10000 });
await photo('perso-darius');
await page.click('[data-etape=illustration]'); await page.click('[data-source]'); await photo('perso-illustration');
await page.click('[data-etape=nation]'); await page.click('[data-nation]'); await photo('perso-nation');
await page.click('[data-etape=fin]'); await photo('perso-apercu');
await page.click('[data-creer]');
await page.waitForSelector('[data-creer]', { state: 'detached', timeout: 5000 }).catch(async () => {
  const message = await page.locator('.erreur').first().textContent({ timeout: 500 }).catch(() => '');
  throw new Error(`le lutteur n'est pas créé (${message?.trim() || 'sans message'})`);
});
await photo('perso-cree');
await page.evaluate(() => { location.hash = '#accueil'; });
await page.waitForTimeout(400);
await fermerFenetres();

// 2. Chaque écran.
for (const [nom, h] of ECRANS) await photographier(nom, h);
await page.evaluate(() => { localStorage.setItem('wbc-accueil-nouveau', '1'); });
for (const [nom, h] of NOUVEL_ACCUEIL) await photographier(nom, h);
await page.evaluate(() => { localStorage.removeItem('wbc-accueil-nouveau'); });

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
  else rapport.push({ fichier: '(combat-apres-un-tour)', d: ['aucune action jouable au premier tour'] });
  for (let t = 0; t < 40 && await jouer(); t++);
  await photo('fin-de-combat');
  // Puis l'écran des résultats : on touche l'écran de l'arbitre, qui passe aussi tout seul au bout de 2,6 s.
  await page.locator('[data-passer-arbitre]').click({ timeout: 1000 }).catch(() => {});
  await page.waitForSelector('[data-passer-arbitre]', { state: 'detached', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(700);
  await fermerFenetres();
  await photo('resultats-du-combat');
  if (await dejaEnCombat()) rapport.push({ fichier: '(fin du combat)', d: ['le combat n\'est pas fini après 40 tours'] });
} else rapport.push({ fichier: '(combat)', d: ['aucun bouton « Lutter avec… » ni combat lancé'] });
} catch (e) { arret = e; }

await navigateur.close();
serveur.close();

// Rapport en français.
console.log(`Photos dans : ${DOSSIER}\n`);
let problemes = 0;
for (const { fichier, d, note } of rapport) {
  console.log(`${d.length ? '⚠️ ' : '✅'} ${fichier}`);
  for (const x of d) { console.log(`     - ${x}`); problemes++; }
  if (note) console.log(`     · ${note}`);
}
if (arret) {
  console.log(`\n⛔ Arrêt avant la fin : ${arret.message.split('\n')[0]}`);
  for (const e of erreurs) console.log(`     - erreur : ${e}`);
  process.exitCode = 1;
}
console.log(`\n${rapport.length} photos, ${problemes} problème(s) repéré(s) automatiquement.`);
