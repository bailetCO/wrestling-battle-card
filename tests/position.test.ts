// La sauvegarde de la position dans le monde ouvert (src/moteur/position.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, gardiensDuPont, lirePosition, positionANoter, positionNotee, reprise, origineApres, sortieVers } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { chargerDepuis, nouvelleCollection } from '../src/page/collection';

const P = REGLES.monde.position;
const connu = (l: string) => !!LIEUX[l];
const ouvert = (...ponts: string[]) => Object.fromEntries(ponts.map((p) => [p, gardiensDuPont(p).length]));

test('Position, réglages : le point sûr est un quai qui existe sur un lieu toujours ouvert', () => {
  const lieu = LIEUX[P.repli.lieu];
  assert.ok(lieu && lieu.objets.some((o) => o.id === P.repli.quai));
  const escale = REGLES.voyage.escales.find((e) => e.lieu === P.repli.lieu)!;
  assert.ok(escale && !escale.pont && !escale.bateau);
});

test('Position : rien de noté, le joueur part du départ habituel', () => {
  assert.equal(reprise(undefined, {}, false, connu), null);
});

test('Position : le joueur réapparaît au même endroit', () => {
  assert.deepEqual(reprise({ lieu: 'ile', x: 4.2, z: -7 }, {}, false, connu), { lieu: 'ile', x: 4.2, z: -7 });
  assert.deepEqual(reprise({ lieu: 'montagne', x: 1, z: 2 }, ouvert('pont-montagne'), false, connu), { lieu: 'montagne', x: 1, z: 2 });
});

test('Position : sur un pont, il réapparaît là où il était (devant le fantôme suivant)', () => {
  assert.deepEqual(reprise({ lieu: 'pont-competition', x: 0, z: 3 }, { 'pont-competition': 1 }, false, connu), { lieu: 'pont-competition', x: 0, z: 3 });
});

test('Position : île d’événement sans bateau, île au pont fermé, lieu inconnu → le quai de l’Île principale', () => {
  const repli = { lieu: P.repli.lieu, quai: P.repli.quai };
  assert.deepEqual(reprise({ lieu: 'evenement', x: 1, z: 1 }, {}, false, connu), repli);
  assert.deepEqual(reprise({ lieu: 'evenement', x: 1, z: 1 }, {}, true, connu), { lieu: 'evenement', x: 1, z: 1 });
  assert.deepEqual(reprise({ lieu: 'sable', x: 1, z: 1 }, {}, false, connu), repli);
  assert.deepEqual(reprise({ lieu: 'ile-du-futur', x: 1, z: 1 }, {}, false, connu), repli);
});

test('Position : on ne note que si le lieu change ou si le joueur s’est assez éloigné', () => {
  const a = { lieu: 'ile', x: 0, z: 0 };
  assert.equal(positionANoter(undefined, a), true);
  assert.equal(positionANoter(a, { lieu: 'ile', x: P.distanceMin / 2, z: 0 }), false);
  assert.equal(positionANoter(a, { lieu: 'ile', x: P.distanceMin, z: 0 }), true);
  assert.equal(positionANoter(a, { lieu: 'sable', x: 0, z: 0 }), true);
  assert.deepEqual(positionNotee({ lieu: 'ile', x: 1.23456, z: -2.98765 }), { lieu: 'ile', x: 1.2, z: -3 });
});

test('Position, lecture : une sauvegarde abîmée ne donne rien', () => {
  assert.equal(lirePosition(null), undefined);
  assert.equal(lirePosition({ lieu: 'ile', x: 'a', z: 0 }), undefined);
  assert.equal(lirePosition({ lieu: 'ile', x: NaN, z: 0 }), undefined);
  assert.equal(lirePosition({ lieu: 'ile', x: P.borne + 1, z: 0 }), undefined);
  assert.equal(lirePosition({ lieu: '', x: 0, z: 0 }), undefined);
  assert.deepEqual(lirePosition({ lieu: 'ile', x: 1.26, z: 2 }), { lieu: 'ile', x: 1.3, z: 2 });
});

test('Position : elle est gardée dans la sauvegarde du joueur', () => {
  const c = nouvelleCollection();
  c.position = { lieu: 'ile', x: 3, z: -4 };
  const relue = chargerDepuis(JSON.stringify(c), () => {});
  assert.deepEqual(relue.position, { lieu: 'ile', x: 3, z: -4 });
});

test('Grande carte : entré dans une salle depuis New York, le joueur ressort à New York, devant le même bâtiment', () => {
  const aLElement = (l: string, o: string) => l === 'newyork' && o === 'club';
  assert.deepEqual(sortieVers({ lieu: 'ile', objet: 'club' }, 'newyork', aLElement), { lieu: 'newyork', objet: 'club' });
  assert.deepEqual(sortieVers({ lieu: 'ile', objet: 'club' }, null, aLElement), { lieu: 'ile', objet: 'club' }, 'entré depuis l’archipel : sortie habituelle');
  assert.deepEqual(sortieVers({ lieu: 'ile', objet: 'phare' }, 'newyork', aLElement), { lieu: 'ile', objet: 'phare' }, 'un élément que la ville n’a pas');
});

test('Grande carte : la ville devient la carte d’origine, une salle ou un pont la gardent, une île l’efface', () => {
  assert.equal(origineApres(null, { id: 'newyork', ville: {} }), 'newyork');
  assert.equal(origineApres('newyork', { id: 'club-salle', dehors: { lieu: 'ile', objet: 'club' } }), 'newyork');
  assert.equal(origineApres('newyork', { id: 'pont-nations', decor: 'pont' }), 'newyork');
  assert.equal(origineApres('newyork', { id: 'ile', decor: 'ile' }), null);
});

test('Grande carte : la carte d’origine est sauvegardée avec la position, et une carte inconnue ramène au point sûr', () => {
  const p = lirePosition({ lieu: 'club-salle', x: 1, z: 2, depuis: 'newyork' });
  assert.deepEqual(p, { lieu: 'club-salle', x: 1, z: 2, depuis: 'newyork' });
  assert.deepEqual(positionNotee(p!), p);
  assert.equal(positionANoter({ lieu: 'club-salle', x: 1, z: 2 }, p!), true, 'la carte d’origine a changé : on note');
  assert.deepEqual(reprise(p, undefined, false, () => true), p);
  assert.deepEqual(reprise(p, undefined, false, (l) => l !== 'newyork'), { lieu: P.repli.lieu, quai: P.repli.quai });
});
