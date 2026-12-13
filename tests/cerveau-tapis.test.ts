// L'ordinateur sur le tapis du combat au chrono (Corentin, 11/12/2026, QCM). Un test par comportement ; aucun affichage.
// Décisions : docs/monde-ouvert/decisions-suite.md, « Combat 3D, étape 2 ».

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, REGLES } from '../src/moteur/config';
import { avancer, creerCombatChrono, distanceLutteurs, lancer, refusLancer, refusRepondre, type EtatChrono, type Point } from '../src/moteur/combat-chrono';
import { deciderTapis, memoireTapis, pasOrdiContreOrdi, type CoteTapis, type MemoireTapis } from '../src/moteur/cerveau-tapis';
import type { NiveauCerveau } from '../src/moteur/cerveau';
import type { StyleLutte } from '../src/moteur/styles';
import { creerHasard } from '../src/moteur/hasard';
import { c, testeur } from './outils';

const C = REGLES.combatChrono, O = C.ordi;
const DT = 0.1;
const neuf = (): EtatChrono => creerCombatChrono(testeur({ nom: 'A' }), testeur({ nom: 'B' }));
const en = (a: Point, b: Point): EtatChrono => ({ ...neuf(), pos: [a, b] });
const P = (x: number, z = 0): Point => ({ x, z });
const norme = (p: Point) => Math.hypot(p.x, p.z);
// L'ordinateur est le joueur 1 ; le joueur 0 ne bouge pas.
const decide = (e: EtatChrono, niveau: NiveauCerveau, style: StyleLutte | null = null, m: MemoireTapis = memoireTapis(), graine = 1) =>
  deciderTapis(e, 1, niveau, style, m, DT, creerHasard(graine));
// Secondes avant que l'ordinateur lance, le joueur restant immobile à portée.
function delaiAvantDeLancer(niveau: NiveauCerveau, graine: number): number {
  const e = en(P(-0.6), P(0.6));
  let m = memoireTapis();
  const h = creerHasard(graine);
  for (let t = 0; t < 10; t += DT) {
    const d = deciderTapis(e, 1, niveau, 'attaquant', m, DT, h);
    if (d.lancer) return t;
    m = d.memoire;
  }
  return Infinity;
}

describe('Ordinateur sur le tapis : se déplacer', () => {
  it('hors de portée, il vient vers le joueur', () => {
    const d = decide(en(P(-1.5), P(2)), 'normal', 'attaquant');
    assert.ok(d.vitesse.x < 0, 'il avance vers le joueur');
    assert.equal(d.lancer, null);
  });

  it('sa vitesse dépend de son niveau : le facile est plus lent que le fort', () => {
    const e = en(P(-1.5), P(2));
    const facile = norme(decide(e, 'facile', 'attaquant').vitesse), fort = norme(decide(e, 'fort', 'attaquant').vitesse);
    assert.ok(Math.abs(facile - C.vitesse * O.vitesse.facile) < 1e-9);
    assert.ok(Math.abs(fort - C.vitesse * O.vitesse.fort) < 1e-9);
    assert.ok(facile < fort);
  });

  it('selon son style : l\'attaquant vient plus près que l\'équilibré', () => {
    const fin = (style: StyleLutte): number => {
      let e = en(P(-1), P(2.5)), m = memoireTapis();
      for (let i = 0; i < 80; i++) {
        const d = deciderTapis(e, 1, 'normal', style, m, DT, creerHasard(3));
        m = d.memoire;
        e = { ...e, pos: [e.pos[0], P(e.pos[1].x + d.vitesse.x * DT, e.pos[1].z + d.vitesse.z * DT)] };
      }
      return distanceLutteurs(e);
    };
    assert.ok(Math.abs(fin('attaquant') - O.distance.presse) <= O.tolerance + 1e-9); // il s'arrête dès qu'il est à peu près en place
    assert.ok(Math.abs(fin('equilibre') - O.distance.approche) <= O.tolerance + 1e-9);
  });

  it('le contreur tient le centre et laisse venir… puis finit par y aller', () => {
    const e = en(P(-3), P(0.5));
    const d = decide(e, 'normal', 'contreur');
    assert.ok(d.vitesse.x < 0 && Math.abs(norme(P(0.5 + d.vitesse.x * DT))) < 0.5, 'il revient au centre');
    const impatient = decide(e, 'normal', 'contreur', { ...memoireTapis(), sansEchange: O.patience + 1 });
    assert.ok(impatient.vitesse.x < 0);
    assert.ok(norme(impatient.vitesse) > 0);
    const auCentre = decide(en(P(-3), P(0)), 'normal', 'contreur');
    assert.equal(norme(auCentre.vitesse), 0, 'au centre, il attend');
  });

  it('le rusé ressort hors de portée après un échange', () => {
    const e = en(P(-0.6), P(0.6));
    const d = decide(e, 'normal', 'ruse', { ...memoireTapis(), ressort: O.ressort });
    assert.ok(d.vitesse.x > 0, 'il s\'écarte');
    assert.equal(d.lancer, null);
  });
});

