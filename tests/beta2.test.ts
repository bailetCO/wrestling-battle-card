// Lancement de la bêta 2.0 (Corentin, 13/12/2026) : un joueur existant repart du début du monde et de l'histoire,
// sans perdre aucune carte ni rien de ce qu'il a gagné ; l'ancienne avancée est rangée, pas effacée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPS_MONDE_BETA2, depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

// Une sauvegarde d'avant la bêta 2.0 (repère « beta2 » absent), avec de l'avancée dans le monde.
function ancienne(): Record<string, unknown> {
  const c = nouvelleCollection() as unknown as Record<string, unknown>;
  c.coach = 'Testeur';
  c.scenesVues = ['histoire15', 'histoire33', 'classique3'];
  c.dollars = 1234; c.medailles = 56; c.victoires = 40;
  c.club = Object.keys(c.exemplaires as object).slice(0, 2);
  c.histoire = { etape: 12, nations: [], passees: [] };
  c.traces = { mission: 9, pas: 1, converti: false, sansPrime: false, repere: 0, faits: ['toucher:sac'] };
  c.ponts = { gardiens: { 'pont-1': 3 } };
  c.position = { lieu: 'newyork', x: 1, z: 2 };
  c.hall = { vu: true, tampons: { sbh: '2026-12-10' } };
  c.rencontres = ['quentin', 'darius'];
  c.champDuFutur = { garde: true }; // ajouté par une version plus récente
  return JSON.parse(JSON.stringify(c));
}

test('bêta 2.0 : aucune carte, pièce ni médaille perdue', () => {
  const brut = ancienne();
  const c = depuisSauvegarde(brut);
  assert.deepEqual(c.exemplaires, brut.exemplaires);
  assert.equal(c.dollars, 1234);
  assert.equal(c.medailles, 56);
  assert.deepEqual(c.club, brut.club);
  assert.equal(c.histoire.etape, 12, 'les Leçons restent réussies');
  assert.deepEqual((c as unknown as Record<string, unknown>).champDuFutur, { garde: true }, 'garderInconnus');
});

test('bêta 2.0 : le monde et l’histoire repartent du début, l’ancienne avancée est rangée', () => {
  const c = depuisSauvegarde(ancienne());
  assert.equal(c.traces?.mission, 0);
  assert.equal(c.traces?.converti, true, 'une mission déjà faite ne redonne pas sa prime');
  assert.equal(c.ponts, undefined);
  assert.equal(c.position, undefined);
  assert.equal(c.hall, undefined);
  assert.equal(c.rencontres, undefined);
  const t = c.avantBeta2 as Record<string, { mission?: number }>;
  assert.equal(t.traces.mission, 9);
  assert.deepEqual(t.ponts, { gardiens: { 'pont-1': 3 } });
  assert.deepEqual(t.position, { lieu: 'newyork', x: 1, z: 2 });
  assert.ok(typeof t.jour === 'string');
  assert.ok(c.scenesVues.includes('beta2'));
  assert.ok(!c.scenesVues.includes('beta2-annonce'), 'le message attend le joueur');
  for (const k of CHAMPS_MONDE_BETA2) if (k !== 'traces') assert.equal((c as unknown as Record<string, unknown>)[k], undefined, k);
});

test('bêta 2.0 : la remise au début ne se fait qu’une fois', () => {
  const c = depuisSauvegarde(ancienne());
  c.traces = { ...c.traces!, mission: 3 };
  c.scenesVues.unshift('beta2-annonce');
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(relue.traces?.mission, 3);
  assert.equal((relue.avantBeta2 as Record<string, { mission: number }>).traces.mission, 9, 'le tiroir est gardé');
  assert.ok(relue.scenesVues.includes('beta2-annonce'));
});

test('bêta 2.0 : un nouveau joueur commence au début, sans message', () => {
  const c = depuisSauvegarde(JSON.parse(JSON.stringify({ ...nouvelleCollection(), coach: 'Neuf' })));
  assert.equal(c.traces?.mission, 0);
  assert.equal(c.avantBeta2, undefined);
  assert.ok(c.scenesVues.includes('beta2') && c.scenesVues.includes('beta2-annonce'));
});
