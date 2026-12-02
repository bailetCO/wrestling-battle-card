// Faille T3 (correctif 0.69.4, 02/12/2026) : quitter un combat classé commencé depuis l'accueil compte
// comme un abandon, au lieu de ne rien coûter.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abandonEnQuittant } from '../src/page/engagement';

const lire = (f: string) => readFileSync(new URL(`../src/page/ecrans/${f}`, import.meta.url), 'utf8');

test('abandon en quittant : seulement un combat classé commencé et pas terminé', () => {
  assert.equal(abandonEnQuittant({ cl: true, jeu: true }), true);
  assert.equal(abandonEnQuittant({ cl: true }), false, 'salle d\'attente : le combat n\'a pas commencé');
  assert.equal(abandonEnQuittant({ cl: true, jeu: false }), false, 'combat terminé : la défaite est déjà comptée');
  assert.equal(abandonEnQuittant({ cl: false, jeu: true }), false, 'combat entre amis : pas de classement');
  assert.equal(abandonEnQuittant(null), false);
});

test('la session note le début et la fin du combat classé', () => {
  const a = lire('amis.ts');
  assert.match(a, /noterCombatSession\(v\.phase === 'combat'\)/);
  assert.match(a, /abandonEnQuittant\(x\)[\s\S]{0,40}return false;\s*combatEnLigneClassement\(false, false, true\);\s*sauver\(S\.collection\)/);
});

test('« Quitter ce combat » à l\'accueil compte l\'abandon avant d\'oublier la salle, et l\'annonce', () => {
  const c = lire('accueil.ts');
  assert.match(c, /abandonSessionClassee\(\);[^\n]*\n\s*oublierSession\(\);/);
  assert.match(c, /Quitter ce combat\$\{abandonEnQuittant\(session\) \? ` \(abandon : −\$\{pertesClassement\(false\)\.abandon\} points\)`/);
});
