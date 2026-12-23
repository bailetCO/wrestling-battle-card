// WBC-RELAIS (23/12/2026) : mesure le fil du Tapis à deux entre DEUX navigateurs, sur le Mac, avec le vrai jeu construit (3D comprise).
//   - « firebase » : la vraie bibliothèque Firebase et les vraies règles, sur la base imitée (faux-firebase.ts). Rien ne part vers le
//     vrai projet ; le trajet jusqu'à la Belgique est ajouté (retard d'un trajet, mesuré à part : voir docs/studio/mesures/…) ;
//   - « relais » : le chemin d'aujourd'hui, le vrai relais public broker.emqx.io, avec des noms neutres (« Essai A », « Essai B »).
//
// Mode d'emploi :
//   1. npm run build
//   2. PLAYWRIGHT=/Users/coco/Projects/wbc-lot1/package.json npx tsx outils/fil-firebase/mesurer.ts firebase 60 <dossier> [retard ms] [écart ms]
//      PLAYWRIGHT=… npx tsx outils/fil-firebase/mesurer.ts relais 60 <dossier>
//
// Ce qui est mesuré, au ras du réseau (une sonde posée sur les WebSocket, avant le jeu) : le temps de chaque message d'un écran à
// l'autre (même horloge : c'est la même machine), les coupures de plus de `commandeMaxS`, les envois par seconde, les octets.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { loadavg } from 'node:os';
import { REGLES } from '../../src/moteur/config';
import { quantile } from '../../src/moteur/fil-essai';
import { FauxFirebase, jetonEssai } from './faux-firebase';

