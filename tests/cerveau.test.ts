// Le cerveau du lutteur dirigé par le jeu (monde ouvert, Corentin 10/12/2026) : un test par « savoir ».
// Règles : src/moteur/cerveau.ts ; chiffres : REGLES.cerveau ; styles : src/moteur/styles.ts.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, LUTTEURS, REGLES } from '../src/moteur/config';
import { actionsHorsFuite, apercuInitiative, creerCombat, jouerTour, peutJouerSpeciale, souffleDispo } from '../src/moteur/combat';
import {
  SANS_ERREUR, TOUT_SAVOIR, choixCerveau, choixPossibles, coutChoix, equilibre, reactionCerveau, reflechir, tirerErreurs, valeurEtat, type Erreurs,
} from '../src/moteur/cerveau';
import { creerHasard } from '../src/moteur/hasard';
import type { Niveau } from '../src/moteur/ia';
import type { StyleLutte } from '../src/moteur/styles';
import type { Choix, DefLutteur, EtatCombat, Famille, IdAction } from '../src/moteur/types';
import { combatTest } from './outils';

// Une carte simple : une grosse attaque, une défense, une feinte, un contre ; action spéciale d'attaque.
const CARTE: Partial<DefLutteur> = { actions: ['double_jambe', 'defense', 'feinte', 'contre'], familleSpeciale: 'attaque' };
type Prep = (e: EtatCombat) => void;
function situation(prep: Prep = () => {}, a: Partial<DefLutteur> = CARTE, b: Partial<DefLutteur> = CARTE): EtatCombat {
  const e = combatTest(a, b);
  e.monde = true;
  e.tour = 5; e.tourGlobal = 5;
  prep(e);
  return e;
}
const famille = (c: Choix): Famille | null => (c.action === 'lutte' || c.action === 'souffle' || c.action === 'fuite' ? null : ACTIONS[c.action].famille);
interface Options { niveau?: Niveau; style?: StyleLutte | null; vues?: Choix['action'][] | null; erreurs?: Erreurs; n?: number }
// Les choix du cerveau (joueur 0) sur `n` tirages différents, comptés par action (« * » : action spéciale).
function choix(e: EtatCombat, o: Options = {}): { liste: Choix[]; part: (test: (c: Choix) => boolean) => number } {
  const liste: Choix[] = [];
  for (let g = 1; g <= (o.n ?? 60); g++) liste.push(reflechir(e, 0, creerHasard(g * 31), o.niveau ?? 'fort', o.style ?? null, o.vues ?? null, o.erreurs).choix);
  return { liste, part: (t) => liste.filter(t).length / liste.length };
}
// La note que le cerveau fort donne à chacun de ses choix (« double_jambe* » : la version spéciale). Le fort ne joue pas
// toujours son choix le mieux noté (REGLES.cerveau.niveaux.fort.hesitation, réglée pour laisser 45 % de victoires au
// joueur expérimenté) : ses « savoirs » se vérifient donc sur ses notes, et sur la fréquence de ses choix.
function notes(e: EtatCombat): Record<string, number> {
  const r = reflechir(e, 0, creerHasard(31), 'fort', null, null, SANS_ERREUR);
  return Object.fromEntries(r.miens.map((c, i) => [c.action + (c.speciale ? '*' : ''), r.valeurs[i]]));
}
const estAttaque = (c: Choix) => famille(c) === 'attaque';
const finDePeriode = (moi: number, lui: number): Prep => (e) => { e.tour = 10; e.tourGlobal = 10; e.joueurs[0].score = moi; e.joueurs[1].score = lui; };

// ---------- Il joue dans les règles ----------

test('cerveau : aux 3 niveaux, un combat entier se joue sans action interdite, et il ne fuit jamais', () => {
  for (const niveau of ['facile', 'normal', 'fort'] as const) {
    for (let g = 0; g < 4; g++) {
      const h = creerHasard(100 + g);
      let e = creerCombat(LUTTEURS[(g * 17) % LUTTEURS.length], LUTTEURS[(g * 29 + 5) % LUTTEURS.length], { monde: true });
      while (!e.termine) {
        const c: [Choix, Choix] = [choixCerveau(e, 0, h, niveau), choixCerveau(e, 1, h, niveau)];
        for (const j of [0, 1] as const) {
          const vues = apercuInitiative(e, j, c[j === 0 ? 1 : 0].action as IdAction, h);
          if (vues) c[j] = reactionCerveau(e, j, c[j], vues, h, niveau);
        }
        assert.ok(c[0].action !== 'fuite' && c[1].action !== 'fuite');
        e = jouerTour(e, c[0], c[1], h); // jouerTour refuse toute action non permise
      }
    }
  }
  assert.equal(REGLES.cerveau.fuite, false);
});

