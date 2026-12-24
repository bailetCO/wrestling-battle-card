// Photos et films de l'atelier du sol (mode d'emploi : construire.mjs). Aucune horloge réelle : chaque image est calculée, puis photographiée.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? new URL('../../package.json', import.meta.url))('playwright');
const [quoi, nom, sortie, a, b] = process.argv.slice(2);
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await (await nav.newContext({ viewport: { width: 960, height: 540 } })).newPage();
p.on('pageerror', (e) => console.log('erreur :', String(e).slice(0, 300))); p.on('console', (m) => m.type() === 'error' && console.log('console :', m.text().slice(0, 200)));
await p.goto(process.env.ATELIER ?? 'http://localhost:5401/'); await p.waitForFunction(() => window.__atelier);
if (quoi === 'planche') {
  const temps = (a ?? '0,0.5,1,1.5,2').split(',').map(Number), angles = (b ?? '90:18,0:18,0:89').split(',').map((x) => x.split(':').map(Number)), [clip, version = 'reussie'] = nom.split('/');
  const u = await p.evaluate(([c, v, t, g, k, l]) => window.__atelier.planche(c, v, t, g, k, l), [clip, version, temps, angles, Number(process.env.COTE ?? 300), Number(process.env.LOIN ?? 4.6)]);
  writeFileSync(sortie, Buffer.from(u.split(',')[1], 'base64'));
} else {
  // film <scénario> <dossier> [images/s] [durée] : une image par pas, et un journal de l'état.
  mkdirSync(sortie, { recursive: true }); const ips = Number(a ?? 10), duree = Number(b ?? 14), journal = [];
  await p.evaluate(([n, o]) => window.__atelier.ouvrir(n, o), [nom, JSON.parse(process.env.OPTIONS ?? '{}')]);
  for (let i = 0; i < duree * ips; i++) {
    let x; for (let k = 0; k < Math.max(1, Math.round(60 / ips / 2)); k++) x = await p.evaluate((d) => window.__atelier.avancer(d), 2 / 60);
    journal.push(x); await p.locator('#scene').screenshot({ path: `${sortie}/i${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 85 });
  }
  writeFileSync(`${sortie}/journal.json`, JSON.stringify(journal));
  let avant = ''; for (const x of journal) { const l = `${x.phase} ${x.score} ${x.dits.join(' · ')}`; if (l !== avant) console.log(x.t.toFixed(2), l); avant = l; }
}
await nav.close();
