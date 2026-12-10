// Carte Personnage (29/11/2026) : création avec Darius (actions données d'office depuis le 06/12/2026), sauvegarde.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, LUTTEURS, avecGrade, creerCombat, trouverLutteur, verifierDeck, type IdAction } from '../src/moteur';
import { ILLUSTRATIONS_STUDIO } from '../src/page/illustrations-studio';
import { apparenceDe } from '../src/page/portrait';
import { depuisSauvegarde, nbExemplaires, nouvelleCollection, ouvrirBooster, possede } from '../src/page/collection';
import { cartesDuJour, doublesDe } from '../src/page/club';
import {
  ID_PERSONNAGE, TOUTES_ACTIONS, actionsAuto, actionsEnRegle, communesIllustrees, creerPersonnage, defPersonnage, verifierActionsPersonnage,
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

test('création (06/12/2026) : une action de chaque famille, celles de sa carte, données d\'office', () => {
  const c = nouveau(false);
  assert.equal(creerPersonnage(c, 'usa', 'japon'), 'Choisis une illustration.'); // pas une commune
  assert.equal(creerPersonnage(c, SOURCE, 'mars'), 'Choisis ta nation.');
  assert.equal(creerPersonnage(c, SOURCE, 'japon'), null);
  const familles = c.personnage!.actions.map((a) => ACTIONS[a].famille).sort();
  assert.deepEqual(familles, ['attaque', 'contre', 'defense', 'feinte']);
  assert.ok(c.personnage!.actions.every((a) => TOUTES_ACTIONS.includes(a)));
  assert.equal(nbExemplaires(c, ID_PERSONNAGE), 1);
  assert.ok(possede(c, ID_PERSONNAGE));
  assert.equal(creerPersonnage(c, SOURCE, 'japon'), 'Ton personnage est déjà créé.');
  // Pour chacune des 48 cartes : 4 actions permises, une par famille, celles de la carte quand elle en a.
  for (const l of communesIllustrees()) {
    const auto = actionsAuto(l.id);
    assert.equal(verifierActionsPersonnage(l.id, auto, 4), null, l.id);
    assert.equal(new Set(auto.map((a) => ACTIONS[a].famille)).size, 4, l.id);
    for (const a of auto) {
      const deLaCarte = l.actions.find((x) => ACTIONS[x].famille === ACTIONS[a].famille && TOUTES_ACTIONS.includes(x));
      if (deLaCarte) assert.equal(a, deLaCarte, `${l.id} : ${a}`);
    }
  }
});

test('ancien personnage à 3 actions : complété d\'office au chargement (plus de 4e action à choisir)', () => {
  const c = nouveau(true);
  creerPersonnage(c, SOURCE, 'japon');
  const ancien = { ...JSON.parse(JSON.stringify(c)), personnage: { ...c.personnage, actions: TROIS, victoires: 3 } };
  const r = depuisSauvegarde(ancien);
  assert.equal(r.personnage!.actions.length, 4);
  assert.deepEqual(r.personnage!.actions.slice(0, 3), TROIS);
  assert.equal(ACTIONS[r.personnage!.actions[3]].famille, 'contre'); // la famille qui manquait
  assert.equal(r.personnage!.victoires, 3);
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
  // Personnage à 3 actions (avant le 06/12/2026) : complété d'office, il entre dans la collection.
  const a3 = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), personnage: { ...c.personnage, actions: TROIS }, exemplaires: {}, tutorielFini: false });
  assert.deepEqual(a3.personnage!.actions, [...TROIS, 'relance']); // la moins chère de la famille qui manque (Relance à 5 depuis le 09/12/2026)
  assert.equal(nbExemplaires(a3, ID_PERSONNAGE), 1);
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
  assert.match(creerPersonnage(c, SOURCE, 'japon', [...TROIS, 'bras_tire'])!, /réservées/);
  assert.equal(creerPersonnage(c, SOURCE, 'japon'), null);
  // Un personnage avec des actions de Champion (créé avant le 30/11/2026) : remis en règle au chargement,
  // ses autres choix et sa progression gardés.
  const ancien = { ...JSON.parse(JSON.stringify(c)), personnage: { ...c.personnage, actions: ['tour_hanche', 'matraquage', 'relance', 'feinte'], victoires: 12, deblocages: ['cravate', 'parade', 'esquive'] } };
  const r = depuisSauvegarde(ancien);
  assert.deepEqual(r.personnage!.actions, ['relance', 'feinte', 'matraquage', 'simple_jambe']); // la Relance est une action de sa carte depuis les quatre familles (10/12/2026) : gardée en premier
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
