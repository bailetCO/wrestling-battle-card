import { test } from 'node:test';
import { boudins } from '../src/moteur/corps-solides';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { actionChoisie, actionFinie, actionsProposees, departReleve, avanceesAction, cadrageAction, cibleAction, dureeAction, nomAction, phaseAction, poseAction } from '../src/moteur/action-monde';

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
  assert.ok(avanceesAction(poseAction(DJ, garde.t, 1.6)!, 1.6).attaquant > 0, 'parti de loin, il avance');
});

// Les plans décrits par Corentin (11/12/2026), sur le pantin à 15 pièces. Angles vus de profil : pièce − penche.
const genou = (q: { pieces: Record<string, number> }, cote: 'Gauche' | 'Droit') => q.pieces['tibia' + cote] ?? 0;
const bas = (q: Parameters<typeof boudins>[0], nom: string) => { const x = boudins(q, 0, 0).find((k) => k.nom === nom)!; return Math.min(x.a[1], x.b[1]) - x.r; };

test('Double jambe : de la garde à l’impact, puis jambe avant à 90° et jambe arrière qui traîne (plans 1 à 3 de Corentin)', () => {
  const garde = poseAction(DJ, 0.45)!, impact = poseAction(DJ, 0.66)!, p = poseAction(DJ, 0.85)!;
  assert.ok(impact.ecart < garde.ecart && p.ecart < impact.ecart, 'il se rapproche');
  // Plan 1 : les deux sont fléchis, dos incliné ; l'attaquant a les coudes pliés, le défenseur les bras devant lui.
  assert.ok(genou(garde.attaquant, 'Gauche') > 0.5 && genou(garde.defenseur, 'Gauche') > 0.3, 'genoux fléchis en garde');
  assert.ok(garde.attaquant.pieces.avantBrasGauche > 0.5 && garde.attaquant.penche > garde.defenseur.penche, 'coudes pliés, plus penché que l’autre');
  // Plan 2 : l'impact. Tête à côté de la hanche (décalé), mains du défenseur vers ses épaules, coudes repliés.
  assert.ok(impact.attaquant.penche > 0.6 && (impact.attaquant.cote ?? 0) > 0.05, 'penché, la tête passe à côté de la hanche');
  assert.ok(impact.attaquant.pieces.jambeGauche - impact.attaquant.penche > 0.8, 'le pied avant part loin devant');
  assert.ok(impact.defenseur.pieces.avantBrasGauche > 0.6 && impact.defenseur.pieces.avantBrasDroit > 0.6, 'coudes du défenseur repliés');
  // Plan 3 : jambe avant pliée à 90°, pied posé ; la jambe arrière traîne, légèrement fléchie ; le défenseur ne bouge pas encore.
  assert.ok(Math.abs(genou(p.attaquant, 'Gauche') - Math.PI / 2) < 0.25, 'jambe avant à 90°');
  assert.ok(p.attaquant.pieces.jambeDroite - p.attaquant.penche < -0.8 && genou(p.attaquant, 'Droit') < 0.6, 'la jambe arrière traîne, à peine fléchie');
  assert.ok(p.attaquant.penche < impact.attaquant.penche, 'le dos se redresse');
  assert.ok(Math.abs(p.defenseur.pieces.jambeGauche - p.defenseur.penche - (impact.defenseur.pieces.jambeGauche - impact.defenseur.penche)) < 0.05 && p.recul === 0, 'le défenseur ne bouge pas encore');
  for (const q of [garde, impact, p]) for (const qui of [q.attaquant, q.defenseur]) assert.ok(bas(qui, 'piedGauche') > -0.02 && bas(qui, 'piedDroit') > -0.02, 'aucun pied dans le sol');
});

