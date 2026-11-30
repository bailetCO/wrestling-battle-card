// Pass Lutteur (étape 8c) : saison du mois, points, paliers, quêtes du pass, récompenses et rattrapage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, creerHasard } from '../src/moteur';
import { nouvelleCollection, depuisSauvegarde } from '../src/page/collection';
import { aPrendre, noterPass, palierDe, passDuMois, reclamer, semaineDe, tempsRestant } from '../src/page/pass';
import type { EvenementQuete } from '../src/page/quetes';

const P = REGLES.pass;
const JOUR = '2026-12-07';
const MAINTENANT = new Date('2026-12-07T12:00:00Z');
const victoire: EvenementQuete = { type: 'combat', mode: 'rapide', gagne: true, niveau: 'normal', auto: false, tombe: false, ecart: 3, points: 8, nation: 'usa', niveauCarte: 'commune', feintes: 0, contres: 0, champion: false };
const defaite: EvenementQuete = { ...victoire, gagne: false };
const avecPass = () => { const c = nouvelleCollection(); c.passJusqua = '2027-01-07T00:00:00.000Z'; return c; };

test('pass : 30 paliers, une récompense du pass à chaque palier, des récompenses gratuites régulières', () => {
  assert.equal(P.paliers, 30);
  for (let n = 1; n <= P.paliers; n++) assert.ok(P.premium[n], `palier ${n} sans récompense du pass`);
  assert.ok(Object.keys(P.gratuit).length >= 8);
  assert.equal(palierDe(0), 0);
  assert.equal(palierDe(P.pointsParPalier * 3 + 1), 3);
  assert.equal(palierDe(1e6), P.paliers);
});

test('pass : tout le monde gagne des points (victoire, défaite, quêtes du jour), sans le pass', () => {
  const c = nouvelleCollection();
  assert.equal(noterPass(c, victoire, JOUR, 0, MAINTENANT).points, P.points.victoire);
  assert.equal(noterPass(c, defaite, JOUR, 2, MAINTENANT).points, P.points.defaite + 2 * P.points.queteJour);
  assert.equal(c.pass.points, P.points.victoire + P.points.defaite + 2 * P.points.queteJour);
});

test('pass : les quêtes du pass n\'avancent qu\'avec le pass ; 3 du jour, différentes des quêtes du jour, et 3 de la semaine', () => {
  const sans = nouvelleCollection();
  for (let i = 0; i < 20; i++) noterPass(sans, victoire, JOUR, 0, MAINTENANT);
  assert.ok(sans.pass.hebdo.every((q) => q.progres === 0) && sans.pass.quetes.every((q) => q.progres === 0));
  const c = avecPass();
  const p = passDuMois(c, JOUR);
  assert.equal(p.quetes.length, P.quetesJour);
  assert.ok(p.quetes.every((q) => !c.quetes.liste.some((x) => x.id === q.id)));
  assert.equal(p.hebdo.length, 3);
  let points = 0;
  for (let i = 0; i < 15; i++) points += noterPass(c, victoire, JOUR, 0, MAINTENANT).points;
  assert.ok(c.pass.hebdo.find((q) => q.id === 'semaine-victoires')!.faite);
  assert.ok(points >= 15 * P.points.victoire + P.points.queteSemaine);
});

test('pass : nouvelle saison chaque mois, nouvelles quêtes de la semaine chaque lundi', () => {
  const c = avecPass();
  noterPass(c, victoire, JOUR, 0, MAINTENANT);
  assert.ok(c.pass.points > 0);
  passDuMois(c, '2027-01-02');
  assert.equal(c.pass.points, 0);
  assert.equal(c.pass.mois, '2027-01');
  assert.equal(semaineDe('2026-12-07'), semaineDe('2026-12-13')); // lundi → dimanche
  assert.notEqual(semaineDe('2026-12-13'), semaineDe('2026-12-14'));
  assert.equal(semaineDe('2027-01-01'), '2026-S53');
});