const require = createRequire(process.env.PLAYWRIGHT ?? import.meta.url);
const { chromium } = require('playwright');
const [MODE = 'firebase', DUREE = '60', SORTIE = '/tmp/mesure-fil', RETARD = '75', GIGUE = '10'] = process.argv.slice(2);
const L = REGLES.combat3d.tapisLibre.ligne, F = L.filFirebase, RELAIS = 'wss://broker.emqx.io:8084/mqtt';
mkdirSync(SORTIE, { recursive: true });

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const DIST = resolve('dist');
const web = createServer(async (req, res) => {
  const chemin = decodeURIComponent((req.url ?? '/').split(/[?#]/)[0]), f = resolve(DIST, `.${chemin === '/' ? '/index.html' : chemin}`);
  const c = f.startsWith(DIST) ? await readFile(f).catch(() => null) : null;
  res.writeHead(c ? 200 : 404, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); res.end(c ?? '');
});
await new Promise<void>((ok) => web.listen(0, '127.0.0.1', ok));
const ADRESSE = `http://127.0.0.1:${(web.address() as { port: number }).port}/`;
const base = MODE === 'firebase' ? await FauxFirebase.ouvrir({ retardMs: Number(RETARD), gigueMs: Number(GIGUE) }) : null;

/** Posée avant le jeu : ce qui sort et ce qui entre par les WebSocket, avec l'heure et le numéro du message du combat. */
function sonde() {
  const s = ((window as unknown as { __fil: unknown }).__fil = { partis: [] as [string, number, number][], recus: [] as [string, number, number][], sortis: 0, entres: 0, trames: 0 });
  const lire = (d: unknown): string => (typeof d === 'string' ? d : d instanceof ArrayBuffer ? new TextDecoder('latin1').decode(d) : ArrayBuffer.isView(d) ? new TextDecoder('latin1').decode(d as Uint8Array) : '');
  const noter = (l: [string, number, number][], texte: string) => { const m = /\\?"t\\?":\\?"([hi])\\?",\\?"n\\?":(\d+)/.exec(texte); if (m) l.push([m[1], Number(m[2]), Date.now()]); };
  const taille = (d: unknown): number => (typeof d === 'string' ? new TextEncoder().encode(d).length : (d as ArrayBuffer).byteLength ?? (d as Blob).size ?? 0);
  const Vrai = window.WebSocket;
  window.WebSocket = class extends Vrai {
    constructor(u: string | URL, p?: string | string[]) {
      super(u, p);
      this.addEventListener('message', (e) => { s.entres += taille(e.data) + 4; if (e.data instanceof Blob) { const t = Date.now(); void e.data.text().then((x) => { const m = /"t":"([hi])","n":(\d+)/.exec(x); if (m) s.recus.push([m[1], Number(m[2]), t]); }); } else noter(s.recus, lire(e.data)); });
    }
    send(d: string | ArrayBufferLike | Blob | ArrayBufferView) { s.trames++; s.sortis += taille(d) + 8; noter(s.partis, lire(d)); super.send(d as string); }
  };
}
const joueur = (o: { nom: string; uid: string; jeton: string; fil: string; cle: string; cleBase: string; base: string | null; relais: string | null }) => {
  localStorage.setItem('wbc-invitation', '1');
  localStorage.setItem('wbc-stats', JSON.stringify({ choix: 'non', age15: false }));
  if (!localStorage.getItem('wbc-collection-v1')) localStorage.setItem('wbc-collection-v1', JSON.stringify({ coach: o.nom, dollars: 120, priseEnMain: 0, scenesVues: ['beta2-annonce'] }));
  localStorage.setItem('wbc-firebase', JSON.stringify({ uid: o.uid, jeton: o.jeton, renouvellement: 'essai', expire: Date.now() + 3_500_000 }));
  localStorage.setItem(o.cle, o.fil);
  if (o.base) localStorage.setItem(o.cleBase, o.base);
  if (o.relais) localStorage.setItem('wbc-relais', o.relais);
};

interface Page { evaluate: <T, A>(f: (a: A) => T, a?: A) => Promise<T>; goto: (u: string) => Promise<unknown>; click: (q: string, o?: object) => Promise<void>; waitForSelector: (q: string, o?: object) => Promise<unknown>; waitForTimeout: (ms: number) => Promise<void>; waitForFunction: (f: unknown, a?: unknown, o?: object) => Promise<unknown>; textContent: (q: string) => Promise<string | null>; screenshot: (o: object) => Promise<unknown>; on: (e: string, f: (x: { text: () => string; type: () => string; message: string }) => void) => void; keyboard: { down: (k: string) => Promise<void>; up: (k: string) => Promise<void> }; addInitScript: (f: unknown, a?: unknown) => Promise<void> }
const erreurs: string[] = [];
async function ouvrir(nom: string, uid: string): Promise<{ page: Page; fermer: () => Promise<void> }> {
  const nav = await chromium.launch({ channel: 'chromium', args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
  const ctx = await nav.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true });
  await ctx.route((u: URL) => !u.href.startsWith(ADRESSE), (r: { abort: () => void }) => r.abort()); // rien ne sort du Mac…
  await ctx.routeWebSocket((u: URL) => u.hostname !== '127.0.0.1' && !(MODE === 'relais' && u.href.startsWith(RELAIS)), (ws: { close: () => void }) => ws.close()); // … sauf le relais, quand c'est lui qu'on mesure
  const page = await ctx.newPage() as Page;
  page.on('pageerror', (e) => erreurs.push(`${nom} : ${e.message}`));
  await page.addInitScript('globalThis.__name = (f) => f;'); // tsx nomme les fonctions : ce mot doit exister aussi dans la page
  await page.addInitScript(sonde);
  await page.addInitScript(joueur, { nom, uid, jeton: jetonEssai(uid), fil: MODE, cle: F.cle, cleBase: F.cleBase, base: base ? `127.0.0.1:${base.port}` : null, relais: MODE === 'relais' ? RELAIS : null });
  return { page, fermer: () => nav.close() };
}

const A = await ouvrir('Essai A', 'uid-essai-a'), B = await ouvrir('Essai B', 'uid-essai-b');
const photo = (p: Page, nom: string) => p.screenshot({ path: `${SORTIE}/${MODE}-${nom}.png` });
await A.page.goto(`${ADRESSE}#tapis`);
await A.page.waitForSelector('[data-carte="amis"]', { timeout: 60_000 });
await A.page.waitForTimeout(3000);
await A.page.evaluate(() => (document.querySelector('[data-carte="amis"]') as HTMLElement).click());
await A.page.waitForSelector('[data-tll="creer"]', { timeout: 20_000 });
await A.page.evaluate(() => (document.querySelector('[data-tll="creer"]') as HTMLElement).click());
await A.page.waitForSelector('.tll-grand', { timeout: 20_000 });
const code = ((await A.page.textContent('.tll-grand')) ?? '').trim();
await A.page.waitForFunction(() => /En attente/.test(document.querySelector('[data-tll="etat"]')?.textContent ?? ''), null, { timeout: 30_000 });
await photo(A.page, '1-hote-attend');
await B.page.goto(`${ADRESSE}?salle=${code}`);
const enCombat = () => (window as unknown as { __tapis?: { etat: () => { phase: string } | null } }).__tapis?.etat()?.phase === 'debout';
await Promise.all([A, B].map((x) => x.page.waitForFunction(enCombat, null, { timeout: 120_000 })));

interface Sonde { partis: [string, number, number][]; recus: [string, number, number][]; sortis: number; entres: number; trames: number }
const lire = (p: Page) => p.evaluate(() => structuredClone((window as unknown as { __fil: Sonde }).__fil));
const avant = await Promise.all([lire(A.page), lire(B.page)]), sortisAvant = base?.compte.sortis ?? 0, debut = Date.now();
// Un combat qui bouge : l'invité marche dans les deux sens, chacun touche un bouton de temps en temps.
const pressions = async (p: Page, touche: string, bouton: string) => {
  while (Date.now() - debut < Number(DUREE) * 1000) {
    await p.keyboard.down(touche); await p.waitForTimeout(700); await p.keyboard.up(touche); await p.waitForTimeout(600);
    await p.evaluate((b) => { document.querySelector<HTMLElement>(`[data-bouton="${b}"]`)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7 })); }, bouton).catch(() => undefined);
    await p.waitForTimeout(1500);
  }
};
const images = (p: Page) => p.evaluate((s: number) => new Promise<number>((ok) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < s * 1000) requestAnimationFrame(f); else ok(n / s); }; requestAnimationFrame(f); }), 10);
const [, , fA, fB] = await Promise.all([pressions(A.page, 'ArrowRight', 'jambes'), pressions(B.page, 'ArrowRight', 'preparer'), images(A.page), images(B.page)]);
await photo(A.page, '2-hote-combat'); await photo(B.page, '2-invite-combat');
const apres = await Promise.all([lire(A.page), lire(B.page)]), duree = (Date.now() - debut) / 1000;

