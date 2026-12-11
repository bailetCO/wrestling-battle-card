// La Tour des Champions universitaires (src/moteur/tour.ts ; chiffres : REGLES.tour).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES, MODES_TOUR, abandonnerTour, adversaireEtage, commencerTour, defiTour, enduranceDepart, estBoss, estCombatDuMonde, finTour, forceEtage, lireTour, nomEtage, palierDe, resumeTour, tourNeuve, trouverLutteur } from '../src/moteur';

const T = REGLES.tour;
const ordre = ['facile', 'normal', 'fort'];

test('Tour : 30 étages, un champion tous les 5 étages, quatre épreuves', () => {
  assert.equal(T.etages, 30);
  assert.deepEqual([...Array(T.etages)].map((_, i) => i + 1).filter(estBoss), [5, 10, 15, 20, 25, 30]);
  assert.deepEqual(MODES_TOUR, ['tableau', 'etages', 'sansFilet', 'montee']);
  assert.equal(T.tranches.length * T.palier, T.etages);
  assert.equal(T.tableau.tours.length, 5);
  assert.equal(T.tableau.etages.length, 5);
});

test('Tour : la difficulté ne baisse jamais d’un étage à l’autre, et un champion est plus fort que son étage', () => {
  let avant = forceEtage(1);
  for (let n = 2; n <= T.etages; n++) {
    const f = forceEtage(n);
    if (!f.boss && !avant.boss) assert.ok(ordre.indexOf(f.niveau) >= ordre.indexOf(avant.niveau) && f.grade >= avant.grade, `étage ${n}`);
    if (f.boss) assert.ok(ordre.indexOf(f.niveau) >= ordre.indexOf(avant.niveau) && f.grade >= avant.grade && (f.grade > avant.grade || f.niveau !== avant.niveau || f.rarete !== avant.rarete), `champion ${n}`);
    avant = f;
  }
  assert.equal(forceEtage(1).niveau, 'facile');
  assert.equal(forceEtage(T.etages).grade, 5);
});

test('Tour : l’adversaire d’un étage a la rareté de l’étage ; un champion est un lutteur des États-Unis ; même tirage, même adversaire', () => {
  for (let n = 1; n <= T.etages; n++) {
    const l = trouverLutteur(adversaireEtage(n, 4));
    assert.equal(l.rarete, forceEtage(n).rarete, `étage ${n}`);
    if (estBoss(n)) assert.equal(l.nation, 'usa', `champion ${n}`);
    assert.equal(adversaireEtage(n, 4), adversaireEtage(n, 4));
  }
  assert.ok(new Set([...Array(30)].map((_, g) => adversaireEtage(3, g))).size > 5, 'le tirage change avec la graine');
  assert.ok(LUTTEURS.some((l) => l.nation === T.nationBoss && l.rarete === 'legendaire'));
});

test('Étages : une victoire fait monter d’un étage et donne des pièces ; un champion battu en donne plus', () => {
  let e = tourNeuve();
  assert.equal(defiTour(e, 'etages').etage, 1);
  const r = finTour(e, 'etages', true);
  assert.equal(r.etat.etage, 2);
  assert.equal(r.pieces, T.pieces.etage);
  e = { ...e, etage: 5 };
  const b = finTour(e, 'etages', true);
  assert.equal(b.etat.etage, 6);
  assert.equal(b.pieces, T.pieces.boss);
  assert.ok(defiTour(e, 'etages').boss);
});

test('Étages : une défaite fait redescendre au dernier palier (l’étage qui suit le dernier champion battu)', () => {
  assert.deepEqual([1, 5, 6, 9, 10, 11, 30].map(palierDe), [1, 1, 6, 6, 6, 11, 26]);
  const r = finTour({ ...tourNeuve(), etage: 9 }, 'etages', false);
  assert.equal(r.etat.etage, 6);
  assert.equal(r.pieces, 0);
  assert.match(r.texte, /étage 6/);
  assert.equal(finTour({ ...tourNeuve(), etage: 6 }, 'etages', false).etat.etage, 6, 'au palier : on y reste');
});

test('Étages : le sommet est atteint à l’étage 30 ; sa prime n’est donnée qu’une fois ; on peut rejouer le dernier palier', () => {
  const r = finTour({ ...tourNeuve(), etage: 30 }, 'etages', true);
  assert.equal(r.etat.sommet, true);
  assert.equal(r.fini, true);
  assert.equal(r.pieces, T.pieces.boss + T.pieces.sommet);
  assert.equal(r.etat.etage, 26);
  assert.equal(finTour({ ...r.etat, etage: 30 }, 'etages', true).pieces, T.pieces.boss);
  assert.equal(resumeTour(r.etat, 'etages'), T.textes.sommetAtteint);
});

test('Tableau : 5 combats d’affilée de plus en plus durs ; le cinquième gagné donne le titre', () => {
  let e = commencerTour(tourNeuve(), 'tableau', 77);
  const noms: string[] = [];
  let pieces = 0;
  for (let k = 0; k < 5; k++) {
    const d = defiTour(e, 'tableau');
    noms.push(d.tour);
    assert.equal(d.etage, T.tableau.etages[k]);
    const r = finTour(e, 'tableau', true);
    pieces += r.pieces;
    assert.equal(r.fini, k === 4);
    e = r.etat;
  }
  assert.deepEqual(noms, T.tableau.tours);
  assert.equal(e.titres, 1);
  assert.equal(e.tableau, null);
  assert.equal(pieces, 4 * T.tableau.pieces.combat + T.tableau.pieces.titre);
  assert.equal(resumeTour(e, 'tableau'), 'Tableaux gagnés : 1.');
});

