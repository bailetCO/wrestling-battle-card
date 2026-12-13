// Le cadrage des salles fermées (audit premium 2A) : la caméra ne montre plus le vide sous la salle (src/moteur/cadrage-salle.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { cadrageSalle, demiLargeurVue, distanceEcran } from '../src/moteur/cadrage-salle';

const S = REGLES.monde.salle, ASPECT = 390 / 844; // un iPhone en hauteur
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e;

test('cadrage salle : le milieu de l’écran est le point visé ; le bas est plus près, le haut plus loin', () => {
  assert.ok(proche(distanceEcran(0.5), 0));
  const bas = distanceEcran(1), haut = distanceEcran(0);
  assert.ok(bas > 10 && bas < 13, `bas de l’écran : ${bas.toFixed(2)} m devant`);
  assert.ok(haut < -20, `haut de l’écran : ${haut.toFixed(2)} m`);
  for (let e = 0; e < 1; e += 0.1) assert.ok(distanceEcran(e + 0.1) > distanceEcran(e), 'plus bas à l’écran = plus près');
  assert.ok(proche(distanceEcran(0.84, 1.4), distanceEcran(0.84) / 1.4), 'zoomé : tout se rapproche d’autant');
});

test('cadrage salle : au milieu d’une grande salle, la caméra suit le joueur', () => {
  assert.deepEqual(cadrageSalle({ x: 1, z: -2 }, { l: 28, p: 22 }, 1, ASPECT), { x: 1, z: -2 });
});

test('cadrage salle : près de la sortie, la caméra s’arrête et le seuil reste au-dessus de la barre des menus', () => {
  const salle = { l: 28, p: 22 }, seuil = distanceEcran(S.seuilEcran);
  const c = cadrageSalle({ x: 0, z: 10.5 }, salle, 1, ASPECT);
  assert.ok(proche(c.z, salle.p / 2 - seuil), 'le seuil tombe pile à sa place');
  for (let z = -11; z <= 11; z += 0.5) {
    const v = cadrageSalle({ x: 0, z }, salle, 1, ASPECT);
    assert.ok(salle.p / 2 - v.z >= seuil - 1e-9, `joueur en z = ${z} : le seuil ne remonte jamais dans l’écran (pas de vide dessous)`);
    assert.ok(v.z <= z, 'la caméra ne passe jamais devant le joueur');
  }
  // Zoomée (dialogue), elle peut aller plus près de la sortie.
  assert.ok(cadrageSalle({ x: 0, z: 10.5 }, salle, REGLES.monde.camera.zoomDialogue, ASPECT).z > c.z);
});

test('cadrage salle : la vue ne dépasse pas les murs des côtés, une petite salle reste centrée', () => {
  const salle = { l: 28, p: 22 }, demi = demiLargeurVue(1, ASPECT);
  const gauche = cadrageSalle({ x: -13, z: 0 }, salle, 1, ASPECT), droite = cadrageSalle({ x: 13, z: 0 }, salle, 1, ASPECT);
  assert.ok(proche(gauche.x, -(salle.l / 2 + S.cote - demi)) && proche(droite.x, -gauche.x));
  assert.ok(Math.abs(gauche.x) < 13, 'le joueur reste dans l’écran, plus près du bord');
  const large = cadrageSalle({ x: 3, z: 0 }, { l: 10, p: 10 }, 1, 2); // un écran large, une salle étroite
  assert.equal(large.x, 0);
});
