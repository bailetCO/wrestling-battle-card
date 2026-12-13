// Refonte du combat (Corentin, 09/12/2026) : un test par nouvelle règle.
// La liste des changements et ses réponses : docs/monde-ouvert/combat-changements-2026-12-09.md.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, ACTIONS_POUR_TOUS, REGLES } from '../src/moteur/config';
import { actionsJouables, comboPossible, coutDuTour, creerCombat } from '../src/moteur/combat';
import { choixOrdinateur } from '../src/moteur/ia';
import { creerHasard } from '../src/moteur/hasard';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { c, combatTest, toujours, tour } from './outils';

const R = REGLES;
// Sans tombé : le défenseur devine toujours la pièce (avec toujours(0), la pièce tombe sur pile).
const SAUVE = { choisirFace: () => 'pile' as const };

describe('Les attaques ont chacune leur effet', () => {
  it('Attaque : réussie, elle baisse de 1 l\'endurance adverse', () => {
    const e = tour(combatTest(), c('attaque_base'), c('feinte'));
    assert.equal(e.joueurs[1].endurance, 100 - ACTIONS.feinte.cout - R.attaqueBase.perteEnduranceAdverse);
    assert.equal(e.joueurs[0].score, 2);
  });

  it('Simple jambe : l\'adversaire ne peut pas matraquer au tour suivant, puis le Matraquage revient', () => {
    let e = tour(combatTest(), c('simple_jambe'), c('feinte'));
    assert.ok(!actionsJouables(e, 1).includes('matraquage'));
    assert.ok(actionsJouables(e, 0).includes('matraquage'), 'celui qui attaque le garde');
    e = tour(e, c('defense'), c('defense'));
    assert.ok(actionsJouables(e, 1).includes('matraquage'));
    // Une deuxième Simple jambe réussie le bloque de nouveau.
    e = tour(e, c('simple_jambe'), c('feinte'));
    assert.ok(!actionsJouables(e, 1).includes('matraquage'));
  });

  it('Ceinture arrière : 5 points pour 7, l\'adversaire ne peut pas contrer au tour suivant', () => {
    const e = tour(combatTest(), c('ceinture_arriere'), c('feinte'), toujours(0), SAUVE);
    assert.equal(e.joueurs[0].score, 5);
    assert.equal(e.joueurs[0].endurance, 100 - 7);
    const j = actionsJouables(e, 1);
    assert.ok(!j.includes('contre') && !j.includes('relance') && !j.includes('cravate'), 'toute la famille contre');
    assert.ok(j.includes('defense') && j.includes('attaque_base'));
    assert.ok(actionsJouables(tour(e, c('defense'), c('defense')), 1).includes('contre'), 'au tour d\'après, il revient');
  });

  it('Ceinture arrière : tentative de tombé 1 fois sur 10, puis le pile ou face', () => {
    // Tirages : précision des deux, puis la chance de tombé (0,05 < 1/10), puis la pièce.
    const tombe = tour(combatTest(), c('ceinture_arriere'), c('feinte'), toujours(0), { choisirFace: () => 'face' });
    assert.equal(tombe.termine, true);
    assert.equal(tombe.finPar, 'tombe');
    assert.equal(tombe.vainqueur, 0);
    const rate = tour(combatTest(), c('ceinture_arriere'), c('feinte'), toujours(0.5));
    assert.equal(rate.termine, false, 'tirage au-dessus de 1/10 : pas de tombé');
    assert.ok(rate.journal.some((l) => l.includes('tente un tombé, sans succès')));
  });

  it('German suplex : tentative de tombé 3 fois sur 10', () => {
    assert.equal(tour(combatTest(), c('german_suplex'), c('feinte'), toujours(0.25), { choisirFace: () => 'face' }).finPar, 'tombe');
    assert.equal(tour(combatTest(), c('german_suplex'), c('feinte'), toujours(0.35)).termine, false);
  });

  it('German suplex : la défense ne le bloque que si le défenseur a plus d\'endurance que l\'attaquant', () => {
    const plusFrais = combatTest();
    plusFrais.joueurs[0].endurance = 80;
    const bloque = tour(plusFrais, c('german_suplex'), c('defense'), toujours(0.5));
    assert.equal(bloque.joueurs[0].score, 0);
    const fatigue = combatTest();
    fatigue.joueurs[1].endurance = 80;
    const passe = tour(fatigue, c('german_suplex'), c('defense'), toujours(0.5));
    assert.equal(passe.joueurs[0].score, ACTIONS.german_suplex.points, 'le défenseur est moins endurant : l\'attaque passe');
  });

  it('grosses attaques (1 jambe 2 jambe, German suplex) contrées : 15 % d\'endurance en moins', () => {
    for (const a of R.grossesAttaques) {
      const e = tour(combatTest(), c(a), c('contre'));
      assert.equal(e.joueurs[0].endurance, 100 - ACTIONS[a].cout - R.grosseAttaqueContree * 100, a);
    }
    assert.ok(!R.grossesAttaques.includes('ceinture_arriere'), 'la Ceinture arrière (5 points) n\'en est pas une');
  });

  it('Bras roulé : adversaire dans le rouge, 2 points de plus 2 fois sur 3', () => {
    // L'adversaire est dans le rouge (20 sur 100) ; l'attaquant à 39, pour ne pas avoir le double d'endurance (autre bonus).
    const rouge = () => { const e = combatTest({ enduranceMax: 40 }); e.joueurs[0].endurance = 39; e.joueurs[1].endurance = 20; return e; };
    assert.equal(tour(rouge(), c('bras_roule'), c('fuite'), toujours(0.5)).joueurs[0].score, 0, 'la Fuite évite tout');
    assert.equal(tour(rouge(), c('bras_roule'), c('feinte'), toujours(0.5)).joueurs[0].score, ACTIONS.bras_roule.points + R.brasRoule.points);
    assert.equal(tour(rouge(), c('bras_roule'), c('feinte'), toujours(0.7)).joueurs[0].score, ACTIONS.bras_roule.points, 'tirage au-dessus de 2/3');
    assert.equal(tour(combatTest(), c('bras_roule'), c('feinte'), toujours(0.5)).joueurs[0].score, ACTIONS.bras_roule.points, 'adversaire frais : rien de plus');
  });

  it('Tour de hanche : étourdit l\'adversaire (3 d\'endurance en moins)', () => {
    const e = tour(combatTest(), c('tour_hanche'), c('feinte'));
    assert.equal(e.joueurs[1].endurance, 100 - ACTIONS.feinte.cout - R.tourHanche.perteEnduranceAdverse);
  });
});

