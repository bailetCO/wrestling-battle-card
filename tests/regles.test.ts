// Points, endurance, précision, avantages, action spéciale, périodes.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { c, combatTest, tour, toujours } from './outils';
import {
  actionsJouables, apercuInitiative, chanceReussite, coutDuTour, zoneEndurance, gagnantPeriode, jouerTour,
  multiplicateurSpeciale, peutJouerSpeciale, precisionDe,
} from '../src/moteur/combat';
import { choixAleatoire } from '../src/moteur/ia';
import { ACTIONS, REGLES } from '../src/moteur/config';
import { creerCombat } from '../src/moteur/combat';
import { creerHasard } from '../src/moteur/hasard';

describe('Précision', () => {
  it('précision = (100 + endurance) / 200', () => {
    assert.equal(precisionDe(100), 1);
    assert.equal(precisionDe(50), 0.75);
    assert.equal(precisionDe(0), 0.5);
  });

  it('chances : 3 zones (verte 100 % dès 2/3 de l\'endurance max, orange 85 % dès 1/3, rouge 60 %)', () => {
    // Depuis le 06/12/2026 (avant : 100 % jusqu'à la moitié, puis baisse régulière jusqu'à 40 %).
    assert.equal(chanceReussite(precisionDe(90), 90), 1);
    assert.equal(chanceReussite(precisionDe(60), 90), 1);
    assert.equal(chanceReussite(precisionDe(59), 90), 0.85);
    assert.equal(chanceReussite(precisionDe(30), 90), 0.85);
    assert.equal(chanceReussite(precisionDe(29), 90), 0.6);
    assert.equal(chanceReussite(precisionDe(0), 90), 0.6);
    assert.equal(zoneEndurance(40, 60), 'verte');
    assert.equal(zoneEndurance(39, 60), 'orange');
    assert.equal(zoneEndurance(19, 60), 'rouge');
  });

  it("une action ratée part dans le vent : l'action adverse réussit seule", () => {
    const depart = combatTest();
    depart.joueurs[1].endurance = 30; // 76 % de chances
    const e = tour(depart, c('attaque_base'), c('defense'), toujours(0.8));
    assert.ok(e.journal.some((l) => l.includes('B rate son action')));
    assert.equal(e.joueurs[0].score, 4); // 2 + 2 (100 contre 30 : plus du double d'endurance)
  });
});

describe('Points', () => {
  it('sprawl réussi : 2 points pour le défenseur, 4 sur une double jambe', () => {
    assert.equal(tour(combatTest(), c('sprawl'), c('attaque_base')).joueurs[0].score, 2);
    assert.equal(tour(combatTest(), c('sprawl'), c('double_jambe')).joueurs[0].score, 4);
  });

  it('attaque à 4 points, +2 si elle suit une feinte réussie', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    e = tour(e, c('double_jambe'), c('feinte'));
    assert.equal(e.joueurs[0].score, 6);
  });

  it('le bonus de feinte reste actif 2 tours : il sert encore au 2e tour', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    e = tour(e, c('defense'), c('defense'));
    assert.equal(e.joueurs[0].bonusFeinte, 1);
    e = tour(e, c('attaque_base'), c('feinte'));
    assert.equal(e.joueurs[0].score, 4);
    assert.equal(e.joueurs[0].bonusFeinte, 0);
  });

  it('le bonus de feinte expire après 2 tours sans attaque ni contre réussi', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    e = tour(e, c('defense'), c('defense'));
    e = tour(e, c('defense'), c('defense'));
    assert.equal(e.joueurs[0].bonusFeinte, 0);
    const avant = e.journal.length;
    e = tour(e, c('attaque_base'), c('feinte'));
    const lignes = e.journal.slice(avant);
    assert.ok(lignes.some((l) => /marque 2 points \(Attaque/.test(l)), lignes.join(' | '));
    assert.ok(!lignes.some((l) => l.includes('bonus de feinte')));
  });

  it('le bonus de feinte ne sert qu\'une fois', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    e = tour(e, c('attaque_base'), c('feinte'));
    assert.equal(e.joueurs[0].score, 4);
    e = tour(e, c('attaque_base'), c('feinte'));
    assert.equal(e.joueurs[0].score, 6);
  });

  it('le bonus de feinte vaut aussi pour un contre réussi, même contre une défense', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    e = tour(e, c('contre'), c('defense'));
    assert.equal(e.joueurs[0].score, 2);
    assert.equal(e.joueurs[0].bonusFeinte, 0);
  });

  it('une attaque ratée (bloquée) ne consomme pas le bonus de feinte', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    e = tour(e, c('attaque_base'), c('defense'));
    assert.equal(e.joueurs[0].score, 0);
    assert.equal(e.joueurs[0].bonusFeinte, 1);
  });

  it('1 jambe 2 jambe (ex-Grande projection) : 4 points, +2 si l\'adversaire feinte (enchaînement au sol)', () => {
    assert.equal(ACTIONS.grande_projection.nom, '1 jambe 2 jambe');
    const e = tour(combatTest(), c('grande_projection'), c('feinte'));
    assert.equal(e.joueurs[0].score, 4 + 2);
    assert.ok(e.journal.some((l) => l.includes('enchaînement au sol')));
    // face à une attaque adverse qui rate : ses 4 points, sans plus
    const tirages = [0, 0.99]; let i = 0;
    const depart = combatTest(); depart.joueurs[1].endurance = 60; // zone orange : elle peut rater
    assert.equal(tour(depart, c('grande_projection'), c('contre'), () => tirages[i++] ?? 0).joueurs[0].score, 4);
  });
});

