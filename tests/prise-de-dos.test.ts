// Prendre le dos après une esquive aux jambes (Corentin, 10/12/2026) : dans les combats du MONDE OUVERT seulement.
// Un test par règle. Décision et questions ouvertes : docs/monde-ouvert/decisions-suite.md.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, REGLES } from '../src/moteur/config';
import { creerCombat, jouerTour, occasionDos, ordiPrendLeDos, prendreLeDos } from '../src/moteur/combat';
import { creerHasard } from '../src/moteur/hasard';
import type { EtatCombat, IdAction } from '../src/moteur/types';
import { Partie } from '../src/page/partie';
import { c, testeur, toujours, tour } from './outils';

const P = REGLES.priseDeDos;
const SAUVE = { choisirFace: () => 'pile' as const }; // pas de tombé : le défenseur devine toujours la pièce
const monde = (m = true): EtatCombat => creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: m });
// A attaque, B esquive (tout réussit).
const esquivee = (attaque: IdAction, m = true, speciale = false): EtatCombat => {
  let e = monde(m);
  if (speciale) e = tour(e, c('defense'), c('defense')); // l'action spéciale se joue à partir du 2e tour
  return tour(e, c(attaque, speciale), c('esquive'), toujours(0), SAUVE);
};

describe('Prendre le dos : l\'occasion', () => {
  it('les chiffres sont dans REGLES : 2 points, 1,5 s, les trois attaques aux jambes, la condition, la chance de l\'ordinateur par niveau', () => {
    assert.equal(P.points, 2);
    assert.equal(P.dureeMs, 1500);
    assert.deepEqual([...P.attaques].sort(), ['double_jambe', 'grande_projection', 'simple_jambe']);
    assert.equal(P.condition, 'vision');
    assert.deepEqual(P.chanceOrdi, { facile: 0, normal: 1 / 3, fort: 2 / 3 });
    assert.equal(P.actif, true);
  });

  for (const a of P.attaques) {
    it(`monde ouvert : ${a} esquivée, celui qui a esquivé peut prendre le dos`, () => {
      const e = esquivee(a);
      assert.equal(occasionDos(e), 1);
      assert.equal(e.joueurs[1].score, 0, 'aucun point tant que l\'occasion n\'est pas saisie');
    });
  }

  it('la version spéciale d\'une attaque aux jambes, esquivée, donne aussi l\'occasion', () => {
    for (const a of P.attaques) {
      const e = esquivee(a, true, true);
      const esquive = e.journal.some((l) => l === 'A ne pourra ni parer ni défendre au prochain tour.');
      assert.ok(esquive, `${a} spéciale : l'esquive l'évite`);
      assert.equal(occasionDos(e), 1);
    }
  });

  it('une attaque qui ne vise pas les jambes, esquivée : pas d\'occasion', () => {
    const autres: IdAction[] = ['attaque_base', 'ceinture_arriere', 'bras_roule', 'german_suplex', 'sortie_zone', 'tour_hanche'];
    for (const a of autres) assert.equal(occasionDos(esquivee(a)), null, a);
  });

  it('une attaque aux jambes arrêtée autrement (parade, défense, sprawl) : pas d\'occasion', () => {
    for (const d of ['parade', 'defense', 'sprawl'] as IdAction[]) {
      const e = tour(monde(), c('double_jambe'), c(d), toujours(0), SAUVE);
      assert.equal(occasionDos(e), null, d);
    }
  });

  it('une esquive dans le vide (pas d\'attaque en face) : pas d\'occasion', () => {
    assert.equal(occasionDos(tour(monde(), c('feinte'), c('esquive'))), null);
  });

  it('l\'attaque aux jambes qui rate toute seule n\'est pas « esquivée » : pas d\'occasion', () => {
    // A est dans le rouge et rate son tirage de précision ; B réussit son esquive.
    const e0 = monde();
    e0.joueurs[0].endurance = 10;
    const tirages = [0.99, 0, 0, 0, 0, 0];
    const e = jouerTour(e0, c('simple_jambe'), c('esquive'), () => tirages.shift() ?? 0, SAUVE);
    assert.ok(e.journal.some((l) => l.startsWith('A rate son action')));
    assert.equal(occasionDos(e), null);
  });

  it('hors du monde ouvert : jamais d\'occasion, et l\'état du combat est exactement le même qu\'avant la règle', () => {
    for (const a of P.attaques) {
      const e = esquivee(a, false);
      assert.equal(occasionDos(e), null);
      assert.ok(!('occasionDos' in e) && !('monde' in e), 'aucun champ en plus hors du monde');
      assert.equal(prendreLeDos(e, 1, 0), e, 'rien à saisir');
      assert.equal(e.joueurs[1].score, 0);
    }
  });

  it('les effets de l\'esquive ne changent pas : Vision de jeu 1 fois sur 2, ni parade ni défense, pas de récupération', () => {
    const avec = esquivee('double_jambe'), sans = esquivee('double_jambe', false);
    assert.deepEqual(avec.journal, sans.journal);
    assert.deepEqual(avec.joueurs, sans.joueurs);
    assert.equal(avec.joueurs[1].initiative, true);
    assert.deepEqual(avec.joueurs[0].interdit?.actions, ['parade', 'defense']);
    assert.equal(avec.joueurs[1].endurance, 100 - ACTIONS.esquive.cout, 'pas de récupération');
  });

  it('condition « vision » : l\'occasion n\'existe que si l\'esquive a donné la Vision de jeu, sans second tirage', () => {
    // Vision de jeu ratée (tirage au-dessus de 1/2) : pas d'occasion.
    for (const a of P.attaques) {
      const rate = jouerTour(monde(), c(a), c('esquive'), toujours(0.6), SAUVE);
      assert.equal(rate.joueurs[1].initiative, false);
      assert.equal(occasionDos(rate), null, a);
      assert.ok(rate.journal.includes('A ne pourra ni parer ni défendre au prochain tour.'), 'l\'esquive a bien évité l\'attaque');
    }
    // Vision de jeu gagnée : occasion. Le monde ne tire pas un nombre de plus que le même tour hors du monde.
    const compter = (m: boolean) => { let n = 0; const e = jouerTour(monde(m), c('double_jambe'), c('esquive'), () => { n++; return 0.4; }, SAUVE); return { n, e }; };
    const avec = compter(true), sans = compter(false);
    assert.equal(avec.e.joueurs[1].initiative, true);
    assert.equal(occasionDos(avec.e), 1);
    assert.equal(avec.n, sans.n, 'aucun tirage en plus');
  });

  it('condition « toujours » (réglage) : l\'occasion existe même sans la Vision de jeu', () => {
    const reglage = P as { condition: string }, avant = P.condition; // réglage changé le temps du test
    reglage.condition = 'toujours';
    try {
      const e = jouerTour(monde(), c('double_jambe'), c('esquive'), toujours(0.6), SAUVE);
      assert.equal(e.joueurs[1].initiative, false);
      assert.equal(occasionDos(e), 1);
    } finally { reglage.condition = avant; }
  });
});