describe('Défenses et contres', () => {
  it('Parade : 1 point dès qu\'elle réussit, même battue par une feinte ou un contre ; rien face à une défense', () => {
    assert.equal(tour(combatTest(), c('parade'), c('attaque_base')).joueurs[0].score, 1);
    assert.equal(tour(combatTest(), c('parade'), c('feinte')).joueurs[0].score, 1);
    assert.equal(tour(combatTest(), c('parade'), c('contre')).joueurs[0].score, 1);
    assert.equal(tour(combatTest(), c('parade'), c('defense')).joueurs[0].score, 0, 'deux défenses : il ne se passe rien');
    assert.equal(tour(combatTest(), c('parade'), c('fuite')).joueurs[0].score, 0, 'la Fuite évite tout');
  });

  it('Esquive : l\'attaquant esquivé ne peut ni parer ni défendre au tour suivant', () => {
    const e = tour(combatTest(), c('esquive'), c('attaque_base'));
    const j = actionsJouables(e, 1);
    assert.ok(!j.includes('parade') && !j.includes('defense'));
    assert.ok(j.includes('esquive') && j.includes('sprawl'), 'les autres défenses restent');
  });

  it('Sprawl : 4 points sur l\'attaque qui terminait un combo, mais 2 d\'endurance de plus', () => {
    let e = tour(combatTest({ recuperation: 0 }, { recuperation: 0 }), c('defense'), c('feinte'));
    assert.equal(comboPossible(e, 1, 'simple_jambe'), 'Feinte puis Simple jambe');
    const avant = e.joueurs[0].endurance;
    e = tour(e, c('sprawl'), c('simple_jambe'));
    assert.equal(e.joueurs[0].score, ACTIONS.sprawl.points + R.sprawlSurDoubleJambe);
    assert.ok(e.journal.some((l) => l.includes('Sprawl sur un combo')));
    const recup = R.recuperationDefense.auDessus * 100;
    assert.equal(e.joueurs[0].endurance, Math.min(100, avant - ACTIONS.sprawl.cout - R.sprawlPerteEndurance + recup));
  });

  it('Contre : réussi, l\'adversaire ne peut ni contrer ni relancer au tour suivant (le Raffut reste)', () => {
    const e = tour(combatTest(), c('contre'), c('attaque_base'));
    const j = actionsJouables(e, 1);
    assert.ok(!j.includes('contre') && !j.includes('relance'));
    assert.ok(j.includes('cravate'));
  });

  it('Relance : coût 5 ; la Relance spéciale sans point à renvoyer marque 3 points à coup sûr', () => {
    assert.equal(ACTIONS.relance.cout, 5);
    let e = tour(combatTest({ familleSpeciale: 'contre' }), c('defense'), c('defense'));
    e = tour(e, c('relance', true), c('defense'));
    assert.equal(e.joueurs[0].score, R.relance.pointsSpecialeSansRenvoi);
  });

  it('Contre spécial face à une défense : 2 points d\'amenée au sol, sans tombé', () => {
    let e = tour(combatTest({ familleSpeciale: 'contre' }), c('defense'), c('defense'));
    e = tour(e, c('contre', true), c('defense'));
    assert.equal(e.joueurs[0].score, R.speciale.pointsContreSurDefense);
    assert.equal(e.termine, false);
  });
});

