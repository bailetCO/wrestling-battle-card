// Le sac à dos du monde ouvert (src/page/sac.ts), les places de l'effectif du Club et les places d'équipe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, LUTTEURS } from '../src/moteur';
import { choixDe, choixDisponibles } from '../src/moteur/monde';
import { LIEUX } from '../src/monde/lieux';
import { medaillesPourNiveau } from '../functions/src/puissance-clan';
import { niveauClub, niveauDeLaPlaceClub, nouvelleCollection, placesAuNiveauClub, placesClub, type Collection } from '../src/page/collection';
import { coachDe, equipeDe, niveauClubProchainePlace, placesEquipe, queteProchainePlace } from '../src/page/mon-equipe';
import { aProposer, aProposerAuClub, cartesConnues, contenuSac, echangerSac, rangementNouvelles, rangerNouvelles, reserveSac } from '../src/page/sac';

const K = REGLES.club, E = REGLES.equipe;
const IDS = LUTTEURS.slice(0, 12).map((l) => l.id);
function partie(niveau: number, club: string[], equipe: string[], coach: string): Collection {
  const c = nouvelleCollection();
  c.exemplaires = Object.fromEntries(IDS.map((id) => [id, 1]));
  c.medailles = niveau ? medaillesPourNiveau(niveau) : 0;
  c.club = club;
  c.equipe = { lutteurs: equipe, coach };
  return c;
}

test('Effectif du Club : 10 places au niveau 10, puis une tous les 2 niveaux à partir du 12e, 25 au plus', () => {
  assert.deepEqual([0, 1, 5, 10, 11, 12, 13, 14, 20, 39, 40, 50].map(placesAuNiveauClub), [0, 1, 5, 10, 10, 11, 11, 12, 15, 24, 25, 25]);
  assert.equal(K.placesMax, 25);
  for (let n = 1; n <= K.niveauPlafond; n++) assert.ok(placesAuNiveauClub(n) >= placesAuNiveauClub(n - 1) && placesAuNiveauClub(n) - placesAuNiveauClub(n - 1) <= 1, `niveau ${n}`);
  assert.deepEqual([0, 9, 10, 11, 24].map(niveauDeLaPlaceClub), [1, 10, 12, 14, 40]);
  const c = nouvelleCollection();
  c.medailles = medaillesPourNiveau(40);
  assert.equal(niveauClub(c), 40);
  assert.equal(placesClub(c), 25);
});

test('Places d’équipe : 3 au départ ; la 4e et la 5e par la quête d’histoire OU par le niveau de Mon Club', () => {
  const c = partie(0, [], [], IDS[0]);
  assert.equal(placesEquipe(c), E.placesDepart);
  assert.equal(niveauClubProchainePlace(c), E.niveauxClubPlaces[0]);
  assert.ok(queteProchainePlace(c));
  c.medailles = medaillesPourNiveau(E.niveauxClubPlaces[0]);
  assert.equal(placesEquipe(c), E.placesDepart + 1, 'niveau 3 de club : 4e place');
  assert.equal(niveauClubProchainePlace(c), E.niveauxClubPlaces[1]);
  c.medailles = medaillesPourNiveau(E.niveauxClubPlaces[1]);
  assert.equal(placesEquipe(c), E.places, 'niveau 6 de club : 5e place');
  assert.equal(niveauClubProchainePlace(c), null);
  assert.equal(queteProchainePlace(c), null);
  // l'autre chemin : les quêtes, club fermé
  const q = partie(0, [], [], IDS[0]);
  q.histoire.etape = 999;
  assert.equal(placesEquipe(q), E.places);
});

test('Sac à dos : le coach, l’équipe et les places vides', () => {
  const c = partie(3, [IDS[4], IDS[5]], [IDS[1], IDS[2]], IDS[0]);
  assert.deepEqual(contenuSac(c), { coach: IDS[0], equipe: [IDS[1], IDS[2]], vides: 2 });
});

test('Sac à dos : on n’échange que contre l’effectif du Club, et la carte sortie retourne au Club', () => {
  const c = partie(3, [IDS[4], IDS[5]], [IDS[1], IDS[2]], IDS[0]);
  assert.deepEqual(reserveSac(c), [IDS[4], IDS[5]]);
  assert.match(echangerSac(c, IDS[1], IDS[8]) ?? '', /effectif de ton Club/, 'une carte de la Collection hors Club : refusée');
  assert.equal(echangerSac(c, IDS[1], IDS[4]), null);
  assert.deepEqual(equipeDe(c), [IDS[4], IDS[2]]);
  assert.deepEqual(c.club, [IDS[1], IDS[5]], 'la carte sortie prend la place de celle qui entre');
  assert.deepEqual(reserveSac(c), [IDS[1], IDS[5]]);
});

test('Sac à dos : échanger un lutteur ne change jamais le coach, même quand il n’a pas été choisi', () => {
  const c = partie(3, [IDS[4], IDS[5]], [IDS[1], IDS[2]], IDS[0]);
  c.equipe!.coach = null; // coach « par défaut » : la première carte hors de l'équipe
  const coach = coachDe(c);
  assert.equal(echangerSac(c, IDS[1], IDS[4]), null);
  assert.equal(coachDe(c), coach);
  assert.deepEqual(equipeDe(c), [IDS[4], IDS[2]]);
});

