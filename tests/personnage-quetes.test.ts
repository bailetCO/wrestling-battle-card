// Carte Personnage, lots B et C (29/11/2026) : 25 quêtes, quêtes du jour et de la semaine, nations
// gagnées avec lui en Carrière, rejeu, exemplaires, buffs, fusion avec une nouvelle action au choix.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NATIONS, REGLES, avecGrade, trouverLutteur, type IdAction } from '../src/moteur';
import { defPossede, depuisSauvegarde, fusionner, gradeDe, nbExemplaires, nouvelleCollection } from '../src/page/collection';
import { PAR_NATION, etapeArene, nationsArene, victoireArene } from '../src/page/arene';
import { ID_PERSONNAGE, creerPersonnage } from '../src/page/personnage';
import {
  NB_QUETES_PERSO, QUETES_PERSO, actionsAChoisir, adversaireRejeu, choisirDeblocage, commencerRejeu, compterNation, iconeRouge,
  nationLanceeAvecLui, nationsARejouer, noterPersonnage, suivreCarriere, victoireRejeu,
} from '../src/page/personnage-quetes';
import type { EvenementQuete } from '../src/page/quetes';

const P = REGLES.personnage;
let graine = 7;
const h = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);

function avecPerso() {
  const c = nouvelleCollection();
  c.coach = 'Corentin';
  c.tutorielFini = true;
  assert.equal(creerPersonnage(c, 'usa-explosif', 'japon', ['german_suplex', 'sprawl', 'feinte', 'contre']), null);
  return c;
}

const combat = (o: Partial<Extract<EvenementQuete, { type: 'combat' }>> = {}): EvenementQuete => ({
  type: 'combat', mode: 'arene', gagne: true, niveau: 'normal', auto: false, tombe: false, ecart: 0, points: 4, nation: 'japon',
  niveauCarte: 'commune', feintes: 0, contres: 0, champion: false, lutteur: ID_PERSONNAGE, periodesPerdues: 1, ...o,
});

test('25 quêtes, chiffres dans la configuration, récompenses : pièces, boosters, buffs', () => {
  assert.equal(NB_QUETES_PERSO, 25);
  assert.equal(new Set(QUETES_PERSO.map((q) => q.id)).size, 25);
  assert.deepEqual(QUETES_PERSO.filter((q) => q.recompense.buff).map((q) => [q.id, q.recompense.buff]), [['rival', 1], ['victoires-25', 2], ['champion', 5]]);
  assert.ok(QUETES_PERSO.every((q) => q.titre && q.objectif));
});

test('les quêtes avancent dans l\'ordre, seulement avec le personnage', () => {
  const c = avecPerso();
  const dollars = c.dollars;
  // Une victoire avec une autre carte : rien.
  assert.deepEqual(noterPersonnage(c, combat({ lutteur: 'usa' }), h, '2026-11-30'), []);
  assert.equal(c.personnage!.quete, 0);
  // Quête 1 : une victoire avec lui (et rien d'autre : une seule quête par événement).
  const g = noterPersonnage(c, combat(), h, '2026-11-30');
  assert.deepEqual(g.map((x) => x.titre), ['Première victoire']);
  assert.equal(c.dollars, dollars + 20);
  assert.equal(c.personnage!.quete, 1);
  // Quête 2 : régler ses actions (pas celles d'une autre carte).
  noterPersonnage(c, { type: 'deck', lutteur: 'usa' }, h, '2026-11-30');
  assert.equal(c.personnage!.quete, 1);
  noterPersonnage(c, { type: 'deck', lutteur: ID_PERSONNAGE }, h, '2026-11-30');
  assert.equal(c.personnage!.quete, 2);
  // Quête 3 : Carrière (un entraînement ne compte pas).
  noterPersonnage(c, combat({ mode: 'rapide' }), h, '2026-11-30');
  assert.equal(c.personnage!.quete, 2);
  const b = noterPersonnage(c, combat(), h, '2026-11-30');
  assert.equal(c.personnage!.quete, 3);
  assert.equal(b.find((x) => x.titre === 'Premier pas en Carrière')!.boosters.length, 1);
  // Quête 4 : 10 points dans un même combat (pas en cumul).
  noterPersonnage(c, combat({ points: 6, gagne: false }), h, '2026-11-30');
  noterPersonnage(c, combat({ points: 6, gagne: false }), h, '2026-11-30');
  assert.equal(c.personnage!.quete, 3);
  noterPersonnage(c, combat({ points: 11, gagne: false }), h, '2026-11-30');
  assert.equal(c.personnage!.quete, 4);
  // Quête 5 : 3 entraînements gagnés (cumul).
  for (let i = 0; i < 2; i++) noterPersonnage(c, combat({ mode: 'rapide' }), h, '2026-11-30');
  assert.equal(c.personnage!.quete, 4);
  noterPersonnage(c, combat({ mode: 'rapide' }), h, '2026-11-30');
  assert.equal(c.personnage!.quete, 5);
});

