// Recette du nouvel accueil (lot A, 23/12/2026 ; menu de tous depuis la 0.141.0) sur la version construite, sans fenêtre, en taille téléphone,
// hors ligne (toute requête vers l'extérieur du serveur local est coupée).
// Photos avant / après (menu classique, puis nouveau menu), contrôle des débordements et des touches sur 11 tailles d'écran,
// et parcours de la recette de 03-Recette.md (ce qui se vérifie sur le Mac). Aucun réseau réel : aucune salle n'est créée,
// aucun code n'est envoyé, aucune recherche de classé ne part.
//
// Usage : PLAYWRIGHT=/chemin/vers/un/package.json-avec-playwright node outils/menu-lot-a/recette.mjs <dist> <dossier-photos>
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const require = createRequire(process.env.PLAYWRIGHT ?? import.meta.url);
const { chromium } = require('playwright');
const DIST = resolve(process.argv[2] ?? 'dist');
const SORTIE = resolve(process.argv[3] ?? '.captures-menu');
await mkdir(SORTIE, { recursive: true });

const TYPES = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', json: 'application/json', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', webmanifest: 'application/manifest+json', mp4: 'video/mp4', glb: 'model/gltf-binary' };
const html = await readFile(join(DIST, 'index.html'));
const serveur = createServer(async (req, res) => {
  const chemin = decodeURIComponent((req.url ?? '/').split(/[?#]/)[0]);
  const fichier = chemin === '/' ? null : resolve(DIST, `.${chemin}`);
  if (fichier && fichier.startsWith(DIST)) {
    const contenu = await readFile(fichier).catch(() => null);
    if (contenu) { res.writeHead(200, { 'content-type': TYPES[fichier.split('.').pop()] ?? 'application/octet-stream' }); return res.end(contenu); }
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html);
});
const PORT = Number(process.env.PORT ?? 5371);
await new Promise((ok) => serveur.listen(PORT, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${PORT}/`;

// Un joueur de test : invitation, pseudo « Cocoach », quelques pièces ; rien d'autre (la sauvegarde complète le reste).
const joueur = (nouveau) => {
  localStorage.setItem('wbc-invitation', '1');
  localStorage.setItem('wbc-stats', JSON.stringify({ choix: 'non', age15: false }));
  if (!localStorage.getItem('wbc-collection-v1')) localStorage.setItem('wbc-collection-v1', JSON.stringify({ coach: 'Cocoach', dollars: 120, priseEnMain: 0, scenesVues: ['beta2-annonce'] }));
  // Une seule fois par visite : un choix fait pendant le parcours (Menu classique, Réglages) survit au rechargement.
  if (sessionStorage.getItem('recette')) return;
  sessionStorage.setItem('recette', '1');
  if (nouveau) localStorage.removeItem('wbc-accueil-nouveau'); // comme un joueur qui n'a rien choisi
  else localStorage.setItem('wbc-accueil-nouveau', '0');
};

const navigateur = await chromium.launch();
let etat; // la sauvegarde du joueur de test, avec sa carte Personnage (créée une fois par l'écran du jeu)
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
async function ouvrir({ l = 844, h = 390, dsf = 2, nouveau = true, hash = '#accueil' } = {}) {
  const contexte = await navigateur.newContext({ viewport: { width: l, height: h }, deviceScaleFactor: dsf, isMobile: l < 1000, hasTouch: true, userAgent: UA, ...(etat ? { storageState: etat } : {}) });
  // Hors ligne : rien ne sort du Mac (ni serveur du jeu, ni relais) ; c'est aussi le cas « sans réseau » de 01-Navigation.md.
  await contexte.route((u) => !u.href.startsWith(BASE), (r) => r.abort());
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Firebase|firestore|net::|Failed to load resource|WebSocket|mqtt|ERR_|Access is denied for this document/i.test(m.text())) erreurs.push(m.text()); });
  await page.addInitScript(joueur, nouveau);
  await page.goto(BASE + hash);
  await page.waitForSelector('.pt-menu', { timeout: 20000 });
  await pret(page);
  return { page, contexte, erreurs };
}
// L'ouverture du jeu finie : écran « Studio Cocoach » et chargement retirés, fenêtres d'accueil fermées.
async function pret(page) {
  await page.waitForSelector('#chargement', { state: 'detached', timeout: 20000 }).catch(() => {});
  await page.waitForSelector('#studio', { state: 'detached', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(900);
  await fermerFenetres(page);
}
// Repartir d'une page neuve sur l'adresse `h` (après un mode 3D ou une récompense qui reste à l'écran).
async function recharger(page, h) {
  await page.goto('about:blank');
  await page.goto(BASE + h);
  await page.waitForSelector('.pt-menu', { timeout: 20000 });
  await pret(page);
}
async function fermerFenetres(page) {
  for (let i = 0; i < 12; i++) {
    const b = page.locator('.voile [data-fermer], .fenetre [data-fermer], .fenetre button.fermer-croix, .scene-dialogue [data-passer], [role=dialog] [data-fermer], .revelation button').first();
    if (!(await b.isVisible().catch(() => false))) return;
    await b.click({ timeout: 1500 }).catch(() => {});
    await page.waitForTimeout(200);
  }
}
async function photo(page, nom) { await page.screenshot({ path: join(SORTIE, `${nom}.png`) }); return `${nom}.png`; }

// Les défauts visibles par la machine : défilement de côté, touche trop petite, élément hors de l'écran, texte coupé sans « … ».
async function defauts(page) {
  return page.evaluate(() => {
    const res = [], L = document.documentElement.clientWidth, H = window.innerHeight;
    if (document.documentElement.scrollWidth > L + 1) res.push(`défilement de côté (${document.documentElement.scrollWidth} > ${L})`);
    const menu = document.querySelector('.pt-na');
    if (!menu) return ['nouvel accueil absent'];
    for (const b of menu.querySelectorAll('button, a')) {
      const r = b.getBoundingClientRect();
      if (!r.width) continue;
      const nom = (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30);
      if (Math.min(r.width, r.height) < 43.5) res.push(`touche trop petite : ${nom} (${Math.round(r.width)}×${Math.round(r.height)})`);
      const def = b.closest('[data-na-defile]');
      if (!def && (r.left < -1 || r.top < -1 || r.right > L + 1 || r.bottom > H + 1)) res.push(`hors de l'écran : ${nom}`);
    }
    for (const e of menu.querySelectorAll('h1, b, span, em, small')) {
      const s = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== 'ellipsis' && s.overflow !== 'visible' && e.clientWidth > 0) res.push(`texte coupé : ${e.textContent.trim().slice(0, 30)}`);
    }
    const p = menu.querySelector('.pt-na-plateau, .pt-na-defile');
    if (p) { const r = p.getBoundingClientRect(); if (r.height < 120 && r.width < 120) res.push('zone centrale écrasée'); }
    return res;
  });
}

