// Combat au chrono du tapis 3D (Corentin, 10/12/2026, QCM). Un test par règle ; aucun affichage.
// Décisions : docs/monde-ouvert/decisions-suite.md, « Combat 3D : les chiffres ».

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import {
  avancer, chronoAffiche, creerCombatChrono, distanceLutteurs, dureeRecharge, lancer, phaseChrono, rechargeRestante,
  refusLancer, refusRepondre, repondre, vueDeLAttaque, type EtatChrono, type Point,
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
    assert.equal(C.fenetreS, 1.5);
    assert.equal(C.fenetrePresS, 1);
    assert.equal(C.portee, 1.5);
    assert.equal(C.pres, 1);
    assert.equal(C.sortieAPied.points, 1);
    assert.equal(C.cinematiqueS, 1.8);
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
    e = passer(e, 1); // pas de réponse : l'attaque passe, puis temps écoulé
    assert.equal(e.combat.periode, 2);
    assert.equal(e.combat.joueurs[0].periodesGagnees, 1);
  });

  it('victoire comme en cartes : 2 périodes gagnées, et 10 points d\'écart arrêtent la période', () => {
    let e = face();
    e.combat.joueurs[0].score = REGLES.ecartSuperiorite - 2;
    e = repondre(lancer(e, 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    assert.equal(e.combat.periode, 2, 'écart de 10 : période arrêtée');
    assert.equal(e.reste, C.periodeS);
    e = passer(e, C.cinematiqueS);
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

  it('on lance une attaque ou une feinte ; une défense ou un contre servent à répondre', () => {
    const e = face();
    assert.equal(refusLancer(e, 0, c('attaque_base')), null);
    assert.equal(refusLancer(e, 0, c('feinte')), null);
    assert.match(refusLancer(e, 0, c('sprawl')) ?? '', /répondre/);
    assert.match(refusLancer(e, 0, c('contre')) ?? '', /répondre/);
  });

  it('pas pendant une fenêtre de réponse ni pendant une action', () => {
    let e = lancer(face(), 0, c('attaque_base'));
    assert.match(refusLancer(e, 1, c('attaque_base')) ?? '', /en cours/);
    e = repondre(e, 1, c('defense'), H, SAUVE);
    assert.match(refusLancer(e, 1, c('attaque_base')) ?? '', /en cours/);
    e = passer(e, C.cinematiqueS);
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
    e = passer(e, 2); // les 2 s de recharge de l'Attaque (l'action à l'écran, plus courte, est finie aussi)
    assert.equal(rechargeRestante(e, 0, c('attaque_base')), 0);
    assert.equal(refusLancer(e, 0, c('attaque_base')), null);
    e = lancer(e, 0, c('attaque_base'));
    e = repondre(e, 1, c('esquive'), H, SAUVE);
    e = passer(e, 1);
    assert.match(refusLancer({ ...e, cinematique: 0 }, 0, c('attaque_base')) ?? '', /recharge/);
    assert.equal(refusLancer({ ...e, cinematique: 0 }, 0, c('simple_jambe')), null);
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
  it('1,5 s à portée, 1 s de très près (moins de 1 m)', () => {
    assert.equal(lancer(face(1.2), 0, c('attaque_base')).echange?.duree, 1.5);
    assert.equal(lancer(face(0.8), 0, c('attaque_base')).echange?.duree, 1);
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
    e = passer(e, 1.4);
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
    assert.ok(Math.abs(centre.pos[1].x - (0.6 + C.recul)) < 1e-9, 'au centre, il recule seulement');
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

describe('Combat au chrono : le combat de cartes ne change pas', () => {
  it('un tour de cartes sans l\'option « sans réponse » donne le même résultat qu\'avant', () => {
    const e = jouerTour(creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' })), c('attaque_base'), c('feinte'), H, SAUVE);
    assert.equal(e.joueurs[0].score, 2);
    assert.equal(e.joueurs[1].endurance, 100 - 3 - 1);
    assert.equal(e.tour, 2);
  });
});
