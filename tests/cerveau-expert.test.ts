// Le niveau « expert » du lutteur dirigé par le jeu (monde ouvert, Corentin 10/12/2026) : le cerveau à pleine
// puissance, sans retenue ni erreurs, réservé à Toto et au dernier gardien de pont. Un test par règle.
// Règles : src/moteur/cerveau.ts ; chiffres : REGLES.cerveau.niveaux.expert et REGLES.cerveau.niveauExpert.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES } from '../src/moteur/config';
import { apercuInitiative, chanceDosOrdi, creerCombat, jouerTour } from '../src/moteur/combat';
import { NIVEAUX_CERVEAU, SANS_ERREUR, choixCerveau, niveauCerveauMonde, reactionCerveau, reflechir, tirerErreurs } from '../src/moteur/cerveau';
import { creerHasard } from '../src/moteur/hasard';
import type { Choix, DefLutteur, EtatCombat, IdAction } from '../src/moteur/types';
import { Partie } from '../src/page/partie';
import { combatTest } from './outils';
import { combatContreOrdi } from './outils-rejeu';

const CARTE: Partial<DefLutteur> = { actions: ['double_jambe', 'defense', 'feinte', 'contre'], familleSpeciale: 'attaque' };
// Une situation où toutes les erreurs de débutant sont possibles : fatigué, en tête, un combo prêt, une action à répéter.
function situationPiege(): EtatCombat {
  const e = combatTest(CARTE, CARTE);
  e.monde = true;
  e.tour = 5; e.tourGlobal = 5;
  e.joueurs[0].endurance = 30; e.joueurs[0].souffleUtilise = true;
  e.joueurs[0].score = 3; e.joueurs[0].derniereReussie = 'feinte';
  e.derniersChoix = [{ action: 'feinte' }, { action: 'feinte' }];
  return e;
}
const meilleur = (valeurs: number[]) => valeurs.indexOf(Math.max(...valeurs));

test('expert : c\'est un 4e niveau du cerveau, avec tout ce que sait le fort', () => {
  assert.deepEqual(NIVEAUX_CERVEAU, ['facile', 'normal', 'fort', 'expert']);
  const N = REGLES.cerveau.niveaux;
  for (const savoir of ['echantillons', 'lectureHabitudes', 'partEquilibre', 'saitEtreVu'] as const) assert.equal(N.expert[savoir], N.fort[savoir], savoir);
});

test('expert : sans retenue (il n\'hésite jamais, là où le fort hésite)', () => {
  assert.equal(REGLES.cerveau.niveaux.expert.hesitation, 0);
  assert.ok(REGLES.cerveau.niveaux.fort.hesitation > 0);
});

test('expert : il joue toujours le choix qu\'il note le mieux ; le fort s\'en écarte parfois', () => {
  let ecartsExpert = 0, ecartsFort = 0;
  for (let g = 1; g <= 80; g++) {
    const e = combatTest(CARTE, CARTE);
    e.monde = true;
    e.tour = 2 + (g % 8); e.tourGlobal = e.tour;
    e.joueurs[0].score = g % 4; e.joueurs[1].score = (g * 3) % 4;
    const x = reflechir(e, 0, creerHasard(g), 'expert');
    if (x.miens.indexOf(x.choix) !== meilleur(x.valeurs)) ecartsExpert++;
    const f = reflechir(e, 0, creerHasard(g), 'fort');
    if (f.miens.indexOf(f.choix) !== meilleur(f.valeurs)) ecartsFort++;
  }
  assert.equal(ecartsExpert, 0);
  assert.ok(ecartsFort > 0, `${ecartsFort}/80`);
});

