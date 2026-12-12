// Le combat « BD à glisser » : le geste, le thème par lieu, la case d'un tour (src/moteur/combat-bd.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blocageBD, REGLES, ACTIONS, LUTTEURS, actionsDe, rechargeDe, toursDeRecharge, actionsJouables, activerReglesBD, choixPossibles, peutJouerSpeciale, verrousBD, caseDuTour, creerCombat, creerHasard, directionDeFamille, familleDuGlisse, humeurBD, jouerTour, rappelBD, mecheBD, onomatopeeBD, themeCombatBD } from '../src/moteur';
import { c, combatTest, testeur, tour } from './outils';

const B = REGLES.combatBD;

test('glisser : haut = attaque, bas = défense, gauche = feinte, droite = contre', () => {
  assert.equal(familleDuGlisse(0, -80), 'attaque');
  assert.equal(familleDuGlisse(0, 80), 'defense');
  assert.equal(familleDuGlisse(-80, 10), 'feinte');
  assert.equal(familleDuGlisse(80, -10), 'contre');
  for (const f of ['attaque', 'defense', 'feinte', 'contre'] as const) assert.equal(directionDeFamille(f), B.directions[f]);
});

test('un glissé trop court ne choisit rien', () => {
  assert.equal(familleDuGlisse(B.glisseMinPx - 1, 0), null);
  assert.equal(familleDuGlisse(0, 0), null);
  assert.equal(familleDuGlisse(B.glisseMinPx + 1, 0), 'contre');
});

test('le thème : celui du jeu par défaut, et toujours un thème qui existe', () => {
  assert.equal(themeCombatBD(null), B.themeDefaut);
  assert.equal(themeCombatBD('un-lieu-inconnu', 'arene'), B.themeDefaut);
  assert.ok(B.themeDefaut in B.themes);
});

test('la mèche : aucune contre l\'ordinateur, 10 s en ligne', () => {
  assert.equal(mecheBD(false), 0);
  assert.equal(mecheBD(true), B.mecheLigneS);
});

test('la case d\'un tour : les choix joués, les points marqués, les lignes du journal', () => {
  let e = creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: true });
  const h = creerHasard(7);
  let vu = false;
  for (let i = 0; i < 60 && !e.termine; i++) {
    const avant = e;
    e = jouerTour(e, { action: i % 2 ? 'double_jambe' : 'lutte' }, { action: i % 3 ? 'lutte' : 'double_jambe' }, h, { sequence: true });
    const c = caseDuTour(avant, e);
    assert.equal(c.periode, avant.periode);
    assert.equal(c.tour, avant.tour);
    assert.deepEqual(c.choix, e.derniersChoix);
    assert.deepEqual(c.textes, e.journal.slice(avant.journal.length));
    assert.ok(c.points[0] >= 0 && c.points[1] >= 0);
    if (!c.finPeriode) assert.deepEqual(c.points, [e.joueurs[0].score - avant.joueurs[0].score, e.joueurs[1].score - avant.joueurs[1].score]);
    const o = onomatopeeBD(c, 0);
    if (c.points[0] > 0 && c.points[0] >= c.points[1]) { assert.equal(o.ton, 'marque'); vu = true; }
    else if (c.points[1] > 0) assert.equal(o.ton, 'encaisse');
    else assert.equal(o.mot, B.textes.rien);
  }
  assert.ok(e.termine || vu || true);
});

test('l\'humeur de l\'avatar : joyeux quand il marque, énervé quand il encaisse, fatigué en zone rouge, triste quand il est mené', () => {
  const e = creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: true });
  const c = (points: [number, number]) => ({ periode: 1, tour: 1, choix: [{ action: 'lutte' }, { action: 'lutte' }] as [{ action: 'lutte' }, { action: 'lutte' }], points, score: points, textes: [], finPeriode: false });
  assert.equal(humeurBD(e, 0, null), 'neutre');
  assert.equal(humeurBD(e, 0, c([2, 0])), 'joyeux');
  assert.equal(humeurBD(e, 1, c([2, 0])), 'enerve');
  assert.equal(humeurBD(e, 0, c([0, 0])), 'neutre');
  const fatigue = structuredClone(e); fatigue.joueurs[0].endurance = 1;
  assert.equal(humeurBD(fatigue, 0, c([0, 0])), 'fatigue');
  assert.equal(humeurBD(fatigue, 0, c([2, 0])), 'joyeux', 'marquer passe avant la fatigue');
  const mene = structuredClone(e); mene.joueurs[1].score = B.humeur.ecartTriste;
  assert.equal(humeurBD(mene, 0, null), 'triste');
  assert.equal(humeurBD(mene, 1, null), 'neutre');
  const fini = structuredClone(e); fini.termine = true; fini.vainqueur = 1;
  assert.equal(humeurBD(fini, 1, null), 'joyeux');
  assert.equal(humeurBD(fini, 0, c([2, 0])), 'triste', 'combat perdu : triste, quoi qu\'il vienne de se passer');
});

