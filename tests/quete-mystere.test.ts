// Félicitations de Darius et quêtes mystère (Corentin, 08/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ID_DARIUS, LUTTEURS, REGLES } from '../src/moteur';
import { alertesMonde } from '../src/moteur/monde';
import {
  QUETES_MYSTERE, accepterQuete, feliciter, felicitationDue, lireMystere, mystereVide, noterMystere, oeufAPrevenir, oeufRange, oeufVisible,
  persosEnAttente, queteEnCours, queteProposee, queteReussie, rangerOeuf, terminerQuete,
} from '../src/moteur/quete-mystere';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, nbExemplaires, nouvelleCollection } from '../src/page/collection';
import { equipeAvecEpique, mystereDe, noterMystereHistoire, recevoirFelicitation, recevoirRecompenseMystere } from '../src/page/mystere';

const M = REGLES.mystere;
const DARIUS = M.persoFelicitations;
const N = M.felicitationToutesLes;
const hasard = () => 0.4;
const commune = LUTTEURS.find((l) => l.rarete === 'commune')!.id;
const rare = LUTTEURS.find((l) => l.rarete === 'rare')!.id;
const epique = LUTTEURS.find((l) => l.rarete === 'epique')!.id;
const legendaire = LUTTEURS.find((l) => l.rarete === 'legendaire')!.id;

test('Darius félicite toutes les 5 quêtes d’histoire, pas avant', () => {
  const m = mystereVide();
  assert.equal(felicitationDue(m, N - 1), false);
  assert.equal(felicitationDue(m, N), true);
  assert.equal(feliciter(m, N - 1, DARIUS), false);
  assert.equal(feliciter(m, N, DARIUS), true);
  assert.equal(felicitationDue(m, N), false, 'pas deux fois pour le même palier');
  assert.equal(felicitationDue(m, 2 * N - 1), false);
  assert.equal(felicitationDue(m, 2 * N), true);
});

test('plusieurs paliers franchis d’un coup : une seule félicitation', () => {
  const m = mystereVide();
  assert.equal(feliciter(m, 4 * N + 2, DARIUS), true);
  assert.equal(m.felicitees, 4);
  assert.equal(felicitationDue(m, 4 * N + 2), false);
});

test('reparler à Darius après ses félicitations lance sa quête mystère', () => {
  const m = mystereVide();
  assert.equal(queteProposee(m, DARIUS), null, 'rien avant les félicitations');
  feliciter(m, N, DARIUS);
  const q = queteProposee(m, DARIUS);
  assert.ok(q);
  assert.equal(queteProposee(m, 'facteur'), null, 'seul le personnage qui a félicité la propose');
  assert.equal(accepterQuete(m, 'facteur'), null);
  assert.equal(accepterQuete(m, DARIUS)?.id, q.id);
  assert.equal(queteEnCours(m)?.id, q.id);
  assert.equal(queteProposee(m, DARIUS), null);
});

test('une seule quête mystère à la fois', () => {
  const m = mystereVide();
  feliciter(m, N, DARIUS);
  accepterQuete(m, DARIUS);
  feliciter(m, 2 * N, DARIUS);
  assert.equal(m.aProposer, null, 'pas de nouvelle proposition pendant une quête');
  assert.equal(accepterQuete(m, DARIUS), null);
});

test('la quête avance seulement avec le bon événement, et s’arrête à son but', () => {
  const m = mystereVide();
  assert.equal(noterMystere(m, 'histoireEpique'), false, 'aucune quête en cours');
  feliciter(m, N, DARIUS);
  const q = accepterQuete(m, DARIUS)!;
  assert.equal(noterMystere(m, 'histoireEpique'), true);
  assert.equal(m.enCours!.progres, 1);
  assert.equal(queteReussie(m), false);
  noterMystere(m, 'histoireEpique', q.but + 5);
  assert.equal(m.enCours!.progres, q.but);
  assert.equal(queteReussie(m), true);
  assert.equal(noterMystere(m, 'histoireEpique'), false, 'réussie : elle n’avance plus');
});

test('la récompense se prend chez le personnage qui a confié la quête, une seule fois', () => {
  const m = mystereVide();
  feliciter(m, N, DARIUS);
  const q = accepterQuete(m, DARIUS)!;
  assert.equal(terminerQuete(m, DARIUS), null, 'pas encore réussie');
  noterMystere(m, 'histoireEpique', q.but);
  assert.equal(terminerQuete(m, 'facteur'), null);
  assert.equal(terminerQuete(m, DARIUS)?.id, q.id);
  assert.equal(m.enCours, null);
  assert.deepEqual(m.faites, [q.id]);
  assert.equal(terminerQuete(m, DARIUS), null);
});

test('chaque quête mystère demande 2 à 5 paliers, et le jeu compte 5 easter eggs au plus', () => {
  for (const q of QUETES_MYSTERE) assert.ok(q.but >= 2 && q.but <= 5, q.id);
  assert.ok(QUETES_MYSTERE.filter((q) => q.easterEgg).length <= M.easterEggsMax);
  assert.equal(new Set(QUETES_MYSTERE.map((q) => q.id)).size, QUETES_MYSTERE.length);
  for (const q of QUETES_MYSTERE) assert.ok(Object.values(LIEUX).some((l) => l.objets.some((o) => o.id === q.perso)), `${q.id} : personnage inconnu`);
});

