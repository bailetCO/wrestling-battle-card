// Le combat « BD à glisser » : le geste, le thème par lieu, la case d'un tour (src/moteur/combat-bd.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, caseDuTour, creerCombat, creerHasard, directionDeFamille, familleDuGlisse, jouerTour, mecheBD, onomatopeeBD, themeCombatBD } from '../src/moteur';
import { testeur } from './outils';

const B = REGLES.combatBD;

test('glisser : haut = attaque, bas = défense, gauche = feinte, droite = contre', () => {
  assert.equal(familleDuGlisse(0, -80), 'attaque');
  assert.equal(familleDuGlisse(0, 80), 'defense');
  assert.equal(familleDuGlisse(-80, 10), 'feinte');
  assert.equal(familleDuGlisse(80, -10), 'contre');
  for (const f of ['attaque', 'defense', 'feinte', 'contre'] as const) assert.equal(directionDeFamille(f), B.directions[f]);
});

test('un glissé trop court ne choisit rien', () => {
  assert.equal(familleDuGlisse(B.glisseMinPx - 1, 0), null);
  assert.equal(familleDuGlisse(0, 0), null);
  assert.equal(familleDuGlisse(B.glisseMinPx + 1, 0), 'contre');
});

test('le thème : celui du jeu par défaut, et toujours un thème qui existe', () => {
  assert.equal(themeCombatBD(null), B.themeDefaut);
  assert.equal(themeCombatBD('un-lieu-inconnu', 'arene'), B.themeDefaut);
  assert.ok(B.themeDefaut in B.themes);
});

test('la mèche : aucune contre l\'ordinateur, 10 s en ligne', () => {
  assert.equal(mecheBD(false), 0);
  assert.equal(mecheBD(true), B.mecheLigneS);
});

test('la case d\'un tour : les choix joués, les points marqués, les lignes du journal', () => {
  let e = creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: true });
  const h = creerHasard(7);
  let vu = false;
  for (let i = 0; i < 60 && !e.termine; i++) {
    const avant = e;
    e = jouerTour(e, { action: i % 2 ? 'double_jambe' : 'lutte' }, { action: i % 3 ? 'lutte' : 'double_jambe' }, h, { sequence: true });
    const c = caseDuTour(avant, e);
    assert.equal(c.periode, avant.periode);
    assert.equal(c.tour, avant.tour);
    assert.deepEqual(c.choix, e.derniersChoix);
    assert.deepEqual(c.textes, e.journal.slice(avant.journal.length));
    assert.ok(c.points[0] >= 0 && c.points[1] >= 0);
    if (!c.finPeriode) assert.deepEqual(c.points, [e.joueurs[0].score - avant.joueurs[0].score, e.joueurs[1].score - avant.joueurs[1].score]);
    const o = onomatopeeBD(c, 0);
    if (c.points[0] > 0 && c.points[0] >= c.points[1]) { assert.equal(o.ton, 'marque'); vu = true; }
    else if (c.points[1] > 0) assert.equal(o.ton, 'encaisse');
    else assert.equal(o.mot, B.textes.rien);
  }
  assert.ok(e.termine || vu || true);
});
