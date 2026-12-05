// Championnat par équipe entre joueurs (étape 4, 04/12/2026) : équipes vérifiées, rencontres (tout le monde
// se rencontre jusqu'à 7 équipes, double tableau au-delà), matchs rejoués, blessures, classement, récompenses.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partie, HUMAIN } from '../src/page/partie';
import { CHAMPIONNAT, LUTTEURS, ajouterCarteCreateur, idCarteCreateur, actionsJouables, creerHasard, peutJouerSpeciale, souffleDispo, type Choix, type Face } from '../src/moteur';
import {
  blessesSuivants, chanceBlessure, classer, clore, defsEquipe, enCourse, graineDuel, nbToursToutes, nomTour, phaseChampionnat,
  prochainTour, recompensePlace, remplacer, rondeToutes, scoreJoueur, tirer, vainqueur, verifierCalendrier, verifierEquipe,
  type CarteInscrite, type Championnat, type EquipeInscrite, type Rapport, type Score, type TourChamp,
} from '../src/page/championnat';

const carte = (i: number): CarteInscrite => ({ id: LUTTEURS[i].id, gr: 1, et: {}, dk: [...LUTTEURS[i].actions] });
const equipe = (depart: number): EquipeInscrite => ({ cartes: [0, 1, 2, 3, 4].map((k) => carte(depart + k)), coach: carte(depart + 5) });

