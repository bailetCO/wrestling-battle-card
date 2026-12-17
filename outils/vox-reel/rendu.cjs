// node rendu.cjs <url du modèle> <dossier images>  -> toutes les images de la vidéo (30 i/s)
const { chromium } = require('playwright'); const { mkdirSync } = require('node:fs');
(async () => { const [url, out] = process.argv.slice(2); mkdirSync(out, { recursive: true }); const fps = 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.VOX_W||1080), height: +(process.env.VOX_H||1920) } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(url); await p.evaluate(() => window.pret); const D = await p.evaluate(() => window.DUREE);
  const n = Math.round(D * fps); const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await p.evaluate(async (t) => { window.render(t); await Promise.all([...document.images].filter((im) => !im.complete || (im.checkVisibility && im.checkVisibility())).map((im) => im.decode().catch(() => {}))); }, i / fps);
    await p.screenshot({ path: `${out}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
    if (i % 150 === 0) console.log(i, '/', n, Math.round((Date.now() - t0) / 1000) + 's'); }
  await b.close(); })();
