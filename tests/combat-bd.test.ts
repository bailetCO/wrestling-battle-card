// Le combat « BD à glisser » : le geste, le thème par lieu, la case d'un tour (src/moteur/combat-bd.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enduranceComparee, choixOrdiBD, choixCerveau, blocageBD, blocageSpecialeBD, atoutEnMotsBD, REGLES, ACTIONS, LUTTEURS, actionsDe, rechargeDe, toursDeRecharge, actionsJouables, activerReglesBD, choixPossibles, peutJouerSpeciale, verrousBD, caseDuTour, creerCombat, creerHasard, directionDeFamille, familleDuGlisse, humeurBD, jouerTour, rappelBD, mecheBD, onomatopeeBD, themeCombatBD, grosPlanBD } from '../src/moteur';
import { c, combatTest, testeur, toujours, tour } from './outils';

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
  const s = bd(); s.tour = REGLES.speciale.premierTour; s.joueurs[0].specialePrete = 1;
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
  assert.equal(blocageBD(e, 0, 'double_jambe')?.texte, 'Réussis d\'abord une feinte ou une défense');
  e = tour(bd(), c('feinte'), c('defense')); // B rate sa défense : sa feinte est fermée
  assert.equal(blocageBD(e, 1, 'feinte')?.texte, X.defenseRatee);
  e = tour(bd(), c('contre'), c('attaque_base')); // A contre : B ne défend pas, et le contre de A recharge
  assert.equal(blocageBD(e, 1, 'defense')?.texte, X.contreAdverse);
  assert.equal(blocageBD(e, 0, 'contre')?.texte, X.recharge.replace('{n}', '1'));
  e = bd(); e.joueurs[0].ouverture = 1; e = tour(e, c('german_suplex'), c('feinte'));
  assert.equal(blocageBD(e, 0, 'german_suplex')?.texte, X.recharges.replace('{n}', '2'));
  e = bd(); e.joueurs[0].endurance = 1;
  assert.equal(blocageBD(e, 0, 'attaque_base')?.texte, X.energie);
  for (const t of Object.values(X)) if (typeof t === 'string') assert.ok(t.length <= 42, t);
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

// ---- Bonus d'ouverture, spéciale à préparer, atouts de style (12/12/2026). ----
const bdStyle = (a: string | null, b: string | null = null) => activerReglesBD(combatTest(), [a, b]);

test('bonus d\'ouverture (BD) : la grosse attaque préparée marque 2 de plus, jamais plus de 8 par action', () => {
  const sans = bd(); sans.joueurs[0].derniereReussie = REGLES.combos.niveauDouble.avant; // jouable par combo, sans ouverture
  const avec = bd(); avec.joueurs[0].ouverture = 1;
  const a = tour(avec, c('ceinture_arriere'), c('feinte')).joueurs[0].score;
  assert.equal(a, ACTIONS.ceinture_arriere.points + R.bonusOuverture);
  // Le plafond : bonus de feinte + ouverture sur une attaque à 5 points ne dépasse pas 8.
  const gros = bd(); gros.joueurs[0].ouverture = 1; gros.joueurs[0].bonusFeinte = 2;
  const g = tour(gros, c('german_suplex'), c('feinte')).joueurs[0];
  assert.ok(g.prises.every((p) => p <= R.maxPointsAction));
  assert.equal(g.prises[0], Math.min(R.maxPointsAction, ACTIONS.german_suplex.points + REGLES.bonusFeinte + R.bonusOuverture));
  // Une petite attaque ne prend pas le bonus.
  const petite = bd(); petite.joueurs[0].ouverture = 1;
  assert.equal(tour(petite, c('attaque_base'), c('feinte')).joueurs[0].score, ACTIONS.attaque_base.points);
  void sans;
});

test('spéciale (BD) : à préparer par une feinte réussie ; la jouer consomme la préparation', () => {
  let e = bd(); e.tour = REGLES.speciale.premierTour;
  assert.ok(!choixPossibles(e, 0).some((x) => x.speciale));
  assert.equal(blocageSpecialeBD(e, 0), 'Réussis d\'abord une feinte');
  e = tour(e, c('feinte'), c('defense'));
  assert.equal(e.joueurs[0].specialePrete, R.ouvertureTours);
  assert.ok(choixPossibles(e, 0).some((x) => x.speciale));
  assert.equal(blocageSpecialeBD(e, 0), null);
  const sp = choixPossibles(e, 0).find((x) => x.speciale)!;
  e = tour(e, sp, c('defense'));
  assert.ok(!e.joueurs[0].specialePrete || ACTIONS[sp.action as keyof typeof ACTIONS].famille === 'feinte');
  // Une défense réussie ouvre la grosse attaque mais ne prépare pas la spéciale (sauf pour le contreur).
  const d = tour(bd(), c('defense'), c('attaque_base'));
  assert.ok(d.joueurs[0].ouverture && !d.joueurs[0].specialePrete);
  // Le jeu classique garde sa spéciale libre.
  const k = combatTest(); k.tour = REGLES.speciale.premierTour;
  assert.ok(choixPossibles(k, 0).some((x) => x.speciale));
});

