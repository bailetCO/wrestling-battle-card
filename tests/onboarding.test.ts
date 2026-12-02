// Onboarding 0.69.7 (02/12/2026, choix de Corentin) : première victoire de Carrière garantie (l'ordinateur
// rate tout, sans changer sa façon de choisir) et pas de chrono pendant les 3 premiers combats.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LUTTEURS, REGLES } from '../src/moteur/config';
import { creerCombat, jouerTour } from '../src/moteur/combat';
import { choixAleatoire, choixOrdinateur } from '../src/moteur/ia';
import { creerHasard } from '../src/moteur/hasard';
import { Partie, premierCombatCarriere } from '../src/page/partie';
import { chronoDebutant, depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const depart = LUTTEURS.filter((l) => l.depart);

test('option rateTout : le joueur gagne toujours, même en jouant au hasard (3 000 combats)', () => {
  for (let i = 0; i < 3000; i++) {
    const h = creerHasard(i + 1);
    let e = creerCombat(depart[i % depart.length].id, depart[(i * 7 + 3) % depart.length].id, { rapide: i % 5 === 0 });
    let t = 0;
    while (e.vainqueur === null && t++ < 400) e = jouerTour(e, choixAleatoire(e, 0, h), choixOrdinateur(e, 1, h, 'facile'), h, { rateTout: 1 });
    assert.equal(e.vainqueur, 0, `combat ${i}`);
    assert.equal(e.joueurs[1].score, 0, 'l\'ordinateur ne marque jamais');
  }
});

test('sans l\'option, rien ne change (l\'ordinateur peut encore gagner)', () => {
  let perdus = 0;
  for (let i = 0; i < 300; i++) {
    const h = creerHasard(i + 1);
    let e = creerCombat(depart[i % depart.length].id, depart[(i * 7 + 3) % depart.length].id);
    let t = 0;
    while (e.vainqueur === null && t++ < 400) e = jouerTour(e, choixAleatoire(e, 0, h), choixOrdinateur(e, 1, h, 'facile'), h);
    if (e.vainqueur === 1) perdus++;
  }
  assert.ok(perdus > 0);
});

test('premier combat de Carrière seulement : quête 1 pas faite, ni rapide ni partie d\'essai', () => {
  const c = nouvelleCollection();
  assert.equal(premierCombatCarriere(c, true, false, false), true);
  assert.equal(premierCombatCarriere(c, false, false, false), false, 'pas en entraînement');
  assert.equal(premierCombatCarriere(c, true, true, false), false, 'pas en combat rapide');
  assert.equal(premierCombatCarriere(c, true, false, true), false, 'pas en partie d\'essai');
  c.histoire.etape = 1;
  assert.equal(premierCombatCarriere(c, true, false, false), false, 'quête 1 faite');
});

test('la partie débutante se rejoue à l\'identique (rapport de combat)', () => {
  const p = new Partie(depart[0].id, depart[1].id, 42, 'facile');
  p.rendreDebutant();
  for (let k = 0; k < 200 && !p.etat.termine; k++) {
    const r = p.resoudre(choixAleatoire(p.etat, 0, Math.random), p.choixOrdi(), false, 'pile');
    assert.notEqual(r, 'pileOuFace');
  }
  assert.equal(p.etat.vainqueur, 0);
  const r = p.rapport();
  assert.equal(r.options.debutant, true);
  assert.deepEqual(Partie.rejouer(r).joueurs.map((j) => j.score), p.etat.joueurs.map((j) => j.score));
});

test('pas de chrono pendant les 3 premiers combats contre l\'ordinateur', () => {
  assert.equal(REGLES.chrono.combatsSansChrono, 3);
  const c = nouvelleCollection();
  assert.equal(chronoDebutant(c), true);
  c.combatsOrdi = 3;
  assert.equal(chronoDebutant(c), false);
  // Sauvegarde d'avant la 0.69.7 : un joueur qui a déjà gagné garde son chrono.
  const ancien = JSON.parse(JSON.stringify({ ...nouvelleCollection(), victoires: 12 }));
  delete ancien.combatsOrdi;
  assert.equal(chronoDebutant(depuisSauvegarde(ancien)), false);
  const s = readFileSync(new URL('../src/page/ecrans/combat.ts', import.meta.url), 'utf8');
  assert.match(s, /if \(!ligne && chronoDebutant\(S\.collection\)\) return arreterChrono\(\);/);
  assert.match(s, /premierCombatCarriere\(S\.collection, !!ctx, rapide, !!essai\)\) S\.partie\.rendreDebutant\(\)/);
});