describe('Prendre le dos : saisir l\'occasion', () => {
  it('saisie à temps : +2 points, une prise de 2, la ligne du récit, et l\'occasion est passée', () => {
    const avant = esquivee('simple_jambe');
    const e = prendreLeDos(avant, 1, 400);
    assert.equal(e.joueurs[1].score, P.points);
    assert.deepEqual(e.joueurs[1].prises, [P.points]);
    assert.equal(e.dernierMarqueur, 1);
    assert.deepEqual(e.journal.slice(avant.journal.length), ['B passe dans le dos de A après son esquive.', 'B marque 2 points (Prise de dos).']);
    assert.equal(occasionDos(e), null);
    assert.equal(prendreLeDos(e, 1, 0), e, 'pas deux fois');
    assert.equal(avant.joueurs[1].score, 0, 'l\'état d\'avant n\'est pas modifié');
  });

  it('pile à la fin du délai : encore bon ; juste après : rien', () => {
    assert.equal(prendreLeDos(esquivee('double_jambe'), 1, P.dureeMs).joueurs[1].score, P.points);
    const tard = prendreLeDos(esquivee('double_jambe'), 1, P.dureeMs + 1);
    assert.equal(tard.joueurs[1].score, 0);
    assert.equal(occasionDos(tard), null, 'trop tard : l\'occasion est perdue');
    assert.ok(!tard.journal.some((l) => l.includes('dans le dos')));
  });

  it('l\'attaquant ne peut pas la saisir à la place de celui qui a esquivé', () => {
    const avant = esquivee('double_jambe');
    assert.equal(prendreLeDos(avant, 0, 0), avant);
  });

  it('le tour suivant efface l\'occasion', () => {
    const e = tour(esquivee('double_jambe'), c('feinte'), c('feinte'));
    assert.equal(occasionDos(e), null);
    assert.equal(prendreLeDos(e, 1, 0), e);
  });

  it('pas d\'occasion quand le tour a fini la période (le score est reparti de zéro)', () => {
    let e = monde();
    e.tour = REGLES.toursParPeriode;
    e.joueurs[1].score = 3;
    e = tour(e, c('double_jambe'), c('esquive'), toujours(0), SAUVE);
    assert.equal(e.periode, 2);
    assert.equal(occasionDos(e), null);
    assert.deepEqual(prendreLeDos(e, 1, 0).joueurs.map((j) => j.score), [0, 0]);
  });

  it('l\'ordinateur facile ne prend jamais le dos et ne tire rien au hasard', () => {
    const e = esquivee('double_jambe');
    let tirages = 0;
    assert.equal(ordiPrendLeDos(e, 1, () => { tirages++; return 0; }, 'facile'), false);
    assert.equal(tirages, 0);
  });

  it('l\'ordinateur normal le prend 1 fois sur 3, le fort 2 fois sur 3 (un seul tirage)', () => {
    const e = esquivee('double_jambe');
    let tirages = 0;
    const h = (v: number) => () => { tirages++; return v; };
    assert.equal(ordiPrendLeDos(e, 1, h(0.33), 'normal'), true);
    assert.equal(ordiPrendLeDos(e, 1, h(0.34), 'normal'), false);
    assert.equal(ordiPrendLeDos(e, 1, h(0.66), 'fort'), true);
    assert.equal(ordiPrendLeDos(e, 1, h(0.67), 'fort'), false);
    assert.equal(tirages, 4);
  });

  it('l\'ordinateur sans occasion (pas de Vision de jeu, autre joueur, hors du monde) : rien, aucun tirage', () => {
    let tirages = 0;
    const h = () => { tirages++; return 0; };
    assert.equal(ordiPrendLeDos(jouerTour(monde(), c('double_jambe'), c('esquive'), toujours(0.6), SAUVE), 1, h, 'fort'), false);
    assert.equal(ordiPrendLeDos(esquivee('double_jambe'), 0, h, 'fort'), false);
    assert.equal(ordiPrendLeDos(esquivee('double_jambe', false), 1, h, 'fort'), false);
    assert.equal(tirages, 0);
  });
});