test('cerveau : sans endurance et second souffle déjà pris, il lutte', () => {
  const e = situation((x) => { x.joueurs[0].endurance = 0; x.joueurs[0].souffleUtilise = true; });
  assert.deepEqual(choixCerveau(e, 0, creerHasard(1), 'fort'), { action: 'lutte' });
});

test('cerveau : aucun bonus de chiffres, à aucun niveau (il joue la carte telle quelle)', () => {
  const e = situation();
  const avant = structuredClone(e);
  for (const niveau of ['facile', 'normal', 'fort'] as const) choixCerveau(e, 1, creerHasard(3), niveau, 'attaquant');
  assert.deepEqual(e, avant); // réfléchir ne change rien à l'état du combat
});

test('cerveau : même situation, même tirage, même choix', () => {
  const e = situation();
  for (const niveau of ['facile', 'normal', 'fort'] as const) {
    assert.deepEqual(choixCerveau(e, 0, creerHasard(9), niveau), choixCerveau(e, 0, creerHasard(9), niveau));
  }
});

// ---------- Noter une situation ----------

test('note d\'une situation : un tombé vaut tout, une période d\'avance vaut plus que des points', () => {
  const e = situation();
  assert.equal(valeurEtat({ ...e, termine: true, vainqueur: 0 }, 0), 1);
  assert.equal(valeurEtat({ ...e, termine: true, vainqueur: 1 }, 0), 0);
  const egal = valeurEtat(e, 0);
  assert.ok(Math.abs(egal - 0.5) < 1e-9, 'deux lutteurs identiques : une chance sur deux');
  const points = valeurEtat(situation((x) => { x.joueurs[0].score = 4; }), 0);
  const periode = valeurEtat(situation((x) => { x.joueurs[0].periodesGagnees = 1; }), 0);
  assert.ok(points > egal && periode > points);
});

test('note d\'une situation : la même avance pèse plus quand il reste peu de tours', () => {
  const debut = valeurEtat(situation((x) => { x.tour = 2; x.joueurs[0].score = 3; }), 0);
  const fin = valeurEtat(situation((x) => { x.tour = 10; x.joueurs[0].score = 3; }), 0);
  assert.ok(fin > debut + 0.05, `${debut} puis ${fin}`);
});

test('note d\'une situation : l\'endurance compte, et sortir de la zone verte coûte', () => {
  const plein = valeurEtat(situation(), 0);
  const orange = valeurEtat(situation((x) => { x.joueurs[0].endurance = 60; }), 0);
  const rouge = valeurEtat(situation((x) => { x.joueurs[0].endurance = 20; }), 0);
  assert.ok(plein > orange && orange > rouge);
  // Sans le savoir « endurance » (erreur « attaquer fatigué »), il ne voit plus sa propre barre.
  const aveugle = valeurEtat(situation((x) => { x.joueurs[0].endurance = 20; }), 0, { ...TOUT_SAVOIR, endurance: false });
  assert.ok(aveugle > rouge);
});

test('note d\'une situation : bonus de feinte, Vision de jeu et combo prêt valent quelque chose ; la menace de passivité coûte', () => {
  const base = valeurEtat(situation(), 0);
  assert.ok(valeurEtat(situation((x) => { x.joueurs[0].bonusFeinte = 2; }), 0) > base);
  assert.ok(valeurEtat(situation((x) => { x.joueurs[0].initiative = true; }), 0) > base);
  assert.ok(valeurEtat(situation((x) => { x.joueurs[0].derniereReussie = 'feinte'; }, { actions: ['simple_jambe', 'defense', 'feinte', 'contre'] }), 0) > base);
  assert.ok(valeurEtat(situation((x) => { x.joueurs[0].toursSansAttaque = 2; }), 0) < base);
  assert.ok(valeurEtat(situation((x) => { x.joueurs[0].luttesDAffilee = 3; }), 0) < base);
});