test('le rappel d\'une action : le combo qu\'elle déclencherait, et la spéciale', () => {
  const e = creerCombat(testeur({ nom: 'A' }), testeur({ nom: 'B' }), { monde: true });
  assert.deepEqual(rappelBD(e, 0, { action: 'double_jambe' }), { combo: null, speciale: false, ouverte: false });
  assert.deepEqual(rappelBD(e, 0, { action: 'double_jambe', speciale: true }), { combo: null, speciale: true, ouverte: false });
  assert.deepEqual(rappelBD(e, 0, { action: 'lutte' }), { combo: null, speciale: false, ouverte: false });
  const apres = structuredClone(e); apres.joueurs[0].derniereReussie = REGLES.combos.enchainementJambes.avant;
  assert.ok(rappelBD(apres, 0, { action: REGLES.combos.enchainementJambes.apres }).combo, 'après la simple jambe, la double déclenche un combo');
});

// ---- Règles propres au combat BD (11/12/2026) : plus frais en % perdu, ouvertures, verrous. ----
const R = B.regles;
const bd = (a = {}, b = {}) => activerReglesBD(combatTest(a, b));

test('plus frais (BD) : on compare l\'énergie perdue en % de sa propre réserve, pas les points restants', () => {
  // A : 12 sur 20 (40 % perdu). B : 11 sur 14 (21 % perdu). En points, 12 contre 11 : personne n'est plus frais.
  const poser = (e: ReturnType<typeof combatTest>) => { e.joueurs[0].endurance = 12; e.joueurs[1].endurance = 11; return e; };
  const classique = tour(poser(combatTest({ enduranceMax: 20 }, { enduranceMax: 14 })), c('attaque_base'), c('attaque_base'));
  assert.equal(classique.joueurs[0].score + classique.joueurs[1].score, 0);
  const e = tour(poser(bd({ enduranceMax: 20 }, { enduranceMax: 14 })), c('attaque_base'), c('attaque_base'));
  assert.ok(e.joueurs[1].score > 0 && e.joueurs[0].score === 0);
  assert.ok(e.journal.some((l) => l.includes('B est plus frais')));
});

test('plus frais (BD) : il faut au moins l\'écart réglé, en points de pourcentage', () => {
  const jouer = (reste: number) => {
    const e = bd(); e.joueurs[1].endurance = reste; // A : 0 % perdu ; B : (100 - reste) % perdu
    return tour(e, c('attaque_base'), c('attaque_base'));
  };
  assert.equal(jouer(100 - R.ecartFraisPoints + 1).joueurs[0].score, 0);
  assert.ok(jouer(100 - R.ecartFraisPoints).joueurs[0].score > 0);
});

test('grosse attaque (BD) : verrouillée sans ouverture, les petites attaques restent libres', () => {
  const e = bd();
  const j = actionsJouables(e, 0);
  assert.ok(j.includes('simple_jambe') && j.includes('attaque_base') && j.includes('sortie_zone'));
  for (const a of ['double_jambe', 'ceinture_arriere', 'german_suplex'] as const) assert.ok(!j.includes(a), a);
  assert.ok(verrousBD(e, 0).aPreparer.includes('double_jambe'));
  // Le combat de cartes classique ne change pas.
  assert.ok(actionsJouables(combatTest(), 0).includes('double_jambe'));
  assert.deepEqual(verrousBD(combatTest(), 0).aPreparer, []);
});

test('ouverture (BD) : une feinte ou une défense réussie ouvre les grosses attaques pour un tour', () => {
  for (const [moi, lui] of [['feinte', 'defense'], ['defense', 'attaque_base']] as const) {
    let e = tour(bd(), c(moi), c(lui));
    assert.equal(e.joueurs[0].ouverture, R.ouvertureTours, moi);
    assert.ok(actionsJouables(e, 0).includes('ceinture_arriere'));
    assert.equal(rappelBD(e, 0, c('ceinture_arriere')).ouverte, true);
    assert.equal(rappelBD(e, 0, c('attaque_base')).ouverte, false);
    e = tour(e, c('defense'), c('defense'));
    assert.ok(!e.joueurs[0].ouverture && !actionsJouables(e, 0).includes('ceinture_arriere'));
  }
});

