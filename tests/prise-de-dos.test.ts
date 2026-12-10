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
  it('les chiffres sont dans REGLES : 2 points, 1,5 s, les trois attaques aux jambes, l\'ordinateur ne le prend pas', () => {
    assert.equal(P.points, 2);
    assert.equal(P.dureeMs, 1500);
    assert.deepEqual([...P.attaques].sort(), ['double_jambe', 'grande_projection', 'simple_jambe']);
    assert.equal(P.chanceOrdi, 0);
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
    // Vision de jeu ratée (tirage au-dessus de 1/2) : l'occasion de prendre le dos existe quand même.
    const e = jouerTour(monde(), c('double_jambe'), c('esquive'), toujours(0.6), SAUVE);
    assert.equal(e.joueurs[1].initiative, false);
    assert.equal(occasionDos(e), 1);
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

  it('l\'ordinateur qui esquive ne prend pas le dos (chance à 0) et ne tire rien au hasard', () => {
    const e = esquivee('double_jambe');
    let tirages = 0;
    assert.equal(ordiPrendLeDos(e, 1, () => { tirages++; return 0; }), false);
    assert.equal(tirages, 0);
  });
});

describe('Prendre le dos : la partie contre l\'ordinateur et le combat rejoué', () => {
  // Une partie où le joueur esquive une attaque aux jambes de l'ordinateur.
  const partie = (m: boolean) => {
    const p = new Partie('test', 'test', 7, 'normal', testeur({ nom: 'Moi' }), [], false, testeur({ nom: 'Lui' }), false, false, undefined, m);
    p.resoudre(c('feinte'), c('feinte'), false, 'pile');
    p.resoudre(c('esquive'), c('double_jambe'), false, 'pile');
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

  it('l\'ordinateur qui esquive : il ne prend pas le dos, et le hasard n\'avance pas', () => {
    const p = new Partie('test', 'test', 7, 'normal', testeur({ nom: 'Moi' }), [], false, testeur({ nom: 'Lui' }), false, false, undefined, true);
    p.resoudre(c('double_jambe'), c('esquive'), false, 'pile');
    assert.equal(p.occasionDos(), 1);
    const m = p.hasard.marque();
    assert.equal(p.dosOrdi(), null);
    assert.equal(p.hasard.marque(), m);
    assert.equal(p.etat.joueurs[1].score, 0);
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