test('note d\'une situation : l\'occasion de prendre le dos (monde ouvert) vaut des points, selon le niveau', () => {
  const dos: Prep = (x) => { x.occasionDos = { joueur: 1, periode: 1 }; };
  const base = valeurEtat(situation(), 1);
  assert.ok(valeurEtat(situation(dos), 1, TOUT_SAVOIR, 'fort') > valeurEtat(situation(dos), 1, TOUT_SAVOIR, 'normal'));
  assert.equal(valeurEtat(situation(dos), 1, TOUT_SAVOIR, 'facile'), base); // le facile ne prend jamais le dos
});

// ---------- Fin de période ----------

test('fort : au dernier tour d\'une période, il défend son avance (il n\'attaque pas)', () => {
  const e = situation(finDePeriode(5, 2));
  const n = notes(e);
  assert.ok(n.defense > n.double_jambe + 0.2 && n.contre > n['double_jambe*'] + 0.2, 'une attaque contrée rendrait les points');
  assert.ok(choix(e, { n: 200 }).part(estAttaque) < 0.06);
});

test('fort : mené au dernier tour, il prend des risques (sa grosse attaque, de préférence spéciale)', () => {
  const e = situation(finDePeriode(2, 5));
  const n = notes(e);
  assert.equal(Math.max(...Object.values(n)), n['double_jambe*'], 'son attaque spéciale est son meilleur choix');
  assert.ok(n.double_jambe > n.defense && n.double_jambe > n.feinte);
  const r = choix(e, { n: 200 });
  assert.ok(r.part(estAttaque) > 0.5, `${r.part(estAttaque)}`);
  assert.ok(r.part((c) => !!c.speciale) > 0.35);
});

test('fort : à 10 points d\'écart la période est finie ; à 8 points d\'avance il cherche à conclure plus qu\'à 0', () => {
  const conclure = (moi: number) => {
    const r = reflechir(situation((x) => { x.joueurs[0].score = moi; }), 0, creerHasard(4), 'fort');
    const i = r.miens.findIndex((c) => c.action === 'double_jambe' && !c.speciale), d = r.miens.findIndex((c) => c.action === 'defense');
    return r.valeurs[i] - r.valeurs[d];
  };
  assert.ok(conclure(8) > conclure(0));
});

// ---------- Endurance ----------

test('fort : presque à bout et second souffle déjà pris, il ne lance pas sa grosse attaque', () => {
  const e = situation((x) => { x.joueurs[0].endurance = 9; x.joueurs[0].souffleUtilise = true; });
  const n = notes(e);
  assert.equal(Math.min(...Object.values(n)), n.double_jambe, 'sa grosse attaque est son plus mauvais choix');
  const r = choix(e, { n: 300 });
  const grosse = r.part((c) => c.action === 'double_jambe');
  for (const a of ['defense', 'feinte', 'contre', 'tricotage']) assert.ok(grosse < r.part((c) => c.action === a), `${grosse} pour ${a}`);
});

test('fort : presque à bout, il prend son second souffle', () => {
  const e = situation((x) => { x.joueurs[0].endurance = 9; });
  assert.ok(souffleDispo(e, 0));
  const n = notes(e);
  assert.equal(Math.max(...Object.values(n)), n.souffle);
  assert.ok(choix(e, { n: 200 }).part((c) => c.action === 'souffle') > 0.5);
});

test('fort : après 3 Luttes d\'affilée, il souffle plutôt que d\'offrir un tombé à la 4e', () => {
  const e = situation((x) => { x.joueurs[0].endurance = 0; x.joueurs[0].luttesDAffilee = 3; });
  assert.ok(choix(e, { n: 200 }).part((c) => c.action === 'souffle') > 0.9);
});

test('fort : face à un adversaire sans endurance (il ne peut que lutter), il attaque', () => {
  const e = situation((x) => { x.joueurs[1].endurance = 0; x.joueurs[1].souffleUtilise = true; });
  const n = notes(e);
  assert.ok(Math.max(n.double_jambe, n['double_jambe*']) >= Math.max(...Object.values(n)));
  assert.ok(choix(e, { n: 200 }).part(estAttaque) > 0.7);
});

// ---------- Combos, passivité, habitudes ----------

