// Essai automatique de l'aperçu du monde ouvert, en taille iPhone, réseau extérieur bloqué.
//
// Mode d'emploi :
//   1. node outils/apercu-jeu/construire.mjs
//   2. python3 -m http.server 5288 -d outils/apercu-jeu/dist &
//   3. node outils/apercu-jeu/essai.mjs            (photos dans /tmp/essais-monde/, ou PHOTOS=...)
//
// RÈGLE D'OR : cet essai ne doit jamais joindre le vrai serveur. Tout ce qui sort de localhost est
// bloqué ici ET noté dans « sorties » ; la liste doit rester vide (la garde de la page, garde-reseau.ts,
// doit déjà tout arrêter). Ne jamais retirer ce blocage.
//
// La fluidité mesurée ici ne veut rien dire (rendu logiciel) : la vraie mesure se fait sur le téléphone.
//
// Refonte, étape A : l'essai parcourt tout seul TOUS les lieux (window.__lieux, posé par apercu.ts) : il entre dans
// chaque bâtiment, ouvre la petite fenêtre de chaque élément, la ferme par la croix, ouvre chaque choix (la section
// dans la fenêtre), vérifie que rien ne déborde de l'écran, revient au monde par la croix au même endroit, ressort.
// Puis : le bouton Menus, le conseil de Darius, le déplacement au doigt (et son blocage quand une fenêtre est ouverte),
// et un combat (plein écran, puis retour au monde). Un élément ajouté dans lieux.ts est donc essayé sans rien changer ici.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const ADRESSE = process.env.APERCU ?? 'http://localhost:5288/';
const PHOTOS = process.env.PHOTOS ?? '/tmp/essais-monde';
mkdirSync(PHOTOS, { recursive: true });
const L = 390, H = 844;