test('Sac à dos : changer de coach, et remplir une place vide', () => {
  const c = partie(3, [IDS[4], IDS[5]], [IDS[1], IDS[2]], IDS[0]);
  assert.equal(echangerSac(c, 'coach', IDS[5]), null);
  assert.equal(coachDe(c), IDS[5]);
  assert.deepEqual(c.club, [IDS[4], IDS[0]], 'l’ancien coach retourne au Club');
  assert.equal(echangerSac(c, null, IDS[4]), null);
  assert.deepEqual(equipeDe(c), [IDS[1], IDS[2], IDS[4]]);
  assert.deepEqual(c.club, [IDS[0]], 'place vide : la carte quitte simplement le Club');
  assert.equal(new Set([...c.club, ...equipeDe(c), coachDe(c)]).size, c.club.length + equipeDe(c).length + 1, 'aucune carte à deux endroits');
});

test('Sac à dos : une carte qui est à la fois au Club et dans l’équipe (ancienne partie) n’est pas proposée', () => {
  const c = partie(3, [IDS[1], IDS[4]], [IDS[1], IDS[2]], IDS[0]);
  assert.deepEqual(reserveSac(c), [IDS[4]]);
  assert.equal(echangerSac(c, IDS[1], IDS[4]), null);
  assert.deepEqual(c.club, [IDS[1]], 'la carte sortie était déjà au Club : pas de doublon');
});

test('Sac à dos : Club pas encore ouvert, on choisit librement dans la Collection', () => {
  const c = partie(0, [], [IDS[1]], IDS[0]);
  assert.equal(niveauClub(c), 0);
  assert.deepEqual(reserveSac(c), IDS.filter((id) => id !== IDS[0] && id !== IDS[1]));
  assert.equal(echangerSac(c, IDS[1], IDS[7]), null);
  assert.deepEqual(equipeDe(c), [IDS[7]]);
  assert.deepEqual(c.club, []);
});

test('Carte gagnée : proposée au Club s’il est ouvert et qu’il reste une place ; jamais une carte déjà rangée', () => {
  const c = partie(2, [IDS[4]], [IDS[1]], IDS[0]);
  const connues = cartesConnues(c);
  assert.equal(aProposerAuClub(c, connues), null, 'rien de nouveau');
  c.exemplaires['nouvelle-carte'] = 1;
  assert.equal(aProposerAuClub(c, connues), 'nouvelle-carte');
  c.club = [IDS[4], IDS[5]]; // 2 places au niveau 2 : plein
  assert.equal(aProposerAuClub(c, connues), null, 'plus de place');
  c.club = ['nouvelle-carte'];
  assert.equal(aProposerAuClub(c, connues), null, 'déjà au Club');
  const ferme = partie(0, [], [], IDS[0]);
  const avant = cartesConnues(ferme);
  ferme.exemplaires['nouvelle-carte'] = 1;
  assert.equal(aProposerAuClub(ferme, avant), null, 'Club fermé');
});

test('Carte gagnée : d’abord l’équipe s’il reste une place, sinon le Club, sinon elle reste dans la Collection', () => {
  const c = partie(2, [IDS[4]], [IDS[1]], IDS[0]); // 3 places d'équipe, 1 lutteur ; Club niveau 2, 1 sur 2
  const connues = cartesConnues(c);
  assert.equal(aProposer(c, connues), null, 'rien de nouveau');
  c.exemplaires['nouvelle-carte'] = 1;
  assert.deepEqual(aProposer(c, connues), { id: 'nouvelle-carte', ou: 'equipe' });
  c.equipe!.lutteurs = [IDS[1], IDS[2], IDS[3]]; // équipe complète
  assert.deepEqual(aProposer(c, connues), { id: 'nouvelle-carte', ou: 'club' });
  c.club = [IDS[4], IDS[5]]; // Club plein
  assert.equal(aProposer(c, connues), null, 'ni l’équipe ni le Club : dans la Collection');
  const ferme = partie(0, [], [IDS[1], IDS[2], IDS[3]], IDS[0]);
  const avant = cartesConnues(ferme);
  ferme.exemplaires['nouvelle-carte'] = 1;
  assert.equal(aProposer(ferme, avant), null, 'équipe complète et Club fermé');
});

test('Plusieurs cartes gagnées d’un coup : l’équipe d’abord, puis le Club, le reste dans la Collection, en un seul geste', () => {
  const c = partie(2, [IDS[4]], [IDS[1], IDS[2]], IDS[0]); // 1 place d'équipe, 1 place au Club
  const connues = cartesConnues(c);
  assert.deepEqual(rangementNouvelles(c, connues), [], 'rien de nouveau');
  for (const id of ['n1', 'n2', 'n3', 'n4']) c.exemplaires[id] = 1;
  assert.deepEqual(rangementNouvelles(c, connues), [{ id: 'n1', ou: 'equipe' }, { id: 'n2', ou: 'club' }, { id: 'n3', ou: 'collection' }, { id: 'n4', ou: 'collection' }]);
  assert.equal(rangerNouvelles(c, connues), 2);
  assert.deepEqual(equipeDe(c), [IDS[1], IDS[2], 'n1']);
  assert.deepEqual(c.club, [IDS[4], 'n2']);
  assert.deepEqual(rangementNouvelles(c, connues).map((p) => p.ou), ['collection', 'collection'], 'plus aucune place');
});

test('Combats du monde : Malik se joue avec le coach ou avec un membre de l’équipe', () => {
  const malik = LIEUX.club.objets.find((b) => b.id === REGLES.malik.perso)!;
  assert.deepEqual(choixDe(malik).map((x) => x.action), ['malik', 'malikEquipe']);
  assert.deepEqual(choixDisponibles(malik, { cadeau: false, aOuvrir: 0, malik: 0 }), [], 'journée finie : plus aucun des deux');
});
