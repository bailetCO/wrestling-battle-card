// Les stands d'événement et les objets Yalouz (src/moteur/stands.ts) : un test par règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENT_NEMEA, OBJETS_CLASSIQUES, OBJETS_YALOUZ, REGLES, STANDS, TOUS_LES_OBJETS, bonusSerie, resultatFusionObjet, lireObjet, objetsDuStand, prixAuStand, refusStand, standOuvert, standsOuverts, voisinsDuStand, type Stand } from '../src/moteur';

const Y = STANDS.yalouz;

test('Stand Yalouz : ouvert du 1er au 15 janvier 2027, le dernier jour compris', () => {
  assert.equal(standOuvert(Y, '2026-12-31'), false);
  assert.equal(standOuvert(Y, '2027-01-01'), true);
  assert.equal(standOuvert(Y, '2027-01-15'), true);
  assert.equal(standOuvert(Y, '2027-01-16'), false);
});

test('Objets Yalouz : les mêmes 30 objets que Nemea, à la marque Yalouz, avec les mêmes effets', () => {
  assert.equal(OBJETS_YALOUZ.length, 30);
  for (const id of OBJETS_YALOUZ) {
    const o = lireObjet(id)!, classique = lireObjet(id.replace('yalouz-', ''))!;
    assert.equal(o.marque, 'yalouz');
    assert.deepEqual({ ...o, marque: undefined }, { ...classique, marque: undefined });
    assert.ok(TOUS_LES_OBJETS.includes(id));
  }
  assert.deepEqual(OBJETS_YALOUZ.map((id) => id.replace('yalouz-', '')), OBJETS_CLASSIQUES);
});

test('Stand Yalouz : objets I et II seulement, aux mêmes prix que le stand Nemea', () => {
  assert.deepEqual(Y.prix, EVENEMENT_NEMEA.objets.stand);
  const vente = objetsDuStand(Y);
  assert.equal(vente.length, 20);
  for (const id of vente) { assert.ok(lireObjet(id)!.niveau <= 2); assert.equal(prixAuStand(Y, id), lireObjet(id)!.niveau === 1 ? 40 : 100); }
  assert.equal(prixAuStand(Y, 'yalouz-casque-3'), undefined);
  assert.equal(prixAuStand(Y, 'nemea-casque-1'), undefined);
});

test('Stand Yalouz : achat refusé hors dates, sans assez de pièces, sac plein ou objet d’une autre marque', () => {
  const J = '2027-01-10';
  assert.equal(refusStand(Y, J, 'yalouz-casque-1', 40, 0, 9), null);
  assert.match(refusStand(Y, '2027-01-16', 'yalouz-casque-1', 500, 0, 9) ?? '', /fermé/);
  assert.match(refusStand(Y, J, 'yalouz-casque-1', 39, 0, 9) ?? '', /40 pièces/);
  assert.match(refusStand(Y, J, 'yalouz-casque-1', 500, 9, 9) ?? '', /maximum/);
  assert.match(refusStand(Y, J, 'yalouz-casque-3', 500, 0, 9) ?? '', /ne s’achète pas/);
  assert.match(refusStand(Y, J, 'casque-1', 500, 0, 9) ?? '', /ne s’achète pas/);
});

test('Objets Yalouz : même bonus de série que Nemea, et ils ne fusionnent pas', () => {
  assert.deepEqual(REGLES.objets.serieYalouz, REGLES.objets.serieNemea);
  const carte = { maillot: 'yalouz-maillot-attaque-3', tete: 'yalouz-casque-1', outil: 'yalouz-corde-1', pieds: 'yalouz-chaussures-1' };
  assert.deepEqual(bonusSerie(carte, 'yalouz'), { nb: 4, endurance: 2, force: 5 });
  assert.equal(bonusSerie(carte, 'nemea'), null);
  assert.equal(resultatFusionObjet('yalouz-casque-1'), null);
});

test('Stands : plusieurs ouverts en même temps ; les anciens annoncent les nouveaux, les nouveaux remercient les anciens', () => {
  const ancien: Stand = { marque: 'nemea', nom: 'Nemea', debut: '2026-12-26', fin: '2027-01-05', prix: { 1: 40 } };
  const tous = [Y, ancien];
  assert.deepEqual(standsOuverts('2027-01-03', tous).map((s) => s.marque), ['nemea', 'yalouz']);
  assert.deepEqual(standsOuverts('2027-01-10', tous).map((s) => s.marque), ['yalouz']);
  assert.deepEqual(voisinsDuStand(ancien, '2027-01-03', tous), { remercie: [], annonce: [Y] });
  assert.deepEqual(voisinsDuStand(Y, '2027-01-03', tous), { remercie: [ancien], annonce: [] });
  assert.deepEqual(voisinsDuStand(Y, '2027-01-10', tous), { remercie: [], annonce: [] });
});

test('chaque objet Yalouz a sa propre image (planches Y1 à Y3, 08/12/2026)', async () => {
  const { existsSync } = await import('node:fs');
  const { YALOUZ_ILLUSTRE, imageObjet } = await import('../src/page/objets');
  const { OBJETS_YALOUZ } = await import('../src/moteur/objets');
  assert.ok(YALOUZ_ILLUSTRE);
  const vues = new Set<string>();
  for (const id of OBJETS_YALOUZ) {
    const img = imageObjet(id);
    assert.match(img, /^objet-yalouz-/, id);
    assert.ok(existsSync(`public/ui/icones/${img}.webp`), `${id} : public/ui/icones/${img}.webp manquante`);
    vues.add(img);
  }
  assert.equal(vues.size, 30, 'une image différente par objet');
});
