// La Carte en grand du monde ouvert : styles, île montrée, liste « À faire », archipel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { aFaireCarte, cadreDe, ilesArchipel, lieuDeCarte, lireStyleCarte, styleCarteSuivant } from '../src/moteur/carte-monde';
import { escales } from '../src/moteur/voyage';
import { LIEUX } from '../src/monde/lieux';

test('style de la Carte : la maquette par défaut, le petit bouton fait le tour des trois styles', () => {
  assert.equal(lireStyleCarte(undefined), 'maquette');
  assert.equal(lireStyleCarte('n’importe quoi'), 'maquette');
  assert.equal(lireStyleCarte('hologramme'), 'hologramme');
  assert.equal(styleCarteSuivant(undefined), 'parchemin');
  assert.equal(styleCarteSuivant('parchemin'), 'hologramme');
  assert.equal(styleCarteSuivant('hologramme'), 'maquette');
});

test('île montrée : sur une île, le joueur là où il est ; dans une maison, l’île dehors et le joueur à sa porte', () => {
  assert.deepEqual(lieuDeCarte(LIEUX, { lieu: 'ile', x: 3, z: 4 }), { lieu: 'ile', joueur: { x: 3, z: 4 } });
  const forge = LIEUX.ile.objets.find((o) => o.id === 'forge')!;
  assert.deepEqual(lieuDeCarte(LIEUX, { lieu: 'forge', x: 0, z: 0 }), { lieu: 'ile', joueur: { x: forge.porte.x, z: forge.porte.z } });
  const pont = LIEUX.ile.objets.find((o) => o.id === 'pont-montagne')!;
  assert.deepEqual(lieuDeCarte(LIEUX, { lieu: 'pont-montagne', x: 0, z: 5 }), { lieu: 'ile', joueur: { x: pont.porte.x, z: pont.porte.z } });
  assert.deepEqual(lieuDeCarte(LIEUX, { lieu: 'inconnu', x: 0, z: 0 }), { lieu: 'ile', joueur: null });
});

test('liste « À faire » : le cadeau du jour d’abord, puis les récompenses, puis le Défi ; rien quand tout est fait', () => {
  const tout = aFaireCarte({ cadeau: true, aOuvrir: 2, defi: 'neuf' }, LIEUX, 'ile');
  assert.equal(tout[0].raison, 'Cadeau du jour');
  assert.ok(tout.some((x) => /défier/.test(x.raison)));
  assert.ok(tout.some((x) => /2 récompenses à ouvrir \(à l’intérieur\)/.test(x.raison)), 'le Coffre du Vestiaire se signale sur sa maison');
  for (let i = 1; i < tout.length; i++) assert.ok(tout[i - 1].rang <= tout[i].rang, 'triée de la plus urgente à la moins urgente');
  assert.deepEqual(aFaireCarte({ cadeau: false, aOuvrir: 0, defi: 'fait' }, LIEUX, 'ile'), []);
});

test('liste « À faire » : un personnage qui attend le joueur y est, sauf s’il est caché', () => {
  const e = { cadeau: false, aOuvrir: 0, persos: ['maman-coco'] };
  assert.deepEqual(aFaireCarte(e, LIEUX, 'ile').map((x) => x.id), ['maman-coco']);
  assert.deepEqual(aFaireCarte(e, LIEUX, 'ile', new Set(['maman-coco'])), []);
});

test('archipel : le joueur est « ici », une île dont le pont est fermé dit pourquoi, le bateau absent aussi', () => {
  const iles = ilesArchipel(escales(undefined, false), 'ile');
  assert.equal(iles.length, REGLES.monde.carteGrande.archipel.length);
  assert.equal(iles.find((i) => i.lieu === 'ile')!.etat, 'ici');
  const montagne = iles.find((i) => i.lieu === 'montagne')!;
  assert.equal(montagne.etat, 'fermee'); assert.match(montagne.pourquoi, /pont/); assert.equal(montagne.lien, 'pont');
  assert.match(iles.find((i) => i.lieu === 'lutteurs')!.pourquoi, /tous les ponts/);
  assert.match(iles.find((i) => i.lieu === 'evenement')!.pourquoi, /bateau/);
  const ouvertes = ilesArchipel(escales({ 'pont-montagne': 9 }, true), 'montagne');
  assert.equal(ouvertes.find((i) => i.lieu === 'montagne')!.etat, 'ici');
  assert.equal(ouvertes.find((i) => i.lieu === 'ile')!.etat, 'ouverte');
  assert.equal(ouvertes.find((i) => i.lieu === 'evenement')!.etat, 'ouverte');
});

test('toutes les îles de l’archipel ont une côte à dessiner', () => {
  for (const a of REGLES.monde.carteGrande.archipel) {
    const c = LIEUX[a.lieu]?.terrain?.contour;
    assert.ok(c && c.length > 8, `${a.lieu} : pas de côte`);
    const k = cadreDe(c!); assert.ok(k.l > 0 && k.p > 0);
  }
});
