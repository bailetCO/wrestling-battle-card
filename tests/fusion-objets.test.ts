// Fusion d'objets à la Forge (src/moteur/fusion-objets.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, OBJETS_CLASSIQUES, OBJETS_NEMEA, OBJETS_NOEL, fusionnerObjet, fusionsObjets, prixFusionObjet, refusFusionObjet, resultatFusionObjet } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { choixDe } from '../src/moteur/monde';

test('fusion d’objets : 3 identiques + 25 pièces de I vers II, 3 identiques + 75 pièces de II vers III', () => {
  assert.deepEqual(REGLES.objets.fusion, { exemplaires: 3, pieces: { 1: 25, 2: 75 } });
  assert.equal(resultatFusionObjet('casque-1'), 'casque-2');
  assert.equal(resultatFusionObjet('maillot-contre-2'), 'maillot-contre-3');
  assert.equal(prixFusionObjet('casque-1'), 25);
  assert.equal(prixFusionObjet('casque-2'), 75);
  assert.deepEqual(fusionnerObjet({ 'casque-1': 3 }, 100, 'casque-1'), { sac: { 'casque-2': 1 }, pieces: 75, vers: 'casque-2' });
  assert.deepEqual(fusionnerObjet({ 'casque-2': 5, 'casque-3': 1 }, 80, 'casque-2'), { sac: { 'casque-2': 2, 'casque-3': 2 }, pieces: 5, vers: 'casque-3' });
});

test('fusion d’objets : résultat certain, le sac d’origine n’est pas modifié', () => {
  const sac = { 'corde-1': 4 };
  for (let i = 0; i < 20; i++) assert.equal(fusionnerObjet(sac, 500, 'corde-1')!.vers, 'corde-2');
  assert.deepEqual(sac, { 'corde-1': 4 });
});

test('fusion d’objets : rien au-dessus du niveau III', () => {
  assert.equal(resultatFusionObjet('casque-3'), null);
  assert.equal(prixFusionObjet('casque-3'), null);
  assert.match(refusFusionObjet({ 'casque-3': 9 }, 999, 'casque-3') ?? '', /niveau maximum/);
  assert.equal(fusionnerObjet({ 'casque-3': 9 }, 999, 'casque-3'), null);
});

test('fusion d’objets : pas de fusion pour les séries d’événement (Nemea, Noël)', () => {
  for (const id of [...OBJETS_NEMEA, ...OBJETS_NOEL]) {
    assert.equal(resultatFusionObjet(id), null, id);
    assert.match(refusFusionObjet({ [id]: 9 }, 999, id) ?? '', /séries d’événement/);
  }
  assert.deepEqual(fusionsObjets({ 'nemea-casque-1': 9, 'noel-corde-2': 9 }, 999), []);
});

test('fusion d’objets : il faut 3 exemplaires dans le sac et assez de pièces', () => {
  assert.match(refusFusionObjet({ 'poids-1': 2 }, 999, 'poids-1') ?? '', /3 exemplaires/);
  assert.match(refusFusionObjet({}, 999, 'poids-1') ?? '', /tu en as 0/);
  assert.match(refusFusionObjet({ 'poids-1': 3 }, 24, 'poids-1') ?? '', /25 pièces/);
  assert.equal(refusFusionObjet({ 'poids-1': 3 }, 25, 'poids-1'), null);
  assert.match(refusFusionObjet({ 'poids-1': 3 }, 25, 'truc') ?? '', /inconnu/);
  assert.match(refusFusionObjet({ 'poids-1': 3, 'poids-2': REGLES.objets.maxInventaire }, 25, 'poids-1') ?? '', /maximum/);
});

test('fusion d’objets : la liste montre les objets classiques I et II du sac, avec ceux qu’on peut fusionner', () => {
  const liste = fusionsObjets({ 'casque-1': 3, 'casque-2': 1, 'casque-3': 4, 'corde-1': 2, 'nemea-poids-1': 5 }, 30);
  assert.deepEqual(liste, [
    { id: 'casque-1', vers: 'casque-2', prix: 25, possedes: 3, possible: true },
    { id: 'casque-2', vers: 'casque-3', prix: 75, possedes: 1, possible: false },
    { id: 'corde-1', vers: 'corde-2', prix: 25, possedes: 2, possible: false },
  ]);
  // Tous les objets classiques I et II ont un résultat et un prix.
  for (const id of OBJETS_CLASSIQUES.filter((x) => !x.endsWith('-3'))) assert.ok(resultatFusionObjet(id) && prixFusionObjet(id), id);
});

test('fusion d’objets : seulement à la Forge, chez Tony ; les objets posés sur une carte ne comptent pas', async () => {
  const ou = Object.values(LIEUX).flatMap((l) => l.objets.filter((b) => choixDe(b).some((c) => c.action === 'fusionObjets')).map((b) => `${l.id}/${b.id}`));
  assert.deepEqual(ou, ['forge/forge-forgeron']);
  const { nouvelleCollection, depuisSauvegarde } = await import('../src/page/collection');
  const { gagnerObjet, poserObjet, fusionnerObjetDuSac } = await import('../src/page/objets');
  const c = nouvelleCollection();
  const carte = Object.keys(c.exemplaires)[0];
  c.dollars = 200;
  gagnerObjet(c, 'casque-1', 3);
  assert.equal(poserObjet(c, carte, 'casque-1'), null);
  assert.match(fusionnerObjetDuSac(c, 'casque-1') ?? '', /tu en as 2/, 'l’objet posé ne compte pas');
  gagnerObjet(c, 'casque-1', 1);
  assert.equal(fusionnerObjetDuSac(c, 'casque-1'), null);
  assert.equal(c.dollars, 175);
  assert.equal(c.objets['casque-1'], undefined);
  assert.equal(c.objets['casque-2'], 1);
  assert.equal(c.objetsCartes[carte].tete, 'casque-1', 'l’objet posé reste en place');
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).objets['casque-2'], 1);
});