test('fort : il termine le combo « Bras roulé puis 1 jambe 2 jambe » (8 points, fin de la période)', () => {
  const carte: Partial<DefLutteur> = { actions: ['grande_projection', 'defense', 'bras_roule', 'contre'], familleSpeciale: 'attaque' };
  const pret = situation((x) => { x.joueurs[0].derniereReussie = 'bras_roule'; }, carte), pasPret = situation(() => {}, carte);
  const n = notes(pret), n0 = notes(pasPret);
  assert.equal(Math.max(...Object.values(n)), n.grande_projection, 'terminer le combo est son meilleur choix');
  assert.ok(n.grande_projection > n0.grande_projection + 0.02);
  const avec = choix(pret, { n: 300 }).part((c) => c.action === 'grande_projection');
  const sans = choix(pasPret, { n: 300 }).part((c) => c.action === 'grande_projection');
  assert.ok(avec > sans, `${avec} avec le combo, ${sans} sans`);
});

test('fort : menacé de passivité (2 tours sans attaque ni contre), il attaque ou contre', () => {
  const actif = (c: Choix) => famille(c) === 'attaque' || famille(c) === 'contre';
  const menacee = situation((x) => { x.joueurs[0].toursSansAttaque = 2; });
  const n = notes(menacee), n0 = notes(situation());
  assert.ok(n.contre - n.defense > n0.contre - n0.defense + 0.01, 'rester passif lui coûte');
  const menace = choix(menacee, { n: 300 }).part(actif);
  const sans = choix(situation(), { n: 300 }).part(actif);
  assert.ok(menace > sans, `${menace} menacé, ${sans} sinon`);
});

test('fort : il lit les habitudes du joueur (un joueur qui attaque toujours se fait contrer ou bloquer)', () => {
  const repond = (c: Choix) => famille(c) === 'contre' || famille(c) === 'defense';
  const attaquant = situation((x) => { x.joueurs[1].habitudes = ['attaque', 'attaque', 'attaque', 'attaque', 'attaque', 'attaque']; });
  const n = notes(attaquant), n0 = notes(situation());
  assert.ok(n.contre > n0.contre + 0.01 && n.feinte < n0.feinte);
  const lu = choix(attaquant, { n: 300 }).part(repond);
  const sans = choix(situation(), { n: 300 }).part(repond);
  assert.ok(lu > sans + 0.03, `${lu} contre ${sans}`);
});

test('facile : il ne lit pas les habitudes (REGLES.cerveau.niveaux.facile.lectureHabitudes à 0)', () => {
  assert.equal(REGLES.cerveau.niveaux.facile.lectureHabitudes, 0);
  assert.ok(REGLES.cerveau.niveaux.normal.lectureHabitudes < REGLES.cerveau.niveaux.fort.lectureHabitudes);
});

// ---------- Vision de jeu ----------

test('Vision de jeu : il ne reçoit que les 2 actions montrées ; devant 2 attaques, le fort ne joue ni feinte ni attaque simple', () => {
  const e = situation((x) => { x.joueurs[0].initiative = true; });
  for (let g = 1; g <= 40; g++) {
    const r = reactionCerveau(e, 0, { action: 'feinte', speciale: false }, ['double_jambe', 'attaque_base'], creerHasard(g), 'fort');
    assert.ok(['contre', 'defense'].includes(r.action) || r.speciale, `a joué ${r.action}`);
  }
});

test('Vision de jeu : devant une défense ou un contre, le fort feinte (la feinte bat les deux)', () => {
  const e = situation((x) => { x.joueurs[0].initiative = true; });
  for (let g = 1; g <= 40; g++) {
    const r = reactionCerveau(e, 0, { action: 'double_jambe', speciale: false }, ['defense', 'contre'], creerHasard(g), 'fort');
    assert.equal(famille(r), 'feinte');
  }
});

test('Vision de jeu : il ne sait pas laquelle des 2 actions est la vraie (l\'ordre dans lequel on les montre ne change rien au fort)', () => {
  const e = situation((x) => { x.joueurs[0].initiative = true; });
  for (let g = 1; g <= 20; g++) {
    const a = reactionCerveau(e, 0, { action: 'feinte', speciale: false }, ['double_jambe', 'feinte'], creerHasard(g), 'fort');
    const b = reactionCerveau(e, 0, { action: 'feinte', speciale: false }, ['feinte', 'double_jambe'], creerHasard(g), 'fort');
    assert.deepEqual(a, b);
  }
});