describe('Ordinateur sur le tapis : lancer', () => {
  it('il ne lance jamais hors de portée', () => {
    let m = memoireTapis();
    const e = en(P(-2), P(2));
    for (let i = 0; i < 50; i++) {
      const d = deciderTapis(e, 1, 'expert', 'attaquant', m, DT, creerHasard(i));
      assert.equal(d.lancer, null);
      m = d.memoire;
    }
  });

  it('il hésite selon son niveau : facile 2 à 3 s, normal 1 à 2 s, fort 0,5 à 1 s, expert presque tout de suite', () => {
    for (const niveau of ['facile', 'normal', 'fort', 'expert'] as const) {
      const [min, max] = O.attente[niveau];
      for (let g = 1; g <= 8; g++) {
        const t = delaiAvantDeLancer(niveau, g);
        assert.ok(t >= min - DT - 1e-9 && t <= max + DT + 1e-9, `${niveau} : ${t.toFixed(1)} s`);
      }
    }
  });

  it('ce qu\'il lance est une action permise par les règles, jamais la Fuite', () => {
    const e = en(P(-0.6), P(0.6));
    for (let g = 1; g <= 20; g++) {
      const d = deciderTapis(e, 1, 'fort', null, { ...memoireTapis(), attente: 0 }, DT, creerHasard(g));
      assert.ok(d.lancer, 'il lance');
      assert.equal(refusLancer(e, 1, d.lancer!), null);
      assert.notEqual(d.lancer!.action, 'fuite');
    }
  });

  it('il ne lance pas une touche qui recharge : il en prend une autre', () => {
    const e = en(P(-0.6), P(0.6));
    const d0 = deciderTapis(e, 1, 'expert', 'attaquant', { ...memoireTapis(), attente: 0 }, DT, creerHasard(5));
    const bloque: EtatChrono = { ...e, recharges: [{}, { [d0.lancer!.action + (d0.lancer!.speciale ? '*' : '')]: 3 }] };
    const d1 = deciderTapis(bloque, 1, 'expert', 'attaquant', { ...memoireTapis(), attente: 0 }, DT, creerHasard(5));
    assert.ok(d1.lancer);
    assert.notDeepEqual(d1.lancer, d0.lancer);
    assert.equal(refusLancer(bloque, 1, d1.lancer!), null);
  });
});

describe('Ordinateur sur le tapis : répondre', () => {
  // Secondes avant sa réponse à une technique lancée à `d` mètres (Infinity : pas de réponse dans la fenêtre).
  const reaction = (niveau: NiveauCerveau, graine: number, d = 1.2): number => {
    let e = lancer(en(P(-d / 2), P(d / 2)), 0, c('attaque_base')), m = memoireTapis();
    const h = creerHasard(graine);
    for (let t = DT; e.echange; t += DT) {
      const dec = deciderTapis(e, 1, niveau, null, m, DT, h);
      if (dec.repondre) { assert.equal(refusRepondre(e, 1, dec.repondre), null); assert.equal(dec.lancer, null); return t; }
      m = dec.memoire;
      e = avancer(e, DT, [P(0), P(0)], h);
    }
    return Infinity;
  };

  it('son temps de réaction dépend de son niveau : facile 0,8 à 1,4 s, normal 0,5 à 1 s, fort 0,3 à 0,6 s, expert 0,2 à 0,4 s', () => {
    for (const niveau of ['facile', 'normal', 'fort', 'expert'] as const) {
      const [min, max] = O.reponse[niveau];
      for (let g = 1; g <= 10; g++) {
        const t = reaction(niveau, g);
        assert.ok(t >= min - 1e-9 && t <= max + DT + 1e-9, `${niveau} : ${t.toFixed(1)} s`);
      }
    }
  });

  it('de très près (fenêtre de 2 s), le facile ne répond pas toujours à temps ; le fort répond toujours', () => {
    const graines = Array.from({ length: 30 }, (_, i) => i + 1);
    const rates = graines.filter((g) => reaction('facile', g, 0.8) === Infinity).length;
    assert.ok(rates > 0 && rates < 30, `${rates} réponses manquées sur 30`);
    assert.ok(graines.every((g) => reaction('fort', g, 0.8) < Infinity));
  });

  it('celui qui a lancé ne se répond pas à lui-même', () => {
    const e = lancer(en(P(-0.6), P(0.6)), 1, c('attaque_base'));
    assert.equal(decide(e, 'fort').repondre, null);
  });
});

