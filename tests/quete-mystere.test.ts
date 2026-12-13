// Félicitations de Darius et quêtes mystère (Corentin, 08/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ID_DARIUS, LUTTEURS, REGLES, trouverLutteur } from '../src/moteur';
import { alertesMonde } from '../src/moteur/monde';
import {
  QUETES_MYSTERE, accepterQuete, cadeauDu, donnerCadeau, fixerMystere, lieuRemise, noterEloignement, noterMystereJour, perduDeVue, progresMystere, verifierEvenement, feliciter, felicitationDue, lireMystere, mystereVide, noterMystere, oeufAPrevenir, oeufRange, oeufVisible,
  noterRencontre, persosEnAttente, queteEnCours, queteProposee, queteReussie, rangerOeuf, terminerQuete,
} from '../src/moteur/quete-mystere';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, nbExemplaires, nouvelleCollection } from '../src/page/collection';
import { accepterQueteMystere, championsEtoiles, equipeAvecEpique, majMystere, mystereDe, noterMystereDefi, noterMystereHistoire, noterMystereSaison, quetesEvenementFaites, recevoirCadeau, recevoirFelicitation, recevoirRecompenseMystere } from '../src/page/mystere';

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
  assert.deepEqual(m.aProposer, [], 'pas de nouvelle proposition pendant une quête');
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
  m.rencontres = [...M.persosCadeau, ...M.premierContact]; // cadeaux de première rencontre pris, Quentin déjà vu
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

// ---------- Quêtes 2 à 5 : facteur, forgeron, gardien, forain ----------

const FACTEUR = 'facteur', FORGERON = 'forge-forgeron', GARDIEN = 'vestiaire-gardien', FORAIN = 'boutique-evenement';

test('première rencontre : un cadeau, une seule fois ; le forain seulement pendant un événement', () => {
  const m = mystereVide();
  for (const p of [FACTEUR, FORGERON, GARDIEN]) assert.equal(cadeauDu(m, p), true, p);
  assert.equal(cadeauDu(m, DARIUS), false, 'Darius félicite, il n’a pas de cadeau de rencontre');
  assert.equal(cadeauDu(m, FORAIN), false, 'pas d’événement : pas de forain');
  assert.equal(cadeauDu(m, FORAIN, ['noel']), true);
  assert.equal(donnerCadeau(m, FORGERON), true);
  assert.equal(donnerCadeau(m, FORGERON), false);
  assert.equal(cadeauDu(m, FORGERON), false);
  assert.ok(persosEnAttente(m, 0).includes(FACTEUR) && !persosEnAttente(m, 0).includes(FORGERON));
  const c = nouvelleCollection();
  assert.deepEqual(recevoirCadeau(c, hasard, GARDIEN, [])!.map((b) => b.type), [M.boosterCadeau]);
  assert.equal(recevoirCadeau(c, hasard, GARDIEN, []), null);
});

test('le facteur propose sa quête juste après son cadeau ; les autres quand le joueur les a perdus de vue', () => {
  const m = mystereVide();
  donnerCadeau(m, FACTEUR);
  assert.equal(queteProposee(m, FACTEUR)?.id, 'lettre-perdue');
  donnerCadeau(m, FORGERON);
  assert.equal(queteProposee(m, FORGERON), null, 'le joueur est encore devant lui');
  assert.equal(noterEloignement(m, GARDIEN), false, 'il n’a encore rien donné');
  assert.equal(noterEloignement(m, FORGERON), true);
  assert.equal(queteProposee(m, FORGERON)?.id, 'marteau-champion');
  assert.equal(noterEloignement(m, FORGERON), false);
});

test('perdu de vue : dans un autre lieu, ou trop loin dans le même lieu', () => {
  const D = M.distancePerduDeVue;
  assert.equal(perduDeVue('ile', 0, 0, 'forge', 0, 0), true);
  assert.equal(perduDeVue('forge', 0, 0, 'forge', D - 1, 0), false);
  assert.equal(perduDeVue('forge', 0, 0, 'forge', D + 1, 0), true);
});

test('un seul personnage à la fois : les autres attendent la fin de la quête en cours', () => {
  const m = mystereVide();
  donnerCadeau(m, FACTEUR);
  donnerCadeau(m, FORGERON); noterEloignement(m, FORGERON);
  assert.ok(accepterQuete(m, FACTEUR));
  assert.equal(queteProposee(m, FORGERON), null);
  assert.equal(persosEnAttente(m, 0).includes(FORGERON), false);
  noterMystereJour(m, 'defiJourSuite', '2026-12-01'); noterMystereJour(m, 'defiJourSuite', '2026-12-02'); noterMystereJour(m, 'defiJourSuite', '2026-12-03');
  assert.ok(terminerQuete(m, FACTEUR));
  assert.equal(queteProposee(m, FORGERON)?.id, 'marteau-champion', 'son tour vient ensuite');
});

