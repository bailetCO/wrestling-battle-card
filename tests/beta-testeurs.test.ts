// Compteur « joueurs qui ont testé la bêta 2.0 » (Corentin, 10/12/2026) : un joueur = 1, chiffre dans le lien,
// fenêtre avant d'entrer, règles du serveur. Aucun réseau ici.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur';
import { aCompter, chiffreATransmettre, chiffreQuiGrimpe, chiffreValide, fenetreAMontrer, lienAvecChiffre, memeLien, totalPublie } from '../src/moteur/beta-testeurs';

const lireFichier = (chemin: string) => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');

test('compteur bêta : un chiffre valide est un entier de 0 au plafond, rien d\'autre', () => {
  assert.equal(chiffreValide(123), 123);
  assert.equal(chiffreValide('123'), 123);
  assert.equal(chiffreValide(0), 0);
  for (const v of [-1, 1.5, NaN, Infinity, '12a', '-3', '1e3', '', null, undefined, {}, REGLES.betaTesteurs.max + 1, '99999999999']) assert.equal(chiffreValide(v), null);
});

test('compteur bêta : un joueur compte une seule fois, même s\'il revient ; tout le monde compte', () => {
  assert.equal(aCompter({ uid: 'abc', compteUid: null }), true); // première fois
  assert.equal(aCompter({ uid: 'abc', compteUid: 'abc' }), false); // il revient : déjà compté
  assert.equal(aCompter({ uid: 'abc', compteUid: 'autre' }), true); // un autre compte sur le même téléphone
  assert.equal(aCompter({ uid: null, compteUid: null }), true); // pas encore d'identifiant : il sera créé à l'envoi
  // Plus aucune exception (Corentin, 10/12/2026) : ni liste de comptes exclus, ni administrateur à part.
  assert.equal('comptesExclus' in REGLES.betaTesteurs, false);
  assert.doesNotMatch(lireFichier('src/page/beta-testeurs.ts') + lireFichier('src/page/ecrans/beta-testeurs.ts'), /estAdmin|adminConnu/);
});

test('compteur bêta : le chiffre montré = total du serveur, +1 si je viens d\'être compté ; jamais de zéro', () => {
  assert.equal(chiffreATransmettre(null), null); // rien de connu : pas de compteur
  assert.equal(chiffreATransmettre({ total: 0, maj: 1000 }), null); // zéro : pas de compteur
  assert.equal(chiffreATransmettre({ total: 41, maj: 1000 }), 41);
  assert.equal(chiffreATransmettre({ total: 41, maj: 1000 }, 2000), 42); // compté après le dernier calcul du serveur
  assert.equal(chiffreATransmettre({ total: 42, maj: 3000 }, 2000), 42); // le serveur m'a déjà compté
  assert.equal(chiffreATransmettre(null, 2000), 1); // premier testeur, serveur pas encore lu
  assert.equal(chiffreATransmettre({ total: REGLES.betaTesteurs.max, maj: 0 }, 5), REGLES.betaTesteurs.max);
  assert.equal(chiffreATransmettre({ total: -4, maj: 0 }), null);
});

test('compteur bêta : le lien de la bêta porte le chiffre, sans rien casser', () => {
  assert.equal(REGLES.betaTesteurs.parametre, 'testeurs');
  assert.equal(lienAvecChiffre('./beta/', 123), './beta/?testeurs=123');
  assert.equal(lienAvecChiffre('../beta/', null), '../beta/'); // rien de connu : lien inchangé
  assert.equal(lienAvecChiffre('./beta/', 0), './beta/');
  assert.equal(lienAvecChiffre('./beta/?testeurs=5', 9), './beta/?testeurs=9'); // l'ancien chiffre est remplacé
  assert.equal(lienAvecChiffre('./beta/?a=1#hall', 7), './beta/?a=1&testeurs=7#hall');
  assert.equal(lienAvecChiffre('./beta/', 1.5), './beta/');
  assert.equal(memeLien('https://x.fr/jeu/beta/?testeurs=3#hall', 'https://x.fr/jeu/beta/'), true);
  assert.equal(memeLien('https://x.fr/jeu/#collection', 'https://x.fr/jeu/beta/'), false);
  assert.equal(memeLien('https://ailleurs.fr/jeu/beta/', 'https://x.fr/jeu/beta/'), false);
  assert.equal(memeLien('pas une adresse', 'https://x.fr/jeu/beta/'), false);
});