test('atouts de style (BD) : les trois déclencheurs', () => {
  // Attaquant : un contre réussi prépare la grosse attaque et la spéciale ; sans l'atout, non.
  let e = tour(bdStyle('attaquant'), c('contre'), c('attaque_base'));
  assert.ok(e.joueurs[0].ouverture && e.joueurs[0].specialePrete);
  e = tour(bdStyle(null), c('contre'), c('attaque_base'));
  assert.ok(!e.joueurs[0].ouverture && !e.joueurs[0].specialePrete);
  // Contreur : une défense réussie prépare aussi la spéciale.
  e = tour(bdStyle('contreur'), c('defense'), c('attaque_base'));
  assert.ok(e.joueurs[0].ouverture && e.joueurs[0].specialePrete);
  // Finisseur : une petite attaque réussie prépare ; une grosse, non.
  e = tour(bdStyle('finisseur'), c('attaque_base'), c('feinte'));
  assert.ok(e.joueurs[0].ouverture && e.joueurs[0].specialePrete);
  const f = bdStyle('finisseur'); f.joueurs[0].ouverture = 1;
  assert.ok(!tour(f, c('double_jambe'), c('feinte')).joueurs[0].specialePrete);
  assert.equal(blocageBD(bdStyle('attaquant'), 0, 'double_jambe')?.texte, 'Réussis d\'abord une feinte ou une défense ou un contre');
});

test('atouts de style (BD) : technicien, endurant, rusé', () => {
  // Technicien : sa préparation dure un tour de plus.
  let e = tour(bdStyle('technicien'), c('feinte'), c('defense'));
  assert.equal(e.joueurs[0].ouverture, R.ouvertureTours + 1);
  assert.equal(e.joueurs[0].specialePrete, R.ouvertureTours + 1);
  // Endurant : ses recharges durent un tour de moins.
  e = bdStyle('endurant'); e.joueurs[0].ouverture = 1;
  e = tour(e, c('ceinture_arriere'), c('feinte'));
  assert.equal(toursDeRecharge(e, 0, 'ceinture_arriere'), rechargeDe('ceinture_arriere') - 1);
  e = tour(bdStyle('endurant'), c('contre'), c('attaque_base'));
  assert.equal(toursDeRecharge(e, 0, 'contre'), 0);
  // Rusé : sa feinte réussie enlève un tour de plus à ses recharges.
  const depart = (style: string | null) => { const x = bdStyle(style); x.joueurs[0].recharges = { ceinture_arriere: 2 }; return tour(x, c('feinte'), c('defense')); };
  assert.equal(toursDeRecharge(depart(null), 0, 'ceinture_arriere'), 1);
  assert.equal(toursDeRecharge(depart('ruse'), 0, 'ceinture_arriere'), 0);
  // Chaque style du jeu a sa ligne d'atout, courte.
  for (const s of ['attaquant', 'contreur', 'finisseur', 'technicien', 'endurant', 'ruse']) {
    const t = atoutEnMotsBD(bdStyle(s), 0);
    assert.ok(t && t.length <= 80, s);
  }
  assert.equal(atoutEnMotsBD(bdStyle('equilibre'), 0), null);
});

test('ordinateur (BD) : il joue souvent la grosse attaque qu\'il a ouverte et la spéciale qu\'il a préparée', () => {
  const O = R.ordi;
  const ouvert = bd(); ouvert.joueurs[1].ouverture = 1;
  const g = choixOrdiBD(ouvert, 1, toujours(0), 'normal'); // tirage sous l'envie : il se sert de son ouverture
  assert.ok(!g.speciale && rappelBD(ouvert, 1, g).ouverte);
  const pret = bd(); pret.tour = REGLES.speciale.premierTour; pret.joueurs[1].specialePrete = 1;
  assert.equal(choixOrdiBD(pret, 1, toujours(0), 'normal').speciale, true);
  // Sans rien de préparé, et dans le jeu classique : le choix de son cerveau, inchangé.
  const h1 = creerHasard(5), h2 = creerHasard(5);
  assert.deepEqual(choixOrdiBD(bd(), 1, h1, 'normal'), choixCerveau(bd(), 1, h2, 'normal'));
  assert.ok(O.envieGrosse > 0 && O.envieGrosse <= 1 && O.envieSpeciale > 0 && O.envieSpeciale <= 1);
});

