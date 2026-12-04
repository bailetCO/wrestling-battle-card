// Tournoi de Noël (03/12/2026) : tableau commun tiré par le serveur, route de chaque joueur rejouée depuis
// ses seuls choix, classement (place, points, tours), premier quart et barème des récompenses.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partie, HUMAIN } from '../src/page/partie';
import { TOURNOI_NOEL, actionsJouables, creerHasard, peutJouerSpeciale, souffleDispo, type Choix, type Face } from '../src/moteur';
import {
  actionNoel, cartesTableau, decisionCommencer, rapportAccepte, classerNoel, decompte, graineCombat, idEntrant, idsTirage, phaseNoel, pointsCombat, premierQuart,
  recompenseNoel, routeNoel, texteRecompense, tirerTableau, verifierCalendrier, type Inscrit, type Rapport,
} from '../src/page/tournoi-noel';
import { creerIndividuel } from '../src/page/tournoi';

const NATIONS = ['japon', 'iran', 'usa'];
const inscrit = (i: number): Inscrit => ({ uid: `u${i}`, nom: `Lutteur ${i}`, grade: 1 + (i % 3), fiche: { s: 'usa-explosif', n: NATIONS[i % NATIONS.length], a: ['german_suplex', 'sprawl', 'feinte', 'contre'], d: ['parade'], no: `Lutteur ${i}` } });

// Joue la route d'un joueur comme le téléphone (joueur au hasard), en envoyant ses choix combat après combat.
function jouerRoute(tab: ReturnType<typeof tirerTableau>, uid: string, graine: number) {
  const h = creerHasard(graine);
  const rapports: Record<string, Rapport> = {};
  const cartes = cartesTableau(tab)!;
  for (let r = routeNoel(tab, uid, rapports)!; r.prochain !== null; r = routeNoel(tab, uid, rapports)!) {
    const m = r.t.matchs[r.prochain];
    const lui = r.t.lutteurs[m.a === 0 ? m.b! : m.a!];
    const p = new Partie(r.t.lutteurs[0], lui, graineCombat(tab, r.prochain), TOURNOI_NOEL.niveau, cartes.get(r.t.lutteurs[0])!, [], false, cartes.get(lui)!);
    while (!p.etat.termine) {
      const e = p.etat;
      const j = actionsJouables(e, HUMAIN);
      const spe = j.filter((a) => peutJouerSpeciale(e, HUMAIN, a));
      const choix: Choix = souffleDispo(e, HUMAIN) && h() < 0.2 ? { action: 'souffle' } : !j.length ? { action: 'lutte' }
        : spe.length && h() < 0.3 ? { action: spe[0], speciale: true } : { action: j[Math.floor(h() * j.length)] };
      const o = p.choixOrdi();
      p.apercuPourHumain(o.action);
      const fin = p.reactionOrdi(choix, o);
      if (p.resoudre(choix, fin, fin.action !== o.action) === 'pileOuFace') p.resoudre(choix, fin, fin.action !== o.action, (h() < 0.5 ? 'pile' : 'face') as Face);
    }
    rapports[String(r.prochain)] = p.rapport().tours.map((t) => ({ h: t.h, ...(t.f ? { f: t.f } : {}) }));
  }
  return { rapports, route: routeNoel(tab, uid, rapports)! };
}