describe('Feintes', () => {
  it('Changement de niveau : donne la Vision de jeu', () => {
    const e = tour(combatTest(), c('changement_niveau'), c('contre'));
    assert.ok(e.journal.some((l) => l.includes('change de niveau') && l.includes('Vision de jeu')));
    assert.equal(e.joueurs[0].initiative, true);
  });

  it('Tricotage : une action de tous les lutteurs, feinte à 2 ; deux réussites d\'affilée marquent 1 point', () => {
    const carte = creerCombat('usa', 'japon');
    for (const a of ACTIONS_POUR_TOUS) assert.ok(actionsJouables(carte, 0).includes(a) && !carte.joueurs[0].def.actions.includes(a), a);
    assert.equal(ACTIONS.tricotage.famille, 'feinte');
    assert.equal(ACTIONS.tricotage.cout, 2);
    let e = tour(combatTest(), c('tricotage'), c('defense'));
    assert.equal(e.joueurs[0].score, 0);
    assert.equal(comboPossible(e, 0, 'tricotage'), 'Tricotage');
    e = tour(e, c('tricotage'), c('defense'));
    assert.equal(e.joueurs[0].score, R.tricotage.points);
    assert.ok(e.journal.some((l) => l.startsWith('Combo « Tricotage » : A ')));
  });

  it('Tricotage : il use celui qui tricote (2, puis 5, puis 10) et coûte 1 de plus après chaque point, jusqu\'à la fin de la période', () => {
    let e = combatTest({ recuperation: 0 }, { recuperation: 0 });
    const pertes: number[] = [];
    for (let i = 0; i < 4; i++) {
      const avant = e.joueurs[0].endurance;
      const cout = coutDuTour(e, 0, 'tricotage');
      e = tour(e, c('tricotage'), c('contre'));
      pertes.push(avant - e.joueurs[0].endurance - cout);
    }
    assert.deepEqual(pertes, [2, 5, 10, 10]);
    assert.equal(e.joueurs[0].score, 3 * R.tricotage.points);
    assert.equal(coutDuTour(e, 0, 'tricotage'), ACTIONS.tricotage.cout + 3 * R.tricotage.surcout);
    // Chaîne cassée : l'usure repart de 2. Nouvelle période : le coût revient à 2.
    e = tour(e, c('defense'), c('defense'));
    const avant = e.joueurs[0].endurance, cout = coutDuTour(e, 0, 'tricotage');
    e = tour(e, c('tricotage'), c('contre'));
    assert.equal(avant - e.joueurs[0].endurance - cout, 2);
    while (e.periode === 1 && !e.termine) e = tour(e, c('defense'), c('defense'));
    assert.equal(coutDuTour(e, 0, 'tricotage'), ACTIONS.tricotage.cout);
  });

  it('Tricotage réussi : la Sortie de zone du tour suivant coûte 1 de moins par Tricotage d\'affilée (jusqu\'à 0)', () => {
    let e = tour(combatTest(), c('tricotage'), c('defense'));
    assert.equal(coutDuTour(e, 0, 'sortie_zone'), ACTIONS.sortie_zone.cout - 1);
    e = tour(e, c('tricotage'), c('defense'));
    assert.equal(coutDuTour(e, 0, 'sortie_zone'), ACTIONS.sortie_zone.cout - 2);
    // Tricotage raté : la chaîne casse, la Sortie de zone revient à 3.
    e = tour(e, c('tricotage'), c('attaque_base'));
    assert.equal(coutDuTour(e, 0, 'sortie_zone'), ACTIONS.sortie_zone.cout);
  });

  it('le Matraquage l\'emporte sur le Tricotage', () => {
    const e = tour(combatTest(), c('matraquage'), c('tricotage'));
    assert.ok(e.joueurs[1].malusPrecisionTours > 0, 'le Matraquage a fait son effet');
    assert.equal(e.joueurs[1].derniereReussie, null, 'le Tricotage est battu');
    assert.equal(e.joueurs[0].derniereReussie, 'matraquage');
  });
});