test('l’œuf : visible pendant la quête, rangé par JARVIS, qui prévient une seule fois', () => {
  const m = mystereVide();
  assert.equal(oeufVisible(m), false);
  assert.equal(rangerOeuf(m), false);
  feliciter(m, N, DARIUS);
  accepterQuete(m, DARIUS);
  assert.equal(oeufVisible(m), true);
  assert.equal(oeufRange(m), false);
  assert.equal(rangerOeuf(m), true);
  assert.equal(oeufVisible(m), false);
  assert.equal(oeufRange(m), true);
  assert.equal(rangerOeuf(m), false, 'déjà rangé');
  assert.equal(oeufAPrevenir(m), true);
  assert.equal(oeufAPrevenir(m), false);
});

test('alerte sur le personnage : félicitations, quête à proposer, récompense à prendre', () => {
  const m = mystereVide();
  assert.deepEqual(persosEnAttente(m, N - 1), []);
  assert.deepEqual(persosEnAttente(m, N), [DARIUS]);
  feliciter(m, N, DARIUS);
  assert.deepEqual(persosEnAttente(m, N), [DARIUS], 'il a une quête à proposer');
  const q = accepterQuete(m, DARIUS)!;
  assert.deepEqual(persosEnAttente(m, N), [], 'quête en cours : plus d’alerte');
  noterMystere(m, 'histoireEpique', q.but);
  assert.deepEqual(persosEnAttente(m, N), [DARIUS]);
});

test('dans le monde : Darius est en alerte au club, et la porte du club sur l’île', () => {
  const e = { cadeau: false, aOuvrir: 0, persos: [DARIUS] };
  assert.ok(alertesMonde(e, LIEUX, 'club').includes(DARIUS));
  assert.ok(alertesMonde(e, LIEUX, 'ile').includes('club'));
  assert.equal(alertesMonde({ cadeau: false, aOuvrir: 0 }, LIEUX, 'club').includes(DARIUS), false);
});

test('sauvegarde : l’état est relu, et une valeur inconnue ne casse rien', () => {
  const m = mystereVide();
  feliciter(m, N, DARIUS);
  accepterQuete(m, DARIUS);
  noterMystere(m, 'histoireEpique');
  rangerOeuf(m);
  assert.deepEqual(lireMystere(JSON.parse(JSON.stringify(m))), m);
  assert.deepEqual(lireMystere(null), mystereVide());
  assert.deepEqual(lireMystere({ felicitees: -3, enCours: { id: 'inconnue', progres: 2 }, faites: ['x', 4], aProposer: 12 }), mystereVide());
  assert.equal(lireMystere({ enCours: { id: QUETES_MYSTERE[0].id, progres: 999 } }).enCours!.progres, QUETES_MYSTERE[0].but);
  const c = nouvelleCollection();
  c.mystere = m;
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).mystere, m);
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).mystere, undefined, 'ancienne sauvegarde : rien à relire');
});

test('la quête de Darius ne compte que si Mon équipe a un lutteur de rareté épique ou plus', () => {
  const c = nouvelleCollection();
  c.histoire.etape = N;
  assert.ok(recevoirFelicitation(c, hasard, DARIUS));
  accepterQuete(mystereDe(c), DARIUS);
  c.equipe = { lutteurs: [commune, rare], coach: null };
  assert.equal(equipeAvecEpique(c), false);
  assert.equal(noterMystereHistoire(c, 1), false);
  assert.equal(c.mystere!.enCours!.progres, 0);
  c.equipe = { lutteurs: [rare, epique], coach: null };
  assert.equal(equipeAvecEpique(c), true);
  assert.equal(noterMystereHistoire(c, 2), true);
  assert.equal(c.mystere!.enCours!.progres, 2);
  c.equipe = { lutteurs: [legendaire, 'carte-inconnue'], coach: null };
  assert.equal(equipeAvecEpique(c), true, 'légendaire : plus qu’épique, ça compte');
});

test('félicitations : un booster rare ; quête réussie : un booster épique et la carte de Darius', () => {
  const c = nouvelleCollection();
  assert.equal(recevoirFelicitation(c, hasard, DARIUS), null, 'pas encore 5 quêtes');
  c.histoire.etape = N;
  const b = recevoirFelicitation(c, hasard, DARIUS)!;
  assert.deepEqual(b.map((x) => x.type), [M.boosterFelicitation]);
  assert.equal(recevoirFelicitation(c, hasard, DARIUS), null);
  const q = accepterQuete(mystereDe(c), DARIUS)!;
  assert.equal(recevoirRecompenseMystere(c, hasard, DARIUS), null, 'quête pas finie');
  noterMystere(mystereDe(c), 'histoireEpique', q.but);
  const avant = nbExemplaires(c, ID_DARIUS);
  const r = recevoirRecompenseMystere(c, hasard, DARIUS)!;
  assert.equal(r.boosters[0].type, M.boosterQuete);
  assert.equal(r.boosters.length, 2);
  if (avant === 0) assert.deepEqual(r.boosters[1].cartes, [ID_DARIUS]);
  assert.equal(nbExemplaires(c, ID_DARIUS), 1);
  assert.equal(recevoirRecompenseMystere(c, hasard, DARIUS), null, 'une seule fois');
});
