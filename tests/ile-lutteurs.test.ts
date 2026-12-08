// L'Île des Lutteurs, la ville vivante (src/moteur/ile-lutteurs.ts) : cinq fantômes par semaine, un combat par jour
// dans un ordre secret, rattrapage du week-end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, carteMystereIle, cartesMystereIle, creerHasard, estWeekend, fantomeDuJour, fantomesDeLaSemaine, finIle, habillagesIle, ileVide, jourDeSemaine, lireIleLutteurs, lundiDe, ordreDeLaSemaine, palierIle, rattrapagesRestants, refusIle, semaineIle, trouverLutteur, type EtatIleLutteurs } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';

const I = REGLES.ileLutteurs;
// Semaine du lundi 4 janvier 2027 au dimanche 10 janvier 2027.
const LUNDI = '2027-01-04', JOURS = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08'], SAMEDI = '2027-01-09', DIMANCHE = '2027-01-10';

test('Île des Lutteurs, réglages : cinq fantômes posés sur l’île, des habillages qui existent, assez de pseudos', () => {
  assert.equal(I.persos.length, 5);
  for (const p of I.persos) assert.ok(LIEUX.lutteurs.objets.some((o) => o.id === p), `${p} n'est pas sur l'île`);
  assert.ok(habillagesIle().length >= 5);
  for (const c of habillagesIle()) assert.ok(trouverLutteur(c), c);
  assert.ok(new Set(I.pseudos).size >= 5);
});

test('Île des Lutteurs : la semaine va du lundi au dimanche', () => {
  assert.equal(jourDeSemaine(LUNDI), 0);
  assert.equal(jourDeSemaine(DIMANCHE), 6);
  for (const j of [...JOURS, SAMEDI, DIMANCHE]) assert.equal(lundiDe(j), LUNDI);
  assert.equal(lundiDe('2027-01-11'), '2027-01-11');
  assert.equal(estWeekend(SAMEDI) && estWeekend(DIMANCHE) && !estWeekend(JOURS[4]), true);
});

test('Île des Lutteurs : cinq fantômes différents, les mêmes toute la semaine, renouvelés le lundi', () => {
  const a = fantomesDeLaSemaine(LUNDI);
  assert.equal(a.length, 5);
  assert.equal(new Set(a.map((f) => f.pseudo)).size, 5);
  assert.equal(new Set(a.map((f) => f.carte)).size, 5);
  assert.deepEqual(fantomesDeLaSemaine(lundiDe(DIMANCHE)), a);
  const suivantes = ['2027-01-11', '2027-01-18', '2027-01-25'].map((s) => JSON.stringify(fantomesDeLaSemaine(s)));
  assert.ok(suivantes.some((s) => s !== JSON.stringify(a)), 'les fantômes ne changent jamais');
});

test('Île des Lutteurs : un ordre secret par semaine, un seul fantôme accepte chaque jour', () => {
  const ordre = ordreDeLaSemaine(LUNDI);
  assert.deepEqual([...ordre].sort(), [0, 1, 2, 3, 4]);
  JOURS.forEach((j, k) => assert.equal(fantomeDuJour(j), ordre[k]));
  assert.equal(fantomeDuJour(SAMEDI), null);
  const autres = ['2027-01-11', '2027-01-18', '2027-01-25', '2027-02-01'].map((s) => ordreDeLaSemaine(s).join());
  assert.ok(autres.some((o) => o !== ordre.join()), 'l’ordre ne change jamais');
  for (let i = 0; i < 5; i++) assert.equal(refusIle(undefined, JOURS[0], i), i === ordre[0] ? null : 'pasAujourdhui');
});

test('Île des Lutteurs : un combat par jour ; perdu, la journée est passée', () => {
  const du = fantomeDuJour(JOURS[0])!;
  const perdu = finIle(undefined, JOURS[0], du, false);
  assert.deepEqual([perdu.pieces, perdu.cadeau, perdu.etat.battus.length], [0, false, 0]);
  assert.equal(refusIle(perdu.etat, JOURS[0], du), 'dejaJoue');
  const gagne = finIle(undefined, JOURS[0], du, true);
  assert.equal(gagne.pieces, I.pieces);
  assert.deepEqual(gagne.etat.battus, [du]);
  assert.equal(refusIle(gagne.etat, JOURS[0], du), 'battu');
  // Le lendemain, un autre fantôme accepte.
  assert.equal(refusIle(gagne.etat, JOURS[1], fantomeDuJour(JOURS[1])!), null);
  // Un fantôme qui n'est pas celui du jour : rien ne change.
  const autre = [0, 1, 2, 3, 4].find((i) => i !== du)!;
  assert.deepEqual(finIle(undefined, JOURS[0], autre, true).etat, ileVide(LUNDI));
});