describe('Prendre le dos : l\'écart de 10 points arrête la période tout de suite', () => {
  // B a déjà `score` points, A zéro ; B esquive une double jambe (avec la Vision de jeu) puis prend le dos.
  const avecScore = (score: number, periodes = 0): EtatCombat => {
    const e = monde();
    e.joueurs[1].score = score;
    e.joueurs[1].periodesGagnees = periodes;
    return tour(e, c('double_jambe'), c('esquive'), toujours(0), SAUVE);
  };

  it('8 points d\'avance + 2 : la période est gagnée par supériorité technique, sans attendre le tour suivant', () => {
    const avant = avecScore(REGLES.ecartSuperiorite - P.points);
    assert.equal(avant.periode, 1, 'le tour, lui, n\'a pas fini la période');
    const e = prendreLeDos(avant, 1, 300);
    assert.deepEqual(e.journal.slice(avant.journal.length), [
      'B passe dans le dos de A après son esquive.', 'B marque 2 points (Prise de dos).',
      'Période 1 gagnée par B (supériorité technique) : 0 - 10.',
    ]);
    assert.equal(e.periode, 2);
    assert.equal(e.tour, 1);
    assert.equal(e.joueurs[1].periodesGagnees, 1);
    assert.deepEqual(e.joueurs.map((j) => j.score), [0, 0], 'le score repart de zéro');
    assert.equal(e.termine, false);
  });

  it('7 points d\'avance + 2 : 9 d\'écart, la période continue', () => {
    const e = prendreLeDos(avecScore(REGLES.ecartSuperiorite - P.points - 1), 1, 300);
    assert.equal(e.periode, 1);
    assert.equal(e.joueurs[1].score, REGLES.ecartSuperiorite - 1);
    assert.ok(!e.journal.some((l) => l.includes('supériorité technique')));
  });

  it('si c\'était la période décisive, le combat est fini tout de suite', () => {
    const e = prendreLeDos(avecScore(REGLES.ecartSuperiorite - P.points, REGLES.periodesPourGagner - 1), 1, 300);
    assert.equal(e.termine, true);
    assert.equal(e.vainqueur, 1);
    assert.equal(e.finPar, 'periodes');
  });

  it('trop tard : pas de points, donc pas de fin de période', () => {
    const e = prendreLeDos(avecScore(REGLES.ecartSuperiorite - P.points), 1, P.dureeMs + 1);
    assert.equal(e.periode, 1);
    assert.equal(e.joueurs[1].score, REGLES.ecartSuperiorite - P.points);
  });

  it('même règle qu\'en fin de tour : le même écart atteint par une attaque donne la même ligne', () => {
    const e0 = monde();
    e0.joueurs[0].score = REGLES.ecartSuperiorite - 2;
    const e = tour(e0, c('attaque_base'), c('feinte')); // l'Attaque vaut 2 points
    assert.ok(e.journal.includes('Période 1 gagnée par A (supériorité technique) : 10 - 0.'));
    assert.equal(e.periode, 2);
  });
});

