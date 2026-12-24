// L'option de l'animation calculée du Tapis Libre (WBC-ANIM, étape 1 ; Corentin, 23/12/2026 : « derrière une option éteinte »).
// Éteinte par défaut ; réservée à l'administrateur reconnu sur ce téléphone (ou à l'adresse locale du Mac, pour les mesures) ; gardée
// sur l'appareil, jamais dans la sauvegarde ; éteinte, la scène du Tapis Libre reçoit exactement ce qu'elle recevait avant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';

const O = REGLES.combat3d.tapisLibre.animCouches.option;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

async function avecPage(hote: string, f: (m: typeof import('../src/page/anim-option'), stock: Map<string, string>) => void) {
  const g = globalThis as Record<string, unknown>, avant = { localStorage: g.localStorage, location: g.location }, stock = new Map<string, string>();
  g.localStorage = { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => void stock.set(k, v), removeItem: (k: string) => void stock.delete(k) };
  g.location = { search: '', hostname: hote, href: `https://${hote}/` };
  try { f(await import('../src/page/anim-option'), stock); } finally { Object.assign(g, avant); }
}

test('l’option est éteinte par défaut ; elle s’allume et s’éteint sur l’appareil', () => avecPage('localhost', (m, stock) => {
  assert.equal(m.animCouchesChoisie(), false); assert.deepEqual(m.optionsAnim(), {});
  assert.equal(m.choisirAnimCouches(true), true); assert.equal(stock.get(O.cle), '1'); assert.deepEqual(m.optionsAnim(), { couches: true });
  assert.equal(m.choisirAnimCouches(false), false); assert.equal(stock.has(O.cle), false, 'éteint : le réglage est effacé'); assert.deepEqual(m.optionsAnim(), {});
}));

test('un joueur ordinaire n’a jamais l’animation calculée, même avec le réglage sur son appareil', () => avecPage('bailetco.github.io', (m, stock) => {
  stock.set(O.cle, '1');
  assert.equal(m.animCouchesChoisie(), false); assert.deepEqual(m.optionsAnim(), {});
}));

test('l’administrateur reconnu, en ligne : l’option s’allume ; après un changement de compte, elle ne marche plus', async () => {
  const { changerSession } = await import('../src/page/firebase'), regles = await import('../functions/src/regles');
  const compte = (uid: string, email: string) => ({ uid, jeton: `x.${btoa(JSON.stringify({ email, email_verified: true }))}.x`, renouvellement: 'r', expire: Date.now() + 3.6e6, compte: { email } }) as unknown as Parameters<typeof changerSession>[0];
  // L'adresse de l'administrateur n'est pas écrite ici : le test ajoute la sienne, le temps du test.
  const liste = regles.ADMINS as unknown as string[], essai = 'admin-essai@exemple.fr'; liste.push(regles.empreinte(essai));
  try {
    await avecPage('bailetco.github.io', (m, stock) => {
      stock.set(O.cle, '1');
      changerSession(compte('u1', essai)); assert.deepEqual(m.optionsAnim(), {}, 'fiche pas encore vérifiée sur ce téléphone');
      stock.set('wbc-admin', 'u1'); assert.equal(m.animCouchesChoisie(), true); assert.deepEqual(m.optionsAnim(), { couches: true });
      assert.equal(m.choisirAnimCouches(false), false); assert.deepEqual(m.optionsAnim(), {}); m.choisirAnimCouches(true);
      changerSession(compte('u2', 'joueur@exemple.fr')); assert.deepEqual(m.optionsAnim(), {}, 'un autre compte sur le même téléphone');
      changerSession(null); assert.deepEqual(m.optionsAnim(), {});
    });
  } finally { liste.pop(); }
});

test('l’adresse des mesures : ?anim=couches et ?sondePieds, rien d’autre', async () => {
  const { demandeAnim } = await import('../src/page/anim-option');
  assert.deepEqual(demandeAnim('?mesure&anim=couches'), { couches: true, sondePieds: false, finition: null });
  assert.deepEqual(demandeAnim('?mesure&sondePieds'), { couches: false, sondePieds: true, finition: null });
  assert.deepEqual(demandeAnim('?mesure&anim=couches&finition=2'), { couches: true, sondePieds: false, finition: 2 });
  for (const r of ['', '?', '?anim', '?anim=oui', '?anim=couchesX', '?mesure', '?finition', '?finition=x', '?finition=12']) assert.deepEqual(demandeAnim(r), { couches: false, sondePieds: false, finition: null }, r);
});