test('Tableau : une défaite élimine, le tableau repart du premier tour, sans toucher aux étages', () => {
  let e = commencerTour({ ...tourNeuve(), etage: 12 }, 'tableau', 5);
  e = finTour(e, 'tableau', true).etat;
  assert.equal(e.tableau!.rang, 1);
  const r = finTour(e, 'tableau', false);
  assert.equal(r.etat.tableau, null);
  assert.equal(r.fini, true);
  assert.equal(r.etat.etage, 12);
  assert.equal(defiTour(r.etat, 'tableau').tour, T.tableau.tours[0]);
});

test('Tableau et sans filet : l’adversaire annoncé est bien celui du combat (le tirage est noté au départ)', () => {
  for (const mode of ['tableau', 'sansFilet'] as const) {
    const e = commencerTour(tourNeuve(), mode, 1234);
    assert.equal(defiTour(e, mode).carte, defiTour(e, mode, 999).carte);
    assert.deepEqual(commencerTour(e, mode, 4321), e, 'une épreuve en cours garde son tirage');
  }
});

test('Sans filet : l’Endurance ne revient qu’en partie après une victoire, jamais sous le minimum au départ', () => {
  let e = commencerTour(tourNeuve(), 'sansFilet', 9);
  assert.equal(defiTour(e, 'sansFilet').endurance, 1);
  e = finTour(e, 'sansFilet', true, 0.4).etat;
  assert.equal(e.filet!.etage, 2);
  assert.ok(Math.abs(e.filet!.endurance - (0.4 + T.sansFilet.recuperation)) < 1e-9);
  e = finTour(e, 'sansFilet', true, 0).etat;
  assert.ok(Math.abs(e.filet!.endurance - T.sansFilet.recuperation) < 1e-9);
  assert.equal(defiTour(e, 'sansFilet').endurance, Math.max(T.sansFilet.enduranceMin, T.sansFilet.recuperation));
  assert.equal(finTour(e, 'sansFilet', true, 0.95).etat.filet!.endurance, 1, 'jamais plus que le plein');
  assert.equal(enduranceDepart(40, 0.5), 20);
  assert.equal(enduranceDepart(40, 0), Math.round(40 * T.sansFilet.enduranceMin));
  assert.equal(enduranceDepart(1, 0), 1);
});

test('Sans filet : une défaite renvoie au rez-de-chaussée et garde le record ; un abandon aussi', () => {
  let e = commencerTour(tourNeuve(), 'sansFilet', 9);
  for (let k = 0; k < 3; k++) e = finTour(e, 'sansFilet', true, 0.5).etat;
  const r = finTour(e, 'sansFilet', false);
  assert.equal(r.etat.filet, null);
  assert.equal(r.etat.record, 3);
  assert.match(r.texte, /record/i);
  assert.equal(defiTour(r.etat, 'sansFilet').etage, 1);
  // Un record moins bon ne remplace pas le meilleur.
  const e2 = finTour(commencerTour(r.etat, 'sansFilet', 3), 'sansFilet', false).etat;
  assert.equal(e2.record, 3);
  assert.equal(abandonnerTour(finTour(finTour(commencerTour({ ...tourNeuve(), record: 1 }, 'sansFilet', 2), 'sansFilet', true).etat, 'sansFilet', true).etat, 'sansFilet').record, 2);
  assert.equal(abandonnerTour(commencerTour(tourNeuve(), 'tableau', 2), 'tableau').tableau, null);
  assert.equal(resumeTour(r.etat, 'sansFilet'), 'Ton record sans filet : étage 3.');
  assert.equal(resumeTour(tourNeuve(), 'sansFilet'), T.textes.pasDeRecord);
});

test('Sans filet : monter les 30 étages d’une traite termine la montée avec la prime du sommet', () => {
  let e = commencerTour(tourNeuve(), 'sansFilet', 1), dernier = finTour(e, 'sansFilet', true);
  for (let k = 1; k < T.etages; k++) { e = dernier.etat; dernier = finTour(e, 'sansFilet', true); }
  assert.equal(dernier.fini, true);
  assert.equal(dernier.etat.record, T.etages);
  assert.equal(dernier.pieces, T.sansFilet.pieces.etage + T.pieces.sommet);
});

test('Tour : chaque combat est un combat du monde (expérience pour le lutteur et son équipe)', () => {
  assert.equal(estCombatDuMonde('tour'), true);
});

test('Tour : une sauvegarde abîmée donne une tour neuve ou des valeurs sûres', () => {
  assert.deepEqual(lireTour(null), tourNeuve());
  assert.deepEqual(lireTour({ etage: 99, sommet: 'oui', tableau: { rang: 9, graine: 1 }, titres: -2, filet: { etage: 3, endurance: 7, graine: 5 }, record: 2.5 }),
    { etage: 1, sommet: false, tableau: null, titres: 0, filet: { etage: 3, endurance: 1, graine: 5 }, record: 0 });
  const e = { etage: 14, sommet: true, tableau: { rang: 2, graine: 8 }, titres: 3, filet: null, record: 12 };
  assert.deepEqual(lireTour(JSON.parse(JSON.stringify(e))), e);
});

test('Tour : le nom d’un étage', () => {
  assert.equal(nomEtage(7), 'Étage 7 sur 30');
  assert.equal(nomEtage(10), 'Champion de l’étage 10');
});