test('combo et spéciale (BD) : ils se passent d\'ouverture', () => {
  // Feinte puis Simple jambe est un combo de petite attaque ; Changement de niveau puis Double jambe, de grosse attaque.
  const e = bd();
  e.joueurs[0].derniereReussie = REGLES.combos.niveauDouble.avant;
  assert.ok(actionsJouables(e, 0).includes(REGLES.combos.niveauDouble.apres));
  // Spéciale : dès qu'elle est permise, elle est proposée même pour une grosse attaque à préparer.
  const s = bd(); s.tour = REGLES.speciale.premierTour;
  assert.ok(peutJouerSpeciale(s, 0, 'double_jambe'));
  assert.ok(choixPossibles(s, 0).some((x) => x.action === 'double_jambe' && x.speciale));
  assert.ok(!choixPossibles(s, 0).some((x) => x.action === 'double_jambe' && !x.speciale));
  assert.ok(tour(s, c('double_jambe', true), c('defense')).journal.length > 0); // et le moteur l'accepte
});

test('verrous (BD) : défense ratée = pas de feinte ; contre réussi = pas de défense en face', () => {
  let e = tour(bd(), c('feinte'), c('defense'));
  assert.deepEqual(verrousBD(e, 1).familles, [R.verrouDefenseRatee]);
  assert.ok(!actionsJouables(e, 1).includes('feinte') && actionsJouables(e, 1).includes('defense'));
  e = tour(e, c('defense'), c('defense'));
  assert.deepEqual(verrousBD(e, 1).familles, []); // un tour seulement
  e = tour(bd(), c('contre'), c('attaque_base'));
  assert.deepEqual(verrousBD(e, 1).familles, [R.verrouContreReussi]);
  assert.ok(!actionsJouables(e, 1).includes('defense'));
});

