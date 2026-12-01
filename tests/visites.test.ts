// Visites (02/12/2026) : mesure d'audience anonyme pour l'administrateur.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jourUTC, nouveauNumero, numeroValide, resumeVisites } from '../src/page/visites';

test('visites : numéro d\'appareil de 20 caractères (minuscules et chiffres), jour UTC', () => {
  const n = nouveauNumero();
  assert.ok(numeroValide(n), n);
  assert.equal(numeroValide('ABC'), false);
  assert.equal(numeroValide('abcdefghij0123456789x'), false);
  assert.notEqual(nouveauNumero(), nouveauNumero());
  assert.equal(jourUTC(Date.UTC(2026, 11, 1, 23, 30)), '2026-12-01');
});

test('visites : résumé aujourd\'hui, hier, 7 et 30 jours', () => {
  const parJour = Array.from({ length: 30 }, (_, i) => ({ jour: `j${i}`, visiteurs: i + 1, nouveaux: 1 }));
  const r = resumeVisites(parJour);
  assert.equal(r.aujourdhui.visiteurs, 30);
  assert.equal(r.hier.visiteurs, 29);
  assert.equal(r.semaine.visites, 24 + 25 + 26 + 27 + 28 + 29 + 30);
  assert.equal(r.semaine.nouveaux, 7);
  assert.equal(r.mois.visites, (30 * 31) / 2);
  assert.equal(resumeVisites([]).aujourdhui.visiteurs, 0);
});
