import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { arriveePont, destinationPont, etiquettePont, verbePont } from '../src/moteur/destination-pont';
import { LIEUX } from '../src/monde/lieux';

test('Ponts : le nom d’une entrée de pont dit où il mène', () => {
  const ile = LIEUX.ile.objets;
  const de = (id: string) => ile.find((o) => o.id === id)!;
  assert.equal(etiquettePont(de('pont-sable'), LIEUX), 'Pont → Île du Sable');
  assert.equal(etiquettePont(de('pont-montagne'), LIEUX), 'Pont → Île Montagne');
  assert.equal(etiquettePont(de('pont-competition'), LIEUX), 'Pont → Île Compétition');
  assert.equal(etiquettePont(de('pont-sociale'), LIEUX), 'Pont → Île Sociale');
  assert.equal(verbePont(de('pont-sable'), LIEUX), 'Traverser · Pont → Île du Sable');
  assert.ok(REGLES.monde.pontVers.etiquette.includes('{ou}') && REGLES.monde.pontVers.verbe.includes('{pont}'));
});

test('Ponts : une porte, un bateau ou un panneau ne sont pas des entrées de pont', () => {
  const ile = LIEUX.ile.objets;
  assert.equal(destinationPont(ile.find((o) => o.id === 'forge')!, LIEUX), null);
  assert.equal(destinationPont(ile.find((o) => o.id === 'port-bateau')!, LIEUX), null, 'le bateau des événements n’est pas un pont');
  assert.equal(destinationPont({}, LIEUX), null);
  assert.equal(destinationPont({ vers: { lieu: 'inconnu', objet: 'x' } }, LIEUX), null);
});

test('Ponts : tous les ponts de toutes les îles, par les deux bouts, annoncent l’île d’en face', () => {
  const ponts = Object.values(LIEUX).filter((l) => l.decor === 'pont');
  assert.ok(ponts.length >= 5, `${ponts.length} ponts`);
  for (const pont of ponts) {
    // Les entrées de ce pont, sur les îles.
    const entrees = Object.values(LIEUX).filter((l) => l.decor !== 'pont').flatMap((l) => l.objets.filter((o) => o.vers?.lieu === pont.id).map((o) => ({ lieu: l, o })));
    assert.ok(entrees.length >= 1, `${pont.id} : au moins une entrée sur une île`);
    const bouts = pont.objets.filter((x) => x.vers);
    if (bouts.length < 2) { // la Route des Nations : un chemin, son entrée garde son nom, qui dit déjà où elle mène
      for (const { o } of entrees) { assert.equal(etiquettePont(o, LIEUX), null); assert.match(o.nom, /Route des Nations/); }
      continue;
    }
    for (const { lieu, o } of entrees) {
      const ou = destinationPont(o, LIEUX);
      assert.ok(ou, `${lieu.id} / ${o.id} : une destination`);
      assert.notEqual(ou, lieu.nom, `${lieu.id} / ${o.id} : le pont ne ramène pas sur son île de départ`);
      assert.equal(etiquettePont(o, LIEUX), `Pont → ${ou}`);
      // On arrive bien sur le pont par un bout, et l'autre bout mène au lieu annoncé.
      const arrivee = pont.objets.find((x) => x.id === o.vers!.objet);
      assert.ok(arrivee?.vers, `${o.id} : son bout d’arrivée existe sur ${pont.id}`);
      assert.equal(LIEUX[arrivee!.vers!.lieu], lieu, `${o.id} : ce bout ramène sur ${lieu.nom}`);
      assert.equal(LIEUX[bouts.find((x) => x !== arrivee)!.vers!.lieu].nom, ou);
    }
    // Un pont entre deux îles a une entrée à chaque bout, et chacune annonce l'île de l'autre.
    {
      assert.equal(entrees.length, 2, `${pont.id} : une entrée sur chaque île`);
      const [a, b] = entrees;
      assert.equal(destinationPont(a.o, LIEUX), b.lieu.nom, `${pont.id} : depuis ${a.lieu.nom}, on va vers ${b.lieu.nom}`);
      assert.equal(destinationPont(b.o, LIEUX), a.lieu.nom, `${pont.id} : depuis ${b.lieu.nom}, on va vers ${a.lieu.nom}`);
    }
  }
});

test('Ponts : sur un pont, on sait vers où l’on va (le bout opposé au village)', () => {
  assert.equal(arriveePont(LIEUX['pont-sable'], LIEUX), 'Île du Sable');
  assert.equal(arriveePont(LIEUX['pont-montagne'], LIEUX), 'Île Montagne');
  assert.equal(arriveePont(LIEUX['pont-nations'], LIEUX), 'Route des Nations');
});