const navigateur = await chromium.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const ctx = await navigateur.newContext({ viewport: { width: L, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const sorties = [];
const erreurs = [];
const defauts = []; // ce que l'essai trouve d'anormal (à lire avec les photos)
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
await p.waitForFunction(() => !!window.__monde, null, { timeout: 30000 });
await p.waitForTimeout(1500);

let n = 0;
const photo = (nom) => p.screenshot({ path: `${PHOTOS}/${String(++n).padStart(2, '0')}-${nom}.png` });
const pause = (ms) => p.waitForTimeout(ms);
const bulle = () => p.evaluate(() => { const e = document.querySelector('.monde-bulle'); return e && !e.hidden ? e.textContent : null; });
// window.__monde (aperçu seulement) : placer(x, z) pose le personnage, etat() donne le lieu et la position.
const va = async (pt) => { await p.evaluate(([a, b]) => window.__monde.placer(a, b), [pt.x, pt.z]); await pause(500); };
const etat = () => p.evaluate(() => window.__monde ? window.__monde.etat() : null);
const note = (quoi) => { defauts.push(quoi); console.error('DÉFAUT : ' + quoi); };
const verifier = (ok, quoi) => { if (!ok) note(quoi); };

// Images cassées et éléments qui débordent de l'écran, dans ce qui est affiché.
const controle = async (ou) => {
  const d = await p.evaluate(([l, h]) => {
    const vus = [...document.querySelectorAll('.monde-carte, .monde-entete, #app')].filter((e) => e.offsetParent !== null || e.id === 'app');
    const casse = [...document.querySelectorAll('.monde-carte img, #app img')].filter((i) => i.complete && i.naturalWidth === 0 && i.offsetParent !== null).map((i) => i.getAttribute('src')?.slice(0, 60));
    const hors = vus.map((e) => ({ e: e.className || e.id, r: e.getBoundingClientRect() })).filter((x) => x.r.width && (x.r.left < -1 || x.r.right > l + 1 || x.r.top < -1 || x.r.bottom > h + 1)).map((x) => x.e);
    const app = document.getElementById('app');
    const large = document.body.classList.contains('monde-fenetre') && app.scrollWidth > app.clientWidth + 2;
    return { casse, hors, large };
  }, [L, H]);
  if (d.casse.length) note(`${ou} : image(s) non affichée(s) ${d.casse.join(', ')}`);
  if (d.hors.length) note(`${ou} : hors de l'écran ${d.hors.join(', ')}`);
  if (d.large) note(`${ou} : la section est plus large que la fenêtre`);
};
const fenetreOuverte = () => p.evaluate(() => document.body.classList.contains('monde-fenetre') && !!document.querySelector('.monde-entete') && !!document.querySelector('#app > *'));
// Une annonce du jeu (« Quoi de neuf ? »…) peut s'ouvrir par-dessus une section : on la lit, on la ferme, on continue.
const annonces = new Set();
const fermerAnnonces = async (ou) => {
  for (let i = 0; i < 6; i++) {
    const v = await p.$('.voile, .scene-dialogue, .revelation, .annonce-evt');
    if (!v || !(await v.isVisible())) return;
    annonces.add(`${ou} : ${(await v.textContent()).trim().replace(/\s+/g, ' ').slice(0, 40)}`);
    await controle(`${ou} (annonce)`); await photo('annonce');
    const b = (await v.$('[data-passer], .passer')) ?? (await v.$('text=Passer')) ?? (await v.$('button:not([disabled])'));
    if (!b) return note(`${ou} : une annonce sans bouton bloque la croix`);
    await b.tap(); await pause(600);
  }
};
const croixSection = async (ou = '') => { await fermerAnnonces(ou); await p.tap('.monde-entete .monde-croix'); await pause(700); };

const lieux = await p.evaluate(() => window.__lieux);
const ile = lieux.find((l) => l.id === 'ile');
const vus = { fenetres: 0, choix: 0, batiments: 0 };

// Tous les éléments d'un lieu qui ouvrent une fenêtre.
async function essayerLieu(lieu) {
  for (const o of lieu.objets.filter((x) => x.fenetre)) {
    const ou = `${lieu.id}/${o.id}`;
    await va(o.porte);
    verifier((await bulle())?.includes(o.nom), `${ou} : pas de bulle`);
    await p.tap('.monde-bulle'); await pause(500);
    verifier(await p.$('.monde-carte'), `${ou} : la petite fenêtre ne s'ouvre pas`);
    verifier((await p.textContent('.monde-carte h2')) === o.nom, `${ou} : mauvais nom`);
    verifier((await p.$$('.monde-carte .mc-choix button')).length >= o.choix.length, `${ou} : il manque des choix`);
    await pause(400); await controle(ou); await photo(`${lieu.id}-${o.id}`);
    vus.fenetres++;
    // La croix referme, le monde reprend.
    await p.tap('.monde-carte .monde-croix'); await pause(300);
    verifier(!(await p.$('.monde-carte')), `${ou} : la croix ne ferme pas la petite fenêtre`);
    verifier(await bulle(), `${ou} : la bulle ne revient pas après la croix`);
    const boutons = await p.$$eval('.monde-bulle', () => 0).then(async () => { await p.tap('.monde-bulle'); await pause(400); return p.$$eval('.monde-carte .mc-choix button', (b) => b.map((x) => x.textContent)); });
    await p.tap('.monde-carte .monde-croix'); await pause(200);
    for (let i = 0; i < boutons.length; i++) {
      const avant = await etat();
      await p.tap('.monde-bulle'); await pause(400);
      await (await p.$$('.monde-carte .mc-choix button'))[i].tap(); await pause(1800);
      const adresse = await p.evaluate(() => location.hash);
      verifier(await fenetreOuverte(), `${ou} → ${boutons[i]} (${adresse}) : la section ne s'ouvre pas dans la fenêtre`);
      verifier(!(await p.$('.barre-onglets')) || !(await p.isVisible('.barre-onglets')), `${ou} → ${boutons[i]} : la barre d'onglets est visible`);
      verifier(await p.evaluate(() => !!document.querySelector('.monde-toile') && document.querySelector('.monde-toile').getBoundingClientRect().height > 0), `${ou} → ${boutons[i]} : le monde n'est plus derrière`);
      await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-choix${i + 1}`);
      // Bas de la section (rien de caché sous le bord).
      const long = await p.evaluate(() => { const a = document.getElementById('app'); const l = a.scrollHeight > a.clientHeight + 40; a.scrollTop = a.scrollHeight; return l; });
      if (long) { await pause(300); await photo(`${lieu.id}-${o.id}-choix${i + 1}-bas`); }
      vus.choix++;
      await croixSection(ou);
      const apres = await etat();
      verifier(await p.evaluate(() => location.hash === '#monde' && !document.body.classList.contains('monde-fenetre') && !document.querySelector('.monde-entete')), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
      verifier(apres && avant && apres.lieu === avant.lieu && Math.abs(apres.x - avant.x) < 0.01 && Math.abs(apres.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
      verifier(await bulle(), `${ou} → ${boutons[i]} : la bulle ne revient pas`);
    }
  }
}

// COMBAT_SEUL=1 : seulement l'essai du combat (plus rapide quand on ne retouche que lui).
if (!process.env.COMBAT_SEUL) {
await photo('ile');
await essayerLieu(ile);
for (const b of ile.objets.filter((x) => x.interieur)) {
  await va(b.porte);
  verifier((await bulle())?.startsWith('Entrer'), `${b.id} : pas de bulle Entrer`);
  await p.tap('.monde-bulle'); await pause(900);
  verifier((await etat()).lieu === b.interieur, `${b.id} : on n'entre pas`);
  await photo(`${b.interieur}-salle`);
  vus.batiments++;
  const salle = lieux.find((l) => l.id === b.interieur);
  await essayerLieu(salle);
  await va(salle.objets.find((x) => x.sortie).porte);
  verifier((await bulle()) === 'Sortir', `${b.interieur} : pas de bulle Sortir`);
  await p.tap('.monde-bulle'); await pause(900);
  verifier((await etat()).lieu === 'ile', `${b.interieur} : on ne ressort pas`);
}

// Le bouton Menus : les menus du jeu dans la fenêtre, puis une rubrique, puis la croix.
await p.tap('.monde-menus'); await pause(1800);
verifier(await fenetreOuverte(), 'Menus : pas dans la fenêtre');
await controle('Menus'); await photo('menus');
await fermerAnnonces('Menus'); await controle('Menus'); await photo('menus-sans-annonce');
await p.evaluate(() => { const a = document.getElementById('app'); a.scrollTop = a.scrollHeight; }); await pause(300); await photo('menus-bas');
await croixSection();
verifier((await p.evaluate(() => location.hash)) === '#monde', 'Menus : la croix ne ramène pas au monde');

// Un bouton « Retour » d'une section (adresse de l'accueil) ramène aussi au monde.
await p.evaluate(() => { location.hash = '#boutique'; }); await pause(1500);
verifier(await fenetreOuverte(), 'Adresse #boutique : pas dans la fenêtre');
await p.evaluate(() => { location.hash = '#'; }); await pause(1200);
verifier(await p.evaluate(() => location.hash === '#monde' && !document.body.classList.contains('monde-fenetre')), 'Retour (#) : ne ramène pas au monde');

// Le doigt : glisser fait marcher ; fenêtre ouverte, le personnage ne bouge pas.
const cdp = await ctx.newCDPSession(p);
const glisser = async (x0, y0, x1, y1) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 10, y: y0 + (y1 - y0) * i / 10 }] }); await pause(60); }
  await pause(700);
  await photo('doigt');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await pause(300);
};
await va({ x: 0, z: 4 });
const d0 = await etat();
await glisser(195, 600, 265, 540);
const d1 = await etat();
verifier(d1.x > d0.x + 0.5 && d1.z < d0.z - 0.5, `Doigt : le personnage ne suit pas (${JSON.stringify(d0)} → ${JSON.stringify(d1)})`);
const quetes = ile.objets.find((x) => x.id === 'quetes');
await va(quetes.porte); await p.tap('.monde-bulle'); await pause(400);
const f0 = await etat();
await glisser(195, 300, 265, 240);
const f1 = await etat();
verifier(Math.abs(f1.x - f0.x) < 0.01 && Math.abs(f1.z - f0.z) < 0.01, 'Doigt : le personnage bouge alors que la petite fenêtre est ouverte');
// Toucher à côté de la petite fenêtre la referme.
if (await p.$('.monde-carte')) { await p.touchscreen.tap(195, 80); await pause(300); }
verifier(!(await p.$('.monde-carte')), 'Petite fenêtre : toucher à côté ne la ferme pas');