test('Île des Lutteurs : les cinq battus du lundi au vendredi, le cadeau de la semaine, une seule fois', () => {
  let e: EtatIleLutteurs | undefined;
  JOURS.forEach((j, k) => {
    const r = finIle(e, j, fantomeDuJour(j)!, true);
    assert.equal(r.cadeau, k === 4);
    e = r.etat;
  });
  assert.equal(e!.recompense, true);
  assert.equal(e!.battus.length, 5);
  assert.equal(rattrapagesRestants(e, SAMEDI), I.rattrapages);
  for (let i = 0; i < 5; i++) assert.equal(refusIle(e, SAMEDI, i), 'battu');
});

test('Île des Lutteurs : rattrapage du week-end, trois combats en tout contre les fantômes pas encore battus', () => {
  assert.equal(I.rattrapages, 3);
  // Deux victoires en semaine, trois jours manqués.
  let e = finIle(undefined, JOURS[0], fantomeDuJour(JOURS[0])!, true).etat;
  e = finIle(e, JOURS[1], fantomeDuJour(JOURS[1])!, true).etat;
  const manques = [0, 1, 2, 3, 4].filter((i) => !e.battus.includes(i));
  assert.equal(manques.length, 3);
  assert.equal(rattrapagesRestants(e, JOURS[2]), 0, 'pas de rattrapage en semaine');
  for (const i of manques) assert.equal(refusIle(e, SAMEDI, i), null, 'au choix, le week-end');
  const a = finIle(e, SAMEDI, manques[0], true), b = finIle(a.etat, SAMEDI, manques[1], true), c = finIle(b.etat, DIMANCHE, manques[2], true);
  assert.deepEqual([a.cadeau, b.cadeau, c.cadeau], [false, false, true]);
  assert.equal(rattrapagesRestants(c.etat, DIMANCHE), 0);
  // Un rattrapage perdu compte aussi : après trois combats, c'est fini.
  const p1 = finIle(e, SAMEDI, manques[0], false), p2 = finIle(p1.etat, SAMEDI, manques[0], false), p3 = finIle(p2.etat, DIMANCHE, manques[0], false);
  assert.equal(refusIle(p3.etat, DIMANCHE, manques[0]), 'rattrapageFini');
  assert.equal(finIle(p3.etat, DIMANCHE, manques[1], true).pieces, 0);
});

test('Île des Lutteurs : chaque lundi, tout repart de zéro', () => {
  const e = finIle(undefined, JOURS[0], fantomeDuJour(JOURS[0])!, true).etat;
  assert.deepEqual(semaineIle(e, '2027-01-11'), ileVide('2027-01-11'));
  assert.equal(semaineIle(e, DIMANCHE), e);
});

test('Île des Lutteurs : les fantômes sont plus forts à chaque victoire de la semaine, comme Malik', () => {
  assert.deepEqual(I.paliers, REGLES.malik.paliers);
  assert.deepEqual(palierIle(undefined, JOURS[0]), { niveau: I.paliers[0].niveau, grade: I.paliers[0].grade });
  const e = { ...ileVide(LUNDI), battus: [0, 1, 2] };
  assert.deepEqual(palierIle(e, JOURS[3]), { niveau: I.paliers[3].niveau, grade: I.paliers[3].grade });
});

test('Île des Lutteurs, lecture : une sauvegarde abîmée donne des valeurs sûres', () => {
  assert.deepEqual(lireIleLutteurs(undefined), ileVide());
  assert.deepEqual(lireIleLutteurs({ semaine: 'hier', battus: [0, 0, 9, 'a', 2], joue: 3, rattrapages: 99, recompense: 'oui' }),
    { semaine: '', battus: [0, 2], joue: '', rattrapages: I.rattrapages, recompense: false });
});

test('Île des Lutteurs : la carte mystère du cadeau est une carte au hasard de la collection Classique', () => {
  const pool = cartesMystereIle();
  assert.ok(pool.length > 30);
  assert.equal(new Set(pool).size, pool.length);
  for (const id of pool) { const l = trouverLutteur(id); assert.ok(id.startsWith('classique-') || l.rarete === 'epique' || l.rarete === 'legendaire', id); }
  assert.equal(carteMystereIle(() => 0), pool[0]);
  assert.equal(carteMystereIle(() => 0.999999), pool[pool.length - 1]);
  const h = creerHasard(7), tirees = new Set(Array.from({ length: 60 }, () => carteMystereIle(h)));
  assert.ok(tirees.size > 10, 'toujours les mêmes cartes');
});