describe('Ordinateur sur le tapis : souffler', () => {
  const rouge = (): EtatChrono => {
    const e = en(P(-0.6), P(0.6));
    e.combat.joueurs[1].endurance = 20;
    e.combat.joueurs[1].souffleUtilise = true; // Second souffle déjà pris : il ne lui reste que le recul
    return e;
  };
  it('dans le rouge, normal, fort et expert reculent hors de portée sans lancer', () => {
    for (const niveau of ['normal', 'fort', 'expert'] as const) {
      const d = decide(rouge(), niveau, 'attaquant', { ...memoireTapis(), attente: 0 });
      assert.ok(d.vitesse.x > 0, `${niveau} recule`);
      assert.equal(d.lancer, null);
      assert.ok(d.memoire.souffle > 0);
    }
  });

  it('le facile ne recule jamais pour souffler', () => {
    const d = decide(rouge(), 'facile', 'attaquant', { ...memoireTapis(), attente: 0 });
    assert.equal(d.memoire.souffle, 0);
    assert.ok(d.lancer, 'il continue d\'attaquer');
  });

  it('il ne souffle que quelques secondes, puis revient, et pas deux fois de suite', () => {
    let m = memoireTapis();
    const e = rouge();
    let recule = 0;
    for (let t = 0; t < O.souffle.duree + 2; t += DT) {
      const d = deciderTapis(e, 1, 'normal', 'attaquant', m, DT, creerHasard(2));
      if (d.memoire.souffle > 0) recule += DT;
      m = d.memoire;
    }
    assert.ok(Math.abs(recule - O.souffle.duree) <= 2 * DT);
    assert.ok(m.repos > 0, 'il doit attendre avant de souffler de nouveau');
  });

  it('hors du rouge, personne ne souffle', () => {
    assert.equal(decide(en(P(-0.6), P(0.6)), 'fort').memoire.souffle, 0);
  });
});

describe('Ordinateur sur le tapis : éviter la passivité', () => {
  const menace = (d: number): EtatChrono => ({ ...en(P(-d / 2), P(d / 2)), sansAttaque: [0, C.passivite.secondes - O.passivite.marge + 0.1] });
  const estAttaque = (x: { action: string } | null) => !!x && ACTIONS[x.action as keyof typeof ACTIONS]?.famille === 'attaque';

  it('quand la pénalité approche, un style qui attend va au contact', () => {
    const calme = decide(en(P(-3), P(0)), 'fort', 'contreur');
    const presse = decide(menace(3), 'fort', 'contreur');
    assert.equal(Math.hypot(calme.vitesse.x, calme.vitesse.z), 0);
    assert.ok(presse.vitesse.x < 0, 'il y va');
  });

  it('à portée, il lance une attaque sans attendre, même si le cerveau préférait autre chose', () => {
    for (let g = 1; g <= 15; g++) {
      const d = deciderTapis(menace(1.2), 1, 'fort', 'contreur', memoireTapis(), DT, creerHasard(g));
      assert.ok(estAttaque(d.lancer), `graine ${g} : ${d.lancer?.action}`);
      assert.equal(refusLancer(menace(1.2), 1, d.lancer!), null);
    }
  });

  it('il ne recule pas pour souffler quand la pénalité approche', () => {
    const e = menace(1.2);
    e.combat.joueurs[1].endurance = 20;
    const d = deciderTapis(e, 1, 'normal', 'attaquant', { ...memoireTapis(), oubliPassivite: false }, DT, creerHasard(1));
    assert.equal(d.memoire.souffle, 0);
    assert.ok(estAttaque(d.lancer));
  });

  it('le facile l\'oublie presque toujours, le normal et le fort jamais', () => {
    const oublis = (niveau: NiveauCerveau) => Array.from({ length: 40 }, (_, g) => deciderTapis(menace(3), 1, niveau, 'contreur', memoireTapis(), DT, creerHasard(g + 1)).memoire.oubliPassivite).filter(Boolean).length;
    const facile = oublis('facile');
    assert.ok(facile >= 30 && facile < 40, `${facile} oublis sur 40`);
    assert.equal(oublis('normal'), 0);
    assert.equal(oublis('fort'), 0);
  });
});

