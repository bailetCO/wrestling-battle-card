// La grande montée (250 étages) et les lutteurs de la tour dans les maisons (src/moteur/tour.ts ; chiffres : REGLES.tour).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES, HABITANTS_TOUR, carnetChambre, chambreACacher, chambreOuverte, absenceMontee, defiHabitantTour, defiTour, duelTourDisponible, etageClassement, finDuelTour, finMontee, finTour, forceMontee, habitantsTourACacher, lireTour, maitreADefier, maitreEtage, monteeNeuve, piecesMontee, resumeTour, texteHabitantTour, tourNeuve, trouverLutteur, type EtatMontee, type EtatTourChampions } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';

const T = REGLES.tour, M = T.montee, H = T.habitants, JOUR = '2026-12-10';
const avec = (m: Partial<EtatMontee>): EtatTourChampions => ({ ...tourNeuve(), montee: { ...monteeNeuve(), classe: true, vu: JOUR, ...m } });
const fin = (e: EtatTourChampions, gagne: boolean, tirage = 0.99, ecart = 0, jour = JOUR) => finMontee(e, gagne, ecart, jour, tirage);
const etat = (r: { etat: EtatTourChampions }) => r.etat.montee!;

test('Montée : 250 étages, des maîtres aux étages 230 à 250 (21), la gloire à partir de 200', () => {
  assert.equal(M.etages, 250);
  assert.equal(M.maitres.a - M.maitres.de + 1, 21);
  assert.equal(M.maitres.a, M.etages);
  assert.equal(M.gloire, 200);
  assert.equal(M.retour, M.gloire - M.pas);
});

test('Montée : le combat de classement envoie plus ou moins haut selon l’écart de points, jusqu’à l’étage 50', () => {
  assert.equal(defiTour(tourNeuve(), 'montee').etage, 1);
  assert.equal(etageClassement(10), 50);
  assert.equal(etageClassement(8), 50);
  assert.equal(etageClassement(5), 30);
  assert.equal(etageClassement(1), 10);
  const r = fin(tourNeuve(), true, 0.99, 9);
  assert.equal(etat(r).etage, 50);
  assert.equal(etat(r).classe, true);
  assert.equal(r.pieces, piecesMontee(50));
});

test('Montée : classement perdu, il est à refaire, sans rien perdre', () => {
  const r = fin(tourNeuve(), false);
  assert.equal(etat(r).classe, false);
  assert.equal(r.pieces, 0);
  assert.equal(defiTour(r.etat, 'montee').etage, 1);
});

test('Montée : une victoire fait monter de 10 étages, une défaite en fait descendre 10', () => {
  assert.equal(etat(fin(avec({ etage: 60 }), true)).etage, 70);
  assert.equal(etat(fin(avec({ etage: 60 }), false)).etage, 50);
});

test('Montée : on ne descend jamais sous l’étage 10', () => {
  assert.equal(etat(fin(avec({ etage: 10 }), false)).etage, M.plancher);
  assert.equal(etat(fin(avec({ etage: 15 }), false)).etage, M.plancher);
});

test('Montée : la prime grandit avec l’étage, et il n’y en a plus à partir de l’étage 200', () => {
  assert.ok(piecesMontee(150) > piecesMontee(50));
  assert.equal(fin(avec({ etage: 150, chambre: true }), true).pieces, piecesMontee(150));
  assert.equal(piecesMontee(200), 0);
  assert.equal(fin(avec({ etage: 200, chambre: true }), true).pieces, 0);
  assert.equal(fin(avec({ etage: 60 }), false).pieces, 0);
});

test('Montée : la clé de la chambre à l’étage 100, une seule fois', () => {
  const r = fin(avec({ etage: 90 }), true);
  assert.equal(etat(r).etage, 100);
  assert.equal(etat(r).chambre, true);
  assert.equal(r.pieces, piecesMontee(90) + M.chambre.pieces);
  const encore = fin({ ...r.etat, montee: { ...etat(r), etage: 90 } }, true);
  assert.equal(encore.pieces, piecesMontee(90));
});