test('facteur : le Défi du jour 3 jours d’affilée ; un jour manqué et la série repart', () => {
  const m = mystereVide();
  donnerCadeau(m, FACTEUR); accepterQuete(m, FACTEUR);
  assert.equal(noterMystereJour(m, 'defiJourSuite', '2026-12-30'), true);
  assert.equal(noterMystereJour(m, 'defiJourSuite', '2026-12-30'), false, 'un seul défi par jour');
  assert.equal(noterMystereJour(m, 'defiJourSuite', '2026-12-31'), true);
  assert.equal(m.enCours!.progres, 2);
  assert.equal(progresMystere(m, '2027-01-01'), 2, 'le lendemain, la série tient encore');
  assert.equal(progresMystere(m, '2027-01-02'), 0, 'un jour manqué : elle est retombée');
  noterMystereJour(m, 'defiJourSuite', '2027-01-02');
  assert.equal(m.enCours!.progres, 1, 'la série repart à 1');
  noterMystereJour(m, 'defiJourSuite', '2027-01-03'); noterMystereJour(m, 'defiJourSuite', '2027-01-04');
  assert.equal(queteReussie(m), true, 'changement d’année compris');
  assert.equal(progresMystere(m, '2027-02-01'), 3, 'réussie : elle le reste');
  const c = nouvelleCollection();
  donnerCadeau(mystereDe(c), FACTEUR); accepterQuete(mystereDe(c), FACTEUR);
  assert.equal(noterMystereDefi(c, '2026-12-08'), true);
  assert.equal(c.mystere!.enCours!.progres, 1);
});

test('forgeron : deux cartes Champion du Monde à 3 étoiles, comptées sur la collection', () => {
  const c = nouvelleCollection(), m = mystereDe(c);
  donnerCadeau(m, FORGERON); noterEloignement(m, FORGERON);
  assert.ok(accepterQueteMystere(c, FORGERON));
  assert.equal(championsEtoiles(c), 0);
  const champions = LUTTEURS.filter((l) => l.rarete === 'legendaire').slice(0, 2).map((l) => l.id);
  for (const id of champions) { c.exemplaires[id] = 1; c.grades[id] = 9; }
  const action = (id: string) => LUTTEURS.find((l) => l.id === id)!.actions[0];
  c.etoiles[champions[0]] = { [action(champions[0])]: 3 };
  c.etoiles[champions[1]] = { [action(champions[1])]: 2 };
  assert.equal(championsEtoiles(c), 1, '2 étoiles ne suffisent pas');
  assert.equal(majMystere(c, []), true);
  assert.equal(m.enCours!.progres, 1);
  c.etoiles[champions[1]] = { [action(champions[1])]: 3 };
  majMystere(c, []);
  assert.equal(queteReussie(m), true);
  delete c.etoiles[champions[1]];
  assert.equal(majMystere(c, []), false, 'réussie : elle le reste');
});

test('gardien : 3 paliers de saison sportive, et la récompense se prend au casier n° 13, pas chez lui', () => {
  const c = nouvelleCollection(), m = mystereDe(c);
  donnerCadeau(m, GARDIEN); noterEloignement(m, GARDIEN);
  const q = accepterQueteMystere(c, GARDIEN)!;
  assert.equal(lieuRemise(q), 'casier-13');
  assert.ok(Object.values(LIEUX).find((l) => l.id === 'ile')!.objets.some((o) => o.id === 'casier-13'), 'le casier est dehors, sur l’île');
  assert.equal(recevoirRecompenseMystere(c, hasard, 'casier-13'), null, 'verrouillé tant que la quête n’est pas réussie');
  for (let i = 0; i < 3; i++) assert.equal(noterMystereSaison(c), true);
  assert.equal(queteReussie(m), true);
  assert.deepEqual(persosEnAttente(m, 0).filter((p) => p === 'casier-13' || p === GARDIEN), ['casier-13'], 'l’alerte est sur le casier');
  assert.equal(recevoirRecompenseMystere(c, hasard, GARDIEN), null);
  const r = recevoirRecompenseMystere(c, hasard, 'casier-13')!;
  assert.equal(r.boosters[0].type, M.boosterQuete);
  assert.equal(r.boosters.length, 2);
  // La carte mystère est celle du créateur qui incarne le gardien (Eric).
  assert.deepEqual(r.boosters[1].cartes, ['classique-eric']);
  assert.deepEqual(r.boosters[1].nouvelles, ['classique-eric']);
  assert.equal(nbExemplaires(c, 'classique-eric'), 1);
});