test('l’interrupteur est dans Réglages › Jeu, pour l’administrateur seulement ; la scène ne lit ni l’adresse ni le réglage', () => {
  const r = lire('page/ecrans/reglages.ts');
  assert.match(r, /\$\{adminConnu\(\) \? bascule\('data-rg-anim'/);
  assert.match(r, /basculer\(page, '\[data-rg-anim\]'/);
  for (const f of ['monde/scene-tapis-libre.ts', 'monde/anim-couches.ts', 'moteur/anim-couches.ts']) assert.doesNotMatch(lire(f), /localStorage|location\./, f);
  assert.match(lire('monde/scene-tapis-libre.ts'), /const couches = o\.couches \? creerCouches\(/);
  for (const f of ['page/ecrans/tapis-libre.ts', 'page/ecrans/tapis-libre-ligne.ts']) assert.match(lire(f), /\.\.\.optionsAnim\(\)/, f);
});

// La sensation de vitesse d'un geste (essai n° 3, 24/12/2026) : même porte, éteinte par défaut, un réglage à trois positions.
const OV = REGLES.combat3d.tapisLibre.vitesseGeste.option;

test('la vitesse des gestes est normale par défaut ; traînée ou étirement se gardent sur l’appareil', () => avecPage('localhost', (m, stock) => {
  assert.equal(m.vitesseChoisie(), null); assert.deepEqual(m.optionsAnim(), {});
  assert.equal(m.choisirVitesse('trainee'), 'trainee'); assert.equal(stock.get(OV.cle), 'trainee'); assert.deepEqual(m.optionsAnim(), { vitesse: 'trainee' });
  assert.equal(m.choisirVitesse('etirement'), 'etirement'); assert.deepEqual(m.optionsAnim(), { vitesse: 'etirement' });
  m.choisirAnimCouches(true); assert.deepEqual(m.optionsAnim(), { vitesse: 'etirement', couches: true }, 'les deux essais ensemble'); m.choisirAnimCouches(false);
  assert.equal(m.choisirVitesse(null), null); assert.equal(stock.has(OV.cle), false, 'normal : le réglage est effacé'); assert.deepEqual(m.optionsAnim(), {});
  stock.set(OV.cle, 'autre chose'); assert.equal(m.vitesseChoisie(), null); assert.deepEqual(m.optionsAnim(), {});
}));

test('un joueur ordinaire n’a jamais l’effet de vitesse, même avec le réglage sur son appareil', () => avecPage('bailetco.github.io', (m, stock) => {
  stock.set(OV.cle, 'trainee');
  assert.equal(m.vitesseChoisie(), null); assert.deepEqual(m.optionsAnim(), {}); assert.equal(m.choisirVitesse('etirement'), null); assert.deepEqual(m.optionsAnim(), {});
}));

test('l’adresse : ?vitesse=trainee ou ?vitesse=etirement, rien d’autre', async () => {
  const { demandeVitesse } = await import('../src/page/anim-option');
  assert.equal(demandeVitesse('?mesure&vitesse=trainee'), 'trainee'); assert.equal(demandeVitesse('?vitesse=etirement&mesure'), 'etirement');
  for (const r of ['', '?', '?vitesse', '?vitesse=', '?vitesse=1', '?vitesse=traineeX', '?trainee', '?anim=trainee', '?mesure']) assert.equal(demandeVitesse(r), null, r);
});

test('le réglage à trois positions est dans Réglages › Jeu, pour l’administrateur seulement', () => {
  const r = lire('page/ecrans/reglages.ts');
  assert.match(r, /\$\{adminConnu\(\) \? ligneLien\('data-rg-vitesse'/);
  assert.match(r, /choisirVitesse\(effetSuivant\(vitesseChoisie\(\)\)\)/);
  assert.match(lire('monde/scene-tapis-libre.ts'), /creerVitesseGeste\(scene, lutteurs, m, o\.vitesse\)/);
});