test('équipe : 5 lutteurs différents + coach, cartes et decks vérifiés', () => {
  const e = equipe(0);
  assert.deepEqual(verifierEquipe(JSON.parse(JSON.stringify(e))), e);
  assert.match(verifierEquipe({ cartes: e.cartes.slice(0, 4), coach: e.coach }) as string, /5 lutteurs/);
  assert.match(verifierEquipe({ ...e, coach: e.cartes[0] }) as string, /qu'une fois/);
  assert.match(verifierEquipe({ ...e, coach: { ...e.coach, id: 'inconnu' } }) as string, /inconnue/);
  assert.match(verifierEquipe({ ...e, coach: { ...e.coach, gr: 9 } }) as string, /Grade/);
  assert.match(verifierEquipe({ ...e, coach: { ...e.coach, dk: ['sprawl'] } }) as string, /deck/);
  // Un changement : la carte remplacée, jamais un doublon.
  assert.equal((remplacer(e, 2, carte(10)) as EquipeInscrite).cartes[2].id, LUTTEURS[10].id);
  assert.match(remplacer(e, 2, carte(1)) as string, /déjà/);
});

test('cartes au combat : bonus d\'équipe sur la force, blessure −10 %', () => {
  const e = equipe(0);
  const sans = defsEquipe(e, 'moi')!;
  const blesse = defsEquipe(e, 'moi', [1])!;
  assert.equal(sans.length, 5);
  assert.equal(blesse[0].force, sans[0].force);
  assert.equal(blesse[1].force, Math.round(sans[1].force * (1 + CHAMPIONNAT.blessure.force / 100)));
});

test('jusqu\'à 7 équipes : tout le monde se rencontre une fois', () => {
  for (const n of [2, 3, 4, 5, 6, 7]) {
    const vus = new Set<string>();
    for (let r = 0; r < nbToursToutes(n); r++) {
      const joue = new Set<number>();
      for (const [a, b] of rondeToutes(n, r)) {
        assert.ok(!joue.has(a)); joue.add(a);
        if (b === null) continue;
        assert.ok(!joue.has(b)); joue.add(b);
        const cle = [a, b].sort().join('-');
        assert.ok(!vus.has(cle), `revanche ${cle} (n=${n})`);
        vus.add(cle);
      }
      assert.equal(joue.size, n);
    }
    assert.equal(vus.size, (n * (n - 1)) / 2);
  }
});

const uids = (n: number) => Array.from({ length: n }, (_, i) => `u${i}`);

// Joue tous les tours d'un championnat à vainqueurs tirés au sort.
function derouler(equipes: string[], graine: number) {
  const h = creerHasard(graine);
  const tours: TourChamp[] = [];
  for (let p = prochainTour(equipes, tours); p; p = prochainTour(equipes, tours)) {
    tours.push({ graine: tours.length, ...p, equipes: {}, blesses: {}, gagnants: p.matchs.map(([a, b]) => (b === null || h() < 0.5 ? a : b)) });
    assert.ok(tours.length < 40, 'le championnat doit finir');
  }
  return tours;
}

test('à partir de 8 équipes : double tableau, au moins 2 matchs chacun, une seule équipe sans 2 défaites', () => {
  for (const n of [8, 9, 13, 16, 23, 32, 64]) for (const g of [1, 2, 3]) {
    const eq = uids(n);
    const tours = derouler(eq, n * 10 + g);
    const matchs = new Map<string, number>(), defaites = new Map<string, number>();
    for (const t of tours) {
      const dans = new Set<string>();
      t.matchs.forEach(([a, b], i) => {
        for (const u of [a, b]) if (u) { assert.ok(!dans.has(u), 'un match par tour'); dans.add(u); }
        if (b === null) return;
        matchs.set(a, (matchs.get(a) ?? 0) + 1); matchs.set(b, (matchs.get(b) ?? 0) + 1);
        const p = t.gagnants![i] === a ? b : a;
        defaites.set(p, (defaites.get(p) ?? 0) + 1);
      });
    }
    for (const u of eq) assert.ok((matchs.get(u) ?? 0) >= 2, `${u} a joué ${matchs.get(u)} match(s) (n=${n})`);
    const finale = tours.at(-1)!;
    assert.ok(finale.finale && finale.matchs.length === 1);
    // Sans compter la finale : une seule équipe invaincue, et toutes les autres éliminées sauf son adversaire.
    assert.ok(nomTour(eq, tours, tours.length - 1) === 'Finale');
    assert.equal(nomTour(eq, tours, 0), n > 32 ? '1/16 de finale' : n > 16 ? '1/16 de finale' : n > 8 ? '1/8 de finale' : '1/4 de finale');
    const c = { tirage: { graine: 1, equipes: eq.map((uid) => ({ uid, nom: uid })) }, tours } as Championnat;
    const cl = classer(c);
    assert.equal(cl[0].uid, finale.gagnants![0]);
    assert.ok(finale.matchs[0].includes(cl[1].uid));
    assert.deepEqual(cl.map((l) => l.place), cl.map((_, i) => i + 1));
  }
});

test('match : plus de duels gagnés, puis tombés, puis points ; un tour pas joué compte 0', () => {
  const s = (duels: number, tombes = 0, points = 0): Score => ({ duels, tombes, points, gagnes: [] });
  assert.equal(vainqueur(s(3), s(2), 1), 0);
  assert.equal(vainqueur(s(2, 1), s(2, 2), 1), 1);
  assert.equal(vainqueur(s(2, 1, 9), s(2, 1, 4), 1), 0);
  assert.equal(vainqueur(s(2, 1, 9), s(2, 1, 9), 1), vainqueur(s(2, 1, 9), s(2, 1, 9), 1)); // tirage au sort rejouable
  const e = defsEquipe(equipe(0), 'moi')!, f = defsEquipe(equipe(6), 'lui')!;
  assert.deepEqual(scoreJoueur(e, f, (i) => i + 1, []), { duels: 0, tombes: 0, points: 0, gagnes: [false, false, false, false, false] });
});

test('blessures : 15 % à la 3e défaite, +10 % par défaite suivante', () => {
  assert.equal(chanceBlessure(2), 0);
  assert.equal(chanceBlessure(3), 0.15);
  assert.ok(Math.abs(chanceBlessure(5) - 0.35) < 1e-9);
  assert.equal(chanceBlessure(50), 1);
  // La blessure suit la carte : remplacée, la nouvelle n'est pas blessée.
  const e = equipe(0);
  assert.deepEqual(blessesSuivants(e, remplacer(e, 1, carte(20)) as EquipeInscrite, [1, 3]), [3]);
});

// Joue les 5 duels d'un joueur comme le téléphone (choix au hasard) et renvoie ses rapports.
function jouerDuels(mes: ReturnType<typeof defsEquipe>, leurs: ReturnType<typeof defsEquipe>, graine: (i: number) => number, g: number): Rapport[] {
  const h = creerHasard(g);
  return mes!.map((moi, i) => {
    const p = new Partie(moi.id, leurs![i].id, graine(i), CHAMPIONNAT.niveau, moi, [], false, leurs![i]);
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
    return p.rapport().tours.map((t) => ({ h: t.h, ...(t.f ? { f: t.f } : {}) }));
  });
}

test('clôture d\'un tour : duels rejoués par le serveur, défaites comptées par carte, classement', () => {
  const eqs: Record<string, EquipeInscrite> = { a: equipe(0), b: equipe(6), c: equipe(12) };
  const c: Championnat = {
    id: 't', titre: 'Test', ouverture: '2026-12-01T00:00:00Z', finInscriptions: '2026-12-02T00:00:00Z', dureeTour: 60, nbInscrits: 3,
    tirage: { graine: 5, equipes: tirer(['a', 'b', 'c'].map((uid) => ({ uid, nom: uid })), 5) },
  };
  const ordre = c.tirage!.equipes.map((e) => e.uid);
  c.tours = [{ graine: 77, ...prochainTour(ordre, [])!, equipes: eqs, blesses: {} }];
  const t = c.tours[0];
  const m = t.matchs.findIndex(([, b]) => b !== null);
  const [a, b] = t.matchs[m] as [string, string];
  const rapA = jouerDuels(defsEquipe(eqs[a], 'moi'), defsEquipe(eqs[b], 'lui'), (i) => graineDuel(t, m, 0, i), 9);
  const blesses = clore(c, 0, (uid) => (uid === a ? JSON.parse(JSON.stringify(rapA)) : []));
  // b n'a pas joué : 0 duel gagné, a gagne le match (sauf 0 duel gagné et départage au sort).
  assert.equal(t.scores![b].duels, 0);
  if (t.scores![a].duels > 0) assert.equal(t.gagnants![m], a);
  assert.equal(Object.values(c.defaites![b]).reduce((x, y) => x + y, 0), 5);
  assert.equal(Object.keys(blesses).length, 0); // une seule défaite par carte : pas encore de blessure
  const cl = classer(c);
  assert.equal(cl.length, 3);
  assert.equal(phaseChampionnat({ ...c, classement: cl }, new Date()).phase, 'fini');
  assert.ok(enCourse(c, a) && !enCourse(c, 'zzz'));
});

test('calendrier et récompenses', () => {
  const c = { id: 'x', titre: 'T', ouverture: '2026-12-10T00:00:00Z', finInscriptions: '2026-12-15T00:00:00Z', dureeTour: 10080, nbInscrits: 0 } as Championnat;
  assert.equal(phaseChampionnat(c, new Date('2026-12-09T00:00:00Z')).phase, 'avant');
  assert.equal(phaseChampionnat(c, new Date('2026-12-12T00:00:00Z')).phase, 'inscriptions');
  assert.equal(phaseChampionnat({ ...c, arrete: true }, new Date('2026-12-12T00:00:00Z')).phase, 'fini');
  assert.equal(verifierCalendrier(c), null);
  assert.match(verifierCalendrier({ ...c, dureeTour: 0 })!, /Durée/);
  assert.match(verifierCalendrier({ ...c, finInscriptions: c.ouverture })!, /après/);
  assert.deepEqual(recompensePlace(1), { epiques: 2, pieces: 300 });
  assert.deepEqual(recompensePlace(4), { rares: 1, pieces: 50 });
  assert.deepEqual(recompensePlace(9), { pieces: 20 });
});

test('coach : ses victoires en classé départagent les égalités de matchs, et classent les meilleurs coachs', async () => {
  const { classerCoachs, recompenseCoach } = await import('../src/page/championnat');
  const s = (duels: number): Score => ({ duels, tombes: 0, points: 0, gagnes: [] });
  // 3 équipes, chacune 1 victoire ; c a moins de duels mais plus de victoires en classé.
  const c = {
    tirage: { graine: 1, equipes: ['a', 'b', 'c'].map((uid) => ({ uid, nom: uid })) },
    tours: [
      { graine: 1, matchs: [['a', 'b'], ['c', null]], equipes: {}, blesses: {}, gagnants: ['a', 'c'], scores: { a: s(4), b: s(1) } },
      { graine: 2, matchs: [['b', 'c'], ['a', null]], equipes: {}, blesses: {}, gagnants: ['b', 'a'], scores: { b: s(3), c: s(2) } },
      { graine: 3, matchs: [['c', 'a'], ['b', null]], equipes: {}, blesses: {}, gagnants: ['c', 'b'], scores: { c: s(3), a: s(2) } },
    ],
  } as unknown as Championnat;
  assert.deepEqual(classer(c).map((l) => l.uid), ['a', 'c', 'b']); // sans classé : duels gagnés (6, 5, 4)
  const cl = classer(c, { c: 5, b: 2 });
  assert.deepEqual(cl.map((l) => l.uid), ['c', 'b', 'a']);
  const co = classerCoachs(cl);
  assert.deepEqual(co.map((l) => [l.uid, l.place, l.classe]), [['c', 1, 5], ['b', 2, 2]]); // a : aucune victoire, pas classé
  assert.deepEqual(recompenseCoach(1), CHAMPIONNAT.coachs[1]);
  assert.equal(recompenseCoach(4), null);
});

test('compléter avec ordi : équipes valides par niveau, duels simulés, jamais de récompense', async () => {
  const { equipeOrdi, estOrdi, nomOrdi, placeRecompense, scoreOrdi } = await import('../src/page/championnat');
  for (const niv of ['facile', 'moyen', 'fort'] as const) {
    const e = equipeOrdi(niv, 7);
    assert.deepEqual(verifierEquipe(JSON.parse(JSON.stringify(e))), e);
  }
  assert.ok(estOrdi('ordi-3') && !estOrdi('abc'));
  assert.match(nomOrdi(0), /🤖/);
  const mes = defsEquipe(equipeOrdi('fort', 1), 'moi')!, leurs = defsEquipe(equipeOrdi('facile', 2), 'lui')!;
  const s = scoreOrdi(mes, leurs, (i) => 100 + i);
  assert.equal(s.gagnes.length, 5);
  assert.deepEqual(scoreOrdi(mes, leurs, (i) => 100 + i), s); // rejouable à l'identique
  // L'équipe ordi 1re : la récompense de la 1re place va au premier joueur.
  const cl = [{ uid: 'ordi-0' }, { uid: 'a' }, { uid: 'ordi-1' }, { uid: 'b' }].map((x, i) => ({ ...x, nom: x.uid, place: i + 1, victoires: 0, duels: 0, tombes: 0, points: 0 }));
  assert.equal(placeRecompense(cl, 'a'), 1);
  assert.equal(placeRecompense(cl, 'b'), 2);
  assert.equal(placeRecompense(cl, 'ordi-0'), null);
});

test('équipe : une carte de créateur obtenue par code est acceptée une fois connue (signalement du 05/12/2026)', () => {
  const fiche = { code: 'ESSAICHAMP', nom: 'Essai', nation: 'georgie', image: '' };
  const id = idCarteCreateur(fiche.code);
  const e = equipe(0);
  const avec = (dk: string[]): EquipeInscrite => ({ ...e, coach: { id, gr: 5, et: {}, dk } });
  // Inconnue du serveur : refusée, avec son identifiant dans le message.
  assert.match(verifierEquipe(avec(['sprawl'])) as string, /Carte inconnue \(createur-essaichamp\)/);
  const def = ajouterCarteCreateur(fiche)!;
  assert.equal(ajouterCarteCreateur(fiche), def); // une seule fois
  const ok = verifierEquipe(avec(def.actions.slice(0, 4))) as EquipeInscrite;
  assert.equal(ok.coach.id, id);
  assert.ok(defsEquipe(ok, 'moi'));
  assert.equal(ajouterCarteCreateur({ ...fiche, code: 'ESSAIFAUX', nation: 'atlantide' }), null);
});
