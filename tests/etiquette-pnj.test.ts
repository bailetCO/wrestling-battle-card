// Le cartouche des personnages (Corentin, 14/12/2026) : prénom + rôle, fondu, glissement sous les boutons du haut.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { etiquettePnj, etiquettesSerreesPnj, etiquetteSousBoutons, glisserSousBoutons, largeurPnj, opacitePnj } from '../src/moteur/monde';

test('le rôle vient de la fin du nom, avec une majuscule', () => {
  assert.deepEqual(etiquettePnj('facteur', 'Resul, le facteur'), { nom: 'Resul', role: 'Le facteur' });
  assert.deepEqual(etiquettePnj('boutique-objets', 'Jo · Objets et buffs'), { nom: 'Jo', role: 'Objets et buffs' });
});

test('sinon le rôle vient des réglages (identifiant, ou son début), ou il n’y en a pas', () => {
  assert.deepEqual(etiquettePnj('jarvis', 'JARVIS'), { nom: 'JARVIS', role: REGLES.monde.etiquette.pnj.roles.jarvis });
  assert.equal(etiquettePnj('toto-ile-1', 'Toto').role, REGLES.monde.etiquette.pnj.roles.toto);
  assert.deepEqual(etiquettePnj('club-darius', 'Darius'), { nom: 'Darius', role: null });
});

test('le cartouche se voit de près et s’efface en douceur en s’éloignant', () => {
  const P = REGLES.monde.etiquette.pnj;
  assert.equal(opacitePnj(2), 1);
  assert.equal(opacitePnj(P.distance - P.fondu), 1);
  assert.ok(opacitePnj(P.distance - P.fondu / 2) > 0 && opacitePnj(P.distance - P.fondu / 2) < 1);
  assert.equal(opacitePnj(P.distance + 1), 0);
});

test('la largeur suit le plus long du prénom et du rôle', () => {
  assert.ok(largeurPnj({ nom: 'Jo', role: 'Objets et buffs' }) > largeurPnj({ nom: 'Jo', role: null }));
});

test('sous le bandeau du haut, le cartouche glisse juste en dessous au lieu de disparaître', () => {
  const zone = { haut: 100, bas: 260, droite: 400 }, b = { x: 200, y: 230, w: 90 };
  assert.ok(etiquetteSousBoutons(b, zone));
  const y = glisserSousBoutons(b, zone);
  assert.ok(y !== null && y > 260);
  assert.ok(!etiquetteSousBoutons({ ...b, y: y! - REGLES.monde.etiquette.pnj.hauteur + REGLES.monde.etiquette.hauteur }, zone));
  assert.equal(glisserSousBoutons({ x: 200, y: 400, w: 90 }, zone), 400); // déjà libre : il ne bouge pas
});

test('deux personnages qui se gênent : le plus proche garde son cartouche, l’autre se cache', () => {
  const a = { x: 100, y: 250, w: 120, pnj: true, d: 3 }, b = { x: 140, y: 250, w: 120, pnj: true, d: 8 };
  assert.deepEqual(etiquettesSerreesPnj([b, a]), ['cache', 'libre']);
  const maison = { x: 120, y: 250, w: 120, pnj: false, d: 2 };
  assert.deepEqual(etiquettesSerreesPnj([a, maison]), ['icone', 'icone'], 'avec un bâtiment : la règle du 08/12');
  assert.deepEqual(etiquettesSerreesPnj([a, { ...b, x: 400 }]), ['libre', 'libre']);
});
