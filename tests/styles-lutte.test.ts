// Les styles de lutte des adversaires du monde ouvert (Corentin, 10/12/2026). Règles : src/moteur/styles.ts ;
// liste et chiffres : REGLES.cerveau.styles et REGLES.cerveau.stylesMonde.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, LUTTEURS, REGLES, trouverLutteur } from '../src/moteur/config';
import { reflechir } from '../src/moteur/cerveau';
import { creerHasard } from '../src/moteur/hasard';
import { habillagesIle } from '../src/moteur/ile-lutteurs';
import { STYLES_LUTTE, ficheStyle, nomStyle, styleAdversaireMonde, styleDeLaCarte, type StyleLutte } from '../src/moteur/styles';
import type { Choix, DefLutteur, Famille } from '../src/moteur/types';
import { combatTest } from './outils';

test('styles : chaque style de la liste a ses chiffres et un nom', () => {
  assert.deepEqual(Object.keys(REGLES.cerveau.styles).sort(), [...STYLES_LUTTE].sort());
  for (const s of STYLES_LUTTE) assert.ok(nomStyle(s).length > 0);
  assert.deepEqual(REGLES.cerveau.styles.equilibre.familles, {});
});

test('styles : chaque adversaire nommé du monde ouvert a un style dans la config', () => {
  const P = REGLES.cerveau.stylesMonde.personnages;
  for (const qui of ['malik', 'rival', 'toto', 'coureur']) assert.ok(STYLES_LUTTE.includes(P[qui]), qui);
  for (const pont of Object.values(REGLES.ponts)) for (const g of pont.gardiens) assert.ok(STYLES_LUTTE.includes(P[g.perso]), g.perso);
  // Aucune ligne orpheline : chaque personnage de la liste existe.
  // Les cinq champions de quartier de New York (REGLES.tour.arenes) ont le leur aussi.
  for (const c of REGLES.tour.arenes.champions) assert.equal(P[c.id], c.style, c.id);
  const connus = new Set(['malik', 'rival', 'toto', 'coureur', ...REGLES.tour.arenes.champions.map((c) => c.id), ...Object.values(REGLES.ponts).flatMap((p) => p.gardiens.map((g) => g.perso))]);
  for (const qui of Object.keys(P)) assert.ok(connus.has(qui), qui);
});

// ---------- Le style montré au joueur sur la fiche de l'adversaire (Corentin, 10/12/2026) ----------

test('fiche de l\'adversaire : chaque style a un mot simple et une courte phrase d\'explication', () => {
  const mots = STYLES_LUTTE.filter((s) => s !== 'equilibre').map((s) => ficheStyle(s).mot);
  assert.deepEqual(mots, ['Attaquant', 'Contreur', 'Endurant', 'Rusé', 'Technicien', 'Finisseur']);
  for (const s of STYLES_LUTTE) {
    const f = ficheStyle(s);
    assert.equal(f.mot, nomStyle(s));
    assert.ok(!f.mot.includes(' '), f.mot); // un seul mot
    // Une phrase courte : elle tient sur deux lignes d'un téléphone de 390 px.
    assert.ok(f.phrase.length >= 15 && f.phrase.length <= 60 && f.phrase.endsWith('.'), f.phrase);
  }
  assert.equal(new Set(STYLES_LUTTE.map((s) => ficheStyle(s).phrase)).size, STYLES_LUTTE.length); // une phrase par style
});

test('fiche de l\'adversaire : tout adversaire du monde montre l\'un des six mots (jamais « Équilibré », sauf Jake Morrow)', () => {
  const six = ['Attaquant', 'Contreur', 'Endurant', 'Rusé', 'Technicien', 'Finisseur'];
  // La seule exception (Corentin, 11/12/2026) : Jake Morrow, champion de Midtown, est « Équilibré ».
  for (const [qui, style] of Object.entries(REGLES.cerveau.stylesMonde.personnages)) {
    if (qui === 'jake-morrow') assert.equal(ficheStyle(style).mot, 'Équilibré');
    else assert.ok(six.includes(ficheStyle(style).mot), `${qui} : ${style}`);
  }
  // Île des Lutteurs, avis de recherche : le style vient de la carte.
  for (const l of [...LUTTEURS, ...habillagesIle().map(trouverLutteur)]) assert.ok(six.includes(ficheStyle(styleAdversaireMonde(null, l)).mot), l.id);
});

test('fiche de l\'adversaire : le mot montré est celui du style que le cerveau joue (Malik attaquant, Toto contreur…)', () => {
  const carte = trouverLutteur('classique-micka');
  assert.equal(ficheStyle(styleAdversaireMonde('malik', carte)).mot, 'Attaquant');
  assert.equal(ficheStyle(styleAdversaireMonde('toto', carte)).mot, 'Contreur');
  assert.equal(ficheStyle(styleAdversaireMonde('rival', carte)).mot, 'Technicien');
  assert.equal(ficheStyle(styleAdversaireMonde('coureur', carte)).mot, 'Endurant');
});

