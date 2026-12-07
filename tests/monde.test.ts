// Monde ouvert, étape 1 (socle) : déplacement du personnage au doigt, sans affichage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancer, ecartAngle, intention, nouveauPersonnage, placeCamera, rapprocher, resterSurIle } from '../src/moteur/monde';

const R = REGLES.monde;
const proche = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('un simple appui (glissement trop court) ne fait pas bouger', () => {
  assert.equal(intention(R.glisserMin - 1, 0).vitesse, 0);
  const p = avancer(nouveauPersonnage(), 3, 2, 0.05);
  assert.deepEqual([p.x, p.z, p.vitesse], [0, 0, 0]);
});

test('petit glissement = marche, grand glissement = course, jamais plus vite que la course', () => {
  proche(intention(R.glisserMin, 0).vitesse, R.vitesseMarche);
  proche(intention(R.glisserCourse, 0).vitesse, R.vitesseCourse);
  proche(intention(R.glisserCourse * 5, 0).vitesse, R.vitesseCourse);
  const milieu = intention((R.glisserMin + R.glisserCourse) / 2, 0).vitesse;
  assert.ok(milieu > R.vitesseMarche && milieu < R.vitesseCourse);
});

test('glisser vers le haut de l\'écran fait aller vers le nord (z diminue), vers la droite vers l\'est', () => {
  const haut = avancer(nouveauPersonnage(), 0, -100, 0.1);
  assert.ok(haut.z < 0);
  proche(haut.x, 0);
  proche(haut.z, -R.vitesseCourse * 0.1);
  const droite = avancer(nouveauPersonnage(), 100, 0, 0.1);
  assert.ok(droite.x > 0);
});

test('lâcher le doigt arrête le personnage', () => {
  const p = avancer(avancer(nouveauPersonnage(), 100, 0, 0.1), 0, 0, 0.1);
  assert.equal(p.vitesse, 0);
  proche(p.x, R.vitesseCourse * 0.1);
});

test('le personnage reste sur l\'île, à la marge du bord de l\'eau', () => {
  let p = nouveauPersonnage();
  for (let i = 0; i < 400; i++) p = avancer(p, 100, 0, R.pasMax);
  proche(Math.hypot(p.x, p.z), R.rayonIle - R.margeBord, 1e-6);
  assert.deepEqual(resterSurIle({ x: 1, z: 2 }), { x: 1, z: 2 });
});

test('un temps d\'image très long (téléphone qui rame) est coupé à pasMax', () => {
  const p = avancer(nouveauPersonnage(), 100, 0, 5);
  proche(p.x, R.vitesseCourse * R.pasMax);
  assert.equal(avancer(nouveauPersonnage(), 100, 0, -1).x, 0);
});

test('le personnage se tourne vers où il va, sans dépasser rotationMax par seconde', () => {
  // Départ face au sud (angle 0), on part vers le nord : demi-tour de π.
  const p = avancer(nouveauPersonnage(), 0, -100, 0.05);
  proche(Math.abs(p.angle), R.rotationMax * 0.05);
  let q = nouveauPersonnage();
  for (let i = 0; i < 20; i++) q = avancer(q, 100, 0, 0.05); // vers l'est
  proche(q.angle, Math.PI / 2);
  proche(ecartAngle(3, -3), 2 * Math.PI - 6);
});

test('caméra : derrière et au-dessus du personnage, elle le rattrape en douceur sans le dépasser', () => {
  assert.deepEqual(placeCamera({ x: 2, z: 3 }), { x: 2, y: R.camera.hauteur, z: 3 + R.camera.recul });
  const v = rapprocher(0, 10, 0.05);
  assert.ok(v > 0 && v < 10);
  assert.ok(rapprocher(0, 10, 10) <= 10);
  assert.equal(rapprocher(4, 4, 0.05), 4);
});

