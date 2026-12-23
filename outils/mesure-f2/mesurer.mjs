// La mesure du lot F2 (avant / après la correction WBC-04, 22/12/2026) : la séquence de mesure de 90 s (src/moteur/tapis-libre-mesure.ts),
// lancée par ?mesure, jouée N fois dans Chromium sans fenêtre, chacune dans un navigateur neuf. Rend, pour chaque passage, le
// diagnostic copié dans la Pause (bilan tranche par tranche), les réponses en erreur (les prises en 404) et deux photos.
//
// Mode d'emploi (sur le Mac) :
//   1. npm run build  (la vraie version, dans dist/)
//   2. la servir comme GitHub Pages, sous /wrestling-battle-card/ : un dossier qui contient un lien
//      wrestling-battle-card -> <dépôt>/dist, servi par `python3 -m http.server 5190 --bind 127.0.0.1 --directory <dossier>`
//      (adresse locale : la porte du compteur est ouverte, sans compte).
//   3. node outils/mesure-f2/mesurer.mjs "http://localhost:5190/wrestling-battle-card/?mesure" avant 2 <dossier-de-sortie>
//
// Points appris le 22/12/2026 :
// - Chromium sans fenêtre, réglages par défaut (`channel: 'chromium'`), passe par la carte graphique du Mac (Metal) : temps réel.
//   Avec SwiftShader (rendu logiciel, --use-angle=swiftshader) : 0,2 image/s, inutilisable.
// - Le navigateur intégré de l'app Claude tourne à ~1 image/s quand la discussion n'est pas à l'écran : ne pas mesurer avec lui.
// - Chaque passage ouvre le jeu comme un nouveau visiteur : la connexion anonyme part dans les relevés ; son jeton est masqué.
// - Playwright n'est pas dans les dépendances du dépôt : PLAYWRIGHT=<chemin d'un package.json qui l'a> pour le prendre ailleurs.
//
// WBC-11 (gel de départ, 22/12/2026) : TRACE=1 enregistre en plus, pour chaque passage, de l'ouverture de l'adresse jusqu'à
// 5 s après le départ de la séquence :
// - une trace Chrome `passage-N-trace.json` (onglet Performance de Chrome, ou `node outils/mesure-f2/lire-trace.mjs <trace>`) ;
// - le bilan de la sonde du dessin `passage-N-sonde.txt` (./sonde-gl.mjs) : les images lentes, ce qu'elles font en WebGL, et
//   les repères `wbc:` du jeu (fin du chargement, première image de la garde, premier pas des règles).
// La sonde ajoute un peu de travail à chaque appel WebGL : comparer les passages sans TRACE pour les chiffres de fluidité.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sondeGL, texteSonde } from './sonde-gl.mjs';

const require = createRequire(process.env.PLAYWRIGHT ?? fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const TRACE = process.env.TRACE === '1';
const CATEGORIES = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame',
  'blink.user_timing', 'gpu', 'v8.execute', 'toplevel', 'disabled-by-default-devtools.timeline.stack'];
const [ADRESSE, ETIQUETTE = 'essai', N = '2', SORTIE = `/tmp/mesure-f2-${ETIQUETTE}`] = process.argv.slice(2);
if (!ADRESSE) { console.error('Usage : node outils/mesure-f2/mesurer.mjs <adresse ?mesure> <étiquette> [passages] [dossier]'); process.exit(1); }
mkdirSync(SORTIE, { recursive: true });

for (let k = 1; k <= Number(N); k++) {
  const nav = await chromium.launch({ channel: 'chromium' });
  const p = await nav.newPage({ viewport: { width: 844, height: 390 } });
  const erreurs = [], echecs = [];
  p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 200)));
  p.on('response', (r) => { if (r.status() >= 400) echecs.push(`${r.status()} ${r.url().replace(/^https?:\/\/[^/]+/, '').replace(/auth=[^&]+/, 'auth=…')}`); });
  const t0 = Date.now(), s = () => ((Date.now() - t0) / 1000).toFixed(1);
  if (TRACE) {
    await p.addInitScript(sondeGL);
    await nav.startTracing(p, { path: `${SORTIE}/passage-${k}-trace.json`, screenshots: true, categories: CATEGORIES });
  }
  await p.goto(ADRESSE);
  await p.waitForFunction(() => window.__tapis?.mesure?.().enCours === true, null, { timeout: 90000 });
  const depart = s();
  if (TRACE) {
    await p.waitForTimeout(5000);
    await nav.stopTracing();
    const sonde = texteSonde(await p.evaluate(() => window.__sondeGL.bilan()));
    writeFileSync(`${SORTIE}/passage-${k}-sonde.txt`, sonde);
    console.log(sonde.split('\n').slice(0, 30).join('\n'), '\n');
  }
  await p.waitForTimeout(TRACE ? 40000 : 45000);
  await p.screenshot({ path: `${SORTIE}/passage-${k}-milieu.png` });
  // À la fin, la Pause s'ouvre seule sur le Diagnostic : on y lit le bilan (au plus 5 minutes : un jeu très lent).
  await p.waitForSelector('.pt-pause .pt-diag-texte', { timeout: 300000 });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${SORTIE}/passage-${k}-fin.png` });
  const texte = await p.$eval('.pt-pause .pt-diag-texte', (z) => z.value);
  const score = await p.evaluate(() => window.__tapis.etat().score);
  // WBC-ANIM (23/12/2026) : le temps passé dans l'animation calculée (adresse ?anim=couches), s'il y en a une.
  const couches = await p.evaluate(() => window.__tapis.scene?.mesures?.().couches ?? null);
  const gl = await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl'); const d = c?.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?'; });
  const rapport = [`Passage ${k} · ${ETIQUETTE} · ${new Date().toLocaleString('fr-FR')}`, `Adresse : ${ADRESSE}`, `Navigateur : Chromium sans fenêtre (Playwright), 844×390, ${gl}`,
    `Séquence partie à ${depart} s après l'ouverture ; fin à ${s()} s ; score ${JSON.stringify(score)}`,
    `Animation calculée (WBC-ANIM) : ${couches?.images ? `${((couches.ms / couches.images) * 2).toFixed(3)} ms par image pour les deux lutteurs (${couches.images / 2} images)` : 'éteinte'}`,
    `Réponses en erreur (${echecs.length}) : ${[...new Set(echecs)].slice(0, 30).join(' · ') || 'aucune'}`, `Erreurs de page : ${erreurs.join(' | ') || 'aucune'}`, '', texte].join('\n');
  writeFileSync(`${SORTIE}/passage-${k}.txt`, rapport);
  console.log(rapport.split('\n').filter((l) => /^(Passage|Séquence|Animation|Réponses|Erreurs|Images|Temps par|Prises|Calculs|Calcul par)|s · /.test(l)).join('\n'), '\n');
  await nav.close();
}
