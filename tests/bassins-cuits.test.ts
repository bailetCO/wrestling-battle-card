// WBC-06 (« F2 bis », lot F, 22/12/2026) : au premier usage de chaque prise du Tapis Libre, les règles calculaient en direct la pose
// complète d'un clip pour placer les deux bassins (40 à 100 ms par instant nouveau : des à-coups de 77 à 90 ms dans le navigateur).
// Ces bassins sont maintenant lus dans une table cuite à l'avance (src/moteur/bassins-cuits.ts, fabriquée par l'outil des clips).
// Une règle, un test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { dureeClip, type Version } from '../src/moteur/clip-a-deux';
import { BASSINS_CUITS, PORTES_CUITES } from '../src/moteur/bassins-cuits';
import {
  ATTAQUES, avancer, bassinsCalcules, bassinsClip, bassinsEnDirect, cleBassins, clipPour, debutScene, elanClip, horlogeScene, instantPorte, instantsDesScenes, placesScene, porteCalcule, prisesQuiMarquent, tapisNeuf,
  type Commande, type Mode, type Point, type Scene,
} from '../src/moteur/tapis-libre';
import { avancerMesure, commandesMesure, etatMesure, hasardMesure, jouerMesure, sequenceNeuve } from '../src/moteur/tapis-libre-mesure';
import { combatRobot } from '../src/moteur/tapis-libre-robots';

const C = REGLES.combat3d.tapisLibre, PAS = 1 / 60, RIEN: Commande = { x: 0, z: 0 };
/** La commande à lancer quand la table n'est plus à jour (dans chaque message d'échec). */
const CUIRE = 'relancer : npx tsx outils/clips/cuire.ts --bassins';
/** Le résultat de `f`, et le nombre de bassins calculés en direct pendant `f`. */
function compter<T>(f: () => T): [T, number] { const n = bassinsEnDirect(); const r = f(); return [r, bassinsEnDirect() - n]; }
const plat = ([a, b]: [Point, Point]): number[] => [a.x, a.z, b.x, b.z];

test('la séquence de mesure (90 s, 10-2) ne calcule aucun bassin en direct', () => {
  const [m, n] = compter(() => jouerMesure());
  assert.deepEqual(m.score, [10, 2]);
  assert.equal(n, 0, `${n} bassins calculés en direct pendant la séquence ; ${CUIRE}`);
});

test('des combats de robots, dans les trois styles (et le sol aux boutons), ne calculent aucun bassin en direct', () => {
  const combats: [string, number, number, Mode, boolean?][] = [['bon', 1, 42, 'libre'], ['debutant', 1, 7, 'folk'], ['reflexeBon', 1, 3, 'reflexe'], ['reflexeBon', 6, 2, 'reflexe', true]];
  for (const [nom, niveau, graine, mode, sol] of combats) {
    const [, n] = compter(() => combatRobot(nom, niveau, graine, 1 / 20, mode, sol));
    assert.equal(n, 0, `${nom} (${mode}) : ${n} bassins calculés en direct ; ${CUIRE}`);
  }
});

test('la table est à jour : exactement les instants des scènes, et au bit près le calcul direct', () => {
  const instants = instantsDesScenes(), cles = instants.map(([a, v, t]) => cleBassins(a, v, t));
  assert.ok(instants.length > 0);
  assert.deepEqual(Object.keys(BASSINS_CUITS).sort(), [...new Set(cles)].sort(), `la table n'a pas les instants des scènes ; ${CUIRE}`);
  // Au bit près (deepEqual strict : même -0) ; deux instants sur la même clé auraient ici deux valeurs différentes.
  for (const [a, v, t] of instants) {
    const cle = cleBassins(a, v, t);
    assert.deepEqual(BASSINS_CUITS[cle], plat(bassinsCalcules(a, v, t)), `${cle} n'est plus le calcul direct ; ${CUIRE}`);
  }
  // Chaque prise y est, au début de sa scène réussie (là où l'élan s'arrête) et à sa fin.
  for (const id of ATTAQUES) for (const t of [elanClip(id), dureeClip(id, 'reussie')]) assert.ok(cleBassins(id, 'reussie', t) in BASSINS_CUITS, `${id} à ${t}`);
});