test('Vision de jeu, erreurs du facile : il ne regarde pas toujours, et croit souvent que la 1re action montrée est la vraie', () => {
  const V = REGLES.cerveau.niveaux.facile.vision;
  const e = situation((x) => { x.joueurs[0].initiative = true; });
  // Il s'apprête à attaquer ; on lui montre un contre (en 1er) et une attaque. Bien lu : il contre (le contre prend l'attaque
  // et ne perd pas face au contre). S'il ne regarde pas : il garde son attaque. S'il croit la 1re : il feinte (la feinte bat le contre).
  let garde = 0, croit = 0;
  const n = 600;
  const avant: Choix = { action: 'double_jambe', speciale: false };
  for (let g = 1; g <= n; g++) {
    const r = reactionCerveau(e, 0, avant, ['contre', 'double_jambe'], creerHasard(g), 'facile');
    if (r.action === 'double_jambe' && !r.speciale) garde++;
    else if (famille(r) === 'feinte') croit++;
  }
  assert.ok(Math.abs(garde / n - V.ignorer) < 0.08, `garde son action ${garde}/${n}`);
  assert.ok(croit / n > (1 - V.ignorer) * V.croireLaPremiere * 0.5, `croit la première ${croit}/${n}`);
  // Le fort, lui, ne garde jamais son attaque simple et ne feinte jamais ici : il contre (ou sort son attaque spéciale, prioritaire).
  for (let g = 1; g <= 30; g++) {
    const r = reactionCerveau(e, 0, avant, ['contre', 'double_jambe'], creerHasard(g), 'fort');
    assert.ok(famille(r) === 'contre' || r.speciale, `a joué ${r.action}`);
  }
  assert.deepEqual(REGLES.cerveau.niveaux.fort.vision, { ignorer: 0, croireLaPremiere: 0 });
});

test('fort : quand le joueur a la Vision de jeu, il en tient compte (le facile et le normal non)', () => {
  const N = REGLES.cerveau.niveaux;
  assert.deepEqual([N.facile.saitEtreVu, N.normal.saitEtreVu, N.fort.saitEtreVu], [false, false, true]);
  // Vu par l'adversaire, ses choix ne valent plus pareil.
  const vu = reflechir(situation((x) => { x.joueurs[1].initiative = true; }), 0, creerHasard(2), 'fort');
  const pasVu = reflechir(situation(), 0, creerHasard(2), 'fort');
  assert.ok(vu.valeurs.some((v, i) => Math.abs(v - pasVu.valeurs[i]) > 1e-6));
});

// ---------- Les erreurs de débutant ----------

const frequence = (e: EtatCombat, niveau: Niveau, quoi: keyof Erreurs, n = 4000): number => {
  const h = creerHasard(77);
  let k = 0;
  for (let i = 0; i < n; i++) if (tirerErreurs(e, 0, h, niveau)[quoi]) k++;
  return k / n;
};
const fatigue: Prep = (x) => { x.joueurs[0].endurance = 30; x.joueurs[0].souffleUtilise = true; };

test('le fort ne fait aucune erreur de débutant', () => {
  const e = situation((x) => { fatigue(x); x.joueurs[0].score = 3; x.joueurs[0].derniereReussie = 'feinte'; x.derniersChoix = [{ action: 'feinte' }, { action: 'feinte' }]; });
  for (const quoi of Object.keys(SANS_ERREUR) as (keyof Erreurs)[]) assert.equal(frequence(e, 'fort', quoi, 300), 0);
  assert.deepEqual(REGLES.cerveau.niveaux.fort.erreurs, { attaquerFatigue: 0, oublierCombo: 0, laisserFilerAvance: 0, gaspillerSpeciale: 0, oublierSpeciale: 0, seRepeter: 0 });
});