test('Double jambe : le genou avant se pose, la jambe arrière vient en appui sur le côté, puis le défenseur bascule en arrière (plan 4 de Corentin)', () => {
  const pousse = poseAction(DJ, 1.0)!, bascule = poseAction(DJ, 1.21)!, sol = poseAction(DJ, 1.46)!;
  // La jambe avant continue de pousser et pose le genou (pied et genou au sol, entre ses jambes) ; la jambe arrière vient
  // se poser sur le côté de l'adversaire, en appui, à peine fléchie.
  assert.ok(bas(pousse.attaquant, 'tibiaGauche') < 0.05 && genou(pousse.attaquant, 'Gauche') > 1.3, 'le genou avant est posé au sol');
  assert.ok((pousse.attaquant.pieces.ecarteJambeDroite ?? 0) > 0.3 && pousse.attaquant.pieces.jambeDroite - pousse.attaquant.penche > 0.5, 'la jambe arrière est venue devant, sur le côté');
  assert.ok(genou(pousse.attaquant, 'Droit') > 0.15 && genou(pousse.attaquant, 'Droit') < 0.8 && Math.abs(bas(pousse.attaquant, 'piedDroit')) < 0.03, 'en appui, pied au sol, à peine fléchie');
  // Une main sur chaque jambe, par l'extérieur : le bras du côté de la tête reste près du corps, l'autre s'écarte pour faire le tour.
  for (const t of [0.66, 0.85, 1.0]) assert.ok((poseAction(DJ, t)!.attaquant.pieces.ecarteBrasDroit ?? 0) > 0.3, `à ${t} s : le bras droit passe par l’extérieur`);
  assert.ok(pousse.attaquant.pieces.avantBrasGauche > 0.3 && pousse.defenseur.pieces.avantBrasDroit > 0.6, 'coudes fléchis des deux');
  assert.ok(bascule.defenseur.penche < 0 && bascule.defenseur.penche > sol.defenseur.penche, 'il part en arrière, pas encore à plat');
  assert.ok(bascule.recul > pousse.recul, 'il recule en tombant');
});

test('Double jambe : au sol, le gardien est sur le dos, il a reculé, et l’attaquant est allongé sur lui', () => {
  for (const t of [A.actions[DJ].phases[2].fin, 1.55, 1.65]) { // dès la fin du renversement (plus long depuis la vidéo modèle : poussée, puis bascule)
    const p = poseAction(DJ, t)!;
    assert.ok(p.defenseur.penche <= -1.5, `gardien sur le dos à ${t} s`);
    assert.ok(p.defenseur.haut > 0, 'son dos est posé sur le sol, pas dedans');
    assert.ok(p.recul > 0, 'il a reculé en tombant');
    assert.ok(p.attaquant.penche >= 0.85, 'attaquant penché sur lui');
    assert.ok(p.ecart < 0.6, 'attaquant sur lui');
  }
  // La fin (Corentin, 11/12/2026) : il s'est jeté sur lui, poitrine contre poitrine, les deux corps en croix ; l'autre le retient.
  const fin = poseAction(DJ, 1.65)!;
  assert.ok(Math.abs((fin.attaquant.tourne ?? 0) - Math.PI / 2) < 0.05 && fin.attaquant.penche > 1.3, 'à plat ventre, en travers');
  assert.ok(fin.defenseur.pieces.avantBrasGauche > 1 && fin.defenseur.pieces.avantBrasDroit > 1, 'celui du dessous referme les bras sur lui');
  const poitrine = (q: ReturnType<typeof boudins>) => { const b = q.find((x) => x.nom === 'buste')!; return [(b.a[0] + b.b[0]) / 2, (b.a[2] + b.b[2]) / 2]; };
  const pa = poitrine(boudins(fin.attaquant, 0, 0)), pd = poitrine(boudins(fin.defenseur, fin.ecart, Math.PI));
  assert.ok(Math.hypot(pa[0] - pd[0], pa[1] - pd[1]) < 0.15, 'les deux poitrines sont l’une sur l’autre');
});

