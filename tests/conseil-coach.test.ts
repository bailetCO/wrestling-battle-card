import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conseilDuCoach } from '../src/moteur/conseil-coach';
import { actionsJouables, creerCombat, LUTTEURS } from '../src/moteur';

test('Conseil du coach : une action jouable, la même pendant tout le tour', () => {
  const e = creerCombat(LUTTEURS[0], LUTTEURS[1]);
  const a = conseilDuCoach(e, 0), b = conseilDuCoach(e, 0);
  assert.deepEqual(a, b);
  assert.ok(a.action === 'souffle' || a.action === 'lutte' || (actionsJouables(e, 0) as string[]).includes(a.action), `jouable : ${a.action}`);
});

test('Conseil du coach : à bout de forces, il conseille de reprendre son souffle ou une action encore jouable', () => {
  const e = creerCombat(LUTTEURS[0], LUTTEURS[1]);
  e.joueurs[0].endurance = 0;
  const a = conseilDuCoach(e, 0);
  assert.ok(a.action === 'souffle' || a.action === 'lutte' || (actionsJouables(e, 0) as string[]).includes(a.action));
});