test('pass : récompenses gratuites pour tous ; récompenses du pass avec rattrapage après achat ; jamais deux fois', () => {
  const c = nouvelleCollection();
  passDuMois(c, JOUR).points = P.pointsParPalier * 6;
  const h = creerHasard(1);
  assert.deepEqual(aPrendre(c, JOUR, MAINTENANT).premium, []);
  assert.equal(typeof reclamer(c, 'premium', 1, JOUR, h, MAINTENANT), 'string'); // sans le pass
  const avant = c.dollars;
  assert.equal(typeof reclamer(c, 'gratuit', 3, JOUR, h, MAINTENANT), 'object');
  assert.equal(c.dollars, avant + (P.gratuit[3].dollars ?? 0));
  assert.equal(typeof reclamer(c, 'gratuit', 3, JOUR, h, MAINTENANT), 'string'); // déjà prise
  assert.equal(typeof reclamer(c, 'gratuit', 9, JOUR, h, MAINTENANT), 'string'); // palier pas atteint
  c.passJusqua = '2027-01-07T00:00:00.000Z'; // achat en cours de mois : rattrapage des paliers 1 à 6
  assert.deepEqual(aPrendre(c, JOUR, MAINTENANT).premium, [1, 2, 3, 4, 5, 6]);
  assert.equal(typeof reclamer(c, 'premium', 5, JOUR, h, MAINTENANT), 'object');
  assert.deepEqual(aPrendre(c, JOUR, MAINTENANT).premium, [1, 2, 3, 4, 6]);
});

test('pass : gardé par la sauvegarde ; ancienne sauvegarde sans pass acceptée', () => {
  const c = avecPass();
  noterPass(c, victoire, JOUR, 1, MAINTENANT);
  c.pass.gratuits.push(3);
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relue.pass, c.pass);
  const ancienne = depuisSauvegarde({ ...JSON.parse(JSON.stringify(nouvelleCollection())), pass: undefined });
  assert.equal(ancienne.pass.points, 0);
});

test('pass : temps restant avant la fin du mois', () => {
  assert.equal(tempsRestant(new Date(2026, 11, 24, 8, 0)), '7 j 16 h');
  assert.equal(tempsRestant(new Date(2026, 11, 31, 22, 30)), '1 h 30 min');
});

test('pass acheté avec des pièces : 1 000 pièces, valable jusqu\'à la fin de la saison, pas deux fois', async () => {
  const { acheterPassPieces, passActif } = await import('../src/page/pass');
  assert.equal(P.prixPieces, 1000); // 30/11/2026 (audit P8) : 2 fois le prix en euros, pour que le pass payant reste intéressant
  const c = nouvelleCollection();
  c.dollars = P.prixPieces - 1;
  assert.match(acheterPassPieces(c, JOUR, MAINTENANT) ?? '', /manque 1 pièce/);
  c.dollars = P.prixPieces + 20;
  assert.equal(acheterPassPieces(c, JOUR, MAINTENANT), null);
  assert.equal(c.dollars, 20);
  assert.ok(passActif(c, MAINTENANT));
  assert.ok(passActif(c, new Date('2026-12-31T20:00:00')));
  assert.equal(typeof acheterPassPieces(c, JOUR, MAINTENANT), 'string'); // déjà actif
  passDuMois(c, '2027-01-01'); // nouvelle saison : il faut le racheter
  assert.ok(!passActif(c, new Date('2027-01-01T10:00:00')));
});

test('pass : la rangée du pass rapporte moins de pièces que le prix du pass en pièces', () => {
  const pieces = Object.values(P.premium).reduce((t, r) => t + (r.dollars ?? 0), 0);
  assert.ok(pieces < P.prixPieces, `${pieces} pièces pour un pass à ${P.prixPieces}`);
  assert.equal(pieces, 250);
});