describe('Fuite stratégique', () => {
  it('gratuite, pour tous, elle évite tout et ne marque pas', () => {
    assert.equal(ACTIONS.fuite.cout, 0);
    const e = tour(combatTest(), c('fuite'), c('german_suplex'));
    assert.equal(e.joueurs[1].score, 0);
    assert.equal(e.joueurs[0].score, 0);
    assert.equal(e.joueurs[0].endurance, 100);
    assert.equal(e.termine, false);
    assert.equal(comboPossible(e, 0, 'fuite'), null);
  });

  it('dans une période : 2e fuite, le fuyard perd 1 point (jamais sous 0) ; 3e, avertissement ; 4e, période perdue', () => {
    // Sans point à perdre : son score reste à 0, et l'adversaire ne marque rien.
    let z = tour(combatTest(), c('fuite'), c('defense'));
    z = tour(z, c('fuite'), c('defense'));
    assert.deepEqual([z.joueurs[0].score, z.joueurs[1].score], [0, 0]);
    let e = combatTest({ recuperation: 0 }, { recuperation: 0 });
    e = tour(e, c('fuite'), c('defense'));
    e.joueurs[0].score = 3;
    e = tour(e, c('fuite'), c('defense'));
    assert.equal(e.joueurs[0].score, 3 - R.fuite.pointsPerdus);
    assert.equal(e.joueurs[1].score, 0);
    e = tour(e, c('fuite'), c('attaque_base'));
    assert.ok(e.journal.some((l) => l.startsWith('Avertissement de l\'arbitre')));
    assert.equal(e.periode, 1);
    e = tour(e, c('fuite'), c('attaque_base'));
    assert.equal(e.periode, 2, 'la période est finie');
    assert.deepEqual(e.joueurs.map((l) => l.periodesGagnees), [0, 1]);
    assert.equal(e.joueurs[0].fuitesPeriode, 0, 'le compteur de la période repart à zéro');
    assert.equal(e.joueurs[0].fuitesCombat, 4);
  });

  it('8e fuite du combat : combat perdu ; en combat à une seule période, la 4e suffit', () => {
    let e = combatTest();
    for (let p = 0; p < 2 && !e.termine; p++) for (let i = 0; i < 4 && !e.termine; i++) e = tour(e, c('fuite'), c('defense'));
    assert.equal(e.termine, true);
    assert.equal(e.vainqueur, 1);
    let r = creerCombat(combatTest().joueurs[0].def, combatTest().joueurs[1].def, { rapide: true });
    for (let i = 0; i < 4; i++) r = tour(r, c('fuite'), c('defense'));
    assert.equal(r.termine, true);
    assert.equal(r.vainqueur, 1);
  });

  it('l\'ordinateur ne fuit jamais', () => {
    for (const niveau of ['facile', 'normal', 'fort'] as const) {
      const h = creerHasard(3);
      let e = creerCombat('usa', 'japon');
      while (!e.termine) {
        const a = choixOrdinateur(e, 0, h, niveau), b = choixOrdinateur(e, 1, h, niveau);
        assert.ok(a.action !== 'fuite' && b.action !== 'fuite', niveau);
        e = tour(e, a, b, h);
      }
    }
  });
});

