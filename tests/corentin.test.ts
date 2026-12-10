// La maison de Corentin et le bunker caché (src/moteur/corentin.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SERIE_CLASSIQUE, REGLES } from '../src/moteur/config';
import { anecdote, anecdoteSuivante, bunkerACacher, bunkerOuvert, indiceBunker, lireCorentin, recevoirBunker, recompenseBunkerDue } from '../src/moteur/corentin';
import { batimentProche, bordDe, collisionner, decorDuLieu, ouvreFenetre, themeFenetre } from '../src/moteur/monde';
import { atteignables } from './outils-monde';
import { dansSommet, distanceRivage } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

const C = REGLES.corentin, FIN = REGLES.histoire.nbEtapes;

test('maison : Corentin raconte ses anecdotes dans l’ordre, une par demande, puis recommence', () => {
  let e = lireCorentin(undefined);
  const vues: string[] = [];
  for (let i = 0; i < C.anecdotes.length; i++) { const a = anecdote(e); assert.equal(a.rang, i + 1); assert.equal(a.total, C.anecdotes.length); vues.push(a.texte); e = anecdoteSuivante(e); }
  assert.deepEqual(vues, [...C.anecdotes]);
  assert.equal(anecdote(e).texte, C.anecdotes[0], 'après la dernière, il recommence');
  assert.equal(anecdote(undefined).rang, 1);
});

test('maison : les anecdotes existent, sont courtes, et aucune n’est en double', () => {
  assert.ok(C.anecdotes.length >= 3);
  assert.equal(new Set(C.anecdotes).size, C.anecdotes.length);
  for (const a of [C.accueil, ...C.anecdotes]) assert.ok(a.length > 20 && a.length <= 190, a);
});

test('bunker : fermé tant que le mode histoire n’est pas fini ; on ne voit alors que le rocher', () => {
  assert.equal(bunkerOuvert(0), false);
  assert.equal(bunkerOuvert(FIN - 1), false);
  assert.deepEqual(bunkerACacher(FIN - 1), [C.bunker.entree]);
  assert.equal(recompenseBunkerDue(undefined, FIN - 1), false);
  assert.equal(recevoirBunker(undefined, FIN - 1), null);
});

test('bunker : histoire finie, le rocher laisse place à l’entrée, et les récompenses ne se reçoivent qu’une fois', () => {
  assert.equal(bunkerOuvert(FIN), true);
  assert.deepEqual(bunkerACacher(FIN), [C.bunker.rocher]);
  assert.equal(recompenseBunkerDue(undefined, FIN), true);
  const e = recevoirBunker({ anecdotes: 2, bunker: false }, FIN);
  assert.deepEqual(e, { anecdotes: 2, bunker: true }, 'les anecdotes déjà entendues sont gardées');
  assert.equal(recompenseBunkerDue(e!, FIN), false);
  assert.equal(recevoirBunker(e!, FIN), null);
});

test('bunker : 2 boosters épiques et une carte créateur qui existe', () => {
  assert.equal(C.bunker.boosters, 2);
  assert.equal(C.bunker.typeBooster, 'epique');
  assert.ok(SERIE_CLASSIQUE.some((c) => c.id === C.bunker.carte), C.bunker.carte);
});

test('sauvegarde : une valeur abîmée redonne un état propre', () => {
  assert.deepEqual(lireCorentin({ anecdotes: -3, bunker: 'oui' }), { anecdotes: 0, bunker: false });
  assert.deepEqual(lireCorentin(null), { anecdotes: 0, bunker: false });
});

test('monde : la maison, le rocher et l’entrée sont sur l’île, atteignables, et les salles ont leur personnage', () => {
  const ile = LIEUX.ile, T = ile.terrain!, decor = decorDuLieu(ile);
  for (const id of ['corentin', C.bunker.rocher, C.bunker.entree]) {
    const b = ile.objets.find((o) => o.id === id);
    assert.ok(b, id);
    assert.ok(distanceRivage(T, b.x, b.z) > 1.5 && !dansSommet(T, b.x, b.z, 1), `${id} : mal placé`);
    const p = collisionner(b.porte, ile.objets.filter((o) => o.id !== (id === C.bunker.rocher ? C.bunker.entree : C.bunker.rocher)), bordDe(ile), decor);
    assert.ok(Math.hypot(p.x - b.porte.x, p.z - b.porte.z) < 1e-6, `${id} : porte bouchée`);
  }
  // Le rocher et l'entrée sont au même endroit : l'un remplace l'autre.
  const r = ile.objets.find((o) => o.id === C.bunker.rocher)!, e = ile.objets.find((o) => o.id === C.bunker.entree)!;
  assert.deepEqual([r.x, r.z], [e.x, e.z]);
  assert.equal(e.interieur, 'bunker');
  assert.ok(LIEUX.corentin.objets.some((o) => o.id === C.perso));
  assert.ok(LIEUX.bunker.objets.some((o) => o.id === C.bunker.coco));
  assert.deepEqual(LIEUX.bunker.dehors, { lieu: 'ile', objet: C.bunker.entree });
});