describe('Avantages', () => {
  it("récupération : +5 % sous la moitié de la barre", () => {
    const depart = combatTest();
    depart.joueurs[0].endurance = 40;
    const e = tour(depart, c('defense'), c('attaque_base'));
    assert.equal(e.joueurs[0].endurance, 40 - 3 + 5);
  });

  it('récupération : +10 % au-dessus de la moitié', () => {
    const depart = combatTest();
    depart.joueurs[0].endurance = 80;
    const e = tour(depart, c('defense'), c('attaque_base'));
    assert.equal(e.joueurs[0].endurance, 80 - 3 + 10);
  });

  it("matraquage : -5 % d'endurance et précision baissée pendant 2 tours", () => {
    const e = tour(combatTest(), c('matraquage'), c('contre'));
    assert.equal(e.joueurs[1].endurance, 100 - 6 - 5);
    assert.equal(e.joueurs[1].malusPrecisionTours, 2);
  });

  it('le malus de précision du matraquage fait rater une attaque limite', () => {
    const depart = combatTest();
    depart.joueurs[1].endurance = 52; // 100 % ; avec le malus (−0,05 de précision, soit 10 d'endurance) : 90 %
    const sans = tour(depart, c('defense'), c('attaque_base'), toujours(0.95));
    assert.equal(sans.joueurs[1].historique.at(-1)?.reussie, false); // battue par la défense, mais tirée
    depart.joueurs[1].malusPrecisionTours = 2;
    const avec = tour(depart, c('feinte'), c('attaque_base'), toujours(0.95));
    assert.equal(avec.joueurs[1].score, 0); // l'attaque part dans le vent
    assert.ok(avec.journal.some((l) => l.includes('B rate son action')));
    assert.equal(avec.joueurs[1].malusPrecisionTours, 1);
  });

  it("pression : 3 tours sans attaque ni contre donnent 1 point à l'adversaire", () => {
    let e = combatTest();
    for (let i = 0; i < 3; i++) e = tour(e, c('defense'), c('attaque_base'));
    assert.equal(e.joueurs[1].score, 1);
    assert.equal(e.joueurs[0].toursSansAttaque, 0);
  });

  it("combo : 3 réussites dont 2 attaques déclenchent un tombé", () => {
    let e = combatTest();
    const options = { choisirFace: () => 'face' as const }; // la pièce (hasard 0) tombe sur pile
    e = tour(e, c('attaque_base'), c('feinte'), toujours(0), options);
    e = tour(e, c('feinte'), c('contre'), toujours(0), options);
    e = tour(e, c('attaque_base'), c('feinte'), toujours(0), options);
    assert.equal(e.termine, true);
    assert.equal(e.vainqueur, 0);
    assert.equal(e.finPar, 'tombe');
  });

  it('tombé : le défenseur qui trouve la bonne face s\'en sort', () => {
    let e = combatTest();
    const options = { choisirFace: () => 'pile' as const };
    e = tour(e, c('attaque_base'), c('feinte'), toujours(0), options);
    e = tour(e, c('feinte'), c('contre'), toujours(0), options);
    e = tour(e, c('attaque_base'), c('feinte'), toujours(0), options);
    assert.equal(e.termine, false);
    assert.equal(e.joueurs[0].historique.length, 0); // compteur remis à zéro
  });

  it("initiative : on voit 2 actions de l'adversaire, dont la vraie", () => {
    const e = tour(combatTest(), c('feinte'), c('defense'));
    const apercu = apercuInitiative(e, 0, 'double_jambe', toujours(0.3));
    assert.ok(apercu);
    assert.equal(apercu.length, 2);
    assert.ok(apercu.includes('double_jambe'));
    assert.equal(apercuInitiative(e, 1, 'feinte', toujours(0.3)), null);
  });
});

