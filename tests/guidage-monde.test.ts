// Le guidage dans le décor (audit premium 5C) : colonne dorée sur la destination, traces lumineuses au sol
// (src/moteur/guidage-monde.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { cibleGuidage, eclatColonne, pointGuidage, tracesGuidage } from '../src/moteur/guidage-monde';
import type { Batiment } from '../src/moteur/monde';

const G = REGLES.monde.guidage, T = G.traces;
const maison: Batiment = { id: 'club', nom: 'Club', ecran: null, x: 0, z: -10, l: 10, p: 6, h: 4, porte: { x: 0, z: -6 }, interieur: 'club' };
const darius: Batiment = { id: 'darius', nom: 'Darius', ecran: null, x: 8, z: 4, l: 1, p: 1, h: 2, porte: { x: 8, z: 5.5 }, dialogue: { qui: 'Darius', texte: 'Salut' } };
const toto: Batiment = { id: 'toto', nom: 'Toto', ecran: null, x: -3, z: 2, l: 1, p: 1, h: 2, porte: { x: -3, z: 3.5 }, dialogue: { qui: 'Toto', texte: 'Coucou' } };
const partout = () => true;

test('guidage : « Y aller » d’abord, sinon la destination de la mission principale la plus proche', () => {
  const objets = [maison, darius, toto], joueur = { x: 0, z: 0 };
  assert.equal(cibleGuidage(joueur, objets, 'toto', { club: 'principale' })?.id, 'toto');
  assert.equal(cibleGuidage(joueur, objets, null, { club: 'principale', darius: 'principale' })?.id, 'club', 'la porte du club est plus près');
  assert.equal(cibleGuidage({ x: 8, z: 3 }, objets, null, { club: 'principale', darius: 'principale' })?.id, 'darius');
  assert.equal(cibleGuidage(joueur, objets, null, { toto: 'secondaire', darius: 'rendre' }), null, 'seule la mission principale a sa colonne');
  assert.equal(cibleGuidage(joueur, objets, 'ailleurs', {}), null, 'un « Y aller » vers un autre lieu : rien ici');
});

test('guidage : la colonne se dresse sur le personnage, ou devant la porte d’un bâtiment', () => {
  assert.deepEqual(pointGuidage(darius), { x: 8, z: 4, personnage: true });
  assert.deepEqual(pointGuidage(maison), { x: 0, z: -6, personnage: false });
});

test('guidage : la colonne respire doucement, et reste fixe si l’on réduit les animations', () => {
  const C = G.colonne, eclats = Array.from({ length: 50 }, (_, k) => eclatColonne(k * 0.1, false));
  assert.ok(Math.max(...eclats) <= C.force + 1e-9 && Math.min(...eclats) >= C.force * (1 - C.respire) - 1e-9);
  assert.ok(Math.max(...eclats) - Math.min(...eclats) > 0.01, 'elle respire');
  assert.ok(Math.abs(eclatColonne(0.3, false) - eclatColonne(0.35, false)) < 0.02, 'sans à-coup (pas de clignotement)');
  for (let k = 0; k < 10; k++) assert.equal(eclatColonne(k * 0.7, true), C.force);
});

test('guidage : des traces régulières du joueur vers le but, qui s’arrêtent avant lui', () => {
  const traces = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, partout, true);
  assert.ok(traces.length >= 8, `${traces.length} traces`);
  for (const t of traces) {
    assert.ok(Math.abs(t.x) < 1e-9 && t.z < -T.depart + 1e-9 && t.z > -20 + T.arret - 1e-9, `sur la ligne, entre le départ et l’arrêt : ${t.z}`);
    assert.ok(t.eclat > 0 && t.eclat <= T.force + 1e-9);
  }
  for (let i = 1; i < traces.length; i++) assert.ok(Math.abs(traces[i].z - traces[i - 1].z - -T.pas) < 1e-9, 'régulières, du joueur vers le but');
  const dernier = traces[traces.length - 1], milieu = traces[Math.floor(traces.length / 2)];
  assert.ok(dernier.eclat < milieu.eclat, 'elles s’effacent près du but');
});

test('guidage : pas de trace tout près du but, ni dans un bâtiment, ni au-delà de leur longueur', () => {
  assert.deepEqual(tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -(T.depart + T.arret) }, 0, partout, true), []);
  const loin = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -200 }, 0, partout, true);
  assert.ok(loin.every((t) => -t.z <= T.depart + T.longueur + 1e-9));
  const coupees = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, (_x, z) => z > -8 || z < -12, true);
  assert.ok(coupees.every((t) => t.z > -8 || t.z < -12) && coupees.length < tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, partout, true).length);
});

test('guidage : les traces restent posées au sol quand le joueur avance, et un reflet doux les parcourt', () => {
  const a = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, partout, true).map((t) => Math.round(t.z * 1000));
  const b = tracesGuidage({ x: 0, z: -0.5 }, { x: 0, z: -20 }, 0, partout, true).map((t) => Math.round(t.z * 1000));
  assert.ok(b.filter((z) => a.includes(z)).length >= b.length - 1, 'mêmes places');
  const avant = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, partout, false), apres = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0.5, partout, false);
  assert.ok(avant.some((t, i) => Math.abs(t.eclat - apres[i].eclat) > 0.01), 'le reflet bouge');
  const calme = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, partout, true), calme2 = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 3, partout, true);
  assert.deepEqual(calme, calme2, 'fixe si l’on réduit les animations');
});

test('guidage (audit vague 4, n° 7) : les traces contournent un arbre en s’incurvant, toujours du même côté', () => {
  const arbre = (x: number, z: number) => Math.hypot(x, z + 10) > 1.2; // un tronc et son feuillage en travers de la ligne
  const droites = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, partout, true), traces = tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, arbre, true);
  assert.equal(traces.length, droites.length, 'aucune trace perdue');
  for (const t of traces) assert.ok(arbre(t.x, t.z), 'jamais dans l’arbre');
  const ecartes = traces.filter((t) => Math.abs(t.x) > 1e-9);
  assert.ok(ecartes.length >= 3, `${ecartes.length} traces écartées : le détour s’annonce et se referme`);
  assert.ok(ecartes.every((t) => Math.sign(t.x) === Math.sign(ecartes[0].x)), 'un seul côté');
  assert.ok(Math.max(...traces.map((t) => Math.abs(t.x))) <= T.contour.max + 1e-9);
  for (let i = 1; i < traces.length; i++) assert.ok(Math.hypot(traces[i].x - traces[i - 1].x, traces[i].z - traces[i - 1].z) < T.pas * 1.8, 'sans saut');
  // Sans rien en travers, la ligne reste droite.
  assert.deepEqual(tracesGuidage({ x: 0, z: 0 }, { x: 0, z: -20 }, 0, (x, z) => Math.hypot(x - 6, z + 10) > 1.2, true), droites);
});