test('styles : un personnage connu garde son style quelle que soit sa carte ; les autres prennent celui de leur carte', () => {
  const carte = trouverLutteur('classique-micka');
  assert.equal(styleAdversaireMonde('coureur', carte), REGLES.cerveau.stylesMonde.personnages.coureur);
  assert.equal(styleAdversaireMonde(null, carte), styleDeLaCarte(carte));
  assert.equal(styleAdversaireMonde('inconnu', carte), styleDeLaCarte(carte));
});

test('styles : le style d\'une carte vient d\'un mot de son style écrit, sinon de la famille de son action spéciale', () => {
  assert.equal(styleDeLaCarte({ style: 'Technicien, ceinture et relances', familleSpeciale: 'contre' }), 'technicien');
  assert.equal(styleDeLaCarte({ style: 'Poids lourd, suplex dévastateur', familleSpeciale: 'attaque' }), 'finisseur');
  assert.equal(styleDeLaCarte({ style: 'Rapide et explosif', familleSpeciale: 'defense' }), 'endurant');
  assert.equal(styleDeLaCarte({ style: 'Rapide et explosif', familleSpeciale: 'feinte' }), 'ruse');
  // Toute carte du jeu (Île des Lutteurs, avis de recherche) reçoit un style.
  for (const l of [...LUTTEURS, ...habillagesIle().map(trouverLutteur)]) assert.ok(STYLES_LUTTE.includes(styleDeLaCarte(l)), l.id);
});

// Part de chaque famille dans les choix du cerveau fort, sur des situations variées, avec un style donné.
function parts(style: StyleLutte | null): Record<Famille | 'speciale', number> {
  const carte: Partial<DefLutteur> = { actions: ['double_jambe', 'defense', 'feinte', 'contre'], familleSpeciale: 'attaque' };
  const n: Record<string, number> = { attaque: 0, defense: 0, contre: 0, feinte: 0, speciale: 0 };
  let total = 0;
  for (let g = 1; g <= 400; g++) {
    const e = combatTest(carte, carte);
    e.monde = true;
    e.tour = 2 + (g % 8); e.tourGlobal = e.tour;
    e.joueurs[0].score = g % 4; e.joueurs[1].score = (g * 3) % 4;
    const c: Choix = reflechir(e, 0, creerHasard(g), 'fort', style).choix;
    if (c.action === 'lutte' || c.action === 'souffle' || c.action === 'fuite') continue;
    n[ACTIONS[c.action].famille]++;
    if (c.speciale) n.speciale++;
    total++;
  }
  for (const k of Object.keys(n)) n[k] /= total;
  return n as Record<Famille | 'speciale', number>;
}

test('styles : l\'attaquant attaque plus, le contreur contre plus, le rusé feinte plus, le finisseur sort plus son action spéciale', () => {
  const neutre = parts('equilibre');
  const plus = (quoi: string, avec: number, sans: number) => assert.ok(avec > sans + 0.03, `${quoi} : ${avec} pour ${sans} sans style`);
  plus('attaquant', parts('attaquant').attaque, neutre.attaque);
  plus('contreur', parts('contreur').contre, neutre.contre);
  plus('rusé', parts('ruse').feinte, neutre.feinte);
  plus('finisseur', parts('finisseur').speciale, neutre.speciale);
});

test('styles : un style pèse sur les choix sans rendre bête (au dernier tour, même l\'attaquant défend son avance)', () => {
  const carte: Partial<DefLutteur> = { actions: ['double_jambe', 'defense', 'feinte', 'contre'], familleSpeciale: 'attaque' };
  const e = combatTest(carte, carte);
  e.monde = true; e.tour = 10; e.tourGlobal = 10; e.joueurs[0].score = 5; e.joueurs[1].score = 2;
  let attaques = 0;
  const n = 200;
  for (let g = 1; g <= n; g++) if (reflechir(e, 0, creerHasard(g), 'fort', 'attaquant').choix.action === 'double_jambe') attaques++;
  assert.ok(attaques / n < 0.1, `${attaques} attaques sur ${n}`);
});

test('styles : « équilibré » et « sans style » donnent le même choix', () => {
  const e = combatTest();
  e.monde = true;
  for (let g = 1; g <= 20; g++) assert.deepEqual(reflechir(e, 0, creerHasard(g), 'fort', 'equilibre').choix, reflechir(e, 0, creerHasard(g), 'fort', null).choix);
});
