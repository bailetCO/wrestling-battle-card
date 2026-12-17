// Filtres de l'écran Fusion (signalement de Mathis, 10/12/2026) : src/page/fusion-filtres.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { corrigerFiltres, filtreActif, filtrerFusion, nomCorrespond, normaliserNom, raretesPresentes, seriesPresentes, type FiltresFusion } from '../src/page/fusion-filtres';
import { NOM_SERIE_FILTRE, SERIES_ORDRE, type IdSerie } from '../src/page/series';
import type { NiveauCarte } from '../src/moteur';

type C = { nom: string; niv: NiveauCarte; serie: IdSerie };
const niv = (c: C) => c.niv, serie = (c: C) => c.serie;
// Dans l'ordre de l'écran (prêtes d'abord…), qui doit être gardé.
const CARTES: C[] = [
  { nom: 'Éric Durand', niv: 'rare', serie: 'base' },
  { nom: 'Abdulrashid Sadulaev', niv: 'champion', serie: 'base' },
  { nom: 'Père Noël', niv: 'commune', serie: 'noel' },
  { nom: 'Jordan Burroughs', niv: 'rare', serie: 'ny' },
  { nom: 'Kyle Snyder', niv: 'epique', serie: 'beach' },
];
const f = (x: Partial<FiltresFusion> = {}): FiltresFusion => ({ rarete: 'toutes', serie: 'toutes', recherche: '', ...x });
const noms = (l: C[]) => l.map((c) => c.nom);

test('fusion, recherche : accents, majuscules et signes ignorés', () => {
  assert.equal(normaliserNom("Éric O'Neil"), 'ericoneil');
  assert.ok(nomCorrespond('Éric Durand', 'eric'));
  assert.ok(nomCorrespond('Éric Durand', 'ÉRIC'));
  assert.ok(nomCorrespond('Père Noël', 'pere noel'));
  assert.ok(nomCorrespond('Abdulrashid Sadulaev', 'sadu'));
  assert.ok(!nomCorrespond('Kyle Snyder', 'eric'));
});

test('fusion, recherche : vide ou faite d’espaces, elle garde tout', () => {
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ recherche: '' }), niv, serie)), noms(CARTES));
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ recherche: '   ' }), niv, serie)), noms(CARTES));
});

test('fusion, rareté : la rareté actuelle (fusion comprise), Champion compris', () => {
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ rarete: 'rare' }), niv, serie)), ['Éric Durand', 'Jordan Burroughs']);
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ rarete: 'champion' }), niv, serie)), ['Abdulrashid Sadulaev']);
});

test('fusion, série : seulement les cartes de la série choisie', () => {
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ serie: 'ny' }), niv, serie)), ['Jordan Burroughs']);
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ serie: 'base' }), niv, serie)), ['Éric Durand', 'Abdulrashid Sadulaev']);
});

test('fusion : les filtres se cumulent et gardent l’ordre de l’écran', () => {
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ serie: 'base', rarete: 'rare', recherche: 'eric' }), niv, serie)), ['Éric Durand']);
  assert.deepEqual(noms(filtrerFusion(CARTES, f({ serie: 'base', rarete: 'rare', recherche: 'snyder' }), niv, serie)), []);
  assert.deepEqual(noms(filtrerFusion([...CARTES].reverse(), f({ rarete: 'rare' }), niv, serie)), ['Jordan Burroughs', 'Éric Durand']);
});

test('fusion : seulement les raretés présentes, de Commune à Champion', () => {
  assert.deepEqual(raretesPresentes(CARTES, niv), ['commune', 'rare', 'epique', 'champion']);
});

test('fusion : seulement les séries présentes, dans l’ordre habituel ; une série nouvelle se met au bout', () => {
  assert.deepEqual(seriesPresentes(CARTES, serie), ['base', 'noel', 'beach', 'ny']);
  const future = [...CARTES, { nom: 'X', niv: 'rare' as const, serie: 'japon' as IdSerie }];
  assert.deepEqual(seriesPresentes(future, serie), ['base', 'noel', 'beach', 'ny', 'japon']);
  // Chaque série du jeu a son nom court de bouton (le type oblige à en donner un à toute nouvelle série).
  for (const s of SERIES_ORDRE) assert.ok(NOM_SERIE_FILTRE[s], s);
});

test('fusion : un filtre qui n’a plus de carte revient à « Toutes »', () => {
  const x = f({ rarete: 'legendaire', serie: 'classique', recherche: 'eric' });
  corrigerFiltres(x, raretesPresentes(CARTES, niv), seriesPresentes(CARTES, serie));
  assert.deepEqual(x, f({ recherche: 'eric' }));
  const y = f({ rarete: 'rare', serie: 'ny' });
  corrigerFiltres(y, raretesPresentes(CARTES, niv), seriesPresentes(CARTES, serie));
  assert.deepEqual(y, f({ rarete: 'rare', serie: 'ny' }));
});

test('fusion : un filtre est « actif » dès qu’il retire des cartes', () => {
  assert.equal(filtreActif(f()), false);
  assert.equal(filtreActif(f({ recherche: '  ' })), false);
  assert.equal(filtreActif(f({ rarete: 'rare' })), true);
  assert.equal(filtreActif(f({ serie: 'noel' })), true);
  assert.equal(filtreActif(f({ recherche: 'eric' })), true);
});

test('fusion : les deux écrans utilisent les filtres, et « Tout fusionner » ne prend que les cartes filtrées', () => {
  const page = readFileSync('src/page/ecrans/collection.ts', 'utf8'), forge = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  for (const [nom, src] of [['ancienne page', page], ['Forge', forge]] as const) {
    assert.ok(src.includes('filtrerFusion('), `${nom} : filtres absents`);
    assert.ok(src.includes('FILTRES_FUSION'), `${nom} : filtres non gardés`);
  }
  // La Forge montre aussi les cartes New York (oubliées avant le 17/12/2026).
  assert.ok(/const cartesFusion[^\n]*CARTES_NY/.test(forge), 'Forge : cartes New York absentes');
});