describe('Ordinateur sur le tapis : la passivité des 3 échanges', () => {
  it('après 2 échanges sans attaquer, il lance une attaque avant le 3e', () => {
    const e = en(P(-0.6), P(0.6));
    e.combat.joueurs[1].toursSansAttaque = REGLES.pression.tours - 1;
    const d = deciderTapis(e, 1, 'fort', 'contreur', memoireTapis(), DT, creerHasard(3));
    assert.ok(d.lancer && ACTIONS[d.lancer.action as keyof typeof ACTIONS].famille === 'attaque');
  });
});

describe('Ordinateur sur le tapis : le bord', () => {
  // L'ordinateur est près du bord, le joueur le presse depuis le centre ; il est dans le rouge : il veut reculer.
  const accule = (): EtatChrono => {
    const e = en(P(C.tapis.rayon - 1.6), P(C.tapis.rayon - 0.4));
    e.combat.joueurs[1].endurance = 20;
    return e;
  };
  const sort = (niveau: NiveauCerveau): boolean => {
    let e = accule(), m = memoireTapis();
    for (let i = 0; i < 30; i++) {
      const d = deciderTapis(e, 1, niveau, 'attaquant', m, DT, creerHasard(4));
      m = d.memoire;
      e = { ...e, pos: [e.pos[0], P(e.pos[1].x + d.vitesse.x * DT, e.pos[1].z + d.vitesse.z * DT)] };
      if (norme(e.pos[1]) > C.tapis.rayon) return true;
    }
    return false;
  };
  it('normal, fort et expert ne sortent pas tout seuls en reculant', () => {
    for (const niveau of ['normal', 'fort', 'expert'] as const) assert.equal(sort(niveau), false, niveau);
  });

  it('le facile ne fait pas attention au bord : rien ne le retient', () => {
    const e = en(P(C.tapis.rayon - 2.5), P(C.tapis.rayon - 0.05));
    const d = decide(e, 'facile', 'equilibre', memoireTapis());
    const prudent = decide(e, 'normal', 'equilibre', memoireTapis());
    assert.ok(O.bord.evite.includes('normal') && !O.bord.evite.includes('facile'));
    assert.ok(norme(P(e.pos[1].x + d.vitesse.x, 0)) <= norme(e.pos[1]), 'ici il revient vers le joueur, donc vers le centre');
    assert.ok(prudent.vitesse.x <= 0);
  });

  it('fort et expert se placent entre le centre et le joueur, pour le pousser vers le bord ; le normal non', () => {
    const e = en(P(2, 0), P(2, 2.5)); // le joueur est à droite du centre, l'ordinateur sur son côté
    const fort = decide(e, 'fort', 'attaquant'), normal = decide(e, 'normal', 'attaquant');
    assert.ok(fort.vitesse.x < -0.1, 'le fort va se mettre côté centre');
    assert.ok(Math.abs(normal.vitesse.x) < 1e-6, 'le normal vient tout droit');
  });
});