describe('Endurance et action Lutte', () => {
  it('à 0 d\'endurance, seule la Lutte est possible (3 chances sur 10 de marquer ; 1 point 7 fois sur 10, sinon 2)', () => {
    const depart = combatTest();
    depart.joueurs[0].endurance = 0;
    assert.deepEqual(actionsJouables(depart, 0), []);
    const marque = tour(depart, c('attaque_base'), c('defense'), toujours(0));
    assert.equal(marque.joueurs[0].score, 1);
    const rate = tour(depart, c('attaque_base'), c('defense'), toujours(0.5));
    assert.equal(rate.joueurs[0].score, 0);
    assert.deepEqual([REGLES.lutte.chance, REGLES.lutte.chanceUnPoint], [0.3, 0.7]);
    assert.equal(tour(depart, c('lutte'), c('defense'), toujours(0.29)).joueurs[0].score, 1);
    const tirages = [0, 0.1, 0.8]; let i = 0; // défense adverse, Lutte réussie, puis 2 points (0,8 > 0,7)
    assert.equal(tour(depart, c('lutte'), c('defense'), () => tirages[i++] ?? 0.99).joueurs[0].score, 2);
  });

  it("avec un peu d'endurance mais aucune action payable, la Lutte s'active ; il reste la Fuite stratégique (coût 0)", () => {
    const depart = combatTest();
    depart.joueurs[0].endurance = 1; // même le Tricotage (2) est trop cher
    assert.deepEqual(actionsJouables(depart, 0), ['fuite']);
    const e = tour(depart, c('attaque_base'), c('defense'), toujours(0.5));
    assert.ok(e.journal.some((l) => l.includes('A (Lutte)')));
    assert.ok(tour(depart, c('lutte'), c('defense'), toujours(0.5)).journal.some((l) => l.includes('A (Lutte)')));
    assert.ok(tour(depart, c('fuite'), c('defense'), toujours(0.5)).journal.some((l) => l.includes('A (Fuite stratégique)')));
  });

  it("Lutte refusée tant qu'il reste des actions jouables", () => {
    assert.throws(() => tour(combatTest(), c('lutte'), c('defense')));
  });

  it('Lutte 4 tours d\'affilée : l\'adversaire peut le faire tomber, avec les chances d\'un combo (09/12/2026 ; avant : tombé d\'office après 3 tours à 0)', () => {
    let e = combatTest();
    e.joueurs[0].endurance = 0;
    const face = { choisirFace: () => 'face' as const }; // la pièce tombe sur pile avec ce hasard : le tombé est validé
    for (let i = 0; i < 3; i++) e = tour(e, c('lutte'), c('feinte'), toujours(0), face);
    assert.equal(e.termine, false, 'pas de tombé avant le 4e tour de Lutte');
    assert.equal(e.joueurs[0].luttesDAffilee, 3);
    const rate = tour(e, c('lutte'), c('feinte'), toujours(0.99), face);
    assert.equal(rate.termine, false, 'la tentative peut échouer');
    assert.ok(rate.journal.some((l) => l.includes('B tente un tombé, sans succès')));
    e = tour(e, c('lutte'), c('feinte'), toujours(0), face);
    assert.deepEqual([e.termine, e.vainqueur, e.finPar], [true, 1, 'tombe']);
    // Une autre action remet le compteur à zéro.
    let f = combatTest();
    f.joueurs[0].endurance = 0;
    f = tour(f, c('lutte'), c('feinte'), toujours(0.99));
    f.joueurs[0].endurance = 30;
    f = tour(f, c('defense'), c('feinte'), toujours(0.99));
    assert.equal(f.joueurs[0].luttesDAffilee, 0);
  });
});

