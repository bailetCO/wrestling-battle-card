// Tableau de bord des abandons (point 18) : retours J1 / J7 / J30, quête où les joueurs s'arrêtent,
// quêtes lentes, quêtes passées, écrans de départ.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyser, lireOuverture, valeurOuverture, type FicheLue } from '../src/page/tableau';

const ouv = (uid: string, jour: string, j: number, q: number, s = 0): FicheLue => ({ uid, jour, evenement: 'ouverture', valeur: valeurOuverture({ j, q, n: 1, s }) });

test('fiche « ouverture » : écriture et lecture', () => {
  assert.equal(valeurOuverture({ j: 3, q: 14, n: 4, s: 2 }), 'j3|q14|n4|s2');
  assert.deepEqual(lireOuverture('j3|q14|n4|s2'), { j: 3, q: 14, n: 4, s: 2 });
  assert.equal(lireOuverture('n\'importe quoi'), null);
});

test('retours, joueurs arrêtés et leur dernière quête', () => {
  const fiches: FicheLue[] = [
    // A : arrivé le 1er, revenu le 2 et le 9 (quête 6)
    ouv('A', '2026-11-01', 0, 1), ouv('A', '2026-11-02', 1, 3), ouv('A', '2026-11-09', 8, 6, 4),
    // B : arrivé le 1er, jamais revenu (quête 1) → arrêté
    ouv('B', '2026-11-01', 0, 1),
    // C : arrivé le 20, revenu le 21 (quête 5, 1 jour dessus)
    ouv('C', '2026-11-20', 0, 1), ouv('C', '2026-11-21', 1, 5, 1),
    { uid: 'A', jour: '2026-11-09', evenement: 'depart', valeur: 'collection|300' },
    { uid: 'B', jour: '2026-11-01', evenement: 'depart', valeur: 'combat|100' },
    { uid: 'C', jour: '2026-11-21', evenement: 'depart', valeur: 'collection|200' },
    { uid: 'C', jour: '2026-11-21', evenement: 'quete_passee', valeur: 'invitation' },
  ];
  const t = analyser(fiches, '2026-11-22');
  assert.equal(t.joueurs, 3);
  assert.deepEqual(t.retours, [
    { jours: 1, possibles: 3, revenus: 2 }, // A et C
    { jours: 7, possibles: 2, revenus: 1 }, // A seulement (C trop récent)
    { jours: 30, possibles: 0, revenus: 0 },
  ]);
  assert.equal(t.arretes, 2); // A (dernier passage le 9) et B (le 1er)
  assert.deepEqual(t.quetesArret.sort(), [[1, 1], [6, 1]]);
  assert.deepEqual(t.quetesActuelles, [[1, 1], [5, 1], [6, 1]]);
  assert.deepEqual(t.quetesLentes[0], { q: 6, joueurs: 1, jours: 4 });
  assert.deepEqual(t.quetesPassees, [['invitation', 1]]);
  assert.deepEqual(t.ecransDepart, [['collection', 2], ['combat', 1]]);
  assert.equal(t.sessionMoyenne, 200);
});