test('compteur bêta : le chiffre grimpe de 0 à sa valeur, sans jamais la dépasser ni redescendre', () => {
  assert.equal(chiffreQuiGrimpe(250, 0), 0);
  assert.equal(chiffreQuiGrimpe(250, 1), 250);
  assert.equal(chiffreQuiGrimpe(250, 7), 250);
  assert.equal(chiffreQuiGrimpe(250, -1), 0);
  let avant = 0;
  for (let i = 0; i <= 20; i++) { const n = chiffreQuiGrimpe(250, i / 20); assert.ok(n >= avant && n <= 250); avant = n; }
  assert.ok(REGLES.betaTesteurs.monteeMs >= 400 && REGLES.betaTesteurs.monteeMs <= 2000); // animation courte
});

test('bêta : la fenêtre d\'explication la première fois, puis un rappel discret ; textes dans la config', () => {
  assert.equal(fenetreAMontrer(false), true);
  assert.equal(fenetreAMontrer(true), false);
  const F = REGLES.betaTesteurs.fenetre;
  assert.match(F.lignes.join(' '), /collection et ton niveau\) sont sauvegardées/);
  assert.match(F.lignes.join(' '), /réattribuées en cadeau le 25 décembre, après le lancement de la version officielle/);
  assert.ok(F.entrer && F.rester);
  assert.equal(REGLES.betaTesteurs.bulle, 'Nombre de joueurs qui ont testé !');
  assert.match(REGLES.betaTesteurs.rappel, /sauvegardés/);
});

test('compteur bêta, serveur : total publié selon le réglage « sans compte », jamais négatif', () => {
  assert.equal(totalPublie(120, 30, true), 120);
  assert.equal(totalPublie(120, 30, false), 30);
  assert.equal(totalPublie(-5, 0, true), 0);
  assert.equal(totalPublie(NaN, 0, true), 0);
  assert.equal(totalPublie(REGLES.betaTesteurs.max + 50, 0, true), REGLES.betaTesteurs.max);
  const f = lireFichier('functions/src/communaute.ts');
  assert.match(f, /testeursBeta: await compterTesteursBeta\(\)/); // rangé dans la fiche publique de la Communauté
  assert.match(f, /collection\('betaTesteurs'\)/);
});

test('compteur bêta, règles du serveur : sa propre fiche, une seule fois, jamais modifiée, total écrit par le serveur seul', () => {
  const r = lireFichier('firebase/firestore.rules');
  const bloc = r.slice(r.indexOf('match /betaTesteurs/{joueur} {'), r.indexOf('match /presences/{appareil} {'));
  assert.match(bloc, /allow create: if connecte\(\) && request\.auth\.uid == joueur/); // seulement la sienne
  assert.match(bloc, /keys\(\)\.hasOnly\(\['cree', 'compte'\]\)/); // rien d'autre (aucun nom)
  assert.match(bloc, /data\.cree == request\.time/); // heure du serveur
  assert.match(bloc, /data\.compte == \(request\.auth\.token\.firebase\.sign_in_provider != 'anonymous'\)/); // vérifié par le serveur
  assert.match(bloc, /allow update: if false;/); // pas de deuxième passage
  assert.match(bloc, /allow list: if false;/); // la liste ne se lit pas
  assert.match(bloc, /allow delete: if connecte\(\) && request\.auth\.uid == joueur;/); // on ne retire que la sienne
  // Le total (reglages/communaute) : aucun joueur ni administrateur ne peut l'écrire depuis le jeu.
  const reglages = r.slice(r.indexOf('match /reglages/{id} {'), r.indexOf('match /betaTesteurs/{joueur} {'));
  assert.doesNotMatch(reglages, /id == 'communaute'/);
});

test('compteur bêta : le jeu n\'attend jamais le serveur pour ouvrir la bêta, et la démo n\'est pas concernée', () => {
  const page = lireFichier('src/page/beta-testeurs.ts'), ecran = lireFichier('src/page/ecrans/beta-testeurs.ts');
  assert.match(page, /keepalive: true/); // la fiche finit de partir après le changement de page
  assert.match(page, /currentDocument: \{ exists: false \}/); // création seulement
  assert.match(ecran, /void |compterEntreeBeta\(\);/);
  assert.doesNotMatch(ecran.slice(ecran.indexOf('function surAppui'), ecran.indexOf('function surArrivee')), /await/); // rien n'est attendu à l'appui
  assert.match(ecran, /CANAL === 'normal' \|\| CANAL === 'test'/); // jamais dans la démo ni l'aperçu
  assert.match(lireFichier('src/page/ecrans/accueil.ts'), /<\/a>\$\{compteurBetaHtml\(\)\}/); // à côté du lien, pas dedans
});