describe('Action spéciale', () => {
  it('pas disponible au 1er tour', () => {
    const e = combatTest();
    assert.equal(peutJouerSpeciale(e, 0, 'attaque_base'), false);
    assert.throws(() => tour(e, c('attaque_base', true), c('defense')));
  });

  it("seulement dans la famille spéciale du lutteur", () => {
    const e = tour(combatTest(), c('defense'), c('defense'));
    assert.equal(peutJouerSpeciale(e, 0, 'attaque_base'), true);
    assert.equal(peutJouerSpeciale(e, 0, 'defense'), false);
  });

  it('coût : x1,5 jusqu\'au 4e tour de la 1re période, x2 ensuite', () => {
    const e = combatTest();
    e.tour = 4;
    assert.equal(multiplicateurSpeciale(e, 0), 1.5);
    e.tour = 5;
    assert.equal(multiplicateurSpeciale(e, 0), 2);
  });

  it("coût en 2e période : x1,5 au-dessus de 75 % d'endurance, sinon x2", () => {
    const e = combatTest();
    e.periode = 2;
    e.joueurs[0].endurance = 80;
    assert.equal(multiplicateurSpeciale(e, 0), 1.5);
    e.joueurs[0].endurance = 70;
    assert.equal(multiplicateurSpeciale(e, 0), 2);
  });

  it('3e période : seulement les 5 premiers tours, x2', () => {
    const e = combatTest();
    e.periode = 3;
    e.tour = 5;
    assert.equal(peutJouerSpeciale(e, 0, 'attaque_base'), true);
    assert.equal(multiplicateurSpeciale(e, 0), 2);
    e.tour = 6;
    assert.equal(peutJouerSpeciale(e, 0, 'attaque_base'), false);
  });

  it('3 tours de recharge entre deux utilisations', () => {
    let e = tour(combatTest(), c('defense'), c('defense'));
    e = tour(e, c('attaque_base', true), c('defense'), toujours(0.99)); // tour 2, ratée
    for (let i = 0; i < 3; i++) {
      assert.equal(peutJouerSpeciale(e, 0, 'attaque_base'), false);
      e = tour(e, c('defense'), c('defense'));
    }
    assert.equal(peutJouerSpeciale(e, 0, 'attaque_base'), true);
  });

  it('réussie : l\'action du tour suivant coûte la moitié, une seule fois (09/12/2026 ; avant : la spéciale suivante à −0,5x)', () => {
    let e = tour(combatTest(), c('defense'), c('defense'));
    e = tour(e, c('attaque_base', true), c('feinte'), toujours(0), { choisirFace: () => 'pile' });
    assert.equal(e.joueurs[0].reductionSpeciale, true);
    assert.equal(coutDuTour(e, 0, 'double_jambe'), ACTIONS.double_jambe.cout / 2);
    assert.equal(coutDuTour(e, 0, 'defense'), ACTIONS.defense.cout / 2);
    e.tour = 3; // reste dans la zone x1,5 (tour impair : pas de récupération)
    assert.equal(multiplicateurSpeciale(e, 0), 1.5, 'le multiplicateur de la spéciale ne change plus');
    const avant = e.joueurs[0].endurance;
    e = tour(e, c('double_jambe'), c('feinte'));
    assert.equal(avant - e.joueurs[0].endurance, ACTIONS.double_jambe.cout / 2);
    assert.equal(e.joueurs[0].reductionSpeciale, false);
    assert.equal(coutDuTour(e, 0, 'double_jambe'), ACTIONS.double_jambe.cout, 'une seule fois');
  });

  it('défense spéciale réussie : 4 points', () => {
    const def = combatTest({ familleSpeciale: 'defense' });
    let e = tour(def, c('feinte'), c('feinte'));
    e = tour(e, c('defense', true), c('attaque_base'));
    assert.equal(e.joueurs[0].score, 4);
  });

  it('feinte spéciale réussie : 2 points tout de suite, puis enchaînement possible (+4)', () => {
    const def = combatTest({ familleSpeciale: 'feinte' });
    let e = tour(def, c('defense'), c('defense'));
    e = tour(e, c('feinte', true), c('contre'));
    assert.equal(e.joueurs[0].score, 2);
    assert.equal(e.joueurs[0].bonusFeinte, 0);
    assert.equal(e.joueurs[0].bonusEnchainement, true);
  });

  it('attaque spéciale réussie : tentative de tombé', () => {
    let e = tour(combatTest(), c('defense'), c('defense'));
    e = tour(e, c('attaque_base', true), c('feinte'), toujours(0), { choisirFace: () => 'face' });
    assert.equal(e.termine, true);
    assert.equal(e.finPar, 'tombe');
  });
});