test('expert : aucune erreur de débutant, même quand la situation s\'y prête', () => {
  const E = REGLES.cerveau.niveaux.expert;
  assert.deepEqual(E.erreurs, { attaquerFatigue: 0, oublierCombo: 0, laisserFilerAvance: 0, gaspillerSpeciale: 0, oublierSpeciale: 0, seRepeter: 0 });
  const e = situationPiege(), h = creerHasard(7);
  for (let i = 0; i < 300; i++) assert.deepEqual(tirerErreurs(e, 0, h, 'expert'), SANS_ERREUR);
  // La même situation fait bien se tromper le facile : le test regarde au bon endroit.
  let erreursFacile = 0;
  for (let i = 0; i < 300; i++) if (Object.values(tirerErreurs(e, 0, h, 'facile')).some(Boolean)) erreursFacile++;
  assert.ok(erreursFacile > 200, `${erreursFacile}/300`);
});

test('expert : il lit toujours la Vision de jeu (il regarde, et ne croit pas la première action montrée)', () => {
  assert.deepEqual(REGLES.cerveau.niveaux.expert.vision, { ignorer: 0, croireLaPremiere: 0 });
  // Devant deux attaques montrées, il ne garde jamais une feinte ni une attaque simple ; l'ordre montré ne change rien.
  const e = combatTest(CARTE, CARTE);
  e.monde = true; e.tour = 5; e.tourGlobal = 5; e.joueurs[0].initiative = true;
  for (let g = 1; g <= 40; g++) {
    const a = reactionCerveau(e, 0, { action: 'feinte', speciale: false }, ['double_jambe', 'attaque_base'], creerHasard(g), 'expert');
    const b = reactionCerveau(e, 0, { action: 'feinte', speciale: false }, ['attaque_base', 'double_jambe'], creerHasard(g), 'expert');
    assert.deepEqual(a, b);
    assert.ok(a.action === 'defense' || a.action === 'contre' || a.speciale, `a joué ${a.action}`);
  }
});

test('expert : il ne triche pas et ne fuit jamais (combats entiers, dans les règles, sans toucher à l\'état)', () => {
  for (let g = 0; g < 4; g++) {
    const h = creerHasard(300 + g);
    let e = creerCombat(LUTTEURS[(g * 17) % LUTTEURS.length], LUTTEURS[(g * 29 + 5) % LUTTEURS.length], { monde: true });
    while (!e.termine) {
      const avant = structuredClone(e);
      const c: [Choix, Choix] = [choixCerveau(e, 0, h, 'expert'), choixCerveau(e, 1, h, 'expert')];
      for (const j of [0, 1] as const) {
        const vues = apercuInitiative(e, j, c[j === 0 ? 1 : 0].action as IdAction, h);
        if (vues) c[j] = reactionCerveau(e, j, c[j], vues, h, 'expert');
      }
      assert.deepEqual(e, avant); // réfléchir ne change rien au combat
      assert.ok(c[0].action !== 'fuite' && c[1].action !== 'fuite');
      e = jouerTour(e, c[0], c[1], h); // jouerTour refuse toute action non permise
    }
  }
});

test('expert : il est plus fort que le fort (plus de la moitié des 60 combats, cartes en miroir)', () => {
  let expert = 0;
  const n = 60;
  for (let i = 0; i < n; i++) {
    const h = creerHasard(900 + i);
    const cote = (i % 2) as 0 | 1; // le camp de l'expert
    const a = LUTTEURS[(i * 13) % LUTTEURS.length], b = LUTTEURS[(i * 7 + 3) % LUTTEURS.length];
    let e = creerCombat(a, b, { monde: true });
    while (!e.termine) e = jouerTour(e, choixCerveau(e, 0, h, cote === 0 ? 'expert' : 'fort'), choixCerveau(e, 1, h, cote === 1 ? 'expert' : 'fort'), h);
    if (e.vainqueur === cote) expert++;
  }
  assert.ok(expert / n > 0.5, `${expert}/${n}`);
});

