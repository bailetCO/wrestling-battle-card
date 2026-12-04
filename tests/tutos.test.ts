// Tutoriels courts : accès selon le style de jeu, decks d'essai valides.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, LUTTEURS, REGLES } from '../src/moteur/config';
import { nouvelleCollection } from '../src/page/collection';
import { TUTOS, type IdTuto } from '../src/page/tutos';

const ids = Object.keys(TUTOS) as IdTuto[];

test('chaque tutoriel a des écrans et, s\'il y a une partie, des conseils', () => {
  for (const id of ids) {
    const t = TUTOS[id];
    assert.equal(t.id, id);
    assert.ok(t.ecrans.length >= 2 && t.ecrans.length <= 3, id);
    if (t.essai) assert.ok(t.conseils.length >= 1, id);
  }
});

test('les decks des parties d\'essai ne contiennent que des actions qui existent', () => {
  for (const id of ids) {
    const e = TUTOS[id].essai;
    if (e && 'deck' in e) {
      assert.equal(new Set(e.deck).size, e.deck.length, id);
      for (const a of e.deck) assert.ok(a in ACTIONS, `${id} : ${a}`);
    }
  }
});

test('un nouveau joueur ne peut pas lancer le tutoriel du tournoi par équipe', () => {
  const c = nouvelleCollection();
  assert.ok(TUTOS.equipe.verrou(c));
  for (const id of ids.filter((i) => i !== 'equipe')) assert.equal(TUTOS[id].verrou(c), null, id);
});

test('le tutoriel par équipe s\'ouvre avec Mon Club au bon niveau et 5 lutteurs dans Mon équipe (04/12/2026)', () => {
  const c = nouvelleCollection();
  c.medailles = 1e6; // niveau de club au maximum
  assert.ok(TUTOS.equipe.verrou(c), 'il manque encore les lutteurs');
  c.histoire.etape = 999; // les 5 places de l'équipe ouvertes
  const ids = LUTTEURS.slice(0, REGLES.tournoi.equipe.duels + 1).map((l) => l.id);
  for (const id of ids) c.exemplaires[id] = 1;
  c.equipe = { lutteurs: ids.slice(0, REGLES.tournoi.equipe.duels), coach: ids[REGLES.tournoi.equipe.duels] };
  assert.equal(TUTOS.equipe.verrou(c), null);
});

test('grand tutoriel : 2 écrans et un combat express plus long que les tours guidés', async () => {
  const { ecransTutoriel, ETAPES_GUIDEES } = await import('../src/page/aide');
  assert.equal(ecransTutoriel().length, 2);
  assert.ok(REGLES.tutoriel.toursCombat > ETAPES_GUIDEES.length);
});

test('tutoriels courts ouverts tout seuls : nouveau joueur oui, ancienne sauvegarde non', async () => {
  const { depuisSauvegarde } = await import('../src/page/collection');
  assert.deepEqual(nouvelleCollection().tutosVus, []);
  const brut = JSON.parse(JSON.stringify(nouvelleCollection()));
  delete brut.tutosVus;
  assert.deepEqual([...depuisSauvegarde(brut).tutosVus].sort(), [...ids].sort());
});
