import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { modelePrevu } from '../src/moteur/modeles-monde';
import { atoutsMonLutteur, avantageMonLutteur, coachTapisMonde, gardienSurTapis, modeTapisMonde, modeleAdversaireTapis, modelePrevuTapis, niveauTapisDeBD, phraseAvantage, reglageCocoachTapis, revancheTapisMonde, surTapisMonde } from '../src/moteur/tapis-monde';
import { ATTAQUES, chanceAttaque, tapisNeuf } from '../src/moteur/tapis-libre';
import { CHAMPIONS_ARENES, defiArene, finArene } from '../src/moteur/tour';
import { MISSIONS_SBH } from '../src/moteur/traces-textes';

const W = REGLES.combat3d.tapisLibre.monde;

test('Tapis dans le monde (D1, étapes 1 et 2) : les combats principaux passent sur le tapis, les petits défis restent en combat BD', () => {
  for (const c of ['cocoach', 'gardien', 'rival', 'toto', 'ile', 'arene', 'duel']) assert.equal(surTapisMonde(c), true, c);
  for (const c of ['avis', 'coureur', 'tour', 'tourDuel', 'malik']) assert.equal(surTapisMonde(c), false, c);
});

test('Tapis dans le monde : tous les gardiens des ponts, sauf Cocoach à la Route des Nations (il fait choisir une carte de l’équipe)', () => {
  const ponts = REGLES.ponts as unknown as Record<string, { gardiens: { perso: string; equipe?: boolean }[] }>;
  const bd = Object.values(ponts).flatMap((p) => p.gardiens).filter((g) => !gardienSurTapis(g)).map((g) => g.perso);
  assert.deepEqual(bd, ['route-cocoach']);
  assert.equal(gardienSurTapis({}, { ...W, combats: ['cocoach'] }), false, 'gardiens éteints : combat BD');
});

test('Tapis dans le monde (étape 2) : Folkstyle aux USA, lutte libre à Saint-Barth', () => {
  for (const c of ['arene', 'duel']) assert.equal(modeTapisMonde(c), 'folk', c);
  for (const c of ['cocoach', 'gardien', 'rival', 'toto', 'ile']) assert.equal(modeTapisMonde(c), 'libre', c);
});

test('Tapis dans le monde (étape 2) : le niveau du tapis vient de celui de l’ordinateur du combat BD', () => {
  assert.equal(niveauTapisDeBD('facile'), 0);
  assert.equal(niveauTapisDeBD('normal'), 1);
  assert.equal(niveauTapisDeBD('fort'), 2);
  assert.equal(niveauTapisDeBD(undefined), 1);
  assert.equal(niveauTapisDeBD('inconnu'), 1);
});

test('Tapis dans le monde : à New York, la force monte avec les champions battus (1, 2, 2, 3, 3), puis les duels des missions au niveau 3', () => {
  let e: Parameters<typeof defiArene>[0] = undefined;
  const niveaux = CHAMPIONS_ARENES.map((c) => { const n = niveauTapisDeBD(defiArene(e, c.id)?.niveau); e = finArene(e, c.id, true).etat; return n; });
  assert.deepEqual(niveaux, [0, 1, 1, 2, 2]);
  const duels = MISSIONS_SBH.flatMap((m) => m.pas).flatMap((p) => (p.type === 'faire' && p.tache.type === 'duel' ? [p.tache] : []));
  assert.deepEqual(duels.map((d) => d.id), ['enzo-ny', 'cocoach-ny', 'brody-callahan']);
  for (const d of duels) assert.equal(niveauTapisDeBD(d.niveau), 2, d.id);
});

test('Tapis dans le monde (étape 2) : pas de revanche pour un combat par jour ou par semaine', () => {
  for (const c of ['toto', 'ile']) assert.equal(revancheTapisMonde(c), 'jamais', c);
  for (const c of ['cocoach', 'gardien', 'rival', 'arene', 'duel']) assert.equal(revancheTapisMonde(c), 'defaite', c);
});

test('Tapis dans le monde (étape 2) : le modèle de l’adversaire, sinon le lutteur générique ; un autre coach quand c’est Cocoach', () => {
  const ranges = ['cocoach', 'rival', 'tengiz', 'vendeur', 'mannequin-bleu'], detailles = ['cocoach', 'rival'];
  assert.equal(modeleAdversaireTapis('cocoach', ranges, detailles), 'cocoach');
  assert.equal(modeleAdversaireTapis('tengiz', ranges, detailles), 'tengiz', 'modèle allégé, allumé sur le tapis (Corentin, 23/12/2026)');
  assert.equal(modeleAdversaireTapis('vendeur', ranges, detailles), W.secours, 'modèle allégé, pas allumé');
  assert.equal(modeleAdversaireTapis('pedro', ranges, detailles), W.secours, 'pas rangé dans le jeu');
  assert.equal(modeleAdversaireTapis(null, ranges, detailles), W.secours);
  assert.equal(coachTapisMonde('cocoach'), W.coachSecours);
  assert.equal(coachTapisMonde('rival'), 'cocoach');
  assert.ok(REGLES.monde.modeles.detailles.includes(W.coachSecours), 'le coach de secours est articulé');
});

