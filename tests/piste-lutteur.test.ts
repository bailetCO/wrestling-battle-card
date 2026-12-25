import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acheterTenueSemaine, finDeSemaine, pisteLutteur, tenueDeLaSemaine } from '../src/moteur/piste-lutteur';
import { objetsCasier } from '../src/moteur/casier';
import { tenuesVides } from '../src/moteur/tenues';
import { REGLES } from '../src/moteur/config';

const P = REGLES.primeTime.lutteur.prixTenues;

test('Piste : les tenues, puis les célébrations offertes, avec le compte de ce qui est gagné', () => {
  const objets = objetsCasier(tenuesVides(), [], null, []);
  const p = pisteLutteur(objets);
  assert.equal(p.total, REGLES.tenues.liste.length + REGLES.primeTime.lutteur.celebrations.length);
  // Au départ : la tenue de départ et toutes les célébrations.
  assert.equal(p.gagnes, 1 + REGLES.primeTime.lutteur.celebrations.length);
  assert.ok(p.elements.filter((e) => e.type === 'celebration').every((e) => e.gagne));
});

test('Boutique de la semaine : une tenue pas encore gagnée, la même toute la semaine, plus rien quand tout est gagné', () => {
  const t = tenuesVides();
  const a = tenueDeLaSemaine('2026-S51', t), b = tenueDeLaSemaine('2026-S51', t);
  assert.ok(a && !t.debloquees.includes(a.tenue));
  assert.deepEqual(a, b);
  assert.equal(a!.prix, P[a!.tenue]);
  const vues = new Set(['2026-S48', '2026-S49', '2026-S50', '2026-S51', '2026-S52', '2027-S01'].map((s) => tenueDeLaSemaine(s, t)!.tenue));
  assert.ok(vues.size >= 2, 'les semaines font tourner les tenues');
  assert.equal(tenueDeLaSemaine('2026-S51', { ...t, debloquees: [...REGLES.tenues.liste] }), null);
});

test('Boutique de la semaine : l’achat débloque la tenue et coûte son prix ; sans assez de pièces, il dit combien il manque', () => {
  const t = tenuesVides(), offre = tenueDeLaSemaine('2026-S51', t)!;
  const refus = acheterTenueSemaine('2026-S51', t, offre.prix - 10);
  assert.equal(typeof refus, 'string');
  assert.match(refus as string, /10 pièces/);
  const r = acheterTenueSemaine('2026-S51', t, offre.prix + 5);
  assert.notEqual(typeof r, 'string');
  const ok = r as Exclude<typeof r, string>;
  assert.equal(ok.pieces, 5);
  assert.ok(ok.tenues.debloquees.includes(offre.tenue));
  assert.equal(ok.tenues.portee, t.portee, 'achetée, pas encore portée');
});

test('Boutique de la semaine : elle finit le dimanche', () => {
  assert.equal(finDeSemaine('2026-12-19'), '2026-12-20'); // samedi → dimanche
  assert.equal(finDeSemaine('2026-12-20'), '2026-12-20'); // dimanche
  assert.equal(finDeSemaine('2026-12-21'), '2026-12-27'); // lundi → dimanche suivant
});

test('Mon lutteur : onglets Piste et Boutique, fin du pass en haut et sur la tuile Boutique du menu', async () => {
  const fs = await import('node:fs');
  const ids = REGLES.primeTime.lutteur.onglets.map((o) => o.id);
  assert.ok(ids.includes('piste') && ids.includes('boutique'));
  const ecran = fs.readFileSync('src/page/ecrans/lutteur.ts', 'utf8');
  assert.match(ecran, /vuePiste\(liste\)/);
  assert.match(ecran, /acheterTenueSemaine\(semaineDe\(jourDe\(\)\)/);
  assert.match(ecran, /class="pt-ml-pass" href="#pass"/);
  assert.match(fs.readFileSync('src/page/ecrans/menu-principal.ts', 'utf8'), /T\.boutiquePass\.replace/);
});
