// Le glossaire des prises (onglet « Prises » des Réglages, Corentin, 19/12/2026). Règles : src/moteur/glossaire-cartes.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTIONS, REGLES, type IdAction } from '../src/moteur';
import { FAMILLES, entreeGlossaire, famillesBattues, famillesGagnantes, glossaireCartes, tutoPourAction } from '../src/moteur/glossaire-cartes';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('qui bat qui : les règles du combat de cartes', () => {
  assert.deepEqual(famillesBattues('attaque'), ['feinte']);
  assert.deepEqual(famillesBattues('defense'), ['attaque']);
  assert.deepEqual(famillesBattues('contre'), ['attaque', 'defense']); // le contre prend l'attaque
  assert.deepEqual(famillesBattues('feinte'), ['defense', 'contre']);
  assert.deepEqual(famillesGagnantes('attaque'), ['defense', 'contre']);
  assert.deepEqual(famillesGagnantes('defense'), ['contre', 'feinte']);
  assert.deepEqual(famillesGagnantes('contre'), ['feinte']);
  assert.deepEqual(famillesGagnantes('feinte'), ['attaque']);
});

test('aucune famille ne se bat elle-même, et chaque famille bat et perd contre quelqu’un', () => {
  for (const f of FAMILLES) {
    assert.ok(!famillesBattues(f).includes(f), f);
    assert.ok(famillesBattues(f).length > 0 && famillesGagnantes(f).length > 0, f);
  }
});

test('chaque action du jeu est dans le glossaire, une seule fois, avec les chiffres de la configuration', () => {
  const g = glossaireCartes();
  const ids = g.flatMap((x) => x.actions.map((a) => a.id));
  assert.equal(ids.length, Object.keys(ACTIONS).length);
  assert.equal(new Set(ids).size, ids.length);
  for (const x of g) for (const a of x.actions) {
    assert.equal(a.cout, ACTIONS[a.id].cout, a.id);
    assert.equal(a.points, ACTIONS[a.id].points, a.id);
    assert.equal(a.nom, ACTIONS[a.id].nom, a.id);
  }
});

test('le glossaire est rangé par famille (attaque, défense, contre, feinte), puis par coût croissant', () => {
  const g = glossaireCartes();
  assert.deepEqual(g.map((x) => x.groupe), ['attaque', 'defense', 'contre', 'feinte', 'hors']);
  for (const x of g) {
    for (let i = 1; i < x.actions.length; i++) assert.ok(x.actions[i - 1].cout <= x.actions[i].cout, `${x.groupe} : ${x.actions[i].id}`);
    if (x.groupe !== 'hors') for (const a of x.actions) assert.equal(ACTIONS[a.id].famille, x.groupe);
  }
});

test('la Fuite stratégique est à part : elle évite tout, sans rien battre', () => {
  const f = entreeGlossaire('fuite');
  assert.equal(f.groupe, 'hors');
  assert.deepEqual(f.bat, []);
  assert.deepEqual(f.battuePar, []);
  assert.ok(f.pourTous);
});

test('le Matraquage bat toujours le Tricotage', () => {
  assert.deepEqual(entreeGlossaire('matraquage').batAussi, ['tricotage']);
  assert.deepEqual(entreeGlossaire('tricotage').battueAussiPar, ['matraquage']);
  assert.ok(entreeGlossaire('tricotage').pourTous);
  assert.ok(!entreeGlossaire('double_jambe').pourTous);
});

test('Essayer : le premier tutoriel ouvert qui fait jouer l’action, sinon aucun', () => {
  const tutos = [
    { id: 'arene', actions: ['defense', 'feinte'] as IdAction[], ouvert: true },
    { id: 'combos', actions: ['sprawl', 'feinte'] as IdAction[], ouvert: true },
    { id: 'infini', actions: ['parade'] as IdAction[], ouvert: false },
  ];
  assert.equal(tutoPourAction('feinte', tutos), 'arene');
  assert.equal(tutoPourAction('sprawl', tutos), 'combos');
  assert.equal(tutoPourAction('parade', tutos), null); // tutoriel fermé
  assert.equal(tutoPourAction('german_suplex', tutos), null);
});

test('l’écran Réglages : son adresse est libre, ses onglets et ses textes sont dans la configuration', () => {
  const T = REGLES.primeTime.reglagesEcran;
  assert.equal(T.adresse, '#reglages');
  assert.deepEqual(T.onglets.map((o) => o.id), ['son', 'affichage', 'jeu', 'compte', 'prises']);
  for (const f of [...FAMILLES, 'hors'] as const) assert.ok(T.groupes[f], f);
  const nav = lire('page/ecrans/navigation.ts');
  assert.equal((nav.match(/reglagesEcran\.adresse/g) ?? []).length, 1);
  assert.ok(!/'#reglages'/.test(nav), 'l’adresse vient de la configuration');
});
