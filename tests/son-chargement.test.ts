// Son au premier toucher (23/12/2026, suite de WBC-11) : le haut-parleur se prépare pendant la barre de chargement du jeu, plus
// au premier toucher dans les menus (gel de 0,8 s sur le Mac, `outils/mesure-son/premier-toucher.mjs`). Pas pendant le logo
// STUDIO COCOACH (le gel retarderait tout le chargement). Sur iPhone, le premier toucher doit toujours le relancer et jouer un
// son vide : sans ce geste, Safari le laisse muet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const memoire = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => memoire.get(k) ?? null,
  setItem: (k: string, v: string) => void memoire.set(k, v),
  removeItem: (k: string) => void memoire.delete(k),
};
// Pas de vrai téléchargement de bruitages après le déblocage (ni réseau, ni décodage) dans les tests.
(globalThis as Record<string, unknown>).fetch = undefined;
(globalThis as Record<string, unknown>).AudioBuffer = class {};

/** Un faux haut-parleur d'iPhone : créé « en attente » (suspended), il ne joue qu'une fois relancé pendant un toucher. */
let crees = 0, relances = 0, sonsVides = 0, enToucher = false, dernier: FauxContexte | null = null;
class FauxContexte {
  state = 'suspended';
  destination = {};
  constructor() { crees++; dernier = this; }
  // Hors d'un toucher, Safari refuse de le relancer (il reste en attente).
  resume() { relances++; if (enToucher) this.state = 'running'; return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  createBuffer() { return {}; }
  createBufferSource() { return { buffer: null, connect() {}, start() { sonsVides++; } }; }
}
(globalThis as Record<string, unknown>).window = { AudioContext: FauxContexte };

const { changerReglages, preparerSonAuChargement, brancherDeblocage, sonDebloque } = await import('../src/page/son');
const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

/** Des images à la main : chaque appel de `image()` dessine l'image suivante. */
function horloge() {
  const attente: (() => void)[] = [];
  return { apresDessin: (f: () => void) => void attente.push(f), image: () => { for (const f of attente.splice(0)) f(); }, enAttente: () => attente.length };
}

test('son coupé : rien n’est préparé pendant le chargement', () => {
  changerReglages({ son: false });
  const h = horloge();
  preparerSonAuChargement(() => true, () => false, h.apresDessin);
  h.image();
  assert.equal(crees, 0);
});

test('écran de chargement déjà parti : rien (le premier toucher l’ouvrira, comme avant)', () => {
  changerReglages({ son: true, volume: 0.7 });
  const h = horloge();
  preparerSonAuChargement(() => false, () => false, h.apresDessin);
  h.image();
  assert.equal(crees, 0);
  assert.equal(h.enAttente(), 0, 'il ne revient pas');
});

test('son allumé : pas pendant le logo, puis une seule fois dès que la barre de chargement est dessinée', () => {
  changerReglages({ son: true, volume: 0.7 });
  let logo = true;
  const h = horloge();
  preparerSonAuChargement(() => true, () => logo, h.apresDessin);
  h.image(); h.image(); h.image();
  assert.equal(crees, 0, 'le logo STUDIO COCOACH est encore là');
  logo = false;
  h.image();
  assert.equal(crees, 1);
  h.image();
  assert.equal(crees, 1, 'une seule fois');
  assert.equal(h.enAttente(), 0);
});

test('iPhone : le premier toucher relance le haut-parleur préparé et joue un son vide', () => {
  const ecouteurs = new Map<string, () => void>();
  const page = { hidden: false, addEventListener: (ev: string, f: () => void) => void ecouteurs.set(ev, f) } as unknown as Document;
  brancherDeblocage(page);
  assert.equal(sonDebloque(), false, 'personne n’a encore touché l’écran');
  assert.equal(dernier!.state, 'suspended', 'préparé pendant le chargement, mais en attente');
  const relancesAvant = relances;
  enToucher = true;
  ecouteurs.get('touchend')!();
  enToucher = false;
  assert.equal(crees, 1, 'le même haut-parleur, pas un second');
  assert.ok(relances > relancesAvant, 'relancé pendant le toucher');
  assert.equal(dernier!.state, 'running');
  assert.equal(sonsVides, 1, 'un son vide joué pendant le toucher (Safari le demande)');
  assert.equal(sonDebloque(), true);
});

test('le jeu le prépare au démarrage, après avoir branché le premier toucher', () => {
  const s = lire('src/page/main.ts');
  const i = s.indexOf('\npreparerSonAuChargement();');
  assert.ok(i > 0, 'appelé dans main.ts');
  assert.ok(i > s.indexOf('\nbrancherDeblocage();'), 'après brancherDeblocage');
});
