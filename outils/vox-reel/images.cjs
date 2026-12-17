// node images.cjs <url du modèle> <dossier de sortie> <t1,t2,...>  -> une image JPG par instant
const { chromium } = require('playwright'); const { mkdirSync } = require('node:fs');
(async () => { const [url, out, ts] = process.argv.slice(2); mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.VOX_W||1080), height: +(process.env.VOX_H||1920) } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type()==='error'&&console.log('CONSOLE', m.text()));
  await p.goto(url); await p.evaluate(() => window.pret);
  for (const t of ts.split(',').map(Number)) {
    await p.evaluate(async (t) => { window.render(t); await Promise.all([...document.images].filter((im) => !im.complete || (im.checkVisibility && im.checkVisibility())).map((im) => im.decode().catch(() => {}))); }, t);
    await p.screenshot({ path: `${out}/t${t}.jpg`, type: 'jpeg', quality: 90 }); }
  await b.close(); })();