// ---------- Étape 2 : l'Île principale ----------
import { avancerSurIle, batimentProche, collisionner, type Batiment } from '../src/moteur/monde';
import { BATIMENTS, DEPART } from '../src/monde/ile-principale';

const bloc: Batiment = { id: 'b', nom: 'Bloc', ecran: '#x', x: 0, z: 0, l: 4, p: 2, h: 3, porte: { x: 0, z: 2.1 } };
const rond: Batiment = { id: 'r', nom: 'Rond', ecran: '#y', x: 10, z: 0, l: 4, p: 4, h: 3, rond: true, porte: { x: 10, z: 3 } };

test('le personnage ne traverse pas une maison : il est repoussé par le mur le plus proche', () => {
  const p = collisionner({ x: 0.2, z: 0.9 }, [bloc]); // tout près du mur sud
  proche(p.x, 0.2);
  proche(p.z, 1 + R.rayonPerso);
  const q = collisionner({ x: 1.9, z: 0 }, [bloc]); // tout près du mur est
  proche(q.x, 2 + R.rayonPerso);
  assert.deepEqual(collisionner({ x: 5, z: 5 }, [bloc]), { x: 5, z: 5 }); // loin : rien ne change
});

test('une maison ronde (kiosque) repousse aussi le personnage', () => {
  const p = collisionner({ x: 11, z: 0 }, [rond]);
  proche(Math.hypot(p.x - 10, p.z), 2 + R.rayonPerso, 1e-9);
});

test('en marchant droit vers une maison, on s\'arrête contre le mur sans entrer', () => {
  let p = { ...nouveauPersonnage(), x: 0, z: 6 };
  for (let i = 0; i < 60; i++) p = avancerSurIle(p, 0, -100, 0.05, [bloc]);
  proche(p.z, 1 + R.rayonPerso, 1e-6);
});

test('la bulle « Entrer » : seulement près d\'une porte, et la porte la plus proche gagne', () => {
  assert.equal(batimentProche({ x: 0, z: 2.5 }, [bloc, rond])?.id, 'b');
  assert.equal(batimentProche({ x: 0, z: 2.1 + R.distancePorte + 0.1 }, [bloc]), null);
  const deux = [bloc, { ...bloc, id: 'c', porte: { x: 1, z: 2.1 } }];
  assert.equal(batimentProche({ x: 0.9, z: 2.1 }, deux)?.id, 'c');
});

test('Île principale : chaque maison est sur l\'île, a un nom, et sa porte est atteignable', () => {
  const ids = new Set<string>();
  for (const b of BATIMENTS) {
    assert.ok(!ids.has(b.id), `id en double : ${b.id}`); ids.add(b.id);
    assert.ok(b.nom.length > 0);
    assert.ok(Math.hypot(b.x, b.z) + Math.max(b.l, b.p) / 2 < R.rayonIle, `${b.id} déborde de l'île`);
    const porte = collisionner(b.porte, BATIMENTS);
    proche(porte.x, b.porte.x, 1e-9); // la porte n'est dans aucune maison
    proche(porte.z, b.porte.z, 1e-9);
    assert.equal(batimentProche(b.porte, BATIMENTS)?.id, b.id, `la porte de ${b.id} ouvre ${b.id}`);
  }
});

test('Île principale : chaque maison ouvre un écran qui existe déjà dans le jeu', () => {
  const ECRANS = ['#club', '#profil', '#quetes', '#recompenses', '#boutique', '#collection', '#fusion', '#pass'];
  for (const b of BATIMENTS) if (b.ecran) assert.ok(ECRANS.includes(b.ecran), `${b.id} → ${b.ecran}`);
  assert.equal(BATIMENTS.filter((b) => b.ecran).length, ECRANS.length);
});

test('Île principale : le départ est libre et ne touche aucune porte', () => {
  assert.deepEqual(collisionner(DEPART, BATIMENTS), DEPART);
  assert.equal(batimentProche(DEPART, BATIMENTS), null);
});
