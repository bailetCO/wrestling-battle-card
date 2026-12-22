// Le menu principal « Prime Time » et la navigation unique (Corentin, 17/12/2026 ; plan : docs/monde-ouvert/plan-menu-principal.md § 6).
// Règles : src/moteur/menu-principal.ts ; textes et chiffres : REGLES.primeTime.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { adresseDuRetour, baseApres, estBase, estRetour, menuCouche, vueAventure } from '../src/moteur/menu-principal';
import { affichageMonde } from '../src/moteur/monde';
import { retourAuHall } from '../src/moteur/hall';

const P = REGLES.primeTime;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('à l’ouverture du jeu, le menu d’abord', () => {
  assert.equal(adresseDuRetour('', '#monde', true), '#accueil');
  assert.equal(adresseDuRetour('#', '#hall', true), '#accueil');
  assert.equal(adresseDuRetour('#monde', '#accueil', true), null, 'une adresse précise s’ouvre telle quelle');
});

test('« Retour » ramène à la page d’avant (la dernière base)', () => {
  assert.equal(adresseDuRetour('', '#monde', false), '#monde', 'une section ouverte depuis le monde y ramène');
  assert.equal(adresseDuRetour('#', '#accueil', false), '#accueil', 'une tuile du menu ramène au menu');
  assert.equal(adresseDuRetour('#', '#menu', false), '#menu', 'une section des modes de cartes ramène aux modes de cartes');
  assert.equal(adresseDuRetour('#boutique', '#monde', false), null);
  assert.equal(estRetour('#menu'), false, '#menu est la page des modes de cartes, plus un retour');
});

test('une base devient la page d’avant, une sous-page garde celle d’avant', () => {
  let b = baseApres('#accueil', '#monde');
  assert.equal(b, '#accueil');
  b = baseApres('#collection', b);
  assert.equal(b, '#accueil');
  b = baseApres('#monde', b);
  assert.equal(b, '#monde');
  b = baseApres('#boutique', b);
  assert.equal(b, '#monde');
  for (const h of P.bases) assert.ok(estBase(h));
  assert.equal(estBase('#boutique'), false);
});

test('un seul écran à la fois : le menu et les modes de cartes ne se posent jamais sur le monde', () => {
  assert.equal(affichageMonde(P.adresse, false), 'plein');
  assert.equal(affichageMonde(P.cartes, false), 'plein');
  assert.equal(retourAuHall(true, P.adresse), false, '« Menu principal » ne ramène jamais au Hall');
});

test('la tuile Aventure : chapitre, mission et avancement', () => {
  const debut = vueAventure(1, 20, 31, true);
  assert.deepEqual([debut.chapitre, debut.numero, debut.total, debut.avancement, debut.neuve], [P.textes.chapitreSbh, 1, 20, 0, true]);
  const sept = vueAventure(7, 20, 31);
  assert.equal(sept.avancement, 30);
  assert.equal(sept.numero, 7);
  const ny = vueAventure(21, 20, 31);
  assert.deepEqual([ny.chapitre, ny.numero, ny.total, ny.avancement], [P.textes.chapitreUsa, 1, 11, 0]);
  const fin = vueAventure(40, 20, 31);
  assert.deepEqual([fin.chapitre, fin.numero, fin.avancement], [P.textes.chapitreSuite, null, 100]);
  assert.equal(vueAventure(0, 20, 31).numero, 1, 'jamais de mission 0');
});

test('le menu se couche d’un quart de tour quand le téléphone est tenu debout', () => {
  assert.equal(menuCouche(390, 844), true);
  assert.equal(menuCouche(844, 390), false);
  assert.equal(menuCouche(800, 1200), false, 'une tablette debout garde le menu droit (trop large pour le coucher)');
});

test('quatre tuiles numérotées, une image pour chaque tuile, prises dans les fonds existants', () => {
  // Menu validé par Corentin le 18/12/2026 : 01 Luttes du monde ; l'Entraînement se lance depuis le Tapis Libre.
  assert.deepEqual(P.tuiles.map((t) => t.id), ['luttes', 'collection', 'boutique', 'evenements']);
  const fonds = lire('page/fonds.ts');
  for (const nom of Object.values(P.images)) assert.ok(readFileSync(new URL(`../public/${cheminImage(nom)}`, import.meta.url)).length > 0, nom);
  assert.ok(fonds.length > 0);
});

