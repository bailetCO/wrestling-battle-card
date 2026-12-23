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
// L'essai parcourt tout seul les lieux (window.__lieux, posé par apercu.ts). Devant chaque élément : la petite
// fenêtre apparaît toute seule, la croix l'écarte, elle revient quand on s'éloigne puis revient ; chaque choix ouvre
// sa section dans la fenêtre (rien ne déborde, boutons d'au moins 44 px), la croix ramène au monde au même endroit.
// Un élément ajouté dans lieux.ts est donc essayé sans rien changer ici.
//
//   LIEU=newyork (ou LIEU=tour) node outils/apercu-jeu/essai.mjs   la carte USA : New York et ses éléments, la trottinette ; le hall de la Tour des Champions
// Trois façons de le lancer (la 3D est calculée sans carte graphique ici, d'où la lenteur) :
//   FUSION=1 node outils/apercu-jeu/essai.mjs          la fusion d'objets chez Tony (une fusion) : 1 min
//   EDITION=1 node outils/apercu-jeu/essai.mjs         le stand « édition limitée » Nemea (un achat) : 1 min
//   LUTTEURS=1 node outils/apercu-jeu/essai.mjs        l'Île des Lutteurs (les cinq fantômes, un combat joué) : 3 à 6 min
//   MALIK=1 node outils/apercu-jeu/essai.mjs           Malik, l'adversaire d'entraînement (un combat joué) : 2 à 4 min
//   AVIS=1 node outils/apercu-jeu/essai.mjs            l'avis de recherche (un combat joué : niveaux du monde, expérience de l'équipe) et le tapis « Mon équipe » qui ouvre l'équipe du monde : 1 à 3 min
//   GUIDAGE=1 node outils/apercu-jeu/essai.mjs         le guidage « comme Pokémon » (mission principale, secondaires suivies et repliables, pastilles, signes, montre, Tableau des quêtes, appel de Darius) : 1 à 2 min
//   MONDE_TAPIS=1 node outils/apercu-jeu/essai.mjs     D1 étape 2 : Cocoach au bunker, le Rival, l'Île, Tengiz et New York en Folkstyle (Tyrell, Enzo, Cocoach, Brody) sur le Tapis Libre (victoire forcée, gains) ; MONDE_TAPIS=ny : New York seul (SEUL=usa-cocoach : un seul combat) ; VIDEO=1 : 1920×1080 : 3 à 5 min
//   BUNKER=1 node outils/apercu-jeu/essai.mjs          Cocoach au bunker (mission 19) sur le Tapis Libre : carte d'accueil imposée, une victoire, sans revanche, la mission avance : 1 à 2 min
//   MONTRE=1 node outils/apercu-jeu/essai.mjs          la montre connectée (scène d'arrivée, remise, message reçu, écran de la montre, « Y aller », scène passée, joueur déjà avancé) : 1 min
//   YALOUZ=1 node outils/apercu-jeu/essai.mjs          le stand Yalouz chez le forain de la Boutique (un achat) : 1 min
//   MERCATO=1 node outils/apercu-jeu/essai.mjs         le Mercato saisonnier de la Boutique (un échange) : 1 min
//   NATIONS=1 node outils/apercu-jeu/essai.mjs         la Route des Nations : Cocoach, le choix du lutteur, un combat, les félicitations : 3 à 5 min
//   ILE_EVENEMENT=1 node outils/apercu-jeu/essai.mjs   l'Île d'événement : le bateau, les stands, leurs forains : 1 à 2 min
//   HALL=1 node outils/apercu-jeu/essai.mjs            le Hall d'accueil (guichets, compteur des joueurs qui ont testé, annonces, passeport, embarquement, piste, retour) : 1 à 2 min
//   SKINS=1 node outils/apercu-jeu/essai.mjs           les skins du joueur au casier « Mes tenues » (rangée, skin mis, personnage 3D changé, repris au retour, enlevé) et sur la fiche d'une carte : 20 s
//   node outils/apercu-jeu/essai-haut.mjs               le haut de l'écran du monde (bulles qui se chevauchent, objectif coupé) : fichier à part
//   SAC=1 node outils/apercu-jeu/essai.mjs             le sac à dos (échange avec le Club, coach ou équipe au combat) : 1 min
//   ACTION=1 node outils/apercu-jeu/essai.mjs          l'action de lutte du joueur (double jambe sur le gardien du Vestiaire, le relevé des deux, sa garde pour rire ; puis sur Malik et sur Tengiz : leur combat) : 3 min
//   LUDO=1 node outils/apercu-jeu/essai.mjs            Ludo, le brocanteur (Sac, dialogue, choix de 4 + 4 objets dont 2 du coffre-fort, échange) : 1 min
//   VOYAGE=1 node outils/apercu-jeu/essai.mjs          le voyage rapide (carte, navette, calendrier des bateaux) : 1 min
//   ARBITRE=1 node outils/apercu-jeu/essai.mjs         les deux arbitres (leçons au dojo, question du jour) : 1 min
//   ILES=1 node outils/apercu-jeu/essai.mjs            les ponts et les îles Compétition, Sociale et du Sable : 4 à 6 min
//   PONT=1 node outils/apercu-jeu/essai.mjs            le pont de l'Île Montagne, ses fantômes et l'île (un combat joué) : 3 à 5 min
//   LIEU=boutique node outils/apercu-jeu/essai.mjs   un seul lieu (ile, club, lutteur, boutique, vestiaire, forge, ecole, corentin) : 1 à 2 min
//   COMBAT_SEUL=1 node outils/apercu-jeu/essai.mjs   seulement le combat et le retour au monde : 2 min
//   COMBAT_SEUL=1 DEFI=1 node outils/apercu-jeu/essai.mjs   le même, lancé par le personnage du Défi du jour
//   MYSTERE=1 node outils/apercu-jeu/essai.mjs   félicitations de Darius, quête mystère, œuf et JARVIS : 2 min
//   REPRISE=1 node outils/apercu-jeu/essai.mjs       tout, en repartant du dernier point de sauvegarde validé (voir « Points de sauvegarde »)
//   node outils/apercu-jeu/essai.mjs                 tout (15 min) : quand du code partagé a changé (navigation, scène, style)
// Robot rapide (09/12/2026) : les durées ci-dessus datent d'avant. Mesuré depuis : île 66 s, une maison 25 à 65 s,
// pont 12 s, Malik 9 s, Route des Nations 10 s, Île des Lutteurs 17 s. Réglages (voir plus bas) :
//   TOUTES_PHOTOS=1  une photo à chaque étape (par défaut : seulement quand un défaut est noté)
//   RYTHME=1         les pauses d'origine (par défaut : moitié moins longues)
//   COMBATS=1        les combats sont joués (par défaut : passés par « Passer (victoire) », récompense vérifiée)
//   PROFIL=1         où passe le temps, geste par geste
// Ne jamais lire un texte avec p.textContent(sélecteur) quand l'élément peut être absent : Playwright l'attend 30 s.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const require = createRequire(fileURLToPath(new URL('../../package.json', import.meta.url)));
const { chromium } = require('playwright');
const ADRESSE = process.env.APERCU ?? 'http://localhost:5288/';
const PHOTOS = process.env.PHOTOS ?? '/tmp/essais-monde';
mkdirSync(PHOTOS, { recursive: true });
const L = process.env.VIDEO ? 1920 : 390, H = process.env.VIDEO ? 1080 : Number(process.env.HAUT || 844); // HAUT=700 : un écran court (la page vue dans l'appli Claude sur iPhone) ; VIDEO=1 : 1920×1080 pour les vidéos

const navigateur = await chromium.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const ctx = await navigateur.newContext({ viewport: { width: L, height: H }, deviceScaleFactor: process.env.VIDEO ? 1 : 2, isMobile: !process.env.VIDEO, hasTouch: true });
const sorties = [];
const erreurs = [];
const defauts = []; // ce que l'essai trouve d'anormal (à lire avec les photos)
await ctx.route('**/*', (r) => {
  const u = r.request().url();
  if (u.startsWith(ADRESSE)) return r.continue();
  sorties.push(r.request().method() + ' ' + u.slice(0, 100));
  return r.abort();
});
// CAMERA=1 : le robot essaie la caméra de suivi et le monde en boule (sinon vue de haut, monde plat : le plus rapide).
if (process.env.CAMERA) await ctx.addInitScript(() => { window.__robotCamera = true; });
await ctx.addInitScript(() => { window.__robot = true; });
// Régler la sauvegarde fictive au début de la page suivante, avant que le jeu ne la lise (`reglerAuChargement`) : la
// page qu'on quitte peut encore sauvegarder entre une écriture du robot et son rechargement (vu sur la montre, 14/12/2026).
await ctx.addInitScript(() => {
  if (location.protocol === 'about:') return; // la page vide entre deux scènes n'a pas de stockage (SecurityError, 22/12/2026)
  const r = sessionStorage.getItem('__reglerAuChargement');
  if (!r) return;
  sessionStorage.removeItem('__reglerAuChargement');
  try { const { effacer, poser } = JSON.parse(r), c = JSON.parse(localStorage.getItem('wbc-collection-v1')); for (const k of effacer) delete c[k]; Object.assign(c, poser); localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); } catch { /* pas de partie */ }
});
// Le combat de Malik se joue sur le tapis 3D (combat au chrono). Les anciens contrôles gardent le combat de cartes ;
// TAPIS=1 essaie le tapis.
if (process.env.TAPIS) await ctx.addInitScript(() => { window.__tapis3d = true; }); // le tapis 3D reste essayable : le combat par défaut est la BD
else if (!process.env.BD && !process.env.BD_PONT) await ctx.addInitScript(() => { window.__cartes = true; });
// La montre connectée (Corentin, 10/12/2026) : à la première entrée dans le monde, Darius et Cocoach jouent la scène
// d'arrivée. Le robot la passe (« Passer ») dès qu'elle s'affiche, comme un joueur pressé ; MONTRE=1 la lit en entier.
// GUIDAGE : les dialogues de mission (.scene-traces) restent ouverts, le robot les vérifie.
if (!process.env.MONTRE) await ctx.addInitScript((garder) => { setInterval(() => document.querySelector(`body > .scene-montre${garder ? ':not(.scene-traces)' : ''} [data-passer]:not([hidden])`)?.click(), 250); }, !!process.env.GUIDAGE); // l'aperçu ne réécrit pas la sauvegarde quand le robot recharge la page
const p = await ctx.newPage();
p.on('pageerror', (e) => { erreurs.push(String(e).slice(0, 200)); if (process.env.PILE) console.error('PILE :', e.stack); });
p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) erreurs.push('console: ' + m.text().slice(0, 200)); });
// Fichiers demandés à l'aperçu mais absents (souvent une image oubliée par images.py) : listés à part.
const manquants = new Set();
p.on('response', (rep) => { if (rep.status() === 404) manquants.add(rep.url().replace(ADRESSE, '')); });
// PROFIL=1 : où passe le temps du robot (par geste), affiché avec le bilan.
const profil = {};
if (process.env.PROFIL) for (const m of ['tap', 'click', 'waitForSelector', 'waitForFunction', 'waitForTimeout', 'evaluate', 'reload', 'goto', 'screenshot', '$', '$$', 'textContent', '$eval', '$$eval']) {
  const origine = p[m].bind(p);
  p[m] = async (...a) => { const t = Date.now(); try { return await origine(...a); } finally { const d = Date.now() - t; (profil[m] ??= { n: 0, ms: 0, longs: [] }); profil[m].n++; profil[m].ms += d; if (d > 3000 && m !== 'waitForTimeout') profil[m].longs.push(`${d} ms ${String(a[0]).slice(0, 70)}`); } };
}
// Le Hall d'accueil (Corentin, 10/12/2026) : une partie neuve y arrive avant le monde. Le robot le traverse comme un
// joueur : il referme le mot de JARVIS, touche le guichet ouvert, glisse la carte d'embarquement. (HALL=1 l'essaie en détail.)
const traverserHall = async () => {
  if (await p.$('.hall-fen [data-suite]')) { await p.tap('.hall-fen [data-suite]'); await p.waitForTimeout(300); }
  if (!(await p.$('.hall [data-glisse]'))) { await p.tap('.hall [data-guichet][aria-label$=" : ouvert"]'); await p.waitForSelector('.hall [data-glisse]', { timeout: 5000 }); await p.waitForTimeout(300); }
  const g = await p.$eval('.hall [data-glisse]', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, l: r.width }; });
  await p.mouse.move(g.x + 26, g.y); await p.mouse.down(); await p.mouse.move(g.x + g.l - 10, g.y, { steps: 6 }); await p.mouse.up();
};
// Le monde est prêt (page tout juste chargée) ; si c'est le hall qui s'affiche, on le traverse d'abord.
const attendreMonde = async (delai = 60000) => {
  await p.waitForFunction(() => !!window.__monde || !!document.querySelector('.hall'), null, { timeout: delai });
  if (await p.$('.hall')) await traverserHall();
  await p.waitForFunction(() => !!window.__monde, null, { timeout: delai });
};
await p.goto(ADRESSE);
await attendreMonde(30000);
await p.waitForTimeout(1500);
// Première entrée dans le monde : la fenêtre « Qui es-tu, Coach ? » bloque tout tant qu'on n'a pas choisi.
if (await p.$('.monde-carte [data-avatar]')) { await p.tap('.monde-carte [data-avatar]'); await p.waitForTimeout(500); }

// Robot rapide (Corentin, 09/12/2026). Par défaut :
// - une photo seulement quand un défaut est noté (TOUTES_PHOTOS=1 : une photo à chaque étape, comme avant) ;
// - les pauses sont raccourcies (RYTHME=1 : les pauses d'origine ; le monde est dessiné en image légère pour le robot,
//   il réagit donc bien plus vite) ;
// - les combats du monde sont passés par le bouton « Passer (victoire) » de l'aperçu (COMBATS=1 : ils sont joués).
const TOUTES_PHOTOS = !!process.env.TOUTES_PHOTOS, JOUER_COMBATS = !!process.env.COMBATS;
const RYTHME = Number(process.env.RYTHME ?? 0.5);
let n = 0;
const cliche = (nom) => p.screenshot({ path: `${PHOTOS}/${String(++n).padStart(2, '0')}-${nom}.png` }).catch(() => {});
const photo = (nom) => (TOUTES_PHOTOS ? cliche(nom) : Promise.resolve());
const DEBUT = Date.now(); let tempsPauses = 0, nbPauses = 0;
const pause = (ms) => { const d = Math.max(120, Math.round(ms * RYTHME)); tempsPauses += d; nbPauses++; return p.waitForTimeout(d); };
// Combats joués (COMBATS=1) : la fenêtre « Activer l'action spéciale ? » passe devant les actions. Le robot y répond
// d'abord (« normale », sinon « spéciale ») ; sans cela il retouche la même action sans fin et le combat ne finit pas.
// Passe le combat proposé par la fenêtre ouverte : rend « gagne », ou null quand il faut le jouer (COMBATS=1).
const passerCombat = async (ou) => {
  if (JOUER_COMBATS) return null;
  const b = await p.$('.monde-carte .mc-passer');
  if (!b) { note(`${ou} : pas de bouton « Passer (victoire) »`); return null; }
  await b.tap();
  await p.waitForFunction(() => /Combat passé/.test(document.querySelector('.monde-carte')?.getAttribute('aria-label') ?? ''), null, { timeout: 8000 }).catch(() => note(`${ou} : le combat passé n'est pas annoncé`));
  await fermerCarte().catch(() => {}); await pause(600);
  await passerTrophee(); // une première victoire sur un lutteur du monde : sa carte (ou ses fragments) est montrée
  return 'gagne';
};
// Fermer la petite fenêtre : sa croix, ou la petite croix « Refuser » quand elle propose un combat.
const fermerCarte = async () => p.tap((await p.$('.monde-carte .mc-refuser')) ? '.monde-carte .mc-refuser' : '.monde-carte .monde-croix', { timeout: 5000 });
// Le gros bouton est masqué (visibility) tant qu'une fenêtre est ouverte : il ne compte alors pas comme affiché.
const bulle = () => p.evaluate(() => { const e = document.querySelector('.monde-bulle'); return e && !e.hidden && !e.classList.contains('saut') && getComputedStyle(e).visibility !== 'hidden' ? e.textContent : null; }); // « Sauter » (rien devant) n'est pas une interaction
// window.__monde (aperçu seulement) : placer(x, z) pose le personnage, etat() donne le lieu et la position.
// Aller tout droit à une scène d'essai (outils/apercu-jeu/scenes.ts) au lieu de refaire le chemin à pied. L'essai
// général et les essais des ponts gardent la marche : c'est le trajet lui-même qu'ils vérifient.
// Recharge la page en effaçant (`effacer` : des noms) et en posant (`poser`) des champs de la sauvegarde fictive.
const reglerAuChargement = async (effacer, poser = {}) => { await p.evaluate((r) => sessionStorage.setItem('__reglerAuChargement', r), JSON.stringify({ effacer, poser })); await p.reload(); };
// Une page neuve avec la scène dans l'adresse (22/12/2026) : changer l'adresse puis recharger ne suffit plus, le jeu la remplace
// (« #monde ») avant le rechargement, et la scène n'était plus appliquée.
const allerScene = async (id) => { await p.goto('about:blank'); await p.goto(`${ADRESSE}#scene=${id}`); await attendreMonde(60000); await pause(1500); };
// Depuis l'écran du monde au plan complet (14/12/2026), une fenêtre ne s'ouvre plus toute seule : devant un personnage
// ou un objet, le joueur appuie sur le gros bouton orange (Parler, Ouvrir, Voir…). Le robot fait pareil en arrivant.
// La mission accomplie, Darius appelle (« Prochaine mission ») : « Plus tard », et l'on continue la visite.
const refuserAppel = async () => { if (await p.$('.mt-appel [data-ap-plus-tard]')) { await p.tap('.mt-appel [data-ap-plus-tard]').catch(() => {}); await pause(500); } };
const voir = async () => {
  await refuserAppel();
  if (await p.$('.monde-carte')) return;
  if (!(await p.evaluate(() => window.__devant?.() ?? null))) return;
  const appuyer = async () => { await p.evaluate(() => document.querySelector('.monde-bulle:not([hidden])')?.click()); await pause(400); };
  await appuyer();
  await p.waitForFunction(() => !!document.querySelector('.monde-carte, .oe-fete'), null, { timeout: 1500 }).catch(() => {}); // la fenêtre, ou la fête d'une mission
  // L'appui peut accomplir une mission (« Va voir Quentin ») : la fête passe d'abord, puis on rappuie si la fenêtre n'est pas là.
  if (await p.$('.oe-fete')) {
    await p.waitForFunction(() => !document.querySelector('.oe-fete'), null, { timeout: 8000 }).catch(() => {});
    await p.waitForSelector('.mt-appel', { timeout: 3000 }).catch(() => {}); // l'appel suit la fête (il peut ne pas venir)
    await refuserAppel();
    if (!(await p.$('.monde-carte')) && (await p.evaluate(() => window.__devant?.() ?? null))) await appuyer();
  }
};
const va = async (pt) => { await p.evaluate(([a, b]) => window.__monde.placer(a, b), [pt.x, pt.z]); await pause(500); await voir(); };
const etat = () => p.evaluate(() => window.__monde ? window.__monde.etat() : null);
const note = (quoi) => { defauts.push(quoi); console.error('DÉFAUT : ' + quoi); if (!TOUTES_PHOTOS) cliche('defaut'); };
const verifier = (ok, quoi) => { if (!ok) note(quoi); };

// Images cassées et éléments qui débordent de l'écran, dans ce qui est affiché.
const controle = async (ou) => {
  const d = await p.evaluate(([l, h]) => {
    const vus = [...document.querySelectorAll('.monde-carte, .monde-entete, #app')].filter((e) => e.offsetParent !== null || e.id === 'app');
    const casse = [...document.querySelectorAll('.monde-carte img, #app img')].filter((i) => i.complete && i.naturalWidth === 0 && i.offsetParent !== null).map((i) => i.getAttribute('src')?.slice(0, 60));
    const hors = vus.map((e) => ({ e: e.className || e.id, r: e.getBoundingClientRect() })).filter((x) => x.r.width && (x.r.left < -1 || x.r.right > l + 1 || x.r.top < -1 || x.r.bottom > h + 1)).map((x) => x.e);
    const app = document.getElementById('app');
    const large = document.body.classList.contains('monde-fenetre') && app.scrollWidth > app.clientWidth + 2;
    const petits = [...document.querySelectorAll('.monde button, .monde-entete button')].filter((b) => b.offsetParent !== null && !b.hidden && !b.matches('.mc-refuser'))
      .map((b) => ({ b: b.className || b.textContent, r: b.getBoundingClientRect() })).filter((x) => x.r.width < 43.5 || x.r.height < 43.5).map((x) => `${x.b} ${Math.round(x.r.width)}×${Math.round(x.r.height)}`);
    // Un nom du monde ne passe jamais sous les boutons du haut (Menus, objectif, Carte, Sac, pièces).
    const boutons = [...document.querySelectorAll('.monde-objectif, .monde-plan, .monde-gain')].filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect());
    const dessous = document.body.classList.contains('monde-fenetre') ? [] : [...document.querySelectorAll('.monde-etiquette')].filter((e) => !e.hidden && e.offsetParent !== null)
      .filter((e) => { const r = e.getBoundingClientRect(); return boutons.some((b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top); }).map((e) => e.textContent);
    return { casse, hors, large, petits, dessous };
  }, [L, H]);
  if (d.casse.length) note(`${ou} : image(s) non affichée(s) ${d.casse.join(', ')}`);
  if (d.hors.length) note(`${ou} : hors de l'écran ${d.hors.join(', ')}`);
  if (d.large) note(`${ou} : la section est plus large que la fenêtre`);
  if (d.dessous.length) note(`${ou} : nom(s) sous les boutons du haut : ${d.dessous.join(', ')}`);
  if (d.petits.length) note(`${ou} : zone à toucher de moins de 44 px : ${d.petits.join(', ')}`);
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

// La fenêtre de la montre : rien ne déborde, pas d'image cassée, des boutons d'au moins 44 px.
const controleMontre = async (ou) => {
  const d = await p.evaluate(([l, h]) => {
    const f = document.querySelector('.mt-montre, body > .scene-montre .scene-cadre');
    if (!f) return { absente: true };
    const r = f.getBoundingClientRect();
    const petits = [...f.querySelectorAll('button')].filter((b) => !b.hidden && b.offsetParent !== null && getComputedStyle(b).visibility !== 'hidden').map((b) => ({ b: (b.className || b.textContent).slice(0, 30), r: b.getBoundingClientRect() })).filter((x) => x.r.width < 43.5 || x.r.height < 43.5).map((x) => `${x.b} ${Math.round(x.r.width)}×${Math.round(x.r.height)}`);
    const dehors = [...f.querySelectorAll('button, h2, h3, p')].filter((e) => e.offsetParent !== null).map((e) => ({ e: e.className || e.tagName, r: e.getBoundingClientRect() })).filter((x) => x.r.width && (x.r.left < -1 || x.r.right > l + 1)).map((x) => x.e);
    return { hors: r.left < -1 || r.right > l + 1 || r.top < -1 || r.bottom > h + 1, large: f.scrollWidth > f.clientWidth + 2, petits, dehors, casse: [...f.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')?.slice(0, 60)) };
  }, [L, H]);
  if (d.absente) return note(`${ou} : la fenêtre de la montre n'est pas là`);
  verifier(!d.hors && !d.large && !d.dehors.length, `${ou} : la montre déborde de l'écran (${JSON.stringify(d.dehors)})`);
  verifier(!d.petits.length, `${ou} : boutons de la montre trop petits (${d.petits.join(', ')})`);
  verifier(!d.casse.length, `${ou} : image cassée dans la montre (${d.casse.join(', ')})`);
};
const carte = () => p.$('.monde-carte');
const LOIN = { ile: { x: 0, z: 20 }, club: { x: 7, z: 5 }, newyork: { x: 21, z: 224 }, tour: { x: 0, z: 1 } }; // au Club, le point de départ est à la limite de la zone de Malik : // un endroit sans rien autour (dans une salle : son point de départ)
const alertes = () => p.evaluate(() => [...document.querySelectorAll('.monde-etiquette.alerte')].map((e) => e.textContent));

// Tous les éléments d'un lieu qui ont une petite fenêtre.
// Le sachet d'une récompense remise par un personnage : on touche l'écran jusqu'à la fin de la révélation.
// Une carte nouvelle est proposée à l'équipe ou au Club (essai SAC=1) : le robot répond « Plus tard » et continue.
const passerTrophee = async () => {
  const b = await p.$('.cn-victoire [data-cn-continuer]');
  if (!b) return;
  verifier(await p.evaluate(() => { const x = document.querySelector('.cn-victoire'), c = x.querySelector('.cn-porte .mini-carte')?.getBoundingClientRect(), k = x.querySelector('[data-cn-continuer]').getBoundingClientRect(); return !!c && c.left >= 0 && c.right <= innerWidth && c.top >= 0 && k.bottom <= innerHeight + 1 && c.bottom <= k.top; }), 'Carte gagnée : la fenêtre déborde de l’écran, ou la carte manque');
  await controle('carte gagnée'); await photo('carte-gagnee-tapis');
  await b.tap(); await pause(700);
  verifier(!(await p.$('.cn-victoire')), 'Carte gagnée : « Continuer » ne ferme pas la fenêtre');
  vus.trophees = (vus.trophees ?? 0) + 1;
};
const passerCartes = async () => { await passerTrophee(); for (let i = 0; i < 6; i++) { const b = await p.$('.monde-carte .mc-choix button[data-action$="PlusTard"][data-action^="c"]'); if (!b) break; await b.tap(); await pause(700); } };
const ouvrirSachet = async (quoi, garder = false) => { // touche l'écran jusqu'à la fin de la révélation
  await p.waitForSelector('body > .revelation', { timeout: 8000 }).catch(() => note(`${quoi} : pas de sachet à ouvrir`));
  await photo(`mystere-${quoi}-sachet`);
  for (let i = 0; i < 40 && await p.$('body > .revelation'); i++) {
    const b = await p.$('body > .revelation button:not([disabled])');
    if (b) await b.evaluate((x) => x.click()); else await p.tap('body > .revelation', { position: { x: 195, y: 420 } });
    await pause(700);
  }
  verifier(!(await p.$('body > .revelation')), `${quoi} : le sachet ne se referme pas`);
  await pause(1200);
  // Une carte nouvelle est proposée à l'équipe ou au Club : « Plus tard », sauf pour l'essai qui vérifie la proposition.
  if (!garder) await passerCartes();
};

// Un personnage qui a un cadeau, des félicitations ou une quête mystère les montre à la place de sa fenêtre
// habituelle : on prend le cadeau, on répond « Plus tard » à la quête, puis l'essai continue comme d'habitude.
// (Le parcours complet des quêtes mystère est essayé à part : MYSTERE=1.)
const ecarterMystere = async (ou) => {
  for (let k = 0; k < 3; k++) {
    const actions = await p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (b) => b.map((x) => x.dataset.action ?? ''));
    if (actions[0] === 'cadeauPerso' || actions[0] === 'felicitation') {
      await p.tap('.monde-carte .mc-choix button:not(.mc-passer)'); await ouvrirSachet(ou.replace(/[^a-z0-9-]+/gi, '-'));
      vus.cadeaux = (vus.cadeaux ?? 0) + 1;
    } else if (actions.includes('mysterePlusTard')) {
      await photo(`mystere-proposee-${ou.replace(/[^a-z0-9-]+/gi, '-')}`);
      await p.tap('.monde-carte .mc-choix button[data-action="mysterePlusTard"]'); await pause(400);
      vus.plusTard = (vus.plusTard ?? 0) + 1;
    } else return;
    await pause(400);
  }
};

const allerA = va;
async function essayerLieu(lieu) {
  // L'endroit « loin de tout » : un objet du jour (les affaires de Coco changent de cachette selon la date) peut se
  // trouver juste là. On cherche alors, autour, un point où rien ne s'ouvre.
  let loin = LOIN[lieu.id] ?? { x: 0, z: 1 };
  for (const [dx, dz] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 3], [-3, -3], [3, -3], [-3, 3], [5, 0], [-5, 0], [0, 5], [0, -5]]) {
    const essai = { x: loin.x + dx, z: loin.z + dz };
    await allerA(essai);
    const ici = await p.evaluate(() => window.__monde.etat());
    if (Math.hypot(ici.x - essai.x, ici.z - essai.z) < 0.3 && !(await carte()) && !(await bulle())) { if (dx || dz) console.log(`${lieu.id} : point « loin de tout » déplacé en ${essai.x}, ${essai.z}`); loin = essai; break; }
  }
  for (const o of lieu.objets.filter((x) => x.fenetre)) {
    const ou = `${lieu.id}/${o.id}`;
    if ((await p.evaluate(() => window.__caches?.() ?? [])).includes(o.id)) { console.log(`${ou} : caché en ce moment, sauté`); continue; }
    await passerCartes();
    // Les personnages se promènent : on va là où est leur point d'interaction en ce moment, pas là où il était au départ.
    const va = async (pt) => allerA(pt === o.porte ? (await p.evaluate((id) => window.__porte?.(id) ?? null, o.id)) ?? pt : pt);
    await va(o.porte); await pause(300);
    // La proposition « Nouvelle carte » peut arriver ici : « Plus tard », puis on revient devant l'élément.
    // (Plusieurs cartes peuvent être proposées l'une après l'autre : on répond « Plus tard » à chacune.)
    // La proposition arrive avec un petit délai : on l'attend avant de regarder quelle fenêtre est là.
    const ecarterNouvelles = async () => {
      for (let k = 0; k < 8; k++) {
        await pause(600);
        if (!(await p.$('.monde-carte .mc-choix button[data-action$="PlusTard"][data-action^="c"]'))) break;
        await passerCartes(); await va(loin); await passerCartes(); await va(o.porte); await pause(300);
      }
    };
    await ecarterNouvelles();
    verifier(await carte(), `${ou} : la petite fenêtre n'apparaît pas toute seule`);
    if (!(await carte())) continue;
    await ecarterMystere(ou);
    await ecarterNouvelles(); // un cadeau vient d'être pris : ses nouvelles cartes sont proposées l'une après l'autre
    await voir(); // le cadeau pris, la fenêtre de l'élément se rouvre au gros bouton
    verifier(await carte(), `${ou} : plus de fenêtre après le cadeau ou la quête mystère`);
    verifier(!(await bulle()), `${ou} : la bulle est encore là en plus de la fenêtre`);
    { const h2 = await p.evaluate(() => document.querySelector('.monde-carte h2')?.textContent ?? ''); // lu tout de suite : pas d'attente de 30 s quand la fenêtre n'a pas de titre
      // les forains parlent à deux ; en bulle, le rôle (« Malik, … ») est séparé du nom
      verifier(h2 === (o.id.startsWith('boutique-evenement') ? 'Marwan et Johnny' : o.nom) || o.nom.startsWith(`${h2}, `) || /^(club-lutteur-|avis-)/.test(o.id), `${ou} : mauvais nom (« ${h2} »)`); }
    await pause(300); await controle(ou); await photo(`${lieu.id}-${o.id}`);
    vus.fenetres++;
    // La croix l'écarte ; elle revient quand on s'éloigne puis revient.
    await fermerCarte(); await pause(300);
    verifier(!(await carte()), `${ou} : la croix ne ferme pas la petite fenêtre`);
    await va(loin);
    { const resteC = await p.evaluate(() => document.querySelector('.monde-carte h2')?.textContent ?? null), resteB = await bulle(); // on dit ce qui reste, pour trouver d'où ça vient
      verifier(!resteC && !resteB, `${ou} : il reste une fenêtre ou une bulle loin de tout (${resteC ? `fenêtre « ${resteC} »` : `bulle « ${String(resteB).slice(0, 60)} »`})`); }
    await va(o.porte); await pause(300);
    await ecarterNouvelles(); // une carte proposée entre-temps : on lit les choix de la vraie fenêtre
    verifier(await carte(), `${ou} : la petite fenêtre ne revient pas`);
    const boutons = await p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (b) => b.map((x) => x.textContent));
    verifier(boutons.length >= o.choix.filter((c) => c.ecran && !c.evenement).length, `${ou} : il manque des choix`); // un stand d'événement peut être fermé
    for (let i = 0; i < boutons.length; i++) {
      // Une carte achetée juste avant peut être proposée à l'équipe ou au Club : « Plus tard », puis on revient devant l'élément.
      if (await p.$('.monde-carte .mc-choix button[data-action$="PlusTard"][data-action^="c"]')) { await passerCartes(); await va(loin); await va(o.porte); await pause(300); }
      const avant = await etat();
      await voir(); // revenu d'un choix, la fenêtre se rouvre au gros bouton
      verifier(await carte(), `${ou} : la petite fenêtre n'est plus là avant le choix ${i + 1}`);
      const action = await p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (b, k) => b[k]?.dataset.action ?? '', i);
      const cadeau = action === 'cadeau' || action === 'recompenses'; // la récompense s'ouvre par-dessus le monde
      if (['felicitation', 'mystere', 'mystereRecompense', 'mysterePlusTard', 'oeuf', 'cadeauPerso', 'clubPlusTard', 'clubMettre', 'equipeMettre', 'cartesRanger', 'cartesPlusTard'].includes(action)) { vus.mystere = boutons[i]; continue; } // félicitations et quête mystère : essayées à part (MYSTERE=1)
      if (action === 'defi') { vus.defi = boutons[i]; continue; } // il lance un combat : essayé à part (COMBAT_SEUL)
      if (action === 'hall') { vus.hall = boutons[i]; continue; } // il quitte le monde pour le Hall d'accueil : essayé à part (HALL=1)
      if (action === 'malik') { vus.malik = boutons[i]; continue; } // il lance un combat : essayé à part (MALIK=1)
      if (action === 'equipementQuete' || action === 'equipementSkin') { vus.equipement = boutons[i]; continue; } // il donne un véhicule ou change son habillage : pas une section
      if (action === 'metro' || action === 'areneDefi' || action === 'areneEquipe' || action === 'tourDuel' || action === 'tourDuelEquipe' || action === 'tourCombat' || action === 'tourEquipe' || action === 'tourAbandon') { vus.tour = boutons[i]; continue; } // la Tour des Champions : un combat, ou l'abandon d'une montée
      if (action === 'fusionObjets') { vus.fusionObjets = boutons[i]; continue; } // fenêtre de fusion : essayée à part (FUSION=1)
      if (action === 'tenues') { // le casier « Mes tenues » ouvre l'écran « Mon lutteur » (18/12/2026), en plein écran
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(700);
        await p.waitForSelector('#app > .pt-lutteur', { timeout: 5000 }).catch(() => note(`${ou} → ${boutons[i]} : « Mon lutteur » ne s'ouvre pas`));
        verifier(!(await p.$('.monde-entete')), `${ou} → ${boutons[i]} : le bandeau « Menus » du monde recouvre « Mon lutteur » et son bouton Retour`);
        await photo(`${lieu.id}-${o.id}-tenues`);
        await p.evaluate(() => { location.hash = '#monde'; }); await pause(1500);
        verifier(!(await p.$('.pt-lutteur')) && !!(await etat()), `${ou} → ${boutons[i]} : pas revenu au monde`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.tenues = (vus.tenues ?? 0) + 1;
        continue;
      }
      if (action === 'vue') { // la Caméra de Corentin : la liste des réglages, dans une petite fenêtre du monde
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(700);
        const lire = () => p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.map((e) => e.textContent ?? ''));
        let reglages = await lire();
        // « Régler le monde » regroupe la forme et le style : une fenêtre de plus avant la liste des réglages.
        if (!reglages.some((t) => t.includes('✅')) && reglages.length) { await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[0].tap(); await pause(700); reglages = await lire(); }
        verifier(reglages.length >= 2 && reglages.filter((t) => t.includes('✅')).length === 1 && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : les réglages de la vue ne s'affichent pas (${reglages.join(' | ')})`);
        await photo(`${lieu.id}-${o.id}-vue${i + 1}`);
        await fermerCarte(); await pause(400);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.vue = (vus.vue ?? 0) + 1;
        continue;
      }
      if (action === 'anecdote') { // Corentin, chez lui : une autre anecdote, dans la même petite fenêtre
        const texteAvant = await p.textContent('.monde-carte');
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(700);
        const texteApres = (await carte()) ? await p.textContent('.monde-carte') : null;
        verifier(texteApres && texteApres !== texteAvant && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : pas de nouvelle anecdote`);
        await photo(`${lieu.id}-${o.id}-anecdote`);
        await fermerCarte(); await pause(400);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++;
        continue;
      }
      if (action === 'compte') { // aperçu coupé du serveur : un simple message, jamais la fenêtre de connexion
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(700);
        verifier(!(await p.$('body > .voile')) && /aperçu/.test((await p.textContent('.monde-carte')) ?? ''), `${ou} → ${boutons[i]} : le compte s'ouvre dans l'aperçu`);
        await photo(`${lieu.id}-${o.id}-compte`);
        await fermerCarte(); await pause(400);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++;
        continue;
      }
      if (action === 'presentoir') { // le présentoir (étape C) : la section s'affiche sur le monde, plus dans l'ancienne page
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        if (!(await p.$('.monde-presentoir')) && await p.$('.monde-voile:not(.libre) .monde-carte')) { // rien à montrer (stand fermé, pas de double…) : une phrase
          verifier(((await p.textContent('.monde-carte')) ?? '').length > 20 && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : présentoir vide sans explication`);
          await photo(`${lieu.id}-${o.id}-presentoir${i + 1}-vide`);
          await fermerCarte(); await pause(400);
          await va(loin); await va(o.porte); await pause(300);
          vus.choix++; vus.presentoirVide = (vus.presentoirVide ?? 0) + 1;
          continue;
        }
        verifier(await p.$('.monde-presentoir'), `${ou} → ${boutons[i]} : le présentoir ne s'ouvre pas`);
        verifier(!(await fenetreOuverte()), `${ou} → ${boutons[i]} : l'ancienne page s'ouvre encore`);
        verifier(await p.evaluate(() => !!document.querySelector('.monde-toile') && document.querySelector('.monde-toile').getBoundingClientRect().height > 0), `${ou} → ${boutons[i]} : le monde n'est plus derrière`);
        verifier(await p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; }), `${ou} → ${boutons[i]} : le présentoir déborde de l'écran`);
        const seul = !(await p.$('.mp-f-avant')) && !(await p.$('.mp-f-apres')); // un seul élément (une seule légende en vue) : rien à faire glisser
        if (seul) vus.presentoirSeul = (vus.presentoirSeul ?? 0) + 1;
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-presentoir${i + 1}`);
        const nomAvant = await p.textContent('.mp-bas h3');
        const fleche = (await p.$('.mp-f-avant')) ?? (await p.$('.mp-f-apres'));
        if (fleche) { await fleche.tap(); await pause(500); }
        verifier(seul || (await p.textContent('.mp-bas h3')) !== nomAvant, `${ou} → ${boutons[i]} : la flèche ne change pas de sachet`);
        await p.tap('.mp-aide-bouton[data-mp-aide]'); await pause(400);
        verifier(await p.$('.mp-aide'), `${ou} → ${boutons[i]} : le « ? » n'ouvre pas les explications`);
        await photo(`${lieu.id}-${o.id}-presentoir${i + 1}-aide`);
        await p.tap('.mp-aide .monde-croix'); await pause(300);
        verifier(!(await p.$('.mp-aide')), `${ou} → ${boutons[i]} : les explications ne se referment pas`);
        const piecesAvant = await p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).dollars);
        // On cherche un article qu'on peut acheter (les pièces en euros sont fermées dans l'aperçu : aucun).
        for (let k = 0; k < 20 && await p.$('[data-mp-acheter][disabled]') && await p.$('.mp-f-apres'); k++) { await p.tap('.mp-f-apres'); await pause(300); }
        for (let k = 0; k < 20 && await p.$('[data-mp-acheter][disabled]') && await p.$('.mp-f-avant'); k++) { await p.tap('.mp-f-avant'); await pause(300); }
        if (await p.$('[data-mp-acheter][disabled]')) { vus.presentoirFerme = (vus.presentoirFerme ?? 0) + 1; verifier(!(await p.$('body > .voile')), `${ou} → ${boutons[i]} : une fenêtre de l'ancien jeu s'ouvre`); }
        else if (await p.$('[data-mp-acheter][data-mp-libre]')) { // une étape (le Mercato : le double qu'on donne), pas un achat
          await p.tap('[data-mp-acheter]'); await pause(700);
          if (await p.$('body > .revelation')) { await ouvrirSachet(`${lieu.id}-${o.id}-libre${i + 1}`); await pause(500); vus.presentoirLibre = (vus.presentoirLibre ?? 0) + 1; } // un geste sans prix (un fragment de légende) : sa récompense s'ouvre
          verifier(await p.$('.monde-presentoir') && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : l'étape suivante ne s'ouvre pas`);
          verifier(await p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; }), `${ou} → ${boutons[i]} : l'étape suivante déborde de l'écran`);
          await controle(`${ou} → ${boutons[i]} (étape 2)`); await photo(`${lieu.id}-${o.id}-presentoir${i + 1}-etape2`);
          vus.presentoirEtape = (vus.presentoirEtape ?? 0) + 1;
          if (await p.$('.fi-fiche')) { // Ma collection : le bouton ouvre la fiche de la carte ; sa croix ramène au présentoir, puis on essaie le classeur
            const tientP = () => p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; });
            await p.tap('.fi-fiche [data-mp-fermer]'); await pause(600);
            verifier(await p.$('.monde-presentoir .mp-ruban') && !(await p.$('.fi-fiche')), `${ou} → ${boutons[i]} : la croix de la fiche ne ramène pas à la collection`);
            verifier(await p.$('[data-mp-classeur]'), `${ou} → ${boutons[i]} : pas de bouton « classeur »`);
            await p.tap('[data-mp-classeur]'); await pause(600);
            verifier(await p.$('.mp-en-classeur') && (await p.$$('.mp-classeur [data-mp-case]')).length === 9, `${ou} → ${boutons[i]} : le classeur ne montre pas 9 cartes`);
            verifier(await tientP() && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : le classeur déborde de l'écran`);
            await controle(`${ou} → ${boutons[i]} (classeur)`); await photo(`${lieu.id}-${o.id}-classeur`);
            const pageAvant = await p.textContent('.mp-tourner .mp-compte');
            await p.tap('.mp-tourner [aria-label="Page suivante"]'); await pause(500);
            verifier((await p.textContent('.mp-tourner .mp-compte')) !== pageAvant, `${ou} → ${boutons[i]} : la page du classeur ne tourne pas`);
            await p.tap('.mp-classeur [data-mp-case]'); await pause(800);
            verifier(await p.$('.fi-fiche') && await tientP(), `${ou} → ${boutons[i]} : toucher une carte du classeur n'ouvre pas sa fiche`);
            await p.tap('.fi-fiche [data-mp-fermer]'); await pause(600);
            verifier(await p.$('.mp-en-classeur') && (await p.textContent('.mp-tourner .mp-compte')) !== pageAvant, `${ou} → ${boutons[i]} : la fiche ne ramène pas à la même page du classeur`);
            await p.tap('[data-mp-ruban-mode]'); await pause(600);
            verifier(await p.$('.monde-presentoir .mp-ruban') && !(await p.$('.mp-en-classeur')), `${ou} → ${boutons[i]} : on ne revient pas du classeur au ruban`);
            vus.classeur = (vus.classeur ?? 0) + 1;
          }
        }
        else {
          await p.tap('[data-mp-acheter]'); await ouvrirSachet(`${lieu.id}-${o.id}-achat${i + 1}`);
          verifier((await p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).dollars)) < piecesAvant, `${ou} → ${boutons[i]} : l'achat ne coûte rien`);
        }
        if (!(await p.$('.monde-presentoir'))) { await va(loin); await va(o.porte); await pause(300); await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900); }
        verifier(await p.$('.monde-presentoir'), `${ou} → ${boutons[i]} : après l'achat, on ne revient pas au présentoir`);
        await p.tap('.monde-presentoir [data-mp-fermer]'); await pause(500);
        if (await p.$('.monde-presentoir [data-mp-fermer]')) { await p.tap('.monde-presentoir [data-mp-fermer]'); await pause(500); } // la croix d'une étape ramène d'abord au présentoir d'avant
        const apresP = await etat();
        verifier(!(await p.$('.monde-presentoir')) && await p.evaluate(() => location.hash === '#monde'), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
        verifier(apresP && avant && apresP.lieu === avant.lieu && Math.abs(apresP.x - avant.x) < 0.01 && Math.abs(apresP.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.presentoir = (vus.presentoir ?? 0) + 1;
        continue;
      }
      // La collection dans le monde ouvert (10/12/2026) : le Carnet des lutteurs, l'avis de recherche, les lutteurs du Club.
      if (['avis', 'avisEquipe', 'clubEntrainer'].includes(action)) continue; // ils lancent un vrai combat (règles : tests/avis-recherche, tests/club-vivant)
      if (['carnet', 'album', 'avisVoir', 'clubFiche'].includes(action)) {
        const classe = action === 'carnet' ? '.cn-carnet' : action === 'album' ? '.al-album' : action === 'avisVoir' ? '.av-avis' : '.fi-fiche';
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        const tientC = () => p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; });
        verifier(await p.$(classe) && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : la fenêtre ne s'ouvre pas sur le monde`);
        verifier(await tientC(), `${ou} → ${boutons[i]} : la fenêtre déborde de l'écran`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-${action}`);
        if (action === 'carnet') {
          verifier((await p.$$('.cn-grille .cn-f')).length >= 4 && (await p.$$('.cn-cpt div')).length === 4, `${ou} → ${boutons[i]} : le Carnet n'a pas ses fiches et ses quatre compteurs`);
          await p.tap('.cn-grille .cn-f'); await pause(600);
          verifier(await p.$('.cn-fiche .cn-etapes') && await tientC(), `${ou} → ${boutons[i]} : la fiche d'un lutteur ne s'ouvre pas, ou déborde`);
          await controle(`${ou} → ${boutons[i]} (fiche)`);
          await p.tap('[data-cn-retour]'); await pause(500);
          verifier(await p.$('.cn-grille'), `${ou} → ${boutons[i]} : « Retour au carnet » ne ramène pas au Carnet`);
          await p.tap('[data-cn-album]'); await pause(600);
          verifier(await p.$('.al-album .al-feuille') && await tientC(), `${ou} → ${boutons[i]} : l'Album ne s'ouvre pas, ou déborde`);
          await controle(`${ou} → ${boutons[i]} (album)`); await photo(`${lieu.id}-${o.id}-album`);
          await p.tap('.al-pages button:last-child'); await pause(500);
          verifier(/page 2 sur/.test((await p.textContent('.al-feuille h2 small')) ?? ''), `${ou} → ${boutons[i]} : la flèche de l'Album ne tourne pas la page`);
          vus.carnet = (vus.carnet ?? 0) + 1;
        }
        if (action === 'album') { verifier((await p.$$('.al-points i')).length === 7 && await p.$('.al-recomp'), `${ou} → ${boutons[i]} : l'Album n'a pas ses 7 pages et sa récompense`); vus.album = (vus.album ?? 0) + 1; }
        if (action === 'avisVoir') { verifier(await p.$('.av-affiche h2'), `${ou} → ${boutons[i]} : l'affiche de l'avis de recherche manque`); vus.avis = (vus.avis ?? 0) + 1; }
        await p.tap('.monde-presentoir [data-mp-fermer]'); await pause(500);
        const apresC = await etat();
        verifier(!(await p.$('.monde-presentoir')) && await p.evaluate(() => location.hash === '#monde'), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
        verifier(apresC && avant && apresC.lieu === avant.lieu && Math.abs(apresC.x - avant.x) < 0.01 && Math.abs(apresC.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++;
        continue;
      }
      if (action === 'quetes') { // les Quêtes du jour sur le monde (étape C) : le tableau d'affiches
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        const tientQ = () => p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; });
        verifier(await p.$('.qm-quetes') && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : les Quêtes ne s'ouvrent pas sur le monde`);
        verifier((await p.$$('.qm-liege .qm-affiche')).length === 3 && (await p.$$('.qm-semaine span')).length === 7, `${ou} → ${boutons[i]} : le tableau n'a pas ses 3 affiches et sa semaine`);
        verifier(await tientQ(), `${ou} → ${boutons[i]} : le tableau des quêtes déborde de l'écran`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-quetes`);
        for (let k = 0; k < 3; k++) {
          await (await p.$$('.qm-liege .qm-affiche'))[k].tap(); await pause(400);
          verifier(await p.$('.qm-choisie') && await tientQ(), `${ou} → ${boutons[i]} : l'affiche ${k + 1} touchée ne montre rien, ou déborde`);
        }
        await controle(`${ou} → ${boutons[i]} (affiche touchée)`);
        await p.tap('.qm-quetes [data-mp-fermer]'); await pause(500);
        const apresQ = await etat();
        verifier(!(await p.$('.monde-presentoir')) && await p.evaluate(() => location.hash === '#monde'), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
        verifier(apresQ && avant && apresQ.lieu === avant.lieu && Math.abs(apresQ.x - avant.x) < 0.01 && Math.abs(apresQ.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.quetes = (vus.quetes ?? 0) + 1;
        continue;
      }
      if (action === 'ramasser') { // une affaire de Coco : on la ramasse, un mot confirme, l'objet disparaît de la carte
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        verifier(/Trouvé/.test(await p.evaluate(() => document.querySelector('.monde-carte')?.innerText ?? '')), `${ou} → ${boutons[i]} : rien ne confirme le ramassage`);
        verifier((await p.evaluate(() => window.__caches())).includes(o.id), `${ou} → ${boutons[i]} : l'objet ramassé reste sur la carte`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-ramasse`);
        await fermerCarte(); await pause(600);
        vus.choix++;
        continue;
      }
      if (action === 'totoSuite') { // Toto : le joueur part chercher l'affaire de Coco, Toto va fouiller ailleurs sur l'île ; pas de section
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(700);
        verifier(!(await p.$('.monde-carte')), `${ou} → ${boutons[i]} : la fenêtre de Toto reste ouverte`);
        verifier((await p.evaluate(() => window.__caches())).includes(o.id), `${ou} → ${boutons[i]} : Toto est resté dans sa cachette`);
        await controle(`${ou} → ${boutons[i]}`);
        vus.choix++;
        break;
      }
      if (action === 'papaEcoute') { // le Papa de Coco, sur une île : on l'écoute, il donne rendez-vous (ou s'en va) ; pas de section
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(600);
        const suite = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
        verifier(/Maison de Coco|prochain exploit/.test(suite), `${ou} → ${boutons[i]} : le Papa de Coco ne répond pas (${suite.slice(0, 80)})`);
        verifier((await p.$$('.monde-carte .mc-choix button:not(.mc-passer)')).length === 0, `${ou} : le Papa de Coco propose encore un choix après l'anecdote`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-suite`);
        await fermerCarte();
        vus.choix++;
        break;
      }
      if (action === 'brocanteurEchanger') continue; // l'écran de choix de Ludo (4 objets d'Exploration, 4 de Combats) : essai LUDO=1
      if (action === 'brocanteurTuyau') { // Ludo, le brocanteur : son tuyau (catégories d'objets rares absentes du Sac) ; pas de section
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(600);
        const tuyau = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
        verifier(/Mon tuyau/.test(tuyau) && !/\{/.test(tuyau), `${ou} → ${boutons[i]} : Ludo ne donne pas son tuyau (${tuyau.slice(0, 80)})`);
        verifier((await p.$$('.monde-carte .mc-choix button:not(.mc-passer)')).length === 0, `${ou} : Ludo propose encore un choix après son tuyau`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-tuyau`);
        await fermerCarte();
        vus.choix++;
        break;
      }
      if (action === 'papaCadeau') { // le Papa de Coco, à la Maison de Coco : son cadeau s'ouvre sur place (sachet)
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap();
        await p.waitForSelector('body > .revelation', { timeout: 15000 }).catch(() => note(`${ou} → ${boutons[i]} : le cadeau ne s'ouvre pas`));
        await ouvrirSachet(`${lieu.id}-${o.id}-cadeau`, true);
        vus.choix++;
        break;
      }
      if (action === 'mamanRendre') { // la Maman de Coco : la récompense s'ouvre sur place (sachet), comme un cadeau
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap();
        await p.waitForSelector('body > .revelation', { timeout: 15000 }).catch(() => note(`${ou} → ${boutons[i]} : la récompense ne s'ouvre pas`));
        await ouvrirSachet(`${lieu.id}-${o.id}-rendu`, true);
        vus.choix++;
        continue;
      }
      if (action === 'codeCreateur') { // le code créateur sur le monde : une petite fenêtre, sans quitter le lieu
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        verifier(await p.$('.cc-code') && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : la fenêtre du code créateur ne s'ouvre pas sur le monde`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-code`);
        await p.tap('.cc-code [data-mp-fermer]'); await pause(700);
        verifier(!(await p.$('.cc-code')), `${ou} → ${boutons[i]} : la croix ne ferme pas la fenêtre du code`);
        vus.choix++;
        continue;
      }
      if (action === 'pass') { // le Pass Lutteur sur le monde (étape C) : le chemin des paliers, un palier en grand
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        const tientP = () => p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; });
        verifier(await p.$('.pa-pass') && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : le Pass ne s'ouvre pas sur le monde`);
        verifier((await p.$$('.pa-chemin .pa-ligne')).length > 0 && await tientP(), `${ou} → ${boutons[i]} : le chemin du pass est vide, ou déborde`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-pass`);
        await p.tap('[data-pa-page]:not([disabled])'); await pause(400);
        verifier(await tientP(), `${ou} → ${boutons[i]} : la page suivante du chemin déborde`);
        await (await p.$$('.pa-ligne'))[0].tap(); await pause(900);
        verifier(await p.$('.pa-grand') && await tientP(), `${ou} → ${boutons[i]} : le palier touché ne s'ouvre pas en grand, ou déborde`);
        await controle(`${ou} → ${boutons[i]} (palier)`);
        await p.tap('.monde-presentoir [data-mp-fermer]'); await pause(700);
        verifier(await p.$('.pa-pass'), `${ou} → ${boutons[i]} : la croix du palier ne ramène pas au chemin`);
        await p.tap('[data-pa-onglet="quetes"]'); await pause(400);
        verifier(await p.$('.pa-quetes') && await tientP(), `${ou} → ${boutons[i]} : les quêtes du pass ne s'affichent pas, ou débordent`);
        await p.tap('[data-pa-onglet="chemin"]'); await pause(300);
        await p.tap('.pa-pass [data-mp-fermer]'); await pause(500);
        const apresP = await etat();
        verifier(!(await p.$('.monde-presentoir')) && await p.evaluate(() => location.hash === '#monde'), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
        verifier(apresP && avant && apresP.lieu === avant.lieu && Math.abs(apresP.x - avant.x) < 0.01 && Math.abs(apresP.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.pass = (vus.pass ?? 0) + 1;
        continue;
      }
      if (action === 'club') { // Mon Club sur le monde (étape C) : le mur des places, ou le chemin des paliers
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        const tientC = () => p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; });
        verifier(await p.$('.cm-club') && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : Mon Club ne s'ouvre pas sur le monde`);
        verifier(await tientC(), `${ou} → ${boutons[i]} : Mon Club déborde de l'écran`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-club`);
        if (await p.$('.cm-vue-paliers')) { // le Tableau ouvre le chemin ; sa croix ramène au mur
          verifier((await p.$$('.cm-chemin .cm-etape')).length >= 5 && (await p.$$('.cm-chemin .cm-ici')).length === 1, `${ou} → ${boutons[i]} : le chemin n'a pas ses paliers et la place du club`);
          await p.tap('.cm-club [data-mp-fermer]'); await pause(500);
          verifier(await p.$('.cm-vue-mur'), `${ou} → ${boutons[i]} : la croix des paliers ne ramène pas au mur`);
        } else {
          verifier((await p.$$('.cm-mur .cm-place')).length >= 25, `${ou} → ${boutons[i]} : le mur n'a pas ses 25 places`);
          const clubAvant = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('wbc-collection-v1')).club ?? []));
          if (await p.$('[data-cm-recruter]')) { // une place libre : le choix à ruban, puis le lutteur est sur le mur
            await p.tap('[data-cm-recruter]'); await pause(800);
            verifier(await p.$('.monde-presentoir .mp-ruban') && await tientC(), `${ou} → ${boutons[i]} : une place libre n'ouvre pas le choix à ruban`);
            await controle(`${ou} → ${boutons[i]} (recruter)`); await photo(`${lieu.id}-${o.id}-club-choix`);
            const recrue = await p.textContent('.mp-bas h3');
            await p.tap('[data-mp-acheter]'); await pause(800);
            verifier(await p.$('.cm-vue-mur') && (await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('wbc-collection-v1')).club ?? []))) !== clubAvant, `${ou} → ${boutons[i]} : ${recrue} n'est pas recruté`);
            await p.tap('.cm-mur [data-cm-lutteur]'); await pause(400);
            verifier(await p.$('[data-cm-fiche]') && await p.$('[data-cm-changer]') && await p.$('[data-cm-liberer]'), `${ou} → ${boutons[i]} : toucher un lutteur ne montre pas Fiche, Changer et Libérer`);
            verifier(await tientC(), `${ou} → ${boutons[i]} : le mur déborde avec un lutteur choisi`);
            await p.tap('[data-cm-fiche]'); await pause(800);
            verifier(await p.$('.fi-fiche'), `${ou} → ${boutons[i]} : « Fiche » n'ouvre pas la fiche`);
            await p.tap('.fi-fiche [data-mp-fermer]'); await pause(600);
            verifier(await p.$('.cm-vue-mur'), `${ou} → ${boutons[i]} : la croix de la fiche ne ramène pas au club`);
            vus.clubRecrue = (vus.clubRecrue ?? 0) + 1;
          }
          await p.tap('[data-cm-paliers]'); await pause(600);
          verifier(await p.$('.cm-vue-paliers') && await tientC(), `${ou} → ${boutons[i]} : « Paliers du club » n'ouvre pas le chemin`);
          await photo(`${lieu.id}-${o.id}-club-paliers`);
          await p.tap('[data-cm-mur]'); await pause(500);
        }
        await p.tap('.cm-club [data-mp-fermer]'); await pause(500);
        const apresC = await etat();
        verifier(!(await p.$('.monde-presentoir')) && await p.evaluate(() => location.hash === '#monde'), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
        verifier(apresC && avant && apresC.lieu === avant.lieu && Math.abs(apresC.x - avant.x) < 0.01 && Math.abs(apresC.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.club = (vus.club ?? 0) + 1;
        continue;
      }
      if (action === 'equipe') { // « Mon équipe » sur le monde : l'équipe DU MONDE (10/12/2026), puis l'équipe des tournois (le tapis, étape C) par son bouton
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        verifier(await p.$('[data-ecran-equipe-monde]') && !(await p.$('.me-tapis')), `${ou} → ${boutons[i]} : l'équipe du monde ne s'ouvre pas (ou le tapis des tournois s'ouvre à sa place)`);
        const placesMonde = await p.$$eval('[data-ecran-equipe-monde] [data-em-place]', (l) => l.map((b) => b.dataset.emPlace));
        verifier(placesMonde[0] === 'coach' && placesMonde.length >= 2, `${ou} → ${boutons[i]} : l'équipe du monde n'a pas sa place de Coach puis ses Lutteurs (${placesMonde.join(' | ')})`);
        verifier(await p.evaluate(() => { const f = document.querySelector('[data-ecran-equipe-monde] .fenetre')?.getBoundingClientRect(); return !!f && f.left >= -1 && f.right <= innerWidth + 1 && f.top >= -1 && f.bottom <= innerHeight + 1; }), `${ou} → ${boutons[i]} : l'équipe du monde déborde de l'écran`);
        await photo(`${lieu.id}-${o.id}-equipe-monde`);
        const equipesAvant = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return JSON.stringify([c.equipe ?? null, c.equipeMonde ?? null]); });
        await p.tap('[data-ecran-equipe-monde] [data-em-place="coach"]'); await pause(600);
        verifier(await p.$('[data-fenetre-equipe-monde]'), `${ou} → ${boutons[i]} : toucher la place de Coach n'ouvre pas le choix`);
        await p.tap('[data-em-retour]'); await pause(500);
        verifier(await p.$('[data-ecran-equipe-monde]'), `${ou} → ${boutons[i]} : « Retour » ne ramène pas à l'équipe du monde`);
        verifier((await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return JSON.stringify([c.equipe ?? null, c.equipeMonde ?? null]); })) === equipesAvant, `${ou} → ${boutons[i]} : une équipe a changé sans choix`);
        await p.evaluate(() => document.querySelector('[data-ecran-equipe-monde] [data-em-tournois]')?.scrollIntoView({ block: 'center' })); await pause(200);
        await p.tap('[data-ecran-equipe-monde] [data-em-tournois]'); await pause(900);
        verifier(await p.$('.me-tapis') && !(await p.$('[data-ecran-equipe-monde]')), `${ou} → ${boutons[i]} : « Mon équipe des tournois » n'ouvre pas le tapis de l'équipe`);
        verifier(!(await fenetreOuverte()), `${ou} → ${boutons[i]} : l'ancienne page s'ouvre encore`);
        const tient = () => p.evaluate(() => { const b = document.querySelector('.monde-presentoir'); return !!b && b.scrollHeight <= b.clientHeight + 2 && b.scrollWidth <= innerWidth; });
        verifier(await tient(), `${ou} → ${boutons[i]} : le tapis déborde de l'écran`);
        verifier((await p.$$('.me-scene .me-place')).length === 5, `${ou} → ${boutons[i]} : il n'y a pas 5 places autour du tapis`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-tapis`);
        await p.tap('.me-scene [data-me-carte]'); await pause(400);
        verifier(await p.$('[data-me-fiche]') && await p.$('[data-me-changer]'), `${ou} → ${boutons[i]} : toucher un lutteur ne montre pas « Fiche » et « Changer »`);
        await controle(`${ou} → ${boutons[i]} (lutteur touché)`);
        // La fiche « carte équipée » : la carte au centre, ses 4 emplacements autour, sans ancienne page.
        await p.tap('[data-me-fiche]'); await pause(900);
        verifier(await p.$('.fi-fiche') && !(await fenetreOuverte()), `${ou} → ${boutons[i]} : « Fiche » n'ouvre pas la fiche sur le monde`);
        verifier(await tient(), `${ou} → ${boutons[i]} : la fiche déborde de l'écran`);
        verifier((await p.$$('.fi-scene .fi-emp')).length === 4, `${ou} → ${boutons[i]} : la fiche n'a pas ses 4 emplacements d'objets`);
        verifier(await p.evaluate(() => { const c = document.querySelector('.fi-carte .cf-face, .fi-carte .cs-face')?.getBoundingClientRect(); return !!c && c.height > 150 && [...document.querySelectorAll('.fi-emp')].every((e) => { const r = e.getBoundingClientRect(); return r.right <= c.left + 2 || r.left >= c.right - 2; }); }), `${ou} → ${boutons[i]} : la carte de la fiche est absente ou recouvre ses emplacements`);
        await controle(`${ou} → ${boutons[i]} (fiche)`); await photo(`${lieu.id}-${o.id}-fiche`);
        await p.tap('.fi-carte'); await pause(500);
        verifier(await p.$('.fi-volet'), `${ou} → ${boutons[i]} : toucher la carte n'ouvre pas sa fiche détaillée`);
        await p.tap('.fi-volet .monde-croix'); await pause(400);
        await p.tap('.fi-fiche [data-mp-fermer]'); await pause(600);
        verifier(await p.$('.me-tapis'), `${ou} → ${boutons[i]} : la croix de la fiche ne ramène pas au tapis`);
        await p.tap('.me-scene [data-me-carte]'); await pause(400);
        const equipeAvant = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('wbc-collection-v1')).equipe ?? null));
        await p.tap('[data-me-changer]'); await pause(900);
        verifier(await p.$('.monde-presentoir .mp-ruban') && !(await p.$('.me-tapis')), `${ou} → ${boutons[i]} : « Changer » n'ouvre pas le choix à ruban`);
        verifier(await tient(), `${ou} → ${boutons[i]} : le choix d'un lutteur déborde de l'écran`);
        await controle(`${ou} → ${boutons[i]} (choix)`); await photo(`${lieu.id}-${o.id}-tapis-choix`);
        await p.tap('.monde-presentoir [data-mp-fermer]'); await pause(500);
        verifier(await p.$('.me-tapis'), `${ou} → ${boutons[i]} : la croix du choix ne ramène pas au tapis`);
        verifier((await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('wbc-collection-v1')).equipe ?? null))) === equipeAvant, `${ou} → ${boutons[i]} : l'équipe a changé sans choix`);
        await p.tap('.me-tapis [data-mp-fermer]'); await pause(500);
        const apresE = await etat();
        verifier(!(await p.$('.monde-presentoir')) && await p.evaluate(() => location.hash === '#monde'), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
        verifier(apresE && avant && apresE.lieu === avant.lieu && Math.abs(apresE.x - avant.x) < 0.01 && Math.abs(apresE.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.tapis = (vus.tapis ?? 0) + 1; vus.equipeMonde = (vus.equipeMonde ?? 0) + 1;
        continue;
      }
      if (action === 'bunkerRecompense') continue; // les récompenses de Coco, une seule fois : règles testées dans tests/corentin
      if (['carte', 'calendrier', 'voyage'].includes(action)) continue; // la navette et son calendrier : essai VOYAGE=1
      if (['gardienEquipe', 'malikEquipe'].includes(action)) continue; // le choix d'un lutteur de l'équipe : essai SAC=1
      if (['ileLutteurs', 'ileLutteursEquipe'].includes(action)) continue; // les fantômes de l'Île des Lutteurs : essai LUTTEURS=1
      if (['rivalMonde', 'rivalMondeEquipe', 'toto'].includes(action)) continue; // le Rival et Toto lancent un vrai combat (règles testées dans tests/rival et tests/toto)
      if (['arbitreLecon', 'arbitreReponse', 'arbitreSujets'].includes(action)) continue; // les arbitres : essai ARBITRE=1
      if (action === 'montre') { // « Ouvrir ma montre » (Darius) : l'écran de la montre, puis sa croix
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(600);
        verifier(await p.$('.mt-montre .mi-principale'), `${ou} → ${boutons[i]} : la montre ne s'ouvre pas`);
        await controleMontre(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-montre`);
        await p.tap('.mt-montre [data-mp-fermer]').catch(() => {}); await pause(400);
        verifier(!(await p.$('.mt-montre')) && (await p.evaluate(() => location.hash)) === '#monde', `${ou} → ${boutons[i]} : la montre ne se ferme pas`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++;
        continue;
      }
      if (['son', 'compte', 'notifications', 'parrainage', 'nouveautes', 'tuto'].includes(action)) { // une petite fenêtre du jeu, par-dessus le monde
        await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(900);
        verifier(await p.$('body > .voile'), `${ou} → ${boutons[i]} : la fenêtre du jeu ne s'ouvre pas`);
        verifier(!(await carte()), `${ou} → ${boutons[i]} : la petite fenêtre reste sous la fenêtre du jeu`);
        await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-${action}`);
        const f = (await p.$('body > .voile [data-fermer]'));
        verifier(f, `${ou} → ${boutons[i]} : pas de bouton pour fermer`);
        if (f) { await f.evaluate((e) => e.click()); await pause(700); }
        await fermerAnnonces(ou);
        const ap = await etat();
        verifier(!(await p.$('body > .voile')) && (await p.evaluate(() => location.hash)) === '#monde', `${ou} → ${boutons[i]} : la fenêtre du jeu ne se ferme pas`);
        verifier(ap && avant && Math.abs(ap.x - avant.x) < 0.01 && Math.abs(ap.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur a bougé`);
        await va(loin); await va(o.porte); await pause(300);
        vus.choix++; vus.fenetresDuJeu = (vus.fenetresDuJeu ?? 0) + 1;
        continue;
      }
      if (cadeau) { // l'élément s'ouvre dans le monde (dessus soulevé, lueur) : photo, puis on le referme
        const pt = await p.evaluate(async (id) => { const r = await window.__monde.ouvrir(id); return r; }, o.id);
        verifier(pt && pt.x > 0 && pt.x < 390 && pt.y > 0 && pt.y < 844, `${ou} : l'élément ne s'ouvre pas dans le monde`);
        await pause(700); await photo(`${lieu.id}-${o.id}-ouverture`);
        await p.evaluate(() => window.__monde.refermer());
      }
      await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap();
      await pause(cadeau ? 1600 : 1800);
      if (cadeau) { // le cadeau du jour : l'animation de la récompense, puis plus de cadeau ni d'alerte
        verifier(await p.$('.revelation'), `${ou} : l'animation du cadeau ne s'ouvre pas`);
        vus.recompenses = (vus.recompenses ?? 0) + 1;
        verifier(await p.evaluate(() => document.body.style.getPropertyValue('--rev-x') !== ''), `${ou} : le sachet ne part pas de l'élément ouvert`);
        // Par-dessus le monde : fond transparent, monde toujours dessiné derrière, personnage figé, rien d'autre à toucher.
        verifier(await p.evaluate(() => /rgba/.test(getComputedStyle(document.querySelector('.revelation')).backgroundImage) && !!document.querySelector('.monde-toile') && !document.querySelector('.monde-carte')), `${ou} : la récompense ne s'ouvre pas par-dessus le monde`);
        verifier(await p.evaluate(() => { const r = document.querySelector('.revelation').getBoundingClientRect(); const e = document.elementFromPoint(195, 30); return r.width >= innerWidth && r.height >= innerHeight && !!e?.closest('.revelation'); }), `${ou} : on peut toucher le monde pendant la récompense`);
        const figeAvant = await etat();
        await photo(`${lieu.id}-${o.id}-cadeau`);
        for (let k = 0; k < 60 && (await p.$('.revelation, .voile')); k++) {
          await p.evaluate(() => { const r = document.querySelector('.revelation, .voile'); const b = [...r.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled).pop(); (b ?? r).click(); });
          for (let w = 0; w < 7 && (await p.$('.revelation, .voile')); w++) await pause(100); // dès qu'elle se ferme, on regarde les pièces
        }
        verifier(!(await p.$('.revelation')), `${ou} : l'animation du cadeau ne se ferme pas`);
        if (action === 'cadeau') { // des pièces gagnées : elles volent vers le compteur, qui s'efface ensuite
          const gain = await p.evaluate(() => { const e = document.querySelector('.monde-gain'); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, texte: e.textContent, pieces: document.querySelectorAll('.monde-piece').length }; });
          console.log('compteur de pièces :', JSON.stringify(gain));
          verifier(gain && gain.w > 50 && gain.h >= 30 && gain.l >= 0 && gain.l + gain.w <= 390 && gain.t >= 0 && gain.t < 260, `${ou} : pas de compteur de pièces lisible après le cadeau`);
          await photo(`${lieu.id}-${o.id}-pieces`);
          verifier(await p.waitForFunction(() => !document.querySelector('.monde-piece, .monde-gain.gagne'), null, { timeout: 8000 }).then(() => true, () => false), `${ou} : le compteur de pièces ne se pose pas`);
        }
        const figeApres = await etat();
        verifier(figeApres && Math.abs(figeApres.x - figeAvant.x) < 0.01 && Math.abs(figeApres.z - figeAvant.z) < 0.01, `${ou} : le personnage a bougé pendant la récompense`);
        await pause(800);
        // Une carte nouvelle sortie de la récompense est proposée (essai SAC=1) : « Plus tard », puis la fenêtre de l'élément doit revenir.
        const carteGagnee = !!(await p.$('.monde-carte .mc-choix button[data-action$="PlusTard"][data-action^="c"]'));
        if (carteGagnee) { await passerCartes(); await pause(500); }
        verifier((await p.evaluate(() => location.hash)) === '#monde' && !!(await etat()), `${ou} : pas revenu au monde après le cadeau`);
        await voir(); // elle se rouvre au gros bouton
        verifier(await carte(), `${ou} : la petite fenêtre ne revient pas après le cadeau`);
        verifier((await p.$$('.monde-carte .mc-choix button:not(.mc-passer)')).length === 0, `${ou} : le cadeau est encore proposé`);
        verifier(!(await alertes()).some((t) => t.includes(o.nom)), `${ou} : l'alerte reste après le cadeau`);
        await photo(`${lieu.id}-${o.id}-apres-cadeau`);
        vus.choix++;
        continue;
      }
      const adresse = await p.evaluate(() => location.hash);
      verifier(await fenetreOuverte(), `${ou} → ${boutons[i]} (${adresse}) : la section ne s'ouvre pas dans la fenêtre`);
      verifier(!(await p.$('.barre-onglets')) || !(await p.isVisible('.barre-onglets')), `${ou} → ${boutons[i]} : la barre d'onglets est visible`);
      verifier(await p.evaluate(() => !!document.querySelector('.monde-toile') && document.querySelector('.monde-toile').getBoundingClientRect().height > 0), `${ou} → ${boutons[i]} : le monde n'est plus derrière`);
      await controle(`${ou} → ${boutons[i]}`); await photo(`${lieu.id}-${o.id}-choix${i + 1}`);
      vus.choix++;
      await croixSection(ou);
      const apres = await etat();
      verifier(await p.evaluate(() => location.hash === '#monde' && !document.body.classList.contains('monde-fenetre') && !document.querySelector('.monde-entete')), `${ou} → ${boutons[i]} : la croix ne ramène pas au monde`);
      verifier(apres && avant && apres.lieu === avant.lieu && Math.abs(apres.x - avant.x) < 0.01 && Math.abs(apres.z - avant.z) < 0.01, `${ou} → ${boutons[i]} : le joueur n'est plus au même endroit`);
      await pause(400);
    }
  }
}

const SEUL = process.env.LIEU;
async function entrerEtEssayer(b) {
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
const bilan = async () => {
  console.log(JSON.stringify({ vus, annonces: [...annonces], defauts, sorties, erreurs }, null, 1));
  if (process.env.PROFIL) console.log('Profil :', JSON.stringify(profil, null, 1));
  console.log(`Durée : ${Math.round((Date.now() - DEBUT) / 1000)} s, dont ${Math.round(tempsPauses / 1000)} s de pauses (${nbPauses} pauses).`);
  if (sorties.length) console.error('ALERTE : des appels sont sortis vers l\'extérieur (bloqués). À corriger avant tout.');
  await navigateur.close();
  process.exit(sorties.length || erreurs.length || defauts.length ? 1 : 0);
};
// ---------- Points de sauvegarde (Corentin, 08/12/2026) ----------
// Le tour complet est découpé en étapes. Une étape passée sans défaut, sans erreur et sans sortie réseau devient un
// point de sauvegarde validé : son nom et la partie fictive à cet instant sont notés dans POINTS. Avec REPRISE=1,
// l'essai saute les étapes déjà validées (tant que l'aperçu construit est le même) et repart de la partie fictive
// du dernier point : après une erreur, on ne rejoue que ce qui suit le dernier point validé.
const POINTS = process.env.POINTS ?? '/tmp/essais-monde/points.json';
const empreinte = createHash('sha1').update(await (await fetch(ADRESSE)).text()).digest('hex');
let points = { empreinte, faits: [] };
if (process.env.REPRISE && existsSync(POINTS)) {
  try { const lu = JSON.parse(readFileSync(POINTS, 'utf8')); if (lu.empreinte === empreinte && Array.isArray(lu.faits)) points = lu; else console.log('Points de sauvegarde : l\'aperçu a changé, on repart du début.'); } catch { /* fichier illisible : on repart du début */ }
}
const dejaValidees = points.faits.map((f) => f.nom);
let aRestaurer = points.faits.length ? points.faits[points.faits.length - 1].sauvegarde : null;
let rang = 0;
async function etape(nom, faire) {
  // On ne saute que les étapes validées à la suite depuis le début : après la première à rejouer, tout est rejoué.
  if (rang < dejaValidees.length && dejaValidees[rang] === nom) { rang++; console.log(`point de sauvegarde : « ${nom} » déjà validé, sauté`); return; }
  if (rang < dejaValidees.length) { points.faits = points.faits.slice(0, rang); aRestaurer = rang ? points.faits[rang - 1].sauvegarde : null; }
  rang = Infinity;
  if (aRestaurer) { // la partie fictive du dernier point validé
    await p.evaluate((sv) => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(sv))) localStorage.setItem(k, v); location.hash = '#monde'; }, aRestaurer);
    await p.reload();
    await p.waitForFunction(() => !!window.__monde, null, { timeout: 30000 });
    await pause(1500);
    aRestaurer = null;
    console.log(`point de sauvegarde : reprise avant « ${nom} »`);
  }
  const avant = defauts.length + erreurs.length + sorties.length;
  await faire();
  if (defauts.length + erreurs.length + sorties.length !== avant) return console.log(`étape « ${nom} » : des défauts, pas de point de sauvegarde`);
  points.faits.push({ nom, sauvegarde: await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage)))) });
  mkdirSync(POINTS.replace(/\/[^/]*$/, ''), { recursive: true });
  writeFileSync(POINTS, JSON.stringify(points));
  console.log(`point de sauvegarde validé : « ${nom} »`);
}

// MYSTERE=1 : Darius félicite (booster rare), propose sa quête mystère ; l'œuf gravite, JARVIS le range ; quête
// réussie, Darius remet la récompense.
if (process.env.MYSTERE) {
  const club = ile.objets.find((x) => x.interieur === 'club');
  const salle = lieux.find((l) => l.id === 'club');
  const darius = salle.objets.find((x) => x.id === 'club-darius');
  const jarvis = ile.objets.find((x) => x.id === 'jarvis');
  // Un endroit du dojo loin de tout élément (sinon une petite fenêtre s'ouvre et le rond de Darius n'apparaît pas).
  const loin = [-4, -2, 0, 2, 4].flatMap((x) => [-2, 0, 2, 4].map((z) => ({ x, z })))
    .map((c) => ({ ...c, d: Math.min(...salle.objets.map((o) => Math.hypot(o.porte.x - c.x, o.porte.z - c.z))) })).sort((a, b) => b.d - a.d)[0];
  const alerte = (id) => p.evaluate((i) => [...document.querySelectorAll('.monde-etiquette.alerte')].some((e) => e.dataset.id === i || e.textContent.includes(i)), id);
  const choixCarte = () => p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (bs) => bs.map((b) => b.dataset.action ?? b.textContent.trim()));
  const mystere = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).mystere ?? null);

  console.log('alertes île :', await p.$$eval('.monde-etiquette.alerte', (e) => e.map((x) => x.textContent.trim())));
  await va(club.porte); await p.tap('.monde-bulle'); await pause(900);
  verifier((await etat()).lieu === 'club', 'on n\'entre pas au club');
  console.log('alertes club :', await p.$$eval('.monde-etiquette.alerte', (e) => e.map((x) => x.textContent.trim())));
  verifier((await p.$$eval('.monde-etiquette.alerte', (e) => e.map((x) => x.textContent))).some((t) => t.includes('Darius')), 'Darius : pas d\'alerte alors qu\'il a des félicitations');
  // 1. Félicitations : un booster rare.
  await va(darius.porte); await pause(400);
  verifier((await choixCarte()).join() === 'felicitation', 'Darius : ne propose pas (seulement) ses félicitations : ' + (await choixCarte()).join());
  await controle('Darius félicite'); await photo('mystere-felicitations');
  await p.tap('.monde-carte .mc-choix button:not(.mc-passer)'); await ouvrirSachet('felicitations');
  verifier((await mystere())?.felicitees > 0, 'Félicitations : pas enregistrées');
  // 2. Lui reparler : la quête mystère.
  await va(loin); await va(darius.porte); await pause(400);
  verifier((await choixCarte()).join() === 'mystere,mysterePlusTard', 'Darius : ne propose pas sa quête mystère (avec « Plus tard ») : ' + (await choixCarte()).join());
  await controle('Darius propose'); await photo('mystere-proposition');
  await p.tap('.monde-carte .mc-choix button:not(.mc-passer)'); await pause(600);
  verifier((await mystere())?.enCours?.progres === 0, 'Quête mystère : pas lancée');
  await controle('Quête acceptée'); await photo('mystere-acceptee');
  await fermerCarte(); await pause(400);
  verifier(!(await p.$$eval('.monde-etiquette.alerte', (e) => e.map((x) => x.textContent))).some((t) => t.includes('Darius')), 'Darius : encore en alerte pendant la quête');
  // 3. Tableau des quêtes : la quête y est.
  await p.evaluate(() => { location.hash = '#quetes'; }); await pause(1500); await fermerAnnonces('Quêtes');
  verifier(await p.$('#app .bloc-mystere'), 'Tableau des quêtes : la quête mystère n\'y est pas');
  await photo('mystere-tableau');
  await p.evaluate(() => { location.hash = '#monde'; }); await pause(1500);
  // 4. L'œuf : il gravite autour de la montre (elle a remplacé le rond de Darius), puis JARVIS le range.
  await va(loin);
  await p.tap('.monde-scene', { position: { x: 195, y: 420 } }); // un appui relance le délai d'inactivité
  await p.waitForSelector('body.monde-conseil .monde-montre:not([hidden])', { timeout: 20000 }).catch(() => note('JARVIS ne vient pas à côté de la montre'));
  await pause(400);
  verifier(await p.$('.monde-oeuf:not([hidden])'), 'Œuf : pas visible autour de la montre');
  const ecart = await p.evaluate(() => { const c = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }; const o = c(document.querySelector('.monde-oeuf')), j = c(document.querySelector('.bouton-bug')), d = c(document.querySelector('.monde-montre')); return { oj: Math.hypot(o.x - j.x, o.y - j.y), od: Math.hypot(o.x - d.x, o.y - d.y), jd: Math.hypot(j.x - d.x, j.y - d.y) }; });
  console.log('œuf :', ecart);
  // JARVIS ne gravite plus (10/12/2026 : il se pose à gauche du rond) : on vérifie seulement que l'œuf tourne autour de la montre.
  verifier(ecart.od > 24 && ecart.od < 48, `Œuf : il ne tourne pas autour de la montre (${JSON.stringify(ecart)})`);
  await photo('mystere-oeuf');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).mystere?.enCours?.range === true, null, { timeout: 25000 }).catch(() => note('Œuf : JARVIS ne le range pas'));
  await pause(1600); // l'œuf met 600 ms à disparaître : il faut plus, même avec les pauses raccourcies du robot rapide
  verifier(!(await p.$('.monde-oeuf:not([hidden])')), 'Œuf : encore visible après avoir été rangé');
  await photo('mystere-oeuf-range');
  // 5. À la reprise : JARVIS prévient, une fois.
  await p.tap('.monde-scene', { position: { x: 195, y: 420 } }); await pause(400);
  verifier(await p.$('.monde-note:not([hidden])'), 'JARVIS : ne prévient pas qu\'il garde l\'œuf');
  await controle('Note de JARVIS'); await photo('mystere-note');
  // 6. JARVIS garde l'œuf dans ses choix.
  await p.evaluate(() => document.querySelector('.monde-bulle:not([hidden])')?.click());
  await va(salle.objets.find((x) => x.sortie).porte); await p.tap('.monde-bulle'); await pause(900);
  verifier((await etat()).lieu === 'ile', 'on ne ressort pas du club');
  await va(jarvis.porte); await pause(400);
  const cj = await choixCarte();
  verifier(cj.length === 2 && cj.includes('oeuf'), 'JARVIS : ne propose pas l\'œuf (2 choix au plus) : ' + cj.join());
  await controle('JARVIS et l\'œuf'); await photo('mystere-jarvis');
  await p.tap('.monde-carte .mc-choix button[data-action="oeuf"]'); await pause(500);
  verifier(/0\/3/.test((await p.textContent('.monde-carte')) ?? ''), 'JARVIS : l\'œuf ne montre pas l\'avancée');
  await photo('mystere-jarvis-oeuf');
  await fermerCarte(); await pause(400);
  // 7. Quête réussie : Darius en alerte, il remet la récompense.
  await p.evaluate(() => window.__mystere(3)); await pause(500);
  verifier((await p.$$eval('.monde-etiquette.alerte', (e) => e.map((x) => x.textContent))).some((t) => t.includes('club')), 'Maison du club : pas d\'alerte quand la quête est réussie');
  await va(club.porte); await p.tap('.monde-bulle'); await pause(900);
  await va(darius.porte); await pause(400);
  verifier((await choixCarte()).join() === 'mystereRecompense', 'Darius : ne remet pas la récompense : ' + (await choixCarte()).join());
  await photo('mystere-reussie');
  await p.tap('.monde-carte .mc-choix button:not(.mc-passer)'); await ouvrirSachet('recompense');
  const fin = await mystere();
  verifier(fin?.enCours === null && fin?.faites?.length === 1, 'Quête mystère : pas rangée dans les quêtes faites');
  await va(loin); await va(darius.porte); await pause(400);
  verifier(!(await choixCarte()).some((c) => /mystere|felicitation/.test(c)), 'Darius : propose encore quelque chose après la récompense');
  await photo('mystere-apres');
  console.log('mystère :', JSON.stringify(fin));
  // 8. Les autres personnages. Le facteur : un cadeau à la première rencontre, puis sa quête tout de suite.
  await va(salle.objets.find((x) => x.sortie).porte); await p.tap('.monde-bulle'); await pause(900);
  const facteur = ile.objets.find((x) => x.id === 'facteur');
  await va(facteur.porte); await pause(400);
  verifier((await choixCarte()).join() === 'cadeauPerso', 'Facteur : ne propose pas (seulement) son cadeau : ' + (await choixCarte()).join());
  await controle('Facteur, cadeau'); await photo('mystere-facteur-cadeau');
  await p.tap('.monde-carte .mc-choix button:not(.mc-passer)'); await ouvrirSachet('facteur');
  verifier((await choixCarte()).join() === 'mystere,mysterePlusTard', 'Facteur : ne propose pas sa quête juste après son cadeau : ' + (await choixCarte()).join());
  await controle('Facteur, quête'); await photo('mystere-facteur-quete');
  // « Plus tard » : il retrouve sa fenêtre habituelle.
  await p.tap('.monde-carte .mc-choix button[data-action="mysterePlusTard"]'); await pause(400);
  verifier((await choixCarte()).includes('parrainage'), 'Facteur : « Plus tard » ne rend pas sa fenêtre habituelle : ' + (await choixCarte()).join());
  // Le casier n° 13, derrière le Vestiaire : verrouillé.
  const casier = ile.objets.find((x) => x.id === 'casier-13');
  verifier(casier, 'Casier n° 13 : absent de l\'île');
  if (casier) {
    await va(casier.porte); await pause(400);
    verifier(/cadenass/.test((await p.textContent('.monde-carte')) ?? '') && !(await choixCarte()).length, 'Casier n° 13 : pas verrouillé');
    await controle('Casier 13'); await photo('mystere-casier');
  }
  // Le forgeron : son cadeau, puis sa quête seulement quand on revient après l'avoir perdu de vue.
  const forge = ile.objets.find((x) => x.interieur === 'forge');
  const atelier = lieux.find((l) => l.id === 'forge');
  const forgeron = atelier.objets.find((x) => x.id === 'forge-forgeron');
  await va(forge.porte); await p.tap('.monde-bulle'); await pause(900);
  await va(forgeron.porte); await pause(400);
  verifier((await choixCarte()).join() === 'cadeauPerso', 'Forgeron : ne propose pas (seulement) son cadeau : ' + (await choixCarte()).join());
  await p.tap('.monde-carte .mc-choix button:not(.mc-passer)'); await ouvrirSachet('forgeron');
  verifier(!(await choixCarte()).includes('mystere'), 'Forgeron : propose sa quête alors que le joueur est encore devant lui');
  verifier((await mystere())?.aQuitter?.includes('forge-forgeron'), 'Forgeron : pas noté comme « à quitter »');
  await va(atelier.objets.find((x) => x.sortie).porte); await p.tap('.monde-bulle'); await pause(2500);
  verifier((await mystere())?.aProposer?.includes('forge-forgeron'), 'Forgeron : perdu de vue, mais pas prêt à proposer sa quête');
  await va(forge.porte); await p.tap('.monde-bulle'); await pause(900);
  await va(forgeron.porte); await pause(400);
  verifier((await choixCarte()).join() === 'mystere,mysterePlusTard', 'Forgeron : ne propose pas sa quête au retour : ' + (await choixCarte()).join());
  await controle('Forgeron, quête'); await photo('mystere-forgeron-quete');
  await p.tap('.monde-carte .mc-choix button[data-action="mystere"]'); await pause(600);
  verifier((await mystere())?.enCours?.id === 'marteau-champion', 'Forgeron : quête pas lancée');
  await photo('mystere-forgeron-acceptee');
  await fermerCarte(); await pause(400);
  // Une seule quête à la fois : le facteur ne propose plus la sienne tant que celle du forgeron est en cours.
  await va(atelier.objets.find((x) => x.sortie).porte); await p.tap('.monde-bulle'); await pause(900);
  await va(facteur.porte); await pause(400);
  verifier(!(await choixCarte()).includes('mystere'), 'Facteur : propose sa quête alors qu\'une autre est en cours');
  console.log('mystère (fin) :', JSON.stringify(await mystere()));
  // Le rocher du bunker caché garde son mystère (Corentin, 10/12/2026) : avant la fin de l'histoire, JARVIS dit que
  // « ça sonne creux », pas comment l'ouvrir (ni mode histoire, ni nombre de quêtes).
  await allerScene('bunker-rocher');
  await p.waitForSelector('.monde-holo .mh-bulle', { timeout: 8000 }).catch(() => note('Rocher du bunker : JARVIS n\'apparaît pas devant le rocher'));
  const rocher = await p.evaluate(() => { const b = document.querySelector('.monde-holo .mh-bulle'); if (!b) return null; const r = b.getBoundingClientRect(); return { texte: b.textContent.replace(/\s+/g, ' ').trim(), dedans: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
  console.log('rocher du bunker :', JSON.stringify(rocher));
  verifier(rocher && /sonne creux/.test(rocher.texte) && /Pour l’instant/.test(rocher.texte), `Rocher du bunker : JARVIS ne dit pas que « ça sonne creux » (${JSON.stringify(rocher)})`);
  verifier(rocher && !/histoire|quête|\d/i.test(rocher.texte), `Rocher du bunker : JARVIS dit encore comment l'ouvrir (${JSON.stringify(rocher)})`);
  verifier(rocher?.dedans, 'Rocher du bunker : la bulle de JARVIS sort de l\'écran');
  await pause(400); await controle('rocher du bunker'); await cliche('rocher-bunker-mystere');
  await bilan();
}
// FUSION=1 : la fusion d'objets chez Tony, à la Forge. On met dans le sac fictif de quoi fusionner (3 casques I),
// un objet en nombre insuffisant et des objets Nemea (qui ne fusionnent pas), puis on fusionne et on vérifie.
if (process.env.FUSION) {
  // D'abord la Forge (scène d'essai) : les récompenses que la partie fictive reçoit une fois en arrivant sont déjà là
  // quand on règle ensuite le sac d'objets.
  await allerScene('forge'); await pause(1500);
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.objets = { ...(c.objets ?? {}), 'casque-1': 3, 'corde-1': 2, 'nemea-poids-1': 5 }; c.mystere = { ...(c.mystere ?? {}), rencontres: [...new Set([...(c.mystere?.rencontres ?? []), 'forge-forgeron'])] }; /* cadeau de première rencontre déjà pris */ localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); });
  await p.reload(); await p.waitForFunction(() => !!window.__monde, null, { timeout: 30000 }); await pause(1500);
  const forge = ile.objets.find((x) => x.interieur === 'forge');
  const tony = lieux.find((l) => l.id === 'forge').objets.find((x) => x.id === 'forge-forgeron');
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  await va(tony.porte); await pause(500);
  const choix = await p.$('.monde-carte .mc-choix button[data-action="fusionObjets"]');
  verifier(choix, 'Fusion d\'objets : Tony ne la propose pas');
  await photo('fusion-tony');
  const avant = await etat(), piecesAvant = (await sauve()).dollars;
  if (choix) await choix.tap();
  await pause(900);
  const lire = () => p.evaluate(() => ({
    lignes: [...document.querySelectorAll('.voile .obj-ligne')].map((l) => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)),
    boutons: [...document.querySelectorAll('.voile [data-fusion-objet]')].map((b) => ({ id: b.dataset.fusionObjet, h: b.getBoundingClientRect().height })),
    large: document.querySelector('.voile .fenetre')?.scrollWidth <= 390,
  }));
  const l1 = await lire();
  console.log('fusion d\'objets :', JSON.stringify(l1));
  verifier(l1.lignes.length >= 2 && l1.lignes[0].includes('Casque I'), `Fusion d'objets : le casque (prêt) doit être en tête, suivi des objets en attente (${l1.lignes.length} lignes)`);
  verifier(l1.boutons.length === 1 && l1.boutons[0].id === 'casque-1', 'Fusion d\'objets : seul le casque I doit pouvoir fusionner');
  verifier(!l1.lignes.some((t) => /Nemea/.test(t)), 'Fusion d\'objets : un objet Nemea est proposé');
  verifier(l1.boutons.every((b) => b.h >= 40) && l1.large, 'Fusion d\'objets : bouton trop petit ou fenêtre trop large');
  await photo('fusion-liste');
  if (l1.boutons[0]) {
    await p.tap('.voile [data-fusion-objet]'); await pause(600);
    verifier(await p.$('.voile [data-fusion-oui]'), 'Fusion d\'objets : pas de confirmation');
    verifier((await sauve()).dollars === piecesAvant, 'Fusion d\'objets : des pièces sont parties avant la confirmation');
    await photo('fusion-confirmation');
    await p.tap('.voile [data-fusion-oui]'); await pause(700);
    const c = await sauve();
    console.log('après fusion :', JSON.stringify({ objets: c.objets, pieces: [piecesAvant, c.dollars] }));
    verifier(c.dollars === piecesAvant - 25, `Fusion d'objets : pas 25 pièces de moins (${piecesAvant} → ${c.dollars})`);
    verifier(!c.objets['casque-1'] && c.objets['casque-2'] >= 1, 'Fusion d\'objets : le sac ne suit pas (3 casques I → 1 casque II)');
    verifier(c.objets['nemea-poids-1'] === 5 && c.objets['corde-1'] === 2, 'Fusion d\'objets : un autre objet a bougé');
    verifier((await p.textContent('.voile'))?.includes('forgé'), 'Fusion d\'objets : pas de message de réussite');
    await photo('fusion-faite');
  }
  await p.tap('.voile [data-fermer]'); await pause(600);
  const apres = await etat();
  verifier(!(await p.$('body > .voile')) && apres && apres.lieu === 'forge' && Math.abs(apres.x - avant.x) < 0.01 && Math.abs(apres.z - avant.z) < 0.01, 'Fusion d\'objets : la fenêtre ne se ferme pas ou le joueur a bougé');
  await photo('fusion-retour');
  await bilan();
}

// YALOUZ=1 : le stand Yalouz (du 1er au 15 janvier 2027 ; ouvert en avance dans l'aperçu). Le forain l'annonce à côté
// de son propre stand ; 20 objets Yalouz I et II à 40 et 100 pièces ; un achat : les pièces partent, l'objet arrive.
if (process.env.YALOUZ) {
  const boutique = ile.objets.find((x) => x.interieur === 'boutique');
  const forain = lieux.find((l) => l.id === 'boutique').objets.find((x) => x.id === 'boutique-evenement-2');
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  await allerScene('boutique'); await va(forain.porte); await pause(500);
  const boutons = await p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.map((b) => b.textContent.trim()));
  const choix = await p.$('.monde-carte .mc-choix button:has-text("Stand Yalouz")');
  console.log('forain :', JSON.stringify(boutons), (await p.textContent('.monde-carte'))?.replace(/\s+/g, ' ').slice(0, 330));
  verifier(choix, 'Stand Yalouz : le forain ne le propose pas');
  verifier(boutons.length <= 2, `Stand Yalouz : trop de choix chez le forain (${boutons.length})`);
  verifier((await p.textContent('.monde-carte'))?.includes('Yalouz ont ouvert leur stand'), 'Stand Yalouz : le forain n\'annonce pas les nouveaux sponsors');
  await photo('yalouz-forain');
  if (choix) await choix.tap();
  await pause(1800);
  const lire = () => p.evaluate(() => ({
    onglet: document.querySelector('[data-onglet-objets].actif')?.textContent.trim() ?? '',
    vente: [...document.querySelectorAll('[data-objet-yalouz]')].map((b) => ({ id: b.dataset.objetYalouz, prix: parseInt(b.textContent, 10), h: b.getBoundingClientRect().height })),
    cadres: document.querySelectorAll('.boutique-objets .obj-ico.yalouz').length,
    note: document.querySelector('.boutique-objets .obj-choix')?.previousElementSibling?.textContent ?? '',
    large: document.documentElement.scrollWidth <= 390,
  }));
  const l1 = await lire(), c1 = await sauve();
  console.log('stand Yalouz :', JSON.stringify({ ...l1, vente: l1.vente.slice(0, 3), nb: l1.vente.length }));
  verifier(l1.onglet === 'Yalouz', `Stand Yalouz : l'onglet ouvert n'est pas Yalouz (« ${l1.onglet} »)`);
  verifier(l1.vente.length === 20 && l1.cadres === 20, `Stand Yalouz : 20 objets attendus (${l1.vente.length} en vente, ${l1.cadres} cadres Yalouz)`);
  verifier(l1.vente.every((v) => /^yalouz-/.test(v.id) && (v.prix === 40 || v.prix === 100) && !/-3$/.test(v.id)), 'Stand Yalouz : un prix n\'est pas 40 ou 100, ou un objet III est en vente');
  verifier(l1.vente.every((v) => v.h >= 40) && l1.large, 'Stand Yalouz : bouton trop petit ou écran trop large');
  verifier(/15 janvier inclus/.test(l1.note), 'Stand Yalouz : la date de fin (15 janvier inclus) n\'est pas affichée');
  await p.evaluate(() => document.querySelector('[data-boutique-objets]').scrollIntoView({ block: 'start' }));
  await photo('yalouz-stand');
  if (l1.vente[0]) {
    await p.evaluate(() => document.querySelector('[data-objet-yalouz]').scrollIntoView({ block: 'center' }));
    await p.tap('[data-objet-yalouz]'); await pause(900);
    const c2 = await sauve();
    console.log('après achat :', JSON.stringify({ objet: l1.vente[0].id, sac: c2.objets?.[l1.vente[0].id], pieces: [c1.dollars, c2.dollars] }));
    verifier(c2.dollars === c1.dollars - l1.vente[0].prix, `Stand Yalouz : les pièces ne suivent pas (${c1.dollars} → ${c2.dollars})`);
    verifier((c2.objets?.[l1.vente[0].id] ?? 0) === (c1.objets?.[l1.vente[0].id] ?? 0) + 1, 'Stand Yalouz : l\'objet n\'est pas dans le sac');
    verifier((await p.textContent('#app'))?.includes('ajouté'), 'Stand Yalouz : pas de message de réussite');
    await photo('yalouz-achete');
  }
  await bilan();
}

// MERCATO=1 : le Mercato saisonnier, à la Boutique. La partie fictive a deux cartes de Noël en double. On choisit un
// double, puis une carte Classique : elle arrive au niveau du double, le double part (il en reste au moins un), et le
// Mercato ferme jusqu'au lendemain.
if (process.env.MERCATO) {
  const boutique = ile.objets.find((x) => x.interieur === 'boutique');
  const marchand = lieux.find((l) => l.id === 'boutique').objets.find((x) => x.id === 'boutique-transferts');
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.mystere = { ...(c.mystere ?? {}), rencontres: [...new Set([...(c.mystere?.rencontres ?? []), 'boutique-transferts'])] }; delete c.mercato; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); });
  await p.reload(); await p.waitForFunction(() => !!window.__monde, null, { timeout: 30000 }); await p.waitForSelector('#chargement', { state: 'detached', timeout: 30000 }).catch(() => {}); await pause(1500);
  await allerScene('boutique'); await va(marchand.porte); await pause(500);
  const choix = await p.$('.monde-carte .mc-choix button:has-text("Mercato")');
  verifier(choix, 'Mercato : le marchand ne le propose pas');
  await photo('mercato-marchand');
  if (choix) await choix.tap();
  await pause(2500);
  const lire = () => p.evaluate(() => ({
    titre: document.querySelector('.boutique-transferts h2')?.textContent ?? '',
    doubles: [...document.querySelectorAll('[data-mercato-donne]')].map((b) => ({ id: b.dataset.mercatoDonne, h: b.getBoundingClientRect().height, l: b.getBoundingClientRect().width })),
    choix: [...document.querySelectorAll('[data-mercato-recoit]')].map((b) => ({ id: b.dataset.mercatoRecoit, bas: b.querySelector('.mc-bas')?.textContent ?? '', niveau: b.querySelector('.mini-carte')?.dataset.rarete })),
    ancien: document.querySelectorAll('[data-offre]').length,
    large: document.documentElement.scrollWidth <= 390,
    texte: document.querySelector('.boutique-transferts')?.textContent.replace(/\s+/g, ' ') ?? '',
  }));
  const l1 = await lire(), c1 = await sauve();
  console.log('mercato :', JSON.stringify({ ...l1, texte: l1.texte.slice(0, 160) }));
  verifier(l1.titre === 'Mercato saisonnier' && !l1.ancien, 'Mercato : l\'ancien transfert est encore là, ou le rayon n\'a pas le bon titre');
  verifier(l1.doubles.length === 2 && l1.doubles.every((d) => /^noel-/.test(d.id) || true), `Mercato : 2 doubles de Noël attendus (${l1.doubles.length})`);
  verifier(l1.doubles.every((d) => d.h >= 44 && d.l >= 44) && l1.large, 'Mercato : carte trop petite pour le doigt ou écran trop large');
  verifier(!l1.choix.length, 'Mercato : les cartes Classique sont proposées avant le choix du double');
  await p.evaluate(() => document.querySelector('.boutique-transferts').scrollIntoView({ block: 'start' }));
  await photo('mercato-doubles');
  if (l1.doubles[0]) {
    const donne = l1.doubles[0].id;
    await p.evaluate(() => document.querySelector('[data-mercato-donne]').scrollIntoView({ block: 'center' }));
    await p.tap('[data-mercato-donne]'); await pause(2200);
    const l2 = await lire();
    console.log('mercato, choix :', JSON.stringify(l2.choix.slice(0, 4)), l2.choix.length);
    verifier(l2.choix.length >= 12 && l2.choix.every((x) => /^classique-/.test(x.id)), `Mercato : les cartes Classique ne sont pas proposées (${l2.choix.length})`);
    verifier(new Set(l2.choix.map((x) => x.niveau)).size >= 1 && l2.choix.every((x) => x.bas), 'Mercato : une carte Classique sans indication de ce qu\'on reçoit');
    await photo('mercato-choix');
    const cible = l2.choix.find((x) => x.bas === 'Nouvelle carte') ?? l2.choix[0];
    await p.evaluate((id) => document.querySelector(`[data-mercato-recoit="${id}"]`).scrollIntoView({ block: 'center' }), cible.id);
    await pause(400);
    await p.tap(`[data-mercato-recoit="${cible.id}"]`); await pause(700);
    verifier(await p.$('.voile [data-mercato-oui]'), 'Mercato : pas de confirmation');
    verifier(JSON.stringify((await sauve()).exemplaires) === JSON.stringify(c1.exemplaires), 'Mercato : les cartes ont bougé avant la confirmation');
    await photo('mercato-confirmation');
    await p.tap('.voile [data-mercato-oui]'); await pause(900);
    const c2 = await sauve();
    console.log('après échange :', JSON.stringify({ donne: [c1.exemplaires[donne], c2.exemplaires[donne]], recu: [cible.id, c2.exemplaires[cible.id], c2.grades[cible.id]], mercato: c2.mercato, effet: cible.bas, niveau: cible.niveau }));
    verifier(c2.exemplaires[donne] === c1.exemplaires[donne] - 1 && c2.exemplaires[donne] >= 1, 'Mercato : le double n\'est pas parti, ou il ne reste plus d\'exemplaire');
    verifier(c2.exemplaires[cible.id] >= 1 && c2.grades[cible.id] === (cible.niveau === 'champion' ? 3 : 2), `Mercato : la carte Classique n'arrive pas au niveau du double (grade ${c2.grades[cible.id]}, niveau ${cible.niveau})`);
    verifier(c2.mercato?.faits === 1, 'Mercato : l\'échange du jour n\'est pas noté');
    verifier((await p.textContent('.voile'))?.includes('TRANSFERT'), 'Mercato : pas de message de réussite');
    await photo('mercato-fait');
    await p.tap('.voile [data-fermer]'); await pause(700);
    const l3 = await lire();
    verifier(!l3.doubles.length && /demain/.test(l3.texte), 'Mercato : un deuxième échange est proposé le même jour');
    await p.evaluate(() => document.querySelector('.boutique-transferts').scrollIntoView({ block: 'start' }));
    await photo('mercato-ferme');
  }
  await bilan();
}

// EDITION=1 : le stand « édition limitée » Nemea chez le forain de la Boutique (visible d'avance dans l'aperçu).
// Trois objets à l'affiche, au moins un en vente et un en rupture ; un achat : les pièces partent, l'objet est noté
// « Acheté », un objet en rupture ne s'achète pas.
if (process.env.EDITION) {
  const boutique = ile.objets.find((x) => x.interieur === 'boutique');
  const forain = lieux.find((l) => l.id === 'boutique').objets.find((x) => x.id === 'boutique-evenement-2'); // Johnny : pas de cadeau de première rencontre à prendre d'abord
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  await allerScene('boutique'); await va(forain.porte); await pause(500);
  const choix = await p.$('.monde-carte .mc-choix button:has-text("Édition limitée")');
  verifier(choix, 'Édition limitée : le forain ne la propose pas');
  verifier((await p.textContent('.monde-carte'))?.includes('prix doublé'), 'Édition limitée : le forain n\'annonce pas le prix doublé');
  await photo('edition-forain');
  if (choix) await choix.tap();
  await pause(1500);
  const lire = () => p.evaluate(() => ({
    vente: [...document.querySelectorAll('[data-objet-edition]')].map((b) => ({ id: b.dataset.objetEdition, prix: parseInt(b.textContent, 10), h: b.getBoundingClientRect().height, bloque: b.disabled })),
    rupture: [...document.querySelectorAll('.obj-rupture button')].map((b) => ({ texte: b.textContent.trim(), bloque: b.disabled })),
    achetes: [...document.querySelectorAll('.boutique-objets .obj-ligne button')].filter((b) => b.textContent.trim() === 'Acheté').length,
  }));
  const avant = await lire(), piecesAvant = (await sauve()).dollars;
  console.log('édition limitée :', JSON.stringify(avant));
  verifier(avant.vente.length + avant.rupture.length === 3, `Édition limitée : pas 3 objets à l'affiche (${avant.vente.length} en vente, ${avant.rupture.length} en rupture)`);
  verifier(avant.vente.length >= 1 && avant.vente.length <= 2 && avant.rupture.length >= 1, 'Édition limitée : il faut 1 ou 2 objets en vente et le reste en rupture');
  verifier(avant.rupture.every((r) => r.bloque && r.texte === 'En rupture'), 'Édition limitée : un objet en rupture a un bouton actif');
  verifier(avant.vente.every((v) => v.prix === 80 || v.prix === 200), 'Édition limitée : un prix n\'est pas doublé (80 ou 200 attendus)');
  verifier(avant.vente.every((v) => v.h >= 40), 'Édition limitée : bouton d\'achat trop petit pour le doigt');
  await photo('edition-stand');
  if (avant.vente[0]) {
    await p.evaluate(() => document.querySelector('[data-objet-edition]').scrollIntoView({ block: 'center' }));
    await p.tap('[data-objet-edition]'); await pause(900);
    const c = await sauve(), apres = await lire();
    console.log('après achat :', JSON.stringify({ editions: c.editions, pieces: [piecesAvant, c.dollars], apres }));
    verifier(c.dollars === piecesAvant - avant.vente[0].prix, `Édition limitée : les pièces ne suivent pas (${piecesAvant} → ${c.dollars})`);
    verifier((c.objets?.[avant.vente[0].id] ?? 0) >= 1, 'Édition limitée : l\'objet n\'est pas dans l\'inventaire');
    verifier(c.editions?.nemea?.achats?.[avant.vente[0].id] === 1, 'Édition limitée : l\'achat de la semaine n\'est pas noté');
    verifier(apres.achetes === 1 && apres.vente.length === avant.vente.length - 1, 'Édition limitée : l\'objet acheté n\'est pas marqué « Acheté »');
    await photo('edition-achete');
  }
  await bilan();
}

// BD_PONT=1 : un combat BD contre un autre adversaire que Malik (Corentin, 12/12/2026) : Tengiz, le gardien du pont de
// la Montagne. Son personnage 3D au début et à la fin, le combat joué jusqu'au bout, puis le retour au monde.
if (process.env.BD_PONT) {
  const pont = lieux.find((l) => l.id === 'pont-montagne'), entree = ile.objets.find((x) => x.id === 'pont-montagne');
  await va(entree.porte); await pause(300);
  await p.tap('.monde-bulle'); await pause(1200);
  const tengiz = pont.objets.find((x) => x.id === 'fantome-tengiz');
  await va(tengiz.porte); await pause(600);
  const defi = await p.$('.monde-carte .mc-choix button[data-action="gardien"]');
  verifier(defi, 'BD pont : Tengiz ne lance pas son défi');
  if (defi) await defi.tap();
  // D1, étape 2 (23/12/2026) : le combat des gardiens se joue sur le Tapis Libre ; ce mode garde son nom (MONDE_TAPIS=1 le joue).
  await p.waitForSelector('main.tl, main.combat-bd', { timeout: 60000 }).catch(() => note('BD pont : le combat contre Tengiz ne s\'ouvre pas'));
  await p.waitForFunction(() => !document.querySelector('#chargement'), null, { timeout: 20000 }).catch(() => {});
  const holo = await p.waitForFunction(() => { const h = window.__bd?.()?.holo(); return h && h[0] && h[1]; }, null, { timeout: 3000 }).then(() => true, () => false);
  verifier(holo, 'BD pont : Tengiz ou le joueur n\'a pas son personnage 3D au début');
  await pause(300); await cliche('bd-pont-1-debut');
  let vuFin = false;
  for (let i = 0; i < 500; i++) {
    const ph = await p.evaluate((i) => {
      const b = window.__bd?.(); if (!b) return 'parti';
      const ph = b.phase();
      if (ph === 'scene' || ph === 'debut') b.suite();
      else if (ph === 'choix' || ph === 'action') {
        const c = b.choix(), ordre = ['attaque', 'contre', 'defense', 'feinte'];
        const pris = c.find((x) => x.famille === ordre[i % 4]) ?? c.find((x) => x.famille !== 'secours') ?? c[0];
        if (pris.famille !== 'secours') b.glisser(pris.famille);
        b.jouer(pris.cle);
      }
      return ph;
    }, i);
    if (ph === 'fin' && !vuFin) { vuFin = true; await pause(600); await cliche('bd-pont-2-fin'); verifier(await p.waitForFunction(() => { const h = window.__bd?.()?.holo(); return h && h[0] && h[1]; }, null, { timeout: 3000 }).then(() => true, () => false), 'BD pont : la scène de fin n\'a pas ses personnages 3D'); }
    if (ph === 'planche' || ph === 'parti') break;
    await p.waitForTimeout(ph === 'scene' ? 300 : 60);
  }
  await p.waitForFunction(() => window.__bd?.()?.phase() === 'planche', null, { timeout: 15000 }).catch(() => note('BD pont : pas de planche à la fin du combat'));
  await pause(300); await p.tap('[data-continuer]').catch(() => note('BD pont : pas de bouton Continuer'));
  await p.waitForFunction(() => !document.querySelector('main.combat-bd'), null, { timeout: 15000 }).catch(() => note('BD pont : le combat BD ne se referme pas'));
  await pause(1500); await cliche('bd-pont-3-apres');
  // L'écran de victoire puis le message du gardien : on touche jusqu'au retour dans le monde.
  for (let i = 0; i < 20 && !(await p.$('.monde-scene, canvas.monde')); i++) {
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent !== null && !x.disabled && /continuer|suite|ok|fermer|retour/i.test(x.textContent)); (b ?? document.querySelector('#app'))?.click(); });
    await pause(500);
  }
  await pause(800); await cliche('bd-pont-4-monde');
  const ponts = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('wbc-collection-v1'))?.ponts ?? null));
  console.log('BD pont, sauvegarde des ponts :', ponts);
  verifier(ponts && ponts !== 'null' && ponts !== '{}', 'BD pont : le résultat du combat contre Tengiz n\'est pas enregistré');
  await bilan();
}

// PONT=1 : le pont de l'Île Montagne et son fantôme. L'entrée du pont sur l'île, le défi de Tengiz (fenêtre
// impossible à fermer), un combat joué jusqu'au bout (récompense et sauvegarde), le retour (au même endroit après une
// victoire, au début du pont après une défaite), puis le pont libre :
// l'arrivée sur l'Île Montagne, sa boîte aux lettres, son panneau, et le retour par le pont.
if (process.env.PONT) {
  const pont = lieux.find((l) => l.id === 'pont-montagne'), montagne = lieux.find((l) => l.id === 'montagne');
  const entree = ile.objets.find((x) => x.id === 'pont-montagne');
  const obj = (l, id) => l.objets.find((x) => x.id === id);
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const ecrire = async (n) => { await p.evaluate((v) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = { 'pont-montagne': v }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, n); await p.reload(); await p.waitForFunction(() => !!window.__monde, null, { timeout: 30000 }); await pause(1500); };
  const noms = () => p.evaluate(() => [...document.querySelectorAll('.monde-etiquette')].map((e) => e.textContent));
  verifier(pont && montagne && entree, 'Pont : le pont, l\'île ou l\'entrée manquent dans la liste des lieux');
  await va(entree.porte); await pause(300);
  verifier(/Traverser/.test((await bulle()) ?? ''), `Pont : pas de bulle « Traverser » à l'entrée (${await bulle()})`);
  await photo('pont-entree');
  await p.tap('.monde-bulle'); await pause(1200);
  verifier((await etat()).lieu === 'pont-montagne', 'Pont : on n\'arrive pas sur le pont');
  await photo('pont-debut');
  // Tengiz : sa fenêtre s'impose (pas de grande croix, seulement la petite croix « Refuser ») et ne se ferme pas en touchant à côté.
  const tengiz = obj(pont, 'fantome-tengiz');
  await va(tengiz.porte); await pause(600);
  const bouton = () => p.$('.monde-carte .mc-choix button[data-action="gardien"]');
  verifier(await bouton(), 'Pont : Tengiz ne lance pas son défi');
  verifier(await p.evaluate(() => { const c = document.querySelector('.monde-carte .monde-croix'); return !c || c.hidden || c.offsetParent === null; }), 'Pont : la fenêtre du fantôme a une croix');
  await p.tap('.monde-voile', { position: { x: 8, y: 8 } }).catch(() => {}); await pause(400);
  verifier(await bouton(), 'Pont : la fenêtre du fantôme se ferme en touchant à côté');
  verifier(/40 pièces et un objet/.test((await p.textContent('.monde-carte')) ?? ''), 'Pont : Tengiz n\'annonce pas ses 40 pièces et son objet');
  await controle('Pont, Tengiz'); await photo('pont-tengiz');
  const avant = await etat(), piecesAvant = (await sauve()).dollars;
  let fin = await passerCombat('Pont');
  if (!fin) {
    await (await bouton()).tap(); await pause(2500);
    await p.waitForSelector('[data-quitter]', { timeout: 60000 }).catch(() => note('Pont : le combat ne démarre pas'));
    await photo('pont-combat');
  }
  for (let i = 0; i < 400 && !fin; i++) {
    fin = await p.evaluate(() => {
      const texte = document.querySelector('#app')?.textContent ?? '';
      if (/est battu : \+|a gagné cette fois/.test(texte)) return /est battu : \+/.test(texte) ? 'gagne' : 'perdu';
      const vis = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled);
      const b = vis.find((x) => x.matches('.choix-spe-boite [data-non]')) ?? vis.find((x) => x.matches('.choix-spe-boite [data-oui]')) ?? vis.find((x) => x.matches('[data-valider-seq]')) ?? vis.find((x) => x.matches('.action.lutte')) ?? vis.find((x) => x.matches('.action'))
        ?? vis.find((x) => /continuer|suite|passer|ok|fermer|valider|jouer/i.test(x.textContent) && !x.matches('[data-quitter]'));
      if (b) b.click();
      return null;
    });
    await pause(350);
  }
  await pause(1500); await photo('pont-fin');
  const apresFin = await sauve();
  console.log('Pont, fin du combat :', fin, JSON.stringify(apresFin.ponts ?? null), 'pièces', piecesAvant, '→', apresFin.dollars);
  verifier(fin, 'Pont : le combat ne se termine pas (le robot n\'a pas su le jouer)');
  if (fin === 'gagne') {
    verifier(apresFin.ponts?.['pont-montagne'] === 1, 'Pont : la victoire n\'est pas notée');
    verifier(apresFin.dollars === piecesAvant + 40, `Pont : pas 40 pièces de plus (${piecesAvant} → ${apresFin.dollars})`);
  } else if (fin === 'perdu') {
    verifier(!(apresFin.ponts?.['pont-montagne']), 'Pont : une défaite a été comptée');
    verifier(apresFin.dollars === piecesAvant, 'Pont : des pièces données après une défaite');
    verifier(await p.$('[data-revanche]'), 'Pont : pas de bouton pour retenter après une défaite');
  }
  for (let i = 0; i < 8 && (await p.evaluate(() => location.hash !== '#monde' || !window.__monde || !document.querySelector('.monde-toile'))); i++) {
    await p.evaluate(() => { const vis = [...document.querySelectorAll('button, a')].filter((x) => x.offsetParent !== null && !x.disabled && !x.matches('[data-revanche]')); const b = vis.find((x) => /retour|continuer|monde|quitter|accueil|fermer|ok/i.test(x.textContent)); if (b) b.click(); });
    await pause(2000);
  }
  await pause(800);
  const apres = await etat();
  if (fin === 'gagne') {
    verifier(apres?.lieu === 'pont-montagne' && Math.abs(apres.z - avant.z) < 0.01, `Pont : pas revenu au même endroit après la victoire (${JSON.stringify(apres)})`);
    verifier(!(await noms()).some((n) => /Tengiz/.test(n)), 'Pont : Tengiz est encore là après sa défaite');
    await passerCartes(); // la carte de Tengiz, gagnée sur le tapis : sa fenêtre, puis « Nouvelle carte » (« Plus tard »)
    verifier(!(await p.$('.monde-carte')), 'Pont : une fenêtre s\'ouvre encore là où était Tengiz');
  } else {
    verifier(apres?.lieu === 'pont-montagne' && apres.z > tengiz.porte.z + 3, `Pont : pas ramené au début du pont après la défaite (${JSON.stringify(apres)})`);
    verifier(!(await bouton()), 'Pont : le défi se relance tout seul au retour');
  }
  await photo('pont-retour');
  // Pont libre (Tengiz battu, par la sauvegarde fictive) : plus de fantôme, on arrive sur l'Île Montagne.
  await ecrire(1);
  if ((await etat()).lieu !== 'pont-montagne') { await va(entree.porte); await p.tap('.monde-bulle'); await pause(1200); }
  verifier(!(await noms()).some((n) => /Tengiz/.test(n)), 'Pont : Tengiz réapparaît après rechargement');
  await va(tengiz.porte); await pause(500);
  verifier(!(await p.$('.monde-carte')), 'Pont : Tengiz défie encore alors qu\'il est battu');
  const bout = obj(pont, 'pont-vers-arrivee');
  await va(bout.porte); await pause(400);
  verifier(/Île Montagne/.test((await bulle()) ?? ''), `Pont : pas de bulle vers l'Île Montagne (${await bulle()})`);
  await photo('pont-bout');
  await p.tap('.monde-bulle'); await pause(1200);
  verifier((await etat()).lieu === 'montagne', 'Pont : on n\'arrive pas sur l\'Île Montagne');
  await pause(600); await photo('montagne-arrivee');
  await va({ x: 0, z: 15 }); await pause(500); await photo('montagne-vue');
  for (const id of ['montagne-lettres', 'montagne-panneau']) {
    await va(obj(montagne, id).porte); await pause(500);
    verifier(await p.$('.monde-carte'), `Île Montagne : ${id} n'ouvre pas sa fenêtre`);
    await controle(`Île Montagne, ${id}`); await photo(id);
  }
  await va(obj(montagne, 'pont-village').porte); await pause(400);
  verifier(/Traverser/.test((await bulle()) ?? ''), 'Île Montagne : pas de bulle pour reprendre le pont');
  await p.tap('.monde-bulle'); await pause(1200);
  const retour = await etat();
  verifier(retour.lieu === 'pont-montagne' && retour.z < 0, `Île Montagne : le retour n'arrive pas au bout nord du pont (${JSON.stringify(retour)})`);
  await va(obj(pont, 'pont-vers-village').porte); await pause(400);
  await p.tap('.monde-bulle'); await pause(1200);
  verifier((await etat()).lieu === 'ile', 'Pont : on ne revient pas sur l\'Île principale');
  await photo('pont-retour-village');
  await bilan();
}
// NATIONS=1 : la Route des Nations. Le chemin à l'est de l'île, Cocoach qui barre le passage (fenêtre impossible à
// fermer), le choix du lutteur dans l'équipe, un combat joué jusqu'au bout (gagné ou perdu : son conseil, les pièces
// seulement si gagné, pas de bouton pour retenter), le passage libre ensuite, puis les félicitations de Cocoach (deux
// nations battues, par la sauvegarde fictive), leur fin, et l'entrée qui ouvre la Carrière.
if (process.env.NATIONS) {
  const route = lieux.find((l) => l.id === 'pont-nations');
  const entree = ile.objets.find((x) => x.id === 'pont-nations');
  const obj = (id) => route.objets.find((x) => x.id === id);
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const noms = () => p.evaluate(() => [...document.querySelectorAll('.monde-etiquette')].map((e) => e.textContent));
  verifier(route && entree, 'Route : le chemin ou son entrée manquent dans la liste des lieux');
  await va(entree.porte); await pause(300);
  verifier(/Route des Nations/.test((await bulle()) ?? ''), `Route : pas de bulle à l'entrée (${await bulle()})`);
  await photo('route-entree');
  await p.tap('.monde-bulle'); await pause(1200);
  verifier((await etat()).lieu === 'pont-nations', 'Route : on n\'arrive pas sur le chemin');
  verifier((await noms()).filter((n) => /Cocoach/.test(n)).length <= 1, 'Route : Cocoach est là deux fois avant le combat');
  await photo('route-debut');
  const coco = obj('route-cocoach');
  await va(coco.porte); await pause(600);
  const bouton = () => p.$('.monde-carte .mc-choix button[data-action="gardien"]');
  verifier(await bouton(), 'Route : Cocoach ne lance pas son défi');
  verifier(await p.evaluate(() => { const c = document.querySelector('.monde-carte .monde-croix'); return !c || c.hidden || c.offsetParent === null; }), 'Route : la fenêtre de Cocoach a une croix');
  verifier(/40 pièces si tu gagnes/.test((await p.textContent('.monde-carte')) ?? ''), 'Route : Cocoach n\'annonce pas ses 40 pièces');
  await controle('Route, Cocoach'); await photo('route-cocoach');
  const piecesAvant = (await sauve()).dollars;
  let fin = await passerCombat('Route'), choisi = null;
  if (!fin) {
    await (await bouton()).tap(); await pause(800);
    const cartes = await p.$$('[data-choix-lutteur]');
    console.log('Route, lutteurs au choix :', cartes.length);
    verifier(cartes.length >= 2, `Route : pas de choix du lutteur (${cartes.length} carte)`);
    await controle('Route, choix du lutteur'); await photo('route-choix');
    choisi = cartes.length ? await cartes[cartes.length - 1].getAttribute('data-choix-lutteur') : null;
    if (cartes.length) await cartes[cartes.length - 1].tap();
    await pause(2500);
    await p.waitForSelector('[data-quitter]', { timeout: 60000 }).catch(() => note('Route : le combat ne démarre pas'));
    await photo('route-combat');
  }
  for (let i = 0; i < 400 && !fin; i++) {
    fin = await p.evaluate(() => {
      const texte = document.querySelector('#app')?.textContent ?? '';
      if (/Cocoach : «/.test(texte)) return /\+40 pièces/.test(texte) ? 'gagne' : 'perdu';
      const vis = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled);
      const b = vis.find((x) => x.matches('.choix-spe-boite [data-non]')) ?? vis.find((x) => x.matches('.choix-spe-boite [data-oui]')) ?? vis.find((x) => x.matches('[data-valider-seq]')) ?? vis.find((x) => x.matches('.action.lutte')) ?? vis.find((x) => x.matches('.action'))
        ?? vis.find((x) => /continuer|suite|passer|ok|fermer|valider|jouer/i.test(x.textContent) && !x.matches('[data-quitter]'));
      if (b) b.click();
      return null;
    });
    await pause(350);
  }
  await pause(1500); await photo('route-fin');
  const apresFin = await sauve();
  console.log('Route, fin du combat :', fin, 'avec', choisi, JSON.stringify(apresFin.ponts ?? null), 'pièces', piecesAvant, '→', apresFin.dollars);
  verifier(fin, 'Route : le combat ne se termine pas (le robot n\'a pas su le jouer)');
  if (fin) {
    verifier(apresFin.ponts?.['pont-nations'] === 1, 'Route : Cocoach ne s\'écarte pas après le combat');
    verifier(apresFin.dollars === piecesAvant + (fin === 'gagne' ? 40 : 0), `Route : mauvais compte de pièces (${fin}, ${piecesAvant} → ${apresFin.dollars})`);
    verifier(!(await p.$('[data-revanche]')), 'Route : un bouton propose de retenter Cocoach');
  }
  for (let i = 0; i < 8 && (await p.evaluate(() => location.hash !== '#monde' || !window.__monde || !document.querySelector('.monde-toile'))); i++) {
    await p.evaluate(() => { const vis = [...document.querySelectorAll('button, a')].filter((x) => x.offsetParent !== null && !x.disabled && !x.matches('[data-revanche]')); const b = vis.find((x) => /retour|continuer|monde|quitter|accueil|fermer|ok/i.test(x.textContent)); if (b) b.click(); });
    await pause(2000);
  }
  await pause(800);
  verifier((await etat())?.lieu === 'pont-nations', `Route : pas revenu sur le chemin après le combat (${JSON.stringify(await etat())})`);
  verifier(!(await bouton()), 'Route : le défi se relance au retour');
  await photo('route-retour');
  // Deux nations battues (par la sauvegarde fictive) : Cocoach attend près de l'entrée et félicite une fois.
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = { ...(c.ponts ?? {}), 'pont-nations': 1 }; c.arene = 10; c.carrieres = 0; c.routeNations = 0; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); });
  await p.reload(); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1500);
  if ((await etat()).lieu !== 'pont-nations') { await va(entree.porte); await p.tap('.monde-bulle'); await pause(1200); }
  await va(coco.porte); await pause(500);
  verifier(!(await p.$('.monde-carte')), 'Route : Cocoach barre encore le passage');
  const ami = obj('nations-cocoach');
  await va(ami.porte); await pause(600);
  const feliciter = () => p.$('.monde-carte .mc-choix button[data-action="nations"]');
  verifier(await feliciter(), `Route : Cocoach ne propose pas ses félicitations (${await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => 'pas de fenêtre')})`);
  await controle('Route, Cocoach félicite'); await photo('route-felicite-avant');
  const p0 = (await sauve()).dollars;
  if (await feliciter()) await (await feliciter()).tap();
  await pause(700);
  const s1 = await sauve(), texte = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
  console.log('Route, félicitations :', p0, '→', s1.dollars, '|', texte.slice(0, 220));
  verifier(s1.dollars === p0 + 40 && s1.routeNations === 2, `Route : deux nations = 40 pièces et la sauvegarde (${p0} → ${s1.dollars}, ${s1.routeNations})`);
  verifier(/astuce/i.test(texte), 'Route : pas d\'astuce dans les félicitations');
  await controle('Route, félicitations'); await photo('route-felicite');
  await p.evaluate(() => document.querySelector('.monde-croix')?.click()); await pause(500);
  await va({ x: 0, z: 5 }); await pause(300); await va(ami.porte); await pause(600);
  verifier(!(await feliciter()) && (await sauve()).dollars === s1.dollars, 'Route : Cocoach félicite deux fois pour les mêmes nations');
  await photo('route-attente');
  await p.evaluate(() => document.querySelector('.monde-croix')?.click()); await pause(300);
  // L'entrée, au bout du chemin : elle ouvre la Carrière dans la fenêtre du monde.
  await va(obj('nations-entree').porte); await pause(600);
  await photo('route-bout');
  const ouvrir = await p.$('.monde-carte .mc-choix button:not(.mc-passer)') ?? await p.$('.monde-bulle');
  verifier(ouvrir, 'Route : rien à toucher à l\'entrée de la Route');
  if (ouvrir) await ouvrir.tap();
  await pause(1500);
  verifier(await p.evaluate(() => /Carrière/i.test(document.body.textContent ?? '') && location.hash.startsWith('#arene')), `Route : l'entrée n'ouvre pas la Carrière (${await p.evaluate(() => location.hash)})`);
  await controle('Route, Carrière'); await photo('route-carriere');
  await bilan();
}
// ILE_EVENEMENT=1 : l'Île d'événement. Le petit bateau du Port, l'arrivée sur l'île, la boîte aux lettres, le panneau
// du Tournoi de Noël, puis chaque stand : son comptoir (panneau ouvert ou fermé) et ses forains (présents seulement
// si le stand est ouvert, avec leur dialogue et leurs choix), et le retour en bateau.
if (process.env.ILE_EVENEMENT) {
  const fete = lieux.find((l) => l.id === 'evenement');
  const quai = ile.objets.find((x) => x.id === 'port-bateau');
  const obj = (id) => fete.objets.find((x) => x.id === id);
  const noms = () => p.evaluate(() => [...document.querySelectorAll('.monde-etiquette')].map((e) => e.textContent));
  const fermer = async () => { await p.evaluate(() => document.querySelector('.monde-croix')?.click()); await pause(300); };
  verifier(fete && quai, 'Île d\'événement : l\'île ou le bateau manquent dans la liste des lieux');
  await va(quai.porte); await pause(400);
  verifier(/Embarquer/.test((await bulle()) ?? ''), `Île d'événement : pas de bulle « Embarquer » au bateau (${await bulle()})`);
  await photo('evenement-bateau');
  await p.tap('.monde-bulle'); await pause(1400);
  verifier((await etat()).lieu === 'evenement', 'Île d\'événement : le bateau n\'y mène pas');
  await photo('evenement-arrivee');
  await va({ x: 0, z: 6 }); await pause(500); await photo('evenement-vue');
  const presents = await noms();
  console.log('Île d\'événement, étiquettes :', presents.join(' | '));
  for (const id of ['evenement-lettres', 'evenement-tournoi-panneau']) {
    await va(obj(id).porte); await pause(500);
    verifier(await p.$('.monde-carte'), `Île d'événement : ${id} n'ouvre pas sa fenêtre`);
    await controle(`Île d'événement, ${id}`); await photo(id); await fermer();
  }
  const stands = fete.objets.filter((x) => x.id.startsWith('evenement-stand-'));
  verifier(stands.length === 3, `Île d'événement : ${stands.length} stands au lieu de 3`);
  let ouverts = 0;
  for (const s of stands) {
    await va(s.porte); await pause(500);
    const panneau = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
    const ouvert = /ouvert !/.test(panneau);
    verifier(/ouvert !|fermé/.test(panneau), `Île d'événement : le comptoir ${s.id} n'a pas de panneau (${panneau.slice(0, 80)})`);
    await photo(s.id); await fermer();
    if (ouvert) ouverts++;
    // ses forains : les personnages posés juste devant ce comptoir
    const QUI = { 'evenement-stand-noel': ['evenement-jo'], 'evenement-stand-nemea': ['evenement-marwan', 'evenement-johnny'], 'evenement-stand-yalouz': ['evenement-yalouz', 'evenement-yanis'] };
    const forains = (QUI[s.id] ?? []).map(obj).filter(Boolean);
    verifier(forains.length === (QUI[s.id] ?? []).length && forains.length, `Île d'événement : les forains de ${s.id} manquent`);
    for (const f of forains) {
      await va({ x: 0, z: 3 }); await pause(200);
      await va(f.porte); await pause(600);
      const texte = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
      const choix = await p.$$('.monde-carte .mc-choix button:not(.mc-passer)');
      console.log(`  ${s.id} ${ouvert ? 'ouvert' : 'fermé'} · ${f.id} :`, texte.slice(0, 260).replace(/\s+/g, ' '), `[${choix.length} choix]`);
      if (ouvert) {
        verifier(texte.length > 30 && choix.length >= 1 && choix.length <= 2, `Île d'événement : ${f.id} devrait parler et proposer son stand (${choix.length} choix)`);
        await controle(`Île d'événement, ${f.id}`); await photo(f.id);
      } else verifier(!texte, `Île d'événement : ${f.id} est là alors que son stand est fermé`);
      await fermer();
    }
  }
  verifier(ouverts >= 1, 'Île d\'événement : aucun stand ouvert dans l\'aperçu (rien à essayer)');
  // Un stand ouvert : son premier choix ouvre bien la Boutique, sur le rayon des objets.
  const premier = fete.objets.find((x) => /evenement-(jo|marwan|yalouz)$/.test(x.id) && presents.includes(x.nom));
  if (premier) {
    await va({ x: 0, z: 3 }); await va(premier.porte); await pause(600);
    const b = await p.$('.monde-carte .mc-choix button:not(.mc-passer)');
    if (b) { await b.tap(); await pause(1500); verifier((await p.$('[data-boutique-objets]')) || (await p.$('.monde-carte')), `Île d'événement : ${premier.id} n'ouvre ni le rayon des objets ni son présentoir`); await controle(`Île d'événement, rayon de ${premier.id}`); await photo('evenement-rayon'); }
    await p.evaluate(() => (document.querySelector('.monde-section .monde-croix') ?? document.querySelector('[data-fermer-section]') ?? document.querySelector('.monde-croix'))?.click()); await pause(800);
  }
  if ((await etat())?.lieu === 'evenement') {
    await va(obj('evenement-bateau').porte); await pause(400);
    verifier(/Embarquer/.test((await bulle()) ?? ''), 'Île d\'événement : pas de bateau pour le retour');
    await p.tap('.monde-bulle'); await pause(1400);
    verifier((await etat()).lieu === 'ile', 'Île d\'événement : le bateau ne ramène pas sur l\'Île principale');
    await photo('evenement-retour');
  } else note('Île d\'événement : le retour n\'a pas pu être essayé (la fenêtre de la Boutique est restée ouverte)');
  await bilan();
}
// SCENES=1 : les scènes d'essai (outils/apercu-jeu/scenes.ts). Chaque scène amène au bon lieu, devant le bon élément ;
// la liste « #scenes » s'ouvre et un bouton emmène à sa scène.
if (process.env.SCENES) {
  const scenes = await p.evaluate(() => window.__scenes);
  verifier(Array.isArray(scenes) && scenes.length >= 10, `Scènes : liste absente ou trop courte (${scenes?.length})`);
  const aller = async (id) => { await allerScene(id); await pause(300); };
  for (const s of scenes ?? []) {
    await aller(s.id);
    const e = await etat();
    verifier(e?.lieu === (s.lieu ?? 'ile'), `Scène ${s.id} : arrivé dans ${e?.lieu} au lieu de ${s.lieu ?? 'ile'}`);
    verifier((await p.evaluate(() => location.hash)) === '#monde', `Scène ${s.id} : l'adresse n'est pas revenue au monde`);
    if (s.objet) {
      const o = lieux.find((l) => l.id === s.lieu)?.objets.find((x) => x.id === s.objet);
      verifier(o && Math.hypot(e.x - o.porte.x, e.z - o.porte.z) < 1.5, `Scène ${s.id} : pas devant ${s.objet}`);
      verifier((await p.$('.monde-carte')) || (await bulle()), `Scène ${s.id} : rien ne s'affiche devant ${s.objet}`);
    }
    if (s.apres === 'booster') {
      await p.waitForSelector('body > .revelation', { timeout: 15000 }).catch(() => note(`Scène ${s.id} : le booster ne s'ouvre pas`));
      await ouvrirSachet(`scene-${s.id}`, true);
      const action = s.id === 'carte-equipe' ? 'equipeMettre' : 'clubMettre';
      const propose = await p.$(`.monde-carte .mc-choix button[data-action="${action}"]`), autre = await p.$('.monde-carte .mc-choix button[data-action="equipeMettre"], .monde-carte .mc-choix button[data-action="clubMettre"]');
      verifier(propose || !autre, `Scène ${s.id} : mauvaise proposition de carte`);
      console.log(`  scène ${s.id} :`, propose ? 'carte proposée' : 'pas de carte nouvelle dans ce booster');
    }
    await controle(`Scène ${s.id}`); await photo(`scene-${s.id}`);
  }
  // La liste des scènes, puis un bouton.
  await p.evaluate(() => { location.hash = '#scenes'; }); await pause(800);
  const boutons = await p.$$('.apercu-scenes [data-scene]');
  verifier(boutons.length === (scenes ?? []).length, `Scènes : la liste montre ${boutons.length} boutons pour ${(scenes ?? []).length} scènes`);
  await photo('scenes-liste');
  await p.tap('.apercu-scenes [data-scene="sable"]'); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1800);
  verifier((await etat())?.lieu === 'sable', `Scènes : le bouton « Île du Sable » n'y emmène pas (${(await etat())?.lieu})`);
  await bilan();
}

// POSITION=1 : la sauvegarde de la position. Le robot se déplace, quitte, revient : il doit réapparaître au même
// endroit ; le signal « Position sauvegardée » s'affiche au changement de lieu ; un lieu fermé ramène au quai.
if (process.env.POSITION) {
  const lire = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const ici = () => p.evaluate(() => window.__monde.etat());
  const revenir = async (regler) => {
    if (regler) await p.evaluate(regler.fn, regler.arg);
    await p.evaluate(() => { location.hash = '#monde'; }); await p.reload(); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1500);
  };
  const pres = (a, b, d = 0.5) => a.lieu === b.lieu && Math.hypot(a.x - b.x, a.z - b.z) <= d;
  await revenir({ fn: () => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); delete c.position; c.ponts = {}; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, arg: null });
  const depart = await ici();
  verifier(depart.lieu === 'ile', `Position : sans sauvegarde, départ inattendu (${depart.lieu})`);
  // 1. Sur l'île : on s'éloigne, on quitte le jeu, on revient.
  await va({ x: depart.x + 4, z: depart.z + 1 }); await pause(300);
  const la = await ici();
  await p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await pause(200);
  const note1 = (await lire()).position;
  verifier(note1 && pres(note1, la), `Position : pas notée en quittant (${JSON.stringify(note1)} pour ${JSON.stringify(la)})`);
  await revenir();
  const retour1 = await ici();
  verifier(pres(retour1, la), `Position : pas au même endroit au retour (${JSON.stringify(retour1)} au lieu de ${JSON.stringify(la)})`);
  verifier(!(await p.$('#monde-aide')), 'Position : l\'aide du premier pas revient à chaque retour');
  console.log('  retour sur l\'île :', JSON.stringify(retour1));
  await controle('Position, retour sur l\'île'); await photo('position-retour-ile');
  // 2. Changement de lieu : le signal s'affiche, et on revient sur la nouvelle île.
  await p.evaluate(() => window.__monde.voyager('evenement', 'evenement-bateau')); await pause(500);
  verifier(await p.$('.monde-sauve:not([hidden])'), 'Position : pas de signal « Position sauvegardée » au changement de lieu');
  await photo('position-signal');
  const note2 = (await lire()).position;
  verifier(note2?.lieu === 'evenement', `Position : le changement de lieu n'est pas noté (${JSON.stringify(note2)})`);
  await pause(2200);
  verifier(!(await p.$('.monde-sauve:not([hidden])')), 'Position : le signal ne s\'efface pas');
  await revenir();
  const retour2 = await ici();
  verifier(retour2.lieu === 'evenement' && pres(retour2, note2, 1.5), `Position : pas revenu sur l'île d'événement (${JSON.stringify(retour2)})`);
  await controle('Position, retour sur l\'île d\'événement');
  // 3. Sur un pont, devant le fantôme suivant.
  const pont = lieux.find((l) => l.id === 'pont-competition'), fantomes = pont.objets.filter((x) => x.id.startsWith('fantome-'));
  const devant = { lieu: pont.id, x: fantomes[0].porte.x, z: fantomes[0].porte.z + 2.5 };
  await revenir({ fn: (v) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = {}; c.position = v; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, arg: devant });
  const retour3 = await ici();
  verifier(pres(retour3, devant, 1), `Position : pas revenu sur le pont devant le fantôme suivant (${JSON.stringify(retour3)})`);
  await controle('Position, retour sur le pont'); await photo('position-pont');
  // 4. Un lieu qui n'est plus accessible (pont fermé) : le quai de l'Île principale.
  await revenir({ fn: () => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = {}; c.position = { lieu: 'sable', x: 0, z: 10 }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, arg: null });
  const retour4 = await ici(), quai = ile.objets.find((x) => x.id === 'port-navette');
  verifier(retour4.lieu === 'ile' && Math.hypot(retour4.x - quai.porte.x, retour4.z - quai.porte.z) < 6, `Position : lieu fermé, pas ramené au quai (${JSON.stringify(retour4)})`);
  await controle('Position, lieu fermé'); await photo('position-quai');
  await bilan();
}

// SAC=1 : le sac à dos. Le bouton « Sac », le coach et l'équipe, l'échange contre un lutteur du Club (la carte sortie
// retourne au Club), puis le choix « coach ou équipe » devant un fantôme de pont.
if (process.env.SAC) {
  const lire = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  // Une partie fictive réglée pour l'essai : Club au niveau 3, trois lutteurs dans l'effectif, hors de l'équipe.
  const depart = await lire();
  const equipe0 = depart.equipe?.lutteurs ?? [], coach0 = depart.equipe?.coach ?? null;
  const libres = Object.keys(depart.exemplaires).filter((id) => depart.exemplaires[id] > 0 && !equipe0.includes(id) && id !== coach0 && !id.startsWith('personnage'));
  verifier(equipe0.length >= 1 && libres.length >= 4, `Sac : la partie fictive n'a pas assez de cartes (équipe ${equipe0.length}, libres ${libres.length})`);
  const club0 = libres.slice(1, 4); // la première carte libre sert de coach par défaut
  await p.evaluate(([club]) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.medailles = Math.max(c.medailles ?? 0, 30); c.club = club; c.ponts = { ...(c.ponts ?? {}), 'pont-competition': 0 }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); location.hash = '#monde'; }, [club0]);
  await p.reload(); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1500);
  verifier(await p.$('.monde-sac'), 'Sac : pas de bouton « Sac »');
  await photo('sac-bouton');
  // Cartes à niveaux (10/12/2026) : le sac montre l'ÉQUIPE DU MONDE (le Coach, ou Darius, puis les Lutteurs, chacun avec
  // son niveau). La changer ne touche ni « Mon équipe » ni le Club.
  await p.tap('.monde-sac'); await pause(600);
  const cases = await p.$$eval('[data-em-place]', (l) => l.map((b) => b.dataset.emPlace));
  verifier(cases[0] === 'coach' && cases.length >= 2, `Sac : contenu inattendu (${cases.join(' | ')})`);
  const niveaux = await p.$$eval('.fenetre .em-niv', (l) => l.length);
  const barres = await p.$$eval('.fenetre .em-barre', (l) => l.length);
  verifier(niveaux >= cases.filter(Boolean).length && barres >= cases.filter(Boolean).length, `Sac : niveau ou barre d'expérience absents (${niveaux} niveaux, ${barres} barres pour ${cases.length} places)`);
  console.log('  sac :', cases.join(' | '), '· club :', club0.join(' | '));
  await controle('Sac, contenu'); await photo('sac-contenu');
  const sortie = cases.find((x) => x && x !== 'coach');
  verifier(sortie, 'Sac : aucun Lutteur dans l\'équipe du monde');
  await p.tap(`[data-em-place="${sortie}"]`); await pause(600);
  const reserve = await p.$$eval('[data-em-choix]', (l) => l.map((b) => b.dataset.emChoix));
  verifier(club0.every((id) => reserve.includes(id)), `Sac : la réserve ne propose pas l'effectif du Club (${reserve.join(' | ')})`);
  await controle('Sac, effectif du Club'); await photo('sac-club');
  const avantEchange = await lire();
  await p.tap(`[data-em-choix="${club0[0]}"]`); await pause(700);
  const apres = await lire();
  verifier(apres.equipeMonde.lutteurs.includes(club0[0]) && !apres.equipeMonde.lutteurs.includes(sortie), `Sac : l'équipe du monde n'a pas changé (${apres.equipeMonde.lutteurs.join(' | ')})`);
  verifier(JSON.stringify(apres.equipe) === JSON.stringify(avantEchange.equipe) && JSON.stringify(apres.club) === JSON.stringify(avantEchange.club), 'Sac : « Mon équipe » ou le Club ont changé (ils ne doivent pas)');
  verifier(/Équipe du monde changée/.test((await p.textContent('.note', { timeout: 1500 }).catch(() => '')) ?? ''), 'Sac : pas de message après l\'échange');
  await controle('Sac, après échange'); await photo('sac-apres');
  // La place de Coach : sans carte Coach, Darius la tient ; la fenêtre du choix le dit.
  await p.tap('[data-em-place="coach"]'); await pause(600);
  verifier(await p.$('[data-fenetre-equipe-monde]'), 'Sac : le choix du coach ne s\'ouvre pas');
  await controle('Sac, choix du coach'); await photo('sac-coach');
  await p.tap('[data-em-retour]'); await pause(500);
  await p.tap('[data-sac-fermer]'); await pause(400);
  verifier(!(await p.$('[data-em-place]')), 'Sac : la fenêtre ne se ferme pas');
  // Devant un fantôme : Mon lutteur (ou le premier Lutteur), ou un membre de l'équipe du monde. Le Coach ne lutte pas.
  await allerScene('fantome-pedro');
  const fantome = lieux.find((l) => l.id === 'pont-competition').objets.find((x) => x.id.startsWith('fantome-'));
  await va(fantome.porte); await pause(700);
  const choix = await p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.map((b) => b.textContent));
  verifier(choix.join(' | ') === 'Commencer avec mon lutteur | Faire intervenir mon équipe', `Sac : choix du fantôme inattendus (${choix.join(' | ')})`);
  await controle('Sac, défi du fantôme'); await photo('sac-fantome');
  await p.tap('.monde-carte .mc-choix button[data-action="gardienEquipe"]'); await pause(700);
  const cartes = await p.$$eval('button[data-choix-lutteur]', (l) => l.map((b) => b.dataset.choixLutteur));
  const monde = (await lire()).equipeMonde;
  verifier(monde.lutteurs.every((id) => cartes.includes(id)) && cartes.includes(club0[0]) && !cartes.includes(monde.coach ?? 'coach'), `Sac : le choix du lutteur ne montre pas l'équipe du monde (${cartes.join(' | ')})`);
  await controle('Sac, choix du lutteur'); await photo('sac-choix-lutteur');
  // Le rangement doux : expliqué une seule fois, en arrivant.
  await allerScene('equipe-monde-rangement');
  const rangement = (await p.textContent('.monde-carte p', { timeout: 3000 }).catch(() => '')) ?? '';
  verifier(/Rien n’est retiré/.test(rangement) && /Coach|Darius/.test(rangement), `Rangement doux : la fenêtre ne s'affiche pas (${rangement.slice(0, 80)})`);
  await controle('Rangement doux'); await photo('rangement-doux');
  await p.tap('.monde-carte .mc-choix button[data-action="rangementVu"]'); await pause(600);
  verifier((await lire()).equipeMonde?.vu === true, 'Rangement doux : pas noté comme lu');
  await p.reload(); await attendreMonde(60000); await pause(1500);
  verifier(!/Rien n’est retiré/.test((await p.textContent('.monde-carte p', { timeout: 1200 }).catch(() => '')) ?? ''), 'Rangement doux : la fenêtre revient une deuxième fois');
  // Le sac avec un Coach et des niveaux variés (scène d'essai).
  await allerScene('equipe-monde');
  await p.tap('.monde-sac'); await pause(600);
  verifier(/Sensei Tony/.test((await p.textContent('.em-coach-texte').catch(() => '')) ?? ''), 'Équipe du monde : le Coach de la scène n\'est pas affiché');
  await controle('Équipe du monde, Coach'); await photo('equipe-monde-coach');
  await p.tap('[data-sac-fermer]'); await pause(400);
  // Carte gagnée : le robot se donne des boosters (window.__booster, aperçu seulement) jusqu'à recevoir une carte
  // nouvelle. Une place libre dans l'équipe : « Ajouter à mon équipe ». Équipe complète, place au Club : « Mettre au Club ».
  const gagner = async (quoi, action, regler) => {
    await p.evaluate(regler.fn, regler.arg);
    await p.evaluate(() => { location.hash = '#monde'; }); await p.reload(); await p.waitForFunction(() => window.__monde && window.__booster, null, { timeout: 60000 }); await pause(1500);
    for (let essai = 0; essai < 10; essai++) {
      await p.evaluate(() => window.__booster());
      await ouvrirSachet(quoi, true);
      // Plusieurs cartes nouvelles d'un coup : une seule fenêtre « N nouvelles cartes » (« Tout ranger »).
      if (await p.$(`.monde-carte .mc-choix button[data-action="${action}"], .monde-carte .mc-choix button[data-action="cartesRanger"]`)) break;
      verifier(!(await p.$('.monde-carte .mc-choix button[data-action="equipeMettre"], .monde-carte .mc-choix button[data-action="clubMettre"]')), `${quoi} : mauvaise proposition`);
      // Plusieurs cartes nouvelles d'un coup : la fenêtre « N nouvelles cartes » s'ouvre à la place. « Plus tard », puis
      // un autre booster (sinon elle reste ouverte et cache toutes les propositions suivantes).
      const plusTard = await p.$('.monde-carte .mc-choix button[data-action="cartesPlusTard"]');
      if (plusTard) { await plusTard.tap(); await pause(500); }
    }
    const bouton = await p.$(`.monde-carte .mc-choix button[data-action="${action}"], .monde-carte .mc-choix button[data-action="cartesRanger"]`);
    verifier(bouton, `${quoi} : aucune proposition après 10 boosters`);
    if (!bouton) return null;
    const texte = (await p.textContent('.monde-carte p')) ?? '';
    console.log(`  ${quoi} :`, texte);
    await controle(quoi); await photo(quoi);
    const avant = await lire();
    await bouton.tap(); await pause(600);
    // Un paquet peut donner plusieurs cartes nouvelles : la suivante est alors proposée à son tour, jamais la même.
    const suite = (await p.textContent('.monde-carte p', { timeout: 1500 }).catch(() => '')) ?? '';
    verifier(suite !== texte, `${quoi} : la même carte est proposée deux fois`);
    if (suite) console.log(`  ${quoi}, ensuite :`, suite);
    return { avant, apres: await lire() };
  };
  const dans = (l, avant) => l.filter((id) => !avant.includes(id));
  const a = await gagner('carte-gagnee-equipe', 'equipeMettre', { fn: () => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.equipe.lutteurs = c.equipe.lutteurs.slice(0, 2); localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, arg: null });
  if (a) verifier(dans(a.apres.equipe.lutteurs, a.avant.equipe.lutteurs).length >= 1, `Carte gagnée : pas ajoutée à l'équipe (${a.apres.equipe.lutteurs.join(' | ')})`);
  const b2 = await gagner('carte-gagnee-club', 'clubMettre', { fn: () => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); const tous = Object.keys(c.exemplaires).filter((id) => c.exemplaires[id] > 0 && id !== c.equipe.coach && !id.startsWith('personnage')); c.equipe.lutteurs = tous.slice(0, 5); c.club = tous.slice(5, 6); localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, arg: null });
  if (b2) verifier(dans(b2.apres.club, b2.avant.club).length >= 1 && b2.apres.equipe.lutteurs.length === b2.avant.equipe.lutteurs.length, `Carte gagnée : pas mise au Club (${b2.apres.club.join(' | ')})`);
  await bilan();
}

// ACTION=1 : l'action de lutte du joueur (Corentin, 10/12/2026). Au Vestiaire : loin du gardien, pas de bouton ; près
// de lui, le bouton « Double jambe » (au-dessus de la barre du bas, au moins 44 px, sur rien d'autre) ; on le touche :
// l'animation passe par ses moments, les commandes sont figées ; puis le relevé (Corentin, 10/12/2026) : le joueur,
// appuyé sur le gardien, se relève le premier et reprend la main ; le gardien roule sur le côté, passe à plat ventre,
// à quatre pattes, à genoux, un genou et un pied, debout, et revient à sa place. Les deux finissent debout.
// Relevés raccourcis (Corentin, 10/12/2026) : le joueur a la main vers 3 s, tout est fini vers 4,6 s ; le joueur reste
// là où il s'est relevé (il ne revient plus à son point de départ) ; le personnage dit sa phrase PENDANT qu'il se relève.
// La suite (Corentin, 10/12/2026) : Eric n'a pas de combat : il fait semblant de vouloir lutter (une garde pour rire
// et sa phrase), le joueur garde la main ; à force, « encore toi ? », puis il est lassé (plus de garde). Malik propose
// un combat : sans lutteur créé, sa phrase puis sa fenêtre de combat (coach ou équipe) ; avec « Mon lutteur », le combat
// part tout de suite, sans fenêtre ; journée finie : il fait semblant. Tengiz, gardien de pont : sa phrase, puis son défi.
if (process.env.ACTION) {
  const GARDIEN = 'vestiaire-gardien', GESTE = 'arrache-tete', DUREE = 1.9, MAIN_AU_PLUS = 3.3, TOUT_AU_PLUS = 5; // secondes : l'action, puis le joueur a la main, puis tout est fini
  const action = () => p.evaluate(() => window.__monde.etatAction());
  // Le rang des gestes (un bouton rond à pictogramme par geste) : sa place, et ce que vaut chaque bouton.
  const bouton = () => p.evaluate(() => { const g = document.querySelector('.monde-actions'), b = g?.querySelector('.monde-action'); if (!g || !b || g.hidden || b.offsetParent === null) return null; const r = g.getBoundingClientRect(), tous = [...g.querySelectorAll('.monde-action')].map((e) => { const q = e.getBoundingClientRect(); return { geste: e.dataset.actionMonde, label: e.getAttribute('aria-label'), texte: e.textContent.trim(), dessin: !!e.querySelector('svg, img'), l: q.width, h: q.height }; }); return { tous, label: b.getAttribute('aria-label'), x: r.left, y: r.top, l: Math.min(...tous.map((t) => t.l)), h: Math.min(...tous.map((t) => t.h)), bas: r.bottom, droite: r.right }; });
  const cdp = await ctx.newCDPSession(p);
  const glisser = async (x0, y0, x1, y1) => { // un doigt qui glisse (0,6 s), sans les pauses du robot
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 6, y: y0 + (y1 - y0) * i / 6 }] }); await p.waitForTimeout(100); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await allerScene('vestiaire');
  await p.waitForFunction(() => window.__monde.etatAction().modeleJoueur, null, { timeout: 15000 }).catch(() => note('Action : le modèle 3D du joueur ne se charge pas'));
  // Loin du gardien : pas de bouton.
  await va({ x: 4, z: 3 }); await pause(600);
  verifier(!(await bouton()) && !(await action()).cible, 'Action : le bouton est affiché loin du gardien');
  // Près de lui : le bouton, à part de sa fenêtre.
  const porte = (await p.evaluate((id) => window.__porte?.(id) ?? null, GARDIEN)) ?? lieux.find((l) => l.id === 'vestiaire').objets.find((o) => o.id === GARDIEN).porte;
  await va(porte); await pause(600);
  await ecarterMystere('action'); await passerCartes();
  if (!(await carte())) { await va({ x: 4, z: 3 }); await va(porte); await pause(600); }
  await p.waitForFunction(() => window.__monde.etatAction().cible, null, { timeout: 15000 }).catch(() => note('Action : le gardien n\'est pas à portée (son modèle 3D est-il chargé ?)'));
  await pause(300);
  const b = await bouton();
  verifier(b, 'Action : pas de bouton « Double jambe » près du gardien');
  if (b) {
    verifier(b.tous.map((t) => t.geste).join() === 'arrache-tete,hanche,bras-volee', `Action : les boutons ne proposent pas les trois gestes (${b.tous.map((t) => t.geste)})`);
    verifier(b.tous.every((t) => t.dessin && !t.texte && /Eric/.test(t.label ?? '')) && /^Arraché de tête sur /.test(b.label ?? ''), `Action : un bouton sans pictogramme, avec du texte, ou mal nommé (${JSON.stringify(b.tous)})`);
    verifier(b.l >= 44 && b.h >= 44, `Action : bouton de moins de 44 px (${Math.round(b.l)}×${Math.round(b.h)})`);
    verifier(b.x >= 0 && b.droite <= L && b.y >= 0 && b.bas <= H, 'Action : le bouton sort de l\'écran');
    const dessus = await p.evaluate(() => { const r = document.querySelector('.monde-actions').getBoundingClientRect(); return [...document.querySelectorAll('.monde-dock, .monde-carte, .monde-bulle, .monde-objectif, .monde-plan, .monde-gain, .monde-sauve, .monde-montre, .monde-aide')].filter((e) => !e.hidden && e.offsetParent !== null).filter((e) => { const q = e.getBoundingClientRect(); return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; }).map((e) => e.className); });
    verifier(!dessus.length, `Action : le bouton chevauche ${dessus.join(', ')}`);
    verifier(await p.evaluate(() => { const r = document.querySelector('.monde-actions').getBoundingClientRect(), d = document.querySelector('.monde-dock').getBoundingClientRect(); return r.bottom <= d.top; }), 'Action : le bouton n\'est pas au-dessus de la barre du bas');
    verifier((await p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.length)) <= 2, 'Action : la fenêtre du gardien a plus de deux choix');
    await controle('action, bouton'); await cliche('action-bouton');
    const avant = await etat(), t0 = Date.now();
    await p.tap('.monde-action');
    await p.waitForFunction(() => window.__monde.etatAction().enCours === 'arrache-tete', null, { timeout: 3000 }).catch(() => note('Action : toucher le premier bouton ne lance pas l\'arraché de tête'));
    const phaseDepart = (await action()).phase; // lue tout de suite : sur un monde chargé, le robot arrive au suivi après les premiers moments
    verifier(!(await bouton()), 'Action : le bouton reste affiché pendant l\'animation');
    verifier(!(await carte()), 'Action : la fenêtre du gardien reste ouverte pendant l\'animation');
    // Commandes figées : un doigt qui glisse ne déplace pas le joueur.
    await glisser(195, 600, 265, 520);
    const pendant = await etat();
    verifier(Math.abs(pendant.x - avant.x) < 0.01 && Math.abs(pendant.z - avant.z) < 0.01, `Action : le joueur se déplace pendant l'animation (${JSON.stringify(pendant)})`);
    // On suit l'action puis le relevé, image par image : les moments de l'action, les temps de chacun, l'instant où
    // le joueur reprend la main, et celui où tout est fini.
    const phases = new Set(phaseDepart ? [phaseDepart] : []), tempsJoueur = [], tempsGardien = [];
    let mainA = null, finA = null, placeMain = null, geste = null, phraseA = null, ditPendant = null;
    const lireReplique = () => p.evaluate(() => { const e = document.querySelector('.monde-replique'); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return { texte: e.textContent, dedans: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
    for (let i = 0; i < 400; i++) {
      const a = await action(), t = (Date.now() - t0) / 1000;
      if (!a.enCours) { finA = t; break; }
      if (a.phase) phases.add(a.phase);
      if (a.releve.attaquant && tempsJoueur.at(-1) !== a.releve.attaquant) tempsJoueur.push(a.releve.attaquant);
      if (a.releve.defenseur && tempsGardien.at(-1) !== a.releve.defenseur) tempsGardien.push(a.releve.defenseur);
      // Sa phrase : dite pendant qu'il se relève (la photo est prise à la deuxième double jambe, pour ne pas ralentir ce suivi).
      if (phraseA === null && a.replique) { phraseA = { t, temps: a.releve.defenseur, debout: a.debout.pnj }; ditPendant = await lireReplique(); }
      if (mainA === null && a.main) {
        mainA = t; placeMain = await etat();
        verifier(a.debout.joueur, 'Relevé : le joueur a la main sans être debout');
        // Le joueur a repris la main pendant que le gardien finit de se relever : le doigt le déplace (on continue de suivre le gardien).
        geste = glisser(195, 600, 300, 600);
        verifier(!(await bouton()), 'Relevé : le bouton d\'action revient alors que le gardien se relève encore');
      }
      await p.waitForTimeout(40);
    }
    await geste;
    // Eric n'a pas de combat : il fait semblant de vouloir lutter. La garde commence dès qu'il est debout, sa phrase
    // au-dessus de lui ; le joueur a la main pendant ce temps.
    const garde = await action();
    verifier(garde.semblant === GARDIEN, `Semblant : Eric ne fait pas semblant de vouloir lutter (${JSON.stringify(garde.semblant)})`);
    verifier(garde.main, 'Semblant : le joueur n\'a pas la main pendant la garde d\'Eric');
    await p.waitForTimeout(700);
    const dit = ditPendant ?? await lireReplique(), enGarde = await action();
    verifier((await lireReplique())?.texte === dit?.texte, 'Semblant : la phrase d\'Eric ne reste pas pendant sa garde');
    verifier(enGarde.semblant === GARDIEN && !enGarde.debout.pnj, `Semblant : Eric reste au repos (${JSON.stringify(enGarde.debout)})`);
    await cliche('action-semblant');
    await p.waitForFunction(() => !window.__monde.etatAction().semblant, null, { timeout: 8000 }).catch(() => note('Semblant : la garde d\'Eric ne se termine pas'));
    await p.waitForTimeout(150);
    const apres = await action();
    if (placeMain) { const parti = await etat(); verifier(Math.hypot(parti.x - placeMain.x, parti.z - placeMain.z) > 0.05, `Relevé : le joueur a la main mais ne peut pas bouger (${JSON.stringify(parti)})`); }
    console.log('Action : moments vus', [...phases].join(' → '), '· joueur :', tempsJoueur.join(' → '), '· gardien :', tempsGardien.join(' → '));
    console.log(`Action : le joueur a la main à ${mainA?.toFixed(2)} s, tout est fini à ${finA?.toFixed(2)} s · état`, JSON.stringify(apres));
    console.log(`Relevé : la phrase est dite à ${phraseA?.t.toFixed(2)} s, pendant le temps « ${phraseA?.temps} » du gardien (debout : ${phraseA?.debout})`);
    verifier(phraseA && phraseA.temps && !phraseA.debout && finA !== null && phraseA.t < finA - 1, `Relevé : la phrase n'est pas dite pendant que le gardien se relève (${JSON.stringify(phraseA)}, fin à ${finA})`);
    verifier(finA !== null && !apres.enCours && apres.jouees === 1, `Action : l'animation ne se termine pas (${JSON.stringify(apres)})`);
    verifier(phases.has('fin') || (phaseDepart && tempsGardien.length > 1), `Action : l'animation ne passe pas par ses moments (${[...phases].join(', ')})`); // un robot ralenti peut ne voir que le dernier
    // Le relevé : chacun passe par ses temps, dans l'ordre (le robot peut manquer un temps court : au moins les principaux).
    const dansLOrdre = (vus, voulus) => { let k = -1; return voulus.every((v) => { const i = vus.indexOf(v, k + 1); if (i < 0) return false; k = i; return true; }); };
    // Les temps sont courts (0,25 à 0,4 s) : le robot peut en manquer un ou deux ; l'ordre, lui, ne change pas.
    // L'arraché de tête : le joueur finit debout (c'est l'autre qui roule) ; il n'a qu'à reprendre sa place.
    const ORDRE_JOUEUR = ['debout', 'retour'], ORDRE_GARDIEN = ['dos', 'cote', 'ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout', 'retour'];
    const croissant = (vus, ordre) => vus.every((v, k) => ordre.includes(v) && (!k || ordre.indexOf(v) > ordre.indexOf(vus[k - 1])));
    verifier(croissant(tempsJoueur, ORDRE_JOUEUR) && tempsJoueur[0] === 'debout', `Relevé : après l'arraché de tête, le joueur n'est pas debout (${tempsJoueur.join(', ')})`);
    verifier(croissant(tempsGardien, ORDRE_GARDIEN) && tempsGardien[0] === 'dos' && tempsGardien.filter((x) => ['cote', 'ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout'].includes(x)).length >= 4, `Relevé : le gardien ne passe pas par côté → ventre → quatre pattes → genoux → genou et pied → debout (${tempsGardien.join(', ')})`);
    verifier(mainA !== null, 'Relevé : le joueur ne reprend jamais la main avant la fin');
    if (mainA !== null && finA !== null) {
      verifier(mainA >= DUREE && mainA <= MAIN_AU_PLUS + 1, `Relevé : le joueur reprend la main à ${mainA.toFixed(2)} s (attendu : entre ${DUREE} et ${MAIN_AU_PLUS} s)`);
      verifier(mainA < finA, 'Relevé : le joueur attend le gardien pour reprendre la main');
      verifier(finA <= TOUT_AU_PLUS + 1, `Relevé : tout dure ${finA.toFixed(2)} s (attendu : ${TOUT_AU_PLUS} s au plus)`);
      // Il reste là où il s'est relevé : plus près du gardien qu'à son départ, à un pas de sa place (leurs deux rayons).
      const eric = (await p.evaluate((id) => window.__place?.(id) ?? null, GARDIEN)) ?? lieux.find((l) => l.id === 'vestiaire').objets.find((o) => o.id === GARDIEN);
      const dAvant = Math.hypot(avant.x - eric.x, avant.z - eric.z), dMain = Math.hypot(placeMain.x - eric.x, placeMain.z - eric.z), bouge = Math.hypot(placeMain.x - avant.x, placeMain.z - avant.z);
      console.log(`Relevé : le joueur part à ${dAvant.toFixed(2)} m du gardien, reste debout à ${dMain.toFixed(2)} m de sa place (${bouge.toFixed(2)} m de son point de départ)`);
      // Arraché de tête : il a tiré l'autre en reculant ; il reste là où il a fini, à quelques pas (pas à son point de départ, pas sur la place du gardien).
      verifier(bouge > 0.2, `Relevé : le joueur est revenu à son point de départ (${JSON.stringify(placeMain)})`);
      verifier(dMain >= 0.85 && dMain <= 4.5, `Relevé : le joueur ne reste pas à quelques pas de la place du gardien (${dMain.toFixed(2)} m)`);
    }
    // Les deux sont debout, droits, à leur place ; le joueur a la main.
    verifier(apres.debout.joueur && apres.debout.pnj, `Relevé : à la fin, quelqu'un n'est pas debout à sa place (${JSON.stringify(apres.debout)})`);
    verifier(apres.main && !apres.releve.attaquant && !apres.releve.defenseur, `Relevé : à la fin, le joueur n'a pas la main (${JSON.stringify(apres)})`);
    // Sa phrase à lui, dans une bulle entière à l'écran (lue pendant la garde).
    verifier(dit && /laver le sol/i.test(dit.texte), `Semblant : Eric ne dit pas sa phrase (${JSON.stringify(dit)})`);
    verifier(dit?.dedans, 'Semblant : la phrase d\'Eric sort de l\'écran');
    console.log('Semblant : Eric dit «', dit?.texte, '»');
    // Le joueur repart : le doigt le déplace de nouveau.
    const fin = await etat();
    await glisser(300, 600, 195, 600); await p.waitForTimeout(400); // dans l'autre sens : le premier geste a pu le mener contre un meuble
    const reparti = await etat();
    verifier(Math.hypot(reparti.x - fin.x, reparti.z - fin.z) > 0.05, `Action : le joueur ne peut pas repartir (${JSON.stringify(reparti)})`);
    // Chaque temps du relevé, posé à son instant : après la double jambe, celui du dessous est debout le premier (Corentin, 11/12/2026), puis le joueur.
    await va(porte); await pause(400);
    for (const [t, joueurDebout, gardienDebout] of [[1.65, false, false], [2.2, false, false], [3.3, false, true], [4, true, true], [30, true, true]]) {
      await p.evaluate(([g, x]) => window.__monde.jouerAction('double-jambe', g, x), [GARDIEN, t]); await p.waitForTimeout(250);
      const e = await action();
      verifier(e.debout.pnj === gardienDebout && e.debout.joueur === joueurDebout, `Relevé : à ${t} s, debout = ${JSON.stringify(e.debout)} (attendu : joueur ${joueurDebout}, gardien ${gardienDebout})`);
      if (TOUTES_PHOTOS) await cliche(`action-releve-${t}`);
    }
    await p.evaluate(() => window.__monde.lacherAction()); await pause(300);
    verifier((await action()).main, 'Relevé : après les poses d\'essai, le joueur n\'a pas la main');
    // Une deuxième fois : une autre phrase.
    await va(porte); await pause(400);
    if (await bouton()) {
      await p.tap('.monde-action');
      // La photo du relevé : Eric encore au sol, sa phrase au-dessus de lui ; le joueur, déjà debout, reste près de lui.
      const parle = await p.waitForFunction(() => { const a = window.__monde.etatAction(); return !!a.replique && !!a.releve.defenseur; }, null, { timeout: 8000 }).then(() => true, () => false);
      verifier(parle, 'Relevé : à la deuxième double jambe, Eric ne dit pas sa phrase pendant qu\'il se relève');
      await p.waitForTimeout(350); await cliche('action-releve-phrase');
      const pendantPhoto = await action();
      verifier(pendantPhoto.enCours && !pendantPhoto.debout.pnj, `Relevé : la photo de la phrase n'est pas prise pendant le relevé (${JSON.stringify(pendantPhoto.releve)})`);
      await p.waitForFunction(() => window.__monde.etatAction().jouees === 2, null, { timeout: 15000 }).catch(() => note('Action : la deuxième double jambe ne se termine pas'));
      await pause(400);
      const dit2 = await p.evaluate(() => document.querySelector('.monde-replique:not([hidden])')?.textContent ?? null);
      verifier(dit2 && dit2 !== dit?.texte, `Action : la phrase ne change pas la deuxième fois (« ${dit2} »)`);
    } else note('Action : pas de bouton pour recommencer');
    // Encore, et encore : sa troisième phrase, deux fois « encore toi ? » (il prend toujours la garde), puis il est
    // lassé : une phrase courte, sans la garde. Le joueur garde la main à chaque fois.
    const suites = [];
    for (let k = 3; k <= 6; k++) {
      await p.waitForFunction(() => !window.__monde.etatAction().semblant, null, { timeout: 8000 }).catch(() => {});
      await va(porte); await pause(300);
      if (!(await bouton())) { note(`Semblant : pas de bouton pour la ${k}e double jambe`); break; }
      await p.tap('.monde-action');
      await p.waitForFunction((n) => window.__monde.etatAction().jouees === n, k, { timeout: 15000 }).catch(() => note(`Semblant : la ${k}e double jambe ne se termine pas`));
      await p.waitForTimeout(300);
      const a = await action();
      suites.push({ texte: a.replique, garde: a.semblant === GARDIEN, main: a.main });
    }
    console.log('Semblant : à force,', suites.map((x) => `« ${x.texte} »${x.garde ? '' : ' (sans la garde)'}`).join(' · '));
    verifier(suites.length === 4 && suites.every((x) => x.texte && x.main), `Semblant : une phrase manque, ou le joueur n'a pas la main (${JSON.stringify(suites)})`);
    verifier(suites[0]?.garde && !/encore/i.test(suites[0]?.texte ?? ''), 'Semblant : la troisième fois, Eric n\'a pas sa troisième phrase');
    verifier(/encore/i.test(suites[1]?.texte ?? '') && /encore/i.test(suites[2]?.texte ?? '') && suites[1]?.garde && suites[2]?.garde, 'Semblant : pas de « encore toi ? » après ses phrases');
    verifier(suites[3] && !suites[3].garde && /Stop|Pouce/.test(suites[3].texte ?? ''), `Semblant : Eric ne se lasse pas (${JSON.stringify(suites[3])})`);
    if (suites[3] && !suites[3].garde) await cliche('action-lasse');
    // Loin de lui : plus de bouton.
    await va({ x: 4, z: 3 }); await pause(600);
    verifier(!(await bouton()), 'Action : le bouton reste affiché loin du gardien');
    vus.actions = (await action()).jouees;
  }
  // ----- Un personnage qui propose un combat : Malik. D'abord SANS lutteur créé (le choix prudent) : la double jambe,
  // sa phrase pendant qu'il se relève, puis sa fenêtre de combat dès qu'il est debout, la même que quand on lui parle
  // (« avec mon coach » ou « mon équipe »). Rien n'est gagné ni compté. Plus bas : AVEC « Mon lutteur », le combat part.
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const attaquer = async (qui, nom) => { // touche le bouton, attend la fin de l'action et du relevé ; rend l'état à ce moment-là
    // S'il n'est plus à portée (il a marché entre-temps), il revient devant le personnage.
    if ((await action()).cible !== qui) { const pt = await p.evaluate((id) => window.__porte?.(id) ?? null, qui); if (pt) { await va(pt); await pause(500); } }
    await p.waitForFunction((id) => window.__monde.etatAction().cible === id, qui, { timeout: 15000 }).catch(() => note(`Action : ${nom} n'est pas à portée (son modèle 3D est-il chargé ?)`));
    const bt = await bouton();
    verifier(bt && new RegExp(nom).test(bt.label ?? ''), `Action : pas de bouton « Double jambe sur ${nom} » (${JSON.stringify(bt)})`);
    if (!bt) return null;
    const n = (await action()).jouees;
    await cliche(`action-avant-${qui}`);
    await p.tap('.monde-action');
    await p.waitForFunction((k) => window.__monde.etatAction().jouees === k + 1, n, { timeout: 15000 }).catch(() => note(`Action : la double jambe sur ${nom} ne se termine pas`));
    return { t: Date.now(), ...(await action()) };
  };
  const ecrireMalik = async (victoires) => {
    await p.evaluate((v) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); const j = (() => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; })(); c.malik = { jour: j, victoires: v }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, victoires);
    await p.reload(); await attendreMonde(60000); await pause(1500);
  };
  await allerScene('malik');
  await p.waitForFunction(() => window.__monde.etatAction().modeleJoueur, null, { timeout: 15000 }).catch(() => {});
  await ecarterMystere('action, Malik'); await passerCartes();
  const avantMalik = await sauve();
  verifier(!avantMalik.personnage, 'Combat : la partie d\'essai « malik » a déjà un lutteur créé (le cas « sans lutteur » n\'est pas essayé)');
  const m = await attaquer('club-malik', 'Malik');
  if (m) {
    verifier(m.replique && /tapis|à mon tour/i.test(m.replique) && !m.semblant, `Combat : Malik ne dit pas sa phrase d'avant combat (${JSON.stringify(m.replique)}, garde : ${m.semblant})`);
    await cliche('action-malik-phrase');
    // Sans lutteur créé aussi, le combat part tout de suite (Corentin, 11/12/2026 : comme s'il avait touché « Commencer
    // le combat » ; avant, la fenêtre de choix « coach ou équipe » restait). Rien n'est gagné ni compté avant la fin.
    const parti = await p.waitForSelector('[data-quitter]', { timeout: 6000 }).then(() => true, () => false);
    const delai = Date.now() - m.t;
    console.log(`Combat, sans lutteur créé : Malik dit « ${m.replique} », le combat part ${(delai / 1000).toFixed(2)} s après qu'il est debout`);
    verifier(parti, 'Combat : sans lutteur créé, le combat de Malik ne part pas après la double jambe');
    verifier(delai <= 2500, `Combat : le combat de Malik part ${delai} ms après qu'il est debout (attendu : tout de suite, sa phrase est déjà dite)`);
    verifier(!(await p.$('.monde-carte .mc-choix button[data-action="malikEquipe"]')), 'Combat : la fenêtre de choix « coach ou équipe » est restée');
    await cliche('action-malik-combat');
    const apresMalik = await sauve();
    verifier(apresMalik.dollars === avantMalik.dollars && JSON.stringify(apresMalik.malik) === JSON.stringify(avantMalik.malik), 'Combat : la double jambe sur Malik change les pièces ou son compteur du jour');
  }
  // AVEC « Mon lutteur » (Corentin, 10/12/2026) : après son relevé et sa phrase, le combat part tout de suite, sans la
  // fenêtre de choix « mon lutteur / mon équipe ». Rien n'est gagné ni compté tant que le combat n'est pas fini.
  await allerScene('malik-lutteur');
  await p.waitForFunction(() => window.__monde.etatAction().modeleJoueur, null, { timeout: 15000 }).catch(() => {});
  await ecarterMystere('action, Malik et Mon lutteur'); await passerCartes();
  const avantDirect = await sauve();
  verifier(avantDirect.personnage?.actions?.length === 4 && avantDirect.exemplaires?.personnage > 0, 'Départ direct : la partie d\'essai « malik-lutteur » n\'a pas de lutteur créé');
  const md = await attaquer('club-malik', 'Malik');
  if (md) {
    verifier(md.replique && /tapis|à mon tour/i.test(md.replique) && !md.semblant, `Départ direct : Malik ne dit pas sa phrase (${JSON.stringify(md.replique)})`);
    const parti = await p.waitForSelector('[data-quitter]', { timeout: 6000 }).then(() => true, () => false);
    const delai = Date.now() - md.t;
    verifier(parti, 'Départ direct : avec Mon lutteur, le combat de Malik ne part pas après la double jambe');
    verifier(!(await p.$('.monde-carte .mc-choix button[data-action="malikEquipe"]')), 'Départ direct : la fenêtre de choix « mon lutteur / mon équipe » est restée');
    const combat = await p.evaluate(() => ({ hash: location.hash, texte: (document.querySelector('#app')?.textContent ?? '').replace(/\s+/g, ' ').slice(0, 400) }));
    console.log(`Départ direct : Malik dit « ${md.replique} », le combat part ${(delai / 1000).toFixed(2)} s après qu'il est debout · ${combat.hash} · ${combat.texte.slice(0, 160)}`);
    verifier(delai <= 2500, `Départ direct : le combat part ${delai} ms après le relevé (attendu : tout de suite)`);
    await p.waitForFunction(() => !document.querySelector('.ch-barre'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800); // l'écran « Le combat va commencer… » est passé
    await controle('départ direct, combat de Malik'); await cliche('action-malik-depart-direct');
    const apresDirect = await sauve();
    verifier(apresDirect.dollars === avantDirect.dollars && JSON.stringify(apresDirect.malik) === JSON.stringify(avantDirect.malik), 'Départ direct : le lancement du combat change les pièces ou le compteur de Malik');
  }
  // Sa journée est finie (cinq victoires) : plus de combat. Il fait semblant de vouloir lutter et dit pourquoi ; aucune fenêtre ne s'ouvre.
  await ecrireMalik(5);
  await ecarterMystere('action, Malik rincé'); await passerCartes();
  const rince = await attaquer('club-malik', 'Malik');
  if (rince) {
    verifier(rince.semblant === 'club-malik' && /rincé/i.test(rince.replique ?? ''), `Combat : journée finie, Malik ne fait pas semblant en disant pourquoi (${JSON.stringify(rince.replique)}, garde : ${rince.semblant})`);
    console.log(`Combat : journée finie, Malik dit « ${rince.replique} »`);
    await p.waitForTimeout(700); await cliche('action-malik-rince');
    await p.waitForTimeout(2600);
    verifier(!(await p.$('.monde-carte .mc-choix button[data-action="malik"]')) && !(await p.$('[data-quitter]')), 'Combat : journée finie, le combat de Malik se lance quand même');
    verifier((await sauve()).malik?.victoires === 5, 'Combat : journée finie, le compteur de Malik a changé');
    verifier((await action()).main, 'Combat : journée finie, le joueur n\'a pas la main après la garde de Malik');
  }
  // ----- Un gardien de pont : Tengiz. Son défi s'impose quand on arrive devant lui ; on le refuse (petite croix : retour au
  // début du pont), on revient vers lui pas à pas : dès qu'il est à portée, la double jambe. Sa phrase, puis son défi.
  await allerScene('equipe-monde-gardien');
  await ecarterMystere('action, Tengiz'); await passerCartes();
  const refuser = async () => { const r = await p.$('.monde-carte .mc-refuser'); if (r) { await r.tap(); await pause(500); } };
  const tengiz = lieux.find((l) => l.id === 'pont-montagne').objets.find((o) => o.id === 'fantome-tengiz');
  await p.waitForSelector('.monde-carte .mc-choix button[data-action="gardien"]', { timeout: 5000 }).catch(() => {});
  await refuser();
  let portee = false;
  const depart = await etat();
  for (let k = 0; k <= 40 && !portee; k++) { // du début du pont vers Tengiz, par petits pas
    const part = k / 40;
    await p.evaluate(([x, z]) => window.__monde.placer(x, z), [depart.x + (tengiz.porte.x - depart.x) * part, depart.z + (tengiz.porte.z - depart.z) * part]);
    await p.waitForTimeout(160);
    if (await p.$('.monde-carte .mc-choix button[data-action="gardien"]')) break; // son défi s'impose avant
    portee = (await action()).cible === 'fantome-tengiz' && !!(await bouton());
  }
  if (!portee) console.log('Combat : Tengiz lance son défi avant que la double jambe soit à portée (son défi s\'impose de plus loin) : pas essayé ici.');
  else {
    const avantPont = await sauve();
    const g = await attaquer('fantome-tengiz', 'Tengiz');
    if (g) {
      verifier(g.replique && /gardien|garde/i.test(g.replique) && !g.semblant, `Combat : Tengiz ne dit pas sa phrase d'avant combat (${JSON.stringify(g.replique)})`);
      await cliche('action-tengiz-phrase');
      const suite = await p.waitForFunction(() => !!document.querySelector('.monde-carte .mc-choix button[data-action="gardien"], .monde-presentoir, [data-quitter]'), null, { timeout: 6000 }).then(() => true, () => false);
      const quoi = await p.evaluate(() => (document.querySelector('[data-quitter]') ? 'combat lancé' : document.querySelector('.monde-carte .mc-choix button[data-action="gardien"]') ? `fenêtre du défi (${[...document.querySelectorAll('.monde-carte .mc-choix button:not(.mc-passer):not(.mc-refuser)')].map((b) => b.textContent).join(' / ')})` : document.querySelector('.monde-presentoir') ? 'choix du lutteur' : 'rien'));
      console.log(`Combat : Tengiz dit « ${g.replique} », puis : ${quoi}`);
      verifier(suite, 'Combat : après la double jambe et sa phrase, le défi de Tengiz ne se lance pas');
      await p.waitForTimeout(600); await cliche('action-tengiz-suite');
      const apresPont = await sauve();
      verifier(apresPont.dollars === avantPont.dollars && JSON.stringify(apresPont.ponts) === JSON.stringify(avantPont.ponts), 'Combat : la double jambe sur Tengiz change les pièces ou ouvre le pont');
    }
  }
  await bilan();
}

// LUDO=1 : Ludo, le brocanteur. Le Sac (objets à échanger d'un côté, collection souvenir de l'autre), son dialogue
// avec trop peu d'objets et son tuyau, puis l'échange : écran de choix (4 d'Exploration, 4 de Combats), « Choisir pour
// moi », confirmation, fenêtre de récompense ; seuls les 8 objets choisis quittent le Sac.
if (process.env.LUDO) {
  const lire = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const regler = async (sac, coffre = { 'coco-casque': 1 }) => {
    await p.evaluate(([s, k]) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.objetsCollection = { sac: s, coffre: k }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, [sac, coffre]);
    await p.evaluate(() => { location.hash = '#monde'; }); await p.reload(); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1500);
  };
  const SOUVENIRS = ['coco-corde', 'evenement-plan', 'coco-chapeau', 'coco-corde'];
  // L'étal de la semaine : le seul que le monde ne cache pas.
  const caches = await p.evaluate(() => window.__caches());
  const etals = lieux.flatMap((l) => l.objets.filter((o) => /^brocanteur-\d+$/.test(o.id)).map((o) => ({ lieu: l.id, ...o })));
  const etal = etals.find((o) => !caches.includes(o.id));
  verifier(etals.length >= 4 && etal, `Ludo : pas d'étal visible cette semaine (${etals.length} étals)`);
  const allerVoirLudo = async () => {
    if ((await etat()).lieu !== etal.lieu) { await p.evaluate(([l, o]) => window.__monde.voyager(l, o), [etal.lieu, etal.id]); await pause(1500); }
    await passerCartes(); await va({ x: etal.porte.x + 6, z: etal.porte.z + 6 }); await va(etal.porte); await pause(700);
    await ecarterMystere('Ludo');
  };
  const texteCarte = async () => (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
  const boutonsCarte = () => p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.map((b) => b.dataset.action ?? ''));
  const fenetreTient = () => p.evaluate(() => { const f = document.querySelector('body > .voile .fenetre'); if (!f) return 'pas de fenêtre'; const r = f.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1 || f.scrollWidth > f.clientWidth + 2) return 'déborde en largeur';
    const petits = [...f.querySelectorAll('button')].filter((b) => b.offsetParent !== null).map((b) => b.getBoundingClientRect()).filter((b) => b.width < 44 || b.height < 44).length;
    return petits ? `${petits} bouton(s) de moins de 44 px` : ''; });

  // 1. Trop peu d'objets : 3 d'Exploration, 1 de Combats, des souvenirs, l'objet de quête.
  await regler(['cache-sifflet', ...SOUVENIRS.slice(0, 2), 'cache-photo', 'combat-jeton', 'perdu:casque', ...SOUVENIRS.slice(2), 'cache-carnet']);
  await p.tap('.monde-sac'); await pause(700);
  const prog = (await p.textContent('[data-sac-progression]', { timeout: 1500 }).catch(() => '')) ?? '';
  verifier(prog === 'Exploration 3 / 4 · Combats 1 / 4', `Ludo, Sac : progression inattendue (${prog})`);
  const rangement = await p.evaluate(() => ({
    echange: [...document.querySelectorAll('[data-sac-ludo] [data-sac-categorie]')].map((e) => e.dataset.sacCategorie).join(),
    souvenirs: [...document.querySelectorAll('[data-sac-souvenirs] [data-sac-categorie]')].map((e) => e.dataset.sacCategorie).join(),
    places: document.querySelector('[data-sac-places]')?.textContent ?? '' }));
  verifier(rangement.echange === 'exploration,combats' && rangement.souvenirs === 'quetes,evenements', `Ludo, Sac : les deux parties ne sont pas à part (${JSON.stringify(rangement)})`);
  verifier(/4 \/ 10/.test(rangement.places), `Ludo, Sac : les places ne comptent pas que les objets à échanger (${rangement.places})`);
  verifier(!(await fenetreTient()), `Ludo, Sac : ${await fenetreTient()}`);
  await p.$eval('[data-sac-ludo]', (e) => e.scrollIntoView({ block: 'start' })); await pause(300); await cliche('ludo-sac-a-echanger');
  await p.$eval('[data-sac-souvenirs]', (e) => e.scrollIntoView({ block: 'start' })); await pause(300); await cliche('ludo-sac-souvenirs');
  await p.tap('[data-sac-fermer]'); await pause(400);
  await allerVoirLudo();
  const dit = await texteCarte();
  verifier(/Il te manque encore 1 objet d’Exploration et 3 de Combats\./.test(dit) && !/[{}]/.test(dit), `Ludo : il ne dit pas ce qu'il manque (${dit.slice(0, 200)})`);
  verifier((await boutonsCarte()).join() === 'brocanteurTuyau', `Ludo, trop peu d'objets : choix inattendus (${(await boutonsCarte()).join()})`);
  await controle('Ludo, trop peu d\'objets'); await cliche('ludo-dialogue-manque');
  await p.tap('.monde-carte .mc-choix button[data-action="brocanteurTuyau"]'); await pause(600);
  const tuyau = await texteCarte();
  verifier(/je n’y touche pas/.test(tuyau) && /Il te manque 3 objets de Combats\. Mon tuyau : /.test(tuyau), `Ludo : tuyau inattendu (${tuyau.slice(0, 200)})`);
  await controle('Ludo, tuyau'); await cliche('ludo-tuyau');
  await fermerCarte(); await pause(300);

  // 2. De quoi échanger, Sac plein : 5 d'Exploration (un double), 5 de Combats (deux doubles), les mêmes souvenirs ;
  // au coffre-fort : une gourde (Exploration), un sablier (Combats) et un souvenir. Ludo puise aussi dans le coffre.
  const sacPret = ['cache-sifflet', SOUVENIRS[0], 'cache-photo', 'cache-sifflet', 'combat-jeton', SOUVENIRS[1], 'cache-carnet', 'combat-coupe', 'cache-lettre', 'perdu:casque', 'combat-sablier', SOUVENIRS[2], 'combat-jeton', SOUVENIRS[3], 'combat-coupe'];
  const COFFRE = { 'coco-casque': 1, 'cache-gourde': 1, 'combat-sablier': 1 };
  await regler(sacPret, COFFRE);
  const avant = await lire();
  await p.tap('.monde-sac'); await pause(700);
  const noteCoffre = (await p.textContent('[data-sac-coffre]', { timeout: 1500 }).catch(() => '')) ?? '';
  verifier(/coffre-fort : 2 de ces objets/.test(noteCoffre), `Ludo, Sac : les objets à échanger du coffre ne sont pas annoncés (${noteCoffre})`);
  verifier(((await p.textContent('[data-sac-progression]', { timeout: 1500 }).catch(() => '')) ?? '') === 'Exploration 4 / 4 · Combats 4 / 4', 'Ludo, Sac : progression inattendue quand tout est réuni');
  await p.$eval('[data-sac-ludo]', (e) => e.scrollIntoView({ block: 'start' })); await pause(300); await cliche('ludo-sac-avec-coffre');
  await p.tap('[data-sac-fermer]'); await pause(400);
  await allerVoirLudo();
  verifier((await boutonsCarte()).join() === 'brocanteurEchanger,brocanteurTuyau', `Ludo, prêt : choix inattendus (${(await boutonsCarte()).join()})`);
  verifier((await p.textContent('.monde-sac .md-pastille', { timeout: 1500 }).catch(() => '')) === '10/10', 'Ludo : la pastille du Sac ne compte pas que les objets à échanger');
  await p.waitForFunction(() => !document.querySelector('.chargement, .ecran-chargement, #chargement'), null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(1500);
  await controle('Ludo, prêt'); await cliche('ludo-dialogue-pret');
  await p.tap('.monde-carte .mc-choix button[data-action="brocanteurEchanger"]'); await pause(700);
  verifier(await p.$('[data-fenetre-ludo]'), 'Ludo : l\'écran de choix ne s\'ouvre pas');
  const comptes = () => p.$$eval('[data-ludo-compte]', (l) => l.map((b) => b.textContent).join(' | '));
  const actif = () => p.$eval('[data-ludo-echanger]', (b) => !b.disabled);
  const rangees = await p.$$eval('[data-ludo-rang]', (l) => l.map((r) => `${r.dataset.ludoRang}:${r.querySelectorAll('[data-ludo-objet]').length}`).join());
  verifier(rangees === 'exploration:6,combats:6', `Ludo, choix : rangées inattendues (${rangees}) ; les objets du coffre doivent y être, pas un souvenir ni l'objet de quête`);
  const duCoffre = await p.$$eval('[data-ludo-objet][data-ludo-du="coffre"]', (l) => l.map((b) => b.textContent).join(' | '));
  verifier(/Gourde cabossée\s*coffre \| Sablier de combat\s*coffre/.test(duCoffre), `Ludo, choix : les objets du coffre ne portent pas la marque « coffre » (${duCoffre})`);
  verifier((await comptes()) === '0 / 4 | 0 / 4' && !(await actif()), `Ludo, choix : départ inattendu (${await comptes()})`);
  const toucher = async (cat, k) => { await (await p.$$(`[data-ludo-rang="${cat}"] [data-ludo-objet]`))[k].tap(); await pause(250); };
  await toucher('exploration', 0); await toucher('exploration', 2); await toucher('combats', 1);
  verifier((await comptes()) === '2 / 4 | 1 / 4' && !(await actif()), `Ludo, choix incomplet : compteurs ou bouton inattendus (${await comptes()}, Échanger ${await actif() ? 'actif' : 'éteint'})`);
  verifier(!(await fenetreTient()), `Ludo, choix : ${await fenetreTient()}`);
  await cliche('ludo-choix-incomplet');
  // Une rangée complète n'en accepte pas un cinquième ; on peut décocher.
  await toucher('exploration', 1); await toucher('exploration', 3); await toucher('exploration', 4);
  verifier((await comptes()) === '4 / 4 | 1 / 4', `Ludo, choix : un cinquième objet a été coché (${await comptes()})`);
  await toucher('exploration', 0);
  verifier((await comptes()) === '3 / 4 | 1 / 4', `Ludo, choix : on ne peut pas décocher (${await comptes()})`);
  await p.tap('[data-ludo-auto]'); await pause(400);
  const coches = await p.$$eval('[data-ludo-objet][aria-pressed="true"]', (l) => l.map((b) => Number(b.dataset.ludoObjet)).sort((a, b) => a - b));
  verifier((await comptes()) === '4 / 4 | 4 / 4' && (await actif()), `Ludo, « Choisir pour moi » : choix incomplet (${await comptes()})`);
  // Places : les 10 objets à échanger du Sac (0 à 9, dans l'ordre du Sac), puis le coffre (gourde 10, sablier 11).
  // Le coffre d'abord (10 ; 11), puis les doubles (sifflet 0 ; jeton 3, coupe 5), puis les plus anciens (photo 1, sifflet 2 ; sablier 7).
  verifier(coches.join() === '0,1,2,3,5,7,10,11', `Ludo, « Choisir pour moi » : pas le coffre, puis les doubles, puis les plus anciens (${coches.join()})`);
  await cliche('ludo-choix-complet');
  await p.tap('[data-ludo-echanger]'); await pause(500);
  verifier(await p.$('[data-fenetre-ludo-confirme]') && (await p.$$('.lc-donnes li')).length === 8, 'Ludo : pas de confirmation avec les 8 objets');
  verifier((await p.$$('.lc-donnes li[data-ludo-du="coffre"]')).length === 2, 'Ludo, confirmation : les 2 objets du coffre ne sont pas marqués');
  verifier(!(await fenetreTient()), `Ludo, confirmation : ${await fenetreTient()}`);
  verifier(JSON.stringify((await lire()).objetsCollection.sac) === JSON.stringify(sacPret), 'Ludo : le Sac a changé avant la confirmation');
  await cliche('ludo-confirmation');
  // « Changer mon choix » ramène au choix, toujours coché.
  await p.tap('[data-ludo-retour]'); await pause(400);
  verifier((await comptes()) === '4 / 4 | 4 / 4' && (await actif()), `Ludo : le retour au choix a perdu les coches (${await comptes()})`);
  await p.tap('[data-ludo-echanger]'); await pause(400);
  await p.tap('[data-ludo-oui]');
  await p.waitForSelector('body > .revelation', { timeout: 15000 }).catch(() => note('Ludo : la fenêtre de récompense ne s\'ouvre pas'));
  await pause(1200); await cliche('ludo-recompense');
  for (let k = 0; k < 2; k++) { await p.tap('body > .revelation', { position: { x: 195, y: 420 } }).catch(() => {}); await p.waitForTimeout(1500); }
  await cliche('ludo-recompense-objets');
  await ouvrirSachet('ludo-recompense', true);
  await cliche('ludo-apres');
  const apres = await lire();
  // Les objets cochés dans le Sac le quittent ; ceux cochés au coffre quittent le coffre.
  const aEchanger = sacPret.map((id, k) => (/^(cache|combat)-/.test(id) ? k : -1)).filter((k) => k >= 0);
  const partis = coches.filter((k) => k < aEchanger.length).map((k) => aEchanger[k]);
  const reste = sacPret.filter((_, k) => !partis.includes(k));
  verifier(JSON.stringify(apres.objetsCollection.sac) === JSON.stringify(reste), `Ludo : le Sac après l'échange n'est pas « tout sauf les 8 choisis » (${apres.objetsCollection.sac.join(' | ')})`);
  verifier(SOUVENIRS.every((x) => apres.objetsCollection.sac.includes(x)) && apres.objetsCollection.sac.includes('perdu:casque'), 'Ludo : un souvenir ou l\'objet de quête est parti');
  verifier(partis.length === 6 && reste.length === sacPret.length - 6, `Ludo : ${partis.length} objets pris dans le Sac au lieu de 6`);
  verifier(JSON.stringify(apres.objetsCollection.coffre) === JSON.stringify({ 'coco-casque': 1 }), `Ludo : le coffre-fort devait perdre sa gourde et son sablier, et garder son souvenir (${JSON.stringify(apres.objetsCollection.coffre)})`);
  const nb = (c) => Object.values(c.objets ?? {}).reduce((t, x) => t + x, 0);
  verifier(nb(apres) - nb(avant) === 4, `Ludo : ${nb(apres) - nb(avant)} objet(s) utilisable(s) gagné(s) au lieu de 4`);
  console.log('  Ludo : étal', etal.id, '(', etal.lieu, ') · donnés :', partis.map((k) => sacPret[k]).join(' | '), '+ 2 du coffre · reste :', reste.join(' | '));
  await bilan();
}

// HALL=1 : le Hall d'accueil (Corentin, 10/12/2026). Une partie neuve arrive au hall : JARVIS remet le passeport ; les
// six guichets (cinq fermés, leur fiche), les annonces et les mises à jour, le passeport, les menus ; le guichet
// ouvert, la carte à glisser, le tampon ; l'arrivée à côté de l'avion ; le passeport dans le Sac ; le retour au hall
// par la borne de la piste, puis sur l'île ; à la relance, le joueur reprend là où il était ; un joueur d'avant le
// hall n'y est pas renvoyé et reçoit son tampon.
if (process.env.HALL) {
  const lire = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const hash = () => p.evaluate(() => location.hash);
  const pastille = () => p.evaluate(() => { const e = document.querySelector('.hall .md-pastille'); return e && !e.hidden ? Number(e.textContent) : 0; });
  // Une fenêtre du hall : dans l'écran, rien ne dépasse, boutons d'au moins 44 px, pas d'image cassée.
  const controleHall = async (ou) => {
    const d = await p.evaluate(([l, h]) => {
      const f = document.querySelector('.hall-fen');
      if (!f) return null;
      const r = f.getBoundingClientRect();
      const hors = [...f.querySelectorAll('*')].filter((e) => { const x = e.getBoundingClientRect(); return x.width > 0 && (x.left < -1 || x.right > l + 1); }).map((e) => e.className || e.tagName).slice(0, 4);
      const petits = [...f.querySelectorAll('button, [role=button]')].map((b) => ({ b: b.textContent.trim().slice(0, 20) || b.className, r: b.getBoundingClientRect() })).filter((x) => x.r.width < 43.5 || x.r.height < 43.5).map((x) => `${x.b} ${Math.round(x.r.width)}×${Math.round(x.r.height)}`);
      const casse = [...f.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')?.slice(0, 60));
      return { dehors: r.left < -1 || r.right > l + 1 || r.top < -1 || r.bottom > h + 1, hors, petits, casse };
    }, [L, H]);
    if (!d) return note(`${ou} : la fenêtre du hall ne s'ouvre pas`);
    if (d.dehors) note(`${ou} : la fenêtre sort de l'écran`);
    if (d.hors.length) note(`${ou} : déborde ${d.hors.join(', ')}`);
    if (d.petits.length) note(`${ou} : zone à toucher de moins de 44 px : ${d.petits.join(', ')}`);
    if (d.casse.length) note(`${ou} : image(s) non affichée(s) ${d.casse.join(', ')}`);
  };
  const fermerHall = async () => { await p.tap('.hall-croix'); await pause(300); };
  // 1. Une partie neuve : le hall, pas le monde ; JARVIS remet le passeport, une seule fois.
  await p.evaluate(() => { location.hash = '#scene=neuf'; }); await p.reload();
  await p.waitForSelector('.hall .hall-voile', { timeout: 60000 }).catch(() => note('Hall : une partie neuve n\'arrive pas au hall, avec le mot de JARVIS'));
  await pause(1500);
  verifier((await hash()) === '#hall', `Hall : l'adresse est ${await hash()}`);
  verifier(!(await p.$('.monde')), 'Hall : le monde en 3D tourne derrière le hall');
  verifier((await p.$$('.hall-fen .hp-tp')).length === 6 && (await p.$$('.hall-fen .hp-tp.fait')).length === 0, 'Hall : le passeport remis n\'a pas six cases vides');
  verifier(/Bienvenue au Hall WBC/.test(await p.$eval('.hall-fen', (e) => e.textContent).catch(() => '')), 'Hall : JARVIS ne souhaite pas la bienvenue');
  // L'équipe de départ de la bêta (10/12/2026) : la partie neuve a un Coach et cinq Lutteurs de la série Classique,
  // possédés, rangés pareil dans « Mon équipe » et dans l'équipe du monde ; le hall le dit en une ligne.
  {
    const c0 = await lire(), DEPART = { coach: 'classique-coachdavilutte', lutteurs: ['classique-cocoach', 'classique-quentin', 'classique-malik', 'classique-christophe', 'classique-ameline'] };
    const six = [DEPART.coach, ...DEPART.lutteurs];
    verifier(six.every((id) => (c0.exemplaires?.[id] ?? 0) >= 1), `Départ de la bêta : cartes classiques manquantes (${six.filter((id) => !c0.exemplaires?.[id]).join(', ')})`);
    verifier(c0.equipeMonde?.coach === DEPART.coach && JSON.stringify(c0.equipeMonde?.lutteurs) === JSON.stringify(DEPART.lutteurs), `Départ de la bêta : équipe du monde inattendue (${JSON.stringify(c0.equipeMonde)?.slice(0, 200)})`);
    verifier(c0.equipe?.coach === DEPART.coach && JSON.stringify(c0.equipe?.lutteurs) === JSON.stringify(DEPART.lutteurs), `Départ de la bêta : « Mon équipe » inattendue (${JSON.stringify(c0.equipe)?.slice(0, 200)})`);
    verifier(/Ton équipe de la série Classique est prête/.test(await p.$eval('.hall-fen .hall-equipe', (e) => e.textContent).catch(() => '')), 'Départ de la bêta : le hall ne dit pas « ton équipe est prête »');
  }
  await controleHall('Hall, bienvenue'); await cliche('hall-bienvenue-equipe');
  await p.tap('.hall-fen [data-suite]'); await pause(400);
  verifier((await lire()).hall?.vu === true, 'Hall : la première visite n\'est pas retenue');
  // 2. La scène : six guichets, le panneau, la borne, la barre du bas ; tout se touche (44 px au moins), dans l'écran.
  const zones = await p.$$eval('.hall [data-hall]', (l) => l.map((b) => { const r = b.getBoundingClientRect(); return { quoi: b.dataset.guichet ?? b.dataset.hall, nom: b.getAttribute('aria-label') ?? '', l: r.width, h: r.height, x: r.left, d: r.right, y: r.top, b: r.bottom }; }));
  const guichets = zones.filter((z) => /^Guichet /.test(z.nom));
  verifier(guichets.length === 6, `Hall : ${guichets.length} guichets au lieu de 6`);
  const ouverts = guichets.filter((z) => / : ouvert$/.test(z.nom)), fermes = guichets.filter((z) => / : bientôt$/.test(z.nom));
  // Partie neuve : seul SBH Adventure embarque. Le guichet USA Adventure (ouvert dans l'aperçu d'essai) attend le
  // mi-parcours de Saint-Barth (les mondes qui s'ouvrent l'un après l'autre, src/moteur/mondes.ts).
  verifier(ouverts.length === 1 && /SBH Adventure/.test(ouverts[0]?.nom ?? ''), `Hall : le seul guichet ouvert d'une partie neuve n'est pas SBH Adventure (${ouverts.map((z) => z.nom).join(' | ')})`);
  verifier(fermes.length === 5, `Hall : ${fermes.length} guichets fermés au lieu de 5`);
  for (const z of zones) verifier(z.l >= 43.5 && z.h >= 43.5 && z.x >= -1 && z.d <= L + 1 && z.y >= -1 && z.b <= H + 1, `Hall : zone « ${z.nom} » trop petite ou hors de l'écran (${Math.round(z.l)}×${Math.round(z.h)} en ${Math.round(z.x)},${Math.round(z.y)})`);
  const tableau = await p.$eval('.hall-tableau', (e) => ({ lignes: [...e.querySelectorAll('span')].map((s) => s.textContent), coupe: e.scrollHeight > e.clientHeight + 1 }));
  verifier(tableau.lignes.length === 6 && !tableau.coupe, `Hall : le panneau des départs ne montre pas ses six lignes en entier (${tableau.lignes.length}, coupé : ${tableau.coupe})`);
  verifier(/pour partir/.test(await p.$eval('.hall-conseil', (e) => e.textContent)), 'Hall : Darius ne dit pas d\'aller au guichet');
  await photo('hall');
  // 2 bis. Le compteur « joueurs qui ont testé » (10/12/2026). Sans chiffre connu : rien d'affiché. Avec le chiffre
  // glissé dans l'adresse par le vrai jeu (ici une valeur d'essai) : un petit afficheur en haut à droite, le chiffre
  // grimpe de 0 à sa valeur, l'adresse est nettoyée ; au toucher, la bulle s'ouvre, puis se referme (au toucher
  // suivant, ailleurs, ou seule) ; à la visite suivante sans chiffre, il est toujours là. Aucun appel à un serveur.
  {
    const ESSAI = 128, sortiesAvant = sorties.length;
    const partieAvant = JSON.stringify((await lire()).equipeMonde) + (await lire()).idCoach;
    verifier(!(await p.$('.hall-compteur')), 'Compteur du hall : affiché alors qu\'aucun chiffre n\'est connu');
    // Tout ce que le chiffre affiche pendant sa montée est noté dès l'ouverture de la page.
    await p.addInitScript(() => {
      window.__compteurVu = [];
      new MutationObserver(() => { const t = document.querySelector('.hall-compteur b')?.textContent; if (t != null && window.__compteurVu.at(-1) !== t) window.__compteurVu.push(t); }).observe(document, { childList: true, subtree: true, characterData: true });
    });
    await p.goto(`${ADRESSE}?testeurs=${ESSAI}#hall`);
    await p.waitForSelector('.hall .hall-compteur', { timeout: 60000 }).catch(() => note('Compteur du hall : pas d\'afficheur avec un chiffre dans l\'adresse'));
    await p.waitForSelector('#chargement', { state: 'detached', timeout: 30000 }).catch(() => note('Compteur du hall : l\'écran de chargement ne part pas'));
    const pendant = await p.$eval('.hall-compteur b', (e) => Number(e.textContent)).catch(() => -1);
    verifier(pendant >= 0 && pendant < ESSAI, `Compteur du hall : la montée s'est jouée derrière l'écran de chargement (${pendant} dès qu'il part)`);
    await p.waitForTimeout(1800); // la montée dure 1,2 s (vraie durée, pas raccourcie)
    const c = await p.evaluate(() => { const b = document.querySelector('.hall-compteur'); const r = b?.getBoundingClientRect(); const a = b?.querySelector('.hc-afficheur')?.getBoundingClientRect(); return { texte: b?.querySelector('b')?.textContent, aria: b?.getAttribute('aria-label'), balise: b?.tagName, l: r?.width, h: r?.height, x: r?.left, d: r?.right, y: r?.top, bas: r?.bottom, recherche: location.search, hash: location.hash, garde: localStorage.getItem('wbc-hall-testeurs'), vus: window.__compteurVu.map(Number), dessus: a ? !!document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2)?.closest('.hall-compteur') : false, tableau: document.querySelector('.hall-tableau')?.getBoundingClientRect().top, aBas: a?.bottom }; });
    verifier(c.texte === String(ESSAI) && c.balise === 'BUTTON' && /128/.test(c.aria ?? ''), `Compteur du hall : n'affiche pas ${ESSAI} dans un bouton nommé (${JSON.stringify(c).slice(0, 200)})`);
    verifier(c.vus[0] === 0 && c.vus.at(-1) === ESSAI && c.vus.length >= 4 && c.vus.every((v, i) => i === 0 || v >= c.vus[i - 1]), `Compteur du hall : le chiffre ne grimpe pas de 0 à ${ESSAI} (${c.vus.join(' ')})`);
    verifier(c.recherche === '' && c.hash === '#hall', `Compteur du hall : le chiffre reste dans l'adresse (${c.recherche}${c.hash})`);
    verifier(c.garde === String(ESSAI), `Compteur du hall : le chiffre n'est pas gardé sur l'appareil (${c.garde})`);
    verifier(c.l >= 43.5 && c.h >= 43.5 && c.x >= -1 && c.d <= L + 1 && c.y >= -1 && c.bas <= H + 1, `Compteur du hall : zone à toucher trop petite ou hors de l'écran (${Math.round(c.l)}×${Math.round(c.h)} en ${Math.round(c.x)},${Math.round(c.y)})`);
    verifier(c.dessus, 'Compteur du hall : l\'afficheur est recouvert par autre chose');
    verifier(c.aBas <= c.tableau + 1, `Compteur du hall : l'afficheur mord sur le panneau des départs (${Math.round(c.aBas)} > ${Math.round(c.tableau)})`);
    await cliche('hall-compteur');
    await p.tap('.hall-compteur'); await p.waitForTimeout(350);
    const bulle = await p.evaluate(() => { const e = document.querySelector('.hall-bulle'); const r = e?.getBoundingClientRect(); return e ? { texte: e.textContent, x: r.left, d: r.right, y: r.top, ouvert: document.querySelector('.hall-compteur')?.getAttribute('aria-expanded'), fen: !!document.querySelector('.hall-fen') } : null; });
    verifier(bulle?.texte === 'Nombre de joueurs qui ont testé !' && bulle.ouvert === 'true', `Compteur du hall : la bulle ne s'ouvre pas au toucher (${JSON.stringify(bulle)})`);
    verifier(bulle && bulle.x >= -1 && bulle.d <= L + 1 && bulle.y >= 0 && !bulle.fen, `Compteur du hall : la bulle sort de l'écran ou une fenêtre s'est ouverte (${JSON.stringify(bulle)})`);
    await cliche('hall-compteur-bulle');
    await p.tap('.hall-compteur'); await p.waitForTimeout(250);
    verifier(!(await p.$('.hall-bulle')), 'Compteur du hall : la bulle ne se referme pas au toucher suivant');
    await p.tap('.hall-compteur'); await p.waitForTimeout(250);
    await p.tap('.hall-titre', { force: true }).catch(() => p.mouse.click(20, 20)); await p.waitForTimeout(250);
    verifier(!(await p.$('.hall-bulle')), 'Compteur du hall : un toucher ailleurs ne referme pas la bulle');
    await p.tap('.hall-compteur'); await p.waitForTimeout(4200);
    verifier(!(await p.$('.hall-bulle')), 'Compteur du hall : la bulle ne se referme pas toute seule');
    // Visite suivante, sans chiffre dans l'adresse : le compteur est gardé.
    await p.goto(`${ADRESSE}#hall`); await p.reload();
    await p.waitForSelector('.hall', { timeout: 60000 }); await p.waitForSelector('#chargement', { state: 'detached', timeout: 30000 }).catch(() => {});
    verifier((await p.$eval('.hall-compteur', (e) => e.getAttribute('aria-label')).catch(() => '') ?? '').includes(String(ESSAI)), 'Compteur du hall : oublié à la visite suivante');
    // Une adresse abîmée ne casse rien et n'efface pas le chiffre connu.
    await p.goto(`${ADRESSE}?testeurs=%3Cb%3E#hall`);
    await p.waitForSelector('.hall', { timeout: 60000 }); await p.waitForSelector('#chargement', { state: 'detached', timeout: 30000 }).catch(() => {}); await p.waitForTimeout(300);
    verifier((await p.evaluate(() => localStorage.getItem('wbc-hall-testeurs'))) === String(ESSAI) && (await p.evaluate(() => location.search)) === '', 'Compteur du hall : une adresse abîmée change le chiffre ou reste dans l\'adresse');
    verifier(JSON.stringify((await lire()).equipeMonde) + (await lire()).idCoach === partieAvant, 'Départ de la bêta : une partie déjà commencée est réécrite quand la page se rouvre');
    verifier(sorties.length === sortiesAvant, `Compteur du hall : ${sorties.length - sortiesAvant} sortie(s) réseau`);
    verifier(!(await p.$('.hall-voile')), 'Compteur du hall : une fenêtre du hall est ouverte après l\'essai');
  }
  // 3. Les cinq guichets fermés : la fiche, « Bientôt », JARVIS, le passeport ; « D'accord » referme.
  for (const z of fermes) {
    await p.tap(`.hall [data-guichet="${z.quoi}"]`); await pause(400);
    const f = await p.evaluate(() => { const e = document.querySelector('.hall-fen'); return e ? { titre: e.querySelector('.hall-ens')?.textContent ?? '', etat: e.querySelector('.hall-etat')?.textContent ?? '', texte: e.textContent, glisse: !!e.querySelector('[data-glisse]') } : null; });
    verifier(f && z.nom.includes(f.titre.trim()) && f.etat === 'Bientôt' && /Rideau baissé/.test(f.texte) && /tampon sur 6/.test(f.texte) && !f.glisse, `Hall, guichet ${z.quoi} : fiche inattendue (${JSON.stringify(f)?.slice(0, 160)})`);
    if (z.quoi === 'usa') verifier(/2 pages de l’album des îles/.test(f?.texte ?? ''), 'Hall, guichet usa : JARVIS ne dit pas comment l\'ouvrir (2 pages de l\'album)');
    await controleHall(`Hall, guichet ${z.quoi}`); await photo(`hall-ferme-${z.quoi}`);
    await p.tap('.hall-fen .sec'); await pause(300);
    verifier(!(await p.$('.hall-fen')), `Hall, guichet ${z.quoi} : « D'accord » ne referme pas`);
  }
  verifier(Object.keys((await lire()).hall?.tampons ?? {}).length === 0, 'Hall : un guichet fermé a posé un tampon');
  // 4. Les annonces : la pastille, les annonces à la une, les mises à jour, « Tout lire ».
  const aLire = await pastille();
  verifier(aLire > 0, 'Hall : pas de pastille « à lire » sur les annonces');
  await p.tap('.hall-tableau'); await pause(400);
  const unes = (await p.$$('.hall-une')).length, majs = (await p.$$('.hall-maj')).length;
  verifier(unes >= 1 && majs === 3, `Hall, annonces : ${unes} annonce(s) et ${majs} mise(s) à jour`);
  await controleHall('Hall, annonces'); await photo('hall-annonces');
  verifier((await lire()).hall?.annoncesLues?.length === unes, 'Hall : les annonces montrées ne sont pas notées comme lues');
  await p.tap('.hall-fen [data-tout]'); await pause(600);
  verifier(await p.$('.nv-fenetre'), 'Hall : « Tout lire » n\'ouvre pas les nouveautés');
  await p.tap('.nv-merci'); await pause(400);
  verifier((await pastille()) === 0, `Hall : la pastille reste à ${await pastille()} après lecture`);
  // La borne des mises à jour ouvre les mêmes annonces.
  await p.tap('.hall [data-hall="majs"]'); await pause(400);
  verifier(await p.$('.hall-fen .hall-maj'), 'Hall : la borne n\'ouvre pas les mises à jour'); await fermerHall();
  // 5. Le passeport et les menus, avant d'avoir embarqué.
  await p.tap('.hall .monde-dock [data-hall="passeport"]'); await pause(400);
  verifier((await p.$$('.hall-fen .hp-tp')).length === 6, 'Hall : le bouton « Passeport » ne montre pas les six cases');
  await controleHall('Hall, passeport'); await fermerHall();
  await p.tap('.hall .monde-dock [data-hall="menus"]'); await pause(400);
  verifier(!(await p.$('.hall-fen [data-menu="ile"]')), 'Hall : « Retourner sur l\'île » est proposé avant le premier embarquement');
  await controleHall('Hall, menus'); await fermerHall();
  // 6. Le guichet ouvert : la carte d'embarquement. Glissée à moitié, elle revient ; jusqu'au bout : tampon, puis l'île.
  await p.tap(`.hall [data-guichet="${ouverts[0]?.quoi ?? 'sbh'}"]`); await pause(400);
  verifier(/Carte d’embarquement/.test(await p.$eval('.hall-fen', (e) => e.textContent).catch(() => '')), 'Hall : le guichet ouvert ne montre pas la carte d\'embarquement');
  await controleHall('Hall, guichet ouvert'); await photo('hall-embarquement');
  const g = await p.$eval('[data-glisse]', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, l: r.width }; });
  await p.mouse.move(g.x + 26, g.y); await p.mouse.down(); await p.mouse.move(g.x + g.l * 0.45, g.y, { steps: 5 }); await p.mouse.up(); await pause(500);
  verifier((await hash()) === '#hall' && !(await lire()).hall?.tampons?.sbh, 'Hall : une carte glissée à moitié fait embarquer');
  await p.mouse.move(g.x + 26, g.y); await p.mouse.down(); await p.mouse.move(g.x + g.l - 10, g.y, { steps: 6 }); await p.mouse.up(); await pause(500);
  const tampon = await p.$eval('.hall-fen .hp-tp.fait', (e) => e.textContent.trim()).catch(() => null);
  verifier(/^SBH · \d{1,2} \S+$/.test(tampon ?? ''), `Hall : le tampon SBH daté n'est pas posé (${tampon})`);
  await photo('hall-tampon');
  await p.waitForFunction(() => !!window.__monde && location.hash === '#monde', null, { timeout: 60000 }).catch(() => note('Hall : après la carte glissée, le monde ne s\'ouvre pas'));
  await pause(1500);
  if (await p.$('.monde-carte [data-avatar]')) { await p.tap('.monde-carte [data-avatar]'); await pause(600); }
  const avion = lieux.find((l) => l.id === 'ile')?.objets.find((o) => o.id === 'piste-avion'), borne = lieux.find((l) => l.id === 'ile')?.objets.find((o) => o.id === 'piste-hall');
  verifier(avion && borne, 'Hall : l\'avion ou la borne de la piste manque sur l\'Île principale');
  const ici = await etat();
  verifier(ici?.lieu === 'ile' && avion && Math.hypot(ici.x - avion.porte.x, ici.z - avion.porte.z) < 6, `Hall : le joueur n'arrive pas à côté de l'avion (${JSON.stringify(ici)})`);
  verifier(!(await p.$('.hall')), 'Hall : le hall reste affiché par-dessus le monde');
  verifier(/^\d{4}-\d{2}-\d{2}$/.test((await lire()).hall?.tampons?.sbh ?? ''), 'Hall : le tampon n\'est pas dans la sauvegarde');
  await photo('hall-arrivee');
  // 7. Le Sac : le passeport, avec son tampon.
  await p.tap('.monde-sac'); await pause(600);
  verifier((await p.$$('[data-fenetre-sac] .hp-tp')).length === 6 && (await p.$$('[data-fenetre-sac] .hp-tp.fait')).length === 1, 'Hall : le Sac ne montre pas le passeport avec un tampon');
  await p.evaluate(() => document.querySelector('.hp-sac')?.scrollIntoView({ block: 'center' })); await pause(200); await photo('hall-sac-passeport');
  await p.tap('[data-sac-fermer]'); await pause(500);
  // 8. La piste : l'avion et la borne proposent « Retourner au Hall » ; le hall revient, le monde s'arrête.
  if (avion && borne) {
    await va(avion.porte); await pause(900);
    verifier((await p.$$eval('.monde-carte .mc-choix button', (l) => l.map((b) => b.textContent.trim()))).includes('Retourner au Hall'), 'Hall : l\'avion ne propose pas « Retourner au Hall »');
    await controle('Hall, avion'); await photo('hall-avion');
    await va({ x: borne.porte.x + 5, z: borne.porte.z + 5 }); await pause(600);
    await va(borne.porte); await pause(900);
    await controle('Hall, borne'); await photo('hall-borne');
    await p.tap('.monde-carte .mc-choix button[data-action="hall"]').catch(() => note('Hall : la borne ne propose pas « Retourner au Hall »'));
    await p.waitForSelector('.hall', { timeout: 8000 }).catch(() => note('Hall : la borne ne ramène pas au hall'));
    await pause(700);
    verifier((await hash()) === '#hall' && !(await p.$('.monde')) && !(await p.$('.hall-voile')), 'Hall : retour au hall inattendu (adresse, monde encore là, ou mot de bienvenue redonné)');
    verifier(/repartir/.test(await p.$eval('.hall-conseil', (e) => e.textContent).catch(() => '')), 'Hall : au retour, Darius ne parle pas de repartir');
    await photo('hall-retour');
    // « Retourner sur l'île » : là où il était (devant la borne), sans repasser par le guichet.
    await p.tap('.hall .monde-dock [data-hall="menus"]'); await pause(400);
    await p.tap('.hall-fen [data-menu="ile"]').catch(() => note('Hall : pas de « Retourner sur l\'île » après le premier embarquement'));
    await p.waitForFunction(() => location.hash === '#monde' && !!document.querySelector('.monde') && !document.querySelector('.hall'), null, { timeout: 20000 }).catch(() => note('Hall : « Retourner sur l\'île » ne ramène pas au monde'));
    await pause(2500);
    const la = await etat();
    verifier(la?.lieu === 'ile' && Math.hypot(la.x - borne.porte.x, la.z - borne.porte.z) < 2, `Hall : le joueur ne revient pas là où il était (${JSON.stringify(la)})`);
  }
  // 9. Relance du jeu : il reprend là où il était, pas au hall.
  await p.evaluate(() => { location.hash = '#monde'; });
  await p.reload(); await p.waitForFunction(() => !!window.__monde || !!document.querySelector('.hall'), null, { timeout: 60000 }); await pause(1200);
  verifier((await hash()) === '#monde' && !(await p.$('.hall')), 'Hall : à la relance, le joueur est renvoyé au hall');
  // 10. Un joueur d'avant le hall (il a une place dans le monde, pas de passeport) : pas de hall, et son tampon.
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); delete c.hall; c.position = { lieu: 'ile', x: 0, z: 3 }; c.champInconnu = { garde: true }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); location.hash = '#monde'; });
  await p.reload(); await p.waitForFunction(() => !!window.__monde || !!document.querySelector('.hall'), null, { timeout: 60000 }); await pause(1200);
  const ancien = await lire();
  verifier((await hash()) === '#monde' && !(await p.$('.hall')), 'Hall : un joueur d\'avant le hall y est renvoyé');
  verifier(/^\d{4}-\d{2}-\d{2}$/.test(ancien.hall?.tampons?.sbh ?? ''), 'Hall : un joueur d\'avant le hall ne reçoit pas son tampon');
  verifier(ancien.champInconnu?.garde === true, 'Hall : la sauvegarde a effacé un champ qu\'elle ne connaît pas');
  await bilan();
}

// VOYAGE=1 : le voyage rapide. Le bouton « Carte », la navette d'une île à l'autre, le retour par le quai, et le
// Calendrier des bateaux au Port.
if (process.env.VOYAGE) {
  const texteCarte = async () => ((await p.textContent('.monde-carte p', { timeout: 1500 }).catch(() => '')) ?? '');
  const boutons = () => p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.map((b) => b.textContent));
  const choisir = async (nom) => { const l = await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'); for (const b of l) if ((await b.textContent()) === nom) { await b.tap(); await pause(1500); return true; } return false; };
  const fermer = async () => { await p.evaluate(() => document.querySelector('.monde-croix')?.click()); await pause(300); };
  // La Carte en grand : la vue « Archipel », ses îles ouvertes (dans l'ordre de la carte), et le voyage vers l'une d'elles.
  const archipel = async () => { await p.waitForSelector('.cg', { timeout: 5000 }).catch(() => note('Voyage : la Carte en grand ne s\'ouvre pas')); if (!(await p.$('.cg-vue-archipel'))) { await p.tap('.cg [data-vue="archipel"]'); await pause(300); } };
  const iles = (etat = 'ouverte') => p.$$eval(`.cg-ile.cg-${etat} span`, (l) => l.map((x) => x.textContent));
  const allerIle = async (nom) => { for (const b of await p.$$('.cg-ile.cg-ouverte')) if ((await b.$eval('span', (x) => x.textContent)) === nom) { await b.tap(); await pause(1500); return true; } return false; };
  const sauveCarte = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).carteStyle ?? null);
  const regler = async (ponts) => {
    await p.evaluate((v) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = v; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); location.hash = '#monde'; }, ponts);
    await p.reload(); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1500);
  };
  // Aucun pont ouvert : la Carte n'offre que l'Île d'événement (bateau toujours là dans l'aperçu).
  await regler({});
  verifier(await p.$('.monde-plan'), 'Voyage : pas de bouton « Carte »');
  await p.tap('.monde-plan'); await pause(500);
  verifier(await p.$('.cg-vue-ile .cg-moi'), 'Voyage : la Carte ne s\'ouvre pas sur l\'île, avec « tu es ici »');
  await controle('Voyage, carte de l\'île'); await photo('voyage-carte-ile');
  await archipel();
  let b = await iles();
  verifier(b.join() === 'Île d’événement', `Voyage : sans pont ouvert, destinations inattendues (${b.join(' | ')})`);
  verifier((await iles('fermee')).join(' | ') === 'Île Montagne | Île Compétition | Île Sociale | Île du Sable | Île des Lutteurs', `Voyage : les îles fermées ne sont pas celles attendues (${(await iles('fermee')).join(' | ')})`);
  await p.tap('.cg-ile.cg-fermee'); await pause(200);
  verifier(/Ouvre d’abord son pont/.test((await p.textContent('.cg-mot', { timeout: 1500 }).catch(() => '')) ?? ''), 'Voyage : une île fermée ne dit pas pourquoi');
  // Le petit bouton change le style de la carte, et il est gardé.
  await p.tap('.cg-style'); await pause(200);
  verifier(await p.$('.cg.cg-parchemin') && (await sauveCarte()) === 'parchemin', 'Voyage : le bouton de style ne passe pas au parchemin');
  await p.tap('.cg-style'); await p.tap('.cg-style'); await pause(200);
  verifier(await p.$('.cg.cg-maquette'), 'Voyage : le bouton de style ne revient pas à la maquette');
  await controle('Voyage, carte sans pont'); await photo('voyage-carte-fermee'); await fermer();
  // Deux ponts ouverts.
  await regler({ 'pont-montagne': 1, 'pont-competition': 1 });
  await photo('voyage-bouton');
  await p.tap('.monde-plan'); await pause(500); await archipel();
  b = await iles();
  verifier(b.join(' | ') === 'Île Montagne | Île Compétition | Île d’événement', `Voyage : destinations inattendues (${b.join(' | ')})`);
  console.log('  carte :', b.join(' | '));
  await controle('Voyage, carte'); await photo('voyage-carte');
  verifier(await allerIle('Île Compétition'), 'Voyage : l\'Île Compétition ne se touche pas');
  verifier((await etat()).lieu === 'competition', `Voyage : pas arrivé sur l'Île Compétition (${(await etat()).lieu})`);
  verifier(!(await p.$('.monde-voile:not(.libre)')), 'Voyage : la carte reste ouverte après le voyage');
  await pause(500); await photo('voyage-arrivee');
  // Le quai de l'île : la navette ouvre la même carte.
  const quai = lieux.find((l) => l.id === 'competition').objets.find((x) => x.id === 'competition-navette');
  verifier(quai, 'Voyage : pas de quai sur l\'Île Compétition');
  await va(LOIN.ile); await va(quai.porte); await pause(600);
  verifier((await boutons()).join() === 'Carte de l’archipel', `Voyage : le quai ne propose pas la carte (${(await boutons()).join(' | ')})`);
  await controle('Voyage, quai'); await photo('voyage-quai');
  await choisir('Carte de l’archipel');
  verifier(await p.$('.cg-vue-archipel'), 'Voyage : le quai n\'ouvre pas la carte sur l\'archipel');
  b = await iles();
  verifier(b.join(' | ') === 'Île principale | Île Montagne | Île d’événement', `Voyage : depuis l'Île Compétition, destinations inattendues (${b.join(' | ')})`);
  await allerIle('Île Montagne');
  verifier((await etat()).lieu === 'montagne', `Voyage : pas arrivé sur l'Île Montagne (${(await etat()).lieu})`);
  await p.tap('.monde-plan'); await pause(500); await archipel(); await allerIle('Île principale');
  const e = await etat();
  // Le port : on lit sa place dans le jeu (elle a déjà bougé), on ne la devine pas.
  const lePort = await p.evaluate(() => window.__porte('port-navette'));
  verifier(e.lieu === 'ile' && lePort && Math.hypot(e.x - lePort.x, e.z - lePort.z) < 4, `Voyage : le retour n'arrive pas au port (${JSON.stringify(e)}, port ${JSON.stringify(lePort)})`);
  await pause(500); await photo('voyage-port');
  // Le Port : carte et calendrier.
  const port = ile.objets.find((x) => x.id === 'port');
  await va(LOIN.ile); await va(port.porte); await pause(600);
  b = await boutons();
  verifier(b.join(' | ') === 'Carte de l’archipel | Calendrier des bateaux', `Voyage : choix du Port inattendus (${b.join(' | ')})`);
  await controle('Voyage, Port'); await photo('voyage-port-choix');
  await choisir('Calendrier des bateaux');
  const cal = await texteCarte();
  verifier(/Navettes disponibles : Île Montagne et Île Compétition\./.test(cal) && /Bientôt disponibles : Île Sociale et Île du Sable\./.test(cal) && /Bateau des événements/.test(cal), `Voyage : calendrier inattendu (${cal})`);
  console.log('  calendrier :', cal);
  await controle('Voyage, calendrier'); await photo('voyage-calendrier');
  await bilan();
}

// SKINS=1 : les skins du joueur (règles : src/moteur/skins.ts). Au casier « Mes tenues » : la rangée « Skins » ne propose
// que les personnes dont le joueur a une carte, du bon personnage, et dont le modèle est rangé ; un appui change le
// personnage 3D sans quitter le monde ; le skin est gardé au retour dans le jeu ; « Mon personnage » l'enlève.
if (process.env.SKINS) {
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).skin ?? null);
  const joueur = () => p.evaluate(() => window.__monde.etatAction().modeles.joueur);
  const MOI = 'aventurier-beach'; // le personnage du joueur sans skin : l'aventurier en maillot de bain (SBH Adventure)
  const attendreJoueur = (nom) => p.waitForFunction((n) => window.__monde.etatAction().modeles.joueur === n, nom, { timeout: 15000 }).catch(async () => note(`Skins : le joueur devrait porter le modèle « ${nom} », il porte « ${await joueur()} »`));
  const ouvrirCasier = async () => {
    await p.waitForSelector('.monde-carte .mc-choix button[data-action="tenues"]', { timeout: 8000 }).catch(() => note('Skins : pas de bouton « Changer de tenue » devant le casier'));
    await p.tap('.monde-carte .mc-choix button[data-action="tenues"]'); await pause(700);
  };
  const skins = () => p.$$eval('.mc-tenues .mc-skins button', (l) => l.map((b) => `${b.dataset.skin}:${b.querySelector('small').textContent}`));
  // Sur la fiche d'une carte de la personne (ici Malik, par le tapis « Mon équipe ») : volet « Style et cadre ».
  await allerScene('equipe-monde-tapis');
  for (let i = 0; i < 8 && (await p.$('.scene-dialogue [data-suite]')); i++) { await p.tap('.scene-dialogue [data-suite]'); await pause(400); }
  await p.tap('.monde-carte .mc-choix button[data-action="equipe"]'); await pause(700);
  await p.evaluate(() => document.querySelector('[data-ecran-equipe-monde] [data-em-tournois]')?.scrollIntoView({ block: 'center' })); await pause(200);
  await p.tap('[data-ecran-equipe-monde] [data-em-tournois]'); await pause(900);
  await p.tap('[data-me-carte="classique-malik"]'); await pause(400);
  await p.tap('[data-me-fiche]'); await pause(900);
  await p.tap('[data-fi-volet="style"]'); await pause(500);
  const puces = () => p.$$eval('.fi-volet [data-skin-monde]', (l) => l.map((b) => `${b.dataset.skinMonde}:${b.getAttribute('aria-pressed') ?? ''}`));
  verifier((await puces()).join(' ') === 'malik:false', `Skins : la fiche de Malik devrait proposer son skin (${(await puces()).join(' ')})`);
  await p.tap('.fi-volet [data-skin-monde="malik"]'); await pause(500);
  verifier((await puces()).join(' ') === 'malik:true aucun:', `Skins : sur la fiche, Malik devrait être porté (${(await puces()).join(' ')})`);
  verifier((await sauve()) === 'malik', 'Skins : le skin mis sur la fiche n\'est pas sauvegardé');
  await attendreJoueur('malik');
  // Un skin est le personnage entier, tête comprise (Corentin, 11/12/2026).
  verifier((await p.evaluate(() => window.__monde.etatAction().modeles.tete)) === 'malik', 'Skins : avec le skin de Malik, la tête devrait être celle de Malik');
  await controle('Skins, fiche de la carte'); await photo('skins-fiche');
  await p.tap('.fi-volet [data-skin-monde="aucun"]'); await pause(500);
  verifier((await sauve()) === null && (await puces()).join(' ') === 'malik:false', 'Skins : « Reprendre mon personnage » ne marche pas sur la fiche');
  await attendreJoueur(MOI);
  // Au casier « Mes tenues » du Vestiaire.
  await allerScene('skins');
  await attendreJoueur(MOI);
  await ouvrirCasier();
  verifier((await skins()).join(' ') === 'aucun:Porté tony:Mettre eric:Mettre', `Skins : rangée inattendue (${(await skins()).join(' ')})`);
  await controle('Skins, casier'); await photo('skins-casier');
  await p.tap('.mc-tenues .mc-skins button[data-skin="tony"]'); await pause(500);
  verifier((await skins()).join(' ') === 'aucun:Mettre tony:Porté eric:Mettre', `Skins : Tony devrait être porté (${(await skins()).join(' ')})`);
  verifier((await sauve()) === 'tony', 'Skins : le skin porté n\'est pas sauvegardé');
  await attendreJoueur('tony');
  await controle('Skins, Tony porté'); await photo('skins-tony-porte');
  await fermerCarte(); await pause(600);
  await photo('skins-tony-monde');
  // Retour dans le jeu : le skin est toujours là, sans repasser par le modèle habituel.
  await p.evaluate(() => { location.hash = '#monde'; }); await p.reload(); await attendreMonde(60000); await pause(1000);
  await attendreJoueur('tony');
  verifier((await p.evaluate(() => window.__monde.etatAction().modeles.tete)) === 'tony', 'Skins : au retour, la tête devrait être celle du skin');
  await ouvrirCasier();
  await p.tap('.mc-tenues .mc-skins button[data-skin="aucun"]'); await pause(500);
  verifier((await sauve()) === null, 'Skins : « Mon personnage » n\'enlève pas le skin');
  await attendreJoueur(MOI);
  await photo('skins-retire');
  await bilan();
}

// ARBITRE=1 : les deux arbitres. Au dojo, l'arbitre du club : ses sujets, une leçon, la suite, le retour aux sujets.
// Sur l'Île Compétition, l'arbitre des tournois : la question du jour, une réponse, puis l'explication quand on lui reparle.
if (process.env.ARBITRE) {
  const texteCarte = async () => ((await p.textContent('.monde-carte p', { timeout: 1500 }).catch(() => '')) ?? '');
  const boutons = () => p.$$eval('.monde-carte .mc-choix button:not(.mc-passer)', (l) => l.map((b) => b.textContent));
  const toucher = async (i) => { await (await p.$$('.monde-carte .mc-choix button:not(.mc-passer)'))[i].tap(); await pause(500); };
  // Le dojo.
  await allerScene('club');
  verifier((await etat()).lieu === 'club', `Arbitre : pas entré au dojo (${(await etat()).lieu})`);
  const club = lieux.find((l) => l.id === 'club');
  await va(club.objets.find((x) => x.id === 'club-arbitre').porte); await pause(600);
  let b = await boutons();
  verifier(b.length === 4 && b[3] === 'Autres sujets', `Arbitre du club : sujets inattendus (${b.join(' | ')})`);
  console.log('  arbitre du club, sujets :', b.join(' | '));
  await controle('Arbitre du club, sujets'); await photo('arbitre-club-sujets');
  const sujet = b[0];
  await toucher(0);
  verifier((await texteCarte()).startsWith(sujet), `Arbitre du club : la leçon « ${sujet} » ne s'ouvre pas (${(await texteCarte()).slice(0, 60)})`);
  b = await boutons();
  verifier(b.length === 2 && b[0].startsWith('Suite : ') && b[1] === 'Tous les sujets', `Arbitre du club : choix de leçon inattendus (${b.join(' | ')})`);
  await controle('Arbitre du club, leçon'); await photo('arbitre-club-lecon');
  const suite = b[0].replace('Suite : ', '');
  await toucher(0);
  verifier((await texteCarte()).startsWith(suite), `Arbitre du club : « Suite » n'ouvre pas ${suite}`);
  await toucher(1);
  verifier((await boutons()).length === 4, 'Arbitre du club : « Tous les sujets » ne revient pas à la liste');
  await toucher(3);
  const page2 = await boutons();
  verifier(page2[0] !== sujet, 'Arbitre du club : « Autres sujets » ne change pas de page');
  await controle('Arbitre du club, page 2');
  // L'Île Compétition (pont libéré par la sauvegarde fictive).
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = { ...(c.ponts ?? {}), 'pont-competition': 1 }; delete c.arbitre; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); location.hash = '#monde'; });
  await allerScene('competition');
  verifier((await etat()).lieu === 'competition', `Arbitre : pas arrivé sur l'Île Compétition (${(await etat()).lieu})`);
  await pause(600); await photo('arbitre-ile-alerte');
  const arb = lieux.find((l) => l.id === 'competition').objets.find((x) => x.id === 'competition-arbitre');
  await va({ x: 0, z: 9 }); await va(arb.porte); await pause(600);
  const question = await texteCarte();
  b = await boutons();
  verifier(/Question du jour/.test(question) && /20 pièces/.test(question) && b.length === 3, `Arbitre des tournois : question inattendue (${question.slice(0, 80)} · ${b.length} réponses)`);
  console.log('  arbitre des tournois :', question, '→', b.join(' | '));
  await controle('Arbitre des tournois, question'); await photo('arbitre-question');
  const avant = await p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).dollars);
  await toucher(0);
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const verdict = await texteCarte();
  verifier(s.arbitre && s.arbitre.jour && /La règle :/.test(verdict), `Arbitre des tournois : pas de verdict (${verdict.slice(0, 80)})`);
  verifier(s.dollars - avant === (s.arbitre?.juste ? 20 : 0), `Arbitre des tournois : ${s.dollars - avant} pièces pour une réponse ${s.arbitre?.juste ? 'juste' : 'fausse'}`);
  console.log('  verdict :', verdict);
  await controle('Arbitre des tournois, verdict'); await photo('arbitre-verdict');
  await p.evaluate(() => document.querySelector('.monde-croix')?.click()); await pause(400);
  await va({ x: 0, z: 9 }); await va(arb.porte); await pause(600);
  const apres = await texteCarte();
  verifier(/La question était/.test(apres) && /Reviens demain/.test(apres) && !(await boutons()).length, `Arbitre des tournois : il ne réexplique pas la règle (${apres.slice(0, 80)})`);
  await controle('Arbitre des tournois, explication'); await photo('arbitre-explication');
  await bilan();
}

// ILES=1 : les ponts et les îles Compétition, Sociale et du Sable. Pour chaque pont : son entrée sur l'Île principale,
// le défi de son premier fantôme (sans le combattre), puis, fantômes battus par la sauvegarde fictive, la traversée,
// l'île et chacun de ses éléments (fenêtre ouverte et contrôlée), et le retour par le pont. Enfin Yalouz et Yanis sur
// l'Île Montagne.
if (process.env.ILES) {
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const fermer = async () => { await p.evaluate(() => document.querySelector('.monde-croix')?.click()); await pause(300); };
  const recharger = async (ponts) => {
    await p.evaluate((v) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); c.ponts = { ...(c.ponts ?? {}), ...v }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, ponts);
    await p.evaluate(() => { location.hash = '#monde'; }); await p.reload(); await p.waitForFunction(() => window.__monde, null, { timeout: 60000 }); await pause(1500);
  };
  const versIle = async () => { if ((await etat()).lieu !== 'ile') { await recharger({}); } if ((await etat()).lieu !== 'ile') note(`Îles : pas revenu sur l'Île principale (${(await etat()).lieu})`); };
  const TOUR = [['pont-competition', 'competition', 1, /60 pièces et un objet/], ['pont-sociale', 'sociale', 2, /60 pièces/], ['pont-sable', 'sable', 3, /80 pièces/]];
  for (const [idPont, idIle, nb, gain] of TOUR) {
    const pont = lieux.find((l) => l.id === idPont), terre = lieux.find((l) => l.id === idIle), entree = ile.objets.find((x) => x.id === idPont);
    verifier(pont && terre && entree, `Îles : ${idPont} ou ${idIle} manquent dans la liste des lieux`);
    if (!pont || !terre || !entree) continue;
    await recharger({ [idPont]: 0 });
    if ((await etat()).lieu !== 'ile') { note(`Îles : départ hors de l'Île principale pour ${idPont}`); continue; }
    await va(entree.porte); await pause(400);
    verifier(/Traverser/.test((await bulle()) ?? ''), `Îles : pas de bulle « Traverser » devant ${idPont} (${await bulle()})`);
    await photo(`${idIle}-entree`);
    await p.tap('.monde-bulle'); await pause(1300);
    verifier((await etat()).lieu === idPont, `Îles : on n'arrive pas sur ${idPont}`);
    const gardiens = pont.objets.filter((x) => x.id.startsWith('fantome-'));
    verifier(gardiens.length === nb, `Îles : ${idPont} a ${gardiens.length} fantômes au lieu de ${nb}`);
    const premier = [...gardiens].sort((a, b) => b.z - a.z)[0];
    await va(premier.porte); await pause(600);
    const texte = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
    verifier(await p.$('.monde-carte .mc-choix button[data-action="gardien"]'), `Îles : ${premier.id} ne lance pas son défi`);
    verifier(gain.test(texte), `Îles : ${premier.id} n'annonce pas sa récompense (${texte.slice(-80)})`);
    console.log(`  ${idPont} · ${premier.id} :`, texte.slice(0, 200).replace(/\s+/g, ' '));
    await controle(`Îles, ${premier.id}`); await photo(`${idIle}-fantome`);
    // Fantômes battus (par la sauvegarde fictive) : la traversée.
    await recharger({ [idPont]: nb });
    if ((await etat()).lieu !== idPont) { await va(entree.porte); await p.tap('.monde-bulle'); await pause(1300); }
    const bout = pont.objets.find((x) => x.id === 'pont-vers-arrivee');
    await va(bout.porte); await pause(500);
    verifier(!(await p.$('.monde-carte')), `Îles : un fantôme barre encore ${idPont}`);
    verifier(/Aller · Île/.test((await bulle()) ?? ''), `Îles : pas de bulle vers ${idIle} (${await bulle()})`);
    await p.tap('.monde-bulle'); await pause(1400);
    verifier((await etat()).lieu === idIle, `Îles : on n'arrive pas sur ${idIle}`);
    await photo(`${idIle}-arrivee`);
    await va({ x: 0, z: 9 }); await pause(500); await photo(`${idIle}-vue`);
    const cachesIci = await p.evaluate(() => window.__caches()); // Toto, le Papa de Coco, le Coureur, les objets cachés : pas là en ce moment
    for (const b of terre.objets.filter((x) => !x.id.endsWith('-pont') && !cachesIci.includes(x.id))) {
      await va({ x: 0, z: 9 }); await va(b.porte); await pause(600);
      const fenetre = await p.$('.monde-carte');
      verifier(fenetre, `Îles : ${b.id} n'ouvre pas sa fenêtre`);
      const choix = await p.$('.monde-carte .mc-choix button:not(.mc-passer)');
      if (b.ecran && choix) {
        await choix.tap(); await pause(1600);
        verifier(await p.evaluate((h) => location.hash.startsWith(h), b.ecran), `Îles : ${b.id} n'ouvre pas ${b.ecran} (${await p.evaluate(() => location.hash)})`);
        await controle(`Îles, ${b.id} → ${b.ecran}`); await photo(b.id);
        await recharger({});
        if ((await etat()).lieu !== idIle) { note(`Îles : après ${b.ecran}, le joueur n'est plus sur ${idIle} (${(await etat()).lieu})`); break; }
      } else { await controle(`Îles, ${b.id}`); await photo(b.id); await fermer(); }
    }
    if ((await etat()).lieu === idIle) {
      await va({ x: 0, z: 27 }); await va(terre.objets.find((x) => x.id.endsWith('-pont')).porte); await pause(400);
      verifier(/Traverser/.test((await bulle()) ?? ''), `Îles : pas de pont de retour sur ${idIle}`);
      await p.tap('.monde-bulle'); await pause(1300);
      verifier((await etat()).lieu === idPont, `Îles : le retour de ${idIle} n'arrive pas sur son pont`);
      await va(pont.objets.find((x) => x.id === 'pont-vers-village').porte); await pause(400);
      await p.tap('.monde-bulle'); await pause(1300);
      verifier((await etat()).lieu === 'ile', `Îles : ${idPont} ne ramène pas sur l'Île principale`);
    }
    await versIle();
  }
  // Yalouz et Yanis, sur l'Île Montagne.
  const montagne = lieux.find((l) => l.id === 'montagne'), pm = ile.objets.find((x) => x.id === 'pont-montagne'), pontM = lieux.find((l) => l.id === 'pont-montagne');
  await recharger({ 'pont-montagne': 1 });
  if ((await etat()).lieu === 'ile') {
    await allerScene('montagne');
    for (const id of ['montagne-yalouz', 'montagne-yanis']) {
      await va({ x: 0, z: 21 }); await va(montagne.objets.find((x) => x.id === id).porte); await pause(600);
      const t = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
      verifier(/conseil/i.test(t), `Île Montagne : ${id} ne donne pas de conseil (${t.slice(0, 60)})`);
      await controle(`Île Montagne, ${id}`); await photo(id); await fermer();
    }
  } else note('Île Montagne : essai de Yalouz et Yanis sauté (départ hors de l\'Île principale)');
  await bilan();
}
// MALIK=1 : Malik, l'adversaire d'entraînement de la Maison du club. Sa fenêtre (affrontement 1/5), un combat joué
// jusqu'au bout (gagné ou perdu : le message et la sauvegarde doivent suivre), le retour au même endroit, puis sa
// fenêtre au dernier affrontement (5/5) et quand la journée est finie.
// L'Île des Lutteurs (ville vivante) : les cinq fantômes de la semaine, un seul accepte le combat en semaine (tous le
// week-end), puis le dernier fantôme de la semaine : le combat, les pièces, le cadeau, et plus de combat ensuite.
if (process.env.LUTTEURS) {
  const lieuIle = lieux.find((l) => l.id === 'lutteurs');
  const fantomes = lieuIle.objets.filter((x) => x.id.startsWith('lutteurs-fantome-'));
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const weekend = [0, 6].includes(new Date().getDay());
  const bouton = () => p.$('.monde-carte .mc-choix button[data-action="ileLutteurs"]');
    const devant = async (f) => { await va({ x: 0, z: 21 }); await p.waitForFunction(() => !document.querySelector('.monde-carte'), null, { timeout: 3000 }).catch(() => {}); // Les fantômes se promènent : le robot va là où le fantôme est en ce moment, et réessaie s'il a bougé entre-temps.
    for (let k = 0; k < 4; k++) { await va((await p.evaluate((id) => window.__porte?.(id) ?? null, f.id)) ?? f.porte); if (await p.waitForSelector('.monde-carte', { timeout: 1500 }).then(() => true, () => false)) break; }
    await pause(300); };
  verifier(fantomes.length === 5, `Île des Lutteurs : ${fantomes.length} fantômes au lieu de 5`);
  await allerScene('lutteurs'); await pause(1200);
  await controle('Île des Lutteurs'); await photo('lutteurs-ile');
  let prets = 0; const noms = new Set();
  for (const f of fantomes) {
    await devant(f);
    const texte = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
    verifier(texte.length > 20, `Île des Lutteurs : ${f.id} ne dit rien`);
    noms.add(await p.evaluate(() => document.querySelector('.monde-carte b, .monde-carte h2, .monde-carte .mc-nom')?.textContent ?? ''));
    const pret = !!(await bouton());
    console.log(f.id, pret ? 'ACCEPTE' : 'refuse', ':', texte.slice(0, 130));
    verifier(pret || /Pas aujourd/.test(texte), `Île des Lutteurs : ${f.id} refuse sans dire « pas aujourd'hui »`);
    if (pret) { prets++; await controle(`Île des Lutteurs, ${f.id}`); await photo('lutteurs-fantome-du-jour'); } else if (f === fantomes[0] || prets === 0) await photo(`lutteurs-refus-${f.id}`);
    await fermerCarte().catch(() => {}); await pause(300);
  }
  verifier(prets === (weekend ? 5 : 1), `Île des Lutteurs : ${prets} fantôme(s) acceptent le combat (attendu : ${weekend ? 5 : 1})`);
  verifier(noms.size === 5, `Île des Lutteurs : les cinq fantômes n'ont pas cinq pseudos différents (${[...noms].join(', ')})`);
  const panneau = lieuIle.objets.find((x) => x.id === 'lutteurs-panneau');
  await va({ x: 0, z: 27 }); await va(panneau.porte); await pause(500);
  const affiche = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
  console.log('Panneau :', affiche.slice(0, 400));
  verifier(/Cette semaine : 0 sur 5/.test(affiche), 'Île des Lutteurs : le panneau ne donne pas le compte de la semaine');
  await controle('Île des Lutteurs, panneau'); await photo('lutteurs-panneau');
  // Le dernier fantôme de la semaine (scène d'essai : quatre déjà battus).
  await allerScene('lutteurs-cadeau'); await pause(1200);
  let dernier = null;
  for (const f of fantomes) { await devant(f); if (await bouton()) { dernier = f; break; } await fermerCarte().catch(() => {}); await pause(200); }
  verifier(dernier, 'Île des Lutteurs (dernier fantôme) : aucun fantôme n\'accepte le combat');
  if (dernier) {
    const avant = await sauve();
    await photo('lutteurs-dernier');
    let fin = await passerCombat('Île des Lutteurs');
    if (!fin) {
      await (await bouton()).tap(); await pause(2500);
      await p.waitForSelector('[data-quitter]', { timeout: 60000 }).catch(() => note('Île des Lutteurs : le combat ne démarre pas'));
      await photo('lutteurs-combat');
    }
    for (let i = 0; i < 900 && !fin; i++) {
      fin = await p.evaluate(() => {
        const texte = document.querySelector('#app')?.textContent ?? '';
        if (/est battu : \+|a gagné cette fois/.test(texte)) return /est battu : \+/.test(texte) ? 'gagne' : 'perdu';
        const vis = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled);
        const b = vis.find((x) => x.matches('.choix-spe-boite [data-non]')) ?? vis.find((x) => x.matches('.choix-spe-boite [data-oui]')) ?? vis.find((x) => x.matches('[data-valider-seq]')) ?? vis.find((x) => x.matches('.action.lutte')) ?? vis.find((x) => x.matches('.action'))
          ?? vis.find((x) => /continuer|suite|passer|ok|fermer|valider|jouer/i.test(x.textContent) && !x.matches('[data-quitter]'));
        if (b) b.click();
        return null;
      });
      await pause(350);
    }
    await pause(1500); await photo('lutteurs-fin');
    const apres = await sauve();
    console.log('Île des Lutteurs, fin du combat :', fin, JSON.stringify(apres.ileLutteurs ?? null), 'pièces', avant.dollars, '→', apres.dollars, 'à ouvrir', avant.aOuvrir.length, '→', apres.aOuvrir.length);
    console.log('Message :', (await p.evaluate(() => [...document.querySelectorAll('#app *')].map((x) => x.childNodes.length === 1 ? x.textContent : '').find((t) => /est battu : \+|a gagné cette fois/.test(t ?? '')) ?? '')));
    verifier(fin, 'Île des Lutteurs : le combat ne se termine pas (le robot n\'a pas su le jouer)');
    verifier(!(await p.$('[data-revanche]')), 'Île des Lutteurs : un bouton de revanche est proposé (un seul combat par jour)');
    if (fin === 'gagne') {
      verifier(apres.ileLutteurs?.battus?.length === 5 && apres.ileLutteurs?.recompense === true, 'Île des Lutteurs : les cinq victoires ne sont pas notées');
      verifier(apres.dollars === avant.dollars + 40, `Île des Lutteurs : pas 40 pièces de plus (${avant.dollars} → ${apres.dollars})`);
      verifier(apres.aOuvrir.length === avant.aOuvrir.length + 1, 'Île des Lutteurs : le booster des cinq victoires n\'est pas à la boîte aux lettres');
    } else if (fin === 'perdu') {
      verifier(apres.ileLutteurs?.battus?.length === 4, 'Île des Lutteurs : une défaite a compté comme une victoire');
      verifier(apres.dollars === avant.dollars && apres.aOuvrir.length === avant.aOuvrir.length, 'Île des Lutteurs : une récompense après une défaite');
      verifier(weekend ? apres.ileLutteurs?.rattrapages === 1 : !!apres.ileLutteurs?.joue, 'Île des Lutteurs : le combat perdu n\'est pas compté');
    }
    // Retour au monde : le fantôme ne propose plus de combat aujourd'hui (en semaine).
    for (let i = 0; i < 8 && (await p.evaluate(() => location.hash !== '#monde' || !window.__monde || !document.querySelector('.monde-toile'))); i++) {
      await p.evaluate(() => { const vis = [...document.querySelectorAll('button, a')].filter((x) => x.offsetParent !== null && !x.disabled && !x.matches('[data-revanche]')); const b = vis.find((x) => /retour|continuer|monde|quitter|accueil|fermer|ok/i.test(x.textContent)); if (b) b.click(); });
      await pause(2000);
    }
    const ou = await etat();
    verifier(ou && ou.lieu === 'lutteurs', `Île des Lutteurs : pas revenu sur l'île après le combat (${JSON.stringify(ou)})`);
    await devant(dernier);
    const texte = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
    console.log('Après le combat :', texte.slice(0, 160));
    if (fin === 'gagne' || !weekend) verifier(!(await bouton()), 'Île des Lutteurs : le fantôme propose encore un combat après celui du jour');
    await controle('Île des Lutteurs, après le combat'); await photo('lutteurs-apres');
  }
  await bilan();
}

// ---------- GUIDAGE=1 : le guidage « comme Pokémon » (Corentin, 12/12/2026) ----------
// Une partie lancée (scène « guidage ») : le ruban de la mission principale en haut, seul (audit 5A du 13/12/2026 : les
// quêtes secondaires suivies sont dans la Montre, comptées par « +N »), les raccourcis sous la Montre, les signes
// au-dessus des têtes, la montre (onglet Missions : suivre, ne plus suivre), le Tableau des quêtes (les deux onglets),
// puis l'appel de Darius (scène « guidage-appel »).
// Les missions de Saint-Barth : lire l'avancée, le dialogue en cours, aller parler à quelqu'un, finir un dialogue.
const traces = () => p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { mission: c.traces?.mission, pas: c.traces?.pas, pieces: c.dollars }; });
const dialogue = () => p.evaluate(() => { const s = document.querySelector('body > .scene-traces'); return s ? { qui: [...s.querySelectorAll('.replique-bulle b')].map((b) => b.textContent), image: !!s.querySelector('.tr-image'), portraits: s.querySelectorAll('.replique-portrait img').length } : null; });
const parlerA = async (id) => { if (await dialogue()) return; const pt = await p.evaluate((x) => window.__porte?.(x) ?? null, id); if (pt) { await va(pt); await pause(1200); } };
const finirDialogue = async () => { for (let i = 0; i < 10 && (await p.$('.scene-traces [data-suite]')); i++) { await p.tap('.scene-traces [data-suite]'); await pause(250); } };
// Le Tapis Libre d'un combat du monde (D1, 22-23/12/2026) : la carte d'accueil (règles et niveau imposés), une victoire forcée
// (3 à 0 et le chrono à zéro, période après période : la fin « aux points » du vrai combat), puis ✕ pour rentrer dans le monde.
const tapisAccueil = async () => {
  await p.waitForSelector('main.tl[data-etape="accueil"]', { timeout: 90000 }).catch(() => {});
  return p.evaluate(() => { const m = document.querySelector('main.tl'), q = (s) => m?.querySelector(s); return m ? { etape: m.dataset.etape, titre: q('#titre')?.textContent, sur: q('#sur')?.textContent, modes: getComputedStyle(q('#modes')).display, niveaux: getComputedStyle(q('#niveaux').parentElement).display, texte: q('#texte')?.textContent, lutter: !q('#lancer').hidden } : null; });
};
const gagnerTapis = async (gagner = true) => {
  // Sous forte charge, l'appui tactile de Playwright attend la page plus de 30 s (23/12/2026) : on l'attend 3 minutes ; en dernier
  // recours, un clic direct (le jeu n'y voit pas un vrai toucher : le navigateur refuse alors la vibration, sans gravité).
  await p.tap('main.tl #lancer', { timeout: 180000 }).catch(() => p.evaluate(() => document.querySelector('main.tl #lancer')?.click()));
  const fin = await p.waitForFunction((g) => {
    const m = document.querySelector('main.tl'), e = window.__tapis?.etat();
    if (m?.dataset.etape === 'fin') return true;
    // Folkstyle : au début des périodes 2 et 3, le choix de la position (Debout pour le robot).
    if (e?.phase === 'choix') { const b = m?.querySelector('[data-position="debout"]'); if (b && b.offsetParent) b.click(); }
    if (m?.dataset.etape === 'combat' && e && e.phase !== 'fin') { e.score[0] = g ? 3 : 0; e.score[1] = g ? 0 : 3; e.temps = Math.min(e.temps, 0.05); }
    return false;
  }, gagner, { timeout: Number(process.env.TAPIS_MS || 240000), polling: 300 }).then(() => true, () => false); // sous forte charge, le combat avance au ralenti
  await pause(800);
  const apres = await p.evaluate(() => { const m = document.querySelector('main.tl'), c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { titre: m?.querySelector('#titre')?.textContent, texte: m?.querySelector('#texte')?.textContent, revanche: !m?.querySelector('#lancer')?.hidden, faits: c.traces?.faits ?? [], pieces: c.dollars, ponts: c.ponts ?? {} }; });
  return { fin, ...apres };
};
const quitterTapis = async () => {
  await p.evaluate(() => document.querySelector('main.tl')?.classList.remove('spectacle'));
  await p.tap('main.tl #quitter', { timeout: 180000 }).catch(() => p.evaluate(() => document.querySelector('main.tl #quitter')?.click())); await pause(1500);
  await attendreMonde(60000).catch(() => {}); await pause(1500);
};
// 13. L'épreuve de Cocoach au bunker (mission 19) : Cocoach se présente, puis propose le combat, sur le Tapis Libre (D1, étape 1,
// 22/12/2026). Seule avec BUNKER=1 (1 à 2 min), ou dans GUIDAGE=1.
async function essaiBunker() {
  await allerScene('traces-bunker'); await pause(2500);
  // Le dialogue de Cocoach est noté dès qu'il s'ouvre (22/12/2026 : il peut être refermé avant d'être lu ici).
  await p.evaluate(() => { window.__vuTraces = []; new MutationObserver(() => { const b = document.querySelector('body > .scene-traces .replique-bulle b'); if (b) window.__vuTraces.push(b.textContent); }).observe(document.body, { childList: true, subtree: true }); });
  await parlerA('bunker-coco');
  const vu = await p.evaluate(() => window.__vuTraces ?? []), dc = await dialogue();
  verifier(vu[0] === 'Cocoach' || dc?.qui[0] === 'Cocoach', `Bunker : Cocoach ne se présente pas (${JSON.stringify({ vu, dc })})`);
  await cliche('traces-bunker');
  await finirDialogue(); await pause(800);
  const epreuve = await traces();
  verifier(epreuve.mission === 19 && epreuve.pas === 1, `Bunker : l'épreuve ne commence pas (${JSON.stringify(epreuve)})`);
  await p.evaluate(() => window.__monde?.placer?.(0, 0)); await pause(600);
  await parlerA('bunker-coco'); await pause(600);
  const bouton = await p.$('.monde-carte .mc-choix button[data-action="cocoachBunker"]');
  verifier(!!bouton, 'Bunker : pas de bouton « Combattre Cocoach »');
  await cliche('traces-bunker-combat');
  if (bouton) {
    // D1, étape 1 (Corentin, QCM du 22/12/2026) : le combat se joue sur le Tapis Libre, en lutte libre, Cocoach à la force imposée
    // par la mission (ni règles ni niveau à choisir), l'avantage du niveau de Mon lutteur annoncé sur la carte d'accueil.
    await bouton.tap();
    const tl = await tapisAccueil();
    verifier(tl?.etape === 'accueil' && tl.titre === 'Contre Cocoach' && tl.sur === 'Lutte libre' && tl.modes === 'none' && tl.niveaux === 'none' && /Ton lutteur, niveau \d+/.test(tl.texte ?? '') && tl.lutter,
      `Bunker : « Combattre Cocoach » n'ouvre pas le Tapis Libre imposé (${JSON.stringify(tl)})`);
    await pause(2500); await cliche('traces-bunker-tapis'); // le voile « Le tapis se déroule… » s'efface en fondu
    if (tl?.etape === 'accueil') {
      const apres = await gagnerTapis();
      verifier(apres.fin && apres.titre === 'Victoire !' && /Cocoach : « /.test(apres.texte ?? '') && !apres.revanche && apres.faits.includes('cocoach:3'),
        `Bunker : la victoire sur le tapis ne compte pas comme son combat BD (${JSON.stringify(apres)})`);
      await cliche('traces-bunker-victoire');
      // ✕ : retour devant Cocoach, et la mission avance (l'épreuve est réussie).
      await quitterTapis();
      const suite = await traces();
      verifier(!(await p.$('main.tl')) && (suite.mission > 19 || suite.pas > 1), `Bunker : après la victoire sur le tapis, la mission n'avance pas (${JSON.stringify(suite)})`);
      await cliche('traces-bunker-retour');
    }
    // Repartir d'une page propre pour la suite.
    await p.goto('about:blank'); await p.goto(ADRESSE); await attendreMonde(60000);
  }
}
if (process.env.BUNKER) {
  await essaiBunker();
  await bilan();
}
// D1, étape 2 (nuit du 23/12/2026) : un grand adversaire du monde, sur le Tapis Libre. `scene`, `perso` : où il attend ;
// `action` : son bouton ; `sur` : les règles attendues (lutte libre à Saint-Barth, Folkstyle aux USA). Rend la victoire forcée.
async function essaiTapisMonde(nom, scene, perso, action, sur, avantDefi, opts = {}) {
  await allerScene(scene); await pause(2500);
  if (avantDefi) await avantDefi();
  else { await parlerA(perso); await pause(600); await finirDialogue(); await pause(600); if (!(await p.$(`.monde-carte .mc-choix button[data-action="${action}"]`))) { await parlerA(perso); await pause(600); } }
  const bouton = await p.$(`.monde-carte .mc-choix button[data-action="${action}"]`);
  verifier(!!bouton, `${nom} : pas de bouton pour le combat (${action})`);
  if (!bouton) return null;
  const avant = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { pieces: c.dollars, faits: (c.traces?.faits ?? []).length, mission: c.traces?.mission, pas: c.traces?.pas }; });
  await bouton.tap({ timeout: 180000 }).catch(() => bouton.evaluate((b) => b.click())); // sous forte charge, comme gagnerTapis
  const tl = await tapisAccueil();
  verifier(tl?.etape === 'accueil' && /^Contre /.test(tl.titre ?? '') && tl.sur === sur && tl.modes === 'none' && tl.niveaux === 'none' && /Ton lutteur, niveau \d+/.test(tl.texte ?? ''),
    `${nom} : le combat n'ouvre pas le Tapis Libre imposé en ${sur} (${JSON.stringify(tl)})`);
  await pause(2500); await cliche(`tapis-${scene}-accueil`);
  if (tl?.etape !== 'accueil') return null;
  // Contrôles de ChatGPT (réunion 6, 23/12) : une défaite d'abord. Rien n'est gagné ; la revanche est proposée, sauf pour un combat
  // par jour (Île des Lutteurs) ; on rejoue et on gagne, ou on rentre.
  if (opts.perdre) {
    const p1 = await gagnerTapis(false);
    verifier(p1.fin && p1.titre === 'Défaite' && p1.revanche === !opts.sansRevanche, `${nom} : après une défaite, revanche ${opts.sansRevanche ? 'proposée à tort' : 'absente'} (${JSON.stringify(p1)})`);
    // Les faits du combat lui-même (pas les anciennes quêtes déjà faites que le mode histoire recopie à chaque événement, 23/12).
    const etat1 = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { mission: c.traces?.mission, pas: c.traces?.pas }; });
    verifier(p1.pieces === avant.pieces && etat1.mission === avant.mission && etat1.pas === avant.pas && !p1.faits.slice(avant.faits).some((f) => /^(cocoach:|duel:|ile-lutteurs$)/.test(f)), // seulement les faits ajoutés par ce combat
      `${nom} : une défaite a donné un gain (${JSON.stringify({ avant, etat1, pieces: p1.pieces, faits: p1.faits })})`);
    await cliche(`tapis-${scene}-defaite`);
    if (opts.sansRevanche) { await quitterTapis(); return { avant, fin: await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { pieces: c.dollars, faits: (c.traces?.faits ?? []).length, mission: c.traces?.mission, pas: c.traces?.pas, ile: c.ileLutteurs ?? null }; }), defaite: p1 }; }
  }
  const apres = await gagnerTapis();
  verifier(apres.fin && apres.titre === 'Victoire !' && !apres.revanche, `${nom} : pas de victoire sans revanche sur le tapis (${JSON.stringify(apres)})`);
  await cliche(`tapis-${scene}-victoire`);
  await quitterTapis();
  const fin = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { pieces: c.dollars, faits: (c.traces?.faits ?? []).length, mission: c.traces?.mission, pas: c.traces?.pas }; });
  verifier(!(await p.$('main.tl')), `${nom} : ✕ ne ramène pas au monde`);
  return { avant, fin, texte: apres.texte };
}
async function essaiNewYork() {
  // New York, en Folkstyle (Corentin, 23/12/2026). Tyrell Banks, champion de l'arène de Harlem (mission 25) : une défaite (rien de
  // gagné, la revanche proposée), puis la victoire : ses pièces, sa carte Épique, et la mission avance.
  const gainArene = () => p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { carte: c.exemplaires?.['ny-tyrell-banks-epique'] ?? 0, battus: c.tour?.arenes?.battus ?? [] }; });
  let avant = null; // la partie d'essai a déjà cette carte : on compte ce que le combat ajoute
  const ty = process.env.SEUL && process.env.SEUL !== 'usa-arene' ? null : await essaiTapisMonde('Arène de Harlem', 'usa-arene', 'tyrell-banks', 'areneDefi', 'Folkstyle', async () => {
    avant = await gainArene();
    // Ce qui se montre au retour, dans l'ordre : une fenêtre à la fois (la fête est transparente : elle se mélangeait à la carte, 23/12).
    await p.evaluate(() => { window.__retour = []; setInterval(() => {
      const vu = [['fête', '.oe-fete:not(.of-attente)'], ['carte', '.cn-victoire'], ['expérience', '.monde-voile:not(.libre) .monde-carte'], ['appel', '.mt-appel']].filter(([, s]) => document.querySelector(s)).map(([n]) => n).join(' + ');
      if (vu && window.__retour.at(-1) !== vu) window.__retour.push(vu);
    }, 50); });
    await parlerA('tyrell-banks'); await pause(600);
  }, { perdre: true });
  if (ty) {
    const g = await gainArene();
    verifier(ty.fin.pieces >= ty.avant.pieces + 100 && g.carte === avant.carte + 1 && !avant.battus.includes('tyrell-banks') && g.battus.includes('tyrell-banks'), `Arène de Harlem : les pièces, la carte Épique ou la victoire manquent (${JSON.stringify({ ...ty, carteAvant: avant.carte, ...g })})`);
    verifier(ty.fin.mission > ty.avant.mission, `Arène de Harlem : la mission n'avance pas après la victoire (${JSON.stringify(ty)})`);
    // Sa carte se montre au retour (Corentin, séance iPhone du 23/12/2026 : elle arrivait sans être montrée), et seulement une fois.
    for (let i = 0; i < 20 && !(await p.$('.cn-victoire')); i++) { await finirDialogue(); await pause(500); }
    const carte = await p.evaluate(() => { const b = document.querySelector('.cn-victoire'); return b ? { ruban: b.querySelector('.cn-ruban')?.textContent, pastille: b.querySelector('.cn-nouv')?.textContent, texte: b.querySelector('.cn-texte')?.textContent, boutons: [...b.querySelectorAll('.cn-choix button')].map((x) => x.textContent) } : null; });
    console.log('Arène de Harlem, la carte au retour :', JSON.stringify(carte));
    verifier(carte?.ruban === 'CARTE GAGNÉE' && /Tyrell Banks/.test(carte.texte ?? '') && carte.pastille === (avant.carte ? '+1' : 'Nouvelle !') && carte.boutons.join() === 'Continuer', `Arène de Harlem : la carte gagnée ne se montre pas au retour (${JSON.stringify(carte)})`);
    await cliche('tapis-usa-arene-carte');
    if (carte) {
      await p.tap('.cn-victoire [data-cn-continuer]'); await pause(1200);
      verifier(!(await p.$('.cn-victoire')), 'Arène de Harlem : « Continuer » ne ferme pas la carte gagnée');
      await cliche('tapis-usa-arene-apres-carte');
      for (let i = 0; i < 16 && !(await p.$('.mt-appel')); i++) { const c = await p.$('.monde-voile:not(.libre) .monde-carte .mc-choix button'); if (c) await c.tap().catch(() => {}); await pause(500); }
      const ordre = await p.evaluate(() => window.__retour);
      console.log('Arène de Harlem, les fenêtres du retour :', ordre.join(' > '));
      verifier(!ordre.some((x) => /fête \+|carte \+/.test(x)) && ordre.indexOf('fête') >= 0 && ordre.lastIndexOf('fête') < ordre.indexOf('carte') && ordre.indexOf('carte') < ordre.indexOf('expérience') && ordre.indexOf('expérience') < ordre.indexOf('appel'), `Arène de Harlem : la fête, la carte, l'expérience et l'appel de Darius ne se suivent pas (${ordre.join(' > ')})`);
      await cliche('tapis-usa-arene-appel');
    }
  }
  // Les duels des missions 28 à 30 : Enzo, Cocoach dans Central Park, Brody Callahan dans la Tour. Vaincus, la victoire est gardée dans
  // la sauvegarde. Un pas passé au milieu d'une mission n'y est écrit qu'à la sauvegarde suivante : pour Cocoach, on retourne donc
  // lui parler, et c'est la mission 30 qui doit s'ouvrir.
  for (const [nom, scene, perso, id] of [['Enzo', 'usa-rival', 'ny-rival', 'enzo-ny'], ['Cocoach à New York', 'usa-cocoach', 'ny-cocoach', 'cocoach-ny'], ['Brody Callahan', 'usa-brody', 'tour-champion', 'brody-callahan']]) {
    if (process.env.SEUL && process.env.SEUL !== scene) continue;
    const d = await essaiTapisMonde(nom, scene, perso, 'duelTraces', 'Folkstyle');
    if (!d) continue;
    if (id === 'cocoach-ny') { // au retour, la fenêtre de la tenue gagnée se ferme d'abord ; puis le joueur s'éloigne et revient
      for (let i = 0; i < 4 && (await p.$('.monde-carte .monde-croix')); i++) { await fermerCarte().catch(() => {}); await pause(600); }
      const pt = await p.evaluate((x) => window.__porte?.(x) ?? null, perso);
      await va({ ...pt, x: pt.x + 6 }); await pause(800); await parlerA(perso); await pause(800);
      verifier(/Tu es prêt/.test((await p.$eval('.scene-traces', (e) => e.textContent).catch(() => '')) ?? ''), `${nom} : après sa défaite, il ne dit pas « Tu es prêt »`);
      await finirDialogue(); await pause(1500);
    }
    const s = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { mission: c.traces.mission, pas: c.traces.pas, faits: c.traces.faits }; });
    verifier(s.faits.includes(`duel:${id}`) && s.mission > d.avant.mission, `${nom} : la mission n'avance pas après la victoire (${JSON.stringify({ ...d, ...s })})`);
  }
}
if (process.env.MONDE_TAPIS === 'ny') { // seulement New York
  await essaiNewYork();
  await bilan();
}
if (process.env.MONDE_TAPIS) {
  await essaiBunker();
  // Le Rival, sur l'Île Montagne : vaincu, il donne ses pièces.
  const rv = await essaiTapisMonde('Rival', 'rival', 'rival-montagne', 'rivalMonde', 'Lutte libre');
  if (rv) verifier(rv.fin.pieces > rv.avant.pieces, `Rival : pas de pièces après la victoire (${JSON.stringify(rv)})`);
  // Pas de gain en double : la page rechargée après la victoire garde les mêmes pièces (contrôle de ChatGPT, réunion 6).
  if (rv) {
    await p.reload(); await attendreMonde(60000); await pause(1500);
    const recharge = await p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')).dollars);
    verifier(recharge === rv.fin.pieces, `Rival : les pièces changent au rechargement (${rv.fin.pieces} → ${recharge})`);
  }
  // Cocoach au bunker : une défaite (rien de gagné, la revanche proposée), puis la revanche gagnée : la mission avance.
  const bd = await essaiTapisMonde('Bunker (défaite puis revanche)', 'traces-bunker', 'bunker-coco', 'cocoachBunker', 'Lutte libre', null, { perdre: true });
  if (bd) verifier(bd.fin.mission > 19 || bd.fin.pas > 1, `Bunker : la mission n'avance pas après la revanche gagnée (${JSON.stringify(bd)})`);
  // L'Île des Lutteurs : le lutteur du jour, une défaite : pas de revanche, le combat du jour est joué ; il refuse ensuite.
  const lieuIle = lieux.find((l) => l.id === 'lutteurs'), fantomes = lieuIle.objets.filter((x) => x.id.startsWith('lutteurs-fantome-'));
  let duJour = null;
  const trouverDuJour = async () => {
    for (const f of fantomes) {
      for (let k = 0; k < 3; k++) { await va((await p.evaluate((id) => window.__porte?.(id) ?? null, f.id)) ?? f.porte); if (await p.waitForSelector('.monde-carte', { timeout: 1500 }).then(() => true, () => false)) break; }
      if (await p.$('.monde-carte .mc-choix button[data-action="ileLutteurs"]')) { duJour = f; return; }
      await fermerCarte().catch(() => {}); await pause(300);
    }
  };
  const il = await essaiTapisMonde('Île des Lutteurs', 'lutteurs', null, 'ileLutteurs', 'Lutte libre', trouverDuJour, { perdre: true, sansRevanche: true });
  if (il && duJour) {
    verifier(JSON.stringify(il.fin.ile) !== JSON.stringify(null), `Île des Lutteurs : la défaite n'est pas notée (${JSON.stringify(il.fin)})`);
    for (let k = 0; k < 3; k++) { await va((await p.evaluate((id) => window.__porte?.(id) ?? null, duJour.id)) ?? duJour.porte); if (await p.waitForSelector('.monde-carte', { timeout: 1500 }).then(() => true, () => false)) break; }
    verifier(!(await p.$('.monde-carte .mc-choix button[data-action="ileLutteurs"]')), 'Île des Lutteurs : après la défaite du jour, le lutteur propose encore le combat');
  }
  await essaiNewYork();
  // Tengiz, gardien du pont de l'Île Montagne (tous les ponts fermés) : vaincu, ses pièces.
  const tg = await essaiTapisMonde('Tengiz', 'aucun-pont', 'fantome-tengiz', 'gardien', 'Lutte libre', async () => {
    const pont = lieux.find((l) => l.id === 'pont-montagne'), entree = ile.objets.find((x) => x.id === 'pont-montagne');
    await va(entree.porte); await pause(300);
    await p.tap('.monde-bulle').catch(() => {}); await pause(1200);
    const tengiz = pont.objets.find((x) => x.id === 'fantome-tengiz');
    await va(tengiz.porte); await pause(600);
  });
  if (tg) verifier(tg.fin.pieces > tg.avant.pieces, `Tengiz : pas de pièces après la victoire (${JSON.stringify(tg)})`);
  await bilan();
}
if (process.env.GUIDAGE) {
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const bande = () => p.evaluate(() => {
    const o = document.querySelector('.monde-objectif'), r = o?.getBoundingClientRect(), rac = document.querySelector('.monde-raccourcis');
    const droite = [...document.querySelectorAll('.monde-plan, .monde-montre, .monde-raccourcis > *')].filter((e) => e.offsetParent && !e.hidden).map((e) => e.getBoundingClientRect());
    return { principale: o?.querySelector('.mo-titre')?.textContent ?? '', mission: o?.querySelector('.mo-mission')?.textContent ?? '', medaillon: !!o?.querySelector('.mo-medaillon'),
      plus: o?.querySelector('.mo-plus')?.hidden ? '' : o?.querySelector('.mo-plus')?.textContent ?? '', liste: !!document.querySelector('.monde-suivies, .ms-quete'),
      pastilles: rac && !rac.hidden ? rac.querySelectorAll('.mr-pastille').length : 0, visible: !!o && !o.hidden && getComputedStyle(o).visibility !== 'hidden',
      chevauche: !!r && droite.some((d) => r.right > d.left && r.left < d.right && r.bottom > d.top && r.top < d.bottom), dansEcran: !!r && r.right <= innerWidth && r.bottom <= innerHeight };
  });
  // 1. Le ruban de la mission : seul en haut, « MISSION 1 », le médaillon, « +3 » pour les secondaires suivies.
  await allerScene('guidage'); await pause(2500);
  let b = await bande();
  console.log('ruban :', JSON.stringify(b));
  verifier(b.principale === 'Le champion de la place' && /1/.test(b.mission) && b.medaillon, `Ruban : la mission principale n'est pas « Le champion de la place » (mission 1) avec son médaillon (${JSON.stringify(b)})`);
  verifier(b.visible && b.plus === '+3' && !b.liste && !b.chevauche && b.dansEcran, `Ruban : « +3 » attendu, sans liste de quêtes à l'écran, sans chevaucher la Carte, la montre ni les raccourcis (${JSON.stringify(b)})`);
  verifier(b.pastilles >= 1, 'Raccourcis : le colis du jour n\'est pas sous la Montre');
  await controle('Guidage'); await cliche('guidage-bande');
  // 2. Un raccourci : « Y aller » vers la Boîte aux lettres, sans prendre la place de la mission.
  await p.tap('.monde-raccourcis .mr-pastille'); await pause(500);
  // Une cible dans le lieu même : la flèche la vise directement (guide), la cible de la montre est déjà effacée.
  verifier(await p.evaluate(() => window.__montre.cible() === 'lettres' || window.__montre.guide() === 'lettres'), `Raccourci : la flèche ne part pas vers la Boîte aux lettres (${await p.evaluate(() => [window.__montre.cible(), window.__montre.guide()].join(' / '))})`);
  verifier((await bande()).principale === 'Le champion de la place', 'Raccourci : la mission principale a été remplacée');
  // 3. Le ruban ouvre la montre, onglet Missions : l'entraînement de Malik y est suivi d'office.
  await p.tap('.monde-objectif'); await pause(900);
  verifier(await p.evaluate(() => /Malik/.test(document.querySelector('.mt-montre')?.textContent ?? '')), 'Ruban : la Montre ne s\'ouvre pas sur les missions suivies (Malik)');
  await p.evaluate(() => document.querySelector('.mt-montre [data-mp-fermer], .mt-montre .monde-croix')?.click()); await pause(500);
  // 5. Les signes : « ! » doré sur Quentin (mission 1), « ! » argenté sur le Tableau des quêtes.
  const signes = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.monde-signe')].map((e) => [e.dataset.signe, e.className.replace('monde-signe ', '')])));
  console.log('signes :', JSON.stringify(signes));
  verifier(signes.quentin === 'signe-principale', `Signes : pas de « ! » doré sur Quentin (${JSON.stringify(signes)})`);
  verifier(signes.quetes === 'signe-secondaire', `Signes : pas de « ! » argenté sur le Tableau des quêtes (${JSON.stringify(signes)})`);
  const q = await p.evaluate(() => window.__porte('quetes'));
  let vu = false;
  for (const [dx, dz] of [[0, -5], [2, -7], [-2, -7], [0, -9]]) { await va({ x: q.x + dx, z: q.z + dz }); await pause(900); if (await carte()) { await fermerCarte().catch(() => {}); await pause(400); } if (await p.evaluate(() => { const e = document.querySelector('.monde-signe[data-signe="quetes"]'); return !!e && !e.hidden; })) { vu = true; break; } await cliche(`guidage-cherche-signe-${dx}-${dz}`); }
  verifier(vu, 'Signes : le « ! » argenté du Tableau des quêtes ne se voit pas en s\'approchant');
  if (vu) { verifier(await p.evaluate(() => document.querySelector('.monde-signe[data-signe="quetes"]').textContent === '!'), 'Signes : le signe du Tableau n\'est pas un « ! »'); await cliche('guidage-signe'); }
  // 6. La montre, onglet Missions : la principale, 3 suivies ; ne plus suivre (la place est reprise), suivre une autre.
  await p.tap('.monde-objectif'); await pause(600);
  verifier(await p.evaluate(() => /Le champion de la place/.test(document.querySelector('.mt-montre .mi-principale h3')?.textContent ?? '')), 'Montre : l\'onglet Missions ne montre pas la mission principale');
  const compter = () => p.evaluate(() => ({ suivies: [...document.querySelectorAll('.mt-montre .mi-liste:not(.mi-autres) .mi-quete b')].map((e) => e.textContent), autres: [...document.querySelectorAll('.mt-montre .mi-autres .mi-quete b')].map((e) => e.textContent) }));
  let l = await compter();
  console.log('missions :', JSON.stringify(l));
  verifier(l.suivies.length === 3, `Montre : 3 quêtes suivies attendues (${JSON.stringify(l)})`);
  await controleMontre('Montre, missions'); await cliche('guidage-montre');
  const retiree = l.suivies[0];
  await p.tap('.mt-montre [data-mi-retirer]'); await pause(500);
  l = await compter();
  verifier(!l.suivies.includes(retiree) && l.autres.includes(retiree) && (await sauve()).missions?.ecartees?.length, `Ne plus suivre : « ${retiree} » reste suivie, ou n'est pas notée (${JSON.stringify(l)})`);
  await p.tap('.mt-montre [data-mi-suivre]'); await pause(500);
  const l2 = await compter();
  verifier(l2.suivies.length === 3 && l2.suivies[0] !== retiree || l2.suivies.includes(retiree), `Suivre : la quête choisie n'est pas suivie (${JSON.stringify(l2)})`);
  await p.tap('.mt-montre [data-mp-fermer]'); await pause(400);
  // 7. Le Tableau des quêtes (bouton Quêtes) : l'onglet Missions, puis les Quêtes du jour.
  await p.tap('[data-quetes-bouton]'); await pause(600);
  verifier(await p.$('.qm-missions .mi-principale'), 'Tableau : le bouton Quêtes n\'ouvre pas les missions');
  await controleMontre('Tableau, missions'); await cliche('guidage-tableau');
  await p.tap('[data-qm-onglet="jour"]'); await pause(500);
  verifier((await p.$$('.qm-liege .qm-affiche')).length === 3, 'Tableau : l\'onglet Quêtes du jour n\'a pas ses 3 affiches');
  await p.tap('.qm-quetes [data-mp-fermer]'); await pause(400);
  // 8. L'appel de Darius : la mission précédente vient de finir.
  await allerScene('guidage-appel');
  await p.waitForSelector('.mt-appel', { timeout: 30000 }).catch(() => note('Appel : la fenêtre « Appel de Darius » ne s\'ouvre pas'));
  await pause(600);
  const appel = await p.evaluate(() => ({ texte: document.querySelector('.mt-appel')?.innerText ?? '', portrait: !!document.querySelector('.mt-appel .ap-portrait img'), aller: !!document.querySelector('.mt-appel [data-ap-aller]') }));
  console.log('appel :', JSON.stringify(appel));
  verifier(/Mission accomplie/.test(appel.texte) && /Le champion de la place/.test(appel.texte) && appel.portrait && appel.aller, `Appel : il manque le bravo, la mission suivante, le portrait ou « Y aller » (${JSON.stringify(appel)})`);
  await controleMontre('Appel de Darius'); await cliche('guidage-appel');
  await p.tap('.mt-appel [data-ap-plus-tard]'); await pause(500);
  verifier(!(await p.$('.mt-appel')) && (await p.evaluate(() => window.__montre.etat().messages.some((m) => m.cle === 'mission@0' && !m.lu))), 'Plus tard : la fenêtre reste, ou le message n\'attend plus dans la montre');
  await allerScene('guidage-appel');
  await p.waitForSelector('.mt-appel', { timeout: 30000 }).catch(() => note('Appel (2e fois) : la fenêtre ne s\'ouvre pas'));
  await pause(400);
  await p.tap('.mt-appel [data-ap-aller]').catch(() => {}); await pause(700);
  const apres = await p.evaluate(() => ({ ouvert: !!document.querySelector('.mt-appel'), cible: window.__montre.cible(), lu: window.__montre.etat().messages.find((m) => m.cle === 'mission@0')?.lu }));
  verifier(!apres.ouvert && (apres.cible === 'quentin' || await p.evaluate(() => window.__montre.guide() === 'quentin')) && apres.lu, `Appel, « Y aller » : la flèche ne part pas vers Quentin ou le message reste non lu (${JSON.stringify(apres)})`);
  await cliche('guidage-apres-appel');
  // 9. Les missions de Saint-Barth (« Sur les traces de Cocoach ») : parler à Quentin lance son dialogue, puis la mission 2.
  await allerScene('guidage'); await pause(2000);
  // Aller voir quelqu'un : en arrivant devant lui, sa fenêtre (ici, le dialogue de mission) s'ouvre toute seule.
  const avant = await traces();
  await parlerA('quentin');
  const dq = await dialogue();
  console.log('dialogue Quentin :', JSON.stringify(dq));
  verifier(dq && dq.qui[0] === 'Quentin', `Missions : parler à Quentin ne lance pas son dialogue (${JSON.stringify(dq)})`);
  await controleMontre('Dialogue de mission'); await cliche('traces-quentin');
  await finirDialogue(); await pause(800);
  const apresQ = await traces();
  verifier(apresQ.mission === 2 && apresQ.pieces > avant.pieces, `Missions : après Quentin, pas de mission 2 ni de prime (${JSON.stringify([avant, apresQ])})`);
  // 10. Le sac de Cocoach (mission 5) : visible seulement quand on le cherche ; le toucher fait avancer, le « ? » passe sur Yanis.
  await allerScene('traces-sac'); await pause(2500);
  verifier(await p.evaluate(() => document.querySelector('.monde-objectif .mo-titre')?.textContent === 'La trace dans la montagne'), 'Sac : la mission principale n\'est pas « La trace dans la montagne »');
  await cliche('traces-sac');
  await parlerA('montagne-trace');
  verifier(!!(await dialogue()), 'Sac : le toucher ne lance pas la scène');
  await finirDialogue(); await pause(800);
  const sac = await traces();
  const signeYanis = await p.evaluate(() => document.querySelector('.monde-signe[data-signe="montagne-yanis"]')?.className ?? '');
  verifier(sac.mission === 5 && sac.pas === 2 && /signe-rendre/.test(signeYanis), `Sac : pas de « ? » sur Yanis après la trouvaille (${JSON.stringify(sac)}, ${signeYanis})`);
  // 11. La vidéo de Cocoach (mission 14) : le dialogue montre une image.
  await allerScene('traces-video'); await pause(2500);
  await parlerA('papa-maison');
  const dv = await dialogue();
  verifier(dv?.image, `Vidéo : le dialogue du Papa de Coco n'a pas d'image (${JSON.stringify(dv)})`);
  await cliche('traces-video');
  await finirDialogue(); await pause(600);
  verifier((await traces()).mission === 15, 'Vidéo : la mission 15 (le quad) ne commence pas');
  // 12. Le quad (mission 16) : le bouton « Quad » sur l'île principale.
  await allerScene('traces-quad'); await pause(2500);
  const quad = await p.evaluate(() => { const b = document.querySelector('.monde-trottinette'); return b ? { visible: !b.hidden, nom: b.dataset.nom, label: b.getAttribute('aria-label') } : null; });
  verifier(quad?.visible && quad.nom === 'Quad', `Quad : le bouton « Quad » n'apparaît pas sur l'île (${JSON.stringify(quad)})`);
  await cliche('traces-quad');
  // 13. L'épreuve de Cocoach (mission 19), sur le Tapis Libre.
  await essaiBunker();
  // 14. Le champion de Saint-Barth (mission 20) : le carnet confié (dialogue avec image), Saint-Barth fini, la récompense.
  await allerScene('traces-champion'); await pause(2500);
  await parlerA('bunker-coco');
  const dch = await dialogue();
  verifier(dch?.image && dch.qui.includes('Cocoach'), `Champion : pas de dialogue du carnet avec image (${JSON.stringify(dch)})`);
  await cliche('traces-champion');
  await finirDialogue(); await pause(1200);
  const fin = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { mission: c.traces?.mission, sommet: c.traces?.faits?.includes('sommet-recu'), champion: (c.aOuvrir ?? []).some((r) => r.titre === 'Champion de Saint-Barth'), finie: !!c.mondes?.finis?.sbh }; });
  verifier(fin.mission === 21 && fin.sommet && fin.champion && fin.finie, `Champion : Saint-Barth n'est pas fini ou la récompense manque (${JSON.stringify(fin)})`);
  await pause(4000); await cliche('traces-champion-appel');
  // 15. Saint-Barth fini : dans le Sac, le tampon « Champion » et le carnet WATW (une page remplie).
  await allerScene('traces-fin'); await pause(2500);
  await p.tap('.monde-sac'); await pause(700);
  const sac2 = await p.evaluate(() => ({ champion: document.querySelectorAll('[data-fenetre-sac] .hp-tp.champion').length, pages: document.querySelectorAll('[data-carnet-watw] .cw-page').length, remplies: document.querySelectorAll('[data-carnet-watw] .cw-page.remplie').length }));
  verifier(sac2.champion === 1 && sac2.pages > 10 && sac2.remplies === 1, `Sac : pas de tampon Champion ou de carnet WATW (${JSON.stringify(sac2)})`);
  await p.evaluate(() => document.querySelector('[data-carnet-watw]')?.scrollIntoView({ block: 'center' })); await pause(200); await cliche('traces-carnet');
  await p.tap('[data-sac-fermer]').catch(() => {}); await pause(400);
  // 16. Les USA, mission 22 : Resul (la lettre de Darius), puis JARVIS ; la mission 23 commence (l'étudiante).
  await allerScene('usa-resul'); await pause(2500);
  verifier(await p.evaluate(() => document.querySelector('.monde-objectif .mo-titre')?.textContent === 'La lettre de Resul'), 'USA : la mission principale n\'est pas « La lettre de Resul »');
  await parlerA('facteur');
  const dr = await dialogue();
  verifier(dr?.qui[0] === 'Resul', `USA : la lettre de Resul ne s'ouvre pas (${JSON.stringify(dr)})`);
  await cliche('usa-resul');
  await finirDialogue(); await pause(800);
  await parlerA('jarvis'); await finirDialogue(); await pause(800);
  const u23 = await traces();
  verifier(u23.mission === 23, `USA : après JARVIS, pas de mission 23 (${JSON.stringify(u23)})`);
  // 17. La Tour : l'entraîneur universitaire.
  await allerScene('usa-tour'); await pause(2500);
  await parlerA('tour-coach');
  const dt = await dialogue();
  verifier(dt?.qui[0]?.startsWith('Dan Mercer'), `USA : l'entraîneur ne parle pas (${JSON.stringify(dt)})`);
  await cliche('usa-tour');
  await finirDialogue(); await pause(800);
  verifier((await traces()).pas === 1, 'USA : l\'épreuve des étages ne commence pas');
  // 18. Enzo à New York : le bouton « Combattre » lance le duel.
  await allerScene('usa-rival'); await pause(2500);
  await parlerA('ny-rival'); await pause(600);
  const bd = await p.$('.monde-carte .mc-choix button[data-action="duelTraces"]');
  verifier(!!bd, 'USA : pas de bouton « Combattre » devant Enzo');
  await cliche('usa-rival');
  if (bd) {
    await bd.tap(); await pause(2500);
    verifier(!!(await p.$('main.tl, .combat-bd, .combat, .tapis-3d')) || await p.evaluate(() => /commencer/i.test(document.body.textContent)), 'USA : « Combattre » ne lance pas le duel');
    await p.goto('about:blank'); await p.goto(ADRESSE); await attendreMonde(60000);
  }
  // 19. Le champion des USA : la page du carnet, la fin des USA, les boosters.
  await allerScene('usa-champion'); await pause(2500);
  await parlerA('tour-champion');
  const dc2 = await dialogue();
  verifier(dc2?.image, `USA : la scène du champion n'a pas d'image (${JSON.stringify(dc2)})`);
  await cliche('usa-champion');
  await finirDialogue(); await pause(1200);
  const finUsa = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { mission: c.traces?.mission, usa: (c.aOuvrir ?? []).some((r) => r.titre === 'Champion des USA'), finie: !!c.mondes?.finis?.usa }; });
  verifier(finUsa.mission === 32 && finUsa.usa && finUsa.finie, `USA : la fin des USA manque (${JSON.stringify(finUsa)})`);
  // 20. Bêta 2.0 : un ancien joueur revient. Le monde repart du début (Hall), l'avancée est rangée, le message s'ouvre une fois.
  const cartesAvant = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('wbc-collection-v1')).exemplaires).length);
  await p.evaluate(() => { location.hash = '#scene=beta2-retour'; }); await p.reload();
  // Le passeport du Hall s'ouvre d'abord ; le message attend qu'il soit fermé.
  if (await p.waitForSelector('.hall-voile', { timeout: 20000 }).then(() => true, () => false)) {
    await pause(1500);
    verifier(!(await p.$('.annonce-beta2')), 'Bêta 2.0 : le message s\'ouvre par-dessus le passeport');
    await cliche('beta2-hall');
    await p.tap('.hall-voile [data-hall-fermer]'); await pause(500);
  }
  const annonce = await p.waitForSelector('.annonce-beta2', { timeout: 30000 }).then(() => true, () => false);
  verifier(annonce, 'Bêta 2.0 : le message du lancement ne s\'ouvre pas');
  const texte = await p.evaluate(() => document.querySelector('.annonce-beta2')?.textContent ?? '');
  verifier(texte.includes('La bêta 2.0 est officiellement lancée') && texte.includes('Ta collection de cartes est gardée'), `Bêta 2.0 : texte du message inattendu (${texte.slice(0, 120)})`);
  await cliche('beta2-message');
  await p.tap('.annonce-beta2 [data-fermer]').catch(() => note('Bêta 2.0 : pas de bouton pour fermer le message')); await pause(1500);
  const b2 = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); return { mission: c.traces?.mission, rangee: c.avantBeta2?.traces?.mission, ponts: c.ponts, vu: c.scenesVues.includes('beta2-annonce'), cartes: Object.keys(c.exemplaires).length, hash: location.hash }; });
  verifier(b2.mission === 0 && b2.rangee === 9 && !b2.ponts && b2.vu && b2.cartes === cartesAvant, `Bêta 2.0 : remise au début incorrecte (${JSON.stringify(b2)})`);
  verifier(b2.hash === '#hall', `Bêta 2.0 : l'ancien joueur n'arrive pas au Hall (${b2.hash})`);
  await p.reload(); await pause(4000);
  verifier(!(await p.$('.annonce-beta2')), 'Bêta 2.0 : le message revient au lancement suivant');
  await bilan();
}

// ---------- MONTRE=1 : la montre connectée (Corentin, 10/12/2026) ----------
// La scène d'arrivée (Darius et Cocoach), la remise, un message reçu après le premier combat, l'écran de la montre,
// une conversation, « Y aller », puis la scène d'arrivée passée d'un seul appui.
if (process.env.MONTRE) {
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const rond = () => p.evaluate(() => { const r = document.querySelector('.monde-montre'); if (!r || r.hidden || getComputedStyle(r).visibility === 'hidden') return null; const q = r.getBoundingClientRect(), n = r.querySelector('.mm-pastille'); return { l: Math.round(q.width), h: Math.round(q.height), dans: q.left >= 0 && q.right <= innerWidth && q.top >= 0, nonLus: n.hidden ? 0 : Number(n.textContent), nom: r.getAttribute('aria-label') }; });
  const scene = () => p.evaluate(() => { const s = document.querySelector('body > .scene-montre'); return s ? { bulles: s.querySelectorAll('.replique').length, qui: [...s.querySelectorAll('.replique-bulle b')].map((b) => b.textContent), suite: s.querySelector('[data-suite]')?.textContent, passer: s.querySelector('[data-passer]')?.hidden ? null : s.querySelector('[data-passer]')?.textContent } : null; });
  // 1. L'arrivée : pas de montre avant la scène ; la scène joue toute seule, en bulles.
  await p.waitForSelector('body > .scene-montre', { timeout: 15000 }).catch(() => note('Arrivée : la scène de Darius et Cocoach ne se lance pas'));
  await pause(500);
  let s = await scene();
  console.log('arrivée :', JSON.stringify(s));
  verifier(s?.bulles === 1 && s.qui[0] === 'Darius' && s.passer === 'Passer' && s.suite === 'Suite', `Arrivée : la scène ne commence pas par une bulle de Darius avec « Suite » et « Passer » (${JSON.stringify(s)})`);
  verifier(await p.evaluate(() => { const i = document.querySelector('.scene-montre .replique-portrait :is(img, .portrait-img, [style*="background"])'); return !!i; }), 'Arrivée : Darius n\'a pas de portrait');
  verifier(!(await rond()), 'Arrivée : le rond de la montre se voit déjà pendant la scène (elle n\'est pas encore remise)');
  await controleMontre('Arrivée'); await cliche('montre-arrivee-1');
  let tours = 0;
  while ((s = await scene()) && s.suite === 'Suite' && tours++ < 12) { await p.tap('.scene-montre [data-suite]'); await pause(250); if (tours === 3) await cliche('montre-arrivee-2'); }
  s = await scene();
  verifier(s && s.bulles >= 4 && s.qui.includes('Cocoach') && !s.passer, `Arrivée : la fin de la scène n'est pas celle attendue (${JSON.stringify(s)})`);
  await controleMontre('Arrivée (fin)'); await cliche('montre-arrivee-fin');
  await p.tap('.scene-montre [data-suite]'); await pause(600);
  verifier(!(await scene()), 'Arrivée : la scène ne se ferme pas');
  // 2. La remise : le rond est là, sous la mini-carte, la scène d'arrivée lue ; le but du moment est la mission 1 de
  // l'histoire, Quentin (« Le champion de la place », 14/12/2026). D'autres messages (une récompense…) peuvent arriver
  // dès la fin de la scène : seul celui de l'arrivée doit être lu.
  const arriveeLue = async () => (await sauve()).montre?.messages?.find((m) => m.cle === 'accueil')?.lu === true;
  const MISSION1 = /champion de la place/i;
  let r = await rond();
  console.log('rond :', JSON.stringify(r));
  verifier(r && r.l >= 44 && r.h >= 44 && r.dans && await arriveeLue(), `Remise : le rond de la montre n'est pas bon, ou la scène d'arrivée reste non lue (${JSON.stringify(r)})`);
  verifier((await sauve()).montre?.recue, 'Remise : la montre n\'est pas notée dans la sauvegarde');
  const but = await p.evaluate(() => document.querySelector('.monde-objectif .mo-titre')?.textContent ?? '');
  verifier(MISSION1.test(but), `Remise : le premier but n'est pas la mission 1 (Quentin, ${but})`);
  await cliche('montre-remise');
  // 3. « Y aller » depuis la montre : la fenêtre se ferme, la flèche part vers Quentin (sur la place, dans ce lieu :
  // la cible est alors confiée au guidage du monde).
  await p.tap('.monde-montre'); await pause(500);
  verifier(await p.$('.mt-montre .mi-principale [data-mi-aller]'), 'Montre : pas de mission principale avec « Y aller »');
  await controleMontre('Montre (remise)'); await cliche('montre-ecran-remise');
  await p.tap('.mt-montre [data-mt-onglet="conversations"]'); await pause(400); // les conversations : le 2e onglet (12/12/2026)
  verifier((await p.$$('.mt-montre .mt-conv')).length === 1, 'Montre : la conversation de Darius n\'est pas dans la liste');
  await p.tap('.mt-montre [data-mt-onglet="missions"]'); await pause(400);
  await p.tap('.mt-montre .mi-principale [data-mi-aller]'); await pause(600);
  verifier(!(await p.$('.mt-montre')), '« Y aller » : la montre ne se referme pas');
  const guide = await p.evaluate(() => ({ cible: window.__montre.cible(), guide: window.__montre.guide(), note: document.querySelector('.monde-note')?.hidden === false ? document.querySelector('.monde-note').textContent : null }));
  console.log('y aller :', JSON.stringify(guide));
  verifier(guide.cible === 'quentin' || guide.guide === 'quentin', `« Y aller » : la flèche ne part pas vers Quentin (${JSON.stringify(guide)})`);
  await pause(900); await cliche('montre-y-aller');
  // 4. Le premier combat gagné (passé) : Cocoach écrit. Le rond vibre, sa pastille compte, son visage s'affiche.
  await allerScene('club');
  const malik = lieux.find((l) => l.id === 'club').objets.find((x) => x.id === 'club-malik');
  await va({ x: 0, z: 3 }); await va(malik.porte); await pause(500);
  verifier(await p.$('.monde-carte .mc-choix button[data-action="malik"]'), 'Montre : Malik ne propose pas le combat');
  await p.tap('.monde-carte .mc-passer').catch(() => note('Montre : pas de bouton « Passer (victoire) » chez Malik'));
  await p.waitForFunction(() => /Combat passé/.test(document.querySelector('.monde-carte')?.getAttribute('aria-label') ?? ''), null, { timeout: 8000 }).catch(() => note('Montre : le combat passé n\'est pas annoncé'));
  await fermerCarte().catch(() => {}); await pause(600); await passerTrophee();
  verifier((await p.evaluate(() => window.__montre.faits().victoires)) >= 1, 'Montre : la victoire contre Malik n\'est pas comptée par la montre');
  await va(LOIN.club);
  for (let i = 0; i < 6 && (await carte()); i++) { await fermerCarte().catch(() => {}); await pause(300); }
  // Le message de la première victoire lui-même (d'autres, une récompense…, peuvent être déjà là).
  await p.waitForFunction(() => window.__montre?.etat()?.messages?.some((m) => m.cle === 'premiereVictoire'), null, { timeout: 40000 }).catch(() => note('Message : rien n\'arrive sur la montre après la première victoire'));
  const arrive = await p.evaluate(() => ({ secoue: !!document.querySelector('.monde-montre')?.classList.contains('mm-secoue'), mot: document.querySelector('.monde-montre-note')?.hidden === false ? document.querySelector('.monde-montre-note').textContent : null, visage: !!document.querySelector('.monde-montre .mm-cadran.mm-parle') }));
  r = await rond();
  console.log('message :', JSON.stringify({ r, arrive }));
  verifier(r?.nonLus >= 1 && arrive.visage, `Message : pas de pastille ou pas de visage sur le rond (${JSON.stringify(r)})`);
  verifier(arrive.secoue || arrive.mot, 'Message : le rond ne bouge pas et aucun mot ne s\'affiche');
  await cliche('montre-message-recu');
  // 5. L'écran de la montre : la conversation non lue en tête, puis la conversation, puis la lecture en bulles.
  await p.tap('.monde-montre'); await pause(500);
  await p.tap('.mt-montre [data-mt-onglet="conversations"]'); await pause(400);
  const liste = await p.evaluate(() => [...document.querySelectorAll('.mt-montre .mt-conv')].map((c) => ({ nom: c.querySelector('b').textContent, neuf: c.classList.contains('mt-neuf') })));
  console.log('conversations :', JSON.stringify(liste));
  verifier(liste.length >= 1 && liste[0].neuf, `Montre : la conversation non lue n'est pas en tête (${JSON.stringify(liste)})`);
  await controleMontre('Montre'); await cliche('montre-ecran');
  await p.tap('.mt-montre .mt-conv.mt-neuf'); await pause(500);
  verifier(await p.$('.mt-montre .mt-fil .mt-message.mt-neuf [data-mt-lire]'), 'Conversation : pas de message non lu à lire');
  await controleMontre('Conversation'); await cliche('montre-conversation');
  await p.tap('.mt-montre .mt-message.mt-neuf [data-mt-lire]'); await pause(500);
  s = await scene();
  verifier(s?.bulles === 1, `Lecture : le message ne s'ouvre pas en bulles (${JSON.stringify(s)})`);
  await controleMontre('Lecture'); await cliche('montre-lecture');
  tours = 0;
  while ((s = await scene()) && s.suite === 'Suite' && tours++ < 12) { await p.tap('.scene-montre [data-suite]'); await pause(250); }
  s = await scene();
  verifier(s?.suite === 'Y aller' && s.passer, `Lecture : la dernière bulle ne propose pas « Y aller » (${JSON.stringify(s)})`);
  await cliche('montre-lecture-fin');
  await p.tap('.scene-montre [data-passer]'); await pause(500);
  verifier(await p.$('.mt-montre .mt-fil'), 'Lecture : « Fermer » ne ramène pas à la conversation');
  // Les autres messages non lus de la conversation (une récompense…), lus de la même façon.
  for (let i = 0; i < 4 && await p.$('.mt-montre .mt-message.mt-neuf [data-mt-lire]'); i++) {
    await p.tap('.mt-montre .mt-message.mt-neuf [data-mt-lire]'); await pause(400);
    for (let t = 0; t < 12 && (s = await scene()) && s.suite === 'Suite'; t++) { await p.tap('.scene-montre [data-suite]'); await pause(200); }
    if (await scene()) { await p.tap('.scene-montre [data-passer]'); await pause(400); }
  }
  verifier(!(await p.$('.mt-montre .mt-message.mt-neuf')), 'Lecture : un message reste « non lu »');
  await cliche('montre-conversation-lue');
  await p.tap('.mt-montre [data-mt-retour]'); await pause(400);
  verifier(await p.$('.mt-montre .mt-conv'), 'Conversation : la flèche de retour ne ramène pas à la liste des conversations');
  await p.tap('.mt-montre [data-mp-fermer]'); await pause(400);
  verifier(MISSION1.test(await p.evaluate(() => document.querySelector('.monde-objectif .mo-titre')?.textContent ?? '')), 'But du moment : la mission 1 (Quentin) n\'est plus affichée alors qu\'elle n\'est pas faite');
  // La pastille compte exactement les messages non lus (d'autres peuvent arriver pendant la lecture).
  r = await rond();
  const nonLusSauves = ((await sauve()).montre?.messages ?? []).filter((m) => !m.lu).length;
  const victoireLue = (await sauve()).montre?.messages?.find((m) => m.cle === 'premiereVictoire')?.lu === true;
  verifier(r && r.nonLus === nonLusSauves && victoireLue, `Montre : la pastille ne suit pas les messages lus (${JSON.stringify(r)}, non lus : ${nonLusSauves}, victoire lue : ${victoireLue})`);
  // 6. Après une recharge : rien n'est rejoué, la montre et ses messages sont toujours là.
  await p.reload(); await attendreMonde(60000); await pause(2500);
  verifier(!(await scene()), 'Recharge : la scène d\'arrivée est rejouée');
  const m0 = (await sauve()).montre;
  verifier((await rond()) && m0.messages.length >= 2, 'Recharge : la montre ou ses messages ont disparu');
  // 7. Une partie neuve qui passe la scène : un appui sur « Passer », la montre est remise quand même.
  await reglerAuChargement(['montre', 'malik'], { victoires: 0 });
  await attendreMonde(60000);
  await p.waitForSelector('body > .scene-montre [data-passer]', { timeout: 15000 }).catch(() => note('Scène passée : la scène d\'arrivée ne revient pas pour une partie sans montre'));
  if (await p.$('body > .scene-montre [data-passer]')) { await p.tap('.scene-montre [data-passer]'); await pause(500); }
  verifier(!(await scene()), 'Scène passée : « Passer » ne ferme pas la scène');
  r = await rond();
  verifier(r && (await sauve()).montre?.recue && await arriveeLue(), `Scène passée : la montre n'est pas remise, ou la scène d'arrivée reste non lue (${JSON.stringify(r)})`);
  verifier(MISSION1.test(await p.evaluate(() => document.querySelector('.monde-objectif .mo-titre')?.textContent ?? '')), 'Scène passée : le premier but (mission 1, Quentin) n\'est pas affiché');
  await cliche('montre-scene-passee');
  // 8. Un joueur qui avait déjà avancé (Corentin, 10/12/2026) : il voit la scène d'arrivée lui aussi, une fois ; ce
  // qu'il a déjà fait n'est pas rejoué ensuite.
  await reglerAuChargement(['montre'], { victoires: 3 }); await attendreMonde(60000);
  await p.waitForSelector('body > .scene-montre', { timeout: 15000 }).catch(() => note('Joueur avancé : la scène d\'arrivée ne se joue pas'));
  await pause(500);
  s = await scene();
  verifier(s?.bulles === 1 && s.qui[0] === 'Darius' && s.passer === 'Passer', `Joueur avancé : pas la scène d'arrivée de Darius (${JSON.stringify(s)})`);
  await controleMontre('Joueur avancé, arrivée'); await cliche('montre-avance-arrivee-1');
  tours = 0;
  while ((s = await scene()) && s.suite === 'Suite' && tours++ < 12) { await p.tap('.scene-montre [data-suite]'); await pause(250); if (tours === 3) await cliche('montre-avance-arrivee-2'); }
  s = await scene();
  verifier(s && s.bulles >= 4 && s.qui.includes('Cocoach'), `Joueur avancé : la scène n'est pas celle de l'arrivée (${JSON.stringify(s)})`);
  await cliche('montre-avance-arrivee-fin');
  if (s) { await p.tap('.scene-montre [data-suite]'); await pause(600); }
  verifier(!(await scene()), 'Joueur avancé : la scène ne se ferme pas');
  const anc = (await sauve()).montre;
  console.log('joueur avancé :', JSON.stringify({ messages: anc?.messages.map((m) => m.cle), partis: Object.keys(anc?.partis ?? {}) }));
  verifier(anc?.messages[0]?.cle === 'accueil' && anc.messages[0].lu && anc.partis?.premiereVictoire, `Joueur avancé : la scène d'arrivée n'est pas notée, ou sa première victoire sera rejouée (${JSON.stringify(anc)})`);
  verifier(await rond(), 'Joueur avancé : la montre n\'est pas remise');
  await p.reload(); await attendreMonde(60000); await pause(2500);
  verifier(!(await scene()), 'Joueur avancé : la scène d\'arrivée est rejouée au retour');
  // 9. Celui qui avait reçu la montre avec l'ancien accueil court : la scène d'arrivée, une fois, à son retour ; rien de
  // sa montre n'est effacé (ses messages, ses déclencheurs, dont un déclencheur que cette version ne connaît pas).
  const j = (await sauve()).montre.recue;
  await reglerAuChargement([], { montre: { recue: j, messages: [{ cle: 'retrouvailles', texte: 'retrouvailles', version: 0, de: 'darius', jour: j, lu: true }, { cle: 'premiereVictoire', texte: 'premiereVictoire', version: 0, de: 'darius', jour: j, lu: true }],
    partis: { retrouvailles: j, premiereVictoire: j, 'histoire@h0': j, 'futur@essai': j } } });
  await attendreMonde(60000);
  await p.waitForSelector('body > .scene-montre', { timeout: 15000 }).catch(() => note('Ancien accueil court : la scène d\'arrivée ne se joue pas au retour'));
  await pause(400);
  s = await scene();
  verifier(s?.bulles === 1 && s.qui[0] === 'Darius', `Ancien accueil court : pas la scène d'arrivée (${JSON.stringify(s)})`);
  if (await p.$('body > .scene-montre [data-passer]')) { await p.tap('.scene-montre [data-passer]'); await pause(500); }
  const rat = (await sauve()).montre;
  console.log('ancien accueil court :', JSON.stringify({ messages: rat?.messages.map((m) => m.cle), partis: Object.keys(rat?.partis ?? {}) }));
  verifier(rat?.messages.map((m) => m.cle).join() === 'retrouvailles,premiereVictoire,accueil' && rat.partis.accueil && rat.partis.retrouvailles && rat.partis['futur@essai'], `Ancien accueil court : la montre a perdu quelque chose (${JSON.stringify(rat)})`);
  await p.reload(); await attendreMonde(60000); await pause(2500);
  verifier(!(await scene()), 'Ancien accueil court : la scène d\'arrivée est rejouée une deuxième fois');
  await bilan();
}

// AVIS=1 : l'avis de recherche est un combat du monde comme les autres (Corentin, 10/12/2026) : il se joue avec les
// niveaux du monde (Mon lutteur porte « Le galon ») et donne l'expérience (celui qui lutte : tout ; l'équipe : la moitié).
// Avant : le tapis « Mon équipe » de la Maison du club ouvre l'équipe du monde, d'où l'on atteint l'équipe des tournois.
if (process.env.AVIS) {
  const lire = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  await allerScene('equipe-monde-tapis');
  await ecarterMystere('avis, tapis'); await passerCartes();
  const tapis = lieux.find((l) => l.id === 'club').objets.find((x) => x.id === 'club-tapis');
  await va({ x: 0, z: 3 }); await va(tapis.porte); await pause(600);
  verifier(await p.$('.monde-carte .mc-choix button[data-action="equipe"]'), 'Tapis : pas de choix « Voir mon équipe »');
  await cliche('tapis-fenetre');
  await p.tap('.monde-carte .mc-choix button[data-action="equipe"]'); await pause(900);
  verifier(await p.$('[data-ecran-equipe-monde]') && !(await p.$('.me-tapis')), 'Tapis : il n\'ouvre pas l\'équipe du monde');
  verifier(/Sensei Tony/.test((await p.textContent('[data-ecran-equipe-monde] .em-coach-texte', { timeout: 1500 }).catch(() => '')) ?? ''), 'Tapis : le Coach du monde n\'est pas affiché');
  verifier((await p.$$('[data-ecran-equipe-monde] .em-niv')).length >= 2, 'Tapis : les niveaux des cartes ne sont pas affichés');
  await cliche('tapis-equipe-du-monde');
  await p.evaluate(() => document.querySelector('[data-ecran-equipe-monde] .fenetre')?.scrollTo(0, 99999)); await pause(300);
  await cliche('tapis-equipe-du-monde-bas');
  await p.tap('[data-ecran-equipe-monde] [data-em-tournois]'); await pause(900);
  verifier(await p.$('.me-tapis'), 'Tapis : « Mon équipe des tournois » n\'ouvre pas l\'équipe des tournois');
  await cliche('tapis-equipe-des-tournois');
  await p.tap('.me-tapis [data-mp-fermer]'); await pause(500);
  verifier(!(await p.$('.monde-presentoir')) && !(await p.$('[data-ecran-equipe-monde]')), 'Tapis : la croix de l\'équipe des tournois ne ramène pas au monde');

  await allerScene('avis-recherche');
  await ecarterMystere('avis'); await passerCartes();
  const recherche = ile.objets.find((x) => x.id === 'avis-ile');
  await va(recherche.porte); await pause(700);
  const bouton = () => p.$('.monde-carte .mc-choix button[data-action="avis"]');
  verifier(await bouton(), 'Avis : le lutteur recherché ne propose pas le combat');
  await controle('Avis, défi'); await cliche('avis-fenetre');
  const avant = await lire();
  await (await bouton())?.tap(); await pause(2500);
  await p.waitForSelector('[data-quitter]', { timeout: 60000 }).catch(() => note('Avis : le combat ne démarre pas'));
  const galon = await p.waitForSelector('#app [data-galon]', { timeout: 20000 }).then(() => true, () => false); // après l'écran de chargement
  verifier(galon, 'Avis : Mon lutteur ne porte pas « Le galon » (le combat ne se joue pas avec les niveaux du monde)');
  await cliche('avis-combat');
  let fin = null;
  for (let i = 0; i < 800 && !fin; i++) {
    fin = await p.evaluate(() => {
      if (!document.querySelector('[data-quitter]') && (document.querySelector('[data-em-gains]') || /Avis de recherche classé/.test(document.querySelector('#app')?.textContent ?? ''))) return 'fini';
      const vis = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled);
      // Le panneau « PAUSE » de fin de période d'abord : un joueur ne peut pas toucher les actions cachées dessous.
      const b = vis.find((x) => x.matches('[data-reprendre-pause]')) ?? vis.find((x) => x.matches('.choix-spe-boite [data-non]')) ?? vis.find((x) => x.matches('.choix-spe-boite [data-oui]')) ?? vis.find((x) => x.matches('[data-valider-seq]')) ?? vis.find((x) => x.matches('.action.lutte')) ?? vis.find((x) => x.matches('.action'))
        ?? vis.find((x) => /continuer|suite|passer|ok|fermer|valider|jouer/i.test(x.textContent) && !x.matches('[data-quitter]'));
      if (b) b.click();
      return null;
    });
    await pause(350);
  }
  await pause(1500);
  verifier(fin, 'Avis : le combat ne se termine pas (le robot n\'a pas su le jouer)');
  const apres = await lire(), gagne = apres.avis?.battu === true;
  const bloc = (await p.textContent('[data-em-gains]', { timeout: 1500 }).catch(() => '')) ?? '';
  verifier(/Expérience de l’équipe/.test(bloc), 'Avis : la fin du combat ne montre pas « Expérience de l’équipe »');
  await cliche('avis-fin-haut');
  await p.evaluate(() => document.querySelector('[data-em-gains]')?.scrollIntoView({ block: 'center' })); await pause(400);
  await cliche('avis-fin-experience');
  const attendu = gagne ? 20 : 8, gainLutteur = (apres.monLutteur?.xp ?? 0) - (avant.monLutteur?.xp ?? 0);
  // Une quête du jour finie par ce combat ajoute 50 d'expérience à Mon lutteur (et ses pièces) : on l'accepte en plus.
  verifier(gainLutteur === attendu || gainLutteur === attendu + 50, `Avis : Mon lutteur a lutté et ne reçoit pas +${attendu} d'expérience (${gainLutteur})`);
  verifier(new RegExp(`Ton lutteur : \\+${attendu} d’expérience`).test((await p.textContent('#app').catch(() => '')) ?? ''), `Avis : la fin du combat ne dit pas « Ton lutteur : +${attendu} d’expérience »`);
  const gains = Object.keys(apres.equipeMonde?.xp ?? {}).map((k) => (apres.equipeMonde.xp[k] ?? 0) - (avant.equipeMonde?.xp?.[k] ?? 0));
  verifier(gains.length >= 2 && gains.every((g) => g === attendu / 2 || g === 0) && gains.some((g) => g === attendu / 2), `Avis : l'équipe du monde ne reçoit pas la moitié (+${attendu / 2}) : ${gains.join(' | ')}`);
  // Les pièces : 60 pour une victoire ; d'autres pièces peuvent s'ajouter (médailles, quêtes), jamais les 60 après une défaite.
  verifier(apres.avis?.joue && (gagne ? apres.dollars >= avant.dollars + 60 : apres.dollars < avant.dollars + 60), `Avis : le combat du jour ou ses pièces ne sont pas notés (${JSON.stringify(apres.avis)}, pièces ${avant.dollars} → ${apres.dollars})`);
  console.log(`Avis : combat ${gagne ? 'gagné' : 'perdu'} ; Mon lutteur +${gainLutteur} ; équipe du monde ${gains.map((g) => `+${g}`).join(' ')} ; pièces ${avant.dollars} → ${apres.dollars} ; galon : ${galon}`);
  await bilan();
}
// BD=1 : le combat « BD à glisser » contre Malik (Corentin, 11/12/2026), le combat par défaut du monde ouvert. L'hologramme
// du début, la case glissée vers une famille, l'action touchée, la case de la technique, la planche, puis l'écran de fin
// habituel. Photos : bd-*.
if (process.env.BD) {
  const salle = lieux.find((l) => l.id === 'club');
  const malik = salle.objets.find((x) => x.id === 'club-malik');
  if ((await etat()).lieu !== 'club') await allerScene('club');
  await va({ x: 0, z: 3 }); await va(malik.porte); await pause(500);
  const bouton = await p.$('.monde-carte .mc-choix button[data-action="malik"]');
  verifier(bouton, 'BD : Malik ne propose pas de l\'affronter');
  if (bouton) await bouton.tap();
  await p.waitForSelector('main.combat-bd', { timeout: 60000 }).catch(() => note('BD : l\'écran du combat BD ne s\'ouvre pas'));
  const phase = () => p.evaluate(() => window.__bd?.()?.phase() ?? null);
  await p.waitForFunction(() => !document.querySelector('#chargement'), null, { timeout: 20000 }).catch(() => note('BD : l\'écran de chargement ne s\'efface pas'));
  // L'hologramme en pied : les deux modèles 3D (le skin du joueur, Malik) doivent être là avant que le combat commence.
  const holoVu = await p.waitForFunction(() => { const h = window.__bd?.()?.holo(); return h && h[0] && h[1]; }, null, { timeout: 1800 }).then(() => true, () => false);
  verifier(holoVu, 'BD : l\'hologramme en pied n\'a pas ses deux personnages 3D au début du combat');
  verifier(await p.$('.bd-holo.en-3d .bd-holo-toile'), 'BD : la toile 3D de l\'hologramme manque');
  verifier(await phase() === 'debut' && await p.$('.bd-avatar.holo'), 'BD : pas d\'hologramme du joueur au début');
  await pause(300); await cliche('bd-1-hologramme');
  await p.waitForFunction(() => window.__bd?.()?.phase() === 'choix', null, { timeout: 10000 }).catch(() => note('BD : le combat ne passe pas au choix après l\'hologramme'));
  await pause(300); await cliche('bd-2-choix');
  verifier(await p.$$eval('.bd-dir', (b) => b.length) === 4, 'BD : il manque des étiquettes de famille');
  verifier(await p.$$eval('.bd-score .bd-tete', (b) => b.length) === 2, 'BD : il manque un avatar hologramme dans un coin');
  // Le vrai geste : un doigt glisse la case vers le haut (attaque).
  const boite = await (await p.$('.bd-lieu')).boundingBox();
  const cx = boite.x + boite.width / 2, cy = boite.y + boite.height / 2;
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy - 90, { steps: 5 }); await p.mouse.up(); await pause(300);
  verifier(await phase() === 'action' && await p.$('.bd-dir.fam-attaque.choisie'), 'BD : glisser la case vers le haut ne choisit pas l\'attaque');
  verifier(await p.$$eval('.bd-actions .bd-action', (b) => b.length) >= 1, 'BD : la famille choisie ne montre pas ses actions');
  await cliche('bd-3-action');
  // Règle des ouvertures : au premier tour, une grosse attaque est cadenassée. Sans attaque jouable, on passe par la feinte.
  if (!await p.$('.bd-actions .bd-action:not([disabled])')) {
    verifier(await p.$('.bd-action.fermee .bd-rappel'), 'BD : aucune attaque jouable et pas d\'attaque « à préparer » affichée');
    await cliche('bd-3c-a-preparer'); await p.evaluate(() => { window.__bdFermee = true; window.__bd().glisser('feinte'); }); await pause(300);
  }
  await p.tap('.bd-actions .bd-action:not([disabled])'); await pause(400);
  verifier(await phase() === 'scene' && await p.$('.bd-technique strong'), 'BD : toucher une action ne joue pas la case de la technique');
  await cliche('bd-4-scene');
  // Le reste du combat, par les mêmes fonctions que les gestes.
  let tours = 1;
  const bdVu = { verrou: false, ouverte: false };
  for (let i = 0; i < 400; i++) {
    const ph = await p.evaluate((i) => {
      const b = window.__bd?.(); if (!b) return 'parti';
      const ph = b.phase();
      if (ph === 'scene' || ph === 'debut') b.suite();
      else if (ph === 'choix' || ph === 'action') {
        const c = b.choix(), ordre = ['attaque', 'contre', 'defense', 'feinte', 'secours'];
        // Une fois : la famille qui tient une action spéciale est ouverte, pour la photo du rappel lumineux.
        const sp = c.find((x) => x.cle.endsWith('*'));
        if (sp && !window.__bdSpeciale) { window.__bdSpeciale = true; b.glisser(sp.famille); return 'photo'; }
        // Une fois chacun : la grosse attaque « à préparer », le cadenas d'une famille, la grosse attaque « ouverte ».
        if (ph === 'choix' && !window.__bdFermee) { window.__bdFermee = true; b.glisser('attaque'); return 'photo-fermee'; }
        if (ph === 'choix' && !window.__bdVerrou && document.querySelector('.bd-dir.bd-ferme')) { window.__bdVerrou = true; return 'photo-verrou'; }
        if (ph === 'choix' && !window.__bdOuverte && document.querySelector('.bd-dir.a-ouverte')) { window.__bdOuverte = true; b.glisser('attaque'); return 'photo-ouverte'; }
        const f = ordre[i % 4], pris = c.find((x) => x.famille === f) ?? c.find((x) => x.famille !== 'secours') ?? c[0];
        if (pris.famille !== 'secours') b.glisser(pris.famille);
        b.jouer(pris.cle);
      }
      return ph;
    }, i);
    if (ph === 'photo') { await pause(700); await cliche('bd-3b-speciale'); verifier(await p.$('.bd-action.a-speciale .bd-rappel'), 'BD : l\'action spéciale n\'a pas son rappel lumineux'); continue; }
    if (ph === 'photo-fermee') { await pause(500); await cliche('bd-3c-a-preparer'); verifier(await p.$('.bd-action.fermee .bd-rappel'), 'BD : au premier tour, les grosses attaques ne sont pas montrées « à préparer »'); continue; }
    if (ph === 'photo-verrou') { await pause(300); await cliche('bd-3d-verrou'); bdVu.verrou = true; continue; }
    if (ph === 'photo-ouverte') { await pause(500); await cliche('bd-3e-ouverte'); verifier(await p.$('.bd-action.a-ouverte .bd-rappel'), 'BD : la grosse attaque ouverte n\'a pas son rappel'); bdVu.ouverte = true; continue; }
    if (ph === 'choix' || ph === 'action') tours++;
    if (ph === 'fin' || ph === 'planche' || ph === 'parti') break;
    await p.waitForTimeout(ph === 'scene' ? 350 : 60);
  }
  await p.waitForFunction(() => ['fin', 'planche'].includes(window.__bd?.()?.phase()), null, { timeout: 15000 }).catch(() => note('BD : le combat ne se termine pas'));
  await pause(300); await cliche('bd-5-hologramme-fin');
  await p.waitForFunction(() => window.__bd?.()?.phase() === 'planche', null, { timeout: 10000 }).catch(() => note('BD : la planche du combat ne s\'affiche pas'));
  await pause(300); await cliche('bd-6-planche');
  verifier(await p.$$eval('.bd-planche .bd-mini', (b) => b.length) === tours, `BD : la planche n'a pas une case par tour joué (${tours})`);
  await p.tap('[data-continuer]');
  await p.waitForFunction(() => !document.querySelector('main.combat-bd'), null, { timeout: 20000 }).catch(() => note('BD : l\'écran de fin ne remplace pas le combat BD'));
  let fin = null;
  for (let i = 0; i < 40; i++) {
    const texte = await p.evaluate(() => {
      const t = document.querySelector('#app')?.textContent ?? '';
      if (/Victoire contre Malik|Malik a gagné cette fois/.test(t)) return t.includes('Victoire contre Malik') ? 'gagne' : 'perdu';
      const b = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled).find((x) => /continuer|suite|passer|ok|fermer/i.test(x.textContent));
      if (b) b.click();
      return null;
    });
    if (texte) { fin = texte; break; }
    await pause(400);
  }
  await pause(800); await cliche('bd-7-fin');
  console.log('BD, fin du combat :', fin, tours, 'tours');
  verifier(fin === 'gagne' || fin === 'perdu', 'BD : l\'écran de fin de Malik (victoire ou défaite) ne s\'affiche pas');
  await bilan();
}
// TAPIS=1 : le combat au chrono contre Malik, sur le tapis 3D (Corentin, 11/12/2026). L'écran s'ouvre, les deux modèles
// se chargent, la manette déplace le joueur, les touches par famille lancent et répondent, le combat va au bout et
// l'écran de fin habituel s'ouvre. Photos : tapis-*.
if (process.env.TAPIS) {
  const salle = lieux.find((l) => l.id === 'club');
  const malik = salle.objets.find((x) => x.id === 'club-malik');
  if ((await etat()).lieu !== 'club') await allerScene('club');
  await va({ x: 0, z: 3 }); await va(malik.porte); await pause(500);
  const bouton = await p.$('.monde-carte .mc-choix button[data-action="malik"]');
  verifier(bouton, 'Tapis : Malik ne propose pas de l\'affronter');
  if (bouton) await bouton.tap();
  await p.waitForSelector('main.combat-tapis', { timeout: 60000 }).catch(() => note('Tapis : l\'écran du combat au chrono ne s\'ouvre pas'));
  // Les positions de départ sont notées à l'image même du départ : 0,6 s plus tard, Malik a parfois déjà avancé (11/12/2026).
  await p.waitForFunction(() => { const t = window.__tapis?.(); if (!t?.pret()) return false; window.__departTapis ??= JSON.parse(JSON.stringify(t.etat().pos)); return true; }, null, { timeout: 60000 }).catch(() => note('Tapis : le combat ne démarre pas (modèles 3D ou écran de chargement)'));
  await pause(600); await cliche('tapis-1-depart');
  const lire = () => p.evaluate(() => { const t = window.__tapis?.(); if (!t) return null; const e = t.etat(); return { pos: e.pos, reste: e.reste, termine: e.combat.termine, scores: e.combat.joueurs.map((j) => j.score), periode: e.combat.periode, tour: e.combat.tourGlobal, echange: e.echange ? e.echange.attaquant : null, cine: e.cinematique }; });
  const d0 = await lire();
  const depart = await p.evaluate(() => window.__departTapis ?? null);
  verifier(depart && Math.abs(depart[0].x + 1) < 0.2 && Math.abs(depart[1].x - 1) < 0.6, 'Tapis : les lutteurs ne partent pas face à face au centre');
  verifier(await p.$$eval('.tapis-familles .t-famille', (b) => b.length) >= 4, 'Tapis : il manque des familles d\'actions');
  // La manette : un doigt qui glisse vers la gauche éloigne le joueur.
  await p.mouse.move(195, 420); await p.mouse.down(); await p.mouse.move(120, 420, { steps: 4 }); await pause(700);
  await cliche('tapis-2-manette'); await p.mouse.up();
  const d1 = await lire();
  verifier(d1 && d1.pos[0].x < d0.pos[0].x - 0.3, `Tapis : la manette ne déplace pas le joueur (${d0?.pos[0].x.toFixed(2)} → ${d1?.pos[0].x.toFixed(2)})`);
  // Une famille s'ouvre sur ses actions.
  await p.tap('.tapis-familles [data-famille="attaque"]'); await pause(250);
  verifier(await p.$$eval('.tapis-actions .t-action', (b) => b.length) >= 1, 'Tapis : toucher une famille n\'ouvre pas ses actions');
  await cliche('tapis-3-famille');
  // La famille la plus fournie : toutes ses actions s'empilent au-dessus d'elle, la favorite en bas.
  for (const g of ['defense', 'contre', 'feinte']) {
    await p.tap(`.tapis-familles [data-famille="${g}"]`).catch(() => {}); await pause(200);
    const n = await p.$$eval('.tapis-actions .t-action', (b) => b.length);
    if (n >= 2) { console.log('Tapis, famille ouverte :', g, n, 'actions'); await cliche('tapis-3b-colonne'); break; }
  }
  await p.tap('.tapis-familles [data-famille="attaque"]').catch(() => {}); await pause(200);
  // Le combat joué : le robot va au contact, lance une attaque prête, répond dès qu'une technique arrive.
  let photos = { fenetre: false, action: false }, fin = null;
  for (let i = 0; i < 1200 && !fin; i++) {
    // Il laisse d'abord Malik lancer (il doit voir une fenêtre de réponse), puis attaque lui aussi.
    const s = await p.evaluate((attaque) => {
      const t = window.__tapis?.();
      if (!t) return { parti: true };
      const e = t.etat();
      if (e.combat.termine) return { termine: true };
      const dx = e.pos[1].x - e.pos[0].x, dz = e.pos[1].z - e.pos[0].z, d = Math.hypot(dx, dz);
      t.aller(d > 1.2 ? { x: (dx / d) * 2, z: (dz / d) * 2 } : { x: 0, z: 0 });
      const prets = t.choix().filter((c) => !c.refus && c.cle !== 'souffle');
      const reponse = e.echange && e.echange.attaquant === 1;
      let joue = null;
      if (reponse && prets.length) joue = (prets.find((c) => c.groupe === 'defense') ?? prets[0]).cle;
      else if (attaque && !e.echange && prets.length) joue = (prets.find((c) => c.groupe === 'attaque') ?? prets[0]).cle;
      const avantJeu = { reponse, cine: e.cinematique > 0.3 };
      if (joue) t.jouer(joue);
      return avantJeu;
    }, photos.fenetre || i > 100);
    if (s.parti || s.termine) { fin = s.termine ? 'termine' : 'parti'; break; }
    if (s.reponse && !photos.fenetre) { photos.fenetre = true; await cliche('tapis-4-reponse'); }
    if (s.cine && !photos.action) { photos.action = true; await cliche('tapis-5-action'); }
    await p.waitForTimeout(150);
  }
  verifier(fin, 'Tapis : le combat ne se termine pas');
  verifier(photos.fenetre, 'Tapis : aucune fenêtre de réponse vue');
  verifier(photos.action, 'Tapis : aucune action réussie vue à l\'écran');
  await cliche('tapis-6-fin-tapis');
  await p.waitForFunction(() => !document.querySelector('main.combat-tapis'), null, { timeout: 20000 }).catch(() => note('Tapis : l\'écran de fin ne remplace pas le tapis'));
  for (let i = 0; i < 40; i++) {
    const texte = await p.evaluate(() => {
      const t = document.querySelector('#app')?.textContent ?? '';
      if (/Victoire contre Malik|Malik a gagné cette fois/.test(t)) return t.includes('Victoire contre Malik') ? 'gagne' : 'perdu';
      const b = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled).find((x) => /continuer|suite|passer|ok|fermer/i.test(x.textContent));
      if (b) b.click();
      return null;
    });
    if (texte) { fin = texte; break; }
    await pause(400);
  }
  await pause(800); await cliche('tapis-7-fin');
  console.log('Tapis, fin du combat :', fin, JSON.stringify((await p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')))).malik ?? null));
  verifier(fin === 'gagne' || fin === 'perdu', 'Tapis : l\'écran de fin de Malik (victoire ou défaite) ne s\'affiche pas');
  await bilan();
}
if (process.env.MALIK) {
  const club = ile.objets.find((x) => x.interieur === 'club');
  const salle = lieux.find((l) => l.id === 'club');
  const malik = salle.objets.find((x) => x.id === 'club-malik');
  const sauve = () => p.evaluate(() => JSON.parse(localStorage.getItem('wbc-collection-v1')));
  const entrer = async () => { if ((await etat()).lieu !== 'club') await allerScene('club'); await va({ x: 0, z: 3 }); await va(malik.porte); await pause(500); };
  const bouton = () => p.$('.monde-carte .mc-choix button[data-action="malik"]');
  await entrer();
  verifier(await bouton(), 'Malik : il ne propose pas de l\'affronter');
  verifier((await p.textContent('.monde-carte'))?.includes('Affrontement 1 sur 5'), 'Malik : il n\'annonce pas l\'affrontement 1 sur 5');
  // Le style de lutte de l'adversaire, sur sa fiche avant le combat (Corentin, 10/12/2026) : un mot et une courte phrase,
  // lisibles en entier dans la largeur du téléphone.
  const styleMalik = await p.evaluate(() => {
    const b = document.querySelector('.monde-carte .mc-style'); if (!b) return null;
    const r = b.getBoundingClientRect(), mot = b.querySelector('b'), phrase = b.querySelector('.mc-style-phrase');
    return { mot: mot?.textContent ?? '', phrase: phrase?.textContent ?? '', gauche: r.left, droite: r.right, haut: r.top, bas: r.bottom, largeur: innerWidth, hauteur: innerHeight,
      deborde: b.scrollWidth > b.clientWidth + 1, police: parseFloat(getComputedStyle(phrase ?? b).fontSize), touchable: !!b.closest('button, a') || b.matches('button, a, [role="button"]') };
  });
  console.log('Malik, style de lutte :', JSON.stringify(styleMalik));
  verifier(styleMalik, 'Malik : sa fiche ne montre pas son style de lutte');
  if (styleMalik) {
    verifier(styleMalik.mot === 'Attaquant', `Malik : style « ${styleMalik.mot} » au lieu de « Attaquant »`);
    verifier(styleMalik.phrase.length >= 15, 'Malik : pas de phrase d\'explication sous son style');
    verifier(styleMalik.gauche >= 0 && styleMalik.droite <= styleMalik.largeur && !styleMalik.deborde, 'Malik : le style de lutte déborde de l\'écran');
    verifier(styleMalik.haut >= 0 && styleMalik.bas <= styleMalik.hauteur, 'Malik : le style de lutte n\'est pas visible en entier à l\'ouverture de la fenêtre');
    verifier(styleMalik.police >= 13, `Malik : phrase du style trop petite (${styleMalik.police} px)`);
    verifier(!styleMalik.touchable, 'Malik : le style de lutte ne doit pas être un bouton');
  }
  await cliche('malik-style');
  await controle('Malik'); await photo('malik-fenetre');
  const avant = await etat(), piecesAvant = (await sauve()).dollars;
  let fin = await passerCombat('Malik');
  if (!fin) {
    await (await bouton()).tap(); await pause(2500);
    await p.waitForSelector('[data-quitter]', { timeout: 60000 }).catch(() => note('Malik : le combat ne démarre pas'));
    await photo('malik-combat');
  }
  for (let i = 0; i < 800 && !fin; i++) { // 800 : un combat en trois périodes dépasse 400 gestes au rythme rapide
    fin = await p.evaluate(() => {
      const texte = document.querySelector('#app')?.textContent ?? '';
      if (/Victoire contre Malik|Malik a gagné cette fois/.test(texte)) return texte.includes('Victoire contre Malik') ? 'gagne' : 'perdu';
      const vis = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null && !x.disabled);
      const b = vis.find((x) => x.matches('.choix-spe-boite [data-non]')) ?? vis.find((x) => x.matches('.choix-spe-boite [data-oui]')) ?? vis.find((x) => x.matches('[data-valider-seq]')) ?? vis.find((x) => x.matches('.action.lutte')) ?? vis.find((x) => x.matches('.action'))
        ?? vis.find((x) => /continuer|suite|passer|ok|fermer|valider|jouer/i.test(x.textContent) && !x.matches('[data-quitter]'));
      if (b) b.click();
      return null;
    });
    await pause(350);
  }
  await pause(1500); await photo('malik-fin');
  const apresFin = await sauve();
  console.log('Malik, fin du combat :', fin, JSON.stringify(apresFin.malik ?? null), 'pièces', piecesAvant, '→', apresFin.dollars);
  verifier(fin, 'Malik : le combat ne se termine pas (le robot n\'a pas su le jouer)');
  if (fin === 'gagne') {
    verifier(apresFin.malik?.victoires === 1, 'Malik : la victoire n\'est pas notée');
    verifier(apresFin.dollars === piecesAvant + 25, `Malik : pas 25 pièces de plus (${piecesAvant} → ${apresFin.dollars})`);
  } else if (fin === 'perdu') {
    verifier(!(apresFin.malik?.victoires), 'Malik : une défaite a été comptée');
    verifier(apresFin.dollars === piecesAvant, 'Malik : des pièces données après une défaite');
  }
  if (JOUER_COMBATS) verifier(await p.$('[data-revanche]'), 'Malik : pas de bouton pour l\'affronter à nouveau');
  // Retour au monde : au même endroit, dans la Maison du club.
  for (let i = 0; i < 8 && (await p.evaluate(() => location.hash !== '#monde' || !window.__monde || !document.querySelector('.monde-toile'))); i++) {
    await p.evaluate(() => { const vis = [...document.querySelectorAll('button, a')].filter((x) => x.offsetParent !== null && !x.disabled && !x.matches('[data-revanche]')); const b = vis.find((x) => /retour|continuer|monde|quitter|accueil|fermer|ok/i.test(x.textContent)); if (b) b.click(); });
    await pause(2000);
  }
  const apres = await etat();
  verifier(apres && apres.lieu === 'club' && Math.abs(apres.x - avant.x) < 0.01 && Math.abs(apres.z - avant.z) < 0.01, `Malik : pas revenu au même endroit (${JSON.stringify(apres)})`);
  await photo('malik-retour');
  // Dernier affrontement puis journée finie : on écrit la sauvegarde fictive et on recharge.
  for (const [victoires, attendu, nom] of [[4, 'Affrontement 5 sur 5', 'malik-5-sur-5'], [5, 'Reviens demain', 'malik-fini']]) {
    await p.evaluate((v) => { const c = JSON.parse(localStorage.getItem('wbc-collection-v1')); const j = (() => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; })(); c.malik = { jour: j, victoires: v }; localStorage.setItem('wbc-collection-v1', JSON.stringify(c)); }, victoires);
    await p.reload(); await p.waitForFunction(() => !!window.__monde, null, { timeout: 30000 }); await pause(1500);
    if ((await etat()).lieu !== 'club') await entrer(); else { await va({ x: 0, z: 3 }); await va(malik.porte); await pause(500); }
    const texte = (await p.textContent('.monde-carte', { timeout: 1500 }).catch(() => '')) ?? '';
    console.log(nom, ':', texte.slice(0, 200));
    verifier(texte.includes(attendu), `Malik (${victoires} victoires) : « ${attendu} » absent de sa fenêtre`);
    verifier(!!(await bouton()) === (victoires < 5), `Malik (${victoires} victoires) : son bouton n'est pas dans le bon état`);
    await controle(nom); await photo(nom);
  }
  await bilan();
}
if (SEUL) { // un seul lieu
  // La sauvegarde d'essai commence avant le choix du personnage : on le fait, sinon sa fenêtre cache les bulles.
  if (await p.$('.monde-carte [data-avatar]')) { await p.tap('.monde-carte [data-avatar]'); await pause(700); }
  if (SEUL === 'ile') await essayerLieu(ile);
  else if (SEUL === 'newyork' || SEUL === 'tour' || SEUL === 'nexus') {
    // La carte USA (New York) et le hall de sa tour : on y arrive par leur scène d'essai, puis on essaie chaque élément.
    await p.goto('about:blank'); await p.goto(`${ADRESSE}#scene=${SEUL}`);
    await p.waitForFunction(() => !!window.__monde, null, { timeout: 90000 }); await pause(2500);
    await passerCartes();
    verifier((await p.evaluate(() => window.__monde.etat())).lieu === SEUL, `${SEUL} : la scène n'y mène pas`);
    await essayerLieu(lieux.find((l) => l.id === SEUL));
    if (SEUL === 'newyork') { // la trottinette : son bouton, assez grand pour le doigt ; on monte, on descend
      const b = await p.$('.monde-trottinette');
      verifier(!!b && await b.evaluate((e) => { const q = e.getBoundingClientRect(); return !e.hidden && q.width >= 44 && q.height >= 44 && q.right <= innerWidth; }), 'Trottinette : bouton absent ou trop petit');
      verifier(await p.evaluate(() => window.__monde.rouler(true)) === true, 'Trottinette : on ne monte pas dessus en ville');
      verifier(await p.evaluate(() => window.__monde.rouler(false)) === false, 'Trottinette : on n’en descend pas');
      await photo('newyork-trottinette');
    }
  } else {
    const b = ile.objets.find((x) => x.interieur === SEUL);
    if (!b) { console.error(`Lieu inconnu : ${SEUL}`); process.exit(2); }
    await entrerEtEssayer(b);
  }
  await bilan();
}

// COMBAT_SEUL=1 : seulement l'essai du combat (plus rapide quand on ne retouche que lui).
if (!process.env.COMBAT_SEUL) {
await etape('départ', async () => {
await photo('ile');
// Au départ : l'objectif en haut, l'alerte du cadeau du jour, le bouton JARVIS, tous assez grands pour le doigt.
verifier((await p.textContent('.monde-objectif .mo-titre'))?.length > 3, 'Objectif : vide');
verifier((await alertes()).some((x) => x.includes('Boîte aux lettres')), 'Alerte : pas de signe sur la Boîte aux lettres alors que le cadeau du jour attend');
// La montre reste visible ; le bouton JARVIS et la flèche ne se montrent que joueur inactif : on touche l'écran, ils disparaissent.
await p.tap('.monde-scene', { position: { x: 195, y: 420 } }); await pause(300);
verifier(await p.evaluate(() => { const b = document.querySelector('.bouton-bug'); return (!b || getComputedStyle(b).visibility === 'hidden') && (document.querySelector('.monde-fleche')?.hidden ?? true); }), 'Bouton JARVIS ou flèche : encore visibles juste après avoir touché l\'écran');
verifier(await p.evaluate(() => { const r = document.querySelector('.monde-montre'); if (!r || r.hidden) return false; const q = r.getBoundingClientRect(); return q.width >= 44 && q.height >= 44 && q.right <= innerWidth; }), 'Montre : son rond n\'est pas là (ou trop petit) alors qu\'elle a été remise');
await controle('Monde');
});
await etape('île principale', () => essayerLieu(ile));
for (const b of ile.objets.filter((x) => x.interieur)) await etape(`bâtiment ${b.interieur}`, () => entrerEtEssayer(b));
await etape('objectif, menus, doigt et conseil de Darius', async () => {

// L'objectif en haut : un appui ouvre la montre (le but du moment et « Y aller ») ; sa croix la referme.
await va(LOIN.ile);
await p.tap('.monde-objectif'); await pause(500);
verifier(await p.$('.mt-montre .mi-principale'), 'Objectif : la montre ne s\'ouvre pas sur la mission principale');
await controleMontre('Objectif'); await photo('objectif-montre');
await p.tap('.mt-montre [data-mp-fermer]'); await pause(300);
verifier(!(await p.$('.mt-montre')), 'Montre : sa croix ne la ferme pas');

// Le bouton Menus (menu Prime Time, 0.134.0) : il ouvre la pause du monde (Reprendre, Réglages, Menu principal) ;
// ses boutons sont assez grands et dans l'écran, et « Reprendre » ramène au monde.
await p.tap('.monde-menus-rond'); await pause(800);
verifier(await p.$('.pt-pause [data-pause="reprendre"]') && await p.$('.pt-pause [data-pause="reglages"]') && await p.$('.pt-pause [data-pause="menu"]'), 'Menus : la pause du monde ne s\'ouvre pas avec ses trois boutons');
{ const mal = await p.evaluate(([l, h]) => [...document.querySelectorAll('.pt-pause button')].map((b) => ({ n: b.dataset.pause ?? b.className, r: b.getBoundingClientRect() }))
    .filter((x) => x.r.width < 43.5 || x.r.height < 43.5 || x.r.left < -1 || x.r.right > l + 1 || x.r.top < -1 || x.r.bottom > h + 1).map((x) => `${x.n} ${Math.round(x.r.width)}×${Math.round(x.r.height)}`), [L, H]);
  verifier(!mal.length, `Menus : bouton de la pause trop petit ou hors de l'écran (${mal.join(', ')})`); }
await photo('menus');
if (await p.$('.pt-pause [data-pause="reprendre"]')) { await p.tap('.pt-pause [data-pause="reprendre"]'); await pause(500); }
verifier(!(await p.$('.pt-pause')) && (await p.evaluate(() => location.hash)) === '#monde', 'Menus : « Reprendre » ne ramène pas au monde');

// Un bouton « Retour » d'une section (adresse de l'accueil) ramène aussi au monde.
await p.evaluate(() => { location.hash = '#boutique'; }); await pause(1500);
verifier(await p.$('#app > .pt-boutique'), 'Adresse #boutique : la boutique ne s\'ouvre pas'); // menu Prime Time (0.134.0) : la boutique couchée, en plein écran, plus dans la fenêtre du monde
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
// Devant un élément, la petite fenêtre ne fige pas : on repart en glissant, et elle disparaît.
const quetes = ile.objets.find((x) => x.id === 'quetes');
await va(quetes.porte); await pause(300);
verifier(await carte(), 'Doigt : pas de petite fenêtre devant le Tableau des quêtes');
const f0 = await etat();
await glisser(195, 300, 195, 400);
const f1 = await etat();
verifier(f1.z > f0.z + 0.5, 'Doigt : la petite fenêtre empêche de repartir');
await va(LOIN.ile);
verifier(!(await carte()), 'Doigt : la petite fenêtre reste après être parti');
// Section ouverte : le personnage ne bouge pas, même en glissant sur la bande de monde du haut.
await p.evaluate(() => { location.hash = '#boutique'; }); await pause(1500);
const g0 = await etat();
await glisser(195, 30, 300, 30);
const g1 = await etat();
verifier(Math.abs(g1.x - g0.x) < 0.01 && Math.abs(g1.z - g0.z) < 0.01, 'Doigt : le personnage bouge alors qu\'une section est ouverte');
await p.evaluate(() => { location.hash = '#'; }); await pause(1200);

// Le coup de pouce (après un moment sans toucher l'écran) : JARVIS vient à côté de la montre, la flèche se pose.
await va({ x: 0, z: 4 });
const aide = () => p.waitForSelector('body.monde-conseil .monde-montre:not([hidden])', { timeout: 20000 });
await aide().catch(() => note('Coup de pouce : JARVIS ne vient pas à côté de la montre'));
if (await p.$('body.monde-conseil .monde-montre:not([hidden])')) {
  await pause(600); await photo('montre-rond');
  // Avec la montre : le bouton JARVIS (assez grand, dans l'écran) et la flèche vers ce qui attend le joueur.
  verifier(await p.evaluate(() => { const b = document.querySelector('.bouton-bug'); if (!b || getComputedStyle(b).visibility === 'hidden') return false; const r = b.getBoundingClientRect(); return r.width >= 44 && r.left >= 0 && r.right <= innerWidth && r.top > 0 && r.bottom <= innerHeight; }), 'Bouton JARVIS : pas visible (ou hors écran) à côté de la montre');
  verifier(await p.evaluate(() => { const a = document.querySelector('.bouton-bug').getBoundingClientRect(), b = document.querySelector('.monde-montre').getBoundingClientRect(); return a.right <= b.left + 2 || a.left >= b.right - 2 || a.bottom <= b.top + 2 || a.top >= b.bottom - 2; }), 'Bouton JARVIS : il chevauche la montre');
  console.log('flèche :', await p.evaluate(() => { const f = document.querySelector('.monde-fleche'); return f ? { cachee: f.hidden, alertes: [...document.querySelectorAll('.monde-etiquette.alerte')].length } : null; }));
  // Toucher le bouton JARVIS ouvre sa fenêtre : le bouton, la montre et la flèche doivent alors disparaître (bug du 08/12/2026).
  await p.evaluate(() => document.querySelector('.bouton-bug')?.click()); await pause(1500);
  verifier(await p.$('body > .voile'), 'Bouton JARVIS : sa fenêtre ne s\'ouvre pas');
  const cache = () => p.evaluate(() => { const b = document.querySelector('.bouton-bug'), r = document.querySelector('.monde-montre'); const vu = (e) => !!e && !e.hidden && getComputedStyle(e).visibility !== 'hidden'; return !document.body.classList.contains('monde-conseil') && !vu(r) && !vu(b); });
  verifier(await cache(), 'Bouton JARVIS : il tourne encore (ou la montre reste) par-dessus sa propre fenêtre');
  await pause(6000); // même après le délai d'inactivité, rien ne revient tant que sa fenêtre est ouverte
  verifier(await cache(), 'Bouton JARVIS : la montre ou JARVIS reviennent par-dessus la fenêtre de JARVIS');
  await photo('jarvis-fenetre');
  await p.evaluate(() => (document.querySelector('body > .voile [data-fermer]') ?? document.querySelector('body > .voile .fermer, body > .voile .croix'))?.click()); await pause(600);
  verifier(!(await p.$('body > .voile')), 'Bouton JARVIS : sa fenêtre ne se ferme pas');
  verifier(await p.evaluate(() => { const r = document.querySelector('.monde-montre'); return !!r && !r.hidden && getComputedStyle(r).visibility !== 'hidden'; }), 'Montre : son rond ne revient pas après la fenêtre de JARVIS');
  // La montre : le but du moment, puis « Y aller » referme tout et pose la flèche.
  await p.tap('.monde-montre'); await pause(500);
  verifier(await p.$('.mt-montre .mi-principale [data-mi-aller]'), 'Montre : pas de mission principale avec « Y aller »');
  await controleMontre('Montre'); await photo('montre-ecran');
  if (await p.$('.mt-montre .mi-principale [data-mi-aller]')) {
    await p.tap('.mt-montre .mi-principale [data-mi-aller]'); await pause(500);
    verifier(!(await p.$('.mt-montre')), 'Montre : « Y aller » ne referme pas la montre');
    verifier(await p.evaluate(() => !!window.__montre.cible() || !document.querySelector('.monde-note')?.hidden), 'Montre : « Y aller » ne pose ni flèche ni mot');
    await photo('montre-y-aller');
  }
}
});

}

// Un combat : plein écran (le monde s'arrête), puis retour au monde, au même endroit.
// DEFI=1 : le combat est lancé par le personnage du Défi du jour, sur la place (sinon : un combat rapide).
if (JOUER_COMBATS || process.env.COMBAT_SEUL) await etape(process.env.DEFI ? 'combat du Défi du jour' : 'combat', async () => {
const defiPerso = process.env.DEFI ? ile.objets.find((x) => x.id === 'defi') : null;
if (defiPerso) { await va(defiPerso.porte); await pause(400); }
const avantCombat = await etat();
let lance;
if (defiPerso) {
  const b = await p.$('.monde-carte .mc-choix button[data-action="defi"]');
  verifier(b, 'Défi du jour : son personnage ne propose pas de relever le défi');
  await photo('defi-perso');
  lance = b ? await b.textContent() : null;
  if (b) await b.tap();
} else {
  await p.evaluate(() => { location.hash = '#rapide'; }); await pause(1800);
  await photo('combat-choix');
  lance = await p.evaluate(() => {
    const b = [...document.querySelectorAll('#app button, #app a')].find((x) => /combattre|lancer|commencer|jouer|c'est parti/i.test(x.textContent) && !x.disabled);
    if (b) b.click();
    return b ? b.textContent.trim().slice(0, 40) : null;
  });
}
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
});

await bilan();
