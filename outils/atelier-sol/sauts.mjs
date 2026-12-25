// Les sauts des vrais modèles 3D (24/12/2026) : le plus grand déplacement d'un coude, d'une main ou d'une tête entre deux images, et quand.
// Les tests automatiques mesurent un corps simplifié : ils n'ont pas vu un coude qui basculait. À passer quand une pose calculée change.
// PLAYWRIGHT=<…/playwright/package.json> PAIRES='[{"joueur":"cocoach","adversaire":"pedro"}]' node outils/atelier-sol/sauts.mjs contact-recul …
// (l'atelier construit et servi : construire.mjs). Les os .0 et .1 sont les deux lutteurs ; au-dessus de 11 cm, regarder le film.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT)('playwright');
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await (await nav.newContext({ viewport: { width: 320, height: 180 } })).newPage(); p.on('pageerror', (e) => console.log('erreur', String(e).slice(0,300)));
await p.goto(process.env.ATELIER ?? 'http://localhost:5401/'); await p.waitForFunction(() => window.__atelier);
for (const o of JSON.parse(process.env.PAIRES ?? '[{}]')) for (const s of process.argv.slice(2)) { const r = await p.evaluate(async ([s,o]) => { await window.__atelier.ouvrir(s,o); return window.__atelier.sauts(4.6, 1.7 / window.__atelier.TAILLE_M); }, [s,o]);
 console.log(JSON.stringify(o), s, Object.entries(r).filter(([,v]) => v[0] > 5).sort((a,b)=>b[1][0]-a[1][0]).slice(0,6).map(([n,v]) => `${n} ${v[0].toFixed(1)}@${v[1].toFixed(2)}`).join('  ')); }
await nav.close();