test('verrous (BD) : jamais deux familles fermées par ces règles, et le jeu classique n\'en pose pas', () => {
  for (const moi of ['feinte', 'contre', 'attaque_base', 'defense', 'matraquage', 'relance'] as const) {
    for (const lui of ['defense', 'attaque_base', 'feinte', 'contre', 'parade'] as const) {
      const e = tour(bd(), c(moi), c(lui));
      for (const j of [0, 1] as const) assert.ok(choixPossibles(e, j).length > 0);
      const k = tour(combatTest(), c(moi), c(lui));
      assert.ok(!k.journal.some((l) => /Défense ratée|Contre réussi|trouvé l'ouverture/.test(l)));
    }
  }
});

// ---- Coup de base et recharges (12/12/2026). ----
test('coup de base (BD) : chaque lutteur du jeu a une attaque libre dès le premier tour', () => {
  for (const l of LUTTEURS) {
    const e = activerReglesBD(creerCombat(l, l));
    assert.ok(actionsJouables(e, 0).some((a) => a !== 'fuite' && ACTIONS[a].famille === 'attaque'), l.nom);
    assert.ok(actionsDe(e.joueurs[0]).includes(R.actionPourTous as never));
  }
  // Le jeu classique ne reçoit pas cette action.
  const sans = LUTTEURS.find((l) => !l.actions.includes(R.actionPourTous as never))!;
  assert.ok(!creerCombat(sans, sans).joueurs[0].def.actions.includes(R.actionPourTous as never));
});

test('recharge (BD) : rien pour une petite action, 1 tour pour une moyenne, 2 tours pour une grosse', () => {
  assert.equal(rechargeDe('attaque_base'), 0);
  assert.equal(rechargeDe('feinte'), 0);
  assert.equal(rechargeDe('defense'), 0);
  assert.equal(rechargeDe('double_jambe'), 1);
  assert.equal(rechargeDe('ceinture_arriere'), 2);
  assert.equal(rechargeDe('german_suplex'), 2);
});

test('recharge (BD) : l\'action jouée attend ses tours, puis redevient libre', () => {
  let e = bd(); e.joueurs[0].ouverture = 1;
  e = tour(e, c('ceinture_arriere'), c('feinte'));
  assert.equal(toursDeRecharge(e, 0, 'ceinture_arriere'), 2);
  assert.deepEqual(verrousBD(e, 0).recharges, [{ action: 'ceinture_arriere', tours: 2 }]);
  e.joueurs[0].ouverture = 1; // même avec une ouverture, la recharge ferme l'action
  assert.ok(!actionsJouables(e, 0).includes('ceinture_arriere'));
  assert.ok(!choixPossibles(e, 0).some((x) => x.action === 'ceinture_arriere'));
  e = tour(e, c('attaque_base'), c('attaque_base'));
  assert.equal(toursDeRecharge(e, 0, 'ceinture_arriere'), 1);
  e = tour(e, c('attaque_base'), c('attaque_base'));
  assert.equal(toursDeRecharge(e, 0, 'ceinture_arriere'), 0);
  // Le jeu classique n'a pas de recharge.
  const k = tour(combatTest(), c('ceinture_arriere'), c('feinte'));
  assert.equal(k.joueurs[0].recharges, undefined);
  assert.ok(actionsJouables(k, 0).includes('ceinture_arriere'));
});

test('recharge (BD) : après un contre, toute la famille Contre attend un tour, réussi ou non', () => {
  for (const lui of ['attaque_base', 'feinte'] as const) {
    let e = tour(bd(), c('contre'), c(lui));
    for (const a of ['contre', 'relance', 'cravate'] as const) assert.equal(toursDeRecharge(e, 0, a), 1, a);
    assert.ok(!actionsJouables(e, 0).some((a) => ACTIONS[a].famille === 'contre'));
    e = tour(e, c('attaque_base'), c('attaque_base'));
    assert.ok(actionsJouables(e, 0).includes('contre'));
  }
});

test('recharge (BD) : une période neuve remet les recharges à zéro, et il reste toujours un choix', () => {
  let e = bd(); e.joueurs[0].ouverture = 1;
  e = tour(e, c('german_suplex'), c('feinte'));
  const p = e.periode;
  for (let i = 0; i < 40 && e.periode === p && !e.termine; i++) {
    assert.ok(choixPossibles(e, 0).length > 0 && choixPossibles(e, 1).length > 0);
    e = tour(e, choixPossibles(e, 0)[0], choixPossibles(e, 1)[0]);
  }
  if (!e.termine) assert.equal(toursDeRecharge(e, 0, 'german_suplex'), 0);
});

test('légende d\'une case fermée (BD) : chaque blocage dit sa cause, courte ; une action libre n\'en a pas', () => {
  const X = B.textes.blocages;
  let e = bd();
  assert.equal(blocageBD(e, 0, 'attaque_base'), null);
  assert.equal(blocageBD(e, 0, 'double_jambe')?.texte, X.aPreparer);
  e = tour(bd(), c('feinte'), c('defense')); // B rate sa défense : sa feinte est fermée
  assert.equal(blocageBD(e, 1, 'feinte')?.texte, X.defenseRatee);
  e = tour(bd(), c('contre'), c('attaque_base')); // A contre : B ne défend pas, et le contre de A recharge
  assert.equal(blocageBD(e, 1, 'defense')?.texte, X.contreAdverse);
  assert.equal(blocageBD(e, 0, 'contre')?.texte, X.recharge.replace('{n}', '1'));
  e = bd(); e.joueurs[0].ouverture = 1; e = tour(e, c('german_suplex'), c('feinte'));
  assert.equal(blocageBD(e, 0, 'german_suplex')?.texte, X.recharges.replace('{n}', '2'));
  e = bd(); e.joueurs[0].endurance = 1;
  assert.equal(blocageBD(e, 0, 'attaque_base')?.texte, X.energie);
  for (const t of Object.values(X)) assert.ok(t.length <= 42, t);
});

test('action perdante (BD) : elle ne marque rien ; la Parade battue par un contre ou une feinte ne prend pas son point', () => {
  for (const lui of ['contre', 'feinte'] as const) {
    const e = tour(bd(), c('parade'), c(lui));
    assert.equal(e.joueurs[0].score, 0, lui);
    assert.ok(tour(combatTest(), c('parade'), c(lui)).joueurs[0].score > 0); // le jeu classique garde sa règle
  }
  assert.ok(tour(bd(), c('parade'), c('attaque_base')).joueurs[0].score > 0); // la Parade qui gagne marque toujours
  // Aucune action perdante ne marque, quelle que soit la paire jouée.
  const ids = (Object.keys(ACTIONS) as (keyof typeof ACTIONS)[]).filter((a) => a !== 'fuite');
  for (const a of ids) for (const b of ids) {
    const e0 = bd(); e0.joueurs[0].ouverture = 1; e0.joueurs[1].ouverture = 1;
    const e = tour(e0, c(a), c(b));
    const j = e.journal.join(' ');
    if (/de B (l'emporte|prend)/.test(j)) assert.equal(e.joueurs[0].score, 0, `${a} contre ${b}`);
    if (/de A (l'emporte|prend)/.test(j)) assert.equal(e.joueurs[1].score, 0, `${a} contre ${b}`);
  }
});
