// WBC-ANIM, étape 1 (23/12/2026) : filme la séquence de mesure du Tapis Libre (?mesure) image par image, avec une horloge simulée
// (page.clock de Playwright, arrêtée puis avancée de 32 ms par image : deux images du jeu, sur la grille de 16 ms de son horloge) :
// chaque image montre exactement 32 ms de jeu (31,25 images par seconde de film), quelle que soit la charge du Mac. Deux passages
// (sans et avec ?anim=couches) donnent deux films parfaitement synchrones, que assembler.sh met côte à côte.
// Il relève aussi, à chaque image, l'instant de la séquence et une empreinte de l'état du combat (règles), puis joue la séquence
// jusqu'au bout : à chaque instant relevé dans les deux passages, l'état doit être le même, et le score aussi (au bit près).
//
// Mode d'emploi : npm run build ; servir dist/ sous /wrestling-battle-card/ (voir outils/mesure-f2/mesurer.mjs), puis
//   PLAYWRIGHT=<package.json qui a playwright> node outils/anim-cote-a-cote/filmer.mjs "<adresse ?mesure[&anim=couches]>" <dossier> [secondes] [largeur] [hauteur]
// puis node outils/anim-cote-a-cote/comparer.mjs <dossier 1> <dossier 2> (les états), et assembler.sh (le film côte à côte).
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.PLAYWRIGHT ?? fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
// PAS_MS=16 (avec SANS_IMAGES=1) : une seule image du jeu par relevé, donc chaque pas des règles relevé dans les deux passages.
// DEBUT_S : on ne filme qu'à partir de cette seconde de la séquence (avec PAS_MS=16 : 62,5 images par seconde de jeu, pour un ralenti ×0,5).
// FIXE=1 : deux passages de la même version dessinent exactement la même chose. Le hasard de la page est rejoué à l'identique (à part
// les identifiants de Three.js, dont le nombre dépend du chargement), les fichiers arrivent un par un, l'heure est figée jusqu'au
// premier pas puis suit la grille de 16 ms, l'horloge n'avance pendant l'ouverture que quand plus rien ne se charge, et les pulsations
// des boutons (elles suivent le vrai temps) sont arrêtées. À chaque pas, dessins.json garde aussi l'empreinte de tout ce que la page
// envoie à la carte graphique (places, os, caméra, lumières, nombre de triangles) : comparer.mjs la compare, pas par pas.
// UNE_SUR=n : une image gardée sur n. PNG=1 : sans perte (comparer-images.py compare les pixels).
const FIXE = process.env.FIXE === '1', UNE_SUR = Number(process.env.UNE_SUR ?? 1), PNG = process.env.PNG === '1';
const [ADRESSE, SORTIE, SECONDES = '48', L = '1080', H = '1080'] = process.argv.slice(2), PAS_MS = Number(process.env.PAS_MS ?? 32);
if (!ADRESSE || !SORTIE) { console.error('Usage : node filmer.mjs <adresse> <dossier> [secondes] [largeur] [hauteur]'); process.exit(1); }
mkdirSync(`${SORTIE}/images`, { recursive: true });
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
const empreinte = (x) => createHash('sha256').update(x).digest('hex').slice(0, 16);