test('tournoi de Noël : calendrier et phases', () => {
  const t = { ouverture: '2026-12-03T10:00:00.000Z', finInscriptions: '2026-12-05T09:00:00.000Z', finCombats: '2026-12-06T19:00:00.000Z' };
  assert.equal(phaseNoel(t, new Date('2026-12-03T09:00:00Z')), 'avant');
  assert.equal(phaseNoel(t, new Date('2026-12-04T09:00:00Z')), 'inscriptions');
  assert.equal(phaseNoel(t, new Date('2026-12-05T09:00:00Z')), 'combats');
  assert.equal(phaseNoel(t, new Date('2026-12-06T19:00:00Z')), 'fini');
  assert.equal(phaseNoel({ ...t, arrete: true }, new Date('2026-12-04T09:00:00Z')), 'fini');
  assert.equal(verifierCalendrier({ titre: 'Tournoi de Noël', ...t }), null);
  assert.match(verifierCalendrier({ titre: 'x', ...t, finCombats: '2026-12-04T00:00:00Z' })!, /se suivre/);
  assert.match(verifierCalendrier({ titre: '', ...t })!, /Titre/);
  assert.equal(decompte('2026-12-05T09:00:00Z', new Date('2026-12-03T07:30:00Z')), '2 j 1 h');
  assert.equal(decompte('2026-12-05T09:00:00Z', new Date('2026-12-05T07:30:00Z')), '1 h 30 min');
});

test('tournoi de Noël : tableau commun, complété par des Champions du Monde', () => {
  const petit = tirerTableau([inscrit(1), inscrit(2), inscrit(3)], 42);
  assert.equal(petit.entrants.length, 3);
  assert.equal(petit.completes.length, TOURNOI_NOEL.minimum - 3);
  const tab = tirerTableau(Array.from({ length: 11 }, (_, i) => inscrit(i)), 7);
  assert.equal(tab.completes.length, 0);
  assert.ok(cartesTableau(tab));
  // Même tableau pour tous : le premier tour vu par deux joueurs différents oppose les mêmes lutteurs.
  const vu = (uid: string) => {
    const i = tab.entrants.findIndex((e) => e.uid === uid);
    const t = creerIndividuel(idEntrant(i), 0, tab.graine, { tirage: idsTirage(tab) });
    return t.matchs.filter((m) => m.tableau === 'principal' && m.tour === 1).map((m) => [m.a, m.b].map((x) => (x === null || x < 0 ? '-' : t.lutteurs[x])).join('/'));
  };
  assert.deepEqual(vu('u0'), vu('u7'));
  assert.equal(routeNoel(tab, 'inconnu', {}), null);
});

test('tournoi de Noël : la route se rejoue à l\'identique depuis les seuls choix du joueur', () => {
  const tab = tirerTableau(Array.from({ length: 9 }, (_, i) => inscrit(i)), 99);
  const places = new Set<number>();
  for (const [n, e] of tab.entrants.entries()) {
    const { rapports, route } = jouerRoute(tab, e.uid, 500 + n);
    assert.equal(route.prochain, null);
    assert.ok(route.place !== null && route.place >= 1);
    assert.ok(route.combats.length >= 2);
    assert.ok(route.tours > 0);
    places.add(route.place!);
    // Le serveur, avec les mêmes choix, trouve la même route.
    const encore = routeNoel(tab, e.uid, JSON.parse(JSON.stringify(rapports)))!;
    assert.deepEqual([encore.place, encore.points, encore.tours, encore.tombes, encore.periodes], [route.place, route.points, route.tours, route.tombes, route.periodes]);
    // Tombés et périodes jouées (03/12/2026) : comptés combat par combat.
    assert.equal(route.tombes, route.combats.filter((c) => c.tombe).length);
    assert.ok(route.combats.every((c) => c.periodes >= 1 && c.periodes <= 3 && (!c.tombe || c.gagne)));
    assert.equal(route.periodes, route.combats.reduce((s, c) => s + c.periodes, 0));
    // Triche : un combat aux choix inventés (ou abandonné) compte comme perdu, sans points.
    const k = Object.keys(rapports)[0];
    const triche = routeNoel(tab, e.uid, { [k]: [{ h: { action: 'inexistante' } }] })!;
    assert.equal(triche.combats[0].gagne, false);
    assert.equal(triche.combats[0].points, 0);
    assert.equal(triche.combats[0].periodes, 3); // un abandon compte 3 périodes
  }
  assert.ok(places.size > 1); // des joueurs finissent à des places différentes
});