test('Double jambe : entre deux poses clés, le mouvement est continu et sans à-coup', () => {
  const p0 = poseAction(DJ, 0.45)!, p1 = poseAction(DJ, 0.66)!, milieu = poseAction(DJ, 0.555)!; // entre la garde et le pas de pénétration
  proche(milieu.ecart, (p0.ecart + p1.ecart) / 2);
  proche(milieu.attaquant.pieces.brasGauche, (p0.attaquant.pieces.brasGauche + p1.attaquant.pieces.brasGauche) / 2);
  // Une pièce absente d'une pose vaut 0 : elle rejoint sa place en douceur.
  const debut = poseAction(DJ, 0.225)!;
  proche(debut.attaquant.pieces.brasGauche, A.actions[DJ].poses[1].attaquant.pieces.brasGauche / 2);
  // Aucun saut d'une image à l'autre (60 images par seconde).
  for (let t = 0; t < dureeAction(DJ); t += 1 / 60) {
    const a = poseAction(DJ, t, 0.5)!, b = poseAction(DJ, t + 1 / 60, 0.5)!;
    assert.ok(Math.abs(a.defenseur.penche - b.defenseur.penche) < 0.12 && Math.abs(a.ecart - b.ecart) < 0.09 /* il se jette sur lui à la fin ; la pénétration est vive : 0,6 taille en 0,3 s dans la vidéo modèle */ && Math.abs(a.attaquant.penche - b.attaquant.penche) < 0.08, `saut à ${t.toFixed(2)} s`);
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
    assert.ok(p.defenseur.penche <= -1.5 && p.attaquant.penche >= 0.85 && p.ecart < 0.6 && p.recul > 0);
  }
});

test('Cadrage : pendant l’action, la vue va du joueur vers le personnage ; sinon elle reste sur le joueur', () => {
  assert.deepEqual(cadrageAction(false), { vers: 0, derriere: 0 });
  const c = cadrageAction(true);
  assert.ok(c.vers > 0 && c.vers <= 1 && c.derriere >= 0 && c.derriere < 1);
});

// Ce qui suit l'action (le combat du personnage, ou sa garde pour rire) : tests/suite-action.test.ts.

test('Gestes du monde : le bouton d’action propose trois gestes, dans l’ordre, et la double jambe n’en fait pas partie', () => {
  assert.deepEqual(actionsProposees(), ['arrache-tete', 'hanche', 'bras-volee']);
  assert.deepEqual(actionsProposees().map(nomAction), ['Arraché de tête', 'Hanché', 'Bras à la volée']);
  assert.ok(A.actions[DJ], 'la double jambe reste définie, pour les scènes de combat');
});

test('Gestes du monde : chaque geste a ses moments, finit dans une position d’où l’on se relève, et aucun ne dure plus de 2 secondes', () => {
  for (const g of actionsProposees()) {
    const a = A.actions[g], fin = a.phases.at(-1)!;
    assert.ok(dureeAction(g) > 1 && dureeAction(g) <= 2, `${g} : ${dureeAction(g)} s`);
    assert.ok(a.phases.every((p, i) => !i || p.fin > a.phases[i - 1].fin), `${g} : moments dans l'ordre`);
    assert.ok(a.poses.every((p, i) => !i || p.t > a.poses[i - 1].t), `${g} : poses dans l'ordre`);
    proche(a.poses.at(-1)!.t, fin.fin);
    for (const qui of [fin.attaquant, fin.defenseur]) assert.ok(REGLES.monde.releve.positions[qui as keyof typeof REGLES.monde.releve.positions], `${g} : position de fin inconnue (${qui})`);
  }
});

test('Gestes du monde : après une roulade avant, le relevé part de la pose « sur le dos », sans refaire le tour', () => {
  const fin = poseAction('arrache-tete', dureeAction('arrache-tete'), 1)!.defenseur;
  assert.ok(fin.penche > Math.PI, 'la roulade finit au-delà du demi-tour');
  assert.ok(Math.abs(departReleve(fin).penche + Math.PI / 2) < 0.01, 'sur le dos');
  proche(departReleve({ haut: 0, penche: 0.3, pieces: {} }).penche, 0.3);
  assert.equal(departReleve({ haut: 0.2, penche: 0, tourne: 1, pieces: { tete: 1 } }).tourne, 1);
});
