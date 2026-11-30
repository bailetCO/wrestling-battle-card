// Carte Personnage (29/11/2026) : création avec Darius, 4e action après le tutoriel, sauvegarde.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_SPECIALES, LUTTEURS, avecGrade, creerCombat, trouverLutteur, verifierDeck, type IdAction } from '../src/moteur';
import { ILLUSTRATIONS_STUDIO } from '../src/page/illustrations-studio';
import { apparenceDe } from '../src/page/portrait';
import { depuisSauvegarde, nbExemplaires, nouvelleCollection, ouvrirBooster, possede } from '../src/page/collection';
import { cartesDuJour, doublesDe } from '../src/page/club';
import {
  ID_PERSONNAGE, TOUTES_ACTIONS, actionsEnRegle, attendQuatriemeAction, choisirQuatriemeAction, communesIllustrees, creerPersonnage, defPersonnage, verifierActionsPersonnage,
} from '../src/page/personnage';

const SOURCE = 'usa-explosif'; // Logan Steelvern, commune USA, famille spéciale « attaque »
const TROIS: IdAction[] = ['german_suplex', 'sprawl', 'feinte'];

function nouveau(tutorielFini = false) {
  const c = nouvelleCollection();
  c.coach = 'Corentin';
  c.tutorielFini = tutorielFini;
  return c;
}

test('le choix des illustrations : les 48 cartes communes illustrées', () => {
  const l = communesIllustrees();
  assert.equal(l.length, 48);
  assert.ok(l.every((x) => x.rarete === 'commune' && ILLUSTRATIONS_STUDIO[x.id]));
});

test('création avant le tutoriel : 3 actions, la carte attend sa 4e action et ne combat pas encore', () => {
  const c = nouveau(false);
  assert.equal(creerPersonnage(c, SOURCE, 'japon', ['german_suplex', 'sprawl']), 'Choisis exactement 3 actions.');
  assert.equal(creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'contre']), 'Choisis exactement 3 actions.');
  assert.match(creerPersonnage(c, SOURCE, 'japon', ['defense', 'feinte', 'contre'])!, /famille de l'action spéciale/);
  assert.equal(creerPersonnage(c, SOURCE, 'japon', ['sprawl', 'sprawl', 'german_suplex']), 'Chaque action ne peut être prise qu\'une fois.');
  assert.equal(creerPersonnage(c, 'usa', 'japon', TROIS), 'Choisis une illustration.'); // pas une commune
  assert.equal(creerPersonnage(c, SOURCE, 'mars', TROIS), 'Choisis ta nation.');
  assert.equal(creerPersonnage(c, SOURCE, 'japon', TROIS), null);
  assert.ok(attendQuatriemeAction(c));
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 0);
  assert.equal(possede(c, ID_PERSONNAGE), false);
  assert.ok(!CARTES_SPECIALES.some((l) => l.id === ID_PERSONNAGE));
  assert.equal(creerPersonnage(c, SOURCE, 'japon', TROIS), 'Ton personnage est déjà créé.');
  // La 4e action attend la fin du tutoriel.
  assert.equal(choisirQuatriemeAction(c, 'contre'), 'Termine d\'abord le tutoriel.');
  c.tutorielFini = true;
  assert.equal(choisirQuatriemeAction(c, 'sprawl'), 'Choisis une autre action.');
  assert.equal(choisirQuatriemeAction(c, 'contre'), null);
  assert.equal(attendQuatriemeAction(c), false);
  assert.equal(choisirQuatriemeAction(c, 'parade'), 'Ton personnage a déjà ses 4 actions.');
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1);
  assert.ok(possede(c, ID_PERSONNAGE));
});

test('création après le tutoriel : les 4 actions tout de suite', () => {
  const c = nouveau(true);
  assert.equal(creerPersonnage(c, SOURCE, 'japon', TROIS), 'Choisis exactement 4 actions.');
  assert.equal(creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'contre']), null);
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1);
  assert.equal(attendQuatriemeAction(c), false);
});

test('la carte : pseudo, nation choisie, chiffres et style de la commune, illustrations de la commune', () => {
  const c = nouveau(true);
  creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'contre']);
  const s = trouverLutteur(SOURCE);
  const p = trouverLutteur(ID_PERSONNAGE);
  assert.equal(p.nom, 'Corentin');
  assert.equal(p.nation, 'japon');
  assert.equal(p.origine, 'Japon');
  assert.equal(p.rarete, 'commune');
  assert.deepEqual([p.enduranceMax, p.force, p.recuperation, p.style, p.familleSpeciale], [s.enduranceMax, s.force, s.recuperation, s.style, s.familleSpeciale]);
  assert.deepEqual(p.actions, [...TROIS, 'contre']);
  assert.equal(verifierDeck(p, p.actions), null);
  // Même illustration que la commune, à chaque niveau (fusions comprises).
  assert.deepEqual(apparenceDe(p).images, apparenceDe(s).images);
  // Elle combat comme les autres cartes, et monte en grade comme une commune.
  assert.ok(creerCombat(avecGrade(p, 1), trouverLutteur('japon')));
  assert.equal(avecGrade(p, 2).niveau, 'rare');
});