test('tournoi de Noël : points marqués sur tout le combat', () => {
  const tab = tirerTableau([inscrit(1), inscrit(2)], 3);
  const cartes = cartesTableau(tab)!;
  const p = new Partie(idEntrant(0), idEntrant(1), 5, 'normal', cartes.get(idEntrant(0))!, [], false, cartes.get(idEntrant(1))!);
  p.etat.journal.push('Période 1 gagnée par A (points) : 4 - 2.', 'Période 2 gagnée par B (points) : 1 - 3.');
  p.etat.periode = 3;
  p.etat.joueurs[0].score = 5;
  p.etat.joueurs[1].score = 0;
  assert.equal(pointsCombat(p.etat, 0), 10);
  assert.equal(pointsCombat(p.etat, 1), 5);
  p.etat.journal.push('Période 3 gagnée par A (points) : 5 - 0.');
  assert.equal(pointsCombat(p.etat, 0), 10); // déjà notée : pas comptée deux fois
});

test('tournoi de Noël : classement, premier quart et récompenses', () => {
  const r = classerNoel([
    { uid: 'a', nom: 'A', place: 2, points: 30, tours: 40 },
    { uid: 'b', nom: 'B', place: 1, points: 10, tours: 50 },
    { uid: 'c', nom: 'C', place: 2, points: 30, tours: 35 },
    { uid: 'd', nom: 'D', place: 2, points: 31, tours: 60 },
  ]);
  assert.deepEqual(r.map((x) => x.uid), ['b', 'd', 'c', 'a']); // anciens résultats (sans tombés ni périodes)
  // Ordre de Corentin (03/12/2026) : place, tombés, points, périodes jouées (moins = mieux).
  const n = classerNoel([
    { uid: 'points', nom: '', place: 2, tombes: 1, points: 40, periodes: 9, tours: 90 },
    { uid: 'tombes', nom: '', place: 2, tombes: 2, points: 10, periodes: 9, tours: 90 },
    { uid: 'rapide', nom: '', place: 2, tombes: 1, points: 40, periodes: 6, tours: 99 },
    { uid: 'premier', nom: '', place: 1, tombes: 0, points: 0, periodes: 12, tours: 120 },
  ]);
  assert.deepEqual(n.map((x) => x.uid), ['premier', 'tombes', 'rapide', 'points']);
  assert.equal(premierQuart(6), 2);
  assert.equal(premierQuart(10), 3);
  assert.equal(premierQuart(13), 4);
  assert.equal(premierQuart(30), 8);
  assert.deepEqual(recompenseNoel(1, 13), { epiques: 1, cartesNoel: 3, stylesNoel: 1, pieces: 500 });
  assert.deepEqual(recompenseNoel(2, 13), { epiques: 1, cartesNoel: 2, stylesNoel: 1 });
  assert.deepEqual(recompenseNoel(4, 13), { epiques: 1, cartesNoel: 1 });
  assert.deepEqual(recompenseNoel(5, 13), { epiques: 1 }); // hors du premier quart : la participation
  assert.deepEqual(recompenseNoel(3, 6), { epiques: 1 }); // 6 inscrits : 2 récompensés
  assert.equal(texteRecompense(recompenseNoel(1, 13)), 'un booster de Noël + 1 style Noël + 500 pièces + 1 booster épique');
});

test('tournoi de Noël : pastille de l\'accueil tant qu\'il reste une action', () => {
  const moi = { inscrit: false, fini: false, recompense: false, recupere: false };
  assert.equal(actionNoel('inscriptions', moi), 'inscription');
  assert.equal(actionNoel('inscriptions', { ...moi, inscrit: true }), null);
  assert.equal(actionNoel('combats', { ...moi, inscrit: true }), 'combat');
  assert.equal(actionNoel('combats', moi), null);
  assert.equal(actionNoel('fini', { ...moi, inscrit: true, fini: true, recompense: true }), 'recompense');
  assert.equal(actionNoel('fini', { ...moi, inscrit: true, fini: true, recompense: true, recupere: true }), null);
});

