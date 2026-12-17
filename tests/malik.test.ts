// Malik, l'adversaire d'entraînement du monde ouvert (src/moteur/malik.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIEUX } from '../src/monde/lieux';
import { choixDisponibles } from '../src/moteur/monde';
import { REGLES, finMalik, lireMalik, malikVide, palierMalik, restantsMalik, trouverLutteur, avecGrade, type EtatMalik } from '../src/moteur';

const M = REGLES.malik, J = '2026-12-08', DEMAIN = '2026-12-09';
const gagner = (e: EtatMalik | undefined, n: number, jour = J) => { let x = e; for (let i = 0; i < n; i++) x = finMalik(x, jour, true).etat; return x; };

test('Malik : chaque victoire rapporte 25 pièces, cinq fois par jour', () => {
  assert.equal(M.pieces, 25);
  assert.equal(M.parJour, 5);
  let e: EtatMalik | undefined, total = 0;
  for (let i = 0; i < 7; i++) { const r = finMalik(e, J, true); e = r.etat; total += r.pieces; }
  assert.equal(total, 125, 'après la cinquième victoire, plus de pièces');
  assert.equal(restantsMalik(e, J), 0);
  assert.equal(palierMalik(e, J), null, 'journée finie : plus d’affrontement');
});

test('Malik : seule une victoire compte, une défaite ne change rien', () => {
  const e = gagner(undefined, 2);
  const r = finMalik(e, J, false);
  assert.equal(r.pieces, 0);
  assert.deepEqual(r.etat, e);
  assert.equal(restantsMalik(r.etat, J), 3);
  assert.deepEqual(finMalik(undefined, J, false), { etat: malikVide(), pieces: 0 });
});

test('Malik : il monte en puissance à chaque victoire du jour', () => {
  const forces = [0, 1, 2, 3, 4].map((n) => palierMalik(gagner(undefined, n), J));
  assert.deepEqual(forces, [
    { niveau: 'facile', grade: 1 }, { niveau: 'normal', grade: 1 }, { niveau: 'fort', grade: 1 },
    { niveau: 'fort', grade: 2 }, { niveau: 'fort', grade: 3 },
  ]);
  assert.equal(M.paliers.length, M.parJour, 'un palier par affrontement');
});

test('Malik : le lendemain, tout repart de zéro', () => {
  const e = gagner(undefined, 5);
  assert.equal(restantsMalik(e, DEMAIN), 5);
  assert.deepEqual(palierMalik(e, DEMAIN), { niveau: 'facile', grade: 1 });
  assert.deepEqual(finMalik(e, DEMAIN, true), { etat: { jour: DEMAIN, victoires: 1 }, pieces: 25 });
});

test('Malik : sa carte existe et accepte ses trois grades', () => {
  const def = trouverLutteur(M.carte);
  assert.ok(def, 'la carte de Malik');
  for (const p of M.paliers) assert.ok(avecGrade(def, p.grade));
});

test('Malik : une sauvegarde abîmée est lue sans danger', () => {
  assert.deepEqual(lireMalik(undefined), malikVide());
  assert.deepEqual(lireMalik({ jour: 12, victoires: 'x' }), malikVide());
  assert.deepEqual(lireMalik({ jour: J, victoires: 99 }), { jour: J, victoires: 5 });
  assert.deepEqual(lireMalik({ jour: J, victoires: -3 }), { jour: J, victoires: 0 });
});

test('Malik : il attend dans la Maison du club, et son choix disparaît quand la journée est finie', () => {
  const club = LIEUX.club.objets.find((b) => b.id === M.perso);
  assert.ok(club, 'Malik est dans la Maison du club');
  const base = { cadeau: false, aOuvrir: 0 };
  assert.deepEqual(choixDisponibles(club, { ...base, malik: 3 }).map((c) => c.action), ['malik']); // le duel éclair, avec Mon lutteur (17/12/2026)
  assert.deepEqual(choixDisponibles(club, { ...base, malik: 0 }), []);
});

test('Malik : ses victoires du jour sont gardées dans la sauvegarde', async () => {
  const { depuisSauvegarde, nouvelleCollection } = await import('../src/page/collection');
  const c = nouvelleCollection();
  c.malik = { jour: J, victoires: 3 };
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).malik, { jour: J, victoires: 3 });
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).malik, undefined, 'ancienne sauvegarde : rien à inventer');
});

test('Malik : alerte sur lui et sur la Maison du club tant qu’il reste des affrontements aujourd’hui', async () => {
  const { alertesMonde } = await import('../src/moteur/monde');
  const base = { cadeau: false, aOuvrir: 0 };
  assert.deepEqual(alertesMonde({ ...base, malik: 2 }, LIEUX, 'club'), [M.perso]);
  assert.deepEqual(alertesMonde({ ...base, malik: 2 }, LIEUX, 'ile'), ['club']);
  assert.deepEqual(alertesMonde({ ...base, malik: 0 }, LIEUX, 'club'), [], 'journée finie : plus d’alerte');
  assert.deepEqual(alertesMonde({ ...base, malik: 0 }, LIEUX, 'ile'), []);
});

// Le duel éclair remplace son combat de cartes (Corentin, 17/12/2026).
import { niveauDuelMalik } from '../src/moteur/malik';
import { NIVEAUX_DUEL } from '../src/moteur/duel-eclair';
test('Malik en duel éclair : ses 5 paliers deviennent les niveaux du duel ; un seul bouton, « Lutter »', () => {
  const noms = [0, 1, 2, 3, 4].map((n) => NIVEAUX_DUEL[niveauDuelMalik(gagner(undefined, n), J)].nom);
  assert.deepEqual(noms, ['Tranquille', 'Tranquille', 'Sérieux', 'Sérieux', 'Redoutable']);
  assert.equal(niveauDuelMalik(gagner(undefined, 4), DEMAIN), 0, 'le lendemain, il repart de Tranquille');
  const malik = LIEUX.club.objets.find((b) => b.id === M.perso)!;
  assert.deepEqual(malik.choix?.map((c) => [c.nom, c.action]), [['Lutter', 'malik']]);
});
