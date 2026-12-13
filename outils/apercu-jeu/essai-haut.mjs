// Le haut de l'écran du monde, en taille téléphone (Corentin, iPhone, 10/12/2026 : deux bulles superposées en haut à
// gauche, texte du conseil de Darius coupé). Vérifie que le titre, les pièces, l'objectif, la mini-carte, la montre et
// l'annonce du ciel ne se chevauchent pas (même avec beaucoup de pièces), et qu'aucun objectif n'est coupé.
//   node outils/apercu-jeu/construire.mjs && python3 -m http.server 5288 -d outils/apercu-jeu/dist &
//   node outils/apercu-jeu/essai-haut.mjs        (L=320 : petit téléphone)
// Réseau bloqué comme dans essai.mjs : seul l'aperçu local répond.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const src = ['src/page/ecrans/monde.ts', ...fs.readdirSync('src/moteur').map((f) => 'src/moteur/' + f)].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const courts = [...src.matchAll(/court: [`']([^`']*)[`']/g)].map((m) => m[1].replace('{n}', '12').replace(/\$\{[^}]*\}/, 'Le retour du grand champion'));
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +(process.env.L || 390), height: 844 }, hasTouch: true, isMobile: true });
await c.route('**/*', (r) => (r.request().url().startsWith('http://localhost:5288') ? r.continue() : r.abort()));
await c.addInitScript(() => { setInterval(() => document.querySelector('body > .scene-montre [data-passer]:not([hidden])')?.click(), 250); });
const p = await c.newPage(); await p.goto('http://localhost:5288/#scene=tous-les-ponts'); await p.waitForFunction(() => !!window.__monde, null, { timeout: 40000 }); await p.waitForTimeout(3500); for (let i = 0; i < 3; i++) { const x = await p.$('.monde-carte .monde-croix'); if (!x) break; await x.tap().catch(() => {}); await p.waitForTimeout(600); }
const r = await p.evaluate((courts) => {
  const q = (s) => document.querySelector(s), bo = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), d: Math.round(r.right), b: Math.round(r.bottom) }; };
  const croise = (a, b) => a.x < b.d && b.x < a.d && a.y < b.b && b.y < a.b;
  const sortie = { boites: {}, croisements: [], coupes: [] };
  const an = q('.monde-ciel .mc-annonce'); an.style.opacity = '1'; an.style.animation = 'none';
  const noms = { titre: '.monde-titre', pieces: '.monde-gain', objectif: '.monde-objectif', raccourcis: '.monde-raccourcis', carte: '.monde-plan', signe: '.monde-ciel .mc-signe', annonce: '.monde-ciel .mc-annonce', montre: '.monde-montre', ips: '.monde-ips' };
  for (const texte of ['Le jour se lève', 'Le soleil est haut']) { an.textContent = texte;
    const B = {}; for (const [n, s] of Object.entries(noms)) { const e = q(s); if (e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden') B[n] = bo(e); }
    sortie.boites = B; const k = Object.keys(B);
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (croise(B[k[i]], B[k[j]])) sortie.croisements.push(`${texte} : ${k[i]} × ${k[j]}`); }
  const o = q('.monde-objectif .mo-titre'); q('.monde-gain b').textContent = '1234567'; o.textContent = 'Championnat : 12 duels à jouer';
  { const B = {}; for (const [n, s] of Object.entries(noms)) { const e = q(s); if (e && e.offsetParent !== null) B[n] = bo(e); } const k = Object.keys(B); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (croise(B[k[i]], B[k[j]])) sortie.croisements.push(`riche : ${k[i]} × ${k[j]}`); sortie.riche = B; }
  for (const t of courts) { o.textContent = t; if (o.scrollWidth > o.clientWidth || o.scrollHeight > o.clientHeight + 1) sortie.coupes.push(t); sortie.haut = Math.max(sortie.haut || 0, Math.round(o.getBoundingClientRect().bottom)); }
  sortie.classes = [...document.querySelectorAll('.monde > *')].map((e) => e.className.split(' ')[0]).join(' ');
  return sortie;
}, courts);
const defauts = [...r.croisements.filter((x) => !x.endsWith('carte × signe')), ...r.coupes.map((t) => `objectif coupé : ${t}`)]; // le signe du ciel est posé exprès sur le bord de la carte
console.log(defauts.length ? defauts.join('\n') : `Haut de l'écran : aucun chevauchement, aucun objectif coupé (${courts.length} objectifs, largeur ${process.env.L || 390}).`);
await b.close(); process.exit(defauts.length ? 1 : 0);
