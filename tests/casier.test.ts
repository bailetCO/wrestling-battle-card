// L'écran « Mon lutteur », étape 1 (maquette validée par Corentin le 18/12/2026).
// Règles : src/moteur/casier.ts ; textes : REGLES.primeTime.lutteur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, compteCasier, filtrerCasier, objetPorte, objetsCasier, trouverSkin, type Skin } from '../src/moteur';

const L = REGLES.primeTime.lutteur;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const cocoach = trouverSkin('cocoach') as Skin;

test('les tenues sont toutes montrées, gagnées ou à gagner, dans l’ordre du casier', () => {
  const o = objetsCasier(undefined, [], null);
  assert.deepEqual(o.map((x) => x.tenue), [...REGLES.tenues.liste]);
  assert.equal(o[0].etat, 'porte', 'la tenue de base est portée au départ');
  assert.ok(o.slice(1).every((x) => x.etat === 'bloque'));
  assert.equal(o[1].condition, REGLES.tenues.conditions.sport, 'une tenue à gagner dit comment la gagner');
});

test('un skin porté remplace la tenue : un seul objet porté', () => {
  const o = objetsCasier({ debloquees: ['aventure', 'sport'], portee: 'sport', aAnnoncer: [] }, [cocoach], 'cocoach');
  assert.equal(o.filter((x) => x.etat === 'porte').length, 1);
  assert.equal(objetPorte(o)?.skin, 'cocoach');
  assert.equal(o.find((x) => x.tenue === 'sport')?.etat, 'gagne');
});

test('les filtres et le compteur', () => {
  const o = objetsCasier({ debloquees: ['aventure', 'sport'], portee: 'aventure', aAnnoncer: [] }, [cocoach], null);
  assert.equal(filtrerCasier(o, 'tout').length, REGLES.tenues.liste.length + 1);
  assert.equal(filtrerCasier(o, 'personnes').length, 1);
  assert.equal(filtrerCasier(o, 'tenues').length, REGLES.tenues.liste.length);
  assert.deepEqual(compteCasier(o), { gagnes: 3, total: REGLES.tenues.liste.length + 1 });
});

test('les célébrations sont les gestes de victoire déjà animés du Tapis Libre', () => {
  const scene = lire('monde/scene-tapis-libre.ts');
  for (const c of L.celebrations) assert.ok(scene.includes(`'${c.id}'`), `${c.id} existe dans le Tapis Libre`);
});

test('l’écran est branché : adresse, Prime Time couché, entrée par le rond du coach', () => {
  assert.equal(L.adresse, '#lutteur');
  assert.deepEqual(L.onglets.map((o) => o.id), ['apparence', 'tenues', 'celebrations', 'profil']);
  const page = lire('page/ecrans/lutteur.ts');
  assert.match(page, /pt-lutteur pt-ecran/);
  assert.match(page, /coucherEcran\(page\)/);
  assert.match(lire('page/ecrans/navigation.ts'), /REGLES\.primeTime\.lutteur\.adresse\) return ecranLutteur\(\)/);
  assert.match(lire('page/ecrans/menu-principal.ts'), /class="pt-coach" href="\$\{REGLES\.primeTime\.lutteur\.adresse\}"/);
});

test('le Menu du mode histoire ouvre la Pause, qui mène au menu Prime Time', () => {
  assert.match(lire('page/ecrans/monde.ts'), /\[data-menus\][^\n]*ouvrirPause\(pauseDuMonde\(\)\)/);
  assert.match(lire('page/pause.ts'), /ouvrirMenuPrincipal\(\)/);
});