test('bunker fermé (Corentin, 10/12/2026) : avant la fin de l’histoire, on voit le bunker, on se place devant, sa fenêtre dit qu’il est fermé', () => {
  const ile = LIEUX.ile, ferme = ile.objets.find((o) => o.id === C.bunker.rocher)!, ouvert = ile.objets.find((o) => o.id === C.bunker.entree)!;
  // Avant : seul le bunker fermé est là. Ce n'est plus un simple rocher : il porte son nom, et il ne s'ouvre pas.
  assert.deepEqual(bunkerACacher(FIN - 1), [ouvert.id]);
  assert.equal(ferme.nom, C.bunker.nomFerme);
  assert.match(ferme.nom, /Bunker/);
  assert.equal(ferme.interieur, undefined, 'fermé : on n’entre pas');
  assert.equal(ouvreFenetre(ferme), true, 'devant lui, une fenêtre s’ouvre');
  assert.equal(themeFenetre(ferme)?.matiere, 'bois');
  assert.match(C.bunker.indice, /fermée?\b/, 'sa fenêtre dit qu’il est fermé');
  assert.ok(C.bunker.indice.includes('cocotier') && C.bunker.indice.length <= 190, 'un indice court, qui garde le rocher et son cocotier');
  assert.equal(ferme.dialogue?.texte, C.bunker.indice);
  // On se place devant sa porte : c'est bien lui qui répond.
  assert.equal(batimentProche(ferme.porte, ile.objets.filter((o) => o.id !== ouvert.id))?.id, ferme.id);
  // Après : le bunker ouvert le remplace, au même endroit, même porte ; on entre.
  assert.deepEqual(bunkerACacher(FIN), [ferme.id]);
  assert.deepEqual([ouvert.x, ouvert.z, ouvert.l, ouvert.porte], [ferme.x, ferme.z, ferme.l, ferme.porte]);
  assert.equal(ouvert.interieur, 'bunker');
  assert.equal(ouvreFenetre(ouvert), false, 'ouvert : la bulle « Entrer », sans fenêtre');
});

test('bunker : sa porte reste atteignable à pied depuis le départ de l’île, fermé comme ouvert, malgré le Morne de l’est agrandi', () => {
  const ile = LIEUX.ile, T = ile.terrain!, morne = T.reliefs.find((b) => b.nom === 'Morne de l\'est')!;
  assert.ok(morne.rx >= 14 && morne.rz >= 11.5, 'le Morne de l’est a bien été agrandi');
  for (const [present, cache] of [[C.bunker.rocher, C.bunker.entree], [C.bunker.entree, C.bunker.rocher]]) {
    const b = ile.objets.find((o) => o.id === present)!;
    // Ni dans le cœur du sommet, ni dans un obstacle (maison, personnage, arbre, balise), ni dans l'eau.
    assert.equal(dansSommet(T, b.porte.x, b.porte.z, 1), false, `${present} : porte dans le Morne`);
    assert.ok(distanceRivage(T, b.porte.x, b.porte.z) > 2, `${present} : porte au bord de l’eau`);
    const p = collisionner(b.porte, ile.objets.filter((o) => o.id !== cache), bordDe(ile), decorDuLieu(ile));
    assert.ok(Math.hypot(p.x - b.porte.x, p.z - b.porte.z) < 1e-6, `${present} : porte bouchée`);
    // Un vrai trajet à pied existe depuis le départ de l'île (au sud de la place du village).
    assert.equal(atteignables(ile, ile.depart, [cache])(b.porte, 0.6), true, `${present} : on n’arrive pas devant sa porte à pied`);
  }
});

test('bunker : le mot de fin d’histoire, glissé par le messager de la place tant que les récompenses attendent', () => {
  const M = C.bunker.messager;
  assert.ok(LIEUX.ile.objets.some((o) => o.id === M && o.dialogue), 'le messager est un personnage de l’Île principale');
  assert.equal(indiceBunker(undefined, FIN - 1, M), null, 'pas avant la fin de l’histoire');
  assert.equal(indiceBunker(undefined, FIN, M), C.bunker.texteMessager);
  assert.equal(indiceBunker(undefined, FIN, 'jarvis'), null, 'lui seul');
  assert.equal(indiceBunker({ anecdotes: 0, bunker: true }, FIN, M), null, 'plus après les récompenses');
  assert.ok(C.bunker.motFin.includes('cocotier') && C.bunker.texteMessager.includes('Morne de l’est'));
});
