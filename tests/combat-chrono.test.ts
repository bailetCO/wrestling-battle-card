// Combat au chrono du tapis 3D (Corentin, 10/12/2026, QCM). Un test par règle ; aucun affichage.
// Décisions : docs/monde-ouvert/decisions-suite.md, « Combat 3D : les chiffres ».

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, REGLES } from '../src/moteur/config';
import {
  avancer, chronoAffiche, creerCombatChrono, distanceLutteurs, dureeAction, dureeRecharge, lancer, phaseChrono, rechargeRestante,
  refusLancer, refusRepondre, repondre, vueDeLAttaque, type EtatChrono, type Point,
  lutteDispo, refusSouffler, souffler,
} from '../src/moteur/combat-chrono';
import { creerCombat, jouerTour } from '../src/moteur/combat';
import { c, testeur, toujours } from './outils';

const C = REGLES.combatChrono;
const IMMOBILES: [Point, Point] = [{ x: 0, z: 0 }, { x: 0, z: 0 }];
const SAUVE = { choisirFace: () => 'pile' as const };
const H = toujours(0); // tout réussit
const neuf = (): EtatChrono => creerCombatChrono(testeur({ nom: 'A' }), testeur({ nom: 'B' }));
// Les deux lutteurs face à face, à `d` mètres, autour du point (x, 0).
const face = (d = 1.2, x = 0): EtatChrono => {
  const e = neuf();
  e.pos = [{ x: x - d / 2, z: 0 }, { x: x + d / 2, z: 0 }];
  return e;
};
const passer = (e: EtatChrono, s: number, v = IMMOBILES): EtatChrono => avancer(e, s, v, H, SAUVE);

describe('Combat au chrono : les chiffres choisis par Corentin', () => {
  it('sont dans REGLES.combatChrono', () => {
    assert.equal(C.periodeS, 45);
    assert.equal(C.chronoAfficheS, 180);
    assert.deepEqual(C.rechargeParPoint, { verte: 0.5, orange: 0.75, rouge: 1 });
    assert.equal(C.fenetreS, 2.5);
    assert.equal(C.fenetrePresS, 2);
    assert.equal(C.portee, 1.5);
    assert.equal(C.pres, 1);
    assert.equal(C.sortieAPied.points, 1);
    assert.equal(C.cinematique.facteur, 0.72);
    assert.equal(C.repriseS, 1);
    assert.equal(C.reculParPoint, 0.4);
    assert.deepEqual(C.passivite, { secondes: 15, points: 1 });
    assert.deepEqual(C.lanceurs, ['attaque', 'defense', 'contre', 'feinte']);
    assert.deepEqual(C.vue, { facile: 'nom', normal: 'geste', fort: 'signal', expert: 'signal' });
    assert.ok(C.recuperation.loin > C.recuperation.aPortee);
  });
});

