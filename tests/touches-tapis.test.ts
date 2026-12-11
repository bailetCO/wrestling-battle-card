// Les touches du combat au chrono : l'action favorite d'une famille et le cercle de recharge (Corentin, 11/12/2026).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { partRecharge, toucherFamille } from '../src/moteur/touches-tapis';

describe('Combat au chrono : les touches', () => {
  it('les chiffres sont dans REGLES.combatChrono.ecran', () => {
    assert.equal(REGLES.combatChrono.ecran.touches.appuiLongMs, 350);
    assert.equal(REGLES.combatChrono.ecran.impact.arretMs, 100);
  });
  it('toucher court : la favorite part si elle est jouable', () => {
    assert.equal(toucherFamille('simple_jambe', ['double_jambe', 'simple_jambe']), 'simple_jambe');
  });
  it('pas encore de favorite, ou favorite qui recharge : les actions s\'ouvrent', () => {
    assert.equal(toucherFamille(null, ['simple_jambe']), null);
    assert.equal(toucherFamille('simple_jambe', ['double_jambe']), null);
  });
  it('le cercle de recharge va de 1 (vient d\'être jouée) à 0 (prête)', () => {
    assert.equal(partRecharge(0, 2), 0);
    assert.equal(partRecharge(1, 2), 0.5);
    assert.equal(partRecharge(3, 2), 1); // la durée a baissé depuis : jamais plus d'un tour
  });
});
