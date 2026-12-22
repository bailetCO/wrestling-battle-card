// Tournage du Reel « Pedro, le gardien » (16/12/2026) : le pont de l'Île Compétition et son gardien fantôme.
// L’image du pont vient de ESSAI=1 (essai-3.14-0.3-0.6) : sur un pont la caméra est fixe, les orbites ne bougent pas ; le tour de Pedro se filme avec outils/fiche-perso/.
const CINE = `body *{visibility:hidden!important} .monde-scene,.monde-scene *{visibility:visible!important} .scene-dialogue,.monde-bulle,.monde-ciel,.monde-etiquette{display:none!important}`;
export default async ({ p, ADR, OUT }) => {
  const seul = process.env.SEUL;
  const fermer = async () => { for (let i = 0; i < 8; i++) { const s = await p.$('.scene-dialogue >> text=Passer') ?? await p.$('.scene-dialogue button, .monde-carte .monde-croix'); if (!s) break; await s.tap().catch(() => {}); await p.waitForTimeout(600); } };
  await p.goto(ADR + '#scene=fantome-pedro'); await p.reload();
  await p.waitForFunction(() => !!window.__monde, null, { timeout: 120000 });
  await p.waitForTimeout(3000); await fermer();
  await p.evaluate(() => window.__monde.heure(new Date(2026, 11, 11, 17, 40)));
  // Le joueur recule de 4 m : Pedro est devant lui, bien visible.
  await p.evaluate(() => { const e = window.__monde.etat(); window.__monde.placer(e.x, e.z - 4); }); await p.waitForTimeout(2500);
  const orbite = async (nom, n, a0, a1, inc, z0, z1) => {
    const st = await p.addStyleTag({ content: CINE });
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; await p.evaluate(([a, inc, z]) => window.__monde.tourner(a, inc, z), [a0 + (a1 - a0) * t, inc, z0 + (z1 - z0) * t]); await p.waitForTimeout(60); await p.screenshot({ path: `${OUT}/${nom}-${String(i).padStart(3, '0')}.png` }); }
    await st.evaluate((e) => e.remove());
  };
  if (process.env.ESSAI) {
    for (const [a, inc, z] of [[0, 0.3, 0.6], [1.2, 0.3, 0.6], [2.4, 0.3, 0.6], [3.14, 0.3, 0.6], [3.14, 0.5, 1.0], [3.14, 0.15, 0.35]]) await orbite(`essai-${a}-${inc}-${z}`, 1, a, a, inc, z, z);
    return;
  }
  const plans = {
    pont: () => orbite('pont', 60, 2.6, 3.4, 0.45, 1.1, 0.85),
    pedro: () => orbite('pedro', 60, 3.6, 2.7, 0.2, 0.45, 0.38),
  };
  for (const [n, f] of Object.entries(plans)) if (!seul || seul.split(',').includes(n)) { console.log('plan', n); await f(); }
};
