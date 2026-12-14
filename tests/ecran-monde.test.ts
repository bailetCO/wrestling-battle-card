// L'écran du monde au plan complet (Corentin, 14/12/2026 ; docs/studio/GUIDE-DE-STYLE.md § 1) : le gros bouton orange
// d'action porte un seul mot, court, selon ce qui est devant le joueur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { motAction, type Batiment } from '../src/moteur/monde';
import { LIEUX } from '../src/monde/lieux';

const M = REGLES.orEmail.ecran.mots;
const base: Batiment = { id: 'x', nom: 'Quelqu’un', ecran: null, x: 0, z: 0, l: 1, p: 1, h: 1, porte: { x: 0, z: 1 } };

test('bouton d’action : le bon mot selon ce qui est devant', () => {
  assert.equal(motAction({ ...base, dialogue: { qui: 'q', texte: 'Salut' } }), M.parler);
  assert.equal(motAction({ ...base, interieur: 'club' }), M.entrer);
  assert.equal(motAction({ ...base, sortie: true }), M.sortir);
  assert.equal(motAction({ ...base, vers: { lieu: 'ile', objet: 'pont' } }), M.traverser);
  assert.equal(motAction({ ...base, gardien: true, dialogue: { qui: 'g', texte: '…' } }), M.lutter);
  assert.equal(motAction({ ...base, trouvaille: true }), M.ramasser);
  assert.equal(motAction({ ...base, objet: true, dialogue: { qui: 'c', texte: 'Un casier' } }), M.ouvrir);
  assert.equal(motAction({ ...base, ecran: '#boutique', verbe: 'Acheter · Boutique' }), 'Acheter');
  assert.equal(motAction(base), M.voir);
});

test('bouton d’action : un mot court pour chaque élément de chaque lieu (tient dans le rond de 104 px)', () => {
  let n = 0;
  for (const lieu of Object.values(LIEUX)) for (const b of lieu.objets) {
    const mot = motAction(b);
    assert.ok(mot && mot.length <= 10, `${lieu.id} / ${b.id} : « ${mot} » trop long pour le bouton`);
    assert.ok(!mot.includes('·'), `${lieu.id} / ${b.id} : « ${mot} »`);
    n++;
  }
  assert.ok(n > 50, 'aucun élément de lieu trouvé');
});

test('écran du monde : le plan du guide (carte à gauche, tuiles Sac · Quêtes, Menus en rond, Courir)', () => {
  const ts = readFileSync(new URL('../src/page/ecrans/monde.ts', import.meta.url), 'utf8');
  assert.ok(!ts.includes('barre-bas.webp'), 'la barre du bas (Menus · Sac · Quêtes) est remplacée par les tuiles');
  for (const c of ['monde-menus-rond', 'monde-courir', 'mo-but', 'mg-plus']) assert.ok(ts.includes(c), `élément manquant : ${c}`);
  const css = readFileSync(new URL('../src/page/or-email.css', import.meta.url), 'utf8');
  assert.match(css, /\.monde > \.monde-plan \{[^}]*left: 12px/, 'la carte est en haut à gauche');
  assert.match(css, /\.monde-bulle \{[^}]*width: 104px/, 'le gros bouton d’action fait 104 px');
});

test('bouton COURIR : un petit glissement devient une course, sans changer de direction', async () => {
  const { gesteCourse, intention } = await import('../src/moteur/monde');
  const R = REGLES.monde;
  const g = gesteCourse(R.glisserMin + 3, 0);
  assert.equal(intention(g.dx, g.dy).vitesse, R.vitesseCourse);
  assert.equal(Math.sign(g.dx), 1); assert.equal(g.dy, 0);
  assert.deepEqual(gesteCourse(1, 1), { dx: 1, dy: 1 }, 'un simple appui reste un appui');
  assert.deepEqual(gesteCourse(200, 0), { dx: 200, dy: 0 });
});

test('bouton COURIR : il bascule dès que le doigt le touche, même pendant que l’autre pouce fait marcher', async () => {
  const { appuiBascule } = await import('../src/moteur/monde');
  assert.ok(appuiBascule('pointerdown'), 'le toucher suffit (sur iPhone, pas de « click » si un autre doigt est posé)');
  assert.ok(!appuiBascule('click', 1), 'le « click » qui suit un toucher ne rebascule pas');
  assert.ok(appuiBascule('click', 0), 'au clavier (Entrée, Espace), le bouton bascule aussi');
  // Deux appuis : allumé puis éteint.
  let allume = false;
  for (const e of ['pointerdown', 'click', 'pointerdown', 'click'] as const) if (appuiBascule(e, e === 'click' ? 1 : 0)) allume = !allume;
  assert.equal(allume, false);
});

test('bouton COURIR sur la trottinette : le turbo donne la pleine vitesse dès le petit glissement, et 30 % de plus', async () => {
  const { gesteCourse, intention } = await import('../src/moteur/monde');
  const R = REGLES.monde, T = R.trottinette;
  const g = gesteCourse(R.glisserMin + 2, 0);
  assert.equal(intention(g.dx, g.dy, 'turbo').vitesse, T.rapide * T.turbo);
  assert.ok(T.turbo > 1);
  assert.equal(intention(g.dx, g.dy, true).vitesse, T.rapide, 'sans turbo, la pleine vitesse habituelle');
  assert.equal(intention(0, 0, 'turbo').vitesse, 0, 'sans doigt, elle s’arrête');
});