describe('Périodes et fin du match', () => {
  it('10 points d\'écart : période gagnée, nouvelle période avec récupération', () => {
    const depart = combatTest();
    depart.joueurs[0].score = 8;
    depart.joueurs[0].prises = [4, 4];
    depart.joueurs[1].endurance = 50;
    const e = tour(depart, c('attaque_base'), c('feinte'));
    assert.equal(e.joueurs[0].periodesGagnees, 1);
    assert.equal(e.periode, 2);
    assert.equal(e.tour, 1);
    assert.equal(e.joueurs[0].score, 0);
    assert.equal(e.joueurs[1].endurance, 50 - 3 - 1 + 40); // feinte (3), fatigue de l'Attaque adverse (1), récupération 40 %
  });

  it('fin des 10 tours : le score décide', () => {
    let e = combatTest();
    e.tour = 10;
    e = tour(e, c('attaque_base'), c('feinte'));
    assert.equal(e.joueurs[0].periodesGagnees, 1);
    assert.equal(e.periode, 2);
  });

  it('égalité : le plus de prises de haute valeur gagne, puis le dernier à marquer', () => {
    const e = combatTest();
    e.joueurs[0].score = 6;
    e.joueurs[0].prises = [4, 2];
    e.joueurs[1].score = 6;
    e.joueurs[1].prises = [2, 2, 2];
    e.dernierMarqueur = 1;
    assert.equal(gagnantPeriode(e, toujours(0)), 0);
    e.joueurs[0].prises = [2, 2, 2];
    assert.equal(gagnantPeriode(e, toujours(0)), 1);
  });

  it("0-0 : le lutteur avec le plus d'endurance gagne la période", () => {
    const e = combatTest();
    e.joueurs[0].endurance = 40;
    e.joueurs[1].endurance = 55;
    assert.equal(gagnantPeriode(e, toujours(0)), 1);
  });

  it('2 périodes gagnées : victoire', () => {
    let e = combatTest();
    e.joueurs[0].periodesGagnees = 1;
    e.tour = 10;
    e = tour(e, c('attaque_base'), c('feinte'));
    assert.equal(e.termine, true);
    assert.equal(e.vainqueur, 0);
    assert.equal(e.finPar, 'periodes');
    assert.throws(() => tour(e, c('attaque_base'), c('feinte')));
  });
});

describe('Hasard rejouable', () => {
  it('la même graine rejoue exactement le même combat', () => {
    const jouer = (graine: number) => {
      const h = creerHasard(graine);
      let e = creerCombat('usa', 'japon');
      while (!e.termine) e = jouerTour(e, choixAleatoire(e, 0, h), choixAleatoire(e, 1, h), h);
      return e.journal.join('\n');
    };
    assert.equal(jouer(42), jouer(42));
    assert.notEqual(jouer(42), jouer(43));
  });
});