const nav = await chromium.launch({ channel: 'chromium' });
const p = await nav.newPage({ viewport: { width: Number(L), height: Number(H) }, deviceScaleFactor: 1 });
const erreurs = []; p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 200)));
// Rien ne sort du Mac pendant un film : ni compte, ni compteur de visites (et la connexion en attente du serveur ne fausse pas `calme`).
const local = new URL(ADRESSE).origin, chez = (u) => u.startsWith(local) || /^(data|blob):/.test(u);
await p.route((u) => !chez(u.href), (r) => r.abort());
const enCharge = new Set(); p.on('request', (r) => { if (r.url().startsWith(local)) enCharge.add(r); }); for (const x of ['requestfinished', 'requestfailed']) p.on(x, (r) => enCharge.delete(r));
if (FIXE) {
  let file = Promise.resolve();
  await p.route((u) => u.href.startsWith(local), (r) => {
    file = file.then(async () => {
      const x = await r.fetch(), code = /(\.js|\/)$/.test(new URL(r.request().url()).pathname);
      await r.fulfill(code ? { response: x, body: (await x.text()).replaceAll(/Math\.random\(\) ?\* ?4294967295/g, 'window.__numero()*4294967295') } : { response: x });
      await attendre(40);
    }).catch(() => undefined);
  });
  await p.addInitScript(() => {
    let a = 20261223, b = 7; window.__numero = () => { b = (Math.imul(b, 1664525) + 1013904223) >>> 0; return b / 4294967296; };
    Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    // Tout ce qui part à la carte graphique, sans l'ordre (il dépend de l'ordre où les modèles sont arrivés).
    const vus = { matrices: new Set(), os: new Set(), reste: new Set() }, un = new Float32Array(1), bits = new Uint32Array(un.buffer), P = WebGL2RenderingContext.prototype; let n = 0, dessins = 0;
    const garder = (k, v) => { let h = 2166136261; for (let i = 0; i < v.length; i++) { un[0] = v[i]; h = Math.imul(h ^ bits[0], 16777619); h ^= h >>> 15; } vus[k].add(h >>> 0); };
    const autour = (nom, f) => { const o = P[nom]; P[nom] = function (...x) { f(x); return o.apply(this, x); }; };
    for (const x of ['uniformMatrix4fv', 'uniformMatrix3fv']) autour(x, (y) => garder('matrices', y[2]));
    for (const x of ['uniform1fv', 'uniform2fv', 'uniform3fv', 'uniform4fv']) autour(x, (y) => garder('reste', y[1]));
    for (const x of ['uniform1f', 'uniform2f', 'uniform3f', 'uniform4f']) autour(x, (y) => garder('reste', y.slice(1)));
    for (const x of ['texImage2D', 'texSubImage2D']) autour(x, (y) => { const d = y.find((z) => z instanceof Float32Array); if (d) garder('os', d); });
    for (const x of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) autour(x, (y) => { let h = 7; for (const z of y) h = Math.imul(h ^ (z | 0), 16777619) ^ (h >>> 13); n++; dessins = (dessins + h) >>> 0; });
    window.__dessins = () => { const s = (x) => { let c = 0; for (const y of x) c = (c + y) >>> 0; const t = `${x.size}:${c.toString(16)}`; x.clear(); return t; }, t = [n, dessins.toString(16), s(vus.matrices), s(vus.os), s(vus.reste)].join(' '); n = dessins = 0; return t; };
  });
}
/** Attendre (en vrai temps) que plus rien ne se charge depuis `n` regards, un toutes les 50 ms. */
const calme = async (n) => { for (let k = 0; k < n;) { await attendre(50); await p.evaluate(() => 0); k = enCharge.size ? 0 : k + 1; } };
const T0 = Date.parse('2026-12-23T06:00:00Z');
await p.clock.install({ time: T0 });
await p.clock.pauseAt(T0 + 1024); // arrêtée : elle n'avance plus que de PAS_MS à la fois (sinon elle suit le vrai temps)
if (FIXE) await p.addInitScript((d0) => { // après l'horloge simulée : figée jusqu'à `__partir`, puis sur la grille de 16 ms
  const vrai = performance.now.bind(performance), image = window.requestAnimationFrame.bind(window), grille = () => Math.floor(vrai() / 16) * 16; let base = null;
  performance.now = () => (base === null ? 0 : grille() - base); Date.now = () => d0 + performance.now();
  window.requestAnimationFrame = (f) => image(() => f(performance.now())); window.__partir = () => { base = grille(); };
}, T0 + 1024);
await p.goto(ADRESSE);
if (FIXE) { await calme(25); await p.evaluate(() => window.__partir()); }
// L'ouverture : l'horloge simulée avance à peu près au rythme du vrai temps, le temps que tout se charge.
const t0 = Date.now();
let pasOuverture = 0;
for (;;) {
  pasOuverture++; await p.clock.runFor(PAS_MS); if (FIXE) await calme(pasOuverture < 40 ? 12 : 4); else await attendre(30);
  if (await p.evaluate(() => window.__tapis?.mesure?.().enCours === true).catch(() => false)) break;
  if (Date.now() - t0 > (FIXE ? 900000 : 180000)) throw new Error('la séquence ne part pas');
}
console.log(`séquence partie après ${((Date.now() - t0) / 1000).toFixed(1)} s réelles, au pas ${pasOuverture} de l'horloge simulée`);
const etat = () => p.evaluate(() => JSON.stringify(window.__tapis.etat()));
const SAUT = Math.round((Number(process.env.DEBUT_S ?? 0) * 1000) / PAS_MS), N = SAUT + Math.round((Number(SECONDES) * 1000) / PAS_MS), lignes = [], etats = {}, dessins = {};
/** L'instant de la séquence (secondes, au pas des règles) et l'empreinte de l'état du combat. */
const relever = async () => { const [t, tr, e, d] = await p.evaluate(() => { const m = window.__tapis.mesure(); return [m.t, m.tranche, JSON.stringify(window.__tapis.etat()), window.__dessins?.() ?? null]; }); if (t !== null) { etats[t.toFixed(5)] = empreinte(e); if (d) dessins[t.toFixed(5)] = d; } return [t, tr, e]; };
for (let i = 0; i < N; i++) {
  await p.clock.runFor(PAS_MS);
  if (process.env.SANS_IMAGES !== '1' && i >= SAUT && (i - SAUT) % UNE_SUR === 0) await p.screenshot({ path: `${SORTIE}/images/${String((i - SAUT) / UNE_SUR).padStart(5, '0')}.${PNG ? 'png' : 'jpg'}`, ...(PNG ? {} : { type: 'jpeg', quality: 92 }), ...(FIXE ? { animations: 'disabled' } : {}) });
  const [t, tr, e] = await relever();
  if (i % 31 === 0) lignes.push(`image ${i} · séquence ${t?.toFixed(2)} s · tranche ${tr} · état ${empreinte(e)}`);
  if (i % 150 === 0) console.log(`image ${i}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s réelles)`);
}
// La suite de la séquence, sans filmer, jusqu'à la fin (le score final).
let k = 0;
while (process.env.SANS_FIN !== '1' && await p.evaluate(() => window.__tapis.mesure().enCours)) { await p.clock.runFor(PAS_MS); await relever(); if (++k > 6000) break; }
const fin = JSON.parse(await etat()), couches = await p.evaluate(() => window.__tapis.scene?.mesures?.().couches ?? null), sonde = await p.evaluate(() => window.__sondePieds ?? null);
writeFileSync(`${SORTIE}/etats.json`, JSON.stringify(etats)); if (FIXE) writeFileSync(`${SORTIE}/dessins.json`, JSON.stringify(dessins));
const bilan = [`Adresse : ${ADRESSE}`, `Images : ${N}, une toutes les ${PAS_MS} ms de jeu (${L}×${H})`, `Score final : ${JSON.stringify(fin.score)} · gagnant ${fin.gagnant} · fin ${fin.fin} · phase ${fin.phase}`,
  `Instants relevés : ${Object.keys(etats).length}`, `Empreinte de l'état final : ${empreinte(JSON.stringify(fin))}`,
  `Couche d'animation : ${couches ? `${couches.images} images, ${couches.pas} pas des pieds${sonde ? ` (${(couches.pas / Math.max(1e-9, 2 * sonde.secondes)).toFixed(2)} par lutteur et par seconde debout)` : ''}` : 'éteinte'}`,
  `Sonde des pieds (debout, sans geste) : ${sonde ? `${sonde.secondes.toFixed(1)} s ; le pied d'appui glisse de ${(sonde.glisseCm / Math.max(1e-9, sonde.appuiS)).toFixed(1)} cm/s ; ses orteils à ${(sonde.orteilsCm / Math.max(1e-9, sonde.secondes * 2)).toFixed(1)} cm du sol en moyenne (au plus bas ${sonde.orteilsMinCm.toFixed(1)} cm)` : 'absente (?sondePieds)'}`,
  `Erreurs de page : ${erreurs.join(' | ') || 'aucune'}`, '', ...lignes].join('\n');
writeFileSync(`${SORTIE}/bilan.txt`, bilan); console.log(bilan.split('\n').slice(0, 8).join('\n'));
await nav.close();
