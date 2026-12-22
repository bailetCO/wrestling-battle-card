import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changerCouleur, changerTag, erreurTag, joursAvantChangement, lireIdentiteClub, rangerTag } from '../src/moteur/identite-club';
import { REGLES } from '../src/moteur/config';

const I = REGLES.primeTime.lutteur.identite;

test('Tag de Mon Club : 3 à 5 lettres ou chiffres, en majuscules, gros mots refusés', () => {
  assert.equal(rangerTag(' wbc '), 'WBC');
  assert.equal(erreurTag('wbc'), null);
  assert.equal(erreurTag('A1B2C'), null);
  assert.equal(erreurTag('AB'), I.erreurs.longueur);
  assert.equal(erreurTag('ABCDEF'), I.erreurs.longueur);
  assert.equal(erreurTag('ÉTÉ'), I.erreurs.caracteres);
  assert.equal(erreurTag('A-B'), I.erreurs.caracteres);
  assert.equal(erreurTag('nazi'), I.erreurs.mot);
});

test('Tag de Mon Club : le premier se pose tout de suite, puis un changement par semaine', () => {
  let id = lireIdentiteClub(undefined);
  const r1 = changerTag(id, 'wbc', '2026-12-19');
  assert.equal(typeof r1, 'object');
  id = r1 as typeof id;
  assert.equal(id.tag, 'WBC');
  assert.equal(joursAvantChangement(id, '2026-12-22'), 4);
  assert.match(changerTag(id, 'LION', '2026-12-22') as string, /4 jours/);
  assert.equal(changerTag(id, 'wbc', '2026-12-22'), id, 'le même tag ne compte pas');
  const r2 = changerTag(id, 'LION', '2026-12-26');
  assert.equal((r2 as typeof id).tag, 'LION');
});

test('Identité du club : lue d’une sauvegarde, couleurs prises dans la palette', () => {
  assert.deepEqual(lireIdentiteClub(null).couleurs, [...I.couleursDepart]);
  const id = lireIdentiteClub({ tag: 'merde', couleurs: ['#123456', I.palette[3][0]], change: 'hier' });
  assert.equal(id.tag, undefined);
  assert.equal(id.change, undefined);
  assert.deepEqual(id.couleurs, [I.couleursDepart[0], I.palette[3][0]]);
  assert.deepEqual(changerCouleur(id, 0, I.palette[4][0]).couleurs[0], I.palette[4][0]);
  assert.equal(changerCouleur(id, 0, '#000000'), id);
});

test('Tag de Mon Club : branché sur le profil, le menu, la licence du Tapis Libre, Mon Club et le classement (règles du serveur comprises)', async () => {
  const fs = await import('node:fs');
  const lire = (f: string) => fs.readFileSync(f, 'utf8');
  assert.match(lire('src/page/ecrans/profil.ts'), /\$\{monBadge\(\)\}\$\{echap\(c\.coach/);
  assert.match(lire('src/page/ecrans/menu-principal.ts'), /\$\{monBadge\(\)\}/);
  assert.match(lire('src/page/tapis-libre/jeu.ts'), /id\('nom-toi'\)\.innerHTML = `\$\{o\.tag\.badge\}Toi`/);
  assert.match(lire('src/page/ecrans/club.ts'), /--club-1:\$\{monIdentite\(\)\.couleurs\[0\]\}/);
  const cl = lire('src/page/classement.ts');
  assert.match(cl, /tag: \{ stringValue: c\.identiteClub\.tag \}/);
  assert.match(cl, /const \{ tag: _t, tagCouleurs: _c, victoires: _v, defaites: _d, \.\.\.sans \} = f;/, 'sans les règles du soir, la ligne repart sans tag ni victoires–défaites');
  const regles = lire('firebase/firestore.rules');
  assert.equal((regles.match(/'badge', 'tag', 'tagCouleurs'/g) ?? []).length, 4);
  assert.equal((regles.match(/&& tagClub\(\)/g) ?? []).length, 4);
  // Les couleurs de la palette passent la règle du serveur (#xxxxxx en minuscules).
  for (const [c] of I.palette) assert.match(c, /^#[0-9a-f]{6}$/);
  // La carte Personnage est l'onglet Profil de Mon lutteur.
  assert.match(lire('src/page/ecrans/personnage.ts'), /ouvrirLutteurProfil\(\); \/\/ Étape 7/);
});