const rapport = { tailles: [], parcours: [], photos: [], erreurs: [] };

// 0. Le joueur de test crée sa carte Personnage (les écrans de cartes et « Entre amis » la demandent d'abord).
{
  const { page, contexte } = await ouvrir({ nouveau: false });
  await page.evaluate(() => { location.hash = '#collection'; });
  await page.waitForTimeout(800);
  if (await page.$('[data-etape=illustration]')) {
    await page.click('[data-etape=illustration]'); await page.click('[data-source]');
    await page.click('[data-etape=nation]'); await page.click('[data-nation]');
    await page.click('[data-etape=fin]'); await page.click('[data-creer]');
    await page.waitForTimeout(800);
  }
  await fermerFenetres(page);
  etat = await contexte.storageState();
  const perso = await page.evaluate(() => !!JSON.parse(localStorage.getItem('wbc-collection-v1') ?? '{}').personnage);
  rapport.erreurs.push(perso ? 'joueur de test : carte Personnage créée' : 'joueur de test : carte Personnage PAS créée');
  await contexte.close();
}

// 1. Photos avant / après (844 × 390, l'iPhone couché de référence) et en portrait (le menu se couche).
for (const [nom, nouveau] of [['avant', false], ['apres', true]]) {
  const { page, contexte, erreurs } = await ouvrir({ nouveau });
  rapport.photos.push(await photo(page, `${nom}-accueil-844x390`));
  await contexte.close();
  const p2 = await ouvrir({ nouveau, l: 390, h: 844 });
  rapport.photos.push(await photo(p2.page, `${nom}-accueil-portrait-390x844`));
  await p2.contexte.close();
  rapport.erreurs.push(...erreurs.map((e) => `${nom} : ${e}`));
}
// Les quatre rubriques (après), puis les vues pour la vidéo du matin (960 × 540 en double densité = 1920 × 1080).
{
  const { page, contexte } = await ouvrir({ nouveau: true });
  for (const r of ['entrainement', 'competition', 'cartes', 'profil']) {
    await page.evaluate((x) => { location.hash = `#rubrique-${x}`; }, r);
    await page.waitForSelector(`.pt-na-r-${r}`);
    await page.waitForTimeout(400);
    rapport.photos.push(await photo(page, `apres-rubrique-${r}-844x390`));
  }
  await contexte.close();
}
for (const [nom, nouveau, hash] of [['video-1-avant', false, '#accueil'], ['video-2-apres', true, '#accueil'], ['video-3-competition', true, '#rubrique-competition'], ['video-4-cartes', true, '#rubrique-cartes']]) {
  const { page, contexte } = await ouvrir({ nouveau, l: 960, h: 540, dsf: 2, hash });
  if (hash !== '#accueil') { await page.evaluate((x) => { location.hash = x; }, hash); await page.waitForTimeout(500); }
  rapport.photos.push(await photo(page, `${nom}-1920x1080`));
  await contexte.close();
}

