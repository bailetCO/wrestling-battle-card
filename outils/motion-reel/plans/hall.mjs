export default async ({ p, ADR, OUT }) => {
  await p.goto(ADR + '#scene=neuf'); await p.reload();
  await p.waitForSelector('.hall', { timeout: 120000 }); await p.waitForTimeout(3000);
  await p.screenshot({ path: OUT + '/hall-jarvis.png' });
  if (await p.$('.hall-fen [data-suite]')) { await p.tap('.hall-fen [data-suite]'); await p.waitForTimeout(800); }
  await p.screenshot({ path: OUT + '/hall.png' });
  const g = await p.$$eval('.hall [data-guichet]', (l) => l.map((b) => b.getAttribute('aria-label')));
  console.log(g.join(' | '));
  const jap = await p.$('.hall [data-guichet][aria-label*="Jap"]');
  if (jap) { await jap.tap(); await p.waitForTimeout(800); await p.screenshot({ path: OUT + '/hall-japon.png' }); await p.tap('.hall-croix').catch(() => {}); await p.waitForTimeout(400); }
  await p.tap('.hall [data-guichet][aria-label$=" : ouvert"]'); await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + '/hall-embarquement.png' });
  // carte de l'archipel
  await p.goto(ADR + '#scene=tous-les-ponts'); await p.reload();
  await p.waitForFunction(() => !!window.__monde, null, { timeout: 120000 }); await p.waitForTimeout(3000);
  for (let i = 0; i < 6; i++) { const b = await p.$('[data-passer]'); if (!b) break; await b.tap().catch(() => {}); await p.waitForTimeout(500); }
  console.log(await p.$$eval('button', (l) => l.map((b) => b.textContent.trim()).filter(Boolean).slice(0, 40).join(' | ')));
  const carte = await p.$('button:has-text("Carte")');
  if (carte) { await carte.tap(); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + '/carte.png' }); }
};