/** Les messages d'un sens : temps de trajet et coupures à l'arrivée. */
function sens(lettre: 'h' | 'i', de: number, vers: number) {
  const parti = new Map(apres[de].partis.filter(([l]) => l === lettre).map(([, n, t]) => [n, t]));
  const recus = apres[vers].recus.slice(avant[vers].recus.length).filter(([l, , t]) => l === lettre && t <= debut + duree * 1000);
  const trajets = recus.flatMap(([, n, t]) => { const p = parti.get(n); return p === undefined ? [] : [t - p]; });
  const ecarts = recus.slice(1).map((x, k) => x[2] - recus[k][2]);
  return { envoyes: apres[de].partis.length - avant[de].partis.length, recus: recus.length, mediane: quantile(trajets, 0.5), p95: quantile(trajets, 0.95), max: quantile(trajets, 1), coupures: ecarts.filter((e) => e > L.commandeMaxS * 1000).length, pireEcart: quantile(ecarts, 1) };
}
const etats = sens('h', 0, 1), commandes = sens('i', 1, 0);
const octets = (k: number, q: 'sortis' | 'entres') => (apres[k][q] - avant[k][q]) / duree;
const recusS = octets(0, 'entres') + octets(1, 'entres');
const ligne = (nom: string, x: typeof etats) => `${nom} : ${x.mediane} ms en général, ${x.p95} ms à 95 %, ${x.max} ms au pire ; ${(x.envoyes / duree).toFixed(1)} envoyés/s, ${(x.recus / duree).toFixed(1)} reçus/s ; coupures > ${L.commandeMaxS * 1000} ms : ${x.coupures} (la plus longue ${x.pireEcart} ms)`;

// Quitter depuis la Pause de l'hôte : le salon affiche alors la mesure faite par le jeu lui-même.
const quitter = async (p: Page) => {
  await p.evaluate(() => (document.querySelector('#pause') as HTMLElement).click());
  await p.waitForSelector('[data-pause="sortie"]', { timeout: 10_000 });
  await p.evaluate(() => (document.querySelector('[data-pause="sortie"]') as HTMLElement).click());
  await p.waitForSelector('[data-tll="mesure"]', { timeout: 10_000 });
};
await quitter(A.page); await photo(A.page, '3-hote-mesure');
const jeuHote = (await A.page.evaluate(() => (document.querySelector('[data-tll="mesure"]') as HTMLElement).innerText)) ?? '';
await B.page.waitForTimeout(1500); await photo(B.page, '3-invite-fin');
await B.page.waitForTimeout(1500);
const reste = base ? JSON.stringify(base.arbre) : null;
const rapport = [
  `Fil « ${MODE} » · ${new Date().toLocaleString('fr-FR')} · combat mesuré ${duree.toFixed(0)} s · charge du Mac ${loadavg().map((x) => x.toFixed(0)).join(' / ')} · images par seconde : hôte ${fA.toFixed(0)}, invité ${fB.toFixed(0)}`,
  base ? `Base imitée : ${RETARD} ms par trajet, plus 0 à ${GIGUE} ms au hasard ; ${base.compte.clients} connexions en tout (2 = aucune refaite) ; ${base.compte.refus} refus${base.refuses.length ? ` (${base.refuses.join(' ; ')})` : ''} ; reste dans la base après le départ de l'hôte : ${reste}` : `Relais : ${RELAIS}`,
  ligne('États de l’hôte vers l’invité', etats), ligne('Commandes de l’invité vers l’hôte', commandes),
  `Données par seconde, au ras du réseau : l’hôte envoie ${octets(0, 'sortis').toFixed(0)} et reçoit ${octets(0, 'entres').toFixed(0)} octets ; l’invité envoie ${octets(1, 'sortis').toFixed(0)} et reçoit ${octets(1, 'entres').toFixed(0)} octets`,
  `Reçu par les deux téléphones : ${(recusS * 60 / 1e6).toFixed(2)} Mo par minute de combat`,
  ...(base ? [`Sorti de la base (ce que Firebase facture, sans le chiffrement) : ${((base.compte.sortis - sortisAvant) / duree * 60 / 1e6).toFixed(2)} Mo par minute (mesure comprenant le départ)`] : []),
  '', 'Ce que le jeu affiche dans le salon de l’hôte :', jeuHote, '', `Erreurs de page : ${erreurs.join(' | ') || 'aucune'}`,
].join('\n');
console.log(rapport); writeFileSync(`${SORTIE}/${MODE}-${new Date().toISOString().slice(11, 16).replace(':', 'h')}.txt`, `${rapport}\n`);
await A.fermer(); await B.fermer(); await base?.fermer(); web.close();
process.exit(0);
