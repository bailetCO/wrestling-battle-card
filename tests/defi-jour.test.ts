import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFI_JOUR, DEFIS_JOUR } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { defiDu, defiFabrique, etatDuJour, listeClaude, partEssai, plusDur, recompenseDefi } from '../src/page/defi-jour-regles';
import { tauxReussite } from '../scripts/defis-du-jour';

test('Défi du jour : liste de Claude un jour sur deux, défi du jeu les autres jours, puis « Spécial »', () => {
  assert.equal(DEFIS_JOUR.length, 30);
  assert.equal(new Set(DEFIS_JOUR.map((d) => d.id)).size, 30);
  const j0 = DEFI_JOUR.debut;
  assert.equal(defiDu(j0).source, 'claude');
  assert.equal(defiDu(j0).id, DEFIS_JOUR[0].id);
  assert.equal(defiDu('2026-12-06').source, 'jeu');
  assert.equal(defiDu('2026-12-07').id, DEFIS_JOUR[1].id);
  // Liste épuisée après 60 jours : les défis de Claude reviennent plus durs.
  const l = listeClaude(j0);
  assert.equal(l.restants, 29);
  assert.equal(l.epuiseeLe, '2027-02-03');
  const sp = defiDu('2027-02-03');
  assert.equal(sp.source, 'special');
  assert.equal(sp.niveau, 'fort');
  assert.equal(listeClaude('2027-02-03').restants, 0);
  // Même jour, même défi (tous les joueurs ont le même).
  assert.deepEqual(defiDu('2026-12-20'), defiDu('2026-12-20'));
});

test('Défi du jour : récompense selon les essais (le premier essai ne compte pas) et le jour', () => {
  assert.equal(partEssai(1), 1);
  assert.equal(partEssai(2), 1);
  assert.equal(partEssai(3), 0.75);
  assert.equal(partEssai(99), DEFI_JOUR.paliersEssais.at(-1));
  const semaine = recompenseDefi('2026-12-08', 1, false); // mardi
  assert.equal(semaine.booster, null);
  assert.equal(semaine.medailles, DEFI_JOUR.semaine.medailles);
  assert.equal(semaine.pieces, DEFI_JOUR.semaine.pieces);
  assert.ok(recompenseDefi('2026-12-08', 4, false).pieces < semaine.pieces);
  assert.equal(recompenseDefi('2026-12-12', 1, false).booster, 'epique'); // samedi
  assert.equal(recompenseDefi('2026-12-13', 3, false).booster, 'rare');
  assert.equal(recompenseDefi('2026-12-13', 5, false).booster, 'classique');
  assert.equal(recompenseDefi('2026-12-08', 1, true).jetons, DEFI_JOUR.jetonsEvenement);
});

test('Défi du jour : la sauvegarde garde les essais du jour, un nouveau jour repart à zéro', () => {
  const c = nouvelleCollection();
  c.defiJour = { jour: '2026-12-05', essais: 2, reussi: false };
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(r.defiJour, c.defiJour);
  assert.equal(etatDuJour(r.defiJour, '2026-12-05').essais, 2);
  assert.equal(etatDuJour(r.defiJour, '2026-12-06').essais, 0);
});

test('Défi du jour : les défis de Claude, leurs « Spécial » et ceux du jeu restent faisables (simulation)', () => {
  for (const d of DEFIS_JOUR.slice(0, 6)) assert.ok(tauxReussite(d, 60) >= 0.1, `${d.id} trop dur`);
  for (const d of DEFIS_JOUR.slice(0, 4).map(plusDur)) assert.ok(tauxReussite(d, 60) > 0, `${d.id} impossible`);
  for (const j of ['2026-12-06', '2026-12-08', '2026-12-10', '2026-12-12']) assert.ok(tauxReussite(defiFabrique(j), 60) >= 0.1, `défi du jeu du ${j} trop dur`);
});
