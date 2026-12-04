// Progrès en fin de combat (audit visuel du 04/12/2026, étape 2) : médailles, quêtes du jour, Pass Lutteur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { gagnerMedailles, nouvelleCollection } from '../src/page/collection';
import { avantCombat, jaugesFin } from '../src/page/progres-fin';
import { noterPass, passDuMois } from '../src/page/pass';
import { quetesDuJour } from '../src/page/quetes';

const JOUR = '2026-12-04';
const E = REGLES.economie;

test('médailles : la jauge avance vers le prochain palier de pièces', () => {
  const c = nouvelleCollection();
  const av = avantCombat(c, JOUR);
  gagnerMedailles(c, 1);
  const m = jaugesFin(c, JOUR, av).find((j) => j.cle === 'medailles')!;
  assert.equal(m.gain, '+1');
  assert.equal(m.avant, (av.medailles % E.medaillesParPalier) / E.medaillesParPalier);
  assert.equal(m.apres, (c.medailles % E.medaillesParPalier) / E.medaillesParPalier);
  assert.match(m.texte, new RegExp(`pour \\+${E.dollarsParPalier} pièces`));
});

test('médailles : un palier franchi repart de zéro et annonce les pièces', () => {
  const c = nouvelleCollection();
  c.medailles = E.medaillesParPalier - 1;
  const av = avantCombat(c, JOUR);
  gagnerMedailles(c, 1);
  const m = jaugesFin(c, JOUR, av).find((j) => j.cle === 'medailles')!;
  assert.equal(m.avant, 0);
  assert.equal(m.apres, 0);
  assert.match(m.gain, new RegExp(`\\+${E.dollarsParPalier} pièces`));
});

test('quêtes du jour : nombre réussies et prochaine quête', () => {
  const c = nouvelleCollection();
  const liste = quetesDuJour(c, JOUR);
  const av = avantCombat(c, JOUR);
  liste[0].faite = true;
  const q = jaugesFin(c, JOUR, av).find((j) => j.cle === 'quetes')!;
  assert.equal(q.gain, '+1 réussie');
  assert.equal(q.apres, 1 / liste.length);
  assert.match(q.texte, new RegExp(`^1/${liste.length} · `));
});

test('pass : même une défaite fait avancer la jauge', () => {
  const c = nouvelleCollection();
  const av = avantCombat(c, JOUR);
  noterPass(c, { type: 'combat', gagne: false, points: 0 } as never, JOUR);
  const p = jaugesFin(c, JOUR, av).find((j) => j.cle === 'pass')!;
  const pts = passDuMois(c, JOUR).points;
  assert.ok(pts > 0);
  assert.equal(p.apres, (pts % REGLES.pass.pointsParPalier) / REGLES.pass.pointsParPalier);
  assert.match(p.gain, /^\+\d+ point/);
});

test('sans rien gagné : pas de gain affiché', () => {
  const c = nouvelleCollection();
  const av = avantCombat(c, JOUR);
  for (const j of jaugesFin(c, JOUR, av)) assert.equal(j.gain, '');
});
