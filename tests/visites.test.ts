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

test('T10 (0.70.2) : visites et présences s\'écrivent avec la session de l\'appareil', async () => {
  const { readFileSync } = await import('node:fs');
  const regles = readFileSync('firebase/firestore.rules', 'utf8');
  assert.match(regles, /allow create: if connecte\(\) && jour == jourCourant\(\) && appareil\.matches/);
  assert.match(regles, /match \/presences\/\{appareil\} \{[\s\S]*?allow create, update: if connecte\(\) && appareil\.matches/);
  assert.match(regles, /match \/appareils\/\{appareil\} \{[\s\S]*?allow create: if connecte\(\) && appareil\.matches/);
  const src = readFileSync('src/page/visites.ts', 'utf8');
  assert.equal((src.match(/headers: \{ 'content-type': 'application\/json' \}/g) ?? []).length, 0); // plus d'écriture sans jeton
  assert.match(src, /authorization: `Bearer \$\{s\.jeton\}`/);
});