test('expert : réservé à Toto et au dernier gardien de pont ; tous les autres gardent leur niveau', () => {
  assert.deepEqual([...REGLES.cerveau.niveauExpert.personnages].sort(), ['fantome-georgie', 'toto']);
  // Le dernier gardien : le dernier de ceux qui barrent vraiment un pont (Cocoach, sur la Route des Nations, laisse passer).
  const gardiens = Object.values(REGLES.ponts).flatMap((p) => p.gardiens as readonly { perso: string; laissePasser?: boolean }[]);
  const dernier = gardiens.filter((g) => !g.laissePasser).at(-1)!;
  assert.equal(dernier.perso, 'fantome-georgie');
  for (const niveau of ['facile', 'normal', 'fort'] as const) {
    assert.equal(niveauCerveauMonde('toto', niveau), 'expert');
    assert.equal(niveauCerveauMonde(dernier.perso, niveau), 'expert');
    const autres = [null, 'malik', 'rival', 'coureur', 'inconnu', ...gardiens.map((g) => g.perso).filter((p) => p !== dernier.perso)];
    for (const qui of autres) assert.equal(niveauCerveauMonde(qui, niveau), niveau, String(qui));
  }
});

test('expert : sa chance de prendre le dos est dans REGLES.cerveau.niveauExpert (celle du fort)', () => {
  assert.equal(chanceDosOrdi('expert'), REGLES.cerveau.niveauExpert.chanceDos);
  assert.equal(REGLES.cerveau.niveauExpert.chanceDos, REGLES.priseDeDos.chanceOrdi.fort);
  for (const niveau of ['facile', 'normal', 'fort'] as const) assert.equal(chanceDosOrdi(niveau), REGLES.priseDeDos.chanceOrdi[niveau]);
});

test('expert : dans un combat du monde, la Partie fait lutter l\'adversaire en expert, et le combat se rejoue à l\'identique', () => {
  const a = LUTTEURS[3], b = LUTTEURS[40];
  const partie = (monde: boolean, expert: boolean) => new Partie(a.id, b.id, 4242, 'fort', a, [], false, b, false, false, undefined, monde, null, expert);
  assert.equal(partie(true, true).niveauCerveau, 'expert');
  assert.equal(partie(true, false).niveauCerveau, 'fort');
  assert.equal(partie(true, true).rapport().options.expert, true);
  assert.equal(partie(true, false).rapport().options.expert, undefined);
  // Le récit d'un combat contre l'expert n'est pas celui du même combat contre le fort.
  let differents = 0;
  for (let g = 1; g <= 10; g++) {
    const x = combatContreOrdi(g * 7919 + 13, 'fort', { monde: true, expert: true });
    if (x.empreinte !== combatContreOrdi(g * 7919 + 13, 'fort', { monde: true }).empreinte) differents++;
    // Rejoué depuis son rapport : le même état final.
    assert.deepEqual(Partie.rejouer(x.partie.rapport()).journal, x.partie.etat.journal);
  }
  assert.ok(differents >= 7, `${differents}/10`);
});

test('expert : il n\'existe pas hors du monde (un combat hors du monde garde son niveau et son récit)', () => {
  const a = LUTTEURS[3], b = LUTTEURS[40];
  const p = new Partie(a.id, b.id, 4242, 'fort', a, [], false, b, false, false, undefined, false, null, true);
  assert.equal(p.niveauCerveau, 'fort');
  assert.equal(p.rapport().options.expert, undefined);
  for (let g = 1; g <= 5; g++) assert.equal(combatContreOrdi(g * 7919 + 13, 'fort', { expert: true }).empreinte, combatContreOrdi(g * 7919 + 13, 'fort').empreinte);
});

test('expert : une décision reste instantanée (moins de 30 ms en moyenne sur un combat)', () => {
  const h = creerHasard(5);
  let e = creerCombat('usa', 'japon', { monde: true });
  let total = 0, n = 0;
  while (!e.termine) {
    const t0 = performance.now();
    const c = choixCerveau(e, 1, h, 'expert');
    total += performance.now() - t0; n++;
    e = jouerTour(e, choixCerveau(e, 0, h, 'normal'), c, h);
  }
  assert.ok(total / n < 30, `${(total / n).toFixed(1)} ms en moyenne`);
});