test('quêtes du jour et de la semaine : remises à zéro, récompensées une fois', () => {
  const c = avecPerso();
  const d0 = c.dollars;
  noterPersonnage(c, combat({ lutteur: 'usa' }), h, '2026-11-30');
  noterPersonnage(c, combat({ points: 9, gagne: false }), h, '2026-11-30');
  noterPersonnage(c, combat({ points: 9 }), h, '2026-11-30'); // 2e victoire ? non : 1 victoire, 18 points
  assert.deepEqual(c.personnage!.jour.faites, [false, true]);
  noterPersonnage(c, combat({ points: 0 }), h, '2026-11-30');
  assert.deepEqual(c.personnage!.jour.faites, [true, true]);
  assert.ok(c.dollars - d0 >= P.jour[0].recompense.dollars! + P.jour[1].recompense.dollars!);
  // Pas de double récompense du jour.
  const encore = noterPersonnage(c, combat({ points: 20 }), h, '2026-11-30');
  assert.ok(!encore.some((x) => x.titre.startsWith('Du jour')));
  // Lendemain : tout repart de zéro.
  noterPersonnage(c, combat({ lutteur: 'usa' }), h, '2026-12-01');
  assert.deepEqual(c.personnage!.jour.faites, [false, false]);
  // La semaine : 10 victoires avec lui.
  const c2 = avecPerso();
  for (let i = 0; i < P.semaine.but - 1; i++) noterPersonnage(c2, combat(), h, '2026-11-30');
  assert.equal(c2.personnage!.semaine.faite, false);
  c2.grades[ID_PERSONNAGE] = 5; // l'exemplaire de la semaine : seulement une fois Champion du Monde
  const avant = nbExemplaires(c2, ID_PERSONNAGE);
  const g = noterPersonnage(c2, combat(), h, '2026-11-30');
  const semaine = g.find((x) => x.titre.startsWith('De la semaine'))!;
  assert.ok(semaine);
  assert.match(semaine.texte, /1 exemplaire de ton lutteur/);
  assert.equal(nbExemplaires(c2, ID_PERSONNAGE), avant + 1); // 30/11/2026 (audit P5)
  assert.ok(semaine.boosters.some((b) => b.cartes.includes(ID_PERSONNAGE)));
  assert.equal(c2.personnage!.semaine.faite, true);
});

test('Carrière : une nation compte si ses 5 combats sont gagnés avec lui ; changer de carte la fait sauter', () => {
  const c = avecPerso();
  const n0 = nationsArene(c)[0].id;
  // Les 5 combats avec lui.
  for (let rang = 0; rang < PAR_NATION; rang++) {
    const e = etapeArene(c);
    victoireArene(c, h);
    const r = suivreCarriere(c, e.nation!.id, e.rang, ID_PERSONNAGE);
    if (rang < PAR_NATION - 1) { assert.equal(r, null); if (rang > 0) assert.equal(nationLanceeAvecLui(c), n0); }
    else assert.equal(r!.exemplaires, 0); // 1re nation : sa carte de départ compte comme 1er exemplaire (Champion à la 12e)
  }
  assert.deepEqual(c.personnage!.nations, [n0]);
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1);
  // Nation suivante : commencée avec lui, puis une autre carte : elle ne compte pas.
  const n1 = etapeArene(c).nation!.id;
  for (let rang = 0; rang < PAR_NATION; rang++) {
    const e = etapeArene(c);
    victoireArene(c, h);
    assert.equal(suivreCarriere(c, e.nation!.id, e.rang, rang === 2 ? 'usa' : ID_PERSONNAGE), null);
  }
  assert.ok(!c.personnage!.nations.includes(n1));
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1);
  // Elle peut être rejouée avec lui.
  assert.deepEqual(nationsARejouer(c), [n1]);
});