test('erreurs : le facile en fait plus que le normal, chacune à la fréquence de REGLES.cerveau.niveaux', () => {
  const N = REGLES.cerveau.niveaux;
  const cas: [keyof Erreurs, EtatCombat][] = [
    ['attaquerFatigue', situation(fatigue)],
    ['oublierCombo', situation((x) => { x.joueurs[0].derniereReussie = 'feinte'; }, { actions: ['simple_jambe', 'defense', 'feinte', 'contre'] })],
    ['laisserFilerAvance', situation((x) => { x.joueurs[0].score = 3; })],
    ['gaspillerSpeciale', situation()],
    ['oublierSpeciale', situation()],
    ['seRepeter', situation((x) => { x.derniersChoix = [{ action: 'feinte' }, { action: 'feinte' }]; })],
  ];
  for (const [quoi, e] of cas) {
    for (const niveau of ['facile', 'normal'] as const) {
      const f = frequence(e, niveau, quoi);
      assert.ok(Math.abs(f - N[niveau].erreurs[quoi]) < 0.03, `${quoi} ${niveau} : ${f} pour ${N[niveau].erreurs[quoi]}`);
    }
    assert.ok(N.facile.erreurs[quoi] > N.normal.erreurs[quoi], quoi);
  }
});

test('erreurs : une erreur n\'arrive que dans la situation où elle a un sens', () => {
  const e = situation(); // en pleine forme, à égalité, sans combo prêt, premier tour sans action précédente
  e.tour = 1; e.tourGlobal = 1;
  const x = tirerErreurs(e, 0, creerHasard(1), 'facile');
  assert.deepEqual(x, SANS_ERREUR);
});

test('erreur « attaquer fatigué » : dans l\'orange ou le rouge, il attaque quand même (le fort, lui, attaque bien moins)', () => {
  const e = situation(fatigue);
  assert.equal(choix(e, { niveau: 'facile', erreurs: { ...SANS_ERREUR, attaquerFatigue: true } }).part(estAttaque), 1);
  assert.ok(choix(e, { n: 100 }).part(estAttaque) < 0.5);
});

test('erreur « oublier un combo » : il ne joue pas l\'action qui terminerait son combo', () => {
  const carte: Partial<DefLutteur> = { actions: ['grande_projection', 'defense', 'bras_roule', 'contre'], familleSpeciale: 'attaque' };
  const e = situation((x) => { x.joueurs[0].derniereReussie = 'bras_roule'; }, carte);
  assert.equal(choix(e, { niveau: 'facile', erreurs: { ...SANS_ERREUR, oublierCombo: true } }).part((c) => c.action === 'grande_projection'), 0);
});

test('erreur « laisser filer une avance » : au dernier tour, en tête, il attaque encore (le fort presque jamais)', () => {
  const e = situation(finDePeriode(5, 2));
  assert.equal(choix(e, { niveau: 'facile', erreurs: { ...SANS_ERREUR, laisserFilerAvance: true } }).part(estAttaque), 1);
  assert.ok(choix(e, { n: 200 }).part(estAttaque) < 0.06);
});

test('erreur « gaspiller l\'action spéciale » : il la joue dès qu\'il peut', () => {
  const e = situation();
  assert.ok(actionsHorsFuite(e, 0).some((a) => peutJouerSpeciale(e, 0, a)));
  assert.equal(choix(e, { niveau: 'facile', erreurs: { ...SANS_ERREUR, gaspillerSpeciale: true } }).part((c) => !!c.speciale), 1);
});

test('erreur « oublier l\'action spéciale » : elle ne lui vient pas à l\'esprit', () => {
  const e = situation(finDePeriode(2, 5)); // mené au dernier tour : le fort sort presque toujours son attaque spéciale
  assert.equal(choix(e, { niveau: 'facile', erreurs: { ...SANS_ERREUR, oublierSpeciale: true } }).part((c) => !!c.speciale), 0);
});

test('erreur « s\'entêter » : il refait la même action qu\'au tour d\'avant, même quand elle est mauvaise', () => {
  const e = situation((x) => { x.derniersChoix = [{ action: 'feinte' }, { action: 'defense' }]; });
  assert.equal(choix(e, { niveau: 'facile', erreurs: { ...SANS_ERREUR, seRepeter: true } }).part((c) => c.action === 'feinte' && !c.speciale), 1);
  // En tête au dernier tour, il refait quand même sa double jambe.
  const d = situation((x) => { finDePeriode(5, 2)(x); x.derniersChoix = [{ action: 'double_jambe' }, { action: 'feinte' }]; });
  assert.equal(choix(d, { niveau: 'facile', erreurs: { ...SANS_ERREUR, seRepeter: true } }).part((c) => c.action === 'double_jambe' && !c.speciale), 1);
  // S'il ne peut plus la payer, il fait autre chose.
  const f = situation((x) => { x.joueurs[0].endurance = 4; x.joueurs[0].souffleUtilise = true; x.derniersChoix = [{ action: 'double_jambe' }, { action: 'feinte' }]; });
  assert.equal(choix(f, { niveau: 'facile', erreurs: { ...SANS_ERREUR, seRepeter: true } }).part((c) => c.action === 'double_jambe'), 0);
});

