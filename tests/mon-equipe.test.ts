// Mon équipe (étape 3, 04/12/2026) : places ouvertes par le mode histoire, coach (carte Personnage par
// défaut), bonus d'équipe (nation, famille spéciale, série ; paliers 2/4/6 cartes), sauvegarde.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { ETAPES } from '../src/page/histoire';
import { ajouterEquipe, avecBonusEquipe, bonusEquipe, choisirCoach, coachDe, equipeDe, placesEquipe, remplacerEquipe, retirerEquipe, utiliserCarte, changerEquipeActive, equipeActive, equipeNumero, equipeOuverte, estEquipeDuChampionnat, suivreChangementChampionnat } from '../src/page/mon-equipe';

const E = REGLES.equipe;
const etapeApres = (id: string) => ETAPES.findIndex((e) => e.id === id) + 1;

function collection(ids: string[]) {
  const c = nouvelleCollection();
  c.exemplaires = Object.fromEntries(ids.map((id) => [id, 1]));
  return c;
}

test('places : 3 au départ, la 4e et la 5e ouvertes par les quêtes du mode histoire', () => {
  const c = collection([]);
  assert.equal(placesEquipe(c), E.placesDepart);
  c.histoire.etape = etapeApres(E.quetesPlaces[0]);
  assert.equal(placesEquipe(c), E.placesDepart + 1);
  c.histoire.passees = [E.quetesPlaces[0]]; // quête passée : pas encore réussie
  assert.equal(placesEquipe(c), E.placesDepart);
  c.histoire.passees = [];
  c.histoire.etape = 999;
  assert.equal(placesEquipe(c), E.places);
});

test('ajouter, retirer, plus de place, coach jamais dans l\'équipe', () => {
  const ids = LUTTEURS.slice(0, 6).map((l) => l.id);
  const c = collection(ids);
  assert.equal(coachDe(c), ids[0]); // pas de personnage : la première carte possédée
  assert.match(ajouterEquipe(c, ids[0])!, /coach/);
  for (const id of ids.slice(1, 4)) assert.equal(ajouterEquipe(c, id), null);
  assert.match(ajouterEquipe(c, ids[4])!, /Plus de place/);
  assert.match(ajouterEquipe(c, ids[1])!, /déjà/);
  assert.match(ajouterEquipe(c, 'inconnu')!, /possèdes pas/);
  retirerEquipe(c, ids[1]);
  assert.deepEqual(equipeDe(c), ids.slice(2, 4));
  // Une carte de l'équipe devenue coach quitte l'équipe.
  assert.equal(choisirCoach(c, ids[2]), null);
  assert.equal(coachDe(c), ids[2]);
  assert.deepEqual(equipeDe(c), [ids[3]]);
});

test('ancienne sauvegarde : l\'équipe part de Mon Club ; sauvegarde relue', () => {
  const ids = LUTTEURS.slice(0, 5).map((l) => l.id);
  const c = collection(ids);
  c.club = ids;
  assert.deepEqual(equipeDe(c), ids.slice(0, E.placesDepart));
  retirerEquipe(c, ids[0]);
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(equipeDe(relue), ids.slice(1, E.placesDepart));
  assert.deepEqual(relue.club, ids); // Mon Club ne change pas
});

test('bonus d\'équipe : un palier par famille (2, 4, 6 cartes), les familles s\'additionnent', () => {
  assert.deepEqual(E.paliers.map((p) => [p.cartes, p.bonus]), [[2, 2], [4, 4], [6, 7]]);
  const nation = LUTTEURS[0].nation;
  const memes = LUTTEURS.filter((l) => l.nation === nation).slice(0, 4).map((l) => l.id);
  const b = bonusEquipe(memes);
  const fNation = b.familles.find((f) => f.famille === 'nation')!;
  assert.equal(fNation.cartes, 4);
  assert.equal(fNation.palier, 2);
  assert.equal(fNation.bonus, 4);
  const fSerie = b.familles.find((f) => f.famille === 'serie')!;
  assert.equal(fSerie.valeur, 'base');
  assert.equal(b.total, b.familles.reduce((n, f) => n + f.bonus, 0));
  // Une seule carte : aucun palier.
  assert.equal(bonusEquipe([memes[0]]).total, 0);
  // 6 cartes de même nation, même famille spéciale et même série : 3 × 7 %.
  assert.equal(bonusEquipe([]).total, 0);
});

test('force augmentée du bonus d\'équipe, bornée', () => {
  assert.equal(avecBonusEquipe({ force: 100 }, 13).force, 113);
  assert.equal(avecBonusEquipe({ force: 100 }, 0).force, 100);
  assert.equal(avecBonusEquipe({ force: 100 }, 500).force, 121); // au plus 3 × 7 %
});