test('tournoi d\'entraînement (03/12/2026) : 8 cartes, mêmes règles, classement de tous les inscrits', async () => {
  const { PREFIXE_CHAMPION, TAILLE_ENTRAINEMENT, UID_MOI, classementEntrainement, jouerParOrdi, tableauEntrainement } = await import('../src/page/entrainement-noel');
  const { uid: _u, ...moi } = inscrit(0);
  // Assez de joueurs du jour : 1 + 7 inscrits ; pas assez : complété par des Champions du Monde.
  const plein = tableauEntrainement(moi, Array.from({ length: 20 }, (_, i) => inscrit(i + 1)), 42);
  assert.equal(plein.entrants.length, TAILLE_ENTRAINEMENT);
  assert.equal(plein.completes.length, 0);
  assert.ok(plein.entrants.some((e) => e.uid === UID_MOI));
  const vide = tableauEntrainement(moi, [inscrit(1)], 43);
  assert.equal(vide.entrants.length + vide.completes.length, TAILLE_ENTRAINEMENT);
  assert.equal(new Set(vide.completes).size, vide.completes.length);
  // Le joueur (ici joué par l'ordinateur) finit sa route ; toutes les cartes du tableau sont classées.
  const rapports = jouerParOrdi(plein, UID_MOI, 7);
  assert.equal(routeNoel(plein, UID_MOI, rapports)!.prochain, null);
  const c = classementEntrainement(plein, rapports);
  assert.equal(c.length, TAILLE_ENTRAINEMENT);
  assert.deepEqual(c, classerNoel(c)); // même ordre que le vrai tournoi
  // Avec des Champions ajoutés : eux aussi sont classés (à leur place du tableau), le joueur à sa vraie place.
  const rv = jouerParOrdi(vide, UID_MOI, 8);
  const cv = classementEntrainement(vide, rv);
  assert.equal(cv.length, TAILLE_ENTRAINEMENT);
  assert.equal(cv.filter((r) => r.uid.startsWith(PREFIXE_CHAMPION)).length, vide.completes.length);
  assert.equal(cv.find((r) => r.uid === UID_MOI)!.place, routeNoel(vide, UID_MOI, rv)!.place);
  assert.deepEqual(cv.map((r) => r.place), [...cv.map((r) => r.place)].sort((a, b) => a - b));
  // À égalité de place, un joueur passe devant un Champion.
  for (let i = 1; i < cv.length; i++) {
    if (cv[i].place === cv[i - 1].place) assert.ok(!(cv[i - 1].uid.startsWith(PREFIXE_CHAMPION) && !cv[i].uid.startsWith(PREFIXE_CHAMPION)));
  }
});

// Rejeu d'un combat perdu (contrôle JARVIS du 03/12/2026, point 1).
test('commencer : 1er appel note le début, 2e sans rapport = perdu, rapport seulement pour un combat commencé', () => {
  assert.equal(decisionCommencer(3, 3, {}, {}), 'commencer');
  assert.equal(decisionCommencer(3, 3, {}, { 3: '2026-12-05T09:00:00Z' }), 'perdu');
  assert.equal(decisionCommencer(4, 3, { 3: [] }, { 3: 'x' }), 'deja-joue');
  assert.equal(decisionCommencer(3, 5, {}, {}), 'pas-ton-tour');
  assert.equal(decisionCommencer(null, 3, {}, {}), 'pas-ton-tour');
  assert.equal(rapportAccepte(3, {}), false);
  assert.equal(rapportAccepte(3, { 3: 'x' }), true);
});

test('un combat compté perdu par un 2e « commencer » fait avancer la route comme un abandon', () => {
  const tab = tirerTableau(Array.from({ length: 6 }, (_, i) => inscrit(i)), 4242);
  const r0 = routeNoel(tab, 'u0', {})!;
  const k = r0.prochain!;
  const r1 = routeNoel(tab, 'u0', { [String(k)]: [] })!;
  assert.equal(r1.combats[0].gagne, false);
  assert.equal(r1.combats[0].points, 0);
  assert.notEqual(r1.prochain, k);
});