describe('Prendre le dos : la partie contre l\'ordinateur et le combat rejoué', () => {
  // Une partie où le joueur esquive une attaque aux jambes de l'ordinateur.
  const jouee = (graine: number, m: boolean) => {
    const p = new Partie('test', 'test', graine, 'normal', testeur({ nom: 'Moi' }), [], false, testeur({ nom: 'Lui' }), false, false, undefined, m);
    p.resoudre(c('feinte'), c('feinte'), false, 'pile');
    p.resoudre(c('esquive'), c('double_jambe'), false, 'pile');
    return p;
  };
  // Une graine où cette esquive donne la Vision de jeu (1 fois sur 2), donc l'occasion.
  const GRAINE = Array.from({ length: 50 }, (_, k) => k + 1).find((g) => jouee(g, true).etat.joueurs[0].initiative)!;
  const partie = (m: boolean) => jouee(GRAINE, m);
  // L'ordinateur (niveau au choix) esquive la double jambe du joueur.
  const ordiEsquive = (graine: number, niveau: 'facile' | 'normal' | 'fort') => {
    const p = new Partie('test', 'test', graine, niveau, testeur({ nom: 'Moi' }), [], false, testeur({ nom: 'Lui' }), false, false, undefined, true);
    p.resoudre(c('double_jambe'), c('esquive'), false, 'pile');
    return p;
  };

  it('dans le monde, le joueur a l\'occasion ; hors du monde, non (même combat, même numéro)', () => {
    assert.equal(partie(true).occasionDos(), 0);
    const hors = partie(false);
    assert.equal(hors.occasionDos(), null);
    assert.equal(hors.prendreLeDos(0), null);
    assert.ok(!('monde' in hors.rapport().options), 'le rapport d\'un combat hors du monde ne change pas');
    assert.deepEqual(partie(true).etat.journal, hors.etat.journal);
  });

  it('l\'option est éteinte par défaut', () => {
    const p = new Partie('europe', 'usa', 1);
    assert.ok(!('monde' in p.etat));
  });

  it('saisie à temps : les lignes du récit, +2 ; le combat rejoué depuis son rapport donne le même état', () => {
    const p = partie(true);
    const lignes = p.prendreLeDos(600);
    assert.deepEqual(lignes, ['Moi passe dans le dos de Lui après son esquive.', 'Moi marque 2 points (Prise de dos).']);
    assert.equal(p.etat.joueurs[0].score, P.points);
    p.resoudre(c('simple_jambe'), c('feinte'), false, 'pile');
    assert.deepEqual(Partie.rejouer(p.rapport()), p.etat);
    assert.deepEqual(Partie.rejouer(p.rapport()), Partie.rejouer(p.rapport()));
  });

  it('délai passé : rien, et le combat rejoué reste identique', () => {
    const p = partie(true);
    assert.equal(p.prendreLeDos(P.dureeMs + 200), null);
    assert.equal(p.etat.joueurs[0].score, 0);
    p.resoudre(c('simple_jambe'), c('feinte'), false, 'pile');
    assert.deepEqual(Partie.rejouer(p.rapport()), p.etat);
  });

  it('sans la Vision de jeu, la partie ne propose rien', () => {
    const g = Array.from({ length: 50 }, (_, k) => k + 1).find((x) => !jouee(x, true).etat.joueurs[0].initiative)!;
    const p = jouee(g, true);
    assert.equal(p.occasionDos(), null);
    assert.equal(p.prendreLeDos(0), null);
  });

  it('l\'ordinateur facile qui esquive : il ne prend pas le dos, et le hasard n\'avance pas', () => {
    const g = Array.from({ length: 50 }, (_, k) => k + 1).find((x) => ordiEsquive(x, 'facile').occasionDos() === 1)!;
    const p = ordiEsquive(g, 'facile');
    const m = p.hasard.marque();
    assert.equal(p.dosOrdi(), null);
    assert.equal(p.hasard.marque(), m);
    assert.equal(p.etat.joueurs[1].score, 0);
  });

  it('l\'ordinateur normal ou fort qui esquive : il prend parfois le dos (+2, lignes du récit), et le combat rejoué est identique', () => {
    for (const niveau of ['normal', 'fort'] as const) {
      let pris = 0, laisses = 0;
      for (let g = 1; g <= 400; g++) {
        const p = ordiEsquive(g, niveau);
        if (p.occasionDos() !== 1) { assert.equal(p.dosOrdi(), null); continue; }
        const lignes = p.dosOrdi();
        if (lignes) {
          pris++;
          assert.deepEqual(lignes, ['Lui passe dans le dos de Moi après son esquive.', 'Lui marque 2 points (Prise de dos).']);
          assert.equal(p.etat.joueurs[1].score, P.points);
          assert.deepEqual(p.rapport().tours[0].dos, { j: 1, ms: 0 });
        } else { laisses++; assert.equal(p.etat.joueurs[1].score, 0); }
        // La suite du combat, puis le même combat rejoué depuis son rapport.
        p.resoudre(c('feinte'), c('simple_jambe'), false, 'pile');
        p.resoudre(c('simple_jambe'), c('feinte'), false, 'pile');
        assert.deepEqual(Partie.rejouer(p.rapport()), p.etat, `${niveau}, graine ${g}`);
      }
      const part = pris / (pris + laisses);
      assert.ok(pris > 0 && laisses > 0, niveau);
      assert.ok(Math.abs(part - P.chanceOrdi[niveau]) < 0.12, `${niveau} : ${pris} prises sur ${pris + laisses}`);
    }
  });

  it('écart de 10 points sur une prise de dos (joueur puis ordinateur) : période finie tout de suite, combat rejoué identique', () => {
    // Le joueur.
    const p = partie(true);
    p.etat.joueurs[0].score = REGLES.ecartSuperiorite - P.points;
    const lignes = p.prendreLeDos(200)!;
    assert.match(lignes[2], /^Période 1 gagnée par Moi \(supériorité technique\) : 10 - \d+\.$/);
    assert.equal(p.etat.periode, 2);
    // L'ordinateur fort.
    const g = Array.from({ length: 400 }, (_, k) => k + 1).find((x) => { const q = ordiEsquive(x, 'fort'); return q.occasionDos() === 1 && !!q.dosOrdi(); })!;
    const q = ordiEsquive(g, 'fort');
    q.etat.joueurs[1].score = REGLES.ecartSuperiorite - P.points;
    const l2 = q.dosOrdi()!;
    assert.equal(l2[2], 'Période 1 gagnée par Lui (supériorité technique) : 0 - 10.');
    assert.equal(q.etat.periode, 2);
    assert.equal(q.etat.joueurs[1].periodesGagnees, 1);
  });

  it('prise de dos qui finit la période par l\'écart, en jouant vraiment : le combat rejoué depuis son rapport est identique', () => {
    // Combat joué sans toucher à l'état : le joueur mène 8 - 0 (deux Attaques, une Attaque bloquée et la passivité
    // adverse, une Attaque, une Parade), esquive une double jambe avec la Vision de jeu, prend le dos (10 - 0), puis
    // joue encore un tour dans la période 2.
    const debut: [IdAction, IdAction][] = [['attaque_base', 'feinte'], ['attaque_base', 'feinte'], ['attaque_base', 'defense'], ['attaque_base', 'feinte'], ['parade', 'simple_jambe']];
    for (let g = 1; g <= 200; g++) {
      const p = new Partie('test', 'test', g, 'normal', testeur({ nom: 'Moi' }), [], false, testeur({ nom: 'Lui' }), false, false, undefined, true);
      for (const [h, o] of debut) if (!p.etat.termine) p.resoudre(c(h), c(o), false, 'pile');
      if (p.etat.termine || p.etat.joueurs[0].score !== 8 || p.etat.joueurs[1].score !== 0 || p.etat.periode !== 1) continue;
      p.resoudre(c('esquive'), c('double_jambe'), false, 'pile');
      if (p.occasionDos() !== 0 || p.etat.joueurs[1].score !== 0) continue;
      const lignes = p.prendreLeDos(500)!;
      assert.ok(lignes.includes('Période 1 gagnée par Moi (supériorité technique) : 10 - 0.'));
      assert.equal(p.etat.periode, 2);
      p.resoudre(c('simple_jambe'), c('feinte'), false, 'pile');
      assert.deepEqual(Partie.rejouer(p.rapport()), p.etat);
      return;
    }
    assert.fail('aucune graine ne donne ce déroulé');
  });

  it('même graine, mêmes choix : un combat du monde se déroule comme le même combat hors du monde', () => {
    const jouer = (m: boolean) => {
      let e = creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: m });
      const h = creerHasard(123);
      for (const [a, b] of [['feinte', 'feinte'], ['double_jambe', 'esquive'], ['simple_jambe', 'parade'], ['grande_projection', 'esquive']] as [IdAction, IdAction][]) {
        e = jouerTour(e, c(a), c(b), h, SAUVE);
      }
      return e;
    };
    const avec = jouer(true), sans = jouer(false);
    assert.deepEqual(avec.journal, sans.journal);
    assert.deepEqual(avec.joueurs, sans.joueurs);
  });
});
