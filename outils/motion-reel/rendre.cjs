// Rend une page motion (MODELE, défaut modele-beta2.html) image par image dans frames/ (30 i/s).
// Lancer : NODE_PATH=$(npm root -g) node outils/motion-reel/rendre.cjs   (TEMPS=1.5,10 pour quelques images de contrôle)
const { chromium } = require('playwright');
const { mkdirSync } = require('node:fs');
(async () => {
  const M = __dirname, fps = 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  mkdirSync(M + '/frames', { recursive: true });
  await p.goto('file://' + M + '/' + (process.env.MODELE || 'modele-beta2.html')); await p.waitForTimeout(1500);
  const seuls = process.env.TEMPS ? process.env.TEMPS.split(',').map(Number) : null;
  const D = await p.evaluate(() => window.DUREE);
  const liste = seuls ?? [...Array(Math.round(D * fps)).keys()].map((i) => i / fps);
  for (const [i, t] of liste.entries()) {
    await p.evaluate(async (t) => { window.render(t); await Promise.all([...document.images].filter((im) => im.offsetParent && !im.complete).map((im) => im.decode().catch(() => {}))); }, t);
    await p.screenshot({ path: `${M}/frames/${seuls ? 't' + t : String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await b.close();
})();
