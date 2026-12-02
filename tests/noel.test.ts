// Événement de Noël (étape 3 des séries, 02/12/2026) : quête de la semaine, boutique de Noël,
// cadeaux d'événement (style, carte, booster du 24) et sauvegarde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_NOEL, EVENEMENT_NOEL } from '../src/moteur/config';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { acheterNoel, evenementNoelEnCours, lireNoel, noterNoel, queteNoelDu } from '../src/page/noel';
import { ajouterCredit } from '../functions/src/regles';
import { CALENDRIER_AVENT, creditEvenement } from '../functions/src/evenements-regles';
import { appliquerPortefeuille } from '../src/page/portefeuille';

const T0 = new Date('2026-12-02T10:00:00Z');
const victoire = { type: 'combat', mode: 'arene', gagne: true, niveau: null, auto: false, tombe: false, ecart: 0 } as never;
const defaite = { type: 'combat', mode: 'arene', gagne: false, niveau: null, auto: false, tombe: false, ecart: 0 } as never;
const enLigne = { type: 'combat', mode: 'enLigne', gagne: true, niveau: null, auto: false, tombe: false, ecart: 0 } as never;

test('Noël : une quête par semaine, du 1er au 24 décembre, sans trou', () => {
  assert.ok(evenementNoelEnCours('2026-12-01') && evenementNoelEnCours('2026-12-24'));
  assert.ok(!evenementNoelEnCours('2026-11-30') && !evenementNoelEnCours('2026-12-25'));
  for (let j = 1; j <= 24; j++) assert.ok(queteNoelDu(`2026-12-${String(j).padStart(2, '0')}`), `jour ${j}`);
  assert.equal(queteNoelDu('2026-12-25'), null);
  assert.equal(queteNoelDu('2026-12-08')!.id, 'noel-s2');
});

test('quête de Noël : victoires comptées, défaites non, récompense une seule fois (style)', () => {
  const c = nouvelleCollection();
  for (let i = 0; i < 9; i++) assert.equal(noterNoel(c, victoire, '2026-12-03', () => 0), null);
  assert.equal(noterNoel(c, defaite, '2026-12-03', () => 0), null);
  const g = noterNoel(c, victoire, '2026-12-03', () => 0)!;
  assert.equal(g.style, true);
  assert.equal(c.stylesSerie.stock.noel, 1);
  assert.equal(noterNoel(c, victoire, '2026-12-03', () => 0), null); // déjà réussie
  assert.equal(c.stylesSerie.stock.noel, 1);
});

test('quête de Noël : boosters puis carte Noël (une nouvelle si possible) ; en ligne seulement en semaine 3', () => {
  const c = nouvelleCollection();
  const g = noterNoel(c, { type: 'booster', n: 6 } as never, '2026-12-10', () => 0)!;
  assert.equal(g.style, false);
  const id = g.boosters[0].cartes[0];
  assert.ok(id.startsWith('noel-'));
  assert.deepEqual(g.boosters[0].nouvelles, [id]);
  assert.equal(noterNoel(c, victoire, '2026-12-16', () => 0), null);
  assert.equal(c.noel.progres['noel-s3'] ?? 0, 0);
  noterNoel(c, enLigne, '2026-12-16', () => 0);
  assert.equal(c.noel.progres['noel-s3'], 1);
});

test('boutique de Noël : fermée, trop chère, puis achat d\'un style et d\'une carte', () => {
  const c = nouvelleCollection();
  c.dollars = EVENEMENT_NOEL.prixStyle + EVENEMENT_NOEL.prixCarte;
  assert.ok('erreur' in acheterNoel(c, 'style', '2026-12-05', false, () => 0));
  assert.ok('erreur' in acheterNoel(c, 'style', '2026-12-26', true, () => 0));
  assert.ok(!('erreur' in acheterNoel(c, 'style', '2026-12-05', true, () => 0)));
  assert.equal(c.stylesSerie.stock.noel, 1);
  const r = acheterNoel(c, 'carte', '2026-12-05', true, () => 0);
  assert.ok('booster' in r && r.booster!.cartes[0].startsWith('noel-'));
  assert.equal(c.dollars, 0);
  assert.match((acheterNoel(c, 'style', '2026-12-05', true, () => 0) as { erreur: string }).erreur, /500 pièces/);
});

test('sauvegarde Noël : relue telle quelle, valeurs abîmées ignorées', () => {
  const c = nouvelleCollection();
  noterNoel(c, victoire, '2026-12-03', () => 0);
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).noel, { progres: { 'noel-s1': 1 }, faites: [] });
  assert.deepEqual(lireNoel({ progres: { 'noel-s1': -2, inconnu: 4, 'noel-s2': 3 }, faites: ['noel-s1', 'triche', 3] }), { progres: { 'noel-s2': 3 }, faites: ['noel-s1'] });
  assert.deepEqual(depuisSauvegarde({}).noel, { progres: {}, faites: [] });
});

test('cadeaux d\'événement Noël : style, carte, et booster du 24 (2 cartes + 1 style)', () => {
  const c = (cadeau: string) => creditEvenement({ cadeau: cadeau as never, titre: 'Noël', quantite: 1, carte: '' });
  assert.equal(c('style-noel').stylesNoel, 1);
  assert.equal(c('carte-noel').cartesNoel, 1);
  assert.equal(c('booster-noel').cartesNoel, 2);
  assert.equal(c('booster-noel').stylesNoel, 1);
  assert.ok(JSON.stringify(CALENDRIER_AVENT).includes('booster-noel'));
  const col = nouvelleCollection();
  const p = ajouterCredit(null, c('booster-noel'), 'evt-noel-24', T0);
  const recus = appliquerPortefeuille(col, p, () => 0);
  assert.equal(recus.length, 1);
  assert.equal(col.stylesSerie.stock.noel, 1);
  assert.equal(CARTES_NOEL.filter((l) => (col.exemplaires[l.id] ?? 0) > 0).length, 2); // 2 cartes différentes
});
