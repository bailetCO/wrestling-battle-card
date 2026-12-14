// Tournage du monde ouvert (aperçu local, réseau extérieur bloqué) pour la vidéo bêta 2.0.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(new URL('../../package.json', import.meta.url));
const { chromium } = require('playwright');
const ADR = 'http://localhost:5288/';
const OUT = process.env.OUT; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3, isMobile: true, hasTouch: true });
await ctx.route('**/*', (r) => (r.request().url().startsWith(ADR) ? r.continue() : r.abort()));
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 150)));
export { p, b, ADR, OUT };
const plan = await import(process.env.PLAN);
await plan.default({ p, ADR, OUT });
await b.close();
