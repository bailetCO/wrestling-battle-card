import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { actionChoisie, actionFinie, avanceesAction, cadrageAction, cibleAction, dureeAction, nomAction, phaseAction, poseAction, reactionDe, styleDe, suiteAction } from '../src/moteur/action-monde';

const A = REGLES.monde.action, DJ = 'double-jambe';
const proche = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} ≠ ${b}`);
const gardien = { id: 'vestiaire-gardien', x: 0, z: 0, modele: true };

test('Action du monde : le joueur a une action choisie, la double jambe, écrite sur son bouton', () => {
  assert.equal(actionChoisie(), DJ);
  assert.equal(nomAction(DJ), 'Double jambe');
  assert.equal(nomAction('inconnue'), '');
});

test('Action du monde : possible seulement près d’un personnage (à moins de la distance réglée)', () => {
  assert.equal(cibleAction({ x: A.distance - 0.1, z: 0 }, [gardien]), gardien.id);
  assert.equal(cibleAction({ x: A.distance, z: 0 }, [gardien]), gardien.id, 'juste à la distance');
  assert.equal(cibleAction({ x: A.distance + 0.1, z: 0 }, [gardien]), null, 'trop loin');
  assert.equal(cibleAction({ x: 0, z: 0 }, []), null, 'personne dans le lieu');
});

test('Action du monde : seulement sur un personnage qui a un modèle 3D', () => {
  const sans = { id: 'club-malik', x: 1, z: 0, modele: false };
  assert.equal(cibleAction({ x: 0, z: 0 }, [sans]), null);
  assert.equal(cibleAction({ x: 0, z: 0 }, [sans, { ...gardien, x: 2 }]), gardien.id, 'le plus proche sans modèle ne compte pas');
});

test('Action du monde : entre deux personnages à portée, le plus proche', () => {
  const autre = { id: 'autre', x: 1, z: 0, modele: true };
  assert.equal(cibleAction({ x: 0.2, z: 0 }, [gardien, autre]), gardien.id);
  assert.equal(cibleAction({ x: 0.8, z: 0 }, [gardien, autre]), 'autre');
});

test('Action du monde : pas d’action pendant qu’une autre se joue, ni quand les commandes sont figées', () => {
  assert.equal(cibleAction({ x: 1, z: 0 }, [gardien], true), null, 'une action est en cours');
  assert.equal(cibleAction({ x: 1, z: 0 }, [gardien], false, true), null, 'une fenêtre fige le joueur');
});

test('Double jambe : 1,65 seconde, en quatre moments qui se suivent, et elle finit au sol (le relevé prend la suite)', () => {
  proche(dureeAction(DJ), 1.65);
  const phases = A.actions[DJ].phases;
  assert.deepEqual(phases.map((p) => p.id), ['approche', 'plongeon', 'renversement', 'sol']);
  phases.forEach((p, k) => assert.ok(p.fin > (phases[k - 1]?.fin ?? 0), `la phase ${p.id} finit après la précédente`));
  assert.equal(phaseAction(DJ, 0), 'approche');
  assert.equal(phaseAction(DJ, 0.6), 'plongeon');
  assert.equal(phaseAction(DJ, 1), 'renversement');
  assert.equal(phaseAction(DJ, 1.5), 'sol');
  assert.equal(phaseAction(DJ, -0.1), null);
  assert.equal(phaseAction(DJ, 1.65), null, 'finie');
  assert.equal(dureeAction('inconnue'), 0);
});

test('Double jambe : elle n’est finie qu’au bout de sa durée', () => {
  assert.equal(actionFinie(DJ, 0), false);
  assert.equal(actionFinie(DJ, 1.64), false);
  assert.equal(actionFinie(DJ, 1.65), true);
  assert.equal(actionFinie(DJ, 9), true);
});

test('Double jambe : les poses clés sont dans l’ordre, de 0 à la fin, et n’utilisent que des pièces connues', () => {
  const poses = A.actions[DJ].poses;
  assert.equal(poses[0].t, 0);
  proche(poses[poses.length - 1].t, dureeAction(DJ));
  poses.forEach((p, k) => { if (k) assert.ok(p.t > poses[k - 1].t, `pose ${k} après la précédente`); });
  for (const p of poses) for (const qui of [p.attaquant, p.defenseur]) for (const nom of Object.keys(qui.pieces)) assert.ok((A.pieces as readonly string[]).includes(nom), `pièce inconnue : ${nom}`);
});

test('Double jambe : au début, les deux sont debout à leur place', () => {
  for (const t of [0, -1]) {
    const p = poseAction(DJ, t, 0.7)!;
    proche(p.ecart, 0.7, 'l’écart du départ');
    assert.equal(p.recul, 0);
    for (const qui of [p.attaquant, p.defenseur]) {
      assert.deepEqual([qui.haut, qui.penche], [0, 0]);
      assert.ok(Object.values(qui.pieces).every((a) => a === 0));
    }
    const av = avanceesAction(p, 0.7);
    proche(av.attaquant, 0); proche(av.defenseur, 0);
  }
});

test('Double jambe : en garde, l’attaquant prend sa distance, quel que soit l’endroit d’où il part', () => {
  const garde = A.actions[DJ].poses[1];
  for (const depart of [0.3, 0.5, 1]) {
    const p = poseAction(DJ, garde.t, depart)!, av = avanceesAction(p, depart);
    proche(p.ecart, garde.ecart!);
    proche(depart - av.attaquant - av.defenseur, garde.ecart!, 'la distance entre les deux est celle de la pose');
  }
  assert.ok(avanceesAction(poseAction(DJ, garde.t, 0.3)!, 0.3).attaquant < 0, 'parti de trop près, il recule d’abord');
  assert.ok(avanceesAction(poseAction(DJ, garde.t, 1)!, 1).attaquant > 0, 'parti de loin, il avance');
});

test('Double jambe : au plongeon, l’attaquant entre aux jambes, penché en avant, abaissé, les bras tendus', () => {
  const garde = poseAction(DJ, 0.45)!, p = poseAction(DJ, 0.85)!;
  assert.ok(p.ecart < garde.ecart, 'il se rapproche');
  assert.ok(p.attaquant.penche > 0.6, 'penché en avant');
  assert.ok(p.attaquant.pieces.brasGauche > 1 && p.attaquant.pieces.brasDroit > 1, 'bras vers l’avant');
  assert.ok(p.attaquant.haut < 0, 'il s’abaisse');
  assert.ok(p.defenseur.penche > -0.5, 'le gardien est encore debout');
});

test('Double jambe : au sol, le gardien est sur le dos, il a reculé, et l’attaquant est allongé sur lui', () => {
  for (const t of [1.25, 1.45, 1.65]) {
    const p = poseAction(DJ, t)!;
    assert.ok(p.defenseur.penche <= -1.5, `gardien sur le dos à ${t} s`);
    assert.ok(p.defenseur.haut > 0, 'son dos est posé sur le sol, pas dedans');
    assert.ok(p.recul > 0, 'il a reculé en tombant');
    assert.ok(p.attaquant.penche >= 1.1, 'attaquant allongé');
    assert.ok(p.ecart < 0.6, 'attaquant sur lui');
  }
});

test('Double jambe : entre deux poses clés, le mouvement est continu et sans à-coup', () => {
  const p0 = poseAction(DJ, 0.45)!, p1 = poseAction(DJ, 0.85)!, milieu = poseAction(DJ, 0.65)!;
  proche(milieu.ecart, (p0.ecart + p1.ecart) / 2);
  proche(milieu.attaquant.pieces.brasGauche, (p0.attaquant.pieces.brasGauche + p1.attaquant.pieces.brasGauche) / 2);
  // Une pièce absente d'une pose vaut 0 : elle rejoint sa place en douceur.
  const debut = poseAction(DJ, 0.225)!;
  proche(debut.attaquant.pieces.brasGauche, A.actions[DJ].poses[1].attaquant.pieces.brasGauche / 2);
  // Aucun saut d'une image à l'autre (60 images par seconde).
  for (let t = 0; t < dureeAction(DJ); t += 1 / 60) {
    const a = poseAction(DJ, t, 0.5)!, b = poseAction(DJ, t + 1 / 60, 0.5)!;
    assert.ok(Math.abs(a.defenseur.penche - b.defenseur.penche) < 0.12 && Math.abs(a.ecart - b.ecart) < 0.03 && Math.abs(a.attaquant.penche - b.attaquant.penche) < 0.08, `saut à ${t.toFixed(2)} s`);
  }
  assert.equal(poseAction('inconnue', 1), null);
});

test('Double jambe : le gardien ne fait que reculer, et l’attaquant le suit', () => {
  const sol = poseAction(DJ, 1.45, 0.5)!, av = avanceesAction(sol, 0.5);
  proche(av.defenseur, -sol.recul);
  assert.ok(av.defenseur < 0, 'le gardien recule');
  proche(0.5 - av.attaquant - av.defenseur, sol.ecart, 'l’écart de la pose est tenu malgré le recul');
});

test('Double jambe : à la fin, le gardien est sur le dos et l’attaquant allongé sur lui (ils ne se relèvent pas dans l’action)', () => {
  for (const t of [dureeAction(DJ), dureeAction(DJ) + 5]) {
    const p = poseAction(DJ, t, 0.7)!;
    assert.ok(p.defenseur.penche <= -1.5 && p.attaquant.penche >= 1.1 && p.ecart < 0.6 && p.recul > 0);
  }
});

test('Cadrage : pendant l’action, la vue va du joueur vers le personnage ; sinon elle reste sur le joueur', () => {
  assert.deepEqual(cadrageAction(false), { vers: 0, derriere: 0 });
  const c = cadrageAction(true);
  assert.ok(c.vers > 0 && c.vers <= 1 && c.derriere >= 0 && c.derriere < 1);
});

test('Réaction : chaque personnage réagit selon son style ; Eric, le gardien, en vieux maître', () => {
  assert.equal(styleDe('vestiaire-gardien'), 'maitre');
  assert.equal(styleDe('un-inconnu'), A.styleDefaut);
  assert.equal(reactionDe('vestiaire-gardien'), A.reactions.maitre[0]);
  assert.equal(reactionDe('un-inconnu'), A.reactions[A.styleDefaut][0]);
  for (const [style, phrases] of Object.entries(A.reactions)) { assert.ok(phrases.length > 0, style); phrases.forEach((p) => assert.ok(p.length > 10 && p.length <= 160, `phrase trop longue ou vide : ${p}`)); }
  for (const style of Object.values(A.styles)) assert.ok(A.reactions[style], `style sans phrase : ${style}`);
  assert.ok(A.reactions[A.styleDefaut]);
});

test('Réaction : les phrases tournent quand on recommence', () => {
  const n = A.reactions.maitre.length;
  assert.ok(n >= 2);
  assert.notEqual(reactionDe('vestiaire-gardien', 0), reactionDe('vestiaire-gardien', 1));
  assert.equal(reactionDe('vestiaire-gardien', n), reactionDe('vestiaire-gardien', 0));
});

test('Suite de l’action : un combat seulement si le personnage en proposait un et qu’il est dans la liste (vide aujourd’hui)', () => {
  assert.equal(A.combats.length, 0, 'aucun personnage branché pour l’instant');
  assert.equal(suiteAction('vestiaire-gardien', false), 'reaction');
  assert.equal(suiteAction('vestiaire-gardien', true), 'reaction', 'pas dans la liste');
  A.combats.push('club-malik');
  try {
    assert.equal(suiteAction('club-malik', true), 'combat');
    assert.equal(suiteAction('club-malik', false), 'reaction', 'il ne proposait pas de combat à ce moment-là');
  } finally { A.combats.pop(); }
});
