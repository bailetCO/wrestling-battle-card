// Le gel du premier toucher (23/12/2026, suite de WBC-11) : ouvre le jeu construit dans Chromium sans fenêtre, attend la fin de
// l'écran de chargement, puis touche une fois l'écran (un clic de souris sur un endroit vide, comme un doigt) et regarde si la
// page se fige : la pire image dans les 2 s qui suivent, les longues tâches, et le temps passé à ouvrir le haut-parleur
// (le « contexte audio » du navigateur : sa création et sa relance, chronométrées par une sonde posée avant le jeu).
//
// Mode d'emploi (sur le Mac) :
//   1. npm run build  (la vraie version, dans dist/)
//   2. PLAYWRIGHT=/Users/coco/Projects/wbc-lot1/package.json node outils/mesure-son/premier-toucher.mjs <dossier dist> <étiquette> [passages] [port]
//      (port libre au-dessus de 5300 ; par défaut 5321). Chaque passage ouvre un navigateur neuf (un nouveau joueur, son allumé).
// Rien ne sort du Mac : toute adresse autre que le petit serveur local est refusée (Firebase, polices…), comme un jeu hors ligne.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.PLAYWRIGHT ?? fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const [DIST_ARG, ETIQUETTE = 'essai', N = '3', PORT = '5321'] = process.argv.slice(2);
if (!DIST_ARG) { console.error('Usage : node outils/mesure-son/premier-toucher.mjs <dossier dist> <étiquette> [passages] [port]'); process.exit(1); }
const DIST = resolve(DIST_ARG);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary',
  '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' };
const serveur = createServer(async (req, res) => {
  const chemin = decodeURIComponent((req.url ?? '/').split(/[?#]/)[0]);
  const fichier = resolve(DIST, `.${chemin === '/' ? '/index.html' : chemin}`);
  const contenu = fichier.startsWith(DIST) ? await readFile(fichier).catch(() => null) : null;
  if (!contenu) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(fichier)] ?? 'application/octet-stream' });
  res.end(contenu);
});
await new Promise((ok) => serveur.listen(Number(PORT), '127.0.0.1', ok));
const ADRESSE = `http://127.0.0.1:${PORT}/`;

// La sonde, posée avant le jeu : images (requestAnimationFrame), longues tâches, temps de l'événement du toucher,
// création et relance du haut-parleur, fin de l'écran de chargement.
function sonde() {
  const s = (window.__sonde = { images: [], longues: [], evenements: [], audio: [], chargementFini: null, studioFini: null });
  const boucle = (t) => { s.images.push(t); requestAnimationFrame(boucle); };
  requestAnimationFrame(boucle);
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) s.longues.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch { /* rien */ }
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) s.evenements.push([e.name, e.startTime, e.processingStart, e.processingEnd, e.duration]); })
      .observe({ type: 'event', durationThreshold: 16, buffered: true });
  } catch { /* rien */ }
  const C = window.AudioContext;
  if (C) {
    const Sonde = function (...a) {
      const d = performance.now();
      const c = new C(...a);
      s.audio.push(['création', d, performance.now() - d, c.state]);
      const relancer = c.resume.bind(c);
      c.resume = () => { const d2 = performance.now(); const p = relancer(); s.audio.push(['relance', d2, performance.now() - d2, c.state]); return p; };
      s.contexte = c;
      return c;
    };
    Sonde.prototype = C.prototype;
    window.AudioContext = Sonde;
  }
  new MutationObserver(() => {
    if (document.readyState === 'loading') return;
    if (s.studioFini === null && !document.getElementById('studio')) s.studioFini = performance.now();
    if (s.chargementFini === null && !document.getElementById('chargement')) s.chargementFini = performance.now();
  })
    .observe(document, { childList: true, subtree: true });
}

