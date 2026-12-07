import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartesATrouver, cartesTrouvees, depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { BADGES, badgesGagnes, cartePreferee, lireStats, noterJour, noterResultat, prochainBadge, statsDe, statsPubliques } from '../src/page/stats-joueur';
import { profilAmiValide } from '../functions/src/amis-regles';
import { CARTES_CLASSIQUE, CARTES_MARQUES, CARTES_NOEL, CARTES_SPECIALES, CHAMPIONS, REGLES } from '../src/moteur';

const J = '2026-12-05';

test('Stats : série, meilleure série, tombés et carte préférée', () => {
  const c = nouvelleCollection();
  for (let i = 0; i < 3; i++) noterResultat(c, { gagne: true, carte: 'a', tombe: i === 0, jour: J });
  noterResultat(c, { gagne: true, carte: 'b', tombe: false, jour: J });
  noterResultat(c, { gagne: false, carte: 'b', tombe: false, jour: J });
  const s = statsDe(c);
  assert.equal(s.serie, 0);
  assert.equal(s.meilleureSerie, 4);
  assert.equal(s.tombes, 1);
  assert.deepEqual(cartePreferee(c), { id: 'a', victoires: 3 });
});

test('Stats : jours de jeu de suite (une coupure remet à 1)', () => {
  const c = nouvelleCollection();
  for (const j of ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-01']) noterJour(c, j);
  assert.equal(statsDe(c).jours, 3);
  noterJour(c, '2027-01-05');
  assert.equal(statsDe(c).jours, 1);
  assert.equal(statsDe(c).meilleursJours, 3);
});

test('Stats : relues depuis la sauvegarde, valeurs abîmées remises à zéro', () => {
  const c = nouvelleCollection();
  noterResultat(c, { gagne: true, carte: 'x', tombe: true, jour: J });
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relue.stats, c.stats);
  const s = lireStats({ serie: -4, meilleureSerie: 'beaucoup', parCarte: { '<b>': 3, ok: 2 }, divisionMax: 99, dernierJour: 'hier' });
  assert.equal(s.serie, 0); assert.equal(s.meilleureSerie, 0); assert.equal(s.divisionMax, 5);
  assert.deepEqual(s.parCarte, { ok: 2 }); assert.equal(s.dernierJour, '');
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).stats, undefined);
});

test('Badges : 12 badges, gagnés selon les seuils de REGLES.badges', () => {
  assert.equal(BADGES.length, 12);
  const c = nouvelleCollection();
  assert.ok(!badgesGagnes(c).includes('premiere_victoire'));
  c.victoires = REGLES.badges.centVictoires;
  for (let i = 0; i < REGLES.badges.serieDeFeu; i++) noterResultat(c, { gagne: true, carte: 'a', tombe: false, jour: J });
  c.classement.division = REGLES.badges.division;
  const g = badgesGagnes(c);
  for (const id of ['premiere_victoire', 'cent_victoires', 'serie_de_feu', 'division_or']) assert.ok(g.includes(id), id);
  assert.ok(!g.includes('cinq_cents_victoires'));
  assert.ok(!g.includes('fidele'));
});

test('Profil des amis : stats et badges validés par le serveur', () => {
  const c = nouvelleCollection(); c.coach = 'Coco';
  noterResultat(c, { gagne: true, carte: 'a', tombe: false, jour: J });
  const p = profilAmiValide({ pseudo: 'Coco', niveau: 3, perso: null, stats: statsPubliques(c), badges: [...badgesGagnes(c), 'PAS BON', 'premiere_victoire'] });
  assert.ok(p?.stats);
  assert.equal(p!.stats!.s, 1);
  assert.ok(!p!.badges!.includes('PAS BON'));
  assert.equal(p!.badges!.filter((b) => b === 'premiere_victoire').length, 1); // pas de doublon
  const vieux = profilAmiValide({ pseudo: 'Coco', niveau: 3, perso: null });
  assert.equal(vieux?.stats, undefined);
  assert.equal(profilAmiValide({ pseudo: 'Coco', niveau: 3, perso: null, stats: { v: -1, cp: '<x>' } })?.stats?.cp, null);
});

test('prochain badge : le badge à compteur le plus proche, compteur borné au but', () => {
  const c = nouvelleCollection();
  c.victoires = 134;
  const p = prochainBadge(c)!;
  // 134/500 (27 %) est plus loin que 0 série de feu, mais les cartes de départ comptent pour Collectionneur.
  assert.ok(p.a <= p.but);
  assert.ok(!badgesGagnes(c).includes(p.badge.id));
  c.victoires = 99;
  const q = prochainBadge(c)!;
  assert.equal(q.badge.id, 'cent_victoires');
  assert.equal(q.a, 99);
  assert.equal(q.but, REGLES.badges.centVictoires);
});

test('Cartes trouvées : toutes les cartes à gagner comptent, pas seulement les 120 lutteurs (06/12/2026)', () => {
  const total = 120 + CHAMPIONS.length + CARTES_SPECIALES.length + CARTES_NOEL.length + CARTES_CLASSIQUE.length - 4; // sans les 4 classiques cachées (07/12/2026)
  assert.equal(cartesATrouver(false).length, total);
  assert.equal(cartesATrouver(true).length, total + CARTES_MARQUES.length);
  assert.ok(cartesATrouver(true).length > 120);
  assert.equal(new Set(cartesATrouver(true).map((l) => l.id)).size, cartesATrouver(true).length, 'aucune carte en double');
  const c = nouvelleCollection();
  const avant = statsPubliques(c).ca;
  c.exemplaires[CHAMPIONS[0].id] = 1;
  c.exemplaires[CARTES_NOEL[0].id] = 1;
  c.exemplaires[CARTES_CLASSIQUE[0].id] = 1;
  assert.equal(statsPubliques(c).ca, avant + 3);
  assert.equal(cartesTrouvees(c), avant + 3);
});
