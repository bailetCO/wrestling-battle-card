// WBC-ANIM (23/12/2026) : combien d'octets d'objets le jeu crée à chaque image de la séquence de mesure (?mesure), et la part de la 3D
// (monde.js). Chaque petit objet créé doit être ramassé plus tard : sur un téléphone, ces ramassages peuvent faire sauter une image.
// Même horloge simulée que filmer.mjs (16 ms par image) : les deux passages (sans et avec l'animation calculée) jouent les mêmes images.
//   PLAYWRIGHT=<package.json qui a playwright> node outils/anim-cote-a-cote/objets.mjs "<adresse ?mesure[&anim=couches]>" [secondes]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.PLAYWRIGHT ?? fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const [ADRESSE, SECONDES = '30'] = process.argv.slice(2), PAS_MS = 16;
if (!ADRESSE) { console.error('Usage : node objets.mjs <adresse> [secondes]'); process.exit(1); }
const nav = await chromium.launch({ channel: 'chromium' });
const p = await nav.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }), T0 = Date.parse('2026-12-23T06:00:00Z');
const local = new URL(ADRESSE).origin; await p.route((u) => !u.href.startsWith(local) && !/^(data|blob):/.test(u.href), (r) => r.abort()); // rien ne sort du Mac
await p.clock.install({ time: T0 }); await p.clock.pauseAt(T0 + 1024); await p.goto(ADRESSE);
for (const t0 = Date.now(); ;) {
  await p.clock.runFor(PAS_MS * 2); await new Promise((ok) => setTimeout(ok, 30));
  if (await p.evaluate(() => window.__tapis?.mesure?.().enCours === true).catch(() => false)) break;
  if (Date.now() - t0 > 180000) throw new Error('la séquence ne part pas');
}
await p.clock.runFor(3008); // le coup d'envoi et les fondus du départ sont passés
const images = () => p.evaluate(() => window.__tapis.scene.mesures().rendu.images), cdp = await p.context().newCDPSession(p);
const avant = await images();
await cdp.send('HeapProfiler.enable');
await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
for (let i = 0; i < (Number(SECONDES) * 1000) / 160; i++) await p.clock.runFor(160);
const { profile } = await cdp.send('HeapProfiler.stopSampling'), n = (await images()) - avant, parScript = {}, parLieu = {};
const voir = (x) => {
  const u = (x.callFrame.url || '(moteur)').split('/').pop().split('?')[0] || '(page)';
  parScript[u] = (parScript[u] ?? 0) + x.selfSize;
  const l = `${u}:${x.callFrame.functionName || '?'}:${x.callFrame.lineNumber}:${x.callFrame.columnNumber}`; parLieu[l] = (parLieu[l] ?? 0) + x.selfSize;
  x.children.forEach(voir);
};
voir(profile.head);
const ko = (x) => `${(x / n / 1024).toFixed(2)} Ko par image`;
console.log(`Adresse : ${ADRESSE}\nImages : ${n}`);
for (const [u, x] of Object.entries(parScript).sort((a, b) => b[1] - a[1])) console.log(`  ${u} : ${ko(x)}`);
if (process.env.DETAIL) for (const [u, x] of Object.entries(parLieu).sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.DETAIL))) console.log(`    ${u} : ${ko(x)}`);
await nav.close();