test('jamais dans les boosters ni dans les échanges', () => {
  const c = nouveau(true);
  creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'contre']);
  c.exemplaires[ID_PERSONNAGE] = 3; // des doubles (gagnés en Carrière) ne s'échangent pas
  let graine = 1;
  const h = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 300; i++) assert.ok(!ouvrirBooster(c, h).cartes.includes(ID_PERSONNAGE));
  assert.ok(!(ID_PERSONNAGE in doublesDe(c)));
  assert.ok(!cartesDuJour('2026-11-29').some((x) => x.id === ID_PERSONNAGE));
  assert.ok(!LUTTEURS.some((l) => l.id === ID_PERSONNAGE));
});

test('sauvegarde : le personnage se relit, une sauvegarde abîmée est ignorée, un autre joueur ne le voit pas', () => {
  const c = nouveau(true);
  creerPersonnage(c, SOURCE, 'georgie', [...TROIS, 'contre']);
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relue.personnage, c.personnage);
  assert.equal(nbExemplaires(relue, ID_PERSONNAGE), 1);
  assert.equal(trouverLutteur(ID_PERSONNAGE).origine, 'Géorgie');
  // Personnage à 3 actions : relu tel quel, sans exemplaire.
  const a3 = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), personnage: { ...c.personnage, actions: TROIS }, tutorielFini: false });
  assert.deepEqual(a3.personnage!.actions, TROIS);
  assert.equal(nbExemplaires(a3, ID_PERSONNAGE), 0);
  assert.ok(!CARTES_SPECIALES.some((l) => l.id === ID_PERSONNAGE));
  // Données abîmées ou trichées : pas de personnage.
  for (const p of [{ source: 'usa', nation: 'japon', actions: [...TROIS, 'contre'] }, { source: SOURCE, nation: 'japon', actions: ['defense', 'parade', 'feinte', 'contre'] }, { source: SOURCE, nation: 'japon', actions: [...TROIS, 'contre', 'parade'] }, 'n\'importe quoi']) {
    const x = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), personnage: p });
    assert.equal(x.personnage, null);
    assert.equal(nbExemplaires(x, ID_PERSONNAGE), 0);
  }
  // Un autre joueur sur le même téléphone (nouvelle collection) : la carte n'est plus connue.
  nouvelleCollection();
  assert.throws(() => trouverLutteur(ID_PERSONNAGE));
});

test('anciennes sauvegardes : pas de personnage, tutoriel considéré comme fini s\'il reste une trace', () => {
  const vierge = depuisSauvegarde({ coach: 'Ancien' });
  assert.equal(vierge.personnage, null);
  assert.equal(vierge.tutorielFini, false);
  assert.ok(depuisSauvegarde({ coach: 'Ancien', victoires: 3 }).tutorielFini);
  assert.ok(depuisSauvegarde({ coach: 'Ancien', bonusTutoriel: true }).tutorielFini);
  assert.ok(depuisSauvegarde({ coach: 'Ancien', quetes: { jour: '', liste: [], uniques: ['u-tutoriel'] } }).tutorielFini);
  assert.ok(depuisSauvegarde({ coach: 'Ancien', tutorielFini: true }).tutorielFini);
});

test('le pseudo donne son nom à la carte', () => {
  const c = nouveau(true);
  creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'contre']);
  assert.equal(defPersonnage(c.personnage, 'Nouveau nom')!.nom, 'Nouveau nom');
});

test('actions (30/11/2026) : choix libre parmi les 15 actions ordinaires, jamais d\'action de Champion du Monde', () => {
  assert.match(verifierActionsPersonnage(SOURCE, ['changement_niveau', 'tour_hanche', 'simple_jambe'], 3)!, /réservées aux Champions/);
  assert.equal(verifierActionsPersonnage(SOURCE, ['german_suplex', 'matraquage', 'relance', 'contre'], 4), null); // aucune action de sa carte : permis
  assert.ok(!TOUTES_ACTIONS.includes('cravate') && TOUTES_ACTIONS.length === 15);
  const c = nouveau(false);
  assert.equal(creerPersonnage(c, SOURCE, 'japon', TROIS), null);
  c.tutorielFini = true;
  assert.match(choisirQuatriemeAction(c, 'bras_tire')!, /réservées/);
  // Un personnage avec des actions de Champion (créé avant le 30/11/2026) : remis en règle au chargement,
  // ses autres choix et sa progression gardés.
  const ancien = { ...JSON.parse(JSON.stringify(c)), personnage: { ...c.personnage, actions: ['tour_hanche', 'matraquage', 'relance', 'feinte'], victoires: 12, deblocages: ['cravate', 'parade', 'esquive'] } };
  const r = depuisSauvegarde(ancien);
  assert.deepEqual(r.personnage!.actions, ['feinte', 'matraquage', 'relance', 'simple_jambe']);
  assert.equal(r.personnage!.victoires, 12);
  assert.deepEqual(r.personnage!.deblocages, ['parade', 'esquive']);
  assert.equal(verifierActionsPersonnage(SOURCE, actionsEnRegle(SOURCE, ['feinte', 'bras_tire', 'contre']), 3), null);
});

test('puissance affichée de la carte Personnage : celle de sa commune d\'origine (avant : « · »)', async () => {
  const { puissanceDe } = await import('../src/page/ecrans/filtres');
  const c = nouveau(true);
  creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'contre']);
  const d = defPersonnage(c.personnage, 'Coco')!;
  const p = puissanceDe(d, 'commune');
  assert.equal(typeof p, 'number');
  assert.equal(p, puissanceDe(trouverLutteur(SOURCE), 'commune'));
});
