// Carte Personnage, lots B et C (29/11/2026) : 25 quêtes, quêtes du jour et de la semaine, nations
// gagnées avec lui en Carrière, rejeu, exemplaires, buffs, fusion avec une nouvelle action au choix.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NATIONS, REGLES, avecGrade, trouverLutteur, type IdAction } from '../src/moteur';
import { defPossede, depuisSauvegarde, fusionner, gradeDe, nbExemplaires, nouvelleCollection } from '../src/page/collection';
import { PAR_NATION, victoireArene } from '../src/page/arene';
import { ID_PERSONNAGE, creerPersonnage } from '../src/page/personnage';
import {
  NB_QUETES_PERSO, QUETES_PERSO, actionsAChoisir, adversaireRejeu, choisirDeblocage, commencerRejeu, compterNation, iconeRouge,
  nationsARejouer, noterPersonnage,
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

test('Carrière du Personnage (1er/12/2026) : les nations une à une, avec lui seulement ; la Carrière classique ne compte plus', async () => {
  const { carrierePersoFinie, ordreCarrierePerso, prochaineNationPerso, victoireRejeu } = await import('../src/page/personnage-quetes');
  const c = avecPerso();
  const ordre = ordreCarrierePerso();
  assert.equal(ordre.length, 12);
  assert.equal(prochaineNationPerso(c), ordre[0]);
  // Pas d'autre nation tant que les précédentes ne sont pas battues.
  assert.match(commencerRejeu(c, ordre[3])!, /précédentes/);
  assert.deepEqual(nationsARejouer(c), []);
  // 1re nation : 5 victoires, une médaille chacune, puis elle compte pour lui.
  assert.equal(commencerRejeu(c, ordre[0]), null);
  const medailles = c.medailles;
  for (let rang = 0; rang < PAR_NATION; rang++) {
    assert.equal(adversaireRejeu(c)!.rang, rang);
    const r = victoireRejeu(c, h);
    assert.equal(r.finie, rang === PAR_NATION - 1);
  }
  assert.ok(c.medailles > medailles);
  assert.deepEqual(c.personnage!.nations, [ordre[0]]);
  assert.equal(prochaineNationPerso(c), ordre[1]);
  // La Carrière classique n'y touche pas.
  const arene = c.arene;
  victoireArene(c, h);
  assert.equal(c.arene, arene + 1);
  assert.deepEqual(c.personnage!.nations, [ordre[0]]);
  // Les 12 nations battues : sa « mini-saison » est finie, toutes se rejouent (sans recompter).
  c.personnage!.nations = [...ordre];
  c.personnage!.cycleNations = [...ordre];
  assert.ok(carrierePersoFinie(c));
  assert.equal(prochaineNationPerso(c), null);
  assert.deepEqual(nationsARejouer(c), ordre);
  const ex = nbExemplaires(c, ID_PERSONNAGE);
  assert.equal(commencerRejeu(c, ordre[5]), null);
  for (let rang = 0; rang < PAR_NATION; rang++) victoireRejeu(c, h);
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), ex); // déjà comptée : pas d'exemplaire en plus
});

test('les 12 nations : 13 exemplaires (Champion du Monde à la 12e) et les buffs 2, 5, 8, 11, 12', () => {
  const c = avecPerso();
  c.dollars = 1e6; // les fusions coûtent des pièces (04/12/2026)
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

test('Mini-saison du Personnage (1er/12/2026) : 4 étapes après les 12 nations, puis le cycle recommence', async () => {
  const q = await import('../src/page/personnage-quetes');
  const c = avecPerso();
  const ordre = q.ordreCarrierePerso();
  assert.equal(q.etapeMiniSaison(c), null); // cachée tant que les 12 nations ne sont pas battues
  assert.equal(q.creerMiniSaison(c, 1), null);
  assert.equal(q.textePerso(q.scorePerso(c)), 'Nation 0/12');
  c.personnage!.cycleNations = [...ordre];
  c.personnage!.nations = [...ordre];
  assert.equal(q.etapeMiniSaison(c), 0);
  assert.equal(q.textePerso(q.scorePerso(c)), 'Qualif. Mondiaux');
  // Tournoi de l'étape : avec lui, à la bonne taille.
  const t = q.creerMiniSaison(c, 7)!;
  assert.equal(t.lutteurs[0], ID_PERSONNAGE);
  assert.equal(t.lutteurs.length, q.ETAPES_MINI[0].participants);
  assert.equal(t.perso, 0);
  // Place trop basse : étape ratée, on peut recommencer.
  assert.equal(q.noterMiniSaison(c, 0, q.ETAPES_MINI[0].placeMax + 1, h).reussie, false);
  assert.equal(q.etapeMiniSaison(c), 0);
  // Étapes réussies : récompense (pièces, buffs…), étape suivante ; mauvaise étape ignorée.
  const pieces = c.dollars;
  assert.equal(q.noterMiniSaison(c, 0, 1, h).reussie, true);
  assert.ok(c.dollars > pieces);
  assert.equal(q.noterMiniSaison(c, 0, 1, h).reussie, false);
  assert.equal(q.etapeMiniSaison(c), 1);
  q.noterMiniSaison(c, 1, 2, h);
  q.noterMiniSaison(c, 2, 1, h);
  const ex = nbExemplaires(c, ID_PERSONNAGE);
  assert.equal(q.noterMiniSaison(c, 3, 2, h).reussie, false); // Jeux : seule la médaille d'or compte
  const fin = q.noterMiniSaison(c, 3, 1, h);
  assert.ok(fin.reussie && fin.finCycle && fin.cadre);
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), ex + q.ETAPES_MINI[3].recompense.exemplaires!);
  assert.ok(c.classement.cadres.includes(q.CADRE_OLYMPIQUE));
  // Nouveau cycle : la Carrière du Personnage repart de la 1re nation ; les nations déjà comptées restent.
  assert.equal(c.personnage!.cycle, 1);
  assert.deepEqual(c.personnage!.cycleNations, []);
  assert.equal(q.prochaineNationPerso(c), ordre[0]);
  assert.equal(c.personnage!.nations.length, 12);
  assert.equal(q.textePerso(q.scorePerso(c)), 'Nation 0/12 · 🥇×1');
  // Le cadre n'est donné qu'une fois.
  c.personnage!.cycleNations = [...ordre];
  for (let i = 0; i < 3; i++) q.noterMiniSaison(c, i, 1, h);
  assert.equal(q.noterMiniSaison(c, 3, 1, h).cadre, false);
});

test('Carrière du Personnage : une ancienne sauvegarde garde ses nations comme 1er cycle', async () => {
  const { personnageValide } = await import('../src/page/personnage');
  const c = avecPerso();
  const brut = JSON.parse(JSON.stringify(c.personnage));
  brut.nations = ['usa', 'japon'];
  delete brut.cycleNations; delete brut.mini; delete brut.cycle;
  const p = personnageValide(brut)!;
  assert.deepEqual(p.cycleNations, ['usa', 'japon']);
  assert.equal(p.mini, 0);
  assert.equal(p.cycle, 0);
});