test('rejeu d\'une nation déjà battue : 5 victoires avec lui, une médaille chacune, puis elle compte', () => {
  const c = avecPerso();
  for (let i = 0; i < PAR_NATION; i++) victoireArene(c, h); // nation battue avec d'autres cartes
  const n = nationsARejouer(c)[0];
  assert.ok(n);
  assert.equal(commencerRejeu(c, 'mars'), 'Cette nation ne peut pas être rejouée.');
  assert.equal(commencerRejeu(c, n), null);
  const medailles = c.medailles;
  for (let i = 0; i < PAR_NATION; i++) {
    const a = adversaireRejeu(c)!;
    assert.equal(a.rang, i);
    assert.equal(a.niveau, REGLES.arene.niveaux[i]);
    const r = victoireRejeu(c, h);
    assert.equal(r.finie, i === PAR_NATION - 1);
  }
  assert.equal(c.medailles, medailles + PAR_NATION);
  assert.deepEqual(c.personnage!.nations, [n]);
  assert.equal(c.personnage!.rejeu, null);
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1);
  assert.deepEqual(nationsARejouer(c), []);
});

test('les 12 nations : 13 exemplaires (Champion du Monde à la 12e) et les buffs 2, 5, 8, 11, 12', () => {
  const c = avecPerso();
  for (const n of NATIONS) compterNation(c, n.id);
  assert.equal(compterNation(c, NATIONS[0].id), null); // une nation ne compte qu'une fois
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1 + 0 + 10 + 2); // 1re nation 0, puis 1, la 12e 2
  assert.deepEqual(c.buffs, { 1: 2, 2: 2, 5: 1 });
  // Fusions jusqu'à Champion du Monde, avec une nouvelle action au choix à chaque niveau.
  // Au choix parmi les actions ordinaires, jamais une action de Champion du Monde.
  const choix: IdAction[] = ['parade', 'double_jambe', 'esquive', 'grande_projection'];
  for (let k = 0; k < 4; k++) {
    assert.equal(actionsAChoisir(c), 0);
    assert.equal(fusionner(c, ID_PERSONNAGE), null);
    assert.equal(actionsAChoisir(c), 1);
    assert.match(choisirDeblocage(c, 'sprawl')!, /n'a pas encore/);
    assert.match(choisirDeblocage(c, 'cravate')!, /réservées/);
    assert.equal(choisirDeblocage(c, choix[k]), null);
  }
  assert.equal(gradeDe(c, ID_PERSONNAGE), 5);
  const d = defPossede(c, ID_PERSONNAGE);
  assert.equal(d.niveau, 'champion');
  for (const a of choix) assert.ok(d.actionsPossibles.includes(a), a);
  assert.equal(d.actionsPossibles.length, 8);
  assert.equal(d.couts?.parade, 2); // action débloquée : 1 d'endurance de moins
  // Bonus de fusion comme une commune devenue Champion du Monde.
  const s = trouverLutteur('usa-explosif');
  assert.equal(d.force, avecGrade({ ...s }, 5).force);
});

test('les quêtes de niveau et de nations se valident d\'un coup quand c\'est déjà fait ; icône rouge à 75 %', () => {
  const c = avecPerso();
  c.personnage!.quete = 6; // « Battre 1 nation »
  for (const n of NATIONS.slice(0, 2)) compterNation(c, n.id);
  const g = noterPersonnage(c, { type: 'etat' }, h, '2026-11-30');
  assert.deepEqual(g.map((x) => x.titre), ['Une nation au tapis']);
  assert.equal(c.personnage!.quete, 7); // la suivante attend un combat
  assert.equal(iconeRouge(c), false);
  c.personnage!.quete = Math.ceil(NB_QUETES_PERSO * P.seuilIconeRouge);
  assert.equal(iconeRouge(c), true);
});

test('sauvegarde : quêtes, nations, rejeu, jour, semaine et buffs se relisent ; données trichées ignorées', () => {
  const c = avecPerso();
  compterNation(c, 'iran');
  c.personnage!.quete = 4; c.personnage!.progres = 2; c.personnage!.victoires = 9;
  c.personnage!.rejeu = { nation: 'japon', rang: 3 };
  c.personnage!.carriere = { nation: 'usa', propre: true };
  noterPersonnage(c, combat({ points: 3 }), h, '2026-11-30');
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(r.personnage, c.personnage);
  assert.deepEqual(r.buffs, c.buffs);
  const t = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), buffs: { 1: -4, 2: 'x', 5: 2.7, 99: 5 }, personnage: { ...c.personnage, nations: ['mars', 'iran', 'iran'], quete: 400, rejeu: { nation: 'mars', rang: 2 } } });
  assert.deepEqual(t.buffs, { 1: 0, 2: 0, 5: 2 });
  assert.deepEqual(t.personnage!.nations, ['iran']);
  assert.equal(t.personnage!.quete, 25);
  assert.equal(t.personnage!.rejeu, null);
});
