// Version 0.70.0 (03/12/2026, choix de Corentin) : toute récompense obtenue passe par l'animation
// d'ouverture (buffs, styles, cadres, badges, pièces, pass, fragments…), les tuiles et modes qui s'ouvrent
// ont leur écran « Débloqué ! », le combat classé donne 8 boosters par jour et les compteurs du jour sont
// à la fin des Quêtes du jour.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, creerHasard } from '../src/moteur';
import { depuisSauvegarde, joindreObjets, lignesBoostersDuJour, nouvelleCollection, objetBuff, prendreBoostersDuJour } from '../src/page/collection';
import { donner } from '../src/page/quetes';
import { cloturerMois } from '../src/page/classement';
import { appliquerPortefeuille } from '../src/page/portefeuille';
import { deblocagesOuverts, nouveauxDeblocages, noterDeblocage } from '../src/page/menu';
import { ajouterCredit } from '../functions/src/regles';
import { creditEvenement, idCreditEvenement, nouvelEvenement } from '../functions/src/evenements-regles';

const lire = (f: string) => readFileSync(new URL(`../src/page/${f}`, import.meta.url), 'utf8');
const T0 = new Date('2026-12-03T12:00:00Z');

test('combat classé : 8 boosters par jour (0.70.0)', () => {
  assert.equal(REGLES.collection.boostersParJour.classe, 8);
});

test('joindreObjets : objets et pièces (avec leur motif) rangés dans le premier paquet', () => {
  const seul = joindreObjets([], [objetBuff(5)], 3, 'Récompense de quête');
  assert.equal(seul.length, 1);
  assert.equal(seul[0].type, 'recompense');
  assert.deepEqual(seul[0].objets?.map((o) => o.titre), ['Buff +5 %']);
  assert.equal(seul[0].dollars, 3);
  assert.equal(seul[0].motifDollars, 'Récompense de quête');
  assert.deepEqual(joindreObjets([], []), [], 'rien à donner : rien à ouvrir');
});

test('quêtes : pièces et médailles révélées à l\'ouverture', () => {
  const c = nouvelleCollection();
  const r = donner(c, { dollars: 20, medailles: 2 }, creerHasard(1));
  assert.equal(r.boosters.length, 1);
  assert.equal(r.boosters[0].dollars, 20);
  assert.equal(r.boosters[0].medailles, 2);
  assert.equal(r.boosters[0].motifDollars, 'Récompense de quête');
});

test('classement : cadre de saison et badge révélés avec les boosters', () => {
  const c = nouvelleCollection();
  c.classement.enAttente.push({ mois: '2026-11', points: 50, division: 1 });
  const r = cloturerMois(c, '2026-11', true, creerHasard(2))!;
  const titres = r.boosters.flatMap((b) => b.objets ?? []).map((o) => o.titre);
  assert.ok(titres.some((t) => t.startsWith('Cadre « Saison')), titres.join(' | '));
  assert.ok(titres.some((t) => t.startsWith('Badge') && t.includes('Top 10')));
});

test('cadeau d\'événement : buff et pièces dans la boîte, gardés par la sauvegarde', () => {
  const c = nouvelleCollection();
  const e = nouvelEvenement({ cadeau: 'buff-5', titre: 'Cadeau', quantite: 1, carte: '', heures: 24 }, 'e-anim', T0);
  appliquerPortefeuille(c, ajouterCredit(null, creditEvenement(e), idCreditEvenement(e.id), T0));
  const r = c.aOuvrir.find((x) => x.evenement === e.id)!;
  assert.ok(r.boosters[0].objets?.some((o) => o.titre === 'Buff +5 %'));
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relu.aOuvrir.find((x) => x.evenement === e.id)?.boosters[0].objets, r.boosters[0].objets);
  const abime = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), aOuvrir: [{ ...r, boosters: [{ ...r.boosters[0], objets: [{ icone: '../x', titre: 'y' }] }] }] });
  assert.equal(abime.aOuvrir.length, 0, 'objet abîmé : récompense ignorée');
});

test('« Débloqué ! » : annoncé une fois quand une tuile ou un mode s\'ouvre', () => {
  const c = nouvelleCollection();
  assert.deepEqual(nouveauxDeblocages(c).map((d) => d.id), [], 'au départ : rien (Combat et Collection sont là)');
  c.histoire.etape = REGLES.menu.etapeTuile.club;
  const n = nouveauxDeblocages(c);
  assert.ok(n.some((d) => d.id === 'tuile:club' && d.lien === '#club'));
  for (const d of n) noterDeblocage(c, d.id);
  assert.deepEqual(nouveauxDeblocages(c), []);
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(nouveauxDeblocages(relu), [], 'gardé par la sauvegarde');
});

test('« Débloqué ! » : une sauvegarde d\'avant la 0.70.0 n\'annonce pas ce qui était déjà ouvert', () => {
  const c = nouvelleCollection();
  c.histoire.etape = 20;
  const brut = JSON.parse(JSON.stringify(c));
  delete brut.deblocagesVus;
  const relu = depuisSauvegarde(brut);
  assert.deepEqual(nouveauxDeblocages(relu), []);
  assert.ok(deblocagesOuverts(relu).length > 5);
});

test('Quêtes du jour : bloc « Boosters du jour » (Tapis Libre, Carrière, classé, consolation) en bandeau sous les quêtes', () => {
  const c = nouvelleCollection();
  prendreBoostersDuJour(c, { type: 'classe' }, 3, '2026-12-03');
  const l = lignesBoostersDuJour(c, '2026-12-03');
  assert.deepEqual(l.map((x) => [x.pris, x.plafond]), [[0, 3], [0, 5], [3, 8], [0, 3]]);
  const src = lire('ecrans/progression.ts');
  // Une page (19/12/2026) : le bandeau suit les 3 quêtes, sa règle passe dans la colonne de droite.
  assert.match(src, /quetes-jour">\$\{lignes\}<\/ol>\s*\$\{blocBoostersDuJour\(\)\}/, 'sous les quêtes');
  assert.match(src, /\$\{noteBoostersDuJour\(\)\}<\/section>/, 'règle à droite');
});

test('écrans : buff acheté, style Noël, fragment, pass débloqué et transfert s\'ouvrent avec l\'animation', () => {
  const club = lire('ecrans/club.ts');
  assert.match(club, /revelerPaquet\(\{ titre: 'Buff acheté'/);
  // Style Noël du Marché de Noël (0.95.0, en jetons) : même animation, passée par la Boutique (revelerPaquet).
  assert.match(lire('ecrans/marche-noel.ts'), /reveler\('Marché de Noël', marquerNoel\(joindreObjets/);
  assert.match(club, /brancherMarche\(zoneNoel, jourDe\(\), refaire, \(titre, boosters, suite\) => revelerPaquet\(/);
  assert.match(club, /revelerPaquet\(\{ titre: 'Transfert réussi'/);
  assert.match(lire('ecrans/collection.ts'), /revelerPaquet\(\{ titre: 'Double transformé'/);
  assert.match(lire('ecrans/pass.ts'), /revelerPaquet\(\{ titre: `\$\{P\(\)\.nom\} débloqué`/);
  assert.match(lire('ecrans/accueil.ts'), /annoncerDeblocages\(\)/);
  assert.match(lire('ecrans/fin.ts'), /type: 'objet'/);
});
