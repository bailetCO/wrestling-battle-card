// Tournage du Reel « Les véhicules arrivent » (14/12/2026) : trottinette, quad, pirogue, skate, stand, parachute.
// Aperçu d'essai ordinaire (pas BETA) : le garage d'essai a tous les véhicules. SEUL=trott,quad,... pour une partie.
const CINE = `body *{visibility:hidden!important} .monde-scene,.monde-scene *{visibility:visible!important} .scene-dialogue,.monde-bulle,.monde-ciel,.monde-etiquette{display:none!important}`;
export default async ({ p, ADR, OUT }) => {
  const seul = process.env.SEUL;
  const cdp = await p.context().newCDPSession(p);
  const touche = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const fermer = async () => { for (let i = 0; i < 6; i++) { const s = await p.$('.scene-dialogue button, .monde-carte .monde-croix, .monde-voile button, .monde-voile, [data-passer]'); if (!s) break; await s.tap().catch(() => {}); await p.waitForTimeout(500); } };
  const aller = async (scene) => {
    await p.goto(ADR + '#scene=' + scene); await p.reload();
    await p.waitForFunction(() => !!window.__monde, null, { timeout: 120000 });
    await p.waitForTimeout(2500);
    if (await p.$('.monde-carte [data-avatar]')) { await p.tap('.monde-carte [data-avatar]'); await p.waitForTimeout(800); }
    await fermer();
    await p.evaluate(() => window.__monde.heure(new Date(2026, 11, 11, 13, 15)));
    await p.waitForTimeout(1000);
  };
  const voyager = async (lieu, objet) => { await p.evaluate(([l, o]) => window.__monde.voyager(l, o), [lieu, objet]); await p.waitForTimeout(6000); await fermer(); await p.evaluate(() => { document.querySelectorAll('.monde-voile').forEach((v) => v.remove()); window.__monde.figer(false); }); };
  const placer = async (x, z) => { await p.evaluate(([x, z]) => window.__monde.placer(x, z), [x, z]); await p.waitForTimeout(1200); };
  // Choisir un véhicule comme le joueur : rester appuyé sur le bouton, puis toucher le véhicule dans le choix.
  const choisir = (id) => p.evaluate(async (id) => { const b = document.querySelector('.monde-trottinette'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 800)); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    document.querySelector(`.monde-garage [data-vehicule="${id}"]`)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, id);
  const monter = async () => { await p.tap('.monde-trottinette'); await p.waitForTimeout(1500); };
  const orbite = async (nom, n, a0, a1, inc, z0, z1, cine = true) => {
    const st = cine ? await p.addStyleTag({ content: CINE }) : null;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); await p.evaluate(([a, inc, z]) => window.__monde.tourner(a, inc, z), [a0 + (a1 - a0) * t, inc, z0 + (z1 - z0) * t]); await p.waitForTimeout(60); await p.screenshot({ path: `${OUT}/${nom}-${String(i).padStart(3, '0')}.png` }); }
    if (st) await st.evaluate((e) => e.remove());
  };
  const plans = {
    trott: async () => { await aller('usa-resul'); await choisir('trottinette'); await placer(5, -60); await monter(); await orbite('trott', 60, 0.2, 1.2, 0.3, 0.6, 0.8); },
    quad: async () => { await aller('depart'); await choisir('quad'); await monter(); await orbite('quad', 60, -0.4, 0.6, 0.4, 0.6, 0.8); },
    pirogue: async () => { await aller('depart'); await choisir('pirogue'); await placer(-53.2, -3.5); await monter(); console.log('pirogue refus :', await p.evaluate(() => window.__monde.refusPirogue())); await placer(-75, -3); await orbite('pirogue', 72, 1.0, 2.4, 0.3, 0.8, 1.0); },
    skate: async () => { await aller('usa-resul'); await choisir('skate'); await placer(5, -40); await monter(); await orbite('skate', 60, 2.4, 3.4, 0.3, 0.6, 0.8); },
    stand: async () => {
      await aller('depart');
      const s = await p.evaluate(() => window.__porte('stand-vehicules-ile'));
      await placer(s.x, s.z + 0.6); await p.waitForTimeout(1500);
      await p.addStyleTag({ content: '.monde-test-darius{display:none!important}' });
      await p.tap('.monde-bulle'); await p.waitForTimeout(1200);
      const voir = await p.$('text=Voir les véhicules'); if (voir) { await voir.tap(); await p.waitForTimeout(1500); }
      await p.screenshot({ path: `${OUT}/stand-1.png` });
      for (let i = 2; i <= 4; i++) { const c = await p.$('.mp-fleche.mp-f-apres'); if (c) { await c.tap(); await p.waitForTimeout(800); } await p.screenshot({ path: `${OUT}/stand-${i}.png` }); }
    },
    para: async () => {
      await aller('usa-resul');
      await voyager('newyork', 'ny-toit');
      await p.evaluate(() => window.__monde.parachute(true, ['#e8b64c', '#113772']));
      console.log('toit :', await p.evaluate(() => window.__monde.monterToit())); await p.waitForTimeout(2500);
      const etat = () => p.evaluate(() => ({ ...window.__monde.saut(), bouton: document.querySelector('.monde-bulle')?.textContent ?? '' }));
      const f = { x: 202, y: 470, id: 1 }, f2 = { x: 202, y: 350, id: 1 };
      await touche('touchStart', [f]); await touche('touchMove', [f2]);
      let e; for (let i = 0; i < 60; i++) { await p.waitForTimeout(80); e = await etat(); if (/Parachute/i.test(e.bouton)) break; }
      const r = await p.locator('.monde-bulle').boundingBox();
      await touche('touchStart', [f2, { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 2 }]); await touche('touchEnd', [f2]); await p.waitForTimeout(200);
      await touche('touchEnd', []);
      console.log('vol :', JSON.stringify(await etat()));
      await orbite('para', 60, 0.6, 1.6, 0.3, 0.8, 0.95);
      console.log('fin :', JSON.stringify(await etat()));
    },
  };
  for (const [k, f] of Object.entries(plans)) { if (seul && !seul.split(',').includes(k)) continue; const t = Date.now(); try { await f(); } catch (e) { console.log(k, 'ERREUR', String(e).slice(0, 200)); } console.log(k, Math.round((Date.now() - t) / 1000), 's'); }
};
