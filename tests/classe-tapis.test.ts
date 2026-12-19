import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baremeTapis, issueClasseTapis, niveauOrdiTapis, texteFinClasse } from '../src/moteur/classe-tapis';
import { REGLES } from '../src/moteur/config';

test('Classé sur le tapis : +30 contre un joueur, +15 contre l’ordinateur ; défaites et abandons comme aux cartes', () => {
  assert.deepEqual(baremeTapis(false), { victoire: 30, defaite: REGLES.classement.defaiteEnLigne, abandon: REGLES.classement.abandonEnLigne });
  assert.equal(baremeTapis(true).victoire, 15);
  assert.equal(baremeTapis(true).abandon, REGLES.classement.ordiSiPersonne.abandon);
});

test('Classé sur le tapis : l’ordinateur grandit avec la division, sans sortir des niveaux', () => {
  assert.equal(niveauOrdiTapis(0), 0);
  assert.equal(niveauOrdiTapis(3), 1);
  assert.equal(niveauOrdiTapis(5), 2);
  assert.equal(niveauOrdiTapis(99), 2);
  assert.equal(niveauOrdiTapis(-1), 0);
});

test('Classé sur le tapis : ce que compte chaque fin', () => {
  assert.deepEqual(issueClasseTapis({ gagne: true, raison: 'combat', dureeS: 5 }), { issue: 'victoire', quetes: true, consolation: false });
  assert.deepEqual(issueClasseTapis({ gagne: false, raison: 'combat', dureeS: 5 }), { issue: 'defaite', quetes: true, consolation: true });
  assert.equal(issueClasseTapis({ gagne: false, raison: 'abandon', dureeS: 5 }).issue, 'abandon');
  assert.equal(issueClasseTapis({ gagne: true, raison: 'abandon', dureeS: 5 }).issue, null);
  assert.equal(issueClasseTapis({ gagne: true, raison: 'abandon', dureeS: 600 }).issue, 'victoire');
  assert.equal(issueClasseTapis({ gagne: false, raison: 'coupure', dureeS: 600 }).issue, null);
});

test('Classé sur le tapis : la phrase de fin suit le changement réel', () => {
  assert.match(texteFinClasse('victoire', 30), /\+30/);
  assert.match(texteFinClasse('defaite', -4), /−4/);
  assert.equal(texteFinClasse(null, 0), REGLES.classement.tapis.finRien);
});

import { readFileSync } from 'node:fs';

test('Classé sur le tapis : sa propre file sur le serveur (code de 5 lettres), à côté du classé aux cartes', () => {
  const regles = JSON.parse(readFileSync('firebase/database.rules.json', 'utf8'));
  const f = regles.rules.attenteTapis.$joueur;
  assert.equal(f['.write'], 'auth != null && auth.uid === $joueur');
  assert.match(f.code['.validate'], /\[a-z\]\{5\}/);
  assert.ok(f.$autre['.validate'] === false);
  const amis = readFileSync('src/page/ecrans/amis.ts', 'utf8');
  assert.match(amis, /data-chercher-tapis/); assert.match(amis, /data-chercher>/); // les deux côte à côte
  const r = readFileSync('src/page/ecrans/recherche-tapis.ts', 'utf8');
  assert.match(r, /decider\(uid, file, maintenant, debut, proposeA, nouveauCodeTapis\)/);
  assert.match(r, /ouvrirSalleTapisLibre\(dec\.code, 'hote', \{ mode: 'libre' \}, true\)/);
  assert.match(r, /if \(!fini\) \{ fini = true; compterClasseOrdi\(false, 'abandon', duree\(\)\); \}/); // quitter avant la fin : abandon
  const salle = readFileSync('src/page/ecrans/tapis-libre-ligne.ts', 'utf8');
  assert.match(salle, /if \(classe && partieVue >= 0 && partieVue !== partieComptee\)/);
  assert.match(salle, /combatEnLigneClassement\(true, demi, false, false, baremeTapis\(demi\)\)/);
});

test('Classé sur le tapis : fermer l’appli en plein combat compte un abandon au lancement suivant (comme la faille T3 des cartes)', () => {
  const salle = readFileSync('src/page/ecrans/tapis-libre-ligne.ts', 'utf8');
  assert.match(salle, /if \(classe\) marquerClasseTapis\(`\$\{cleTapisDeux\(code, partieVue\)\}-classe`, false\)/); // noté au départ du combat
  assert.match(salle, /effacerMarqueClasse\(cle\);\n  if \(c\.recompensesEnLigne\.includes\(cle\)\) return '';/); // effacé dès que le combat est compté
  assert.match(salle, /compterClasse\(false, 'abandon', 0, x\.demi === true, x\.cle\)/);
  const ordi = readFileSync('src/page/ecrans/recherche-tapis.ts', 'utf8');
  assert.match(ordi, /marquerClasseTapis\(`\$\{S\.idClasse\}-tapis`, true\)/);
  assert.match(readFileSync('src/page/main.ts', 'utf8'), /abandonClasseTapisEnSuspens\(\);/);
});
