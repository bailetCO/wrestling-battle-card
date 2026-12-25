// Au sol, l'ordinateur réagit en temps humain (Corentin, QCM du 23/12/2026 : « au bord », lutte libre et Folkstyle, partout) :
// il voit le curseur entrer dans sa zone dorée, attend REGLES.combat3d.tapisLibre.sol.reactionIAS, et appuie ; si le curseur va
// sortir de sa zone avant, il appuie juste avant (auBordIA). Avant : il appuyait à l'instant même où le curseur entrait.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard, type Hasard } from '../src/moteur/hasard';
import { avancer, tapisNeuf, viseSol, type EtatTapis, type Mode } from '../src/moteur/tapis-libre';
import { commandeIA, memoireIA } from '../src/moteur/tapis-libre-ia';

const S = REGLES.combat3d.tapisLibre.sol, PAS = 1 / 60, toujours = (v: number): Hasard => () => v;

/** L'ordinateur (lutteur 1) dessus, sa zone au milieu de la jauge ; `attaque` : ses atouts (sa zone s'élargit avec). */
function auSol(attaque = 1, mode: Mode = 'libre'): EtatTapis {
  const e = tapisNeuf({ mode, atouts: [{ attaque: 1, defense: 1 }, { attaque, defense: 1 }] });
  e.l[0].pos = { x: -0.3, z: 0 }; e.l[1].pos = { x: 0.3, z: 0 };
  e.phase = 'sol';
  e.sol = { dessus: 1, age: 0, centres: [0.1, 0.5], retournements: 0, roule: 0, depuis: 0, danger: null, dangers: 0, calme: 0, averti: false, depart: false };
  return e;
}
/** Le curseur avance image par image : l'âge où il entre dans la zone de l'ordinateur, et celui où l'ordinateur appuie. */
function course(e: EtatTapis): { entree: number; appui: number | null; dedansAuComptage: boolean } {
  const h = toujours(0), m = memoireIA(h, 2, e.mode); m.solDans = 99; // pas d'essai au hasard pendant la mesure
  let entree = -1;
  for (let age = 0; age < 1.04; age += PAS) {
    e.sol!.age = age;
    if (entree < 0 && viseSol(e, 1, PAS) !== 'hors') entree = age;
    if (commandeIA(e, 1, 2, m, PAS, h).geste === 'sol') return { entree, appui: age, dedansAuComptage: viseSol(e, 1, PAS) !== 'hors' };
  }
  return { entree, appui: null, dedansAuComptage: false };
}

test('Sol : les réglages du temps humain de l’ordinateur sont dans config.ts', () => {
  assert.equal(S.reactionIAS, 0.2);
  assert.equal(S.auBordIA, true);
});

test('Sol : l’ordinateur n’appuie plus à l’instant où le curseur entre dans sa zone, il attend son temps de réaction', () => {
  const r = course(auSol(2)); // zone large : il a le temps d'attendre
  assert.ok(r.entree > 0 && r.appui !== null, JSON.stringify(r));
  const attente = r.appui! - r.entree;
  assert.ok(attente >= S.reactionIAS - PAS && attente <= S.reactionIAS + 2 * PAS, `attente ${attente.toFixed(3)} s`);
  assert.ok(r.dedansAuComptage, 'son appui tombe encore dans sa zone');
});

test('Sol : zone trop courte pour attendre, il appuie juste avant que le curseur en sorte (il ne rate pas à cause du délai)', () => {
  const r = course(auSol(1)); // zone de 0,16 : le curseur la traverse en moins de 0,2 s
  assert.ok(r.appui !== null, JSON.stringify(r));
  assert.ok(r.appui! - r.entree < S.reactionIAS, 'il n’attend pas tout son temps de réaction');
  assert.ok(r.appui! - r.entree >= 0.1, 'mais pas non plus à l’entrée de sa zone');
  assert.ok(r.dedansAuComptage, 'son appui compte dans sa zone');
});

test('Sol : le Folkstyle suit la même règle', () => {
  const r = course(auSol(2, 'folk'));
  assert.ok(r.appui !== null && r.appui - r.entree >= S.reactionIAS - PAS, JSON.stringify(r));
});

test('Folkstyle : placé dessus, l’ordinateur sait aussi basculer sur le dos (le cœur de la zone), à la vitesse du vrai jeu', () => {
  let bascules = 0, ceintures = 0;
  for (let k = 0; k < 40; k++) {
    const h = creerHasard(300 + k), e = auSol(1, 'folk'), m = memoireIA(h, 2, 'folk'); let vuDos = false, points = 0;
    for (let t = 0; t < 20 && e.phase === 'sol' && !vuDos; t += PAS) { avancer(e, PAS, [{ x: 0, z: 0 }, commandeIA(e, 1, 2, m, PAS, h)], h); if (e.sol?.danger != null) { vuDos = true; bascules++; } if (e.score[1] > points) { points = e.score[1]; ceintures++; } }
  }
  assert.ok(bascules >= 5, `${bascules} bascules sur 40 passages au sol`); assert.ok(ceintures > bascules / 4, `${ceintures} ceintures`);
});
