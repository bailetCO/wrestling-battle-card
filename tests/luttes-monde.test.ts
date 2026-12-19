// Le menu « Tapis Libre par défaut » et les Luttes du monde (validés par Corentin le 18/12/2026).
// Règles : src/moteur/luttes-monde.ts ; liste et textes : REGLES.primeTime.luttes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, etatLutte, filtrerLuttes, nbJouables, phraseDeblocage, trouverLutte } from '../src/moteur';

const L = REGLES.primeTime.luttes;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const l = (id: string) => trouverLutte(id)!;

test('les 12 luttes validées, la lutte olympique en premier', () => {
  assert.deepEqual(L.liste.map((x) => x.id), ['olympique', 'plage', 'laamb', 'sambo', 'universitaire', 'sumo', 'huile', 'bokh', 'culotte', 'gouren', 'kurash', 'chidaoba']);
  assert.equal(new Set(L.liste.map((x) => x.id)).size, L.liste.length);
});

test('le laamb et le sambo sont ouverts dès le début, gratuitement ; les autres par leur premier défi', () => {
  assert.equal(l('laamb').acces, 'depart');
  assert.equal(l('sambo').acces, 'depart');
  for (const x of L.liste.filter((y) => !['olympique', 'plage', 'laamb', 'sambo'].includes(y.id))) assert.equal(x.acces, 'aventure', x.id);
});

test('l’état d’une lutte : jouable, bientôt jouable, ou dans l’aventure', () => {
  assert.equal(etatLutte(l('olympique')), 'jouable');
  assert.equal(etatLutte(l('plage')), 'jouable');
  assert.equal(etatLutte(l('laamb')), 'bientot', 'ouverte, mais son combat n’existe pas encore');
  assert.equal(etatLutte(l('sumo')), 'aventure');
  assert.equal(etatLutte(l('sumo'), ['sumo']), 'bientot', 'premier défi réussi : ouverte');
  assert.equal(nbJouables(), 2);
  assert.equal(filtrerLuttes('jouables').length, 2);
  assert.equal(filtrerLuttes('decouvrir').length, L.liste.length - 2);
  assert.match(phraseDeblocage(l('sumo')), /classé sur le tapis.*mode histoire/); // deux chemins (19/12/2026)
});

test('les épisodes WATW sont des liens rangés dans la configuration (vides tant qu’ils ne sont pas sortis)', () => {
  for (const x of L.liste) for (const v of Object.values(x.episodes ?? {})) assert.match(String(v), /^https:\/\//, x.id);
});

test('le menu : Tapis Libre en grande tuile (seul bouton orange), Luttes du monde branchée', () => {
  const menu = lire('page/ecrans/menu-principal.ts');
  assert.match(menu, /pt-tapis[\s\S]*data-pt="tapis"/);
  assert.equal((menu.match(/pt-vif-bouton/g) ?? []).length, 1, 'un seul bouton orange sur le menu');
  assert.match(lire('page/ecrans/navigation.ts'), /REGLES\.primeTime\.luttes\.adresse\) return ecranLuttes\(\)/);
  assert.match(lire('page/ecrans/luttes.ts'), /coucherEcran\(page\)/);
});

test('l’écran Tapis Libre : quatre cartes, Contre l’ordinateur en orange, Entre amis ouvert à tous', () => {
  const TL = REGLES.primeTime.tapis;
  assert.equal(TL.adresse, '#tapis');
  assert.deepEqual(TL.cartes.map((c) => c.id), ['ordi', 'amis', 'entrainement', 'defi']);
  assert.notEqual(TL.cartes.find((c) => c.id === 'amis')?.bientot, true, 'le Tapis Libre à deux est ouvert à tous (Corentin, 19/12/2026)');
  const page = lire('page/ecrans/tapis-accueil.ts');
  assert.match(page, /coucherEcran\(page\)/);
  assert.match(page, /id === 'amis'\) return ecranSalonTapisLibre\(revenirTapis\)/, 'Entre amis ouvre le salon du Tapis Libre à deux');
  assert.match(page, /id === 'entrainement'\) return ouvrirTapisLibre\('libre', undefined, revenirTapis, \{ court: false/, 'l’entraînement guidé part tout de suite');
  assert.match(lire('page/ecrans/navigation.ts'), /REGLES\.primeTime\.tapis\.adresse\) return ecranTapis\(\)/);
  assert.match(lire('page/ecrans/menu-principal.ts'), /data-pt="tapis-ecran"/, 'le menu mène à l’écran Tapis Libre');
});
