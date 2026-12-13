// Le Mercato saisonnier (src/moteur/mercato.ts) : un test par règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_MERCATO_CHOIX, CARTES_MERCATO_DONNEES, CARTES_NOEL, REGLES, SERIE_CLASSIQUE, apercuMercato, doublesMercato, echangerMercato, echangesRestants, gradeAuNiveau, lireMercato, niveauCarte } from '../src/moteur';

const J = '2026-12-08';
const legendaire = CARTES_NOEL.find((l) => l.rarete === 'legendaire')!;
const champion = CARTES_NOEL.find((l) => l.rarete === 'champion')!;
const classique = CARTES_MERCATO_CHOIX[0];
const ok = (r: ReturnType<typeof echangerMercato>) => { assert.equal(r.erreur, undefined, r.erreur); return r as Exclude<typeof r, { erreur: string }>; };

test('Mercato : on donne une carte de Noël, on choisit une carte Classique ouverte aux joueurs', () => {
  assert.deepEqual(CARTES_MERCATO_DONNEES, CARTES_NOEL);
  assert.ok(CARTES_MERCATO_CHOIX.length >= 12);
  for (const l of CARTES_MERCATO_CHOIX) {
    assert.match(l.id, /^classique-/);
    assert.ok(!SERIE_CLASSIQUE.find((x) => x.id === l.id)?.cachee, `${l.id} est cachée`);
  }
  assert.match(echangerMercato({ exemplaires: { 'usa': 2 }, grades: {} }, undefined, J, 'usa', classique.id).erreur ?? '', /ne s’échange pas/);
  assert.match(echangerMercato({ exemplaires: { [legendaire.id]: 2 }, grades: {} }, undefined, J, legendaire.id, 'usa').erreur ?? '', /pas proposée/);
  const cachee = SERIE_CLASSIQUE.find((x) => x.cachee);
  if (cachee) assert.ok(echangerMercato({ exemplaires: { [legendaire.id]: 2 }, grades: {} }, undefined, J, legendaire.id, cachee.id).erreur);
});

test('Mercato : il faut un double, et on garde toujours un exemplaire de la carte donnée', () => {
  assert.deepEqual(doublesMercato({ exemplaires: { [legendaire.id]: 1, [champion.id]: 2 }, grades: {} }).map((l) => l.id), [champion.id]);
  assert.match(echangerMercato({ exemplaires: { [legendaire.id]: 1 }, grades: {} }, undefined, J, legendaire.id, classique.id).erreur ?? '', /double/);
  const r = ok(echangerMercato({ exemplaires: { [legendaire.id]: 2 }, grades: {} }, undefined, J, legendaire.id, classique.id));
  assert.equal(r.cartes.exemplaires[legendaire.id], 1);
});

test('Mercato : une carte Classique nouvelle arrive au niveau du double donné', () => {
  for (const d of [legendaire, champion]) {
    const r = ok(echangerMercato({ exemplaires: { [d.id]: 2 }, grades: {} }, undefined, J, d.id, classique.id));
    assert.equal(r.effet, 'nouvelle');
    assert.equal(r.niveau, d.rarete);
    assert.equal(r.cartes.exemplaires[classique.id], 1);
    assert.equal(niveauCarte(classique, r.cartes.grades[classique.id]), d.rarete);
  }
  assert.equal(gradeAuNiveau(classique, 'legendaire'), 2);
  assert.equal(gradeAuNiveau(classique, 'champion'), 3);
});

test('Mercato : une carte Classique possédée plus bas monte au niveau du double, sans exemplaire en plus', () => {
  const c = { exemplaires: { [champion.id]: 3, [classique.id]: 2 }, grades: { [classique.id]: 1 } };
  assert.deepEqual(apercuMercato(c, champion, classique), { effet: 'monte', niveau: 'champion' });
  const r = ok(echangerMercato(c, undefined, J, champion.id, classique.id));
  assert.equal(r.effet, 'monte');
  assert.equal(r.cartes.grades[classique.id], 3);
  assert.equal(r.cartes.exemplaires[classique.id], 2);
});

test('Mercato : une carte Classique déjà à ce niveau ou plus haut donne un exemplaire en plus', () => {
  for (const grade of [2, 3]) {
    const c = { exemplaires: { [legendaire.id]: 2, [classique.id]: 1 }, grades: { [classique.id]: grade } };
    const r = ok(echangerMercato(c, undefined, J, legendaire.id, classique.id));
    assert.equal(r.effet, 'exemplaire');
    assert.equal(r.cartes.grades[classique.id], grade);
    assert.equal(r.cartes.exemplaires[classique.id], 2);
  }
});

test('Mercato : un échange par jour, et de nouveau le lendemain', () => {
  assert.equal(REGLES.mercato.parJour, 1);
  const c = { exemplaires: { [legendaire.id]: 4 }, grades: {} };
  assert.equal(echangesRestants(undefined, J), 1);
  const r = ok(echangerMercato(c, undefined, J, legendaire.id, classique.id));
  assert.equal(echangesRestants(r.etat, J), 0);
  assert.match(echangerMercato(r.cartes, r.etat, J, legendaire.id, classique.id).erreur ?? '', /demain/);
  assert.equal(echangesRestants(r.etat, '2026-12-09'), 1);
  const r2 = ok(echangerMercato(r.cartes, r.etat, '2026-12-09', legendaire.id, classique.id));
  assert.deepEqual(r2.etat, { jour: '2026-12-09', faits: 1 });
  // avec une autre limite (2 par jour), le deuxième échange du jour passe
  assert.equal(echangerMercato(r.cartes, r.etat, J, legendaire.id, classique.id, { parJour: 2 }).erreur, undefined);
});

test('Mercato : l’échange ne modifie pas ce qu’on lui donne, et la sauvegarde se relit proprement', () => {
  const c = { exemplaires: { [legendaire.id]: 2 }, grades: {} };
  echangerMercato(c, undefined, J, legendaire.id, classique.id);
  assert.deepEqual(c, { exemplaires: { [legendaire.id]: 2 }, grades: {} });
  assert.deepEqual(lireMercato({ jour: J, faits: 1.7 }), { jour: J, faits: 1 });
  assert.deepEqual(lireMercato('n’importe quoi'), { jour: '', faits: 0 });
  assert.deepEqual(lireMercato({ jour: 3, faits: 'x' }), { jour: '', faits: 0 });
});