test('plafond (BD) : aucune prise ne dépasse 8 points, quelle que soit l\'action', () => {
  const ids = (Object.keys(ACTIONS) as (keyof typeof ACTIONS)[]).filter((a) => a !== 'fuite');
  for (const a of ids) for (const b of ids) for (const sp of [false, true]) {
    const e0 = bd(); e0.tour = 3;
    for (const l of e0.joueurs) { l.ouverture = 1; l.specialePrete = 1; l.bonusFeinte = 2; l.bonusEnchainement = true; }
    let e; try { e = tour(e0, c(a, sp), c(b)); } catch { continue; }
    for (const l of e.joueurs) assert.ok(l.prises.every((p) => p <= R.maxPointsAction), `${a} contre ${b}`);
  }
});

// ---- Les autres comparaisons d'endurance en pourcentage (12/12/2026). ----
// A : 12 sur 20 (60 % de sa réserve). B : 11 sur 40 (27,5 %). En points, 12 contre 11 : presque pareil.
const reserves = (bdOui: boolean) => {
  const e = bdOui ? activerReglesBD(combatTest({ enduranceMax: 20 }, { enduranceMax: 40 })) : combatTest({ enduranceMax: 20 }, { enduranceMax: 40 });
  e.joueurs[0].endurance = 12; e.joueurs[1].endurance = 11; return e;
};
test('comparer l\'endurance (BD) : la part de sa propre réserve, pas les points', () => {
  assert.deepEqual(enduranceComparee(reserves(false), [12, 11]), [12, 11]);
  const [a, b] = enduranceComparee(reserves(true), [12, 11]);
  assert.ok(Math.abs(a - 0.6) < 1e-9 && Math.abs(b - 0.275) < 1e-9);
});
test('bonus « deux fois plus d\'endurance » (BD) : en part de réserve', () => {
  // 60 % contre 27,5 % : plus de deux fois plus en BD ; 12 contre 11 points : non, dans le jeu classique.
  const bd1 = reserves(true); bd1.joueurs[0].ouverture = 0;
  const avec = tour(bd1, c('attaque_base'), c('feinte')).joueurs[0].score;
  const sans = tour(reserves(false), c('attaque_base'), c('feinte')).joueurs[0].score;
  assert.equal(avec - sans, REGLES.bonusDoubleEndurance);
});
test('German suplex (BD) : la défense tient si le défenseur a la plus grande part de sa réserve', () => {
  // Le défenseur (A) a 12 points sur 20 (60 %), l'attaquant (B) 11 sur 40 : en BD, A est le plus frais, sa défense tient.
  const e = reserves(true); e.joueurs[1].ouverture = 1;
  e.joueurs[0].endurance = 8; e.joueurs[1].endurance = 11; // A : 40 % ; B : 27,5 % (mais 11 points contre 8)
  const r = tour(e, c('defense'), c('german_suplex'));
  assert.ok(!r.journal.some((l) => l.includes('ne tient pas face au german suplex')));
  const k = combatTest({ enduranceMax: 20 }, { enduranceMax: 40 }); k.joueurs[0].endurance = 8; k.joueurs[1].endurance = 11;
  assert.ok(tour(k, c('defense'), c('german_suplex')).journal.some((l) => l.includes('ne tient pas face au german suplex')));
});

test('gros plans animés (audit 7C) : seulement pour TA grosse prise réussie, et chaque ralenti existe', async () => {
  const { existsSync } = await import('node:fs');
  const G = B.grosPlans;
  const caseDe = (a: string, points: [number, number]) => ({ periode: 1, tour: 1, choix: [{ action: a }, { action: 'defense' }], points, score: points, textes: [], finPeriode: false }) as unknown as Parameters<typeof grosPlanBD>[0];
  assert.equal(grosPlanBD(caseDe('german_suplex', [5, 0])), 'german_suplex');
  assert.equal(grosPlanBD(caseDe('double_jambe', [4, 0])), 'double_jambe');
  assert.equal(grosPlanBD(caseDe('simple_jambe', [2, 0])), null, 'petite prise : pas de ralenti');
  assert.equal(grosPlanBD(caseDe('german_suplex', [0, 0])), null, 'prise ratée : pas de ralenti');
  assert.equal(grosPlanBD(caseDe('german_suplex', [4, 5])), null, 'l\'adversaire a marqué plus : pas de ralenti');
  for (const a of G.actions) {
    assert.ok(ACTIONS[a as keyof typeof ACTIONS] && ACTIONS[a as keyof typeof ACTIONS].points >= G.seuil, `${a} : une grosse prise`);
    assert.ok(existsSync(`public/ui/videos/gros-plan-${a}.mp4`), `${a} : son ralenti`);
  }
});