test('Montée : à l’étage 200, 10 victoires ouvrent le défi du premier maître d’étage', () => {
  let e = avec({ etage: 200, chambre: true });
  for (let i = 0; i < M.victoires - 1; i++) e = fin(e, true).etat;
  assert.equal(maitreADefier(e.montee!), 0);
  assert.equal(e.montee!.etage, 200);
  e = fin(e, true).etat;
  assert.equal(maitreADefier(e.montee!), M.maitres.de);
  const d = defiTour(e, 'montee');
  assert.equal(d.etage, M.maitres.de);
  assert.equal(d.carte, maitreEtage(M.maitres.de));
  assert.equal(d.boss, true);
});

test('Montée : 4 défaites à l’étage 200 renvoient à l’étage 190, compteurs remis à zéro', () => {
  let e = avec({ etage: 200, v: 6, chambre: true });
  for (let i = 0; i < M.defaites - 1; i++) e = fin(e, false).etat;
  assert.equal(e.montee!.etage, 200);
  assert.equal(e.montee!.d, M.defaites - 1);
  e = fin(e, false).etat;
  assert.deepEqual([e.montee!.etage, e.montee!.v, e.montee!.d], [M.retour, 0, 0]);
});

test('Montée : à l’étage 200, plus de 90 jours sans lutter renvoient à l’étage 190 (pas un maître, pas plus bas)', () => {
  const e = avec({ etage: 200, v: 3, vu: '2026-09-01' });
  assert.equal(absenceMontee(e, '2026-11-29'), null); // 89 jours
  const r = absenceMontee(e, '2026-12-10');
  assert.equal(r!.etat.montee!.etage, M.retour);
  assert.equal(r!.etat.montee!.v, 0);
  assert.equal(absenceMontee(avec({ etage: 150, vu: '2026-01-01' }), JOUR), null);
  assert.equal(absenceMontee(avec({ etage: 235, maitre: 235, vu: '2026-01-01' }), JOUR), null);
  assert.equal(absenceMontee(tourNeuve(), JOUR), null);
});

test('Montée : battre un maître, c’est prendre son étage ; un maître défie ensuite l’étage au-dessus', () => {
  const pret = avec({ etage: 200, v: M.victoires, chambre: true });
  const r = fin(pret, true);
  assert.equal(etat(r).maitre, M.maitres.de);
  assert.equal(etat(r).etage, M.maitres.de);
  assert.equal(r.fini, false);
  assert.equal(defiTour(r.etat, 'montee').etage, M.maitres.de + 1);
  // Un maître qui perd garde son étage.
  const perdu = fin(r.etat, false);
  assert.equal(etat(perdu).maitre, M.maitres.de);
  assert.equal(etat(perdu).etage, M.maitres.de);
});

test('Montée : perdre contre le premier maître compte comme une défaite de l’étage 200', () => {
  const r = fin(avec({ etage: 200, v: M.victoires, d: M.defaites - 1, chambre: true }), false);
  assert.equal(etat(r).etage, M.retour);
  assert.equal(etat(r).maitre, 0);
});

test('Montée : les maîtres sont des Légendaires, toujours les mêmes ; le dernier étage est gardé par celui des États-Unis', () => {
  for (let n = M.maitres.de; n <= M.maitres.a; n++) {
    assert.equal(trouverLutteur(maitreEtage(n)).rarete, M.maitres.rarete);
    assert.equal(maitreEtage(n), maitreEtage(n));
  }
  assert.equal(trouverLutteur(maitreEtage(M.maitres.a)).nation, T.nationBoss);
  assert.equal(forceMontee(240).maitre, true);
  assert.equal(forceMontee(190).maitre, false);
});

test('Montée : l’étage 250 fait champion de la tour, sa prime une seule fois', () => {
  const r = fin(avec({ etage: 249, maitre: 249, chambre: true }), true);
  assert.equal(etat(r).maitre, 250);
  assert.equal(r.pieces, M.pieces.sommet);
  assert.equal(r.fini, true);
  const encore = fin(r.etat, true);
  assert.equal(encore.pieces, 0);
  assert.equal(etat(encore).maitre, 250);
});

