// Combats 3D, lot 0, étape 1 : les règles communes, une par style (src/moteur/combat3d-regles.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { STYLES, appliquer, ascendantApres, finAuTemps, grandePrisePrete, lancerGrandePrise, maitreOuvert, niveauMaitrise, prisePermise, scoreDepart, signalDefense, tamponner, type Evenement, type Passeport, type Score, type Style } from '../src/moteur/combat3d-regles';

const jouer = (style: Style, ...ev: Evenement[]): Score => ev.reduce((s, e) => appliquer(style, s, e), scoreDepart());

test('lutte de plage (Corentin, 09/12) : 3 points pour gagner, 1 pour une sortie ou une chute', () => {
  const s = jouer('plage', { type: 'sortie', qui: 1 }, { type: 'chute', qui: 1 });
  assert.deepEqual(s.points, [2, 0]);
  assert.equal(s.vainqueur, null);
  const f = appliquer('plage', s, { type: 'sortie', qui: 1 });
  assert.equal(f.vainqueur, 0);
  assert.equal(f.raison, 'score');
});

test('lutte de plage : projection sur le dos, 3 points les deux épaules, 1 point une seule', () => {
  assert.deepEqual(jouer('plage', { type: 'projection', auteur: 0, epaules: 1 }).points, [1, 0]);
  const deux = jouer('plage', { type: 'projection', auteur: 1, epaules: 2 });
  assert.deepEqual(deux.points, [0, 3]);
  assert.equal(deux.vainqueur, 1, 'les deux épaules : 3 points, le combat est gagné');
});

test('sumo : sortir du cercle fait perdre, toucher le sol aussi', () => {
  assert.equal(jouer('sumo', { type: 'sortie', qui: 0 }).vainqueur, 1);
  assert.equal(jouer('sumo', { type: 'chute', qui: 1 }).vainqueur, 0);
  assert.equal(REGLES.combat3d.styles.sumo.cercleM, 4.55);
});

test('laamb : une mise au sol gagne tout de suite ; sortir ne compte pas', () => {
  assert.equal(jouer('laamb', { type: 'projection', auteur: 0, epaules: 0 }).vainqueur, 0);
  assert.equal(jouer('laamb', { type: 'chute', qui: 0 }).vainqueur, 1);
  assert.deepEqual(jouer('laamb', { type: 'sortie', qui: 0 }), scoreDepart());
});

test('gréco-romaine : pas de prises aux jambes ; la lutte libre les permet', () => {
  assert.equal(prisePermise('greco', true), false);
  assert.equal(prisePermise('greco', false), true);
  assert.equal(prisePermise('libre', true), true);
});

test('lutte libre : sortie = 1 point à l’autre, projection les deux épaules = 5 points (QCM du 14/12), écart technique', () => {
  assert.deepEqual(jouer('libre', { type: 'sortie', qui: 0 }).points, [0, 1]);
  const p = jouer('greco', { type: 'projection', auteur: 0, epaules: 2 });
  assert.deepEqual(p.points, [5, 0]);
  assert.equal(p.vainqueur, null, 'pas de tombé direct');
  assert.deepEqual(jouer('libre', { type: 'projection', auteur: 0, epaules: 1 }).points, [4, 0]);
  const e = jouer('libre', { type: 'points', auteur: 1, points: 4 }, { type: 'points', auteur: 1, points: 4 }, { type: 'points', auteur: 1, points: 2 });
  assert.equal(e.vainqueur, 1);
  assert.equal(e.raison, 'ecart');
});

test('un combat fini ne bouge plus ; au temps, le plus haut score gagne', () => {
  const fini = jouer('sumo', { type: 'sortie', qui: 0 });
  assert.equal(appliquer('sumo', fini, { type: 'sortie', qui: 1 }), fini);
  assert.equal(finAuTemps(jouer('libre', { type: 'points', auteur: 0, points: 2 })).vainqueur, 0);
  assert.equal(finAuTemps(scoreDepart()).vainqueur, null, 'égalité : personne');
});

test('chaque style a ses règles complètes et cohérentes', () => {
  assert.ok(STYLES.length >= 5);
  for (const st of STYLES) {
    const r = REGLES.combat3d.styles[st];
    assert.equal(r.projection.length, 3, st);
    assert.ok(r.cercleM > 0, st);
    for (const p of r.projection) assert.ok(p === 'gagne' || (typeof p === 'number' && p > 0), st);
  }
});

test('ascendant : la jauge monte et descend dans ses bornes ; pleine, la Grande Prise part et la vide', () => {
  const A = REGLES.combat3d.ascendant;
  assert.equal(ascendantApres(0, 'priseSubie'), 0);
  assert.equal(ascendantApres(A.max - 1, 'contreReussi'), A.max);
  let j = 0;
  while (!grandePrisePrete(j)) j = ascendantApres(j, 'priseReussie');
  assert.equal(lancerGrandePrise(j), 0);
  assert.equal(lancerGrandePrise(A.max - 1), null);
  assert.ok(A.bakk > 0, 'le bàkk du laamb remplit un peu la jauge');
});

test('signal : or pour contrer, rouge seulement épuisé et sans ascendant', () => {
  const min = REGLES.combat3d.signal.ascendantMin;
  assert.equal(signalDefense('verte', 0), 'or');
  assert.equal(signalDefense('orange', 0), 'or');
  assert.equal(signalDefense('rouge', min - 1), 'rouge');
  assert.equal(signalDefense('rouge', min), 'or');
});

test('signal : une grosse prise ne se contre presque jamais (tirage de la fonction de hasard)', async () => {
  const S = REGLES.combat3d.signal;
  const { creerHasard } = await import('../src/moteur/hasard');
  assert.equal(signalDefense('verte', 100, S.grossePrise, S.chanceOrGrosse - 0.01), 'or');
  assert.equal(signalDefense('verte', 100, S.grossePrise, S.chanceOrGrosse), 'rouge');
  assert.equal(signalDefense('verte', 0, S.grossePrise - 1, 0.99), 'or', 'une petite prise se contre');
  const h = creerHasard(42);
  let or = 0;
  for (let i = 0; i < 2000; i++) if (signalDefense('verte', 100, 5, h()) === 'or') or++;
  assert.ok(or / 2000 > S.chanceOrGrosse - 0.04 && or / 2000 < S.chanceOrGrosse + 0.04, `part d’anneaux or : ${or / 2000}`);
});

test('passeport : un tampon par victoire, 5 niveaux de maîtrise, le maître après ses disciples', () => {
  const N = REGLES.combat3d.passeport.niveaux;
  let p: Passeport = [];
  assert.equal(niveauMaitrise(p, 'sumo'), 0);
  for (let i = 0; i < N[N.length - 1]; i++) p = tamponner(p, 'sumo', `d${i % 5}`, '2026-12-14');
  assert.equal(niveauMaitrise(p, 'sumo'), 5);
  assert.equal(niveauMaitrise(p, 'laamb'), 0, 'chaque style a sa maîtrise');
  const disciples = ['d0', 'd1', 'd2', 'd3', 'd4'];
  assert.equal(maitreOuvert(p, 'sumo', disciples), true);
  assert.equal(maitreOuvert(p, 'sumo', [...disciples.slice(0, 4), 'inconnu']), false);
  assert.equal(maitreOuvert(p, 'laamb', disciples), false);
});
