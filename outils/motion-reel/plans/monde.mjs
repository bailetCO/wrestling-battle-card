const CINE = `body *{visibility:hidden!important} .monde-scene,.monde-scene *{visibility:visible!important} .scene-dialogue,.monde-bulle,.monde-ciel{display:none!important}`;
export default async ({ p, ADR, OUT }) => {
  const seul = process.env.SEUL;
  const aller = async (scene) => {
    await p.goto(ADR + '#scene=' + scene); await p.reload();
    await p.waitForFunction(() => !!window.__monde, null, { timeout: 120000 });
    await p.waitForTimeout(2500);
    for (let i = 0; i < 6; i++) { const b = await p.$('[data-passer]'); if (!b) break; await b.tap().catch(() => {}); await p.waitForTimeout(500); }
    if (await p.$('.monde-carte [data-avatar]')) { await p.tap('.monde-carte [data-avatar]'); await p.waitForTimeout(800); }
    await p.evaluate(() => window.__monde.heure(new Date(2026, 11, 11, 13, 15)));
    await p.waitForTimeout(1500);
  };
  const orbite = async (nom, n, a0, a1, inc, z0, z1, cine = true) => {
    const st = cine ? await p.addStyleTag({ content: CINE }) : null;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); await p.evaluate(([a, inc, z]) => window.__monde.tourner(a, inc, z), [a0 + (a1 - a0) * t, inc, z0 + (z1 - z0) * t]); await p.waitForTimeout(60); await p.screenshot({ path: `${OUT}/${nom}-${String(i).padStart(3, '0')}.png` }); }
    if (st) await st.evaluate((e) => e.remove());
  };
  const plans = {
    ile: async () => { await aller('depart'); await p.screenshot({ path: `${OUT}/ile-ui.png` }); await orbite('ile', 72, -0.6, 0.6, 0.55, 0.7, 0.95); },
    port: async () => { await aller('port'); await orbite('port', 60, 2.4, 3.2, 0.5, 0.75, 0.9); },
    lutteurs: async () => { await aller('lutteurs'); await orbite('lutteurs', 60, 0.3, 1.1, 0.5, 0.7, 0.9); },
    ny: async () => { await aller('usa-resul'); await p.screenshot({ path: `${OUT}/ny-ui.png` }); await orbite('ny', 72, 0.0, 1.1, 0.4, 0.65, 0.9); },
    
  };
  for (const [k, f] of Object.entries(plans)) { if (seul && !seul.split(',').includes(k)) continue; const t = Date.now(); try { await f(); } catch (e) { console.log(k, 'ERREUR', String(e).slice(0, 200)); } console.log(k, Math.round((Date.now() - t) / 1000), 's'); }
};
