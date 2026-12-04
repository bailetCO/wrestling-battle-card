// Entraînement du jour, Stage de la semaine du pôle et prix des fusions (étape 6, 04/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENTRAINEMENT_POLE, REGLES, STAGE_POLE } from '../src/moteur';
import {
  ajouterPoint, classerPole, compte, entrainementDuJour, finDuJour, plafondDe, recompensesPole, semainePole, stageDeLaSemaine,
  texteQuetePole, verifierEvPole, type PointsPole,
} from '../src/page/entrainement-pole';
import { fusionner, nouvelleCollection, prixFusion, prochaineFusion } from '../src/page/collection';

const midi = (date: string) => new Date(`${date}T12:00:00+01:00`).getTime();
const combat = (gagne: boolean, enLigne = false, nation = 'usa') => ({ type: 'combat' as const, gagne, enLigne, nation });

test('Entraînement du jour : une quête par jour de la semaine (heure de Paris)', () => {
  const attendu = { '2026-11-30': ['victoires', 3], '2026-12-01': ['dons', 3], '2026-12-02': ['transferts', 1], '2026-12-03': ['fusions', 1],
    '2026-12-04': ['enLigne', 2], '2026-12-05': ['tournoiEquipe', 1], '2026-12-06': ['victoires', 5] } as const;
  for (const [jour, [quete, but]] of Object.entries(attendu)) {
    const q = entrainementDuJour(midi(jour));
    assert.equal(q.id, jour);
    assert.equal(q.quete, quete, jour);
    assert.equal(q.but, but, jour);
  }
  // Fin : minuit à Paris.
  assert.equal(finDuJour(midi('2026-12-04')), new Date('2026-12-05T00:00:00+01:00').getTime());
  assert.equal(entrainementDuJour(new Date('2026-12-04T23:30:00Z').getTime()).id, '2026-12-05');
});

test('Stage de la semaine : du lundi au dimanche, les 4 thèmes tournent', () => {
  const s = semainePole(midi('2026-12-03'));
  assert.equal(s.id, '2026-11-30');
  assert.equal(s.fin, new Date('2026-12-07T00:00:00+01:00').getTime());
  assert.equal(semainePole(midi('2026-12-06')).id, '2026-11-30');
  assert.equal(semainePole(midi('2026-12-07')).id, '2026-12-07');
  const themes = [0, 1, 2, 3].map((i) => stageDeLaSemaine(midi('2026-12-02') + i * 7 * 864e5).quete);
  assert.deepEqual(new Set(themes), new Set(STAGE_POLE.themes.map((t) => t.quete)));
  assert.equal(STAGE_POLE.themes.find((t) => t.quete === 'dons')?.but, 25);
  assert.equal(STAGE_POLE.themes.find((t) => t.quete === 'victoiresEnLigne')?.but, 20);
  const nation = [0, 1, 2, 3].map((i) => stageDeLaSemaine(midi('2026-12-02') + i * 7 * 864e5)).find((q) => q.quete === 'victoiresNation')!;
  assert.ok(nation.nation, 'le Stage de nation a sa nation');
  assert.match(texteQuetePole(nation), /Gagne 15 combats avec un lutteur de/);
});

test('ce qui fait avancer chaque quête', () => {
  const q = (quete: string, nation?: string) => ({ id: 'x', quete, but: 1, fin: 0, nation }) as Parameters<typeof compte>[0];
  assert.ok(compte(q('victoires'), combat(true)));
  assert.ok(!compte(q('victoires'), combat(false)));
  assert.ok(compte(q('enLigne'), combat(false, true)), 'jouer en ligne compte même perdu');
  assert.ok(!compte(q('victoiresEnLigne'), combat(true, false)));
  assert.ok(compte(q('victoiresEnLigne'), combat(true, true)));
  assert.ok(compte(q('victoiresNation', 'usa'), combat(true, false, 'usa')));
  assert.ok(!compte(q('victoiresNation', 'usa'), combat(true, false, 'japon')));
  assert.ok(compte(q('dons'), { type: 'don' }));
  assert.ok(compte(q('fusions'), { type: 'fusion' }));
  assert.ok(!compte(q('fusions'), { type: 'transfert' }));
});

test('un don ne peut pas venir du téléphone (le serveur le compte lui-même)', () => {
  assert.equal(verifierEvPole({ type: 'don' }), null);
  assert.equal(verifierEvPole({ type: 'combat', gagne: 'oui' }), null);
  assert.deepEqual(verifierEvPole(combat(true, true)), combat(true, true));
  assert.deepEqual(verifierEvPole({ type: 'fusion', triche: 1 }), { type: 'fusion' });
});

test('points : on continue après le but, jusqu\'à 3 fois le but', () => {
  const q = entrainementDuJour(midi('2026-11-30')); // gagner 3 combats
  const max = plafondDe(q, true);
  assert.equal(max, q.but * ENTRAINEMENT_POLE.plafond); // 9
  let p: PointsPole | undefined;
  for (let i = 0; i < max; i++) p = ajouterPoint(p, 'Léo', max, i)!;
  assert.equal(p!.p, max);
  assert.equal(ajouterPoint(p, 'Léo', max, 99), null);
});

test('classement : le plus de points, à égalité le premier arrivé ; récompenses', () => {
  const points: Record<string, PointsPole> = {
    a: { p: 3, q: 50, pseudo: 'A' }, b: { p: 5, q: 90, pseudo: 'B' }, c: { p: 3, q: 20, pseudo: 'C' },
    d: { p: 4, q: 10, pseudo: 'D' }, e: { p: 3, q: 99, pseudo: 'E' }, f: { p: 1, q: 1, pseudo: 'F' },
  };
  const l = classerPole(points, 3);
  assert.deepEqual(l.map((x) => x.uid), ['b', 'd', 'c', 'a', 'e', 'f']);
  const r = recompensesPole(l, true);
  assert.equal(r.length, 5, 'F n\'a pas fini');
  assert.deepEqual(r[0].r, ENTRAINEMENT_POLE.podium[1]);
  assert.deepEqual(r[2].r, ENTRAINEMENT_POLE.podium[3]);
  assert.deepEqual(r[3].r, { pieces: 20 });
  const s = recompensesPole(l, false);
  assert.deepEqual(s[0].r, { epiques: 2, pieces: 300 });
  assert.deepEqual(s[4].r, { pieces: 50 });
  // Quête pas finie : pas de récompense, même 1er.
  assert.deepEqual(recompensesPole(classerPole({ x: { p: 1, q: 1, pseudo: 'X' } }, 3), true), []);
});

test('fusion : un prix en pièces selon la rareté atteinte, et pour une étoile', () => {
  const c = nouvelleCollection();
  c.exemplaires = { 'europe-7': 5 }; // commune
  const f = prochaineFusion(c, 'europe-7');
  assert.equal(prixFusion(f), REGLES.fusion.prixPieces.rare);
  c.dollars = 9;
  assert.match(fusionner(c, 'europe-7')!, /10 pièces/);
  assert.equal(c.exemplaires['europe-7'], 5, 'rien n\'est consommé');
  c.dollars = 15;
  assert.equal(fusionner(c, 'europe-7'), null);
  assert.equal(c.dollars, 5);
  c.exemplaires.usa = 3; // légendaire → Champion du Monde : 150
  assert.equal(prixFusion(prochaineFusion(c, 'usa')), 150);
  c.grades.usa = 2;
  assert.equal(prixFusion(prochaineFusion(c, 'usa')), 50, 'étoile');
});