test('les pieds en l’air : la table a chaque prise qui marque, à jour, et l’instant est avant la fin de la chute', () => {
  const prises = prisesQuiMarquent(); assert.deepEqual(Object.keys(PORTES_CUITES).sort(), prises.map(([a, v]) => `${a}|${v}`).sort(), CUIRE);
  for (const [a, v] of prises) { assert.equal(PORTES_CUITES[`${a}|${v}`], porteCalcule(a, v), `${a} ${v} ; ${CUIRE}`); const t = instantPorte(a, v); assert.ok(t > 0.5 && t <= dureeClip(a, v), `${a} ${v} : ${t}`); }
  // Une projection porte l'autre bien avant sa chute ; à la simple jambe, il saute sur un pied jusqu'au bout.
  assert.ok(instantPorte('souleve', 'reussie') < 1.2); assert.ok(instantPorte('simple-jambe-ventre', 'reussie') > 5);
});

test('lu dans la table ou calculé : le même bassin, au début et à la fin d’une scène', () => {
  const cas: [string, Version][] = [['double-jambe', 'reussie'], ['simple-jambe', 'contree'], ['tour-de-hanche', 'ecrasee'], ['souleve', 'bloquee']];
  for (const [id, v] of cas) {
    const action = clipPour(id, v);
    for (const t of [debutScene(id, action), dureeClip(action, v)]) {
      const [b, n] = compter(() => bassinsClip(action, v, t));
      assert.equal(n, 0, `${action} ${v} ${t} : lu dans la table`);
      assert.deepEqual(b, bassinsCalcules(action, v, t), `${action} ${v} ${t}`);
    }
  }
  assert.equal(debutScene('double-jambe', 'double-jambe'), elanClip('double-jambe'));
  // Le soulevé bloqué joue la double jambe : une autre prise, qui repart de son début.
  assert.equal(clipPour('souleve', 'bloquee'), 'double-jambe'); assert.equal(debutScene('souleve', 'double-jambe'), 0);
});

test('la fin des scènes jouées (séquence de mesure) tombe dans la table : la seconde « à un cheveu près » donne la même clé', () => {
  const e = etatMesure(), s = sequenceNeuve(e), scenes: Scene[] = [];
  while (!s.fini) {
    const ev = avancer(e, PAS, commandesMesure(s, e), hasardMesure(s)); avancerMesure(s, e, ev, PAS);
    if (e.scene && scenes.at(-1) !== e.scene) scenes.push(e.scene);
  }
  // Les quatre prises de la séquence : double jambe, simple jambe, tour de hanche, puis le sprawl et son contre.
  assert.ok(scenes.length >= 4, `${scenes.length} scènes`);
  for (const x of scenes) {
    const fin = horlogeScene(x.action, x.version, x.duree, x.de, x.jusqua, x.lent !== false).tClip;
    assert.equal(cleBassins(x.action, x.version, fin), cleBassins(x.action, x.version, x.jusqua), `${x.action} ${x.version}`);
    const [, n] = compter(() => placesScene(x, x.duree));
    assert.equal(n, 0, `${x.action} ${x.version} : la fin de la scène est lue dans la table`);
    assert.deepEqual(bassinsClip(x.action, x.version, fin), bassinsCalcules(x.action, x.version, fin), `${x.action} ${x.version} : même bassin à la fin`);
    assert.deepEqual(bassinsClip(x.action, x.version, x.de), bassinsCalcules(x.action, x.version, x.de), `${x.action} ${x.version} : même bassin au début`);
  }
});

test('un instant absent de la table est calculé en direct, et compté', () => {
  const t = 0.123456;
  assert.ok(!(cleBassins('double-jambe', 'reussie', t) in BASSINS_CUITS));
  const [b, n] = compter(() => bassinsClip('double-jambe', 'reussie', t));
  assert.equal(n, 1);
  assert.deepEqual(b, bassinsCalcules('double-jambe', 'reussie', t));
});

test('les pré-actions réussies (tirade, tête claquée) jouent la scène écrite dans la configuration', () => {
  for (const [id, d] of [['snap', 1], ['tirade', 1.4]] as const) {
    const e = tapisNeuf(), h = () => 0, S = C.preparer[id].scene;
    e.l[0].pos = { x: -d / 2, z: 0 }; e.l[1].pos = { x: d / 2, z: 0 };
    avancer(e, PAS, [{ ...RIEN, geste: id }, RIEN], h);
    for (let t = 0; t < 5 && e.phase !== 'scene'; t += PAS) avancer(e, PAS, [RIEN, RIEN], h);
    assert.equal(e.phase, 'scene', id);
    assert.equal(e.scene!.action, S.action, id); assert.equal(e.scene!.de, S.deS, id); assert.equal(e.scene!.jusqua, S.jusquaS, id);
    assert.equal(e.scene!.meneur, 0);
  }
});