const resultats = [];
for (let k = 1; k <= Number(N); k++) {
  const nav = await chromium.launch({ channel: 'chromium' });
  const p = await nav.newPage({ viewport: { width: 844, height: 390 } });
  await p.route('**/*', (r) => (r.request().url().startsWith(ADRESSE) ? r.continue() : r.abort()));
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 160)));
  await p.addInitScript(sonde);
  await p.goto(ADRESSE);
  await p.waitForFunction(() => window.__sonde?.chargementFini !== null && window.__sonde?.chargementFini !== undefined, null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  // Un endroit vide de l'écran (ni bouton, ni lien, ni champ), comme un doigt posé à côté.
  const [x, y, cible] = await p.evaluate(() => {
    const W = innerWidth, H = innerHeight;
    for (let i = 1; i < 12; i++) for (let j = 1; j < 6; j++) {
      const px = Math.round((W * i) / 12), py = Math.round((H * j) / 6), e = document.elementFromPoint(px, py);
      if (e && !e.closest('button,a,input,select,textarea,label,[role=button],[tabindex],canvas,.carte')) return [px, py, `${e.tagName.toLowerCase()}${e.className ? `.${String(e.className).split(' ')[0]}` : ''}`];
    }
    return [3, 3, '(coin)'];
  });
  const avant = await p.evaluate(() => ({ t: performance.now(), etat: window.__sonde.contexte?.state ?? 'pas créé' }));
  await p.mouse.click(x, y);
  await p.waitForTimeout(2000);
  const r = await p.evaluate((t0) => {
    const s = window.__sonde;
    const imgs = s.images.filter((t) => t >= t0 - 50 && t <= t0 + 2000);
    let pire = 0;
    for (let i = 1; i < imgs.length; i++) pire = Math.max(pire, imgs[i] - imgs[i - 1]);
    return {
      pireImage: Math.round(pire),
      longues: s.longues.filter(([d, du]) => d + du >= t0 - 5 && d <= t0 + 2000).map(([d, du]) => `${Math.round(d - t0)} ms (${Math.round(du)} ms)`),
      toucher: s.evenements.filter(([n, d]) => d >= t0 - 5 && /^(pointerdown|click)$/.test(n)).map(([n, , ps, pe, du]) => `${n} ${Math.round(pe - ps)} ms de traitement, ${Math.round(du)} ms en tout`),
      audio: s.audio.map(([q, d, du, etat]) => `${q} à ${d < t0 ? `${(d / 1000).toFixed(2)} s de l'ouverture` : `+${Math.round(d - t0)} ms après le toucher`} : ${Math.round(du)} ms (${etat})`),
      // Pendant l'ouverture (jusqu'à la fin du chargement) : la pire image, et les longues tâches de plus de 200 ms.
      pireImageOuverture: (() => { const i = s.images.filter((t) => t <= s.chargementFini); let m = 0; for (let k = 1; k < i.length; k++) m = Math.max(m, i[k] - i[k - 1]); return Math.round(m); })(),
      longuesOuverture: s.longues.filter(([d, du]) => d <= s.chargementFini && du > 200).map(([d, du]) => `${(d / 1000).toFixed(2)} s (${Math.round(du)} ms)`),
      studioFini: Math.round(s.studioFini),
      toucherA: Math.round(t0),
      etatApres: s.contexte?.state ?? 'pas créé',
      chargementFini: Math.round(s.chargementFini),
    };
  }, avant.t);
  const ligne = { passage: k, cible, etatAvant: avant.etat, ...r, erreurs: erreurs.length };
  resultats.push(ligne);
  console.log(JSON.stringify(ligne));
  await nav.close();
}
serveur.close();
const med = (a) => [...a].sort((u, v) => u - v)[Math.floor(a.length / 2)];
console.log(`\n${ETIQUETTE} · ${N} passages · pire image après le toucher : ${resultats.map((r) => r.pireImage).join(' · ')} ms (médiane ${med(resultats.map((r) => r.pireImage))})`
  + ` · fin du chargement : ${resultats.map((r) => (r.chargementFini / 1000).toFixed(1)).join(' · ')} s`
  + ` · pire image de l'ouverture : ${resultats.map((r) => r.pireImageOuverture).join(' · ')} ms`);