test('coach par défaut : jamais une carte de l\'équipe (sans carte Personnage)', () => {
  const ids = LUTTEURS.slice(0, 7).map((l) => l.id);
  const c = collection(ids);
  c.histoire.etape = 999;
  c.club = ids.slice(0, 5);
  assert.ok(!equipeDe(c).includes(coachDe(c)!));
});

test('changer : la nouvelle carte prend la place de l\'ancienne (bouton « Changer », 04/12/2026)', () => {
  const ids = LUTTEURS.slice(0, 6).map((l) => l.id);
  const c = collection(ids);
  for (const id of ids.slice(1, 4)) ajouterEquipe(c, id);
  assert.equal(remplacerEquipe(c, ids[2], ids[5]), null);
  assert.deepEqual(equipeDe(c), [ids[1], ids[5], ids[3]], 'même place');
  assert.match(remplacerEquipe(c, ids[1], ids[3])!, /déjà/);
  assert.match(remplacerEquipe(c, ids[1], ids[0])!, /coach/);
  assert.match(remplacerEquipe(c, ids[1], 'inconnu')!, /possèdes pas/);
  assert.match(remplacerEquipe(c, ids[2], ids[4])!, /plus dans ton équipe/);
});

test('« Utiliser » (05/12/2026) : la carte prend la place touchée, celle remplacée retourne dans la collection', () => {
  const ids = LUTTEURS.slice(0, 6).map((l) => l.id);
  const c = collection(ids);
  c.histoire.etape = 999; // les 5 places ouvertes
  choisirCoach(c, ids[2]);
  for (const id of ids.slice(0, 2)) assert.equal(ajouterEquipe(c, id), null);
  // Une carte de l'équipe touchée : remplacée à la même place.
  assert.equal(utiliserCarte(c, ids[3], ids[0]), null);
  assert.deepEqual(equipeDe(c), [ids[3], ids[1]]);
  // Une place vide : la carte est ajoutée.
  assert.equal(utiliserCarte(c, ids[4], null), null);
  assert.deepEqual(equipeDe(c), [ids[3], ids[1], ids[4]]);
  // Le coach : la carte devient coach, l'ancien coach retourne dans la collection (pas dans l'équipe).
  assert.equal(utiliserCarte(c, ids[5], 'coach'), null);
  assert.equal(coachDe(c), ids[5]);
  assert.ok(!equipeDe(c).includes(ids[2]));
  // Refus : carte non possédée, déjà coach, déjà dans l'équipe.
  assert.ok(utiliserCarte(c, LUTTEURS[50].id, null));
  assert.ok(utiliserCarte(c, ids[5], 'coach'));
  assert.ok(utiliserCarte(c, ids[1], ids[3]));
});

test('5 équipes : les équipes 2 à 5 s\'ouvrent avec le niveau de compte, chacune garde ses lutteurs et son coach', () => {
  const [a, b, cc, d] = LUTTEURS.slice(0, 4).map((l) => l.id);
  const c = nouvelleCollection();
  c.exemplaires = { [a]: 1, [b]: 1, [cc]: 1, [d]: 1 };
  choisirCoach(c, a); ajouterEquipe(c, b);
  assert.ok(equipeOuverte(c, 0));
  assert.ok(!equipeOuverte(c, 1));
  assert.ok(changerEquipeActive(c, 1)?.includes(`niveau ${REGLES.equipe.niveauxEquipes[1]}`));
  c.medailles = (REGLES.equipe.niveauxEquipes[1] - 1) * REGLES.compte.medaillesParNiveau;
  assert.equal(changerEquipeActive(c, 1), null);
  assert.equal(equipeActive(c), 1);
  assert.deepEqual(equipeDe(c), []);
  choisirCoach(c, cc); ajouterEquipe(c, d);
  assert.deepEqual(equipeNumero(c, 0), { lutteurs: [b], coach: a });
  // Sauvegarde relue : les deux équipes et l'équipe en cours restent.
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(equipeActive(r), 1);
  assert.equal(coachDe(r), cc);
  changerEquipeActive(r, 0);
  assert.deepEqual(equipeDe(r), [b]);
  assert.equal(coachDe(r), a);
  // Championnat : seule l'équipe inscrite est verrouillée, et elle suit les changements même rangée.
  r.equipeChampionnat = 0;
  assert.ok(estEquipeDuChampionnat(r));
  changerEquipeActive(r, 1);
  assert.ok(!estEquipeDuChampionnat(r));
  suivreChangementChampionnat(r, [d]);
  assert.deepEqual(equipeNumero(r, 0).lutteurs, [d]);
  assert.deepEqual(equipeDe(r), [d]);
});
