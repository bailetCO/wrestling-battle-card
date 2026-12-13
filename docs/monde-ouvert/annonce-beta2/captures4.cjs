// Captures finales pour les slides. Réseau extérieur bloqué.
// Retouches assumées (dites dans annonce.md) : le compteur d'images par seconde, les deux boutons ronds flottants
// (Darius, JARVIS) qui passent sur la bulle d'aide, et le bouton provisoire « Passer (victoire) » sont masqués.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const DOS = '/tmp/claude-0/s/902178931195/scratchpad/annonce-beta2/captures/';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith('http://localhost:5288/') ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERREUR PAGE', e.message));
  const jour = async () => {
    await p.evaluate(() => window.__monde.heure(new Date(2026, 11, 10, 1, 45, 0)));
    await p.addStyleTag({ content: '.monde-ips,.monde-darius,.bouton-bug,.monde-sauve,.mc-passer{display:none!important}' });
  };
  const photo = async (nom) => { await p.screenshot({ path: DOS + nom + '.png' }); console.log(nom, JSON.stringify(await p.evaluate(() => window.__monde && window.__monde.etat()))); };
  const scene = async (id) => { await p.evaluate((h) => { location.hash = h; }, '#scene=' + id); await p.reload(); await p.waitForFunction(() => !!window.__monde, null, { timeout: 60000 }); await pause(2500); await jour(); await pause(1500); };
  const va = async (x, z) => { await p.evaluate(([a, c]) => window.__monde.placer(a, c), [x, z]); await pause(2500); };
  const fermer = async () => { const c = await p.$('.monde-carte .mc-refuser') || await p.$('.monde-carte .monde-croix'); if (c) { await c.tap().catch(() => {}); await pause(600); } };

  await p.goto('http://localhost:5288/');
  await p.waitForSelector('.monde-carte button', { timeout: 60000 });
  await p.click('.monde-carte button');
  await pause(4000);
  await p.waitForFunction(() => !!window.__monde, null, { timeout: 60000 });
  await jour(); await pause(1500);
  await photo('f-place');
  await va(-12.6, 21.6); await fermer(); await photo('f-marche');
  await va(-36.8, -1.5); await fermer(); await photo('f-rade');
  await va(0, 0); await photo('f-maison'); await fermer();
  await va(-30, -6); await fermer(); await photo('f-objet');
  await va(-43.5, -7.5); await photo('f-toto'); await fermer();
  await scene('rival'); await photo('f-rival');
  await p.getByRole('button', { name: /Commencer avec mon coach/ }).tap(); await pause(6000);
  await p.addStyleTag({ content: '.bouton-bug{display:none!important}' });
  await p.screenshot({ path: DOS + 'f-combat.png' });
  await b.close();
})();
