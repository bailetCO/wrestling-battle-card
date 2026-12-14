// Le combat de l'arène en « Or & Émail » (audit premium 8A et 8C, 13/12/2026) : la règle en une ligne, le point marqué
// montré avec le pack d'impact (qui, combien, vers quel score) et le moment où il part.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coupMarque, delaiImpact, ligneRegle, remplir, totauxDuTour } from '../src/page/arene-or-email';
import { REGLES } from '../src/moteur/config';

const A = REGLES.affichageCombat.arene;

test('la règle du combat tient en une ligne, en solo comme entre amis, en tour simple comme en séquence', () => {
  for (const sorte of ['tour', 'sequence', 'periode'] as const) for (const enLigne of [false, true]) {
    const l = ligneRegle(sorte, enLigne, 3);
    assert.ok(l.length > 0 && l.length <= A.ligneMax, `« ${l} » : ${l.length} lettres (au plus ${A.ligneMax})`);
    assert.ok(!/[{}]/.test(l), `« ${l} » : un modèle n'est pas rempli`);
  }
  assert.match(ligneRegle('tour', false, 3), /l'ordi/);
  assert.match(ligneRegle('tour', true, 3), /ton ami/);
  assert.match(ligneRegle('sequence', false, 3), /3 actions/);
});

test('un modèle de texte se remplit sans toucher aux clés inconnues', () => {
  assert.equal(remplir('{a} et {b}', { a: 1 }), '1 et {b}');
});

test('les points du tour se lisent dans le récit, pour chacun des deux lutteurs', () => {
  const lignes = ['Ali marque 2 points (Simple jambe).', 'Ben marque 1 point (Contre).', 'Ali marque 4 points (Amenée).', 'Ali récupère.'];
  assert.deepEqual(totauxDuTour(lignes, 'Ali', 'Ben'), [6, 1]);
  assert.deepEqual(totauxDuTour([], 'Ali', 'Ben'), [0, 0]);
});

test('le point marqué vole vers le score de celui qui marque, qui garde l’ancien chiffre jusque-là', () => {
  const moi = coupMarque({ periode: 1, scores: [2, 1] }, { periode: 1, scores: [6, 1] }, [4, 0]);
  assert.deepEqual(moi, { camp: 'moi', points: 4, vole: true, ancien: [2, 1], nouveau: [6, 1] });
  const lui = coupMarque({ periode: 1, scores: [0, 0] }, { periode: 1, scores: [0, 2] }, [0, 2]);
  assert.equal(lui?.camp, 'lui');
  assert.equal(lui?.points, 2);
  // Les deux marquent : celui qui marque le plus (à égalité, moi) ; les deux scores sont tenus jusqu'à l'arrivée.
  const deux = coupMarque({ periode: 2, scores: [3, 3] }, { periode: 2, scores: [4, 5] }, [1, 2]);
  assert.deepEqual(deux, { camp: 'lui', points: 2, vole: true, ancien: [3, 3], nouveau: [4, 5] });
  assert.equal(coupMarque({ periode: 1, scores: [0, 0] }, { periode: 1, scores: [1, 1] }, [1, 1])?.camp, 'moi');
});

test('pas d’impact sans point, ni au tombé (il a déjà son flash) ; la période qui change ne fait pas voler les points', () => {
  assert.equal(coupMarque({ periode: 1, scores: [2, 2] }, { periode: 1, scores: [2, 2] }, [0, 0]), null);
  assert.equal(coupMarque({ periode: 1, scores: [2, 2] }, { periode: 1, scores: [6, 2] }, [4, 0], true), null);
  // Fin de période : le score est reparti de zéro ; l'arrêt sur image et l'éclair, sans vol vers un score à 0.
  const fin = coupMarque({ periode: 1, scores: [8, 0] }, { periode: 2, scores: [0, 0] }, [2, 0]);
  assert.deepEqual(fin, { camp: 'moi', points: 2, vole: false, ancien: [0, 0], nouveau: [0, 0] });
});

test('l’impact part quand les cartes se sont rejointes, après le dernier duel d’une séquence', () => {
  assert.equal(delaiImpact(1), A.impactApresMs);
  assert.equal(delaiImpact(3), 2 * A.pasSequenceMs + A.impactApresMs);
  assert.ok(A.impactApresMs >= A.avanceMs, 'l’impact ne coupe pas le mouvement des cartes');
});
