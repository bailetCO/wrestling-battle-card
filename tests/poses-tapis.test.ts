// Les poses des lutteurs sur le tapis du combat au chrono (src/moteur/poses-tapis.ts) : calcul seulement.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancer, creerCombatChrono, lancer, repondre, souffler, type EtatChrono } from '../src/moteur/combat-chrono';
import { cloche, familleJouee, posesTapis, vitesseDuDoigt } from '../src/moteur/poses-tapis';
import { c, testeur, toujours } from './outils';

const E = REGLES.combatChrono.ecran, C = REGLES.combatChrono;
const H = toujours(0), SAUVE = { choisirFace: () => 'pile' as const };
const face = (): EtatChrono => {
  const e = creerCombatChrono(testeur({ nom: 'A' }), testeur({ nom: 'B' }));
  e.pos = [{ x: -0.6, z: 0 }, { x: 0.6, z: 0 }];
  return e;
};

describe('Tapis : les poses', () => {
  it('la garde de lutte : une jambe devant, une derrière, les deux genoux fléchis (Corentin, 10/12/2026)', () => {
    const g = E.garde.pieces;
    assert.ok(g.jambeGauche > 0.2 && g.jambeDroite < -0.1, 'une jambe devant, une derrière');
    assert.ok(g.tibiaGauche > 0.2 && g.tibiaDroit > 0.2, 'les deux genoux fléchis');
  });

  it('au repos, chacun est en garde et regarde l\'autre', () => {
    const [a, b] = posesTapis(face());
    assert.deepEqual(a.pieces, E.garde.pieces);
    assert.ok(Math.abs(a.cap - Math.PI / 2) < 1e-9, 'le joueur (à gauche) regarde vers +x');
    assert.ok(Math.abs(b.cap + Math.PI / 2) < 1e-9, 'l\'adversaire regarde vers −x');
    assert.deepEqual([a.x, a.z, b.x, b.z], [-0.6, 0, 0.6, 0]);
  });

  it('en déplacement, les jambes balancent autour de la garde', () => {
    const [a, b] = posesTapis(face(), [Math.PI / 2, 0], [true, false]);
    assert.ok(Math.abs(a.pieces.jambeGauche - (E.garde.pieces.jambeGauche + E.marche.jambes)) < 1e-9);
    assert.deepEqual(b.pieces, E.garde.pieces);
  });

  it('une technique est partie : le lanceur tend les bras, l\'autre reste en garde', () => {
    const e = lancer(face(), 0, c('attaque_base'));
    const [a, b] = posesTapis(e);
    assert.ok(a.pieces.brasGauche > E.garde.pieces.brasGauche);
    assert.deepEqual(b.pieces, E.garde.pieces);
  });

  it('pendant le Second souffle : la pose du souffle', () => {
    const e = face();
    e.combat.joueurs[1].endurance = 20;
    assert.deepEqual(posesTapis(souffler(e, 1))[1].pieces, E.souffle.pieces);
  });

  it('l\'action réussie : le geste de sa famille pour le gagnant, l\'autre bascule, puis les deux reviennent en garde', () => {
    let e = repondre(lancer(face(), 0, c('attaque_base')), 1, c('feinte'), H, SAUVE);
    assert.equal(familleJouee(e), 'attaque');
    const G = E.gestes.attaque, duree = e.joue!.duree;
    e = avancer(e, duree * G.sommet, [{ x: 0, z: 0 }, { x: 0, z: 0 }], H, SAUVE);
    const [a, b] = posesTapis(e);
    assert.ok(Math.abs(a.penche - G.penche) < 0.05, 'au sommet, le gagnant est dans son geste');
    assert.ok(a.x > e.pos[0].x + 0.3, 'il avance vers l\'adversaire');
    assert.ok(b.penche < -1, 'l\'autre bascule en arrière');
    e = avancer(e, duree, [{ x: 0, z: 0 }, { x: 0, z: 0 }], H, SAUVE);
    assert.equal(familleJouee(e), null);
    assert.deepEqual(posesTapis(e)[0].pieces, E.garde.pieces);
  });

  it('chaque famille d\'action a son geste', () => {
    for (const f of ['attaque', 'defense', 'contre', 'feinte']) assert.ok(E.gestes[f], f);
  });

  it('la cloche du geste : 0 au début et à la fin, 1 au sommet', () => {
    assert.equal(cloche(0, 0.4), 0);
    assert.equal(cloche(0.4, 0.4), 1);
    assert.equal(cloche(1, 0.4), 0);
  });
});

describe('Tapis : la manette', () => {
  it('à droite de l\'écran = +x, vers le bas de l\'écran = vers la caméra (+z)', () => {
    const d = vitesseDuDoigt(E.manette.rayonPx, 0), b = vitesseDuDoigt(0, E.manette.rayonPx);
    assert.deepEqual([d.x, d.z], [C.vitesse, 0]);
    assert.deepEqual([b.x, b.z], [0, C.vitesse]);
  });
  it('un doigt qui ne bouge presque pas : on reste sur place ; au-delà de la course : pas plus vite que la vitesse maximale', () => {
    assert.deepEqual(vitesseDuDoigt(E.manette.mortPx - 1, 0), { x: 0, z: 0 });
    const v = vitesseDuDoigt(500, 500);
    assert.ok(Math.abs(Math.hypot(v.x, v.z) - C.vitesse) < 1e-9);
    const demi = vitesseDuDoigt(E.manette.rayonPx / 2, 0);
    assert.ok(Math.abs(demi.x - C.vitesse / 2) < 1e-9, 'à mi-course : moitié de la vitesse');
  });
  it('le combat de Malik se joue sur le tapis', () => {
    assert.ok(E.adversaires.includes('malik'));
  });
});