describe('Nouveaux combos', () => {
  it('Feinte puis Simple jambe : +1 point', () => {
    let e = tour(combatTest(), c('feinte'), c('contre'));
    assert.equal(comboPossible(e, 0, 'simple_jambe'), 'Feinte puis Simple jambe');
    e = tour(e, c('simple_jambe'), c('feinte'));
    assert.equal(e.joueurs[0].score, ACTIONS.simple_jambe.points + R.bonusFeinte + R.combos.feinteSimple.points);
  });

  it('Double sortie de zone : l\'adversaire est averti passif, +1 point', () => {
    let e = tour(combatTest(), c('sortie_zone'), c('feinte'));
    e = tour(e, c('sortie_zone'), c('feinte'));
    assert.equal(e.joueurs[0].score, 2 * ACTIONS.sortie_zone.points + R.combos.sortieSortie.points);
    // La ligne du combo nomme son auteur juste après le nom du combo : l'écran et le bilan de fin s'en servent.
    assert.ok(e.journal.some((l) => l.startsWith('Combo « Double sortie de zone » : A ')));
  });

  it('Bras roulé puis 1 jambe 2 jambe : 8 points en tout (10 avant le 10/12/2026) pour celui qui le réussit, et la période se termine', () => {
    let e = tour(combatTest(), c('bras_roule'), c('feinte'));
    assert.equal(e.joueurs[0].score, ACTIONS.bras_roule.points);
    assert.equal(comboPossible(e, 0, 'grande_projection'), 'Bras roulé puis 1 jambe 2 jambe');
    e = tour(e, c('grande_projection'), c('defense')); // l'action qui termine un combo n'est pas bloquée… par la même famille seulement
    assert.equal(e.periode, 1, 'bloqué par la défense : pas de combo');
    let f = tour(combatTest(), c('bras_roule'), c('feinte'));
    f = tour(f, c('grande_projection'), c('contre'), toujours(0.99), { rateTout: 1 });
    assert.equal(f.periode, 2, 'la période se termine');
    assert.deepEqual(f.joueurs.map((l) => l.periodesGagnees), [1, 0]);
    assert.ok(f.journal.some((l) => l.includes(`${R.combos.brasRouleProjection.points} points`)));
  });

  it('Changement de niveau puis Double jambe : l\'adversaire perd 2 d\'endurance, puis le double à chaque fois, jusqu\'à 8', () => {
    let e = combatTest({ recuperation: 0 }, { recuperation: 0, enduranceMax: 200 });
    const pertes: number[] = [];
    for (let i = 0; i < 4; i++) {
      e = tour(e, c('changement_niveau'), c('contre'));
      const avant = e.joueurs[1].endurance;
      e.joueurs[0].score = 0; // (pas de supériorité technique pendant l'essai)
      e = tour(e, c('double_jambe'), c('feinte'));
      pertes.push(avant - e.joueurs[1].endurance - ACTIONS.feinte.cout);
    }
    assert.deepEqual(pertes, [2, 4, 8, 8]); // plafonné à 8
  });

  it('Parade puis Tour de hanche : au tour suivant, l\'adversaire ne peut choisir qu\'une défense ou une feinte', () => {
    let e = tour(combatTest(), c('parade'), c('attaque_base'));
    assert.equal(comboPossible(e, 0, 'tour_hanche'), 'Parade puis Tour de hanche');
    e = tour(e, c('tour_hanche'), c('feinte'));
    const j = actionsJouables(e, 1);
    assert.ok(j.length > 0 && j.every((a) => a === 'fuite' || ['defense', 'feinte'].includes(ACTIONS[a].famille)), j.join(' '));
    assert.ok(actionsJouables(tour(e, c('defense'), c('defense')), 1).includes('attaque_base'), 'un seul tour');
  });
});

describe('Même famille : le plus frais', () => {
  it('il faut au moins 10 % d\'endurance de plus pour passer ; sinon personne ne marque', () => {
    const e = combatTest();
    e.joueurs[1].endurance = 90;
    assert.equal(tour(e, c('attaque_base'), c('attaque_base')).joueurs[0].score, 2);
    const f = combatTest();
    f.joueurs[1].endurance = 95;
    const r = tour(f, c('attaque_base'), c('attaque_base'));
    assert.deepEqual([r.joueurs[0].score, r.joueurs[1].score], [0, 0]);
  });
});

describe('Sauvegarde', () => {
  it('les combos renommés déjà réussis sont convertis (ils ne comptent pas deux fois)', () => {
    const c0 = nouvelleCollection();
    const relue = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c0)), combosVus: ['Passage dans le dos', 'Esquive et contre', 'Passage arrière amenée au sol', 'Contre-temps'] });
    assert.deepEqual(relue.combosVus, ['Passage arrière amenée au sol', 'Esquive et relance', 'Contre-temps']);
  });
});