test('Montée : à partir de l’étage 200, une victoire peut donner un objet (1 chance sur 4), pas en dessous', () => {
  assert.ok(fin(avec({ etage: 200 }), true, 0.1).objet);
  assert.equal(fin(avec({ etage: 200 }), true, 0.9).objet, null);
  assert.equal(fin(avec({ etage: 200 }), false, 0.1).objet, null);
  assert.equal(fin(avec({ etage: 100, chambre: true }), true, 0.1).objet, null);
  assert.equal(M.objet.chance, 0.25);
});

test('Montée : les adversaires sont de plus en plus forts avec l’étage', () => {
  const ordre = ['facile', 'normal', 'fort'], note = (n: number) => ordre.indexOf(forceMontee(n).niveau) * 10 + forceMontee(n).grade;
  let avant = 0;
  for (let n = 1; n <= M.etages; n++) { assert.ok(note(n) >= avant, `étage ${n}`); avant = note(n); }
  const d = defiTour(avec({ etage: 120 }), 'montee');
  assert.equal(trouverLutteur(d.carte).rarete, forceMontee(120).rarete);
});

test('Montée : finTour passe par la grande montée sans toucher aux trois autres épreuves', () => {
  const depart = { ...tourNeuve(), etage: 7, titres: 2, record: 4 };
  const r = finTour(depart, 'montee', true, 1, { ecart: 4, jour: JOUR, tirage: 0.9 });
  assert.equal(r.etat.montee!.etage, 30);
  assert.deepEqual([r.etat.etage, r.etat.titres, r.etat.record], [7, 2, 4]);
  assert.ok(resumeTour(r.etat, 'montee').includes('30'));
});

test('Montée et duels : la sauvegarde est relue, une sauvegarde abîmée repart de zéro', () => {
  const e: EtatTourChampions = { ...avec({ etage: 120, chambre: true, n: 9 }), duels: { 'tour-lutteur-club': '2026-12-07' } };
  assert.deepEqual(lireTour(JSON.parse(JSON.stringify(e))), e);
  assert.equal(lireTour({ montee: 'x', duels: 3 }).montee, undefined);
  assert.equal(lireTour({}).duels, undefined);
});

test('Lutteurs de la tour : un par maison, une vraie carte, placé dans sa maison', () => {
  assert.equal(HABITANTS_TOUR.length, 6);
  assert.equal(new Set(HABITANTS_TOUR.map((h) => h.lieu)).size, 6);
  assert.equal(new Set(HABITANTS_TOUR.map((h) => h.carte)).size, 6);
  for (const h of HABITANTS_TOUR) {
    assert.ok(LUTTEURS.some((l) => l.id === h.carte), h.carte);
    assert.ok(h.etage >= 1 && h.etage <= M.etages);
    const lieu = LIEUX[h.lieu], o = lieu.objets.find((x) => x.id === h.id)!;
    assert.ok(o, h.id);
    assert.ok(Math.abs(o.x) < lieu.limite!.l / 2 - 1 && Math.abs(o.z) < lieu.limite!.p / 2 - 1, `${h.id} dans la salle`);
    // Personne d'autre au même endroit.
    for (const a of lieu.objets) if (a !== o && !a.plat) assert.ok(Math.abs(a.x - o.x) > (a.l + o.l) / 2 || Math.abs(a.z - o.z) > (a.p + o.p) / 2, `${h.id} sur ${a.id}`);
  }
});

test('Lutteurs de la tour : il dit son étage et son anecdote ; le maître d’étage le dit aussi', () => {
  for (const h of HABITANTS_TOUR) {
    const t = texteHabitantTour(undefined, h.id, JOUR);
    assert.ok(t.includes(String(h.etage)) && t.includes(h.anecdote));
    assert.ok(t.includes(H.textes.dispo));
  }
  assert.ok(texteHabitantTour(undefined, 'tour-lutteur-ecole', JOUR).includes('maître'));
});

