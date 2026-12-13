// Mon Club jusqu'au niveau 10 : places, boosters rares dès le niveau 6, saison sportive au niveau 10.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur';
import { depuisSauvegarde, medaillesNiveauSuivant, niveauClub, nouvelleCollection, placesAuNiveauClub, placesClub, recompensesClub } from '../src/page/collection';
import { noterSaison, saisonOuverte } from '../src/page/saison';

const h = creerHasard(7);

test('Mon Club : 1 niveau toutes les 10 médailles, jusqu\'au niveau 10 (10 places)', () => {
  const c = nouvelleCollection();
  const attendus: [number, number][] = [[9, 0], [10, 1], [50, 5], [60, 6], [99, 9], [100, 10]];
  for (const [m, n] of attendus) {
    c.medailles = m;
    assert.equal(niveauClub(c), n, `${m} médailles`);
    assert.equal(placesClub(c), n);
  }
  c.medailles = 95;
  assert.equal(medaillesNiveauSuivant(c), 100);
  assert.equal(REGLES.club.niveauMax, 10);
});

test('un booster rare par niveau à partir du 6e, donné une seule fois', () => {
  const c = nouvelleCollection();
  c.medailles = 50; // niveau 5 : rien
  assert.deepEqual(recompensesClub(c, h), []);
  c.medailles = 70; // niveau 7 : niveaux 6 et 7
  const r = recompensesClub(c, h);
  assert.deepEqual(r.map((x) => x.niveau), [6, 7]);
  assert.ok(r.every((x) => x.booster.type === 'rare'));
  assert.deepEqual(recompensesClub(c, h), []); // pas deux fois
  c.medailles = 100;
  assert.deepEqual(recompensesClub(c, h).map((x) => x.niveau), [8, 9, 10]);
  // Gardé dans la sauvegarde.
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(d.clubRecompense, 10);
  assert.deepEqual(recompensesClub(d, h), []);
});

test('ancien joueur : saison déjà ouverte par l\'histoire, mais club trop bas → verrouillée, progression gardée', () => {
  const c = nouvelleCollection();
  c.histoire.etape = 15;
  c.saison = { palier: 2, victoires: 0, numero: 1, terminees: 0 };
  c.medailles = 30;
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.ok(!saisonOuverte(d));
  assert.equal(d.saison.palier, 2);
  assert.equal(noterSaison(d, { type: 'interclub' }, h), null);
  d.medailles = 100;
  assert.ok(saisonOuverte(d));
  assert.equal(d.saison.palier, 2);
});

// 1er/12/2026 (choix de Corentin) : le club monte jusqu'au niveau 50, sans rien de plus pour lui après
// le 10 ; ses médailles font la puissance du clan.
test('Mon Club : niveaux 11 à 50, de plus en plus longs ; les boosters s\'arrêtent au niveau 10, les places montent jusqu\'à 25', async () => {
  const { medaillesPourNiveau, MEDAILLES_PLAFOND } = await import('../functions/src/puissance-clan');
  assert.deepEqual([1, 10, 11, 20, 21, 35, 36, 50].map(medaillesPourNiveau), [10, 100, 125, 350, 400, 1100, 1200, 2600]);
  assert.equal(MEDAILLES_PLAFOND, 2600);
  const c = nouvelleCollection();
  for (const [m, n] of [[124, 10], [125, 11], [350, 20], [1100, 35], [2599, 49], [2600, 50], [9999, 50]] as [number, number][]) {
    c.medailles = m;
    assert.equal(niveauClub(c), n, `${m} médailles`);
    assert.equal(placesClub(c), placesAuNiveauClub(n)); // 25 places au plus (08/12/2026) : voir tests/sac.test.ts
  }
  c.medailles = 2600;
  assert.equal(medaillesNiveauSuivant(c), null);
  // Pas de booster rare au-delà du niveau 10.
  c.clubRecompense = 10;
  assert.deepEqual(recompensesClub(c, h), []);
});

test('Puissance du clan : médailles des membres plafonnées à 2 600, paliers, coffre et bonus en guerre', async () => {
  const p = await import('../functions/src/puissance-clan');
  const membres = (liste: unknown[]) => Object.fromEntries(liste.map((m, i) => [`u${i}`, { medailles: m }]));
  assert.equal(p.puissanceClan(membres([100, 9999, -5, 'x', undefined])), 100 + 2600);
  assert.equal(p.puissanceClan(membres(Array(30).fill(2600))), 78000); // puissance maximale
  assert.deepEqual([0, 4999, 5000, 15000, 30000, 50000, 78000].map(p.palierPuissance), [0, 0, 1, 2, 3, 4, 5]);
  assert.deepEqual([0, 5000, 78000].map(p.bonusGuerreClan), [0, 1, 5]);
  assert.equal(p.coffreClan(100), null);
  // Boosters seulement aux deux derniers paliers (rare, puis épique).
  assert.deepEqual([5000, 15000, 30000].map((x) => [p.coffreClan(x)!.rares, p.coffreClan(x)!.epiques]), [[0, 0], [0, 0], [0, 0]]);
  assert.equal(p.coffreClan(50000)!.rares, 1);
  assert.equal(p.coffreClan(78000)!.epiques, 1);
});


test('Puissance du clan : le serveur plafonne les médailles déclarées (même plafond des deux côtés)', async () => {
  const { MEDAILLES_CLUB_PLAFOND, verifierProfil } = await import('../functions/src/clans-regles');
  const { MEDAILLES_PLAFOND } = await import('../functions/src/puissance-clan');
  assert.equal(MEDAILLES_CLUB_PLAFOND, MEDAILLES_PLAFOND);
  const base = { pseudo: 'Coach', idCoach: 'c1', perso: { s: 'x' } };
  assert.equal((verifierProfil({ ...base, medailles: 999999 }) as { medailles?: number }).medailles, 2600);
  assert.equal((verifierProfil({ ...base, medailles: 140.7 }) as { medailles?: number }).medailles, 140);
  assert.equal((verifierProfil({ ...base, medailles: -3 }) as { medailles?: number }).medailles, undefined);
  assert.equal((verifierProfil({ ...base, medailles: 'beaucoup' }) as { medailles?: number }).medailles, undefined);
});