test('une seule porte vers le menu : ouvrirMenuPrincipal, et le bouton Menu de chaque mode ouvre la même Pause', () => {
  const menu = lire('page/ecrans/menu-principal.ts');
  assert.match(menu, /export function ouvrirMenuPrincipal\(/);
  assert.match(menu, /data-pt="jarvis"[\s\S]*fenetreJarvis\(\)/, 'JARVIS a sa place dans l’en-tête du menu');
  assert.match(lire('page/prime-time.css'), /html\.pt-ouvert \.bouton-bug \{ visibility: hidden/, 'le bouton flottant se retire sur le menu');
  const monde = lire('page/ecrans/monde.ts');
  assert.ok(!monde.includes("ouvrirSection('Menus', '#menu')"), 'l’aventure n’ouvre plus l’ancien accueil des cartes par-dessus le monde');
  assert.match(monde, /\[data-menus\][\s\S]{0,80}ouvrirPause\(/, 'le bouton Menus du monde (aventure, Nexus) ouvre la Pause');
  assert.match(lire('page/ecrans/hall.ts'), /ouvrirPause\(/, 'le Hall aussi');
  assert.match(lire('page/ecrans/tapis-libre.ts'), /ouvrirPause\(/, 'le Tapis Libre aussi');
  assert.match(lire('page/ecrans/duel-eclair.ts'), /ouvrirPause\(/, 'le duel éclair aussi');
  assert.match(lire('page/ecrans/duel-monde.ts'), /ouvrirPause\(/, 'Malik et la plage aussi');
  // Personne n'écrit plus le menu principal à la main : tout passe par ouvrirMenuPrincipal.
  for (const f of ['page/pause.ts', 'page/ecrans/hall.ts', 'page/ecrans/monde.ts', 'page/ecrans/duel-eclair.ts', 'page/ecrans/duel-monde.ts', 'page/ecrans/tapis-libre.ts']) {
    assert.ok(!/location\.hash = '#accueil'/.test(lire(f)), f);
  }
});

test('l’écran Aventure (étape 2) : une base, plein écran, quatre cartes et la rangée des modes de cartes', () => {
  const A = P.aventure;
  assert.ok(estBase(A.adresse));
  assert.equal(affichageMonde(A.adresse, false), 'plein');
  assert.equal(adresseDuRetour('#', A.adresse, false), A.adresse, 'un mode de cartes ouvert d’ici y ramène');
  assert.deepEqual(A.cartes.map((c) => c.id), ['histoire', 'tapis', 'plage', 'defi'], 'choix de Corentin : la plage à la place de Malik, le Défi du jour en 4e');
  for (const c of A.cartes) assert.ok(readFileSync(new URL(`../public/${cheminImage(c.image)}`, import.meta.url)).length > 0, c.image);
  const av = lire('page/ecrans/aventure.ts');
  assert.match(av, /modesDeCartes\(\)/, 'la rangée reprend tous les modes de l’ancien accueil');
  assert.match(av, /ouvrirTapisLibre\('libre', undefined, revenirAventure\)/, 'le Tapis Libre ramène à l’écran Aventure');
  assert.match(av, /ouvrirDuelPlage\([\s\S]*revenirAventure\)/, 'la lutte de plage aussi');
});

test('l’ancien accueil des cartes n’existe plus (étape 2B) : son adresse mène à l’écran Aventure, sa barre du bas a disparu', () => {
  const nav = lire('page/ecrans/navigation.ts');
  assert.match(nav, /h === REGLES\.primeTime\.cartes\) \{ location\.replace\(REGLES\.primeTime\.aventure\.adresse\)/);
  assert.ok(!/ecranMenu\(/.test(nav), 'la navigation ne dessine plus l’ancien accueil');
  assert.ok(!/ecranMenu\(\)/.test(lire('page/ecrans/amis.ts')), 'la sortie d’un combat en ligne revient à la page d’avant');
  assert.match(lire('page/ecrans/onglets.ts'), /const BARRE_DU_BAS = false/, 'choix de Corentin : la barre du bas est supprimée sans remplacement');
  const menu = lire('page/ecrans/menu-principal.ts');
  assert.ok(!menu.includes('data-pt="cartes"'), 'plus de lien « Modes de cartes » dans le bandeau');
  for (const x of ['sessionLigne()', 'recompenseDisponible(', 'rechargerProgression()', 'fenetreInstaller()', 'verifierMiseAJour(', 'annoncerDeblocages()']) assert.ok(menu.includes(x), `le menu reprend ${x} de l’ancien accueil`);
});

test('l’écran En ligne (étape 3) : une base plein écran, 4 cartes et « À regarder » (bientôt), des chiffres relus au plus toutes les 2 minutes', async () => {
  const E = P.enLigne;
  assert.ok(estBase(E.adresse));
  assert.equal(affichageMonde(E.adresse, false), 'plein');
  assert.equal(adresseDuRetour('', E.adresse, false), E.adresse, 'Entre amis ou Classements ramènent ici');
  assert.deepEqual(E.cartes.map((c) => c.id), ['classe', 'duel', 'nexus', 'amis', 'regarder']);
  assert.deepEqual(E.cartes.filter((c) => c.bientot).map((c) => c.id), ['regarder'], 'choix de Corentin : « À regarder » annoncé, pas encore jouable');
  for (const c of E.cartes) assert.ok(readFileSync(new URL(`../public/${cheminImage(c.image)}`, import.meta.url)).length > 0, c.image);
  const { amisConnectes, relireEnLigne, nombreEnLigne } = await import('../src/moteur/menu-principal');
  const t = 10_000_000, min = REGLES.presence.actifMin * 60_000;
  assert.equal(amisConnectes([{ vu: t - 1000 }, { vu: t - min - 1 }, { vu: t - min + 1000 }], t), 2, 'un ami vu il y a plus de 5 minutes n’est plus en ligne');
  assert.equal(relireEnLigne(null, t), true);
  assert.equal(relireEnLigne({ joueurs: 3, amis: 1, lu: t - 60_000 }, t), false, 'pas avant 2 minutes');
  assert.equal(relireEnLigne({ joueurs: 3, amis: 1, lu: t - E.relireS * 1000 }, t), true);
  assert.equal(nombreEnLigne(E.joueurs, 1), '1 joueur en ligne');
  assert.equal(nombreEnLigne(E.joueurs, 12), '12 joueurs en ligne');
  assert.match(lire('page/ecrans/menu-principal.ts'), /sur\('enligne', \(\) => \{ location\.hash = P\.enLigne\.adresse/, '« Jouer en ligne » mène à l’écran En ligne');
});

import { cheminImage, imageTuile } from '../src/moteur/menu-principal';

test('Illustrations du lot (18/12/2026) : chemin, fond du menu, bandes, et le marché de Noël gardé en décembre', () => {
  assert.equal(cheminImage('prime-time/aventure'), 'ui/prime-time/aventure.webp');
  assert.equal(cheminImage('entrainement'), 'ui/fonds/entrainement.webp');
  const P = REGLES.primeTime;
  for (const nom of [P.fond, P.aventure.imagePrises, P.aventure.imageModes, P.enLigne.imageClassements, ...Object.values(P.noel.images)])
    assert.ok(readFileSync(new URL(`../public/${cheminImage(nom)}`, import.meta.url)).length > 0, nom);
  assert.equal(imageTuile('evenements', '2026-12-18'), 'evenement-noel');
  assert.equal(imageTuile('evenements', '2027-01-05'), 'prime-time/evenements');
  assert.equal(imageTuile('aventure', '2026-12-18'), 'prime-time/aventure');
});

test('Illustrations du groupe 4 (18/12/2026) : bannière de la boutique, fonds du premier lancement', () => {
  const P = REGLES.primeTime;
  for (const nom of [P.boutique.banniere.image, P.premier.image, P.premier.imageFin])
    assert.ok(readFileSync(new URL(`../public/${cheminImage(nom)}`, import.meta.url)).length > 0, nom);
});

test('Gélule « Admin » (18/12/2026) : le tableau de bord visible dans l’en-tête du menu, pour l’administrateur seul', () => {
  const src = readFileSync(new URL('../src/page/ecrans/menu-principal.ts', import.meta.url), 'utf8');
  assert.match(src, /if \(!adminConnu\(\)\) return '';/);
  assert.match(src, /href="#tableau"/);
  assert.ok(REGLES.primeTime.textes.admin && REGLES.primeTime.textes.adminDetail);
});
