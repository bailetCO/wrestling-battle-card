// Les tenues du personnage du joueur dans le monde ouvert (src/moteur/tenues.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, debloquerTenues, imageJoueur, lireTenues, porterTenue, tenuePortee, tenuesAnnoncees, tenuesVides } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const T = REGLES.tenues;
const victoire = (lieu: string | null = null) => ({ gagne: true, tutoriel: false, lieu });

test('tenues : au départ, seule la tenue d’aventure, et c’est elle qui est portée', () => {
  assert.deepEqual(tenuesVides(), { debloquees: ['aventure'], portee: 'aventure', aAnnoncer: [] });
  assert.equal(tenuePortee(undefined), 'aventure');
  assert.deepEqual([...T.liste], ['aventure', 'sport', 'beach']);
});

test('tenues : la tenue de sport se gagne à la première victoire après le tutoriel, tout combat compte', () => {
  assert.deepEqual(debloquerTenues(undefined, { gagne: false, tutoriel: false }).nouvelles, [], 'une défaite ne donne rien');
  assert.deepEqual(debloquerTenues(undefined, { gagne: true, tutoriel: true }).nouvelles, [], 'le tutoriel ne compte pas');
  const r = debloquerTenues(undefined, victoire());
  assert.deepEqual(r.nouvelles, ['sport']);
  assert.deepEqual(r.etat, { debloquees: ['aventure', 'sport'], portee: 'aventure', aAnnoncer: ['sport'] });
  assert.deepEqual(debloquerTenues(r.etat, victoire('club')).nouvelles, [], 'une seule fois');
});

test('tenues : la tenue Beach se gagne à la première victoire sur l’Île du Sable ou sur son pont', () => {
  assert.deepEqual([...T.beach.lieux], ['sable', 'pont-sable']);
  assert.ok(LIEUX.sable, 'l’Île du Sable existe');
  const sport = debloquerTenues(undefined, victoire('lutteurs')).etat;
  assert.deepEqual(debloquerTenues(sport, victoire('pont-sable')).nouvelles, ['beach'], 'les gardiens du pont du Sable comptent');
  assert.deepEqual(debloquerTenues(sport, victoire('pont-montagne')).nouvelles, [], 'pas les autres ponts');
  assert.deepEqual(debloquerTenues(sport, { gagne: false, tutoriel: false, lieu: 'sable' }).nouvelles, []);
  const r = debloquerTenues(sport, victoire('sable'));
  assert.deepEqual(r.nouvelles, ['beach']);
  assert.deepEqual(r.etat.debloquees, ['aventure', 'sport', 'beach']);
  assert.deepEqual(debloquerTenues(undefined, victoire('sable')).nouvelles, ['sport', 'beach'], 'les deux d’un coup si c’est la toute première victoire');
});

test('tenues : on ne met qu’une tenue gagnée ; l’annonce ne se fait qu’une fois', () => {
  assert.equal(porterTenue(undefined, 'sport').mise, false);
  const e = debloquerTenues(undefined, victoire()).etat;
  const r = porterTenue(e, 'sport');
  assert.equal(r.mise, true);
  assert.equal(tenuePortee(r.etat), 'sport');
  assert.equal(porterTenue(r.etat, 'beach').mise, false);
  assert.equal(porterTenue(r.etat, 'aventure').etat.portee, 'aventure');
  assert.deepEqual(tenuesAnnoncees(e).aAnnoncer, []);
  assert.deepEqual(tenuesAnnoncees(e).debloquees, e.debloquees);
});

test('tenues : l’image du buste suit le personnage et la tenue', () => {
  assert.equal(imageJoueur('lutteuse', 'aventure'), 'ui/joueur-lutteuse.webp');
  assert.equal(imageJoueur('lutteur', 'beach'), 'ui/joueur-lutteur-beach.webp');
});

test('tenues : le casier « Mes tenues » est au Vestiaire, et la sauvegarde ne lit que des valeurs sûres', () => {
  assert.ok(LIEUX.vestiaire.objets.some((o) => o.id === T.casier));
  const c = nouvelleCollection();
  c.tenues = porterTenue(debloquerTenues(undefined, victoire('sable')).etat, 'beach').etat;
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).tenues, c.tenues);
  assert.deepEqual(lireTenues({ debloquees: ['sport', 'cape'], portee: 'beach', aAnnoncer: ['beach', 'sport'] }), { debloquees: ['aventure', 'sport'], portee: 'aventure', aAnnoncer: ['sport'] });
  assert.deepEqual(lireTenues('n’importe quoi'), tenuesVides());
});