describe('Combat au chrono : le temps', () => {
  it('le joueur voit 3:00 au départ, et le chrono défile 4 fois plus vite que le temps réel', () => {
    let e = neuf();
    assert.equal(chronoAffiche(e).texte, '3:00');
    e = passer(e, 15);
    assert.equal(chronoAffiche(e).texte, '2:00');
    e = passer(e, 22.5);
    assert.equal(chronoAffiche(e).texte, '0:30');
  });

  it('au bout de 45 secondes la période s\'arrête : le meneur la gagne, chrono et places remis', () => {
    let e = repondre(lancer(face(), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE); // l'attaque bat la feinte
    assert.ok(e.combat.joueurs[0].score > 0);
    e = passer(e, 44);
    assert.equal(e.combat.periode, 1);
    e = passer(e, 1.1);
    assert.equal(e.combat.periode, 2);
    assert.equal(e.combat.joueurs[0].periodesGagnees, 1);
    assert.equal(e.reste, C.periodeS);
    assert.equal(distanceLutteurs(e), C.tapis.ecartDepart);
    assert.equal(e.combat.joueurs[0].score, 0);
  });

  it('le chrono tourne pendant la fenêtre de réponse et pendant l\'action', () => {
    let e = lancer(face(), 0, c('attaque_base'));
    e = passer(e, 1);
    assert.equal(phaseChrono(e), 'fenetre');
    assert.equal(e.reste, C.periodeS - 1);
    e = repondre(e, 1, c('feinte'), H, SAUVE);
    assert.equal(phaseChrono(e), 'cinematique');
    e = passer(e, 1);
    assert.equal(e.reste, C.periodeS - 2);
  });

  it('une technique partie avant la fin du temps va au bout, puis la période s\'arrête', () => {
    let e = face();
    e.reste = 0.5;
    e = lancer(e, 0, c('attaque_base'));
    e = passer(e, 0.6);
    assert.equal(e.combat.periode, 1, 'la fenêtre est encore ouverte');
    e = passer(e, C.fenetreS); // pas de réponse : l'attaque passe, puis temps écoulé
    assert.equal(e.combat.periode, 2);
    assert.equal(e.combat.joueurs[0].periodesGagnees, 1);
  });

  it('victoire comme en cartes : 2 périodes gagnées, et 10 points d\'écart arrêtent la période', () => {
    let e = face();
    e.combat.joueurs[0].score = REGLES.ecartSuperiorite - 2;
    e = repondre(lancer(e, 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    assert.equal(e.combat.periode, 2, 'écart de 10 : période arrêtée');
    assert.equal(e.reste, C.periodeS);
    e = passer(e, 3);
    e.pos = face().pos;
    e.combat.joueurs[0].score = REGLES.ecartSuperiorite - 2;
    e = repondre(lancer(e, 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    assert.equal(e.combat.termine, true);
    assert.equal(e.combat.vainqueur, 0);
  });

  it('il n\'y a plus de tours : après 15 échanges dans la même période, elle continue', () => {
    let e = face();
    for (let i = 0; i < 15; i++) {
      e.recharges = [{}, {}];
      e.cinematique = 0;
      e.reprise = 0;
      e.pos = face().pos;
      for (const l of e.combat.joueurs) { l.endurance = l.def.enduranceMax; l.score = 0; }
      e = repondre(lancer(e, 0, c('feinte')), 1, c('feinte'), H, SAUVE);
    }
    assert.equal(e.combat.periode, 1);
    assert.equal(e.combat.termine, false);
  });
});

describe('Combat au chrono : lancer une technique', () => {
  it('seulement à portée (1,5 m) : au départ, à 2 m, il faut d\'abord s\'approcher', () => {
    let e = neuf();
    assert.match(refusLancer(e, 0, c('attaque_base')) ?? '', /loin/);
    e = passer(e, 0.4, [{ x: C.vitesse, z: 0 }, { x: 0, z: 0 }]); // A avance d'un mètre
    assert.equal(refusLancer(e, 0, c('attaque_base')), null);
  });

  it('toutes les actions peuvent être lancées : attaque, feinte, défense, contre', () => {
    const e = face();
    for (const a of ['attaque_base', 'feinte', 'sprawl', 'contre'] as const) assert.equal(refusLancer(e, 0, c(a)), null, a);
    assert.match(refusLancer(e, 0, c('lutte')) ?? '', /impossible/, 'la Lutte : seulement en secours');
    assert.match(refusLancer(e, 0, { action: 'souffle' }) ?? '', /ne se lance pas/);
  });

  it('pas pendant une fenêtre de réponse ni pendant une action', () => {
    let e = lancer(face(), 0, c('attaque_base'));
    assert.match(refusLancer(e, 1, c('attaque_base')) ?? '', /en cours/);
    e = repondre(e, 1, c('defense'), H, SAUVE);
    assert.match(refusLancer(e, 1, c('attaque_base')) ?? '', /en cours/);
    assert.equal(phaseChrono(e), 'cinematique');
    e = passer(e, 3);
    assert.equal(phaseChrono(e), 'libre');
  });

  it('on ne bouge pas pendant la fenêtre de réponse', () => {
    const e = lancer(face(), 0, c('attaque_base'));
    const apres = passer(e, 0.5, [{ x: -2, z: 0 }, { x: 2, z: 0 }]);
    assert.deepEqual(apres.pos, e.pos);
  });

  it('la vitesse de déplacement est plafonnée', () => {
    const e = passer(neuf(), 1, [{ x: -50, z: 0 }, { x: 0, z: 0 }]);
    assert.ok(Math.abs(e.pos[0].x - (-C.tapis.ecartDepart / 2 - C.vitesse)) < 1e-9);
  });
});

describe('Combat au chrono : la recharge des touches', () => {
  it('0,5 s par point de coût en zone verte : Attaque (4) = 2 s, Contre (6) = 3 s', () => {
    const e = face();
    assert.equal(dureeRecharge(e, 0, c('attaque_base')), 2);
    assert.equal(dureeRecharge(e, 0, c('contre')), 3);
  });

  it('0,75 s en zone orange, 1 s en zone rouge', () => {
    const e = face();
    e.combat.joueurs[0].endurance = 50; // entre 1/3 et 2/3 de 100
    assert.equal(dureeRecharge(e, 0, c('attaque_base')), 3);
    e.combat.joueurs[0].endurance = 20;
    assert.equal(dureeRecharge(e, 0, c('attaque_base')), 4);
  });

  it('la touche jouée recharge, les autres restent prêtes ; elle revient une fois le temps passé', () => {
    let e = lancer(face(), 0, c('attaque_base'));
    e = repondre(e, 1, c('defense'), H, SAUVE);
    assert.equal(rechargeRestante(e, 0, c('attaque_base')), 2);
    assert.equal(rechargeRestante(e, 1, c('defense')), 1.5);
    e = passer(passer(e, 2), 1.1); // les 2 s de recharge de l'Attaque ; l'action à l'écran puis la reprise sont finies aussi
    assert.equal(rechargeRestante(e, 0, c('attaque_base')), 0);
    e.pos = face().pos; // l'échange les a écartés : on les remet à portée
    assert.equal(refusLancer(e, 0, c('attaque_base')), null);
    e = lancer(e, 0, c('attaque_base'));
    e = repondre(e, 1, c('esquive'), H, SAUVE);
    e = passer(e, 1);
    e.pos = face().pos;
    assert.match(refusLancer({ ...e, cinematique: 0, reprise: 0 }, 0, c('attaque_base')) ?? '', /recharge/);
    assert.equal(refusLancer({ ...e, cinematique: 0, reprise: 0 }, 0, c('simple_jambe')), null);
  });

  it('on ne répond pas avec une touche qui recharge', () => {
    let e = face();
    e.recharges[1].defense = 1;
    e = lancer(e, 0, c('attaque_base'));
    assert.match(refusRepondre(e, 1, c('defense')) ?? '', /recharge/);
    assert.equal(refusRepondre(e, 1, c('esquive')), null);
  });
});

describe('Combat au chrono : la fenêtre de réponse', () => {
  it('2,5 s à portée, 2 s de très près (moins de 1 m)', () => {
    assert.equal(lancer(face(1.2), 0, c('attaque_base')).echange?.duree, 2.5);
    assert.equal(lancer(face(0.8), 0, c('attaque_base')).echange?.duree, 2);
  });

  it('seul celui qui subit la technique peut répondre', () => {
    const e = lancer(face(), 0, c('attaque_base'));
    assert.match(refusRepondre(e, 0, c('defense')) ?? '', /Rien/);
    assert.equal(refusRepondre(e, 1, c('defense')), null);
    assert.match(refusRepondre(face(), 1, c('defense')) ?? '', /Rien/);
  });

  it('une réponse donne le même résultat que le même tour en combat de cartes', () => {
    const e = repondre(lancer(face(), 0, c('double_jambe')), 1, c('sprawl'), H, SAUVE);
    const cartes = jouerTour(creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: true }), c('double_jambe'), c('sprawl'), H, SAUVE);
    assert.deepEqual(e.combat.joueurs.map((l) => [l.score, l.endurance]), cartes.joueurs.map((l) => [l.score, l.endurance]));
  });

  it('sans réponse à temps : l\'attaque passe comme contre une action ratée, sans coût pour celui qui n\'a pas répondu', () => {
    let e = lancer(face(), 0, c('attaque_base'));
    const avant = e.combat.joueurs[1].endurance;
    e = passer(e, C.fenetreS - 0.1);
    assert.equal(phaseChrono(e), 'fenetre');
    e = passer(e, 0.2);
    assert.equal(phaseChrono(e), 'cinematique');
    assert.ok(e.combat.joueurs[0].score >= 2, 'l\'attaque a marqué');
    assert.ok(e.combat.joueurs[1].endurance >= avant - 1.01, 'aucun coût d\'action (seulement l\'effet de l\'attaque)');
    assert.deepEqual(e.recharges[1], {}, 'aucune touche du défenseur ne recharge');
  });

  it('ce que voit celui qui répond dépend du niveau de l\'adversaire', () => {
    assert.equal(vueDeLAttaque('facile'), 'nom');
    assert.equal(vueDeLAttaque('normal'), 'geste');
    assert.equal(vueDeLAttaque('fort'), 'signal');
    assert.equal(vueDeLAttaque('expert'), 'signal');
  });
});

describe('Combat au chrono : la récupération d\'endurance', () => {
  const fatigue = (d: number): EtatChrono => {
    const e = face(d);
    for (const l of e.combat.joueurs) l.endurance = 40;
    return e;
  };
  it('elle revient en continu, et plus vite hors de portée', () => {
    const pres = passer(fatigue(1.2), 5).combat.joueurs[0].endurance - 40;
    const loin = passer(fatigue(3), 5).combat.joueurs[0].endurance - 40;
    assert.ok(pres > 0);
    assert.ok(Math.abs(loin / pres - C.recuperation.loin / C.recuperation.aPortee) < 1e-9);
  });

  it('elle ne dépasse jamais l\'endurance max', () => {
    assert.equal(passer(neuf(), 10).combat.joueurs[0].endurance, 100);
  });
});

describe('Combat au chrono : la sortie de zone', () => {
  it('un pied hors du cercle en marchant : 1 point pour l\'autre, retour des deux au centre', () => {
    let e = neuf();
    e.pos[0] = { x: -(C.tapis.rayon - 0.1), z: 0 };
    e = passer(e, 0.1, [{ x: -C.vitesse, z: 0 }, { x: 0, z: 0 }]);
    assert.equal(e.combat.joueurs[1].score, C.sortieAPied.points);
    assert.equal(e.combat.joueurs[0].score, 0);
    assert.deepEqual(e.pos, neuf().pos);
  });

  it('rester dans le cercle ne donne rien', () => {
    let e = neuf();
    e.pos[0] = { x: -(C.tapis.rayon - 0.5), z: 0 };
    e = passer(e, 0.1, [{ x: -C.vitesse, z: 0 }, { x: 0, z: 0 }]);
    assert.equal(e.combat.joueurs[1].score, 0);
  });

  it('poussé dehors : une attaque qui marque près du bord fait reculer l\'adversaire hors du cercle, 1 point de plus', () => {
    const bord = repondre(lancer(face(1.2, C.tapis.rayon - 0.7), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    const centre = repondre(lancer(face(1.2), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    assert.equal(bord.combat.joueurs[0].score, centre.combat.joueurs[0].score + C.sortieAPied.points);
    assert.deepEqual(bord.pos, neuf().pos);
    assert.ok(Math.abs(centre.pos[1].x - (0.6 + 2 * C.reculParPoint)) < 1e-9, 'au centre, il recule seulement (2 points : 0,8 m)');
  });

  it('l\'action « Sortie de zone » reste : son point, puis retour au centre, sans point en plus', () => {
    const e = repondre(lancer(face(1.2, 2), 0, c('sortie_zone')), 1, c('feinte'), H, SAUVE);
    assert.equal(e.combat.joueurs[0].score, 1);
    assert.deepEqual(e.pos, neuf().pos);
  });

  it('une sortie qui fait 10 points d\'écart arrête la période', () => {
    let e = neuf();
    e.combat.joueurs[1].score = REGLES.ecartSuperiorite - 1;
    e.pos[0] = { x: -(C.tapis.rayon - 0.1), z: 0 };
    e = passer(e, 0.1, [{ x: -C.vitesse, z: 0 }, { x: 0, z: 0 }]);
    assert.equal(e.combat.periode, 2);
    assert.equal(e.combat.joueurs[1].periodesGagnees, 1);
  });
});

describe('Combat au chrono : l\'action qui se joue à l\'écran', () => {
  it('chaque durée validée est raccourcie dans la même proportion : 2 → 1,44 s ; 2,5 → 1,8 s ; 3 → 2,16 s', () => {
    assert.equal(dureeAction(c('sprawl')), 1.44);
    assert.equal(dureeAction(c('feinte')), 1.44);
    assert.equal(dureeAction(c('attaque_base')), 1.8);
    assert.equal(dureeAction(c('contre')), 1.8);
    assert.equal(dureeAction(c('double_jambe')), 2.16); // grosse attaque (4 points)
  });

  it('seule l\'action qui réussit se joue : celle de l\'attaquant quand son attaque passe', () => {
    const e = repondre(lancer(face(), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    assert.deepEqual(e.joue, { gagnant: 0, choix: c('attaque_base'), duree: 1.8 });
    assert.equal(e.cinematique, 1.8);
  });

  it('… celle du défenseur quand sa défense arrête l\'attaque', () => {
    const e = repondre(lancer(face(), 0, c('double_jambe')), 1, c('sprawl'), H, SAUVE);
    assert.equal(e.joue?.gagnant, 1);
    assert.equal(e.joue?.choix.action, 'sprawl');
    assert.equal(e.cinematique, 1.44);
  });

  it('si aucune action ne réussit, rien ne se joue : on peut relancer tout de suite', () => {
    const fatigues = face();
    for (const l of fatigues.combat.joueurs) l.endurance = 20; // zone rouge : une action peut rater
    const e = repondre(lancer(fatigues, 0, c('attaque_base')), 1, c('feinte'), toujours(0.999), SAUVE); // tout rate
    assert.equal(e.joue, null);
    assert.equal(phaseChrono(e), 'libre');
  });

  it('une défense lancée « dans le vide » que l\'autre laisse passer ne marque rien', () => {
    let e = lancer(face(), 0, c('sprawl'));
    e = passer(e, C.fenetreS + 0.01);
    assert.equal(e.combat.joueurs[0].score, 0);
    assert.equal(e.combat.joueurs[1].score, 0);
  });
});

describe('Combat au chrono : la reprise après un échange', () => {
  it('après l\'action à l\'écran, personne ne peut lancer pendant 1 s : on se replace, puis on relance', () => {
    let e = repondre(lancer(face(), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    e = passer(e, e.cinematique);
    assert.equal(phaseChrono(e), 'libre');
    assert.match(refusLancer(e, 1, c('simple_jambe')) ?? '', /replacent/);
    const bouge = passer(e, 0.5, [{ x: -1, z: 0 }, { x: 0, z: 0 }]);
    assert.ok(bouge.pos[0].x < e.pos[0].x, 'on peut se déplacer pendant la reprise');
    e = passer(e, C.repriseS + 0.01);
    assert.equal(refusLancer({ ...e, pos: face().pos }, 1, c('simple_jambe')), null);
  });

  it('la reprise ne commence qu\'après l\'action à l\'écran', () => {
    let e = repondre(lancer(face(), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    e = passer(e, 1);
    assert.equal(e.reprise, C.repriseS);
  });
});

describe('Combat au chrono : poussé, selon les points', () => {
  it('0,4 m de recul par point marqué : une attaque à 4 points fait reculer de 1,6 m', () => {
    const e = repondre(lancer(face(1.2), 0, c('double_jambe')), 1, c('feinte'), H, SAUVE);
    const points = e.combat.joueurs[0].score;
    assert.ok(points >= 4);
    assert.ok(Math.abs(e.pos[1].x - (0.6 + points * C.reculParPoint)) < 1e-9);
  });

  it('le défenseur qui marque (sprawl) fait reculer l\'attaquant', () => {
    const e = repondre(lancer(face(1.2), 0, c('double_jambe')), 1, c('sprawl'), H, SAUVE);
    const points = e.combat.joueurs[1].score;
    assert.ok(points > 0);
    assert.ok(Math.abs(e.pos[0].x - (-0.6 - points * C.reculParPoint)) < 1e-9);
  });
});

describe('Combat au chrono : la passivité', () => {
  it('15 secondes sans jouer d\'attaque : 1 point pour l\'autre, et le compteur repart', () => {
    let e = face(3);
    e.sansAttaque = [0, -100]; // on ne regarde que A
    e = passer(e, 14.9);
    assert.equal(e.combat.joueurs[1].score, 0);
    e = passer(e, 0.2);
    assert.equal(e.combat.joueurs[1].score, C.passivite.points);
    assert.ok(e.sansAttaque[0] < 1);
  });

  it('jouer une attaque (lancée ou en réponse) remet le compteur à zéro ; une défense, non', () => {
    let e = face();
    e.sansAttaque = [10, 10];
    e = lancer(e, 0, c('attaque_base'));
    assert.equal(e.sansAttaque[0], 0);
    e = repondre(e, 1, c('defense'), H, SAUVE);
    assert.equal(e.sansAttaque[1], 10);
    let f = face();
    f.sansAttaque = [10, 10];
    f = repondre(lancer(f, 0, c('feinte')), 1, c('attaque_base'), H, SAUVE);
    assert.equal(f.sansAttaque[1], 0);
    assert.equal(f.sansAttaque[0], 10);
  });

  it('celle des cartes reste : 3 échanges de suite sans attaquer donnent 1 point à l\'autre', () => {
    let e = face();
    for (let i = 0; i < REGLES.pression.tours; i++) {
      e.recharges = [{}, {}];
      e.cinematique = 0;
      e.reprise = 0;
      e.pos = face().pos;
      e = repondre(lancer(e, 0, c('defense')), 1, c('defense'), H, SAUVE);
    }
    assert.ok(e.combat.journal.some((l) => /passivité/i.test(l)));
  });
});

describe('Combat au chrono : le combat de cartes ne change pas', () => {
  it('un tour de cartes sans l\'option « sans réponse » donne le même résultat qu\'avant', () => {
    const e = jouerTour(creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' })), c('attaque_base'), c('feinte'), H, SAUVE);
    assert.equal(e.joueurs[0].score, 2);
    assert.equal(e.joueurs[1].endurance, 100 - 3 - 1);
    assert.equal(e.tour, 2);
  });
});

describe('Combat au chrono : le Second souffle (Corentin, 11/12/2026)', () => {
  const fatigue = (j: 0 | 1, d = 1.2): EtatChrono => {
    const e = face(d);
    e.combat.joueurs[j].endurance = 20;
    return e;
  };

  it('seulement sous le seuil d\'endurance, une fois par combat', () => {
    assert.match(refusSouffler(face(), 0) ?? '', /indisponible/);
    let e = souffler(fatigue(0), 0);
    assert.equal(e.souffle[0], C.souffle.dureeS);
    assert.match(refusSouffler(e, 0) ?? '', /déjà/);
    e = passer(e, C.souffle.dureeS);
    assert.match(refusSouffler(e, 0) ?? '', /indisponible/);
  });

  it('il reste immobile, ne lance pas, ne récupère rien, puis reçoit son endurance d\'un coup', () => {
    let e = souffler(fatigue(0), 0);
    const x = e.pos[0].x;
    e = avancer(e, 1, [{ x: -2, z: 0 }, { x: 0, z: 0 }], H, SAUVE);
    assert.equal(e.pos[0].x, x);
    assert.equal(e.combat.joueurs[0].endurance, 20);
    assert.match(refusLancer(e, 0, c('attaque_base')) ?? '', /souffle/);
    e = passer(e, C.souffle.dureeS - 1);
    assert.equal(e.combat.joueurs[0].endurance, 20 + REGLES.souffle.gain);
    assert.equal(e.combat.joueurs[0].souffleUtilise, true);
    assert.equal(e.souffle[0], 0);
  });

  it('attaqué pendant qu\'il souffle : pas de réponse possible, l\'attaque est jugée tout de suite et rapporte 1 point de plus', () => {
    let e = souffler(fatigue(1), 1);
    e = lancer(e, 0, c('attaque_base'));
    assert.equal(e.echange!.duree, 0);
    assert.match(refusRepondre(e, 1, c('defense')) ?? '', /souffle/);
    e = passer(e, 0.1);
    assert.equal(e.echange, null);
    assert.equal(e.souffle[1], 0);
    assert.equal(e.combat.joueurs[1].souffleUtilise, true);
    assert.ok(e.combat.journal.some((l) => /souffle pendant l'attaque/.test(l)));
    assert.ok(e.combat.joueurs[0].score >= ACTIONS.attaque_base.points + REGLES.souffle.penalite, 'l\'attaque passe, plus le point de pénalité');
  });

  it('une période qui finit pendant le souffle ne le dépense pas', () => {
    let e = souffler(fatigue(0, 3), 0);
    e.reste = 0.5;
    e = passer(e, 1);
    assert.equal(e.combat.periode, 2);
    assert.deepEqual(e.souffle, [0, 0]);
    assert.equal(e.combat.joueurs[0].souffleUtilise, false);
  });
});

describe('Combat au chrono : la Lutte, action de secours (Corentin, 11/12/2026)', () => {
  const vide = (j: 0 | 1): EtatChrono => {
    const e = face();
    e.combat.joueurs[j].endurance = 0;
    return e;
  };

  it('seulement quand plus aucune action n\'est payable', () => {
    assert.equal(lutteDispo(face(), 0), false);
    assert.equal(lutteDispo(vide(0), 0), true);
    assert.equal(refusLancer(vide(0), 0, { action: 'lutte' }), null);
  });

  it('elle se lance, sans recharge, et l\'échange est jugé comme en cartes', () => {
    let e = lancer(vide(0), 0, { action: 'lutte' });
    assert.equal(rechargeRestante(e, 0, { action: 'lutte' }), 0);
    e = passer(e, 0.5); // elle reste sa seule action jusqu'au jugement : pas de récupération entre-temps
    assert.equal(e.combat.joueurs[0].endurance, 0);
    e = repondre(e, 1, c('defense'), H, SAUVE);
    assert.equal(e.combat.tourGlobal, 2);
    assert.ok(e.combat.journal.some((l) => /Lutte/.test(l)));
  });

  it('elle sert aussi à répondre', () => {
    let e = lancer(vide(1), 0, c('attaque_base'));
    assert.equal(refusRepondre(e, 1, { action: 'lutte' }), null);
    e = repondre(e, 1, { action: 'lutte' }, H, SAUVE);
    assert.equal(e.combat.tourGlobal, 2);
  });
});

describe('Combat au chrono : accélération et poussée au contact (Corentin, QCM du 11/12/2026)', () => {
  const P = C.poussee;
  const DROITE: Point = { x: C.vitesse, z: 0 }, GAUCHE: Point = { x: -C.vitesse, z: 0 }, RIEN: Point = { x: 0, z: 0 };
  // Deux lutteurs loin l'un de l'autre, sur une ligne en travers (ils ne se gênent pas).
  const loin = (): EtatChrono => { const e = neuf(); e.pos = [{ x: -3, z: -3 }, { x: 3, z: 3 }]; return e; };
  const marcher = (e: EtatChrono, s: number, v: [Point, Point]): EtatChrono => { for (let t = 0; t < s - 1e-9; t += 0.05) e = avancer(e, 0.05, v, H, SAUVE); return e; };

  it('les chiffres sont dans REGLES.combatChrono', () => {
    assert.deepEqual([C.course.apresS, C.course.vitesse], [1, 3]);
    assert.equal(P.enduranceParS, 1);
  });
  it('après 1 seconde de course, le lutteur passe de 2 à 3 m/s', () => {
    const a = marcher(loin(), 1, [DROITE, RIEN]);
    assert.ok(Math.abs(a.pos[0].x - (-3 + 2)) < 1e-6, '2 m en 1 s');
    const b = marcher(a, 1, [DROITE, RIEN]);
    assert.ok(Math.abs(b.pos[0].x - (-1 + 3)) < 1e-6, 'puis 3 m en 1 s');
  });
  it('il s\'arrête : il repart à 2 m/s', () => {
    let e = marcher(loin(), 1.5, [DROITE, RIEN]);
    e = avancer(e, 0.05, [RIEN, RIEN], H, SAUVE);
    assert.equal(e.course[0], 0);
    const x = e.pos[0].x;
    e = marcher(e, 0.5, [GAUCHE, RIEN]);
    assert.ok(Math.abs(e.pos[0].x - (x - 1)) < 1e-6);
  });
  it('un déplacement lent (petits ajustements) n\'accélère pas', () => {
    const lent: Point = { x: C.vitesse * 0.5, z: 0 };
    const e = marcher(loin(), 3, [lent, RIEN]);
    assert.ok(Math.abs(e.pos[0].x - (-3 + 3)) < 1e-6);
  });
  it('les lutteurs ne se traversent pas', () => {
    const e = marcher(face(1.2), 2, [DROITE, GAUCHE]);
    assert.ok(distanceLutteurs(e) >= P.contact - 1e-6);
    assert.ok(e.pos[0].x < e.pos[1].x);
  });
  it('à forces égales, personne ne recule', () => {
    const e = marcher(face(P.contact), 2, [DROITE, GAUCHE]);
    assert.ok(Math.abs(e.pos[0].x + P.contact / 2) < 0.05 && Math.abs(e.pos[1].x - P.contact / 2) < 0.05);
  });
  const duel = (forceA: number, forceB: number, d = P.contact): EtatChrono => {
    const e = creerCombatChrono(testeur({ nom: 'A', force: forceA }), testeur({ nom: 'B', force: forceB }));
    e.pos = [{ x: -d / 2, z: 0 }, { x: d / 2, z: 0 }];
    return e;
  };
  it('le plus fort qui avance fait reculer l\'autre, et se fatigue', () => {
    const e0 = duel(80, 40);
    e0.combat.joueurs[0].endurance = 60; // loin du plein : la récupération ne cache pas le coût
    const e = marcher(e0, 1, [DROITE, RIEN]);
    assert.ok(e.pos[1].x > e0.pos[1].x + 0.3, `il a reculé (${e.pos[1].x})`);
    assert.ok(Math.abs(distanceLutteurs(e) - P.contact) < 1e-6, 'le contact est gardé');
    // Recul attendu : vitesse × (80 − 40 × résistance) ÷ 80, pendant 1 s.
    const moi = 80 * 0.6, lui = 40 * P.resistance; // sa poussée (endurance à 60 %), la résistance de l'autre
    assert.ok(Math.abs((e.pos[1].x - e0.pos[1].x) - P.vitesse * (moi - lui) / moi) < 0.06);
    const sans = marcher(e0, 1, [RIEN, RIEN]);
    assert.ok(Math.abs((sans.combat.joueurs[0].endurance - e.combat.joueurs[0].endurance) - P.enduranceParS) < 0.2, 'pousser coûte de l\'endurance');
  });
  it('le plus faible qui avance est arrêté ; le plus fort immobile ne bouge pas', () => {
    const e0 = duel(40, 80), e = marcher(e0, 1, [DROITE, RIEN]);
    assert.ok(Math.abs(e.pos[1].x - e0.pos[1].x) < 1e-6);
    assert.ok(Math.abs(e.pos[0].x - e0.pos[0].x) < 1e-6);
  });
  it('un lutteur fort mais épuisé pousse moins qu\'un plus faible en forme', () => {
    const e0 = duel(80, 60);
    e0.combat.joueurs[0].endurance = e0.combat.joueurs[0].def.enduranceMax * 0.2;
    const e = marcher(e0, 0.5, [DROITE, GAUCHE]);
    assert.ok(e.pos[0].x < e0.pos[0].x, 'c\'est lui qui recule');
  });
  it('poussé hors du cercle : sortie de zone, 1 point pour celui qui pousse', () => {
    const e0 = duel(90, 30);
    e0.pos = [{ x: C.tapis.rayon - 0.2 - P.contact, z: 0 }, { x: C.tapis.rayon - 0.2, z: 0 }];
    const e = marcher(e0, 1, [DROITE, RIEN]);
    assert.equal(e.combat.joueurs[0].score, C.sortieAPied.points);
    assert.ok(Math.abs(e.pos[0].x) < 1.5, 'retour au centre');
  });
});