describe('Ordinateur sur le tapis : un combat entier', () => {
  const jouer = (graine: number, cotes: [CoteTapis, CoteTapis]) => {
    const h = creerHasard(graine);
    let etat = neuf(), memoires: [MemoireTapis, MemoireTapis] = [memoireTapis(), memoireTapis()];
    let t = 0, echanges = 0, avant = etat.combat.tourGlobal;
    while (!etat.combat.termine && t < 600) {
      ({ etat, memoires } = pasOrdiContreOrdi(etat, cotes, memoires, DT, h));
      if (etat.combat.tourGlobal !== avant) { echanges++; avant = etat.combat.tourGlobal; }
      t += DT;
    }
    return { etat, t, echanges };
  };
  // Pas de blocage : au moins un échange toutes les 10 s, et 4 dès que le combat dure (un tombé peut le finir en 2 échanges).
  const rythme = (t: number): number => Math.min(4, Math.floor(t / 10));
  const COTES: [CoteTapis, CoteTapis] = [{ niveau: 'normal', style: 'attaquant' }, { niveau: 'fort', style: 'contreur' }];

  it('deux ordinateurs vont au bout : un vainqueur, en 3 périodes au plus (135 s)', () => {
    for (let g = 1; g <= 5; g++) {
      const { etat, t, echanges } = jouer(g, COTES);
      assert.equal(etat.combat.termine, true, `graine ${g}`);
      assert.ok(etat.combat.vainqueur !== null);
      assert.ok(t <= 3 * C.periodeS + 1, `durée ${t.toFixed(0)} s`);
      assert.ok(echanges >= rythme(t), `${echanges} échanges en ${t.toFixed(0)} s`);
    }
  });

  it('aucune affiche ne se bloque : tous les styles, deux à deux, échangent sans arrêt (défaut vu le 11/12 : deux lutteurs qui se cherchent sans fin)', () => {
    const styles = Object.keys(O.styles) as StyleLutte[];
    for (const a of styles) for (const b of styles) {
      const { etat, t, echanges } = jouer(11, [{ niveau: 'facile', style: a }, { niveau: 'fort', style: b }]);
      assert.equal(etat.combat.termine, true, `${a} / ${b}`);
      assert.ok(echanges >= rythme(t), `${a} / ${b} : ${echanges} échanges en ${t.toFixed(0)} s`);
    }
  });

  it('le même combat se rejoue à l\'identique avec la même graine', () => {
    const a = jouer(7, COTES), b = jouer(7, COTES);
    assert.deepEqual(a.etat, b.etat);
    assert.equal(a.t, b.t);
  });
});

describe('Ordinateur sur le tapis : Second souffle et Lutte (Corentin, 11/12/2026)', () => {
  const fatigue = (d: number): EtatChrono => {
    const e = en(P(-d / 2), P(d / 2));
    e.combat.joueurs[1].endurance = 20;
    return e;
  };
  const pret = { ...memoireTapis(), attente: 0 };

  it('normal, fort et expert s\'écartent d\'abord, puis prennent leur Second souffle hors de portée', () => {
    for (const niveau of ['normal', 'fort', 'expert'] as const) {
      const pres = decide(fatigue(1.2), niveau, 'attaquant', pret);
      assert.equal(pres.souffler, false, niveau);
      assert.equal(pres.lancer, null);
      assert.ok(pres.vitesse.x > 0, `${niveau} s'écarte`);
      const loin = decide(fatigue(O.souffle.distance), niveau, 'attaquant', pret);
      assert.equal(loin.souffler, true, niveau);
      assert.deepEqual(loin.vitesse, { x: 0, z: 0 });
    }
  });

  it('le facile ne s\'écarte pas pour le prendre', () => {
    const d = decide(fatigue(1.2), 'facile', 'attaquant', pret);
    assert.ok(d.souffler || d.lancer, 'il le prend sur place ou il lance, selon son cerveau');
    assert.ok(!(d.vitesse.x > 0.01), 'il ne recule pas');
  });

  it('pendant qu\'il souffle, il ne fait rien', () => {
    const e = fatigue(3);
    e.souffle = [0, 1];
    const d = decide(e, 'fort', 'attaquant', pret);
    assert.deepEqual([d.vitesse, d.lancer, d.repondre, d.souffler], [{ x: 0, z: 0 }, null, null, false]);
  });

  it('l\'adversaire souffle : normal, fort et expert foncent et attaquent tout de suite ; le facile non', () => {
    const loin = en(P(-1.5), P(1.5));
    loin.souffle = [1.5, 0];
    assert.ok(decide(loin, 'fort', 'contreur').vitesse.x < -1, 'même un contreur y va');
    const pres = en(P(-0.5), P(0.5));
    pres.souffle = [1.5, 0];
    for (const niveau of O.souffle.punit as NiveauCerveau[]) {
      const d = decide(pres, niveau, 'contreur');
      assert.ok(d.lancer && d.lancer.action !== 'lutte' && d.lancer.action !== 'souffle' && ACTIONS[d.lancer.action].famille === 'attaque', niveau);
    }
    assert.ok(!O.souffle.punit.includes('facile'));
    assert.equal(decide(pres, 'facile', 'contreur').lancer, null, 'le facile hésite comme d\'habitude');
  });

  it('plus rien de payable : il lance la Lutte', () => {
    const e = en(P(-0.6), P(0.6));
    e.combat.joueurs[1].endurance = 0;
    e.combat.joueurs[1].souffleUtilise = true;
    const d = decide(e, 'facile', 'attaquant', pret);
    assert.deepEqual(d.lancer, { action: 'lutte' });
  });
});