test('carte mystère : la carte du créateur qui incarne le personnage existe dans le jeu ; déjà possédée, une légendaire', () => {
  for (const [perso, id] of Object.entries(M.cartes)) {
    assert.ok(trouverLutteur(id), `${perso} : la carte ${id} existe`);
    assert.ok(QUETES_MYSTERE.some((q) => q.perso === perso), `${perso} a une quête mystère`);
  }
  const c = nouvelleCollection(), m = mystereDe(c);
  c.exemplaires['classique-eric'] = 1;
  donnerCadeau(m, GARDIEN); noterEloignement(m, GARDIEN);
  accepterQueteMystere(c, GARDIEN);
  for (let i = 0; i < 3; i++) noterMystereSaison(c);
  const r = recevoirRecompenseMystere(c, hasard, 'casier-13')!;
  assert.equal(nbExemplaires(c, 'classique-eric'), 1, 'pas de deuxième exemplaire');
  assert.equal(trouverLutteur(r.boosters[1].cartes[0]).rarete, 'legendaire');
});

test('forain : 4 quêtes de l’événement depuis le départ ; événement fini avant : quête perdue, à reprendre au prochain', () => {
  const c = nouvelleCollection(), m = mystereDe(c);
  c.noel.faites = ['a', 'b'];
  assert.equal(quetesEvenementFaites(c, 'noel'), 2);
  recevoirCadeau(c, hasard, FORAIN, ['noel']); noterEloignement(m, FORAIN);
  assert.equal(queteProposee(m, FORAIN), null, 'pas d’événement : pas de proposition');
  assert.ok(accepterQueteMystere(c, FORAIN, ['noel']));
  assert.equal(m.enCours!.progres, 0, 'les quêtes déjà faites avant ne comptent pas');
  c.noel.faites.push('c'); c.noel.jetonsFaites = ['j1'];
  assert.equal(majMystere(c, ['noel']), true);
  assert.equal(m.enCours!.progres, 2);
  assert.equal(majMystere(c, []), true, 'l’événement est fini');
  assert.equal(m.enCours, null);
  assert.deepEqual(m.faites, []);
  assert.equal(queteProposee(m, FORAIN, ['nemea'])?.id, 'invite-surprise', 'il la repropose au prochain événement');
  accepterQueteMystere(c, FORAIN, ['nemea']);
  fixerMystere(m, 'quetesEvenement', 4);
  assert.equal(verifierEvenement(m, []), false, 'réussie : elle n’est plus perdue');
});

test('sauvegarde : rencontres, personnages à quitter et à proposer sont relus ; ancienne forme acceptée', () => {
  const m = mystereVide();
  donnerCadeau(m, FACTEUR); donnerCadeau(m, GARDIEN); accepterQuete(m, FACTEUR);
  noterMystereJour(m, 'defiJourSuite', '2026-12-08');
  assert.deepEqual(lireMystere(JSON.parse(JSON.stringify(m))), m);
  assert.deepEqual(lireMystere({ aProposer: DARIUS }).aProposer, [DARIUS], 'ancienne forme : un seul personnage, en texte');
  assert.deepEqual(lireMystere({ aProposer: ['inconnu', 3], aQuitter: 'x', rencontres: [FACTEUR, FACTEUR, 7] }), { ...mystereVide(), rencontres: [FACTEUR] });
});

test('premier contact : Quentin est en alerte tant qu’on ne lui a pas parlé', () => {
  const m = mystereVide();
  m.rencontres = [...M.persosCadeau];
  assert.deepEqual(M.premierContact, ['quentin']);
  assert.deepEqual(persosEnAttente(m, 0), ['quentin']);
  assert.equal(noterRencontre(m, 'quentin'), true, 'première discussion');
  assert.deepEqual(persosEnAttente(m, 0), []);
  assert.equal(noterRencontre(m, 'quentin'), false, 'déjà rencontré');
  assert.equal(noterRencontre(m, 'facteur'), false, 'seulement les personnages de premier contact');
  assert.deepEqual(lireMystere(JSON.parse(JSON.stringify(m))).rencontres, m.rencontres, 'gardé dans la sauvegarde');
});
