// Essai automatique de l'aperçu du monde ouvert, en taille iPhone, réseau extérieur bloqué.
//
// Mode d'emploi :
//   1. node outils/apercu-jeu/construire.mjs
//   2. python3 -m http.server 5288 -d outils/apercu-jeu/dist &
//   3. node outils/apercu-jeu/essai.mjs            (photos dans /tmp/essais-monde/)
//
// RÈGLE D'OR : cet essai ne doit jamais joindre le vrai serveur. Tout ce qui sort de localhost est
// bloqué ici ET noté dans « sorties » ; la liste doit rester vide (la garde de la page, garde-reseau.ts,
// doit déjà tout arrêter). Ne jamais retirer ce blocage.
//
// La fluidité mesurée ici ne veut rien dire (rendu logiciel) : la vraie mesure se fait sur le téléphone.
// Ce script est un point de départ : à chaque étape, ajouter les lieux, fenêtres et choix nouveaux.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const ADRESSE = process.env.APERCU ?? 'http://localhost:5288/';
const PHOTOS = process.env.PHOTOS ?? '/tmp/essais-monde';
mkdirSync(PHOTOS, { recursive: true });

const navigateur = await chromium.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const sorties = [];
const erreurs = [];
await ctx.route('**/*', (r) => {
  const u = r.request().url();
  if (u.startsWith(ADRESSE)) return r.continue();
  sorties.push(r.request().method() + ' ' + u.slice(0, 100));
  return r.abort();
});
const p = await ctx.newPage();
p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 200)));
p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) erreurs.push('console: ' + m.text().slice(0, 200)); });
// Fichiers demandés à l'aperçu mais absents (souvent une image oubliée par images.py) : listés à part.
const manquants = new Set();
p.on('response', (rep) => { if (rep.status() === 404) manquants.add(rep.url().replace(ADRESSE, '')); });
await p.goto(ADRESSE);
await p.waitForTimeout(6000);

const r = {};
const photo = (nom) => p.screenshot({ path: `${PHOTOS}/${nom}.png` });
const bulle = () => p.evaluate(() => { const e = document.querySelector('.monde-bulle'); return e && !e.hidden ? e.textContent : null; });
// window.__monde (aperçu seulement) : placer(x, z) pose le personnage, etat() donne le lieu et la position.
const va = async (x, z) => { await p.evaluate(([a, b]) => window.__monde.placer(a, b), [x, z]); await p.waitForTimeout(900); };
const etat = () => p.evaluate(() => window.__monde.etat());

// Île principale → Boutique (Entrer).
await va(10.5, -7); r.bulleBoutique = await bulle(); await p.tap('.monde-bulle'); await p.waitForTimeout(1200);
r.lieuBoutique = (await etat()).lieu; await photo('1-boutique');
// Parler au marchand (boîte de dialogue).
await va(-2.9, -2); r.bulleParler = await bulle(); await p.tap('.monde-bulle'); await p.waitForTimeout(500); await photo('2-dialogue');
await p.tap('.monde-dialogue button');
// Utiliser le comptoir (ouvre la section), puis revenir au monde.
await va(1.5, -1.9); r.bulleUtiliser = await bulle(); await p.tap('.monde-bulle'); await p.waitForTimeout(2500);
r.apresUtiliser = await p.evaluate(() => location.hash); await photo('3-section');
if (await p.$('.retour-monde')) { await p.tap('.retour-monde'); await p.waitForTimeout(2500); }
r.retour = await etat(); await photo('4-retour');
// Sortir.
await va(0, 3.5); r.bulleSortir = await bulle(); await p.tap('.monde-bulle'); await p.waitForTimeout(1200);
r.dehors = await etat(); await photo('5-dehors');
// Maison du club.
await va(0, -10.5); await p.tap('.monde-bulle'); await p.waitForTimeout(1200); r.club = (await etat()).lieu; await photo('6-club');

console.log(JSON.stringify({ r, sorties, erreurs, manquants: [...manquants] }, null, 1));
if (sorties.length) console.error('ALERTE : des appels sont sortis vers l\'extérieur (bloqués). À corriger avant tout.');
await navigateur.close();
process.exit(sorties.length || erreurs.length ? 1 : 0);
