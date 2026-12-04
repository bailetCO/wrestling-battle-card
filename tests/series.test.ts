// Séries de cartes, numéros de série, poids et styles (étape 1, 02/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES_POIDS, CHAMPIONS, LUTTEURS, NATIONS, POIDS_LUTTEURS, SERIE_NOEL } from '../src/moteur/config';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import {
  DOS_DEFAUT, TOTAL_BASE, TOTAL_NOEL, afficherStylePose, styleDe, stylePose, cartesHabillees, dosDe, gagnerStyle, lireStyles, numeroSerie, poidsDe, poserStyle, serieDe, stylesVides, texteNumero,
} from '../src/page/series';

test('séries : chaque carte est rangée dans la bonne série', () => {
  assert.equal(serieDe(LUTTEURS[0].id), 'base');
  assert.equal(serieDe(CHAMPIONS[0].id), 'base');
  assert.equal(serieDe('personnage'), 'personnage');
  assert.equal(serieDe('createur-quentin'), 'createurs');
  assert.equal(serieDe('noel-cocoach'), 'noel');
});

test('numéros : un par illustration (rareté de départ → Champion), sans doublon, de 1 au total', () => {
  // 120 lutteurs : 480 illustrations, moins les 96 des épiques et légendaires passées en classique (03/12/2026) ;
  // + 12 Champions du Monde ; + Darius et Cocoach.
  assert.equal(TOTAL_BASE, 384 + CHAMPIONS.length + 2);
  const vus = new Set<number>();
  for (const l of LUTTEURS) for (const r of ['commune', 'rare', 'epique', 'legendaire', 'champion'] as const) {
    const n = numeroSerie(l.id, r);
    if (!n || n.serie !== 'base') continue;
    assert.ok(!vus.has(n.numero)); vus.add(n.numero);
  }
  assert.equal(vus.size, 384);
  const premier = LUTTEURS.find((l) => l.nation === NATIONS[0].id && l.rarete !== 'epique' && l.rarete !== 'legendaire')!;
  assert.equal(numeroSerie(premier.id, premier.rarete)!.numero, 1);
  // Pas de numéro pour une rareté sans illustration (une carte Rare n'a pas d'illustration Commune).
  const rare = LUTTEURS.find((l) => l.rarete === 'rare')!;
  assert.equal(numeroSerie(rare.id, 'commune'), null);
  assert.equal(texteNumero({ numero: 7, total: 398 }), '007/398');
});

test('série Noël : 6 créateurs Champions maintenant, 42 numéros quand les 24 cartes seront là', () => {
  assert.equal(SERIE_NOEL.filter((c) => c.rarete === 'champion').length, 6);
  assert.deepEqual(numeroSerie('noel-sofiane', 'legendaire'), { serie: 'noel', numero: 7, total: 42 }); // 1er nouveau créateur : Légendaire puis Champion
  assert.equal(numeroSerie('noel-sofiane', 'champion')!.numero, 8);
  assert.equal(TOTAL_NOEL, 6 + 18 * 2);
  assert.deepEqual(numeroSerie('noel-cocoach', 'champion'), { serie: 'noel', numero: 1, total: 42 });
  assert.equal(numeroSerie('noel-christophe', 'champion')!.numero, 6);
});

test('poids : 2 lutteurs par catégorie dans chaque nation, catégories olympiques', () => {
  assert.equal(Object.keys(POIDS_LUTTEURS).length, LUTTEURS.length);
  for (const n of NATIONS) {
    const l = LUTTEURS.filter((x) => x.nation === n.id);
    for (const kg of CATEGORIES_POIDS) assert.equal(l.filter((x) => poidsDe(x.id) === kg).length, 2, `${n.id} ${kg} kg`);
  }
  assert.equal(poidsDe('personnage'), null);
});

test('styles : gagner, poser (une fois, pas sur sa propre série), retrouver dans la sauvegarde', () => {
  const e = stylesVides();
  assert.match(poserStyle(e, 'noel', 'usa-defenseur', true)!, /pas de style/);
  gagnerStyle(e, 'noel', 2);
  assert.match(poserStyle(e, 'noel', 'usa-defenseur', false)!, /possèdes pas/);
  assert.match(poserStyle(e, 'noel', 'noel-cocoach', true)!, /déjà ce style/);
  assert.equal(poserStyle(e, 'noel', 'usa-defenseur', true), null);
  assert.match(poserStyle(e, 'noel', 'usa-defenseur', true)!, /déjà ce style/);
  assert.equal(e.stock.noel, 1);
  assert.deepEqual(cartesHabillees(e, 'noel'), ['usa-defenseur']);
  // Sauvegarde : relue telle quelle ; les valeurs abîmées sont ignorées.
  const c = nouvelleCollection();
  c.stylesSerie = e;
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relue.stylesSerie, { stock: { noel: 1 }, poses: { 'usa-defenseur': 'noel' } });
  assert.deepEqual(lireStyles({ stock: { noel: -3, autre: 2 }, poses: { a: 'inconnu', b: 'noel' } }), { stock: {}, poses: { b: 'noel' } });
  assert.deepEqual(depuisSauvegarde({}).stylesSerie, { stock: {}, poses: {} });
});