// 2. Onze tailles (celles du contrôle de la maquette) : accueil et rubrique Profil (la plus longue).
const TAILLES = [[844, 390], [932, 430], [667, 320], [568, 320], [750, 360], [640, 360], [1024, 768], [1280, 720], [1366, 630], [390, 844], [320, 568]];
for (const [l, h] of TAILLES) {
  const { page, contexte, erreurs } = await ouvrir({ l, h });
  const a = await defauts(page);
  await page.evaluate(() => { location.hash = '#rubrique-profil'; });
  await page.waitForSelector('.pt-na-rubrique', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
  const b = await defauts(page);
  if (l === 568 || l === 320) rapport.photos.push(await photo(page, `apres-rubrique-profil-${l}x${h}`));
  rapport.tailles.push({ taille: `${l}×${h}`, accueil: a, rubrique: b, erreurs: [...erreurs] });
  await contexte.close();
}

// 3. Parcours de la recette (03-Recette.md) et retour de chaque tuile.
async function parcours(nom, f) {
  const { page, contexte, erreurs } = await ouvrir({});
  let ok = false, detail = '';
  try { detail = (await f(page)) ?? ''; ok = true; } catch (e) { const l = String(e.message ?? e).split('\n'); detail = [l[0], ...l.filter((x) => /intercepts/.test(x)).slice(0, 1)].join(' '); }
  rapport.parcours.push({ nom, ok, detail, erreurs: [...erreurs] });
  await contexte.close();
}
const toucher = (page, sel) => page.locator(sel).first().click({ timeout: 4000 });
const attendreHash = async (page, h) => { await page.waitForFunction((x) => location.hash === x, h, { timeout: 5000 }); };

await parcours('« Tu veux lutter tout de suite contre le jeu » : un appui sur Lutter en solo', async (page) => {
  await toucher(page, '[data-na="solo"]');
  await page.waitForSelector('canvas', { timeout: 15000 });
  return 'le Tapis Libre s’ouvre (la 3D est là)';
});
for (const code of ['TAPIS', 'CLUB']) await parcours(`« Je t’envoie ${code}. Retrouve-moi » : Entre amis, champ du code`, async (page) => {
  await toucher(page, '[data-na="amis"]');
  await attendreHash(page, '#amis');
  await page.waitForSelector('form.rejoindre #code', { timeout: 5000 });
  await page.fill('form.rejoindre #code', code);
  const v = await page.inputValue('form.rejoindre #code');
  if (v.toUpperCase() !== code) throw new Error(`le champ garde « ${v} »`);
  return `champ du code trouvé en 1 appui, ${code.length} lettres acceptées (validation non envoyée : vérification serveur)`;
});
await parcours('« Invite-moi sur le tapis en lutte libre » : Entre amis puis le tapis à deux', async (page) => {
  await toucher(page, '[data-na="amis"]');
  await attendreHash(page, '#amis');
  await toucher(page, '[data-tapis-deux]');
  await page.waitForTimeout(600);
  const t = await page.evaluate(() => document.querySelector('#app')?.textContent ?? '');
  if (!/salle/i.test(t)) throw new Error('pas d’écran de salle');
  return 'le salon du Tapis Libre à deux s’ouvre (créer ou rejoindre)';
});
await parcours('« Où en étais-tu dans l’histoire ? » : la tuile Histoire', async (page) => {
  const t = (await page.locator('.pt-na-histoire').innerText()).replace(/\s+/g, ' ');
  if (!/Saint-Barth|New York|Route/.test(t)) throw new Error(`tuile : ${t}`);
  return `lu sur l’accueil : « ${t} »`;
});
await parcours('« Lance un combat sur le sable » : Luttes du monde puis plage', async (page) => {
  await toucher(page, '[data-na="luttes"]');
  await attendreHash(page, '#luttes');
  await page.waitForTimeout(500);
  const t = await page.evaluate(() => document.querySelector('#app')?.textContent ?? '');
  if (!/plage|sable/i.test(t)) throw new Error('pas de lutte de plage sur l’écran');
  return 'Luttes du monde ouvert en 1 appui ; la lutte de plage y figure';
});
await parcours('« Peux-tu déjà combattre en sumo ? » : Luttes du monde', async (page) => {
  await toucher(page, '[data-na="luttes"]');
  await attendreHash(page, '#luttes');
  await page.waitForTimeout(500);
  const t = await page.evaluate(() => document.querySelector('#app')?.textContent ?? '');
  if (!/sumo/i.test(t)) throw new Error('pas de sumo');
  return 'le sumo figure sur l’écran actuel des luttes (avec son état)';
});
await parcours('« Retrouve tes cartes et un match classé » : Cartes, puis Compétition › Classé', async (page) => {
  await toucher(page, '[data-na-barre="cartes"]');
  await attendreHash(page, '#rubrique-cartes');
  await toucher(page, '[data-tuile="collection"]');
  await attendreHash(page, '#collection');
  await page.evaluate(() => { location.hash = '#rubrique-competition'; });
  await page.waitForSelector('.pt-na-r-competition');
  await toucher(page, '[data-tuile="classe"]');
  await attendreHash(page, '#amis');
  await page.waitForSelector('[data-chercher]', { timeout: 6000 }).catch(() => {});
  const deux = await page.evaluate(() => !!document.querySelector('[data-chercher-tapis]') && !!document.querySelector('[data-chercher]'));
  const recherche = await page.evaluate(() => /recherche|cherche un adversaire/i.test(document.querySelector('#app')?.className + (document.querySelector('.recherche')?.textContent ?? '')));
  if (!deux) throw new Error('les deux classés (tapis et cartes) ne sont pas là');
  if (recherche) throw new Error('une recherche est partie toute seule');
  return 'collection ouverte ; Classé mène aux deux classés distincts (tapis, cartes), sans recherche lancée';
});

// Chaque tuile d'adresse : l'écran actuel s'ouvre, et « Retour » (adresse « # ») ramène à la rubrique.
for (const r of ['entrainement', 'competition', 'cartes', 'profil']) await parcours(`Rubrique ${r} : chaque tuile ouvre son écran et le retour y ramène`, async (page) => {
  await page.evaluate((x) => { location.hash = `#rubrique-${x}`; }, r);
  await page.waitForSelector(`.pt-na-r-${r}`);
  const tuiles = await page.$$eval('.pt-na-tuile', (l) => l.map((b) => ({ id: b.dataset.tuile, ferme: b.disabled })));
  const vus = [];
  for (const t of tuiles) {
    if (t.ferme) { vus.push(`${t.id} (éteinte)`); continue; }
    if (t.id === 'ancien') { vus.push('ancien (parcours à part, plus bas)'); continue; } // il passe au menu classique
    try {
    const adresse = await page.evaluate(() => location.hash);
    await toucher(page, `[data-tuile="${t.id}"]`);
    await page.waitForTimeout(700);
    const apres = await page.evaluate(() => ({ h: location.hash, fen: !!document.querySelector('.voile, .fenetre, [role=dialog]'), canvas: !!document.querySelector('canvas') }));
    if (apres.h === adresse && !apres.fen && !apres.canvas) {
      const sal = await page.evaluate(() => !document.querySelector('.pt-na-rubrique'));
      if (!sal) throw new Error(`${t.id} : rien ne s’ouvre`);
    }
    vus.push(`${t.id}→${apres.canvas ? '3D' : apres.fen ? 'fenêtre' : apres.h}`);
    // Revenir : fenêtre fermée, ou « Retour » (adresse vide), puis on doit retrouver la rubrique.
    if (apres.fen) await fermerFenetres(page);
    if (apres.canvas || t.id === 'partenaire' || t.id === 'cadeau') { await recharger(page, `#rubrique-${r}`); await page.waitForSelector(`.pt-na-r-${r}`, { timeout: 15000 }); continue; }
    if (apres.h !== `#rubrique-${r}`) {
      await page.evaluate(() => { location.hash = '#'; });
      await page.waitForTimeout(500);
      const h = await page.evaluate(() => location.hash);
      if (h !== `#rubrique-${r}`) { vus[vus.length - 1] += ` (retour : ${h || 'vide'})`; await page.evaluate((x) => { location.hash = `#rubrique-${x}`; }, r); }
      await page.waitForSelector(`.pt-na-r-${r}`, { timeout: 5000 });
    }
    } catch (e) { throw new Error(`${vus.join(', ')} ; ÉCHEC sur ${t.id} : ${String(e.message ?? e).split('\n')[0]}`); }
  }
  return vus.join(', ');
});

// Le choix du menu : ?accueil=ancien donne le menu classique, ?accueil=nouveau ramène au nouveau.
await parcours('Adresse : sans rien, le nouveau menu ; ?accueil=ancien, le classique (une rubrique y ramène au menu) ; ?accueil=nouveau, le nouveau', async (page) => {
  const reste = await page.evaluate(() => localStorage.getItem('wbc-accueil-nouveau'));
  if (reste !== null) throw new Error(`réglage local inattendu : ${reste}`);
  await page.waitForSelector('.pt-na-accueil', { timeout: 8000 });
  await page.goto(`${BASE}?accueil=ancien#accueil`);
  await page.waitForSelector('.pt-menu-principal', { timeout: 8000 });
  await page.evaluate(() => { location.hash = '#rubrique-cartes'; });
  await page.waitForTimeout(800);
  const v = await page.evaluate(() => ({ h: location.hash, mot: location.search, classique: !!document.querySelector('.pt-menu-principal'), neuf: !!document.querySelector('.pt-na') }));
  if (v.h !== '#accueil' || v.mot || !v.classique || v.neuf) throw new Error(`menu classique : ${JSON.stringify(v)}`);
  await page.goto(`${BASE}?accueil=nouveau#accueil`);
  await page.waitForSelector('.pt-na-accueil', { timeout: 8000 });
  return 'les trois cas sont bons, le mot est retiré de l’adresse';
});
await parcours('Un joueur (pas administrateur) : Profil › Menu classique, gardé après rechargement, puis retour par Réglages › Jeu', async (page) => {
  await toucher(page, '[data-na="profil"]');
  await attendreHash(page, '#rubrique-profil');
  await toucher(page, '[data-tuile="ancien"]');
  await page.waitForSelector('.pt-menu-principal', { timeout: 5000 });
  await page.reload();
  await page.waitForSelector('.pt-menu-principal', { timeout: 20000 });
  await pret(page);
  await toucher(page, '[data-pt="reglages"]');
  await attendreHash(page, '#reglages');
  await toucher(page, '[data-onglet="jeu"]');
  const inter = page.locator('[data-rg-accueil]');
  if (await inter.getAttribute('aria-checked') !== 'false') throw new Error('l’interrupteur devrait être éteint');
  await inter.scrollIntoViewIfNeeded();
  rapport.photos.push(await photo(page, 'reglages-jeu-844x390'));
  await inter.click();
  if (await inter.getAttribute('aria-checked') !== 'true') throw new Error('l’interrupteur ne s’allume pas');
  await page.evaluate(() => { location.hash = '#accueil'; });
  await page.waitForSelector('.pt-na-accueil', { timeout: 5000 });
  return 'menu classique gardé après rechargement, nouveau menu retrouvé sans être administrateur';
});

await writeFile(join(SORTIE, 'rapport.json'), JSON.stringify(rapport, null, 2));
const nbDefauts = rapport.tailles.reduce((n, t) => n + t.accueil.length + t.rubrique.length, 0);
console.log(`Photos : ${rapport.photos.length} ; défauts sur 11 tailles : ${nbDefauts} ; parcours réussis : ${rapport.parcours.filter((p) => p.ok).length}/${rapport.parcours.length}`);
for (const t of rapport.tailles) if (t.accueil.length || t.rubrique.length || t.erreurs.length) console.log(t.taille, JSON.stringify({ a: t.accueil, r: t.rubrique, e: t.erreurs }));
for (const p of rapport.parcours) console.log(p.ok ? '✔' : '✖', p.nom, '—', p.detail, p.erreurs.length ? `(console : ${p.erreurs.join(' | ').slice(0, 200)})` : '');
await navigateur.close();
serveur.close();
