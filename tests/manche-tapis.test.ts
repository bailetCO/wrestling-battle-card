// Le joystick du Tapis Libre (ticket WBC-01, 21/12/2026) : il ne doit jamais rester bloqué sur une direction.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { deplacer, lacher, mancheNeuf, neutre, poser } from '../src/page/tapis-libre/manche';

const R = 46, C = { x: 120, y: 308 };

describe('Tapis Libre : le joystick', () => {
  it('pousser à droite donne la direction x = 1, relâcher la remet à zéro', () => {
    const m = mancheNeuf();
    poser(m, 1, C, C, R);
    assert.deepEqual(deplacer(m, 1, { x: C.x + 64, y: C.y }, R), { x: R, y: 0 }); // le pouce dessiné s'arrête au bord
    assert.equal(m.x, 1);
    assert.equal(lacher(m, 1), true);
    assert.deepEqual([m.doigt, m.x, m.y], [-1, 0, 0]);
  });

  it('le bug : le doigt est perdu sans relâchement, un nouveau doigt reprend quand même la main', () => {
    const m = mancheNeuf();
    poser(m, 1, C, { x: C.x + 64, y: C.y }, R); // doigt 1 pousse à droite… puis l'iPhone le perd : aucun relâchement
    poser(m, 2, C, { x: C.x - 64, y: C.y }, R); // doigt 2 pousse à gauche
    assert.equal(m.doigt, 2);
    assert.equal(m.x, -1, 'le nouveau doigt commande, la direction n’est plus bloquée à droite');
  });

  it('un ancien doigt en retard ne commande plus et n’annule pas le nouvel appui', () => {
    const m = mancheNeuf();
    poser(m, 1, C, C, R);
    poser(m, 2, C, { x: C.x, y: C.y - 64 }, R); // doigt 2 : vers le haut
    assert.equal(deplacer(m, 1, { x: C.x + 64, y: C.y }, R), null);
    assert.equal(lacher(m, 1), false);
    assert.deepEqual([m.doigt, m.x, m.y], [2, 0, 1]);
  });

  it('neutre (appli cachée, pause, fin) remet tout à zéro, puis un doigt frais reprend la main', () => {
    const m = mancheNeuf();
    poser(m, 1, C, { x: C.x + 64, y: C.y }, R);
    neutre(m);
    assert.deepEqual([m.doigt, m.x, m.y], [-1, 0, 0]);
    assert.equal(deplacer(m, 1, { x: C.x + 64, y: C.y }, R), null, 'après la perte, l’ancien doigt ne repart pas');
    poser(m, 3, C, { x: C.x, y: C.y + 64 }, R);
    assert.equal(m.y, -1);
  });

  it('un relâchement sans doigt sur le joystick ne fait rien', () => {
    const m = mancheNeuf();
    assert.equal(lacher(m, 5), false);
    assert.deepEqual([m.doigt, m.x, m.y], [-1, 0, 0]);
  });
});