test('dos de carte : celui de la série, sinon le dos habituel (même pour une carte habillée)', () => {
  assert.equal(dosDe('noel-cocoach'), 'ui/noel/dos.webp');
  assert.equal(dosDe(LUTTEURS[0].id), DOS_DEFAUT);
  assert.equal(dosDe('personnage'), DOS_DEFAUT);
  assert.equal(dosDe('createur-quentin'), DOS_DEFAUT);
});

test('style d\'événement posé : consommé, puis un des styles de la carte (affiché ou rangé)', () => {
  const e = stylesVides();
  gagnerStyle(e, 'noel', 1);
  assert.equal(poserStyle(e, 'noel', 'usa-defenseur', true), null);
  assert.equal(e.stock.noel, undefined); // le style est utilisé : il faut en gagner un autre
  assert.match(poserStyle(e, 'noel', 'japon', true)!, /pas de style/);
  assert.equal(styleDe(e, 'usa-defenseur'), 'noel');
  afficherStylePose(e, 'usa-defenseur', false); // le joueur choisit un style de Champion
  assert.equal(styleDe(e, 'usa-defenseur'), null);
  assert.equal(stylePose(e, 'usa-defenseur'), 'noel'); // la carte le garde
  assert.deepEqual(cartesHabillees(e, 'noel'), ['usa-defenseur']);
  assert.deepEqual(lireStyles(JSON.parse(JSON.stringify(e))).ranges, ['usa-defenseur']);
  afficherStylePose(e, 'usa-defenseur', true);
  assert.equal(styleDe(e, 'usa-defenseur'), 'noel');
  assert.equal(e.ranges, undefined);
  assert.deepEqual(lireStyles({ stock: {}, poses: { 'usa-defenseur': 'noel' }, ranges: ['usa-defenseur', 'autre', 3] }).ranges, ['usa-defenseur']);
});

test('cartes classiques (03/12/2026) : le style Noël ne s\'y pose pas ; un style déjà posé revient dans le stock', () => {
  const e = stylesVides();
  gagnerStyle(e, 'noel', 1);
  assert.match(poserStyle(e, 'noel', 'usa', true)!, /gardent toujours leur habillage/); // légendaire de la série de base
  assert.match(poserStyle(e, 'noel', 'classique-cocoach', true)!, /gardent toujours leur habillage/);
  assert.equal(e.stock.noel, 1);
  // Ancienne sauvegarde : Noël posé sur une légendaire de base (et rangé) → rendu au stock, plus posé.
  const relue = lireStyles({ stock: { noel: 2 }, poses: { usa: 'noel', 'usa-defenseur': 'noel' }, ranges: ['usa'] });
  assert.deepEqual(relue, { stock: { noel: 3 }, poses: { 'usa-defenseur': 'noel' } });
});

test('style Noël posé : l\'illustration choisie (une par rareté atteinte) reste celle qui s\'affiche', async () => {
  const { faceSerie } = await import('../src/page/carte-serie');
  const { apparenceDe } = await import('../src/page/portrait');
  const def = LUTTEURS.find((l) => Object.keys(apparenceDe(l)?.images ?? {}).length >= 2)!;
  assert.ok(def, 'un lutteur avec plusieurs illustrations');
  const images = apparenceDe(def).images!;
  const [ancienne, actuelle] = Object.keys(images) as (keyof typeof images)[];
  const face = (ill?: typeof ancienne) => faceSerie(ill ? { ...def, illustration: ill } : def, actuelle, { style: 'noel', uid: 't' });
  assert.ok(face(ancienne).includes(images[ancienne]!), 'illustration choisie');
  assert.ok(!face(ancienne).includes(`src="${images[actuelle]}"`));
  assert.ok(face().includes(images[actuelle]!), 'sans choix : celle de la rareté actuelle');
});
