// La porte « Online » du Hall (Corentin, 14/12/2026 ; étape 5 des idées iPhone). Règles : src/moteur/hall.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { etatD1, porteOnlineOuverte, retourAuHall, tuilesOnline } from '../src/moteur/hall';

const O = REGLES.hall.online;
const enCours = { lu: true, phase: 'tour' as const };

test('la porte Online est ouverte pour tous, même une partie neuve (sans passer par l’histoire)', () => {
  assert.equal(porteOnlineOuverte(), true);
  const ecran = readFileSync(new URL('../src/page/ecrans/hall.ts', import.meta.url), 'utf8');
  assert.match(ecran, /data-hall="online"/, 'la porte est sur la scène du hall');
  assert.match(ecran, /ui\/or-email\/online\.webp/, 'avec son illustration');
});

test('quatre modes, dans l’ordre : combat classé, combat entre amis, D1 par équipe, classement', () => {
  assert.deepEqual(tuilesOnline(enCours).map((t) => t.mode.titre), ['Combat classé', 'Combat entre amis', 'D1 par équipe', 'Classement']);
});

test('chaque tuile mène à l’écran existant de son mode ; le classé lance tout de suite la recherche', () => {
  const ecrans = Object.fromEntries(O.modes.map((m) => [m.id, m.ecran]));
  assert.deepEqual(ecrans, { classe: '#amis', amis: '#amis', d1: '#championnat', classement: '#classement' });
  assert.equal(O.modes.find((m) => m.id === 'classe')?.direct, true);
  assert.ok(!O.modes.find((m) => m.id === 'amis')?.direct, 'entre amis : la salle, sans recherche');
  // Ces adresses n'ont pas de cadenas dans la navigation (seules les tuiles du menu de l'ancien jeu en ont).
  const nav = readFileSync(new URL('../src/page/ecrans/navigation.ts', import.meta.url), 'utf8');
  for (const h of ['#amis', '#championnat', '#classement']) assert.ok(nav.includes(`h === '${h}'`), `${h} est une adresse du jeu`);
  for (const m of O.modes) assert.ok(readFileSync(new URL(`../public/ui/icones/${m.icone}.webp`, import.meta.url)).length > 0, `icône ${m.icone}`);
});

test('D1 par équipe : grisée sans championnat à jouer, ouverte pendant les inscriptions et les tours', () => {
  assert.deepEqual(etatD1({ lu: true, phase: null }), { actif: false, etat: O.d1.aucun });
  assert.deepEqual(etatD1({ lu: true, phase: 'fini' }), { actif: false, etat: O.d1.fini });
  assert.equal(etatD1({ lu: true, phase: 'inscriptions' }).actif, true);
  assert.equal(etatD1(enCours).actif, true);
  const avant = etatD1({ lu: true, phase: 'avant', ouverture: '2026-12-20T18:00:00Z' });
  assert.equal(avant.actif, false);
  assert.match(avant.etat, /^Ouvre le .*20 décembre/, 'la date du prochain championnat');
  assert.equal(etatD1({ lu: false, phase: null }).actif, true, 'pas encore lu : on peut ouvrir l’écran, qui charge');
  assert.equal(tuilesOnline({ lu: true, phase: null }).filter((t) => !t.actif).map((t) => t.mode.id).join(), 'd1', 'les autres modes restent ouverts');
});

test('sortir d’un mode ouvert depuis la porte ramène au Hall, pas sur l’île', () => {
  for (const h of ['#monde', '#menu', '#combat', '']) assert.equal(retourAuHall(true, h), true, `${h || '(vide)'} → Hall`);
  assert.equal(retourAuHall(true, '#classement'), false, 'on reste dans le mode tant qu’on y navigue');
  assert.equal(retourAuHall(true, '#amis'), false);
  assert.equal(retourAuHall(false, '#monde'), false, 'sans passage par la porte, le jeu suit son cours normal');
  const nav = readFileSync(new URL('../src/page/ecrans/navigation.ts', import.meta.url), 'utf8');
  assert.ok(nav.indexOf('retourAuHall(') < nav.indexOf("if (h === '#monde') return ecranMonde()"), 'le retour au Hall passe avant le monde');
});