test('Lutteurs de la tour : un combat par semaine chacun, gagné ou perdu', () => {
  const id = HABITANTS_TOUR[0].id, autre = HABITANTS_TOUR[1].id;
  assert.equal(duelTourDisponible(undefined, id, JOUR), true);
  const r = finDuelTour(undefined, id, JOUR, false, 0.1); // jeudi 10/12/2026
  assert.equal(duelTourDisponible(r.etat, id, '2026-12-13'), false); // dimanche, même semaine
  assert.equal(duelTourDisponible(r.etat, autre, JOUR), true);
  assert.equal(duelTourDisponible(r.etat, id, '2026-12-14'), true); // lundi suivant
  assert.ok(texteHabitantTour(r.etat, id, JOUR).includes(H.textes.attente));
  assert.equal(duelTourDisponible(undefined, 'inconnu', JOUR), false);
});

test('Lutteurs de la tour : gagné, des pièces et 1 chance sur 4 d’objet ; perdu, rien ; pas deux fois la même semaine', () => {
  const id = HABITANTS_TOUR[0].id;
  const g = finDuelTour(undefined, id, JOUR, true, 0.1);
  assert.equal(g.pieces, H.pieces);
  assert.ok(g.objet);
  assert.equal(finDuelTour(undefined, id, JOUR, true, 0.3).objet, null);
  assert.deepEqual([finDuelTour(undefined, id, JOUR, false, 0.1).pieces, finDuelTour(undefined, id, JOUR, false, 0.1).objet], [0, null]);
  assert.equal(finDuelTour(g.etat, id, JOUR, true, 0.1).pieces, 0);
  assert.equal(H.objet.chance, 0.25);
});

test('Lutteurs de la tour : sa force est celle de son étage dans la grande montée', () => {
  for (const h of HABITANTS_TOUR) {
    const d = defiHabitantTour(h.id)!, f = forceMontee(h.etage);
    assert.deepEqual([d.carte, d.niveau, d.grade], [h.carte, f.niveau, f.grade]);
  }
  assert.equal(defiHabitantTour('inconnu'), null);
});

test('Lutteurs de la tour : cachés tant que la carte USA est fermée', () => {
  assert.deepEqual(habitantsTourACacher(false), HABITANTS_TOUR.map((h) => h.id));
  assert.deepEqual(habitantsTourACacher(true), []);
});

test('Chambre de l’étage 100 : fermée sans la clé, ouverte avec ; le hall ne montre que l’un des deux ascenseurs', () => {
  const C = T.chambre;
  assert.equal(chambreOuverte(undefined), false);
  assert.equal(chambreOuverte(avec({ etage: 90 })), false);
  assert.deepEqual(chambreACacher(avec({ etage: 90 })), [C.porte.id]);
  const cle = fin(avec({ etage: 90 }), true).etat;
  assert.equal(chambreOuverte(cle), true);
  assert.deepEqual(chambreACacher(cle), [C.porte.ferme]);
  // Redescendu sous l'étage 100, on garde sa clé.
  assert.equal(chambreOuverte(fin(fin(cle, false).etat, false).etat), true);
});

test('Chambre de l’étage 100 : une pièce à visiter (lit, fenêtre, carnet), d’où l’on ressort dans le hall de la tour', () => {
  const C = T.chambre, hall = LIEUX[T.lieu], piece = LIEUX[C.lieu];
  assert.equal(hall.objets.find((b) => b.id === C.porte.id)!.interieur, C.lieu);
  assert.equal(hall.objets.find((b) => b.id === C.porte.ferme)!.dialogue!.texte, C.textes.fermee);
  assert.equal(hall.objets.find((b) => b.id === C.porte.ferme)!.interieur, undefined);
  assert.deepEqual(piece.dehors, { lieu: T.lieu, objet: C.porte.id });
  for (const id of [C.lit.id, C.vue.id, C.carnet.id]) assert.ok(piece.objets.find((b) => b.id === id)?.dialogue, id);
  assert.ok(piece.objets.some((b) => b.sortie));
});

test('Chambre de l’étage 100 : le carnet dit où en est le joueur dans les épreuves', () => {
  const t = carnetChambre({ ...avec({ etage: 120, chambre: true, n: 14 }), titres: 2, record: 6 });
  assert.ok(t.includes('120') && t.includes('14') && t.includes('2 titre') && t.includes('6'));
  assert.ok(!/\{[a-z]+\}/.test(t));
  assert.ok(carnetChambre(undefined).includes(T.chambre.textes.recordNon));
});