test('Tapis dans le monde : Tengiz et Pedro luttent avec leur vrai modèle, les autres gardiens avec le lutteur générique (Corentin, 23/12/2026)', () => {
  const range = (nom: string) => existsSync(`src/monde/modeles/${nom}.glb`);
  for (const nom of [...W.modelesLegers, W.secours]) assert.ok(range(nom), `${nom}.glb est dans le jeu`);
  const attendu: Record<string, string> = { 'fantome-tengiz': 'tengiz', 'fantome-pedro': 'pedro' };
  for (const { gardiens } of Object.values(REGLES.ponts)) for (const { perso } of gardiens as readonly { perso: string }[]) {
    if (perso === 'route-cocoach') continue; // la Route des Nations reste un combat de cartes
    const prevu = modelePrevuTapis(perso, modelePrevu), ranges = prevu && range(prevu) ? [prevu] : [];
    assert.equal(modeleAdversaireTapis(prevu, ranges, REGLES.monde.modeles.detailles), attendu[perso] ?? W.secours, perso);
  }
});

test('Tapis dans le monde (étape 2) : Enzo et Cocoach gardent leur visage à New York', () => {
  const monde = (id: string) => (id === 'rival-montagne' ? 'rival' : null);
  assert.equal(modelePrevuTapis('ny-rival', monde), 'rival');
  assert.equal(modelePrevuTapis('ny-cocoach', monde), 'cocoach');
  assert.equal(modelePrevuTapis('rival-montagne', monde), 'rival');
  assert.equal(modelePrevuTapis('toto', monde), null);
  assert.equal(modelePrevuTapis(null, monde), null);
});

test('Avantage de Mon lutteur : rien au niveau 1, +0,5 % par niveau, plafonné à +10 % (atteint au niveau 21)', () => {
  assert.equal(avantageMonLutteur(1), 0);
  assert.equal(avantageMonLutteur(2), 0.005);
  assert.equal(avantageMonLutteur(12), 0.055);
  assert.equal(avantageMonLutteur(21), 0.1);
  assert.equal(avantageMonLutteur(30), 0.1);
  assert.equal(avantageMonLutteur(999), W.monLutteur.plafond);
  // Une valeur bizarre (vieille sauvegarde, erreur) ne donne jamais d'avantage ni de handicap.
  assert.equal(avantageMonLutteur(0), 0);
  assert.equal(avantageMonLutteur(-5), 0);
  assert.equal(avantageMonLutteur(Number.NaN), 0);
  assert.equal(avantageMonLutteur(12.9), 0.055);
});

test('Avantage de Mon lutteur : les chiffres viennent de config.ts', () => {
  const R = { ...W, monLutteur: { parNiveau: 0.01, plafond: 0.05 } };
  assert.equal(avantageMonLutteur(4, R), 0.03);
  assert.equal(avantageMonLutteur(30, R), 0.05);
});

test('Avantage de Mon lutteur : attaque et défense montent ensemble, et restent petites devant l’ordinateur fort', () => {
  assert.deepEqual(atoutsMonLutteur(1), { attaque: 1, defense: 1 });
  assert.deepEqual(atoutsMonLutteur(30), { attaque: 1.1, defense: 1.1 });
  const fort = REGLES.combat3d.tapisLibre.niveaux[2];
  assert.ok(atoutsMonLutteur(30).attaque < fort.attaque && atoutsMonLutteur(30).defense < fort.defense, 'l’adresse reste la clé');
});

test('Avantage de Mon lutteur : sur le tapis, ses attaques passent un peu mieux', () => {
  const neutre = tapisNeuf({ atouts: [{ attaque: 1, defense: 1 }, { attaque: 1, defense: 1 }] });
  const fort = tapisNeuf({ atouts: [atoutsMonLutteur(21), { attaque: 1, defense: 1 }] });
  const a = chanceAttaque(neutre, 0, ATTAQUES[0]), b = chanceAttaque(fort, 0, ATTAQUES[0]);
  assert.ok(b > a, `${b} > ${a}`);
  assert.ok(b <= a * 1.1 + 1e-9, 'pas plus que le plafond');
});

test('Avantage de Mon lutteur : la phrase de la carte d’accueil', () => {
  assert.equal(phraseAvantage(12), 'Ton lutteur, niveau 12 : +5,5 % en attaque et en défense.');
  assert.equal(phraseAvantage(25), 'Ton lutteur, niveau 25 : +10 % en attaque et en défense.');
  assert.equal(phraseAvantage(1), 'Ton lutteur, niveau 1 : chaque niveau lui donnera +0,5 % en attaque et en défense (jusqu’à +10 %).');
  assert.equal(phraseAvantage(Number.NaN), phraseAvantage(1));
});

test('Cocoach au bunker : lutte libre, niveau 2 du tapis pour l’épreuve (mission 19), niveau 3 pour le champion (mission 20)', () => {
  assert.deepEqual(reglageCocoachTapis(3), { mode: 'libre', niveau: 1 });
  assert.deepEqual(reglageCocoachTapis(4), { mode: 'libre', niveau: 2 });
  assert.deepEqual(reglageCocoachTapis(1), { mode: 'libre', niveau: 1 });
  assert.ok(reglageCocoachTapis(4).niveau < REGLES.combat3d.tapisLibre.niveaux.length);
});