test('le facile ne joue pas au hasard : même en se trompant, il préfère les bons choix (il défend plus souvent une avance qu\'il n\'attaque fatigué sans raison)', () => {
  // Sans erreur tirée, le facile raisonne comme les autres, avec plus d'hésitation.
  const e = situation(finDePeriode(5, 2));
  // (Il lit moins bien que le fort : il lui arrive de tenter son attaque spéciale, mais c'est rare.)
  assert.ok(choix(e, { niveau: 'facile', erreurs: SANS_ERREUR, n: 200 }).part(estAttaque) < 0.3);
  assert.ok(choix(e, { niveau: 'facile', erreurs: SANS_ERREUR, n: 200 }).part((c) => c.action === 'double_jambe' && !c.speciale) < 0.1);
});

// ---------- Outils du cerveau ----------

test('choix possibles : les actions, les actions spéciales, le second souffle ; jamais la Fuite tant qu\'elle est éteinte', () => {
  const e = situation((x) => { x.joueurs[0].endurance = 20; });
  const liste = choixPossibles(e, 0);
  assert.ok(liste.some((c) => c.action === 'souffle'));
  assert.ok(liste.some((c) => c.speciale));
  assert.ok(!liste.some((c) => c.action === 'fuite'));
  assert.ok(choixPossibles(e, 0, true).some((c) => c.action === 'fuite'));
  assert.ok(liste.every((c) => coutChoix(e, 0, c) <= 20));
});

test('équilibre : à pierre-feuille-ciseaux, il mélange ses trois choix à parts égales', () => {
  const eq = equilibre([[0.5, 0, 1], [1, 0.5, 0], [0, 1, 0.5]], 3000);
  for (const p of [...eq.lignes, ...eq.colonnes]) assert.ok(Math.abs(p - 1 / 3) < 0.05, `${p}`);
});

test('lire un tour plus loin (profondeur 2) : possible, éteint par défaut (mesuré : pas mieux, et bien plus lent)', () => {
  for (const niveau of ['facile', 'normal', 'fort'] as const) assert.ok((REGLES.cerveau.niveaux[niveau].profondeur ?? 1) === 1);
  const N = REGLES.cerveau.niveaux.fort;
  const avant = N.profondeur;
  try {
    N.profondeur = 2;
    const c = choixCerveau(situation(), 0, creerHasard(1), 'fort');
    assert.ok(choixPossibles(situation(), 0).some((x) => x.action === c.action));
  } finally { N.profondeur = avant; }
});

// ---------- Les niveaux ----------

test('niveaux : le fort bat le facile (plus de 60 % sur 60 combats, mêmes cartes en miroir)', () => {
  let fort = 0;
  const n = 60;
  for (let i = 0; i < n; i++) {
    const h = creerHasard(900 + i);
    const cote = (i % 2) as 0 | 1; // le camp du fort
    const a = LUTTEURS[(i * 13) % LUTTEURS.length], b = LUTTEURS[(i * 7 + 3) % LUTTEURS.length];
    let e = creerCombat(a, b, { monde: true });
    while (!e.termine) e = jouerTour(e, choixCerveau(e, 0, h, cote === 0 ? 'fort' : 'facile'), choixCerveau(e, 1, h, cote === 1 ? 'fort' : 'facile'), h);
    if (e.vainqueur === cote) fort++;
  }
  assert.ok(fort / n > 0.6, `${fort}/${n}`);
});

test('temps de réflexion : une décision du fort reste instantanée (moins de 30 ms en moyenne sur un combat)', () => {
  const h = creerHasard(5);
  let e = creerCombat('usa', 'japon', { monde: true });
  let total = 0, n = 0;
  while (!e.termine) {
    const t0 = performance.now();
    const c = choixCerveau(e, 1, h, 'fort');
    total += performance.now() - t0; n++;
    e = jouerTour(e, choixCerveau(e, 0, h, 'normal'), c, h);
  }
  assert.ok(total / n < 30, `${(total / n).toFixed(1)} ms en moyenne`);
});
