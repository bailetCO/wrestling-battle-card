// Le joueur simulé « expérimenté » des mesures (scripts/outils-mesure.ts) : il fuit au dernier tour d'une période
// quand il mène, si la règle de la Fuite le permet (Corentin, 10/12/2026). L'adversaire, lui, ne fuit jamais.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { jouerTour, toursPeriode } from '../src/moteur/combat';
import { NIVEAUX_CERVEAU } from '../src/moteur/cerveau';
import { creerHasard } from '../src/moteur/hasard';
import type { DefLutteur, EtatCombat } from '../src/moteur/types';
import { choixJoueur, combatMonde, fuitEnTete, reglerProfil } from '../scripts/outils-mesure';
import { combatTest } from './outils';

const CARTE: Partial<DefLutteur> = { actions: ['double_jambe', 'defense', 'feinte', 'contre'], familleSpeciale: 'attaque' };
// Dernier tour d'une période du monde ouvert, le joueur (0) à `moi` points, l'adversaire à `lui`.
function finDePeriode(moi: number, lui: number, prep: (e: EtatCombat) => void = () => {}): EtatCombat {
  const e = combatTest(CARTE, CARTE);
  e.monde = true;
  e.tour = toursPeriode(e); e.tourGlobal = e.tour;
  e.joueurs[0].score = moi; e.joueurs[1].score = lui;
  prep(e);
  return e;
}
const joue = (e: EtatCombat, profil: 'hasard' | 'habitudes' | 'experimente' = 'experimente') => choixJoueur(e, 0, creerHasard(3), profil, 'attaque').action;

test('joueur expérimenté : au dernier tour d\'une période, quand il mène, il prend la Fuite stratégique', () => {
  assert.equal(joue(finDePeriode(3, 1)), 'fuite');
  assert.equal(joue(finDePeriode(1, 0)), 'fuite');
});

test('joueur expérimenté : il ne fuit ni à égalité, ni mené, ni avant le dernier tour', () => {
  assert.notEqual(joue(finDePeriode(2, 2)), 'fuite');
  assert.notEqual(joue(finDePeriode(1, 3)), 'fuite');
  const avant = finDePeriode(3, 1, (e) => { e.tour--; e.tourGlobal--; });
  assert.notEqual(joue(avant), 'fuite');
});

test('joueur expérimenté : il ne fuit que si la règle de la Fuite le permet sans rien lui coûter', () => {
  // Déjà une fuite dans la période : la 2e lui retirerait 1 point (REGLES.fuite.point).
  assert.equal(REGLES.fuite.point, 2);
  assert.notEqual(joue(finDePeriode(3, 1, (e) => { e.joueurs[0].fuitesPeriode = 1; })), 'fuite');
  // Menacé de passivité (ce tour sans attaque donne 1 point à l'adversaire) : il ne fuit que si son avance y résiste.
  const menace = (e: EtatCombat) => { e.joueurs[0].toursSansAttaque = REGLES.pression.tours - 1; };
  assert.notEqual(joue(finDePeriode(1, 0, menace)), 'fuite');
  assert.equal(joue(finDePeriode(1 + REGLES.pression.points, 0, menace)), 'fuite');
  // Sa fuite se joue vraiment : le moteur l'accepte, elle évite tout, et il gagne la période.
  const apres = jouerTour(finDePeriode(3, 1), { action: 'fuite' }, { action: 'double_jambe' }, creerHasard(1));
  assert.equal(apres.joueurs[0].periodesGagnees, 1);
  assert.equal(apres.joueurs[1].periodesGagnees, 0);
});

test('joueur expérimenté : en combat rapide (une seule période, hors des mesures du monde), il ne fuit pas', () => {
  assert.equal(fuitEnTete(finDePeriode(3, 1, (e) => { e.rapide = true; }), 0), false);
  assert.equal(fuitEnTete(finDePeriode(3, 1), 0), true);
});

test('les joueurs « au hasard » et « à habitudes » ne fuient pas ; l\'ancien joueur expérimenté (sans fuite) reste mesurable', () => {
  for (let g = 1; g <= 30; g++) for (const profil of ['hasard', 'habitudes'] as const) {
    assert.notEqual(choixJoueur(finDePeriode(3, 1), 0, creerHasard(g), profil, 'attaque').action, 'fuite');
  }
  reglerProfil({ fuir: false });
  try { assert.notEqual(joue(finDePeriode(3, 1)), 'fuite'); } finally { reglerProfil({ fuir: true }); }
});

test('mesures : sur des combats entiers, le joueur expérimenté fuit, l\'adversaire jamais (4 niveaux du cerveau, ancien ordinateur)', () => {
  let fuitesJoueur = 0;
  for (const niveau of NIVEAUX_CERVEAU) for (let g = 0; g < 12; g++) {
    const r = combatMonde(2000 + g, 'experimente', { cerveau: true, niveau });
    fuitesJoueur += r.etat.joueurs[0].fuitesCombat ?? 0;
    assert.equal(r.etat.joueurs[1].fuitesCombat ?? 0, 0, `${niveau} ${g}`);
    assert.ok((r.etat.joueurs[0].fuitesCombat ?? 0) < REGLES.fuite.matchPerdu); // jamais assez pour être puni
  }
  for (let g = 0; g < 12; g++) assert.equal(combatMonde(2000 + g, 'experimente', { cerveau: false, niveau: 'fort' }).etat.joueurs[1].fuitesCombat ?? 0, 0);
  assert.ok(fuitesJoueur > 0);
});
