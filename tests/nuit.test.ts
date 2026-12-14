// La nuit de lune du monde ouvert (audit premium 1A) : clair de lune, lampes devant les portes, chemin de lune (src/moteur/nuit.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { aDesLampes, forceDome, forceLune, forceNuit, lumieresDe, refletLune } from '../src/moteur/nuit';
import { LIEUX } from '../src/monde/lieux';
import type { Batiment } from '../src/moteur/monde';

const N = REGLES.monde.ciel.nuit;
const maison = (o: Partial<Batiment> = {}): Batiment => ({ id: 'maison', nom: 'Maison', ecran: null, x: 0, z: 0, l: 10, p: 6, h: 4, porte: { x: 0, z: 4 }, interieur: 'club', ...o });

test('nuit : la part de nuit vaut 0 en plein jour et 1 dans le noir, et monte quand la lumière baisse', () => {
  assert.equal(forceNuit(1), 0);
  assert.equal(forceNuit(N.allumage), 0, 'les lampes s’allument quand la lumière passe sous le seuil');
  assert.equal(forceNuit(0), 1);
  assert.ok(forceNuit(0.1) > forceNuit(0.3) && forceNuit(0.3) > forceNuit(0.45));
});

test('nuit : le jour ne change pas (lumière du ciel 1,1 en plein jour), la nuit reste éclairée', () => {
  assert.ok(Math.abs(forceDome(1, 0) - 1.1) < 1e-9, 'plein jour : comme avant');
  assert.ok(Math.abs(forceDome(1, 1) - (1.1 + REGLES.monde.ciel.heureDoree.dome)) < 1e-9, 'soleil doré : plus de lumière chaude du ciel (audit 1C)');
  assert.ok(forceDome(1, 1) > forceDome(1, 0), 'l’heure dorée n’est pas plus sombre que le jour');
  assert.equal(forceDome(0, 0), N.dome.force);
  assert.ok(forceDome(0, 0) >= 0.9, 'la nuit n’est plus presque noire');
});

test('nuit : le clair de lune suit la lune et ne dépasse pas sa force maximale', () => {
  assert.equal(forceLune(0), 0, 'lune couchée : pas de clair de lune');
  assert.ok(Math.abs(forceLune(REGLES.monde.ciel.lune) - N.lune.force) < 1e-9, 'pleine lune haute : sa force');
  assert.equal(forceLune(10), N.lune.force);
  assert.ok(forceLune(REGLES.monde.ciel.lune / 2) < forceLune(REGLES.monde.ciel.lune));
});

test('nuit : deux lampes et une flaque devant la porte d’un bâtiment où l’on entre', () => {
  const { lampes, flaques } = lumieresDe([maison()]);
  assert.equal(lampes.length, 2);
  assert.equal(flaques.length, 1);
  // La porte est au sud (z = 4) : la façade est à z = 3, les lampes un peu devant, de part et d'autre de la porte.
  for (const l of lampes) assert.ok(Math.abs(l.z - (3 + N.lampes.avance)) < 1e-9);
  assert.deepEqual(lampes.map((l) => l.x).sort((a, b) => a - b), [-N.lampes.ecart, N.lampes.ecart]);
  assert.ok(Math.abs(flaques[0].z - (3 + N.lampes.devant)) < 1e-9 && flaques[0].x === 0);
  // La flaque est posée au-dessus des chemins pavés (4,5 cm) et des tapis (5 cm) qui mènent aux portes (audit vague 4, n° 5).
  assert.ok(N.lampes.dessus > 0.06 && N.lampes.dessus < 0.15 && N.lampes.force >= 0.7);
});

test('nuit : les lampes suivent la façade de la porte (porte à l’est, bâtiment rond)', () => {
  const est = lumieresDe([maison({ porte: { x: 6, z: 0.5 } })]);
  for (const l of est.lampes) assert.ok(Math.abs(l.x - (5 + N.lampes.avance)) < 1e-9);
  assert.ok(Math.abs(Math.abs(est.lampes[0].z - est.lampes[1].z) - 2 * N.lampes.ecart) < 1e-9);
  const rond = lumieresDe([maison({ rond: true, l: 8, p: 8, porte: { x: 0, z: -5 } })]);
  assert.ok(Math.abs(rond.flaques[0].z - (-4 - N.lampes.devant)) < 1e-9, 'le rond : devant son bord, côté porte');
});

test('nuit : pas de lampe pour un personnage, un pont, un objet plat ni une trappe', () => {
  assert.equal(aDesLampes(maison()), true);
  assert.equal(aDesLampes(maison({ interieur: undefined })), false, 'sans porte vers une salle');
  assert.equal(aDesLampes(maison({ dialogue: { qui: 'Toto', texte: 'Salut' } })), false, 'un personnage');
  assert.equal(aDesLampes(maison({ vers: { lieu: 'sociale', objet: 'pont' } })), false, 'un pont');
  assert.equal(aDesLampes(maison({ plat: true })), false, 'un objet plat');
  for (const id of N.lampes.sans) assert.equal(aDesLampes(maison({ interieur: id })), false, `pas de lampe : ${id}`);
  assert.deepEqual(lumieresDe([maison({ interieur: undefined }), maison({ plat: true })]), { lampes: [], flaques: [] });
});

test('nuit : les maisons de l’île principale ont leurs lampes', () => {
  const ile = LIEUX.ile;
  const avecPorte = ile.objets.filter(aDesLampes);
  assert.ok(avecPorte.length >= 3, `maisons éclairées : ${avecPorte.length}`);
  const { lampes, flaques } = lumieresDe(ile.objets);
  assert.equal(lampes.length, 2 * avecPorte.length);
  assert.equal(flaques.length, avecPorte.length);
});

test('nuit : le chemin de lune part vers la lune et s’éteint le jour', () => {
  const r = refletLune(10, 20, Math.PI, 1, 1); // lune au nord (z négatif)
  const milieu = N.reflet.debut + N.reflet.longueur / 2;
  assert.ok(Math.abs(r.x - 10) < 1e-9 && Math.abs(r.z - (20 - milieu)) < 1e-9);
  assert.equal(r.angle, Math.PI);
  assert.equal(r.longueur, N.reflet.longueur);
  assert.equal(r.eclat, N.reflet.force);
  assert.equal(refletLune(0, 0, 0, 0, 1).eclat, 0, 'le jour : pas de reflet');
  assert.equal(refletLune(0, 0, 0, 1, 0).eclat, 0, 'sans lune : pas de reflet');
});