// Le conseil de Darius (rond qui apparaît après un moment sans toucher l'écran).
await va({ x: 0, z: 4 });
await p.waitForSelector('.monde-darius:not([hidden])', { timeout: 20000 }).catch(() => note('Darius : son rond n\'apparaît pas'));
if (await p.$('.monde-darius:not([hidden])')) {
  await photo('darius-rond');
  await p.tap('.monde-darius'); await pause(500);
  verifier(await p.$('.monde-carte .mc-portrait'), 'Darius : pas de portrait dans sa fenêtre');
  await controle('Darius'); await photo('darius-conseil');
  await p.tap('.monde-carte .mc-choix button'); await pause(1800);
  verifier(await fenetreOuverte(), 'Darius : son choix n\'ouvre pas la fenêtre');
  await photo('darius-choix');
  await croixSection();
}

}

// Un combat : plein écran (le monde s'arrête), puis retour au monde, au même endroit.
const avantCombat = await etat();
await p.evaluate(() => { location.hash = '#rapide'; }); await pause(1800);
await photo('combat-choix');
const lance = await p.evaluate(() => {
  const b = [...document.querySelectorAll('#app button, #app a')].find((x) => /combattre|lancer|commencer|jouer|c'est parti/i.test(x.textContent) && !x.disabled);
  if (b) b.click();
  return b ? b.textContent.trim().slice(0, 40) : null;
});
await pause(2500);
const enCombat = await p.evaluate(() => ({ plein: !document.body.classList.contains('monde-fenetre') && !document.querySelector('.monde'), main: document.querySelector('#app main')?.className ?? null, hash: location.hash }));
await photo('combat');
console.log('combat :', JSON.stringify({ lance, enCombat }));
verifier(enCombat.plein, 'Combat : il ne prend pas tout l\'écran');
// Attendre le combat lui-même, l'abandonner, passer l'écran de fin : on doit retrouver le monde, au même endroit.
await p.waitForSelector('[data-quitter]', { timeout: 60000 }).catch(() => note('Combat : pas de bouton Abandonner'));
await photo('combat-tapis');
for (let i = 0; i < 12 && (await p.evaluate(() => location.hash !== '#monde' || !window.__monde || !document.querySelector('.monde-toile'))); i++) {
  const fait = await p.evaluate(() => {
    const visibles = [...document.querySelectorAll('button, a')].filter((x) => x.offsetParent !== null && !x.disabled);
    const b = visibles.find((x) => x.matches('[data-quitter]')) ?? visibles.find((x) => /abandonner|quitter|continuer|retour|accueil|menu|passer|fermer|ok|plus tard|suite/i.test(x.textContent));
    if (b) b.click();
    return b ? b.textContent.trim().slice(0, 30) : null;
  });
  console.log('fin de combat, appui :', fait);
  await pause(2500);
  await photo('combat-fin');
}
await p.waitForFunction(() => !!window.__monde && !!document.querySelector('.monde-toile'), null, { timeout: 30000 }).catch(() => note('Après le combat : le monde ne revient pas'));
await pause(1500);
const apresCombat = await etat();
verifier(apresCombat && apresCombat.lieu === avantCombat.lieu && Math.abs(apresCombat.x - avantCombat.x) < 0.01 && Math.abs(apresCombat.z - avantCombat.z) < 0.01, `Après le combat : pas au même endroit (${JSON.stringify(apresCombat)})`);
verifier(await p.evaluate(() => location.hash === '#monde' && !document.body.classList.contains('monde-fenetre')), 'Après le combat : pas revenu au monde');
await photo('apres-combat');

console.log(JSON.stringify({ vus, annonces: [...annonces], avantCombat, defauts, sorties, erreurs, manquants: [...manquants] }, null, 1));
if (sorties.length) console.error('ALERTE : des appels sont sortis vers l\'extérieur (bloqués). À corriger avant tout.');
await navigateur.close();
process.exit(sorties.length || erreurs.length || defauts.length ? 1 : 0);
